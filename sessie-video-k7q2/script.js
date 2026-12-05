// The old Apps Script deployment (apps-script/aanmeldingen.gs, attached to the
// inschrijvingen sheet). It saves each message in the tab "Video berichten"
// and emails it to folkmuziekutrecht@gmail.com.
const ENDPOINT = "https://script.google.com/macros/s/AKfycbzHjwtOrjf4AA1KqaM25kMwbx4ET1vx_bOAGJqNGJwNBbP0h5flHlL7jNj0wjjJoFKV/exec";

const VIDEOS = [
  { file: "blarney-pilgrim", title: "Blarney Pilgrim" },
  { file: "inisheer", title: "Inisheer" },
  { file: "josefiens-waltz", title: "Josefien's Waltz" },
  { file: "kesh-1", title: "The Kesh (1)" },
  { file: "kesh", title: "The Kesh (2)" },
  { file: "polkas", title: "Polka's" },
  { file: "si-beagh-si-mhor", title: "Sí Beag, Sí Mór" },
  { file: "wild-asparagus", title: "Wild Asparagus" },
  { file: "foto", title: "Foto", photo: true }
];

const list = document.getElementById("video-list");

// The media lives in a folder named after the key in the link
// (…/sessie-video-k7q2/#KEY). Without the right key nothing loads.
const key = decodeURIComponent(location.hash.slice(1)).replace(/[^a-z0-9]/gi, "");
const base = "v-" + key + "/";

async function unlock() {
  if (key) {
    try {
      const check = await fetch(base + "foto.jpg", { method: "HEAD", cache: "no-store" });
      if (check.ok) {
        renderMedia();
        document.getElementById("content").hidden = false;
        return;
      }
    } catch (error) {
      // fall through to the locked message
    }
  }
  document.querySelector(".banner").hidden = true;
  document.getElementById("locked").hidden = false;
}

function renderMedia() {
VIDEOS.forEach((video) => {
  const card = document.createElement("section");
  card.className = "video-card";

  const heading = document.createElement("h2");
  heading.textContent = video.title;

  if (video.photo) {
    const img = document.createElement("img");
    img.src = base + video.file + ".jpg";
    img.alt = "Foto van de folksessie";
    img.draggable = false;
    card.append(heading, img);
    list.appendChild(card);
    return;
  }

  const player = document.createElement("video");
  player.controls = true;
  player.preload = "metadata";
  player.playsInline = true;
  player.disablePictureInPicture = true;
  player.setAttribute("controlsList", "nodownload noremoteplayback noplaybackrate");
  player.setAttribute("disableRemotePlayback", "");
  player.draggable = false;
  player.src = base + video.file + ".mp4";

  card.append(heading, player);
  list.appendChild(card);
});
}

unlock();

// Make saving the videos and photo a little harder: no right-click menu or dragging on them.
["contextmenu", "dragstart"].forEach((type) => {
  document.addEventListener(type, (event) => {
    if (event.target.closest("video, img")) {
      event.preventDefault();
    }
  });
});

// Only one video plays at a time.
document.addEventListener("play", (event) => {
  document.querySelectorAll("video").forEach((other) => {
    if (other !== event.target) {
      other.pause();
    }
  });
}, true);

const refuseCheck = document.getElementById("refuse-check");
const refuseForm = document.getElementById("refuse-form");
const formError = document.getElementById("form-error");
const thanks = document.getElementById("thanks");

const berichtLabel = document.getElementById("bericht-label");

refuseCheck.addEventListener("change", () => {
  berichtLabel.textContent = refuseCheck.checked
    ? "Voor welke video('s), en wat wil je kwijt?"
    : "Je bericht";
});

refuseForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  formError.hidden = true;

  const naam = refuseForm.naam.value.trim();
  const bericht = refuseForm.bericht.value.trim();
  if (!naam || !bericht) {
    formError.textContent = "Vul je naam en een bericht in.";
    formError.hidden = false;
    return;
  }

  const submitButton = refuseForm.querySelector("[type=submit]");
  submitButton.disabled = true;

  const geenToestemming = refuseCheck.checked;
  // The first line makes clear in the email whether this is a refusal or just a message.
  const regel = geenToestemming
    ? "GEEFT GEEN TOESTEMMING voor (een deel van) de video's."
    : "Alleen een bericht (geen bezwaar aangegeven).";

  try {
    // text/plain keeps this a "simple" request. We read the script's answer,
    // so the page only says "verstuurd" when the message really arrived.
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        type: "geen-toestemming",
        toestemming: geenToestemming ? "nee" : "bericht",
        naam: naam,
        bericht: regel + "\n\n" + bericht
      })
    });
    const data = await res.json();
    if (!data.ok) throw new Error("not saved");
    refuseForm.hidden = true;
    thanks.textContent = geenToestemming
      ? "Dankjewel, je bericht is verstuurd. We gebruiken deze video's niet zonder jouw toestemming."
      : "Dankjewel, je bericht is verstuurd.";
    thanks.hidden = false;
  } catch (error) {
    formError.textContent = "Versturen is niet gelukt. Probeer het later nog eens, of mail je bericht naar folkmuziekutrecht@gmail.com.";
    formError.hidden = false;
  }

  submitButton.disabled = false;
});

/* Folk Muziek Utrecht: script for the one-page site (index.html).
     1. settings and content you can edit (kinds of session, teachers, tunebooks)
     2. texts: Dutch is in index.html, English below (elements with data-i18n);
        the language button
     3. views, chosen by the address (#sessies, #workshops, ...)
     4. sessions and workshops: loaded from the Apps Script
     5. lists: home, sessions page, workshops page, sign-up pages
     6. kinds of session, teachers, tunebooks
     7. sign-up forms
     8. home page extras: the instrument in the red circle, the video, "Wat is een sessie?" */

/* ============================================================
   1. Settings and content
   ============================================================ */

// The Apps Script web app (apps-script/Code.gs). Same link as the old site.
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbznrCqSMtZoDLwk_qD76_bniedNXsdjgUcZt-7FHWxt_LzCuQ_cjBUotL17tgZjZx-9KQ/exec';
const MAIL = 'folkmuziekutrecht@gmail.com';

// Kinds of session. A session in the sheet belongs to a kind through its "type"
// column (e.g. "irish"); sessions without a type count as the first kind.
// To add a kind, copy a block and give it its own id.
const KINDS = [
  {
    id: 'irish',
    book: 'irish',
    name: { nl: 'Ierse sessie', en: 'Irish session' },
    // Texts from the previous site. Each section: [title, [paragraphs]]; HTML is allowed.
    info: {
      nl: [
        ["Wat is het?", [
          "Heb jij zin om op een vrijere manier samen muziek te spelen met anderen, een keer iets anders dan een orkest of een bandje? Kom de frisse folkmuziek ontdekken in Utrecht!",
          "<strong>Alle niveaus welkom.</strong> Maar het is aan te raden om al minstens <strong>1 jaar</strong> te spelen.",
          "We zullen vooral <strong>Ierse tunes</strong> spelen, maar er is ook zeker ruimte voor andere stijlen volksmuziek. We staan open voor van alles.",
          "Wanneer je wilt komen, <a href=\"#sessies\">meld je dan aan</a>. Wanneer we een aanmelding hebben, gaan we ervan uit dat je komt. Wanneer het toch niet lukt, laat het dan even weten via <a href=\"mailto:folkmuziekutrecht@gmail.com\">folkmuziekutrecht@gmail.com</a>."
        ]],
        ["Hoe werkt het?", [
          "Folkmuziek bestaat in basis uit <strong>“tunes”</strong>: melodieën die meerdere mensen kennen, en dan samen spelen. Om ervoor te zorgen dat je sowieso iets hebt om te spelen hebben we <a href=\"#tunes\">wat tunes voor je verzameld</a>. Maar als je al bezig bent met volksmuziek en je neemt zelf wat tunes mee, heel erg leuk! Er is vast iemand die met je mee kan spelen. <strong>In principe spelen we de muziek zonder bladmuziek.</strong> Als die stap wat te groot voor je is, neem de bladmuziek de eerste keer gerust mee als dat je wat rust geeft. Maar het is veel leuker en interessanter om het zonder te doen, en we raden aan om het dus de volgende keer thuis te laten.",
          "Er zijn instrumenten die <strong>melodieën</strong> spelen (tunes), en er zijn instrumenten die <strong>akkoorden</strong> spelen (gitaar, bouzouki, linkerhand van de accordeon). Omdat de akkoorden vaak ter plekke bedacht worden, kun je iets anders spelen dan de anderen, daarom is het vaak beter om <strong>1 persoon</strong> te hebben die akkoorden speelt. Als de akkoorden ergens staan opgeschreven speelt iedereen hetzelfde, en dan werkt het dus wel om met meerdere mensen akkoorden te spelen.",
          "Als iemand een tune begint te spelen, begint deze een <strong>set</strong>, 1 of meer tunes achter elkaar. Een tune speel je meestal 3 keer door, en dan gaat de leider van de set de volgende tune spelen. Als je de tune niet kent, speel dan niet mee, of speel heel zacht mee op de achtergrond, zodat de rest de muziek nog goed kan horen."
        ]],
        ["Moet ik iets voorbereiden?", [
          "Het is zeker een goed idee om alvast <strong>wat tunes te oefenen</strong> voordat je naar de sessie komt. Er zal niet veel tijd zijn om je de tunes aan te leren. Iemand kan je misschien wel even helpen, maar de focus ligt op <strong>samen spelen</strong>.",
          "<a href=\"#tunes\">Hier hebben we een verzameling tunes neergezet!</a>"
        ]],
        ["Ik denk dat dit misschien nog te moeilijk voor me is..", [
          "Je kunt een tune altijd langzamer spelen. Inisheer is specifiek erg mooi als die langzaam gespeeld wordt. Als je dat onder de knie hebt kun je iemand anders bij de sessie vragen of die Inisheer langzaam voor je wil starten. Het is een sessie dus je hoeft het niet alleen te doen, we spelen allemaal mee!",
          "Er staan ook akkoorden boven de melodieën, misschien kun je die wel al spelen? Als je geen akkoorden instrument hebt, dan kun je ook nog kijken of je de toon van het akkoord kunt spelen, dus voor een D een D toon, voor een Em een E toon.",
          "En als je toch een tune tegenkomt bij de sessie die je niet kent, kun je altijd de toon aanhouden van de toonsoort waar de tune in staat. Dus bij The Kesh [G] kun je een G spelen, en daar kun je dan ook vanuit experimenteren met ritme en andere tonen.",
          "Als je er toch niet helemaal uitkomt kun je ons mailen op <a href=\"mailto:folkmuziekutrecht@gmail.com\">folkmuziekutrecht@gmail.com</a>.",
          "De eerste tune is ook echt de moeilijkste. Het is echt niet makkelijk om je eerste tune te leren. Die leren is een echte prestatie die best wat erkenning verdient. Als je Inisheer eenmaal hebt, ben ik ervan overtuigd dat je Egan's Polka kunt leren. Als je die hebt, ken je al 2 tunes! Dan heb je het tunes-leren wel al echt onder de knie."
        ]],
        ["Wat als ik al meer ervaring heb?", [
          "Wanneer je meer ervaren bent, ben je ook zeker welkom. We denken dat het juist interessant is om <strong>een mix te hebben van niveaus</strong>, zo leren we ook van elkaar. En sommige tunes zullen rustig gespeeld worden, zodat iedereen mee kan doen, en af en toe zullen er vooral ervaren spelers spelen, bij onbekendere of snellere tunes. En dat beide kunnen gebeuren, vinden wij juist leuk!"
        ]],
        ["Zal ik mijn elektrische gitaar meenemen?", [
          "Deze folksessie is bedoeld voor akoestische instrumenten. Er zullen geen versterkers of microfoons aanwezig zijn."
        ]]
      ],
      en: [
        ["What is it?", [
          "Do you feel like playing music together with others in a freer way, something other than an orchestra or a band? Come and discover fresh folk music in Utrecht!",
          "<strong>All levels welcome.</strong> But it is advisable to have been playing for at least <strong>1 year</strong>.",
          "We will mainly play <strong>Irish tunes</strong>, but there is certainly room for other styles of folk music. We are open to all sorts of things.",
          "If you would like to come, please <a href=\"#sessies\">sign up</a>. Once we have a signup, we will assume that you are coming. If it turns out you cannot make it, please let us know at <a href=\"mailto:folkmuziekutrecht@gmail.com\">folkmuziekutrecht@gmail.com</a>."
        ]],
        ["How does it work?", [
          "Folk music is basically made up of <strong>“tunes”</strong>, melodies that several people know and then play together. To make sure you have something to play, we have <a href=\"#tunes\">collected some tunes for you</a>. But if you are already playing folk music and you bring some tunes yourself, that is very welcome! There is bound to be someone who can play along with you. <strong>The session is supposed to be played without sheet music, using your ears! :)</strong> If it helps you to feel a bit more confident, it is understandable to bring some sheet music for the first time, but we will encourage you to leave it at home the next time. Also it is much more fun and exciting like this, really!",
          "There are instruments that play <strong>melodies</strong> (tunes), and instruments that play <strong>chords</strong> (guitar, bouzouki, the left hand of the accordion). Because the chords are often made up on the spot, you can end up playing something different from the others, so it is often better to have <strong>1 person</strong> playing chords. If the chords are written down somewhere, everyone plays the same thing, and then it does work to have several people playing chords.",
          "When someone starts playing a tune, they start a <strong>set</strong>, 1 or more tunes in a row. You usually play a tune 3 times through, and then the leader of the set starts the next tune. If you don't know the tune, don't play along, or play very quietly in the background, so the others can still hear the music well."
        ]],
        ["Should I prepare anything?", [
          "It is certainly a good idea to <strong>practise some tunes</strong> before you come to the session. There will not be much time to teach you the tunes. Someone might be able to help you briefly, but the focus is on <strong>playing together</strong>.",
          "<a href=\"#tunes\">We have put a collection of tunes here!</a>"
        ]],
        ["I think this might still be too difficult for me..", [
          "You can always play a tune more slowly. Inisheer is especially beautiful when it is played slowly. Once you have that down, you can ask someone else at the session to start Inisheer slowly for you. It is a session, so you do not have to do it on your own. We all play along!",
          "There are also chords written above the melodies. Maybe you can already play those? If you do not have a chord instrument, you can also try playing the note of the chord, so a D for a D chord, and an E for an Em chord.",
          "And if you come across a tune at the session that you don't know, you can always hold the note of the key the tune is in. So for The Kesh [G] you can play a G, and from there you can also experiment with rhythm and other notes.",
          "If you still cannot quite work it out, you can email us at <a href=\"mailto:folkmuziekutrecht@gmail.com\">folkmuziekutrecht@gmail.com</a>.",
          "Also, the first tune is definitely the hardest. It is definitely not easy to learn your first tune. Learning it is a real achievement that deserves some recognition. Once you have Inisheer though, I am convinced you could learn Egan's Polka. Once you have that one you already know 2 tunes! Now you are basically in."
        ]],
        ["What if I already have more experience?", [
          "If you are more experienced, you are very welcome too. We think it is especially interesting to have <strong>a mix of levels</strong>, so we also learn from each other. Some tunes will be played calmly, so everyone can join in, and now and then mainly experienced players will play, on less familiar or faster tunes. We like that both of those things can happen!"
        ]],
        ["Should I bring my electric guitar?", [
          "This folk session is meant for acoustic instruments. There will be no amplifiers or microphones."
        ]]
      ]
    }
  }
];

// Teachers. `photo` is the part of pieter-en-boet.webp to show (background position);
// for a teacher with their own photo, use `img: 'assets/img/name.webp'` instead.
const TEACHERS = [
  {
    name: 'Pieter',
    photo: '90% 8%',
    instruments: { nl: 'gitaar', en: 'guitar' },
    bio: {
      nl: 'Pieter speelt gitaar in Odevare en heeft gestudeerd aan het Utrechts Conservatorium. Hij speelt door het hele land, in verschillende bands, en heeft ervaring met lesgeven.',
      en: 'Pieter plays guitar in Odevare and studied at the Utrecht Conservatory. He plays all over the country, in several bands, and has experience teaching.'
    }
  },
  {
    name: 'Boet',
    photo: '22% 17%',
    instruments: { nl: 'bouzouki · accordeon', en: 'bouzouki · accordion' },
    bio: {
      nl: 'Boet speelt bouzouki en accordeon in Celtic Constellation. Hij speelt door het hele land, in verschillende bands, en heeft ervaring met lesgeven.',
      en: 'Boet plays bouzouki and accordion in Celtic Constellation. He plays all over the country, in several bands, and has experience teaching.'
    }
  }
];

// Tunebooks: from tunebooks/tunebooks.js, loaded before this file (a script,
// so it also works when index.html is opened as a file). A GitHub Action copies
// them every hour from the Drive folder "tunebooks" (how to name the folders
// and files: see tools/sync-tunebooks.mjs).
let BOOKS = (window.TUNEBOOKS && window.TUNEBOOKS.books) || [];

// Tune recordings: WebM where the browser plays it (smaller), otherwise the MP3.
const WEBM_OK = !!document.createElement('audio').canPlayType('audio/webm; codecs="opus"');
const audioSrc = (tune) => (WEBM_OK && tune.audio.webm) || tune.audio.mp3 || tune.audio.webm;


// Maintenance: true = no sessions, workshops or sign-up forms on the site, only a short
// message (`maintenance` in T). Set back to false when the sheets are ready again.
// ?demo still shows the example data, so the site can be checked during maintenance.
const MAINTENANCE = false;

// Add ?demo to the address to see example sessions and workshops.
const DEMO = /[?&]demo\b/.test(location.search);
const DEMO_DATA = {
  learning: {},
  events: [
    { id: 'demo-1', event: 'Ierse sessie', type: 'irish', date: '2026-12-14', start: '13:00', end: '14:30', location: 'De Nijverheid, Utrecht', cost: 'gratis / donatie', level: 'beginner & intermediate', max: 16, spotsLeft: 9, description: 'In de achterzaal. We beginnen met de tunes van level I, daarna kan alles.' },
    { id: 'demo-2', event: 'Ierse sessie', type: 'irish', date: '2027-01-11', start: '13:00', end: '14:30', location: 'Utrecht centrum', cost: 'gratis / donatie', max: 16, spotsLeft: 0, full: true },
    { id: 'demo-3', event: 'Ierse sessie', type: 'irish', date: '2027-02-08', start: '13:00', end: '14:30', location: 'De Nijverheid, Utrecht', cost: 'gratis / donatie' }
  ],
  workshops: [
    { id: 'w-1', workshop: 'Versieringen op de tin whistle', date: '2027-01-24', start: '14:00', end: '16:00', location: 'Utrecht centrum', teacher: 'Pieter', level: 'je kunt een simpele tune spelen', cost: '€15', max: 8, spotsLeft: 3, description: 'Cuts, taps en rolls: de kleine versieringen die een tune Iers laten klinken. We nemen een tune die je al kent en versieren hem stap voor stap.', bring: 'een D-whistle' },
    { id: 'w-2', workshop: 'Bodhrán voor beginners', date: '2027-02-07', start: '14:00', end: '16:00', location: 'Utrecht centrum', teacher: 'Boet', level: 'iedereen', cost: '€15', max: 10, spotsLeft: 0, full: true, description: 'Leer de bodhrán en de tipper vasthouden, het basisritme van een jig en een reel, en hoe je in een sessie meespeelt zonder de melodie te overstemmen.', bring: '' }
  ]
};

const $ = (id) => document.getElementById(id);
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

/* ============================================================
   2. Texts and the language button
   ============================================================ */

let lang = 'nl';
try { if (localStorage.getItem('folkLang') === 'en') lang = 'en'; } catch (e) {}

const T = {
  nl: {
    langButton: 'EN',
    langLabel: 'translate to English',
    toTop: 'naar boven',
    pages: { sessies: 'sessies', 'over-sessies': 'over sessies', workshops: 'workshops', docenten: 'docenten',
             tunes: 'tunes', 'over-ons': 'over ons', contact: 'contact' },
    loading: 'Laden…',
    noSessions: 'Er zijn nu geen sessies gepland. Kijk binnenkort weer!',
    noWorkshops: 'Er zijn nu geen workshops gepland. Kijk binnenkort weer!',
    loadError: 'Dit kan nu niet geladen worden. Wil je meedoen? Mail naar ' + MAIL + '.',
    maintenance: 'We zijn even bezig met onderhoud. Aanmelden voor sessies en workshops kan binnenkort weer. Vragen? Mail naar ' + MAIL + '.',
    full: 'VOL',
    iJoin: 'IK DOE MEE',
    spotsLeft: 'nog {n} van de {max} plekken vrij',
    maxPeople: 'max {max} mensen',
    spotsShort: 'nog {n} plekken vrij',
    spotShort: 'nog 1 plek vrij',
    moreSession: 'Meer sessie-info',
    moreSessionsBtn: 'Bekijk meer sessies', moreWorkshopsBtn: 'Bekijk meer workshops', kindSession: 'Sessie', kindWorkshop: 'Workshop',
    nothingThisMonth: 'De komende maand staat er nog niets gepland. Dit is de eerstvolgende:',
    nothingPlanned: 'Er staat nu niets gepland. Kijk binnenkort weer!',
    lLocation: 'Locatie', lDate: 'Datum', lTime: 'Tijd', lCost: 'Kosten', lSpots: 'Plekken',
    lKind: 'Soort sessie', lTunes: 'Tunes', lTeacher: 'Docent', lLevel: 'Niveau', lBring: 'Neem mee',
    readKind: 'lees meer over de {x}',
    seeBook: 'bekijk het tunebook',
    totm: 'Tune van de maand',
    totmOpen: 'BLADMUZIEK GROOT BEKIJKEN',
    learnStart: 'Ik ben deze tune aan het leren', learnStop: '(Ik ben deze tune toch niet aan het leren)',
    learnOne: 'persoon leert deze tune', learnMany: 'mensen leren deze tune',
    totmText: 'Deze maand leren we samen <b>{name}</b>. Luister hem een paar keer, speel mee met de opname en dan spelen we hem op de volgende sessie.',
    with: 'met {name}',
    level: 'Niveau: {x}',
    bring: 'Neem mee: {x}',
    teacher: 'Docent',
    nextOf: 'Volgende {x}: {list}.',
    noneOf: 'Er is nu geen {x} gepland.',
    mailTeacher: 'MAIL {name}',
    moreAbout: 'MEER INFO',
    lessAbout: 'MINDER INFO',
    soon: 'MEER TUNEBOOKS VOLGEN',
    listen: 'luister op thesession.org',
    linkOn: 'bekijk op {host}',
    moreTunesHead: 'Meer tunes',
    prevTotmShow: 'EERDERE TUNES VAN DE MAAND', prevTotmHide: 'EERDERE TUNES VAN DE MAAND VERBERGEN',
    downloadBook: 'DOWNLOAD {name}',
    toSession: 'NAAR THESESSION.ORG',
    sheet: 'bladmuziek openen',
    close: 'sluiten',
    errChooseS: 'Kies minstens één sessie.',
    errChooseW: 'Kies minstens één workshop.',
    errReturning: 'Laat ons weten of je al eens eerder bij een activiteit van ons bent geweest.',
    errName: 'Vul je naam in.',
    errEmail: 'Vul een geldig e-mailadres in, of laat het leeg.',
    errEmailValid: 'Vul een geldig e-mailadres in.',
    errEmailNew: 'Vul je e-mailadres in. Als je voor het eerst komt, willen we je kunnen bereiken.',
    errEmailPosted: 'Vul je e-mailadres in, dan kunnen we je mailen over nieuwe sessies.',
    errEmailDomain: 'Op dit e-mailadres kan geen mail aankomen. Zit er een tikfout in?',
    didYouMean: 'Bedoel je {x}?',
    errInstrument: 'Laat ons weten welk instrument je speelt.',
    fullOne: 'Sorry, deze is al vol.',
    fullMany: 'Sorry, deze zijn al vol.',
    thanks: 'Dankjewel, we hebben je aanmelding ontvangen! :)',
    thanksPosted: 'Dankjewel! We houden je op de hoogte van nieuwe sessies. :)',
    alreadyFull: ' (Al vol, dus niet aangemeld: {list}.)',
    signedUpFor: 'Je hebt je aangemeld voor:',
    noConfirm: 'Je krijgt zo een bevestiging per mail. Niets gekregen? Kijk even in je spam.',
    noMail: 'Je hebt geen mailadres opgegeven, dus je krijgt geen bevestiging. Maak eventueel een screenshot van deze melding.',
    errNetwork: 'Je aanmelding kon niet verstuurd worden. Controleer je verbinding en probeer het opnieuw.',
    errGeneric: 'Sorry, er ging iets mis en je aanmelding is niet opgeslagen. Je kunt je ook aanmelden via ' + MAIL + '.',
    sending: 'VERSTUREN…',
    days: ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'],
    months: ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']
  },
  en: {
    langButton: 'NL',
    langLabel: 'vertaal naar Nederlands',
    toTop: 'to the top',
    pages: { sessies: 'sessions', 'over-sessies': 'about sessions', workshops: 'workshops', docenten: 'teachers',
             tunes: 'tunes', 'over-ons': 'about us', contact: 'contact' },
    loading: 'Loading…',
    noSessions: 'No sessions planned right now. Check back soon!',
    noWorkshops: 'No workshops planned right now. Check back soon!',
    loadError: "This can't be loaded right now. Want to join? Email " + MAIL + '.',
    maintenance: "We're doing some maintenance. Signing up for sessions and workshops will be possible again soon. Questions? Email " + MAIL + '.',
    full: 'FULL',
    iJoin: "I'LL JOIN",
    spotsLeft: '{n} of {max} spots left',
    maxPeople: 'max {max} spots',
    spotsShort: '{n} spots left',
    spotShort: '1 spot left',
    moreSession: 'More session info',
    moreSessionsBtn: 'View more sessions', moreWorkshopsBtn: 'View more workshops', kindSession: 'Session', kindWorkshop: 'Workshop',
    nothingThisMonth: 'Nothing is planned for the coming month yet. This is the next one:',
    nothingPlanned: 'Nothing is planned right now. Check back soon!',
    lLocation: 'Location', lDate: 'Date', lTime: 'Time', lCost: 'Cost', lSpots: 'Spots',
    lKind: 'Kind of session', lTunes: 'Tunes', lTeacher: 'Teacher', lLevel: 'Level', lBring: 'Bring',
    readKind: 'read more about the {x}',
    seeBook: 'open the tunebook',
    totm: 'Tune of the month',
    totmOpen: 'VIEW THE SHEET MUSIC LARGE',
    learnStart: 'I am learning this tune', learnStop: '(I am not learning this tune after all)',
    learnOne: 'person is learning this tune', learnMany: 'people are learning this tune',
    totmText: 'This month we learn <b>{name}</b> together. Listen to it a few times, play along with the recording, and we will play it at the next session.',
    with: 'with {name}',
    level: 'Level: {x}',
    bring: 'Bring: {x}',
    teacher: 'Teacher',
    nextOf: 'Next {x}: {list}.',
    noneOf: 'No {x} planned right now.',
    mailTeacher: 'MAIL {name}',
    moreAbout: 'MORE INFO',
    lessAbout: 'LESS INFO',
    soon: 'MORE TUNEBOOKS SOON',
    listen: 'listen on thesession.org',
    linkOn: 'view on {host}',
    moreTunesHead: 'More tunes',
    prevTotmShow: 'PREVIOUS TUNES OF THE MONTH', prevTotmHide: 'HIDE PREVIOUS TUNES OF THE MONTH',
    downloadBook: 'DOWNLOAD {name}',
    toSession: 'GO TO THESESSION.ORG',
    sheet: 'open the sheet music',
    close: 'close',
    errChooseS: 'Please choose at least one session.',
    errChooseW: 'Please choose at least one workshop.',
    errReturning: 'Please tell us whether you have been to one of our activities before.',
    errName: 'Please enter your name.',
    errEmail: 'Please enter a valid email address, or leave it empty.',
    errEmailValid: 'Please enter a valid email address.',
    errEmailNew: "Please enter your email address. If it's your first time, we'd like to be able to reach you.",
    errEmailPosted: 'Please enter your email address, so we can let you know about new sessions.',
    errEmailDomain: "This email address can't receive mail. Is there a typo?",
    didYouMean: 'Did you mean {x}?',
    errInstrument: 'Please tell us which instrument you play.',
    fullOne: 'Sorry, this one is already full.',
    fullMany: 'Sorry, these are already full.',
    thanks: "Thank you, we've received your sign-up! :)",
    thanksPosted: "Thank you! We'll keep you posted about new sessions. :)",
    alreadyFull: ' (Already full, so not signed up: {list}.)',
    signedUpFor: 'You signed up for:',
    noConfirm: "You'll get a confirmation by email shortly. Nothing there? Check your spam folder.",
    noMail: "You didn't give an email address, so you won't get a confirmation. You may want to take a screenshot of this message.",
    errNetwork: "Your sign-up couldn't be sent. Please check your connection and try again.",
    errGeneric: "Sorry, something went wrong and your sign-up wasn't saved. You can also sign up by emailing " + MAIL + '.',
    sending: 'SENDING…',
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  }
};

// English versions of the texts in index.html (data-i18n). HTML is allowed.
const MAILA = '<a href="mailto:' + MAIL + '">' + MAIL + '</a>';
const EN = {
  navHome: 'Home', navSessions: 'Sessions', navWorkshops: 'Workshops', navTeachers: 'Teachers', navTunes: 'Tunes', navAbout: 'About us',
  heroTitle: 'Come and join a folk session! Everyone is welcome, also to just drop by and watch.',
  heroLead: 'Come and make music together! We play tunes together, from beginner to advanced, and with the tunebook you can practise at home.',
  heroSessions: 'See sessions', heroWhat: 'What is a session?',
  whatText: "At a session we play <strong>tunes</strong> together: melodies that several people know. Basically we try to play by ear and from memory, using sheet music as little as we can. Someone starts a tune and the others join in; usually a tune is played 3 times through, and then the next one starts. Don't know a tune? Play the note of the key it is in, or try to figure it out by playing quietly. All levels are welcome, and you can also just come to watch and listen. With the <a href=\"#tunes\">tunebook</a> you can practise at home.",
  whatMore: 'More about sessions', nextSession: 'Activities in the coming month',
  signUp: 'SIGN UP', moreInfo: 'MORE INFO',
  sessionsLead: 'We host different kinds of sessions, at different places in Utrecht. See which ones there are and when the next one is.',
  workshopsLead: "Besides the sessions we also give workshops, on an instrument, a style or a few tunes. See what's planned.",
  seeAndJoin: 'VIEW &amp; SIGN UP', seeTeachers: 'SEE THE TEACHERS',
  signUpSession: 'SIGN UP FOR A SESSION', signUpWorkshop: 'SIGN UP FOR A WORKSHOP',
  teachersLead: 'The people who play at our sessions also give lessons and workshops. Read who they are and get in touch with them directly.',
  about1: "Hi! We're Pieter and Boet. Folk music is a very social and welcoming way to make music together, and it has brought us a lot of joy. We'd love to share that with the people around us.",
  about2: "We're both active in folk music in the Netherlands. We often play together and in several bands, and perform all over the country. Pieter (guitar) plays in Odevare and studied at the Utrecht Conservatory. Boet plays bouzouki and accordion in Celtic Constellation. We also have experience teaching. But we're looking for another, more playful way to share the music: finding things out together, and a session is the perfect setting for that.",
  about3: "For now it's the two of us, but we'd love to see it grow: more sessions, in more places, and more people discovering this music. Sound good? Send us a message!",
  photoAlt: 'Boet (accordion) and Pieter (guitar) playing on a stage',
  playVideo: 'Play the video of the session', soundOn: 'Sound on',
  groupAlt: 'A full folk session: musicians with fiddle, accordion, guitar, bodhrán and harp around tables',
  comingSessions: 'COMING SESSIONS', aboutSessionsBtn: 'ABOUT OUR SESSIONS',
  keepTitle: 'Keep me posted',
  keepSub: 'Can\'t make it now? We\'ll email you when there are new sessions.',
  keepPick: 'YES PLEASE',
  kindsLead: 'There are different kinds of sessions. Choose one to see what to expect.',
  openTunebook: 'OPEN THE TUNEBOOK',
  comingWorkshops: 'COMING WORKSHOPS',
  workshopsPageLead: "Click <b>MORE INFO</b> to see what a workshop is about and who teaches it. Want to join? Click <b>I'LL JOIN</b> and fill in your details at the bottom.",
  teachersPageLead: 'Looking for lessons, or a workshop for your group? These are the teachers who play at the sessions. Get in touch with whoever suits you.',
  teachWithUs: 'Want to teach?',
  teachWithUsText: "Do you play folk music and would you like to give a workshop? We'd love to hear from you at " + MAILA + '.',
  yourDetails: 'YOUR DETAILS',
  fName: 'Name *', fReturning: 'Have you been to one of our activities before?', yes: 'Yes', newHere: "No, I'm new",
  fEmail: 'Email <small>(optional, for a confirmation email)</small>',
  fEmailS: 'Email <span class="only-new">*</span><small class="only-old">(optional, for a confirmation email)</small>', fInstrument: 'Instrument *', fExperience: 'How long have you been playing?', fNote: 'Remark',
  send: 'SEND', signMeUp: 'SIGN ME UP', cancelNote: "Signed up but can't come after all? Let us know at " + MAILA + '.',
  tunesLead: 'Every kind of session has its own tunebook. Learn the tunes by ear if you can; the sheet music is there to help. Click a tune to see it bigger.',
  footText: 'Questions, ideas, or want to help it grow? Send us a message.'
};

const t = (key, vars) => {
  let s = T[lang][key];
  if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(vars[k]); });
  return s;
};
const L = (obj) => (obj && typeof obj === 'object' ? obj[lang] || obj.nl : obj || '');

const DUTCH = new Map();
function applyLanguage() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((n) => {
    if (!DUTCH.has(n)) DUTCH.set(n, n.innerHTML);
    n.innerHTML = lang === 'en' ? EN[n.dataset.i18n] : DUTCH.get(n);
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((n) => {
    if (!DUTCH.has(n)) DUTCH.set(n, n.alt);
    n.alt = lang === 'en' ? EN[n.dataset.i18nAlt] : DUTCH.get(n);
  });
  $('lang').textContent = t('langButton');
  $('lang').setAttribute('aria-label', t('langLabel'));
  showView();
  renderAll();
}
$('lang').addEventListener('click', () => {
  lang = lang === 'nl' ? 'en' : 'nl';
  try { localStorage.setItem('folkLang', lang); } catch (e) {}
  applyLanguage();
});

/* ============================================================
   3. Views
   ============================================================ */

// One page (index.html) with several views, chosen by the address:
//   (none)          home: text, group photo with the video, and what is coming up this month
//   #sessies        coming sessions (click one for more) and signing up for them
//   #over-sessies   what the kinds of sessions are like
//   #workshops      coming workshops (click one for more) and signing up for them
//   #docenten       teachers (hidden for now, see SHOW_TEACHERS)
//   #tunes          tunebooks
//   #over-ons       about us
//   #contact        contact

// The teachers are not shown yet: no Docenten page, and no teacher photo or bio
// with a workshop. To show them again, set this to true and put the two
// Docenten links back in the menus in index.html.
const SHOW_TEACHERS = false;
const PAGES = ['sessies', 'over-sessies', 'workshops', 'docenten', 'tunes', 'over-ons', 'contact']
  .filter((p) => SHOW_TEACHERS || p !== 'docenten');
// the title and the line under it, at the top of each page
const PAGE_HEAD = {
  sessies: { nl: ['Sessies', 'Kies je sessies en meld je onderaan aan.'], en: ['Sessions', 'Choose your sessions and sign up at the bottom.'] },
  'over-sessies': { nl: ['Wat is een sessie?', 'De soorten sessies die we organiseren.'], en: ['What is a session?', 'The kinds of sessions we host.'] },
  workshops: { nl: ['Workshops', 'Leer iets nieuws, samen met anderen.'], en: ['Workshops', 'Learn something new, together with others.'] },
  docenten: { nl: ['Docenten', 'Les nemen bij iemand uit de sessie.'], en: ['Teachers', 'Take lessons from someone at the session.'] },
  tunes: { nl: ['Tunes', 'De tunes die we spelen, om thuis te oefenen.'], en: ['Tunes', 'The tunes we play, to practise at home.'] },
  'over-ons': { nl: ['Over ons', 'Wie we zijn en waarom we dit doen.'], en: ['About us', 'Who we are and why we do this.'] },
  contact: { nl: ['Contact', 'We horen graag van je.'], en: ['Contact', "We'd love to hear from you."] }
};
// old addresses (also from the first site) and the page they go to now
const OLD = { 'aanmelden-sessie': 'sessies', 'aanmelden-workshop': 'workshops', aanmelden: 'sessies', signup: 'sessies', how: 'over-sessies', about: 'over-ons' };
let currentPage = null;

function showView() {
  let hash = decodeURIComponent(location.hash.slice(1));
  if (OLD[hash]) { hash = OLD[hash]; history.replaceState(null, '', '#' + hash); }
  const page = PAGES.includes(hash) ? hash : null;
  const changed = page !== currentPage;
  currentPage = page;
  $('home').hidden = !!page;
  $('sub').hidden = !page;
  document.body.classList.toggle('is-home', !page);
  if (page) {
    document.querySelectorAll('.page').forEach((s) => { s.hidden = s.dataset.page !== page; });
    let [title, lead] = PAGE_HEAD[page][lang];
    if (page === 'sessies' && MAINTENANCE && !DEMO) lead = lang === 'nl' ? 'Even onderhoud: binnenkort weer open.' : 'Down for maintenance: back soon.';
    $('page-title').textContent = title;
    $('page-lead').textContent = lead;
    document.title = title + ' | Folk Muziek Utrecht';
  } else {
    document.title = 'Folk Muziek Utrecht | Folksessies en workshops in Utrecht';
  }
  // the page you are on is underlined in the menu
  document.querySelectorAll('.site-nav a').forEach((a) => {
    const target = a.getAttribute('href').slice(1);
    a.classList.toggle('on', target === page || (page === 'over-sessies' && target === 'sessies'));
  });
  if (changed) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    // tell the rest (the home video) that another view shows; going home by the name or a link
    // only changes the address with pushState, which gives no hashchange
    document.dispatchEvent(new Event('viewchange'));
  }
}
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-top]');
  if (!link) return;
  e.preventDefault();
  if (link.dataset.top === 'home' && currentPage) {   // the name on a page: back to the home page
    history.pushState(null, '', location.pathname + location.search);
    showView();
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});
window.addEventListener('hashchange', showView);

// A reload always starts at the top, not where you had scrolled to.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
// Only the pages get an address (#workshops ...). Anything else after the # is
// dropped, so a reload shows the home page from the top.
if (location.hash && !PAGES.includes(decodeURIComponent(location.hash.slice(1))) && !OLD[decodeURIComponent(location.hash.slice(1))]) {
  history.replaceState(null, '', location.pathname + location.search);
}

// Links to a place on a page (not a page itself) just scroll there and leave
// the address alone.
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const id = decodeURIComponent(link.getAttribute('href').slice(1));
  if (!id || PAGES.includes(id)) return;
  const spot = document.getElementById(id);
  if (!spot) return;
  e.preventDefault();
  if (currentPage) {           // on a page: back to the home page first
    history.pushState(null, '', location.pathname + location.search);
    showView();
    spot.scrollIntoView({ behavior: 'instant' });
  } else {
    spot.scrollIntoView({ behavior: 'smooth' });
  }
});
window.addEventListener('popstate', showView);

/* ============================================================
   4. Sessions and workshops from the Apps Script
   ============================================================ */

let data = { events: [], workshops: [] };
let state = 'loading';    // loading | ok | error | maintenance
const CACHE_KEY = 'folkData2';
const DATES_KEY = 'folkDates';

// The lists say "Laden…" until the sheet has answered, so you never see
// (and tick) sessions that are out of date. The last answer is only used
// when the sheet can't be reached.
async function loadData() {
  if (DEMO) { data = DEMO_DATA; state = 'ok'; renderAll(); return; }
  if (MAINTENANCE) {
    data = { events: [], workshops: [] }; state = 'maintenance';
    document.body.classList.add('maintenance');
    renderAll(); return;
  }
  data = { events: [], workshops: [] };
  state = 'loading';
  renderAll();
  try {
    const res = await fetch(SCRIPT_URL);
    const json = await res.json();
    if (!json.ok) throw new Error(json.error);
    data = { events: json.events || [], workshops: json.workshops || [], learning: json.learning };
    state = 'ok';
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), data })); } catch (e) {}
    // just the dates and kinds, kept between visits, so the tune of the month shows at once next time
    try { localStorage.setItem(DATES_KEY, JSON.stringify(data.events.map((ev) => ({ date: ev.date, type: ev.type })))); } catch (e) {}
  } catch (err) {
    let c = null;
    try { c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null'); } catch (e) {}
    if (c && Date.now() - c.time < 10 * 60 * 1000) { data = c.data; state = 'ok'; }
    else state = 'error';
  }
  renderAll();
}

function dateLabel(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const day = new Date(y, m - 1, d).getDay();
  return T[lang].days[day] + ' ' + d + ' ' + T[lang].months[m - 1];
}
const timeLabel = (x) => [x.start, x.end].filter(Boolean).join(' - ');
const kindOf = (ev) => KINDS.find((k) => k.id === String(ev.type || '').toLowerCase()) || KINDS[0];
const teacherOf = (name) => TEACHERS.find((x) => x.name.toLowerCase() === String(name || '').trim().toLowerCase());

/* ============================================================
   5. Lists
   ============================================================ */

// One line: title + sub-line on the left, two short lines on the right.
function rowParts(r, x, opts) {
  const main = el('span', 'row-main');
  const title = el('span', 'row-title');
  title.append(el('span', 'row-name', opts.title));
  if (x.full) title.append(el('span', 'tag', t('full')));
  main.append(title, el('span', 'row-sub', opts.sub));
  if (opts.more) {
    const more = el('button', 'row-more');
    more.type = 'button';
    more.setAttribute('aria-expanded', 'false');
    more.append(el('span', 'arrow'), el('span', 'more-text', t('moreAbout')));
    main.append(more);
  }
  main.querySelectorAll('span').forEach((s) => { if (s.className.startsWith('row-')) s.style.display = 'block'; });
  r.append(main);
  if (opts.side1 || opts.side2) {    // sessions show no cost / places in the overview (that is under MEER INFO)
    const side = el('span', 'row-side');
    const s1 = el('span', 'row-side1', opts.side1); s1.style.display = 'block';
    const s2 = el('span', 'row-side2', opts.side2); s2.style.display = 'block';
    side.append(s1, s2);
    r.append(side);
  }
  if (x.full) r.classList.add('is-full');
  return r;
}
// The overview. Sessions: just the name, date and time. Workshops also show the cost and places left.
function spotsShort(x) {
  if (x.full || x.spotsLeft == null) return '';
  return x.spotsLeft === 1 ? t('spotShort') : t('spotsShort', { n: x.spotsLeft });
}
function sessionName(ev) {
  const kind = KINDS.find((k) => k.id === String(ev.type || '').toLowerCase());
  return kind ? L(kind.name) : (ev.event || L(KINDS[0].name));
}
function sessionParts(ev) {
  return { title: sessionName(ev), sub: [dateLabel(ev.date), timeLabel(ev)].filter(Boolean).join(' · ') };
}
function workshopParts(ws) {
  return { title: ws.workshop,
           sub: [dateLabel(ws.date), timeLabel(ws), ws.teacher && t('with', { name: ws.teacher })].filter(Boolean).join(' · '),
           side1: ws.cost, side2: spotsShort(ws) };
}

function fillList(box, items, kind, mode) {
  box.textContent = '';
  // the list was emptied to be rebuilt (so nothing is ticked any more): let the form below catch up
  const form = box.closest('form');
  if (form) form.dispatchEvent(new Event('listchange'));
  if (state === 'loading' && !items.length) { box.append(el('p', 'empty', t('loading'))); return; }
  if (state === 'error') { box.append(el('p', 'empty', t('loadError'))); return; }
  if (state === 'maintenance') { box.append(el('p', 'empty', t('maintenance'))); return; }
  if (!items.length) { box.append(el('p', 'empty', t(kind === 'session' ? 'noSessions' : 'noWorkshops'))); return; }
  items.forEach((x) => {
    const parts = kind === 'session' ? sessionParts(x) : workshopParts(x);
    if (mode === 'plain') {
      box.append(rowParts(el('div', 'row'), x, parts));
    } else if (mode === 'open') {
      const btn = rowParts(el('div', 'row'), x, Object.assign({ more: true }, parts));
      const detail = kind === 'session' ? sessionDetail(x) : workshopDetail(x);
      detail.hidden = true;
      const more = btn.querySelector('.row-more');
      more.addEventListener('click', () => {
        const open = more.getAttribute('aria-expanded') !== 'true';
        more.setAttribute('aria-expanded', String(open));
        detail.hidden = !open;
        more.querySelector('.more-text').textContent = t(open ? 'lessAbout' : 'moreAbout');
      });
      // the "ik kom" / "ik doe mee" button next to it: choose it for the form below
      const line = el('div', 'pickrow' + (x.full ? ' is-full' : ''));
      const pick = el('label', 'pick');
      const tick = document.createElement('input');
      tick.type = 'checkbox';
      tick.name = 'pick';
      tick.value = x.id;
      tick.disabled = !!x.full;
      pick.append(tick, el('span', null, x.full ? t('full') : t('iJoin')));
      // sessions: the places left, under IK DOE MEE (workshops show them in the row already)
      const left = kind === 'session' ? spotsShort(x) : '';
      if (left) pick.append(el('span', 'pick-spots', left));
      line.append(btn, pick);
      box.append(line, detail);
    } else {   // pick: tick boxes for the sign-up forms
      const label = el('label', 'row');
      const box2 = document.createElement('input');
      box2.type = 'checkbox';
      box2.name = 'pick';
      box2.value = x.id;
      box2.disabled = !!x.full;
      label.append(box2);
      rowParts(label, x, parts);
      box.append(label);
    }
  });
}

// A click anywhere on a session (or on "houd me op de hoogte") ticks it,
// except on MEER INFO, which opens the details.
document.addEventListener('click', (e) => {
  const line = e.target.closest('.pickrow');
  if (!line || e.target.closest('.row-more, .pick, a')) return;
  const box = line.querySelector('.pick input');
  if (box && !box.disabled) box.click();
});

function spots(x) {
  if (!(x.max > 0)) return '';
  return x.spotsLeft != null && !x.full ? t('spotsLeft', { n: x.spotsLeft, max: x.max }) : t('maxPeople', { max: x.max });
}

// "Meer info": the details, each on its own line with a label (Locatie: ...).
function infoList(lines) {
  const dl = el('dl', 'info');
  lines.forEach(([label, value]) => {
    if (!value) return;
    const dd = el('dd');
    dd.append(value);
    dl.append(el('dt', null, t(label) + ':'), dd);
  });
  return dl;
}
function placesText(x) {
  if (!(x.max > 0)) return '';
  return x.full ? t('full').toLowerCase() + ' (' + t('maxPeople', { max: x.max }) + ')' : spots(x);
}

function sessionDetail(ev) {
  const d = el('div', 'detail');
  if (ev.description) d.append(el('p', null, ev.description));
  const kind = kindOf(ev);
  const aKind = el('a', null, t('readKind', { x: L(kind.name) }));
  aKind.href = '#over-sessies';
  aKind.addEventListener('click', () => { currentKind = kind.id; });
  const aBook = el('a', null, t('seeBook'));
  aBook.href = '#tunes';
  aBook.addEventListener('click', () => { currentBook = kind.book; });
  const kindLine = document.createDocumentFragment();
  kindLine.append(L(kind.name) + ' · ', aKind);
  d.append(infoList([
    ['lLocation', ev.location],
    ['lDate', dateLabel(ev.date)],
    ['lTime', timeLabel(ev)],
    ['lLevel', ev.level],
    ['lCost', ev.cost],
    ['lSpots', placesText(ev)],
    ['lKind', kindLine],
    ['lTunes', aBook]
  ]));
  return d;
}

function workshopDetail(ws) {
  const d = el('div', 'detail');
  const teacher = SHOW_TEACHERS ? teacherOf(ws.teacher) : null;
  if (teacher) {
    const fig = el('div', 'teacher');
    fig.append(face(teacher), el('span', null, teacher.name));
    d.append(fig);
  }
  if (ws.description) d.append(el('p', null, ws.description));
  d.append(infoList([
    ['lTeacher', ws.teacher],
    ['lLocation', ws.location],
    ['lDate', dateLabel(ws.date)],
    ['lTime', timeLabel(ws)],
    ['lLevel', ws.level],
    ['lBring', ws.bring],
    ['lCost', ws.cost],
    ['lSpots', placesText(ws)]
  ]));
  if (teacher) d.append(el('p', 'note', t('teacher') + ': ' + L(teacher.bio)));
  return d;
}

function renderLists() {
  const ev = data.events || [], ws = data.workshops || [];
  fillList($('sessions-list'), ev, 'session', 'open');
  fillList($('workshops-list'), ws, 'workshop', 'open');
}

/* ============================================================
   6. Kinds of session, teachers, tunebooks
   ============================================================ */

let currentKind = KINDS[0].id;
let currentBook = null;
// The tunebook shown: the one picked (a kind's book "irish" also finds "irish-session"), else the first.
function shownBook() {
  return BOOKS.find((b) => b.id === currentBook) || BOOKS.find((b) => currentBook && b.id.startsWith(currentBook + '-')) || BOOKS[0] || null;
}
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

function tabs(box, items, current, onPick, extra) {
  box.textContent = '';
  box.setAttribute('role', 'tablist');
  items.forEach((it) => {
    const b = el('button', 'tab', L(it.name).toUpperCase());
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(it.id === current));
    b.addEventListener('click', () => onPick(it.id));
    box.append(b);
  });
  if (extra) { const b = el('button', 'tab', extra); b.disabled = true; box.append(b); }
}

function renderKinds() {
  tabs($('kind-tabs'), KINDS, currentKind, (id) => { currentKind = id; renderKinds(); });
  $('kind-tabs').hidden = KINDS.length < 2;
  const kind = KINDS.find((k) => k.id === currentKind) || KINDS[0];
  $('kind-name').textContent = L(kind.name);
  const box = $('kind-info');
  box.textContent = '';
  L(kind.info).forEach(([h, ps]) => {
    box.append(el('h3', null, h));
    [].concat(ps).forEach((html) => {
      const p = el('p');
      p.innerHTML = html;    // our own texts (KINDS above), with <strong> and links
      box.append(p);
    });
  });
  $('kind-tunebook').onclick = () => { currentBook = kind.book; };
  const next = (data.events || []).filter((ev) => kindOf(ev) === kind).slice(0, 3).map((ev) => dateLabel(ev.date)).filter(Boolean);
  const name = L(kind.name);
  $('kind-next').textContent = state !== 'ok' ? '' : next.length ? t('nextOf', { x: lang === 'nl' ? name + 's' : name + 's', list: next.join(', ') }) : t('noneOf', { x: name });
}

function face(teacher) {
  const f = el('div', 'face');
  if (teacher.img) { f.style.backgroundImage = 'url("' + teacher.img + '")'; f.style.backgroundSize = 'cover'; f.style.backgroundPosition = 'center'; }
  else f.style.backgroundPosition = teacher.photo;
  f.setAttribute('role', 'img');
  f.setAttribute('aria-label', teacher.name);
  return f;
}

function renderTeachers() {
  const list = $('teachers-list');
  list.textContent = '';
  TEACHERS.forEach((tc, i) => {
    const block = el('div', 'teacher-block' + (i % 2 ? ' flip' : ' grey'));
    const band = el('div', 'band');
    band.append(el('h2', null, tc.name));
    const body = el('div', 'sec-body');
    const text = el('div', 't-text');
    // only the instruments; the rest opens with "meer over ..."
    const bio = el('p', 't-bio', L(tc.bio));
    bio.hidden = true;
    bio.id = 'bio-' + i;
    const btns = el('div', 'btns');
    const name = tc.name.toUpperCase();
    const mail = el('a', 'btn btn-fill', t('mailTeacher', { name: name }));
    mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent((lang === 'nl' ? 'Voor ' : 'For ') + tc.name);
    const more = el('button', 'btn', t('moreAbout', { name: name }));
    more.type = 'button';
    more.setAttribute('aria-expanded', 'false');
    more.setAttribute('aria-controls', bio.id);
    more.addEventListener('click', () => {
      bio.hidden = !bio.hidden;
      more.setAttribute('aria-expanded', String(!bio.hidden));
      more.textContent = t(bio.hidden ? 'moreAbout' : 'lessAbout', { name: name });
    });
    btns.append(mail, more);
    text.append(el('h3', null, L(tc.instruments)), btns, bio);
    body.append(face(tc), text);
    block.append(band, body);
    list.append(block);
  });
  $('teach-with-us').classList.toggle('grey', TEACHERS.length % 2 === 0);   // the next colour in turn
}

function renderBook() {
  const book = shownBook();
  tabs($('book-tabs'), BOOKS, book && book.id, (id) => { currentBook = id; renderBook(); }, t('soon'));
  const box = $('book');
  box.textContent = '';
  if (!book) return;
  const totm = tuneOfMonth(book);
  const waiting = !totm && monthTunes(book).wait;   // still waiting for the session dates
  const hasTotm = !!totm || waiting;
  if (totm) box.append(totmBlock(totm));
  else if (waiting) box.append(totmLoading());
  book.levels.forEach((lv, i) => {
    const sec = el('div', 'level' + ((i + (hasTotm ? 0 : 1)) % 2 ? ' grey' : ''));
    const band = el('div', 'band');
    const h2 = el('h2', null, lv.name);
    if (lv.note) h2.append('  ', el('span', 'band-note', L(lv.note)));
    band.append(h2);
    const body = el('div', 'sec-body');
    const grid = el('div', 'tune-grid');
    lv.tunes.forEach((tune) => {
      const card = el('button', 'tune-card');
      card.type = 'button';
      card.setAttribute('aria-expanded', 'false');
      const img = el('img', 'sheet');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = tune.img;
      img.alt = '';
      img.loading = 'lazy';
      const name = el('span', 'tune-name', tune.name);
      if (tune.audio) name.append(el('span', 'has-audio'));
      card.append(img, name);
      if (totm && tune.name === totm.name) { card.classList.add('is-totm'); card.prepend(el('span', 'totm-mark', '★ ' + t('totm'))); }
      card.addEventListener('click', () => openTune(grid, card, tune));
      grid.append(card);
    });
    body.append(grid);
    sec.append(band, body);
    box.append(sec);
  });
  // At the bottom, only for a book that has one (the Irish session): where to find more tunes.
  if (book.pdf) {
    const sec = el('div', 'level' + ((book.levels.length + (hasTotm ? 0 : 1)) % 2 ? ' grey' : ''));
    const band = el('div', 'band');
    band.append(el('h2', null, t('moreTunesHead')));
    const body = el('div', 'sec-body');
    const btns = el('div', 'btns');
    const pdf = el('a', 'btn btn-fill', t('downloadBook', { name: book.pdf.name.toUpperCase() }));
    pdf.href = book.pdf.src; pdf.download = book.pdf.name + '.pdf';
    const ts = el('a', 'btn', t('toSession'));
    ts.href = 'https://thesession.org/tunes/popular?page=1'; ts.target = '_blank'; ts.rel = 'noopener';
    btns.append(pdf, ts);
    body.append(btns);
    sec.append(band, body);
    box.append(sec);
  }
  // the earlier tunes of the month: a wide third button under the other two
  const prev = monthTunes(book).prev;
  if (prev.length) {
    const last = box.lastElementChild;
    if (book.pdf) last.querySelector('.sec-body').append(...prevTotm(book, prev));
    else {
      const sec = el('div', 'level' + (last && !last.classList.contains('grey') ? ' grey' : ''));
      const body = el('div', 'sec-body');
      body.append(...prevTotm(book, prev));
      sec.append(body);
      box.append(sec);
    }
  }
}

// The tunes of the month of a tunebook (from Drive, each with its month "2027-01").
// Shown is the one for the month of the next session of this tunebook: after the
// last session of a month, next month's tune comes up, so people can prepare.
// Earlier months go in the foldout at the bottom; later ones stay hidden.
const ymOf = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
function monthTunes(book) {
  if (!book) return { cur: null, prev: [] };
  const list = book.totms || (book.totm ? [book.totm] : []);
  if (!list.length) return { cur: null, prev: [] };
  if (!list[0].month) return { cur: list[0], prev: [] };   // one tune without a month: always shown
  // While the sheet loads, use the session dates from the last visit; on a first visit, wait,
  // so it never flips from one month's tune to the next.
  let events = data.events || [];
  if (state === 'loading') {
    try { events = JSON.parse(localStorage.getItem(DATES_KEY) || 'null'); } catch (e) { events = null; }
    if (!events) return { cur: null, prev: [], wait: true };
  }
  const now = new Date();
  const cal = ymOf(now);
  const today = cal + '-' + String(now.getDate()).padStart(2, '0');
  const kinds = KINDS.filter((k) => book.id === k.book || book.id.startsWith(k.book + '-'));
  const next = events.filter((ev) => ev.date >= today && kinds.includes(kindOf(ev))).map((ev) => ev.date).sort()[0];
  const target = next && next.slice(0, 7) > cal ? next.slice(0, 7) : cal;
  const cur = list.filter((x) => x.month >= cal && x.month <= target).pop() || null;
  const prev = list.filter((x) => x.month < (cur ? cur.month : cal)).reverse();
  return { cur: cur, prev: prev };
}
// A tune of the month that is also in a level: use that one (so its card is marked).
function withLevel(book, totm) {
  if (!totm) return null;
  const name = totm.name.toLowerCase();
  for (const lv of book.levels) {
    const tune = lv.tunes.find((x) => x.name.toLowerCase() === name);
    if (tune) return Object.assign({}, totm, tune, { audio: tune.audio || totm.audio });
  }
  return totm;
}
function tuneOfMonth(book) { return book ? withLevel(book, monthTunes(book).cur) : null; }
const monthLabel = (ym) => T[lang].months[Number(ym.slice(5)) - 1] + ' ' + ym.slice(0, 4);

// At the bottom of the tunebook: the earlier tunes of the month, folded away
// behind a wide button with a yellow border. Returns the button and the grid.
function prevTotm(book, prev) {
  const btn = el('button', 'btn btn-wide btn-prev-totm');
  btn.type = 'button';
  btn.setAttribute('aria-expanded', 'false');
  btn.append(el('span', 'arrow'), el('span', 'more-text', t('prevTotmShow')));
  const grid = el('div', 'tune-grid');
  grid.hidden = true;
  prev.forEach((x) => {
    const tune = withLevel(book, x);
    const card = el('button', 'tune-card');
    card.type = 'button';
    card.setAttribute('aria-expanded', 'false');
    const img = el('img', 'sheet');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = tune.img;
    img.alt = '';
    const name = el('span', 'tune-name', tune.name);
    if (tune.audio) name.append(el('span', 'has-audio'));
    card.append(el('span', 'totm-month', monthLabel(x.month)), img, name);
    card.addEventListener('click', () => openTune(grid, card, tune));
    grid.append(card);
  });
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    grid.hidden = !open;
    btn.querySelector('.more-text').textContent = t(open ? 'prevTotmHide' : 'prevTotmShow');
  });
  return [btn, grid];
}

// While the session dates load (first visit): the yellow bar with a small spinner.
function totmLoading() {
  const sec = el('div', 'totm grey');
  const band = el('div', 'band');
  band.append(el('h2', null, '★ ' + t('totm')));
  const body = el('div', 'sec-body');
  body.append(el('div', 'spinner'));
  sec.append(band, body);
  return sec;
}

// The "I am learning this tune" button (pressed: an offer to undo it) and how many people are. The browser remembers your
// own choice; the script only keeps a random id per browser, to count.
const LEARN_KEY = 'folkLearning';   // { tune name: true }
const LEARNER_KEY = 'folkLearner';  // this browser's random id
const learnKey = (tune) => tune.name.toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 100);
let myTunes = {};
try { myTunes = JSON.parse(localStorage.getItem(LEARN_KEY) || '{}') || {}; } catch (e) {}

function learnerId() {
  let id = '';
  try { id = localStorage.getItem(LEARNER_KEY) || ''; } catch (e) {}
  if (!/^[a-z0-9]{8,24}$/.test(id)) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => (n % 36).toString(36)).join('');
    try { localStorage.setItem(LEARNER_KEY, id); } catch (e) {}
  }
  return id;
}

function learnRow(tune) {
  const key = learnKey(tune);
  const row = el('div', 'learn');
  const btn = el('button', 'learn-box learn-btn');
  btn.type = 'button';
  const label = el('span');
  btn.append(label);
  // the square on the left: empty until you are learning the tune; clicking it works too
  const square = el('div', 'learn-box learn-square');
  square.setAttribute('aria-hidden', 'true');
  const check = el('span', 'learn-check', '✓');
  square.append(check);
  square.addEventListener('click', () => btn.click());
  const counter = el('div', 'learn-box learn-count');
  counter.setAttribute('aria-live', 'polite');
  const num = el('b');
  const words = el('span');
  counter.append(num, words);
  const paint = () => {
    const mine = !!myTunes[key];
    btn.classList.toggle('on', mine);
    square.classList.toggle('on', mine);
    check.hidden = !mine;
    label.textContent = t(mine ? 'learnStop' : 'learnStart');
    // without an answer from the script there is no number yet
    const n = data.learning ? data.learning[key] || 0 : null;
    num.textContent = n === null ? '…' : n;
    words.textContent = t(n === 1 ? 'learnOne' : 'learnMany');
  };
  const save = (mine) => {
    if (mine) myTunes[key] = true; else delete myTunes[key];
    try { localStorage.setItem(LEARN_KEY, JSON.stringify(myTunes)); } catch (e) {}
  };
  btn.addEventListener('click', async () => {
    const mine = !myTunes[key];
    const before = data.learning ? data.learning[key] || 0 : null;
    save(mine);
    if (before !== null) data.learning[key] = Math.max(0, before + (mine ? 1 : -1));
    paint();
    if (DEMO) return;
    btn.disabled = true;   // one at a time, so the answers can't cross
    try {
      const r = await fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ kind: 'learn', tune: key, id: learnerId(), learning: mine }) });
      const res = await r.json();
      if (!res.ok || typeof res.count !== 'number') throw new Error(res.error);
      if (data.learning) data.learning[key] = res.count;
    } catch (e) {
      save(!mine);   // not saved: put it back
      if (before !== null) data.learning[key] = before;
    }
    btn.disabled = false;
    paint();
    // the page was drawn again while we were waiting: draw it once more with the new number
    if (!row.isConnected && !tuneBox.open) renderBook();
  });
  paint();
  row.append(square, btn, counter);
  return row;
}

// The yellow block at the top of the tunebook: title and text, the sheet
// music, then the recording and a button to see it full size.
function totmBlock(tune) {
  const sec = el('div', 'totm grey');
  const band = el('div', 'band');
  band.append(el('h2', null, '★ ' + t('totm') + (tune.month ? ' - ' + T[lang].months[Number(tune.month.slice(5)) - 1] : '')));
  const body = el('div', 'sec-body');
  const head = el('div', 'totm-head');
  head.append(el('h3', null, tune.name));
  if (tune.kind) head.append(el('p', 'note', tune.kind));
  const p = el('p', 'totm-text');
  const own = tune.text && tune.text[lang];   // from the "info" file in Drive: plain text, *word* is italic
  if (own) p.innerHTML = esc(own).replace(/\*([^*]+)\*/g, '<i>$1</i>');
  else p.innerHTML = t('totmText', { name: esc(tune.name) });     // our own text, with <b>
  const sheet = el('button', 'totm-sheet');
  sheet.type = 'button';
  sheet.setAttribute('aria-label', t('totmOpen'));
  const img = el('img');
  img.src = tune.img;
  img.alt = tune.name;
  sheet.append(img);
  const open = el('button', 'btn btn-fill', t('totmOpen'));
  open.type = 'button';
  const show = () => {
    openTune(null, document.querySelector('.tune-card.is-totm') || sheet, tune);
  };
  sheet.addEventListener('click', show);
  open.addEventListener('click', show);
  body.append(head, p, sheet);
  if (tune.audio) {
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.preload = 'none';
    audio.src = audioSrc(tune);
    body.append(audio);
  }
  const btns = el('div', 'btns');
  btns.append(open);
  body.append(learnRow(tune), btns);
  sec.append(band, body);
  return sec;
}

// Only one recording at a time: starting one stops the others.
document.addEventListener('play', (e) => {
  document.querySelectorAll('audio, video').forEach((m) => { if (m !== e.target && !m.paused) m.pause(); });
}, true);

// A tune opens full size over the page (a <dialog>): Esc, the × or a click
// next to it closes it again.
const tuneBox = $('tune-dialog');
function closeTune() {
  if (tuneBox.open) tuneBox.close();
}
tuneBox.addEventListener('close', () => {
  tuneBox.querySelectorAll('audio').forEach((au) => au.pause());
  const card = document.querySelector('.tune-card[aria-expanded="true"]');
  if (card) { card.setAttribute('aria-expanded', 'false'); card.focus(); }
});
tuneBox.addEventListener('click', (e) => { if (e.target === tuneBox) closeTune(); });   // the dark part around it

function openTune(grid, card, tune) {
  closeTune();
  card.setAttribute('aria-expanded', 'true');
  const box = $('tune-dialog-in');
  box.textContent = '';
  const head = el('div', 't-head');
  const titles = el('div');
  const totm = tuneOfMonth(shownBook());
  if (totm && totm.name === tune.name) titles.append(el('p', 'totm-label', '★ ' + t('totm')));
  titles.append(el('h3', null, tune.name));
  if (tune.kind) titles.append(el('p', 'note', tune.kind));
  const x = el('button', 'close', '×');
  x.type = 'button';
  x.setAttribute('aria-label', t('close'));
  x.addEventListener('click', closeTune);
  head.append(titles, x);
  const img = el('img', 't-sheet');
  img.src = tune.img;
  img.alt = tune.name;
  box.append(head, img);
  if (tune.audio) {
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.preload = 'none';
    audio.src = audioSrc(tune);
    box.append(audio);
  }
  const links = el('div', 'links');
  // the "optional link" from the info sheet: any web address
  const link = tune.link || (tune.session && 'https://thesession.org/tunes/' + tune.session);
  let host = '';
  try { host = link && /^https?:$/.test(new URL(link).protocol) ? new URL(link).hostname.replace(/^www\./, '') : ''; } catch (e) { host = ''; }
  if (host) {
    const a = el('a', null, host === 'thesession.org' ? t('listen') : t('linkOn', { host: host }));
    a.href = link;
    a.target = '_blank'; a.rel = 'noopener noreferrer';
    links.append(a);
  }
  const s = el('a', null, t('sheet'));
  s.href = img.src; s.target = '_blank';
  links.append(s);
  box.append(links);
  tuneBox.setAttribute('aria-label', tune.name);
  tuneBox.showModal();
  x.focus();
}

// The home page shows what is coming up in the next month: sessions and
// workshops, by date, each with a button to its page. Nothing that month?
// Then the first one after it.
function renderNext() {
  const box = $('next-session');
  box.textContent = '';
  if (state === 'loading') { box.append(el('p', 'empty', t('loading'))); return; }
  if (state === 'error') { box.append(el('p', 'empty', t('loadError'))); return; }
  if (state === 'maintenance') { box.append(el('p', 'empty', t('maintenance'))); return; }
  const today = new Date();
  const iso = (dt) => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  const from = iso(today);
  const until = iso(new Date(today.getFullYear(), today.getMonth() + 1, today.getDate()));
  const all = [
    ...(data.events || []).map((x) => ({ x: x, kind: 'session' })),
    ...(data.workshops || []).map((x) => ({ x: x, kind: 'workshop' }))
  ].filter((a) => a.x.date && a.x.date >= from)
   .sort((a, b) => (a.x.date + (a.x.start || '')).localeCompare(b.x.date + (b.x.start || '')));
  let shown = all.filter((a) => a.x.date <= until);
  if (!all.length) { box.append(el('p', 'empty', t('nothingPlanned'))); return; }
  if (!shown.length) { box.append(el('p', 'empty', t('nothingThisMonth'))); shown = [all[0]]; }
  for (const { x, kind } of shown) {
    const [y, m, d] = x.date.split('-').map(Number);
    const card = el('div', 'next-card' + (x.full ? ' is-full' : ''));
    const date = el('div', 'next-date');
    date.append(el('div', 'm', T[lang].months[m - 1].slice(0, 3)), el('div', 'd', String(d)),
                el('div', 'w', T[lang].days[new Date(y, m - 1, d).getDay()]));
    const info = el('div', 'next-info');
    info.append(el('span', 'next-kind', t(kind === 'session' ? 'kindSession' : 'kindWorkshop')));
    info.append(el('b', null, kind === 'session' ? sessionName(x) : (x.workshop || x.event || '')));
    info.append(el('span', null, [timeLabel(x), x.location].filter(Boolean).join(' · ')));
    const left = x.full ? t('full') : spotsShort(x);
    if (left) info.append(el('span', x.full ? 'next-full' : null, left));
    const btn = el('a', 'btn btn-fill', t(kind === 'session' ? 'moreSessionsBtn' : 'moreWorkshopsBtn'));
    btn.href = kind === 'session' ? '#sessies' : '#workshops';
    card.append(date, info, btn);
    box.append(card);
  }
}

// The coming sessions and workshops as schema.org Events, so search engines can show them
// (with date, time and place) in their results.
function renderEventData() {
  let tag = document.getElementById('ld-events');
  if (state !== 'ok' || DEMO) { if (tag) tag.remove(); return; }
  const today = new Date().toISOString().slice(0, 10);
  const when = (x, time) => x.date + (time ? 'T' + time : '');
  const toEvent = (x, kind) => {
    const ev = {
      '@type': 'Event',
      name: (kind === 'session' ? dutchName(x) : (x.workshop || x.event || 'Workshop')) + ' - Folk Muziek Utrecht',
      startDate: when(x, x.start),
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      organizer: { '@id': 'https://www.folkmuziekutrecht.nl/#org' },
      url: 'https://www.folkmuziekutrecht.nl/#' + (kind === 'session' ? 'sessies' : 'workshops'),
      image: 'https://www.folkmuziekutrecht.nl/assets/img/og-image.jpg',
      description: kind === 'session'
        ? 'Open folksessie in Utrecht: samen Ierse en andere folktunes spelen. Alle niveaus welkom, aanmelden via de website.'
        : 'Workshop van Folk Muziek Utrecht. Aanmelden via de website.'
    };
    if (x.end) ev.endDate = when(x, x.end);
    if (x.location) {
      ev.location = { '@type': 'Place', name: x.location,
        address: { '@type': 'PostalAddress', streetAddress: x.location, addressLocality: 'Utrecht', addressCountry: 'NL' } };
    }
    return ev;
  };
  const items = [
    ...(data.events || []).filter((x) => x.date >= today).map((x) => toEvent(x, 'session')),
    ...(data.workshops || []).filter((x) => x.date >= today).map((x) => toEvent(x, 'workshop'))
  ];
  if (!items.length) { if (tag) tag.remove(); return; }
  if (!tag) { tag = document.createElement('script'); tag.type = 'application/ld+json'; tag.id = 'ld-events'; document.head.append(tag); }
  tag.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': items });
}
// the Dutch name of a session, whatever language is shown
function dutchName(ev) {
  const kind = KINDS.find((k) => k.id === String(ev.type || '').toLowerCase());
  return kind ? kind.name.nl : (ev.event || KINDS[0].name.nl);
}

function renderAll() {
  renderEventData();
  renderNext();
  renderLists();
  renderKinds();
  renderTeachers();
  if (!tuneBox.open) renderBook();
}

/* ============================================================
   7. Sign-up forms
   ============================================================ */

function setupForm(form, kind) {
  const msg = form.querySelector('.msg');
  const submit = form.querySelector('[type=submit]');
  const show = (cls, text) => { msg.className = 'msg ' + cls; msg.textContent = text; };
  // What the form shows: nothing until something in the list is ticked, then (sessions)
  // the "been here before?" question and the sign-up button, and the other fields
  // once that question is answered.
  // "Keep me posted" on its own skips the question: the fields come straight away.
  const update = () => {
    const picked = !!form.querySelector('[name=pick]:checked');
    const posted = kind === 'session' && form.updates.checked;
    const ret = form.querySelector('[name=returning]:checked');
    form.classList.toggle('open', picked || posted || form.classList.contains('done'));
    form.classList.toggle('fields', kind === 'workshop' || !!ret || (posted && !picked));
    // newcomers, and people who want to be kept posted, give their details
    if (kind === 'session') form.classList.toggle('is-new', (ret || {}).value === 'no' || posted);
  };
  form.addEventListener('change', () => {
    if (form.classList.contains('done')) { form.classList.remove('done'); show('', ''); }   // a new choice: the old thank-you goes
    update();
  });
  form.addEventListener('listchange', update);
  if (kind === 'session') {
    // A second click on the chosen answer unticks it again (and hides the rest).
    form.querySelectorAll('[name=returning]').forEach((r) => {
      let was = false;
      r.addEventListener('pointerdown', () => { was = r.checked; });
      r.closest('label').addEventListener('pointerdown', () => { was = r.checked; });
      r.addEventListener('click', () => {
        if (was) { r.checked = false; was = false; form.dispatchEvent(new Event('change')); }
      });
    });
  }
  update();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    show('', '');
    const fd = new FormData(form);
    const v = (k) => String(fd.get(k) || '').trim();
    const ids = fd.getAll('pick');
    const posted = kind === 'session' && v('updates') === 'yes';     // "keep me posted", with or without a session
    const isNew = kind === 'workshop' || v('returning') === 'no' || posted;
    if (!ids.length && !posted) return show('err', t(kind === 'session' ? 'errChooseS' : 'errChooseW'));
    if (kind === 'session' && ids.length && !v('returning')) return show('err', t('errReturning'));
    if (!v('name')) { form.name.focus(); return show('err', t('errName')); }
    // Email: newcomers and "keep me posted" must give it (we want to be able to reach them).
    // For returning visitors and workshops it is optional: with it comes a confirmation.
    const needsEmail = kind === 'session' && (v('returning') === 'no' || posted);
    if (needsEmail && !v('email')) { form.email.focus(); return show('err', t(posted ? 'errEmailPosted' : 'errEmailNew')); }
    if (v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) { form.email.focus(); return show('err', t(needsEmail ? 'errEmailValid' : 'errEmail')); }
    if (isNew && !v('instrument')) { form.instrument.focus(); return show('err', t('errInstrument')); }

    const payload = kind === 'session'
      ? { events: ids, updates: posted, returning: v('returning') === 'yes', name: v('name'), email: v('email'), instrument: isNew ? v('instrument') : '',
          experience: isNew ? v('experience') : '', note: isNew ? v('note') : '', website: v('website'), lang: lang }
      : { kind: 'workshop', workshops: ids, name: v('name'), email: v('email'), instrument: v('instrument'), note: v('note'), website: v('website'), lang: lang };

    submit.disabled = true;
    const label = submit.innerHTML;
    submit.textContent = t('sending');
    try {
      let res;
      if (DEMO) { await new Promise((r) => setTimeout(r, 600)); res = { ok: true }; }
      else {
        // text/plain keeps this a "simple" request, so the browser skips the CORS preflight.
        const r = await fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
        res = await r.json();
      }
      if (!res.ok) {
        if (res.code === 'email') { form.email.focus(); return show('err', t('errEmailDomain')); }
        if (res.code === 'needEmail') { form.email.focus(); return show('err', t('errEmailNew')); }
        if (res.full && res.full.length) { sessionStorage.removeItem(CACHE_KEY); loadData(); return show('err', t(res.full.length === 1 ? 'fullOne' : 'fullMany')); }
        throw new Error('not saved');
      }
      show('ok', t(ids.length ? 'thanks' : 'thanksPosted') + (res.full && res.full.length ? t('alreadyFull', { list: res.full.join('; ') }) : ''));
      showSignedUp(msg, ids, kind, res.full || [], !!v('email'));
      form.reset();
      form.classList.add('done');   // keep the thank-you in view
      update();
      if (!DEMO) { sessionStorage.removeItem(CACHE_KEY); loadData(); }
    } catch (err) {
      show('err', t(err instanceof TypeError ? 'errNetwork' : 'errGeneric'));
    } finally {
      submit.disabled = false;
      submit.innerHTML = label;
    }
  });
}
// After signing up: a confirmation email is on its way, what they just signed up for, then the thank-you.
function showSignedUp(msg, ids, kind, full, mailed) {
  const pool = kind === 'session' ? (data.events || []) : (data.workshops || []);
  const isFull = (x) => full.some((f) => kind === 'session'
    ? f.indexOf(x.event || '') === 0 && x.date && f.indexOf(' ' + Number(x.date.split('-')[2]) + ' ') > -1 && (!x.start || f.indexOf(x.start) > -1)
    : f === x.workshop);
  const items = ids.map((id) => pool.find((x) => String(x.id) === String(id))).filter((x) => x && !isFull(x));
  if (!items.length) return;
  const list = el('ul', 'msg-list');
  for (const x of items) {
    const title = kind === 'session' ? sessionName(x) : (x.workshop || x.event || '');
    list.append(el('li', null, [title, dateLabel(x.date), timeLabel(x), x.location].filter(Boolean).join(' · ')));
  }
  const thanks = msg.textContent;   // the thank-you goes to the bottom, the warning to the top
  msg.textContent = '';
  msg.append(el('span', 'msg-top', t(mailed ? 'noConfirm' : 'noMail')), el('span', 'msg-head', t('signedUpFor')), list, el('span', 'msg-note', thanks));
}

/* ---------- typo check on the email address ----------
   When the email field is left: a domain that is one or two letters off a
   well-known one ("gmial.com", "hotmail.con") gets a "Did you mean ...?" under
   the field; a click on it fixes the address. Nothing is sent anywhere for this.
   Whether a domain exists at all is checked by the script when signing up. */
const MAIL_DOMAINS = ['gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.nl', 'outlook.com', 'outlook.nl', 'live.nl', 'live.com',
  'msn.com', 'yahoo.com', 'icloud.com', 'me.com', 'ziggo.nl', 'kpnmail.nl', 'kpnplanet.nl', 'planet.nl', 'home.nl',
  'xs4all.nl', 'hetnet.nl', 'chello.nl', 'upcmail.nl', 'telfort.nl', 'casema.nl', 'quicknet.nl', 'solcon.nl',
  'protonmail.com', 'proton.me', 'pm.me', 'gmx.com', 'gmx.net', 'web.de', 'yahoo.co.uk', 'students.uu.nl', 'uu.nl', 'hu.nl'];
function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);   // swapped letters
    }
  }
  return d[a.length][b.length];
}
function suggestEmail(value) {
  const m = String(value).trim().toLowerCase().match(/^([^\s@]+)@([^\s@]+)$/);
  if (!m) return '';
  let domain = m[2].replace(/,/g, '.').replace(/\.+$/, '');
  if (MAIL_DOMAINS.includes(domain)) return domain === m[2] ? '' : m[1] + '@' + domain;   // e.g. "gmail,com"
  domain = domain.replace(/\.(con|cmo|ocm|co|cm|om|comm)$/, '.com').replace(/\.(nll|nk|ml|n|bl)$/, '.nl');
  let best = '', bestD = 3;
  for (const d of MAIL_DOMAINS) {
    const dist = editDistance(domain, d);
    if (dist < bestD) { best = d; bestD = dist; }
  }
  if (!best && domain !== m[2]) best = domain;   // only the ending was off, e.g. "ziggo.nll"
  if (!best || best === m[2] || (bestD === 2 && domain.length < 7)) return '';
  return m[1] + '@' + best;
}
document.querySelectorAll('.signup input[name=email]').forEach((input) => {
  const hint = el('button', 'email-hint');
  hint.type = 'button';
  hint.hidden = true;
  input.after(hint);
  const check = () => {
    const better = suggestEmail(input.value);
    hint.hidden = !better;
    hint.dataset.value = better;
    if (better) hint.textContent = t('didYouMean', { x: better });
  };
  input.addEventListener('blur', check);
  input.addEventListener('input', () => { if (!hint.hidden) check(); });
  hint.addEventListener('click', () => { input.value = hint.dataset.value; hint.hidden = true; input.focus(); });
});

setupForm($('form-sessions'), 'session');
setupForm($('form-workshops'), 'workshop');

/* ---------- start ---------- */
applyLanguage();
loadData();

/* ============================================================
   8. Home page extras
   ============================================================ */

/* ============================================================
   The instrument in the red circle on the home page: a different one on every
   load, and it tilts in small steps while you scroll (like on the old site:
   it jumps straight to its next angle, and not too quickly when scrolling fast).
   ============================================================ */
(function instrument() {
  const img = document.querySelector('.next-inst img');
  if (!img) return;
  const names = ['whistle', 'violin', 'bodhran', 'guitar'];
  let prev = null;
  try { prev = sessionStorage.getItem('inst'); } catch (e) { /* no storage: any one */ }
  const choices = names.filter((n) => n !== prev);   // never the same one twice in a row
  const name = choices[Math.floor(Math.random() * choices.length)];
  try { sessionStorage.setItem('inst', name); } catch (e) { /* fine */ }
  img.src = 'assets/img/' + name + '.webp';
  img.className = 'inst-' + name;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const arc = [-6, 8, -2, 5, -8, 1, 7, -4, 3, -7];
  const stride = 70;
  let last = window.scrollY;
  let lastTime = performance.now();
  let progress = last / stride;
  window.addEventListener('scroll', () => {
    const scroll = window.scrollY;
    const now = performance.now();
    const gap = Math.max(now - lastTime, 16);
    const delta = scroll - last;
    last = scroll;
    lastTime = now;
    if (currentPage) return;   // only on the home page
    const requested = delta / stride;
    const fast = Math.abs(delta) / gap > 0.8;
    progress = scroll <= 0 ? 0 : progress + (fast ? Math.sign(requested) * Math.min(Math.abs(requested), gap / 450) : requested);
    const steps = Math.floor(progress);
    const turn = steps <= 0 ? 0 : arc[(steps - 1) % arc.length];
    img.style.transform = 'rotate(' + (turn - 8) + 'deg)';
  }, { passive: true });
})();

/* ============================================================
   The video on the home page photo (The Kesh, played at a session; the photo
   is its first frame). It loads in the background after the page and starts
   by itself, without sound, once enough is in to play it through. A button in
   the corner turns the sound on and off; a click anywhere on the playing video
   does the same. It can't be paused: while it plays there is no pause sign. Once it has ended, the grey
   play sign on the photo starts it again.
   With "reduce motion" or data saver on, the video isn't loaded at all: just
   the photo. If the browser won't start it by itself, the photo stays too.
   ============================================================ */
(function heroVideo() {
  const video = $('hero-video'), play = $('hero-play'), sound = $('hero-sound');
  if (!video || !play || !sound) return;
  const box = video.parentNode;
  // WebM is smaller; older iPhones only play the MP4
  const SRC = video.canPlayType('video/webm; codecs="vp9, opus"') ? 'assets/video/kesh.webm' : 'assets/video/kesh.mp4';
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  if (saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // just the photo
  video.muted = true;
  // The sound button fades in once the video plays.
  const showSound = () => {
    if (!sound.hidden) return;
    sound.hidden = false;
    void sound.offsetWidth;   // let it be drawn at opacity 0 first, so the fade runs
    sound.classList.add('on');
  };
  const hideSound = () => { sound.classList.remove('on'); sound.hidden = true; };
  video.addEventListener('play', showSound);
  // A soft start: from standing still, very slowly at first, up to full speed after 4 seconds.
  // Only from the beginning and without sound (slowed-down music sounds wrong).
  const RAMP = 4000;
  let ramp = 0;   // the running animation frame, 0 when there is none
  const fullSpeed = () => { cancelAnimationFrame(ramp); ramp = 0; video.playbackRate = 1; };
  const softStart = () => {
    fullSpeed();
    if (!video.muted || video.currentTime > .05) return;
    const SLOWEST = .07;   // browsers don't play slower than about 1/16
    video.playbackRate = SLOWEST;
    let from = 0;
    const step = (now) => {
      if (video.paused) { fullSpeed(); return; }
      if (!from) from = now;
      const x = Math.min(1, (now - from) / RAMP);
      if (x === 1) { fullSpeed(); return; }
      video.playbackRate = Math.max(SLOWEST, x * x * (3 - 2 * x));   // slow, then faster, then level
      ramp = requestAnimationFrame(step);
    };
    video.addEventListener('playing', () => { if (!ramp) ramp = requestAnimationFrame(step); }, { once: true });
  };
  let ready = false;
  let resumeOnHome = false;   // it was playing (or about to start) when you left the home page
  const onReady = () => {
    if (ready) return;
    ready = true;
    // start 3.5 seconds after the page opened at the earliest, so the photo is seen first
    setTimeout(() => {
      if (currentPage) { resumeOnHome = true; return; }   // starts once you are back home
      if (!video.paused) return;
      video.hidden = false;
      // if the browser won't start it, its first frame just stays (it looks like the photo)
      softStart();
      video.play().catch(() => {});
    }, Math.max(0, 3500 - performance.now()));
  };
  // As soon as its first frame is in, show it instead of the photo (still standing still),
  // so the switch to playing later can't be seen at all.
  video.addEventListener('loadeddata', () => { if (video.currentTime === 0) video.hidden = false; }, { once: true });
  video.addEventListener('canplaythrough', onReady);
  // Some browsers (iPhone) don't load ahead: start anyway once the video is known.
  video.addEventListener('loadedmetadata', () => setTimeout(() => {
    const ahead = video.buffered.length ? video.buffered.end(video.buffered.length - 1) : 0;
    if (ahead < 2) onReady();
  }, 3500), { once: true });
  const start = () => { video.preload = 'auto'; video.src = SRC; };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);

  let userPaused = false;
  // only starts it: there is no pausing (the sign is hidden while it plays)
  const toggle = () => {
    if (video.paused) { userPaused = false; video.hidden = false; softStart(); video.play(); }
  };
  // A browser pauses a muted video while the page is in the background: carry on when it's back.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !video.hidden && video.paused && !userPaused && !currentPage) video.play().catch(() => {});
  });
  const setMuted = (m) => {
    if (!m) fullSpeed();
    video.muted = m;
    sound.setAttribute('aria-pressed', String(!m));
    box.classList.toggle('unmuted', !m);
  };
  play.addEventListener('click', toggle);
  // a click anywhere on the playing video turns the sound on or off, like the button
  video.addEventListener('click', () => {
    if (video.paused) toggle();
    else setMuted(!video.muted);
  });
  sound.addEventListener('click', () => setMuted(!video.muted));
  // the M key does the same (not while typing in a field, and only on the home page)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'm' && e.key !== 'M') return;
    if (e.ctrlKey || e.metaKey || e.altKey || currentPage || sound.hidden) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    sound.click();
  });
  video.addEventListener('play', () => {
    box.classList.add('playing');
    video.classList.remove('fade-out');
  });
  video.addEventListener('pause', () => {
    box.classList.remove('playing');
  });
  // At the end: fade back to the photo, then rewind so the triangle starts it again.
  video.addEventListener('ended', () => {
    hideSound();
    play.hidden = false;
    video.classList.add('fade-out');
    setTimeout(() => {
      if (!video.ended) return;   // started again during the fade
      video.hidden = true;
      video.classList.remove('fade-out');
      video.currentTime = 0;
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900);
  });
  // Another page: pause it (no music under the other pages). Back home: it plays on.
  document.addEventListener('viewchange', () => {
    if (currentPage) {
      if (!video.paused) { resumeOnHome = true; video.pause(); }
    } else if (resumeOnHome) {
      resumeOnHome = false;
      userPaused = false;
      video.hidden = false;
      softStart();
      video.play().catch(() => {});
    }
  });
})();

// "Wat is een sessie?" on the home page folds a short explanation open and closed.
(function whatIsASession() {
  const btn = $('what-btn'), text = $('what-text');
  if (!btn || !text) return;
  btn.addEventListener('click', () => {
    text.hidden = !text.hidden;
    btn.setAttribute('aria-expanded', String(!text.hidden));
  });
})();

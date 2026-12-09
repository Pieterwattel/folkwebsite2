/* Starts the "Tunebooks" GitHub Action when something in the Drive folder
   "tunebooks" has changed (or a new month has begun), so the site follows
   within about 10 minutes. GitHub's own hourly schedule is unreliable: it
   often skips runs for hours.

   Put this file next to Code.gs in the same Apps Script project (+ next to
   Files, Script, name it tunebooks-trigger). Then once:
   1. Project Settings (gear) > Script Properties, add:
        GITHUB_TOKEN         a fine-grained token from github.com > Settings >
                             Developer settings > Fine-grained tokens: only the
                             repository folkwebsite2, permission "Actions: Read and write"
        TUNEBOOKS_FOLDER_ID  the id of the Drive folder "tunebooks" (the last part
                             of its address in Drive)
   2. Choose the function setupTunebooksTrigger above the editor and press Run
      (allow access when asked). It checks every 10 minutes from then on.
   No new deployment is needed: this does not change the web app.
   Starting the sync by hand: run the function syncTunebooksNow. */

const GITHUB_REPO = 'Pieterwattel/folkwebsite2';
const GITHUB_WORKFLOW = 'tunebooks.yml';

function setupTunebooksTrigger() {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === 'checkTunebooks')
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('checkTunebooks').timeBased().everyMinutes(10).create();
  checkTunebooks();
}

// Every 10 minutes: a fingerprint of all names and change times in the folder.
// When it differs from last time, start the sync.
function checkTunebooks() {
  const props = PropertiesService.getScriptProperties();
  const folder = DriveApp.getFolderById(props.getProperty('TUNEBOOKS_FOLDER_ID'));
  const parts = [Utilities.formatDate(new Date(), 'Europe/Amsterdam', 'yyyy-MM')];   // a new month: new tune of the month
  (function walk(f, path) {
    parts.push(path + '|' + f.getLastUpdated().getTime());
    const files = f.getFiles();
    while (files.hasNext()) {
      const x = files.next();
      parts.push(path + '/' + x.getName() + '|' + x.getId() + '|' + x.getLastUpdated().getTime());
    }
    const subs = f.getFolders();
    while (subs.hasNext()) { const s = subs.next(); walk(s, path + '/' + s.getName()); }
  })(folder, '');
  parts.sort();
  const sig = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, parts.join('\n')));
  if (sig === props.getProperty('TUNEBOOKS_SIG')) return;
  if (startTunebooksAction_()) props.setProperty('TUNEBOOKS_SIG', sig);   // failed: try again next time
}

function syncTunebooksNow() {
  Logger.log(startTunebooksAction_() ? 'Started: GitHub > Actions > Tunebooks' : 'Did not start, see above');
}

function startTunebooksAction_() {
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  const res = UrlFetchApp.fetch(
    'https://api.github.com/repos/' + GITHUB_REPO + '/actions/workflows/' + GITHUB_WORKFLOW + '/dispatches', {
      method: 'post',
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
      payload: JSON.stringify({ ref: 'main' }),
      muteHttpExceptions: true,
    });
  if (res.getResponseCode() === 204) return true;
  Logger.log('GitHub answered ' + res.getResponseCode() + ': ' + res.getContentText());
  return false;
}

/* ===== Lights video upload (paste at the very bottom of Code.gs) =====
 * Lets lumen514.com/pro upload a short "lights on their house" video straight from the phone.
 * The file lands in a Drive folder called "Lumen 514 lights videos", shared by link (view only),
 * and the quote page plays it above the pricing. Nothing else in the script changes.
 */
function saveVideo_(d) {
  var data = String(d.data || '');
  var m = data.match(/^data:(video\/(?:mp4|quicktime|webm|x-m4v));base64,(.+)$/);
  if (!m) return { ok: false, error: 'Expected an mp4, mov or webm video' };
  var mime = m[1] === 'video/quicktime' || m[1] === 'video/x-m4v' ? 'video/mp4' : m[1];
  var ext = mime === 'video/webm' ? '.webm' : '.mp4';
  var bytes = Utilities.base64Decode(m[2]);
  var name = String(d.name || 'lights').replace(/[^\w .-]/g, '').slice(0, 80) + ext;
  var folders = DriveApp.getFoldersByName('Lumen 514 lights videos');
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('Lumen 514 lights videos');
  var file = folder.createFile(Utilities.newBlob(bytes, mime, name));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok: true, id: file.getId(), bytes: bytes.length };
}

/* Route "video" uploads without touching the existing doPost. */
var doPost_beforeVideo_ = doPost;
doPost = function (e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d && d.type === 'video') {
      return ContentService.createTextOutput(JSON.stringify(saveVideo_(d))).setMimeType(ContentService.MimeType.JSON);
    }
  } catch (err) {}
  return doPost_beforeVideo_(e);
};

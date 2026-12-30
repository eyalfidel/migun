// מקבל את טופס ההרשמה ומוסיף שורה לגיליון שהסקריפט מחובר אליו.
var SHEET = 'נרשמים';

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.website) return reply({ ok: true }); // מלכודת לרובוטים
    var name = clean(d.name), phone = clean(d.phone), city = clean(d.city);
    var digits = phone.replace(/\D/g, '');
    if (!name || !city || digits.length < 9 || digits.length > 15) return reply({ ok: false, error: 'invalid' });

    lock.waitLock(20000);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
    var row = sheet.getLastRow() + 1;
    if (row > sheet.getMaxRows()) sheet.insertRowAfter(sheet.getMaxRows());
    sheet.getRange(row, 1).setNumberFormat('dd/mm/yyyy hh:mm').setValue(new Date());
    // פורמט טקסט: שומר על האפס בתחילת הנייד
    sheet.getRange(row, 2, 1, 6).setNumberFormat('@')
      .setValues([[name, phone, clean(d.role), city, d.council === true ? 'כן' : 'לא', 'האתר']]);
    SpreadsheetApp.flush();
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

// מסיר סימנים בתחילת הטקסט שגורמים לגיליון להריץ אותו כנוסחה
function clean(v) {
  return String(v == null ? '' : v).replace(/\s+/g, ' ').replace(/^[\s=+\-@']+/, '').trim().slice(0, 100);
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

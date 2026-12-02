/**
 * CURE form receiver. Saves Join and Share Your Story submissions to this Google Sheet
 * and emails a notice for each one.
 *
 * Setup (once):
 *   1. Create a Google Sheet (e.g. "CURE Submissions").
 *   2. Extensions > Apps Script. Replace the contents of Code.gs with this file. Save.
 *   3. Put the notification address(es) in NOTIFY below.
 *   4. Deploy > New deployment > type "Web app".
 *        Execute as: Me.   Who has access: Anyone.
 *      Approve the permissions it asks for.
 *   5. Copy the web app URL into CURE_FORM_ENDPOINT at the top of js/site.js.
 *
 * Tabs "Join" and "Stories" are created on the first submission, with a header row
 * built from the form's field names. New fields added to the site later get new columns.
 */

const NOTIFY = ""; // e.g. "someone@example.org, other@example.org". Empty = no emails.

const TABS = { join: "Join", story: "Stories" };

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = e.parameter || {};
    const tabName = TABS[p.form] || "Other";
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);

    const fields = Object.keys(p).filter((k) => k !== "form");
    let headers = sheet.getLastRow() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : [];
    if (!headers.length) headers = ["submitted"];
    fields.forEach((f) => {
      if (headers.indexOf(f) === -1) headers.push(f);
    });
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
    sheet.setFrozenRows(1);

    const row = headers.map((h) => (h === "submitted" ? new Date() : p[h] || ""));
    sheet.appendRow(row);

    if (NOTIFY) {
      const name = [p.first_name, p.last_name].filter(String).join(" ") || p.name || "Someone";
      const body = fields.map((f) => f + ": " + p[f]).join("\n");
      MailApp.sendEmail(NOTIFY, "CURE: new " + tabName.toLowerCase() + " from " + name, body);
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Lista compartida de confirmados del asado — Google Apps Script
 * Guarda los nombres en una hoja de Google Sheets.
 * Instrucciones de instalación en backend/LEEME.md
 */
const SHEET_NAME = "Confirmados";
const MAX_NAME = 20;

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(["Nombre", "Fecha"]);
  }
  return sh;
}

function list_() {
  const sh = sheet_();
  const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues() : [];
  return rows
    .filter(r => r[0])
    .map(r => ({ name: String(r[0]), at: r[1] instanceof Date ? r[1].getTime() : Number(r[1]) || 0 }));
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(name) {
  return String(name || "").trim().replace(/\s+/g, " ").toUpperCase().slice(0, MAX_NAME);
}

function doGet() {
  return json_({ ok: true, list: list_() });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    const name = clean_(body.name);
    if (name.length < 2) return json_({ ok: false, error: "nombre inválido", list: list_() });

    const sh = sheet_();
    const current = list_();
    if (body.action === "add") {
      if (!current.some(p => p.name === name)) sh.appendRow([name, new Date()]);
    } else if (body.action === "remove") {
      const values = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
      for (let i = values.length - 1; i >= 1; i--) {
        if (String(values[i][0]) === name) sh.deleteRow(i + 1);
      }
    }
    return json_({ ok: true, list: list_() });
  } finally {
    lock.releaseLock();
  }
}

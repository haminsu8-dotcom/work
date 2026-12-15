// 정도지표 관리 앱 연결용: 이 시트의 1월~12월 탭을 앱으로 보내요.
function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var tz = ss.getSpreadsheetTimeZone();
  var out = { title: ss.getName(), url: ss.getUrl(), months: {} };
  ss.getSheets().forEach(function (sh) {
    var m = /^\s*(\d{1,2})\s*월\s*$/.exec(sh.getName());
    if (!m) return;
    var n = sh.getLastRow();
    var vals = n > 0 ? sh.getRange(1, 1, n, 11).getValues() : [];
    out.months[String(Number(m[1]))] = vals.map(function (r) {
      return r.map(function (v) {
        return v instanceof Date ? { d: Utilities.formatDate(v, tz, 'yyyy-MM-dd') } : v;
      });
    });
  });
  var json = JSON.stringify(out);
  var cb = e && e.parameter ? e.parameter.callback : '';
  if (cb && /^[A-Za-z_$][0-9A-Za-z_$]*$/.test(cb)) {
    return ContentService.createTextOutput(cb + '(' + json + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

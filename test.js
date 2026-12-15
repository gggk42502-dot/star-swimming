

/* تجربة مؤقتة: بتعمل PDF تقييم آخر يوم متسجل في درايف */
function tmpTestDayPdf() {
  var pin = String(settings_()['الرقم السري للمدربين']);
  var teams = teams_(), date = '2026-12-15';
  for (var i = 0; i < teams.length; i++) {
    var t = teams[i].name || teams[i];
    try {
      var r = apiDaySavedPdf(pin, date, t);
      var f = DriveApp.createFile(Utilities.newBlob(Utilities.base64Decode(r.base64), 'application/pdf', 'تجربة - ' + r.filename));
      Logger.log(f.getUrl()); return f.getUrl();
    } catch (e) { Logger.log(t + ': ' + e.message); }
  }
}


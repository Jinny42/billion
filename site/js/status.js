/* 실시간 접수상태: 진료시간표 기준으로 한국 시간(KST)에 맞춰 자동 표시 */
(function () {
  // 요일: 0=일 ... 6=토. [시작, 접수마감, 종료] 분 단위.
  var HOURS = {
    1: [600, 1080, 1110], 2: [600, 1080, 1110], 3: [600, 1080, 1110], 5: [600, 1080, 1110], // 월화수금 10:00–18:30, 접수 18:00
    6: [600, 810, 840]                                                                       // 토 10:00–14:00, 접수 13:30
  };
  var LUNCH = { days: [1, 2, 3, 5], start: 780, end: 840 };  // 평일 13:00–14:00
  var DAY = ["일", "월", "화", "수", "목", "금", "토"];
  var TEL = "031-8016-7575";
  // 공휴일 휴진. 양력 고정 공휴일(MM-DD)과 해마다 바뀌는 날짜(YYYY-MM-DD).
  var HOLIDAYS = ["01-01", "03-01", "05-05", "06-06", "08-15", "10-03", "10-09", "12-25"];
  var HOLIDAYS_EXTRA = []; // 예: 설·추석·대체공휴일 "2027-02-06"
  var CLOSED_ON_HOLIDAYS = true;

  function kstNow() {
    var d = new Date();
    return new Date(d.getTime() + (d.getTimezoneOffset() + 540) * 60000);
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fmt(m) { return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }
  function isHoliday(d) {
    var md = pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    return HOLIDAYS.indexOf(md) > -1 || HOLIDAYS_EXTRA.indexOf(d.getFullYear() + "-" + md) > -1;
  }
  function nextOpen(now) {
    for (var i = 1; i <= 14; i++) {
      var d = new Date(now.getTime() + i * 86400000);
      if (HOURS[d.getDay()] && !(CLOSED_ON_HOLIDAYS && isHoliday(d))) {
        var label = i === 1 ? "내일" : DAY[d.getDay()] + "요일";
        return label + " " + fmt(HOURS[d.getDay()][0]);
      }
    }
    return "";
  }

  function compute() {
    var now = kstNow(), dow = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    var h = HOURS[dow];
    if (h && isHoliday(now)) {
      if (CLOSED_ON_HOLIDAYS) return { key: "closed", label: "오늘 휴진", detail: "다음 진료: " + nextOpen(now) };
      return { key: "before", label: "공휴일", detail: "진료 여부는 전화(" + TEL + ")로 문의해 주세요" };
    }
    if (!h) {
      return { key: "closed", label: "정기휴무", detail: "다음 진료: " + nextOpen(now) };
    }
    if (m < h[0]) {
      return { key: "before", label: "진료 전", detail: "오늘 " + fmt(h[0]) + "부터 진료합니다" };
    }
    if (m >= h[2]) {
      return { key: "closed", label: "진료 종료", detail: "다음 진료: " + nextOpen(now) };
    }
    if (m >= h[1]) {
      return { key: "lunch", label: "접수 마감", detail: "오늘 접수는 " + fmt(h[1]) + "에 마감되었습니다" };
    }
    if (LUNCH.days.indexOf(dow) > -1 && m >= LUNCH.start && m < LUNCH.end) {
      return { key: "lunch", label: "점심시간", detail: fmt(LUNCH.end) + "부터 다시 진료합니다" };
    }
    return { key: "open", label: "접수 가능", detail: "오늘 " + fmt(h[1]) + "까지 접수합니다" };
  }

  function markToday() {
    var dow = kstNow().getDay();
    var rows = document.querySelectorAll(".hours-week tr[data-dow]");
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], on = +r.getAttribute("data-dow") === dow;
      r.classList.toggle("is-today", on);
      var th = r.querySelector("th"), b = th.querySelector(".today-tag");
      if (on && !b) { b = document.createElement("span"); b.className = "today-tag"; b.textContent = "오늘"; th.appendChild(b); }
      if (!on && b) th.removeChild(b);
    }
  }

  function render() {
    markToday();
    var s = compute();
    var els = document.querySelectorAll("[data-live-status]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      el.className = el.className.replace(/\bis-\w+\b/g, "").trim() + " is-" + s.key;
      var l = el.querySelector(".ls-label"), d = el.querySelector(".ls-detail");
      if (l) l.textContent = s.label;
      if (d) d.textContent = s.detail;
      el.hidden = false;
    }
  }
  render();
  setInterval(render, 60000);
})();

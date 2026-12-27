function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(r) { for (var t = 1; t < arguments.length; t++) { var o = null != arguments[t] ? arguments[t] : {}; t % 2 ? ownKeys(Object(o), !0).forEach(function (t) { _defineProperty(r, t, o[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(r, Object.getOwnPropertyDescriptors(o)) : ownKeys(Object(o)).forEach(function (e) { Object.defineProperty(r, e, Object.getOwnPropertyDescriptor(o, e)); }); } return r; }
function _defineProperty(r, t, o) { return (t = _toPropertyKey(t)) in r ? Object.defineProperty(r, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : r[t] = o, r; }
function _toPropertyKey(r) { var o = _toPrimitive(r, "string"); return "symbol" == typeof o ? o : o + ""; }
function _toPrimitive(t, e) { if ("object" != typeof t && "function" != typeof t || !t) return t; for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != typeof (o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o; throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value"); }
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = {
        exports: {}
      }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // calendar.js
  function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  function getSchoolDay(date) {
    const dateKey = getDateKey(date);
    const monthKey = dateKey.slice(0, 7);
    const dayNumber = date.getDate();
    const weekday = date.getDay();
    if (noSchoolDays[dateKey]) {
      return {
        date: dateKey,
        isSchoolDay: false,
        day: null,
        scheduleType: "none",
        name: noSchoolDays[dateKey],
        provisional: false
      };
    }
    const schoolBreak = schoolBreaks.find(item => {
      return dateKey >= item.start && dateKey <= item.end;
    });
    if (schoolBreak) {
      return {
        date: dateKey,
        isSchoolDay: false,
        day: null,
        scheduleType: "none",
        name: schoolBreak.name,
        provisional: false
      };
    }
    if (dateKey < schoolYear.start || dateKey > schoolYear.end) {
      return {
        date: dateKey,
        isSchoolDay: false,
        day: null,
        scheduleType: "none",
        name: "Outside Loaded School Calendar",
        provisional: false
      };
    }
    if (weekday === 0 || weekday === 6) {
      return {
        date: dateKey,
        isSchoolDay: false,
        day: null,
        scheduleType: "none",
        name: "Weekend",
        provisional: false
      };
    }
    if (specialDays[dateKey]) {
      var _special$provisional;
      const special = specialDays[dateKey];
      return {
        date: dateKey,
        isSchoolDay: true,
        day: special.day,
        scheduleType: special.scheduleType,
        name: special.name,
        provisional: (_special$provisional = special.provisional) !== null && _special$provisional !== void 0 ? _special$provisional : false
      };
    }
    const month = monthlyCalendar[monthKey];
    let day = null;
    if (month) {
      if (month.A.includes(dayNumber)) {
        day = "A";
      }
      if (month.B.includes(dayNumber)) {
        day = "B";
      }
    }
    if (!day) {
      return {
        date: dateKey,
        isSchoolDay: null,
        day: null,
        scheduleType: "unknown",
        name: "Schedule Not Available",
        provisional: false
      };
    }
    const scheduleType = weekday === 3 ? "wednesday" : "normal";
    return {
      date: dateKey,
      isSchoolDay: true,
      day,
      scheduleType,
      name: `${day} Day`,
      provisional: false
    };
  }
  function getNextSchoolDay(date) {
    const nextDate = new Date(date);
    nextDate.setHours(12, 0, 0, 0);
    nextDate.setDate(nextDate.getDate() + 1);
    while (getDateKey(nextDate) <= schoolYear.end) {
      const schoolDay = getSchoolDay(nextDate);
      if (schoolDay.isSchoolDay === true) {
        return _objectSpread(_objectSpread({}, schoolDay), {}, {
          dateObject: new Date(nextDate)
        });
      }
      nextDate.setDate(nextDate.getDate() + 1);
    }
    return null;
  }
  var schoolYear, monthlyCalendar, noSchoolDays, schoolBreaks, specialDays;
  var init_calendar = __esm({
    "calendar.js"() {
      schoolYear = {
        name: "2026\u20132027",
        start: "2026-08-19",
        end: "2027-05-28"
      };
      monthlyCalendar = {
        // AUGUST 2026
        "2026-08": {
          A: [19, 21, 25, 27, 31],
          B: [20, 24, 26, 28]
        },
        // SEPTEMBER 2026
        "2026-09": {
          A: [2, 4, 9, 11, 15, 17, 21, 23, 25, 29],
          B: [1, 3, 8, 10, 14, 16, 18, 22, 24, 28, 30]
        },
        // OCTOBER 2026
        "2026-10": {
          A: [1, 5, 7, 9, 13, 20, 22, 26, 28, 30],
          B: [2, 6, 8, 12, 14, 21, 23, 27, 29]
        },
        // NOVEMBER 2026
        "2026-11": {
          A: [4, 6, 10, 12, 16, 18, 20, 24],
          B: [3, 5, 9, 11, 13, 17, 19, 23, 30]
        },
        // DECEMBER 2026
        "2026-12": {
          A: [1, 3, 7, 9, 11, 15, 17],
          B: [2, 4, 8, 10, 14, 16, 18]
        },
        // JANUARY 2027
        "2027-01": {
          A: [5, 7, 11, 13, 15, 20, 22, 26, 28],
          B: [6, 8, 12, 14, 19, 21, 25, 27, 29]
        },
        // FEBRUARY 2027
        "2027-02": {
          A: [1, 3, 5, 9, 11, 17, 19, 23, 25],
          B: [2, 4, 8, 10, 16, 18, 22, 24, 26]
        },
        // MARCH 2027
        "2027-03": {
          A: [1, 3, 5, 9, 16, 18, 22, 24, 26, 30],
          B: [2, 4, 8, 11, 17, 19, 23, 25, 29, 31]
        },
        // APRIL 2027
        "2027-04": {
          A: [1, 12, 14, 16, 20, 22, 26, 28, 30],
          B: [2, 13, 15, 19, 21, 23, 27, 29]
        },
        // MAY 2027
        "2027-05": {
          A: [4, 6, 10, 12, 14, 18, 20, 24, 26, 28],
          B: [3, 5, 7, 11, 13, 17, 19, 21, 25, 27]
        }
      };
      noSchoolDays = {
        "2026-08-14": "Teacher Contract Day",
        "2026-08-17": "Teacher Professional Development",
        "2026-08-18": "Teacher Contract Day",
        "2026-09-07": "Labor Day",
        "2026-10-19": "Teacher Workday",
        "2026-11-02": "Teacher Professional Development",
        "2026-11-25": "Teacher Compensation Day",
        "2027-01-01": "New Year's Day",
        "2027-01-04": "Teacher Workday",
        "2027-01-18": "Martin Luther King Jr. Day",
        "2027-02-12": "Teacher Workday",
        "2027-02-15": "Presidents' Day",
        "2027-03-12": "Teacher Workday",
        "2027-03-15": "Teacher Professional Development",
        "2027-04-05": "Teacher Compensation Day",
        "2027-05-31": "Memorial Day"
      };
      schoolBreaks = [{
        start: "2026-10-15",
        end: "2026-10-16",
        name: "Fall Break"
      }, {
        start: "2026-11-26",
        end: "2026-11-27",
        name: "Thanksgiving Break"
      }, {
        start: "2026-12-21",
        end: "2027-01-01",
        name: "Winter Break"
      }, {
        start: "2027-04-06",
        end: "2027-04-09",
        name: "Spring Break"
      }];
      specialDays = {
        "2026-12-18": {
          day: "B",
          scheduleType: "minimum",
          name: "Minimal Day"
        },
        "2027-03-10": {
          day: "AB",
          scheduleType: "combined",
          name: "Combined A/B Day",
          provisional: true
        },
        "2027-05-28": {
          day: "A",
          scheduleType: "minimum",
          name: "Last Day of School"
        }
      };
    }
  });

  // schedule.js
  function getSchedule(day, lunch, date, scheduleType = null) {
    let type = scheduleType;
    if (!type) {
      if (day === "AB") {
        type = "combined";
      } else {
        type = date.getDay() === 3 ? "wednesday" : "normal";
      }
    }
    if (type === "none" || type === "unknown") {
      return [];
    }
    if (!bellSchedules[type]) {
      return [];
    }
    if (type !== "combined" && day !== "A" && day !== "B") {
      return [];
    }
    let lunchType = lunch === "second" ? "second" : "first";
    if (type === "minimum") {
      lunchType = "single";
    }
    const selectedSchedule = bellSchedules[type][lunchType];
    if (!selectedSchedule) {
      return [];
    }
    const periodMap = periodMaps[day] || {};
    return selectedSchedule.map(([period, start, end]) => {
      let periodNumber = null;
      if (periodMap[period]) {
        periodNumber = periodMap[period];
      } else if (Object.prototype.hasOwnProperty.call(classNames, period)) {
        periodNumber = period;
      }
      let name = period;
      if (periodNumber) {
        const className = classNames[periodNumber] || "";
        name = className ? `${periodNumber} \xB7 ${className}` : periodNumber;
      }
      return {
        period: periodNumber || period,
        name,
        start,
        end
      };
    });
  }
  var classNames, bellSchedules, periodMaps;
  var init_schedule = __esm({
    "schedule.js"() {
      classNames = {
        // A DAY CLASSES
        A1: "MANUFACTURING 9",
        A2: "PREP",
        A3: "MANUFACTURING 9",
        A4: "EXPLORING TECHNOLOGY 7",
        // B DAY CLASSES
        B5: "MANUFACTURING 9",
        B6: "EXPLORING TECHNOLOGY 8",
        B7: "EXPLORING TECHNOLOGY 7",
        B8: "EXPLORING TECHNOLOGY 7"
      };
      bellSchedules = {
        /* ====================================
           REGULAR SCHOOL DAY
        ==================================== */
        normal: {
          // FIRST LUNCH
          first: [["P1", "08:15", "09:35"], ["DEN TIME", "09:40", "10:15"], ["P2", "10:20", "11:35"], ["LUNCH", "11:35", "12:05"], ["P3", "12:10", "13:25"], ["P4", "13:30", "14:45"]],
          // SECOND LUNCH
          second: [["P1", "08:15", "09:35"], ["DEN TIME", "09:40", "10:15"], ["P2", "10:20", "11:35"], ["P3", "11:40", "12:55"], ["LUNCH", "12:55", "13:25"], ["P4", "13:30", "14:45"]]
        },
        /* ====================================
           WEDNESDAY EARLY-OUT
        ==================================== */
        wednesday: {
          // FIRST LUNCH
          first: [["P1", "08:15", "09:30"], ["P2", "09:35", "10:45"], ["LUNCH", "10:45", "11:15"], ["P3", "11:20", "12:30"], ["P4", "12:35", "13:45"]],
          // SECOND LUNCH
          second: [["P1", "08:15", "09:30"], ["P2", "09:35", "10:45"], ["P3", "10:50", "12:00"], ["LUNCH", "12:00", "12:30"], ["P4", "12:35", "13:45"]]
        },
        /* ====================================
           MINIMAL DAY
           All students have the same lunch.
        ==================================== */
        minimum: {
          single: [["P1", "08:15", "09:00"], ["P2", "09:05", "09:50"], ["P3", "09:55", "10:40"], ["P4", "10:45", "11:30"], ["LUNCH", "11:30", "12:00"]]
        },
        /* ====================================
           COMBINED A/B DAY
           Based on previous year's ACT schedule.
        ==================================== */
        combined: {
          // FIRST LUNCH
          first: [["A1", "08:15", "08:50"], ["A2", "08:55", "09:30"], ["A3", "09:35", "10:10"], ["A4", "10:15", "10:50"], ["LUNCH", "10:50", "11:20"], ["B5", "11:25", "12:00"], ["B6", "12:05", "12:35"], ["B7", "12:40", "13:10"], ["B8", "13:15", "13:45"]],
          // SECOND LUNCH
          second: [["A1", "08:15", "08:50"], ["A2", "08:55", "09:30"], ["A3", "09:35", "10:10"], ["A4", "10:15", "10:50"], ["B5", "10:55", "11:30"], ["LUNCH", "11:30", "12:00"], ["B6", "12:05", "12:35"], ["B7", "12:40", "13:10"], ["B8", "13:15", "13:45"]]
        }
      };
      periodMaps = {
        A: {
          P1: "A1",
          P2: "A2",
          P3: "A3",
          P4: "A4"
        },
        B: {
          P1: "B5",
          P2: "B6",
          P3: "B7",
          P4: "B8"
        }
      };
    }
  });

  // app.js
  var require_app = __commonJS({
    "app.js"() {
      init_calendar();
      init_schedule();
      var lunchPreferences = {
        A: localStorage.getItem("lunchA") || "first",
        B: localStorage.getItem("lunchB") || "first"
      };
      function createOverride() {
        return {
          date: null,
          day: "auto",
          schedule: "auto",
          combinedLunch: null
        };
      }
      var liveOverride = createOverride();
      var previewOverride = createOverride();
      var previewLunchPreferences = null;
      var previewActive = false;
      var previewPlaying = false;
      var previewDateTime = null;
      var previewRealStart = null;
      var elements = {
        time: document.getElementById("current-time"),
        date: document.getElementById("current-date"),
        scheduleStatus: document.getElementById("schedule-status"),
        className: document.getElementById("class-name"),
        countdown: document.getElementById("countdown"),
        status: document.getElementById("status-label"),
        progressSection: document.getElementById("progress-section"),
        progress: document.getElementById("progress-bar"),
        start: document.getElementById("start-time"),
        end: document.getElementById("end-time"),
        next: document.getElementById("next-event"),
        autoButton: document.getElementById("auto-day-button"),
        aButton: document.getElementById("a-day-button"),
        bButton: document.getElementById("b-day-button"),
        abButton: document.getElementById("ab-day-button"),
        firstLunch: document.getElementById("first-lunch-button"),
        secondLunch: document.getElementById("second-lunch-button"),
        lunchLabel: document.getElementById("lunch-control-label"),
        scheduleSelect: document.getElementById("schedule-select"),
        previewBanner: document.getElementById("preview-banner"),
        previewBannerText: document.getElementById("preview-banner-text"),
        previewToggle: document.getElementById("preview-toggle"),
        previewPanel: document.getElementById("preview-panel"),
        previewDate: document.getElementById("preview-date"),
        previewTime: document.getElementById("preview-time"),
        applyPreview: document.getElementById("apply-preview"),
        cancelPreview: document.getElementById("cancel-preview"),
        pauseResumePreview: document.getElementById("pause-resume-preview"),
        adjustPreview: document.getElementById("adjust-preview"),
        exitPreview: document.getElementById("exit-preview")
      };
      function toDate(time, baseDate) {
        const [hours, minutes] = time.split(":").map(Number);
        const result = new Date(baseDate);
        result.setHours(hours, minutes, 0, 0);
        return result;
      }
      function formatTime(date) {
        return date.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit"
        });
      }
      function formatCountdown(milliseconds) {
        const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1e3));
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
      }
      function formatDateInput(date) {
        return getDateKey(date);
      }
      function formatTimeInput(date) {
        const hours = String(date.getHours()).padStart(2, "0");
        const minutes = String(date.getMinutes()).padStart(2, "0");
        const seconds = String(date.getSeconds()).padStart(2, "0");
        return `${hours}:${minutes}:${seconds}`;
      }
      function formatSchoolDate(date) {
        return date.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric"
        });
      }
      function formatDayName(day) {
        if (day === "AB") {
          return "A/B DAY";
        }
        if (day === "A") {
          return "A DAY";
        }
        if (day === "B") {
          return "B DAY";
        }
        return "";
      }
      function getCurrentTime() {
        if (!previewActive) {
          return /* @__PURE__ */new Date();
        }
        if (previewPlaying) {
          const elapsed = Date.now() - previewRealStart;
          return new Date(previewDateTime.getTime() + elapsed);
        }
        return new Date(previewDateTime);
      }
      function getLunchPreferences() {
        return previewActive ? previewLunchPreferences : lunchPreferences;
      }
      function getActiveOverride(now) {
        const dateKey = getDateKey(now);
        let override = previewActive ? previewOverride : liveOverride;
        if (override.date !== dateKey) {
          override = createOverride();
          override.date = dateKey;
          if (previewActive) {
            previewOverride = override;
          } else {
            liveOverride = override;
          }
        }
        return override;
      }
      function resetOverrides() {
        const now = getCurrentTime();
        const override = createOverride();
        override.date = getDateKey(now);
        if (previewActive) {
          previewOverride = override;
        } else {
          liveOverride = override;
        }
      }
      function getActiveSchoolDay(now) {
        const calendarDay = getSchoolDay(now);
        const override = getActiveOverride(now);
        let day = calendarDay.day;
        let scheduleType = calendarDay.scheduleType;
        let name = calendarDay.name;
        let isSchoolDay = calendarDay.isSchoolDay;
        let provisional = calendarDay.provisional;
        const manualOverride = override.day !== "auto" || override.schedule !== "auto" || override.combinedLunch !== null;
        if (override.day !== "auto") {
          day = override.day;
          isSchoolDay = true;
          if (day === "AB") {
            scheduleType = "combined";
          } else if (scheduleType === "none" || scheduleType === "unknown" || scheduleType === "combined") {
            scheduleType = now.getDay() === 3 ? "wednesday" : "normal";
          }
        }
        if (override.schedule !== "auto") {
          scheduleType = override.schedule;
          if (scheduleType === "none") {
            isSchoolDay = false;
            day = null;
            name = "No School";
          } else {
            isSchoolDay = true;
            if (scheduleType === "combined") {
              day = "AB";
            } else if (day !== "A" && day !== "B") {
              day = null;
            }
          }
        }
        if (scheduleType === "combined") {
          day = "AB";
          isSchoolDay = true;
        }
        if (isSchoolDay === true && scheduleType !== "combined" && day !== "A" && day !== "B") {
          isSchoolDay = null;
          name = "Select A Day or B Day";
        }
        if (isSchoolDay === true) {
          if (scheduleType === "combined") {
            name = "Combined A/B Day";
          } else if (scheduleType === "minimum") {
            name = calendarDay.scheduleType === "minimum" ? calendarDay.name : "Minimal Day";
          } else if (scheduleType === "wednesday") {
            name = "Wednesday Schedule";
          } else {
            name = `${day} Day`;
          }
        }
        provisional = scheduleType === "combined";
        const preferences = getLunchPreferences();
        let lunch = null;
        if (isSchoolDay === true) {
          if (scheduleType === "minimum") {
            lunch = "single";
          } else if (day === "AB") {
            lunch = override.combinedLunch || preferences.A;
          } else {
            lunch = preferences[day] || "first";
          }
        }
        return _objectSpread(_objectSpread({}, calendarDay), {}, {
          day,
          scheduleType,
          name,
          isSchoolDay,
          provisional,
          manualOverride,
          lunch
        });
      }
      function updateControlButtons(now, schoolDay) {
        const override = getActiveOverride(now);
        elements.autoButton.classList.toggle("active", override.day === "auto" && override.schedule === "auto" && override.combinedLunch === null);
        elements.aButton.classList.toggle("active", override.day === "A");
        elements.bButton.classList.toggle("active", override.day === "B");
        elements.abButton.classList.toggle("active", override.day === "AB");
        elements.scheduleSelect.value = override.schedule;
        elements.scheduleSelect.classList.toggle("override", override.schedule !== "auto");
        elements.firstLunch.classList.toggle("active", schoolDay.lunch === "first");
        elements.secondLunch.classList.toggle("active", schoolDay.lunch === "second");
        const lunchDisabled = schoolDay.isSchoolDay !== true || schoolDay.scheduleType === "minimum";
        elements.firstLunch.disabled = lunchDisabled;
        elements.secondLunch.disabled = lunchDisabled;
        if (schoolDay.scheduleType === "minimum") {
          elements.lunchLabel.textContent = "SINGLE LUNCH";
        } else if (schoolDay.day === "AB") {
          elements.lunchLabel.textContent = "A/B LUNCH \u2014 TEMPORARY";
        } else if (schoolDay.isSchoolDay !== true) {
          elements.lunchLabel.textContent = "LUNCH ASSIGNMENT";
        } else {
          elements.lunchLabel.textContent = `${schoolDay.day} DAY LUNCH`;
        }
      }
      function updateScheduleStatus(schoolDay) {
        const status = elements.scheduleStatus;
        status.className = "schedule-status";
        status.hidden = true;
        status.textContent = "";
        const messages = [];
        if (schoolDay.manualOverride) {
          messages.push("MANUAL OVERRIDE");
          status.classList.add("override");
        }
        if (schoolDay.provisional) {
          messages.push("PROVISIONAL A/B SCHEDULE");
          status.classList.add("provisional");
        } else if (schoolDay.isSchoolDay === true && schoolDay.scheduleType !== "normal") {
          messages.push(schoolDay.name.toUpperCase());
          status.classList.add("special");
        }
        if (messages.length > 0) {
          status.textContent = messages.join(" \u2022 ");
          status.hidden = false;
        }
      }
      function getNextSchoolDayText(now) {
        const nextSchoolDay = getNextSchoolDay(now);
        if (!nextSchoolDay) {
          return "No future school dates loaded";
        }
        const dateText = formatSchoolDate(nextSchoolDay.dateObject);
        const dayText = formatDayName(nextSchoolDay.day);
        return `${dateText} \xB7 ${dayText}`;
      }
      function displayNoSchool(now, schoolDay) {
        const calendarUnavailable = schoolDay.isSchoolDay === null || schoolDay.name === "Outside Loaded School Calendar";
        elements.className.textContent = calendarUnavailable ? "SCHEDULE NOT AVAILABLE" : "NO SCHOOL";
        elements.countdown.classList.add("no-school");
        elements.countdown.textContent = schoolDay.name.toUpperCase();
        elements.progressSection.hidden = true;
        elements.progress.style.width = "0%";
        elements.start.textContent = "";
        elements.end.textContent = "";
        const nextSchoolDay = getNextSchoolDay(now);
        if (calendarUnavailable) {
          elements.status.textContent = "CHECK CALENDAR OR SELECT A SCHEDULE";
        } else if (nextSchoolDay) {
          elements.status.textContent = `SCHOOL RESUMES ${formatSchoolDate(nextSchoolDay.dateObject).toUpperCase()}`;
        } else {
          elements.status.textContent = "NO UPCOMING SCHOOL DATES LOADED";
        }
        elements.next.textContent = getNextSchoolDayText(now);
      }
      function displayCurrentPeriod(now, currentPeriod, nextPeriod) {
        const start = toDate(currentPeriod.start, now);
        const end = toDate(currentPeriod.end, now);
        const remaining = end - now;
        const duration = end - start;
        const elapsed = now - start;
        const percent = Math.min(100, Math.max(0, elapsed / duration * 100));
        elements.className.textContent = currentPeriod.name;
        elements.countdown.textContent = formatCountdown(remaining);
        elements.status.textContent = "TIME REMAINING";
        elements.progress.style.width = `${percent}%`;
        elements.start.textContent = `Started ${formatTime(start)}`;
        elements.end.textContent = `Ends ${formatTime(end)}`;
        elements.next.textContent = nextPeriod ? `${nextPeriod.name} \xB7 ${formatTime(toDate(nextPeriod.start, now))}` : "End of school day";
      }
      function displayWaitingPeriod(now, periods, nextPeriod) {
        const start = toDate(nextPeriod.start, now);
        const remaining = start - now;
        const previousPeriod = periods.filter(period => toDate(period.end, now) <= now).pop();
        elements.className.textContent = previousPeriod ? "PASSING PERIOD" : "BEFORE SCHOOL";
        elements.countdown.textContent = formatCountdown(remaining);
        elements.status.textContent = previousPeriod ? "UNTIL NEXT PERIOD" : "UNTIL SCHOOL STARTS";
        if (previousPeriod) {
          const passingStart = toDate(previousPeriod.end, now);
          const duration = start - passingStart;
          const elapsed = now - passingStart;
          const percent = duration > 0 ? Math.min(100, Math.max(0, elapsed / duration * 100)) : 0;
          elements.progress.style.width = `${percent}%`;
          elements.start.textContent = `Started ${formatTime(passingStart)}`;
        } else {
          elements.progress.style.width = "0%";
          elements.start.textContent = "Waiting for school to start";
        }
        elements.end.textContent = `Starts ${formatTime(start)}`;
        elements.next.textContent = `${nextPeriod.name} \xB7 ${formatTime(start)}`;
      }
      function displaySchoolComplete(now) {
        elements.className.textContent = "SCHOOL DAY COMPLETE";
        elements.countdown.textContent = "00:00";
        elements.status.textContent = "HAVE A GREAT DAY!";
        elements.progress.style.width = "100%";
        elements.start.textContent = "";
        elements.end.textContent = "";
        elements.next.textContent = getNextSchoolDayText(now);
      }
      function updateClock() {
        const now = getCurrentTime();
        const schoolDay = getActiveSchoolDay(now);
        elements.time.textContent = now.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          second: "2-digit"
        });
        const weekday = now.toLocaleDateString("en-US", {
          weekday: "long"
        }).toUpperCase();
        let dayText;
        if (schoolDay.isSchoolDay === true) {
          dayText = formatDayName(schoolDay.day);
        } else if (schoolDay.isSchoolDay === null || schoolDay.name === "Outside Loaded School Calendar") {
          dayText = "SCHEDULE UNAVAILABLE";
        } else {
          dayText = "NO SCHOOL";
        }
        elements.date.textContent = `${weekday} \u2022 ${dayText}`;
        updateControlButtons(now, schoolDay);
        updateScheduleStatus(schoolDay);
        if (previewActive) {
          updateSimulationBanner();
        }
        if (schoolDay.isSchoolDay !== true) {
          displayNoSchool(now, schoolDay);
          return;
        }
        elements.countdown.classList.remove("no-school");
        elements.progressSection.hidden = false;
        const periods = getSchedule(schoolDay.day, schoolDay.lunch, now, schoolDay.scheduleType);
        if (periods.length === 0) {
          displayNoSchool(now, _objectSpread(_objectSpread({}, schoolDay), {}, {
            isSchoolDay: null,
            name: "Schedule Not Available"
          }));
          return;
        }
        const currentPeriod = periods.find(period => {
          const start = toDate(period.start, now);
          const end = toDate(period.end, now);
          return now >= start && now < end;
        });
        const nextPeriod = periods.find(period => {
          return toDate(period.start, now) > now;
        });
        if (currentPeriod) {
          displayCurrentPeriod(now, currentPeriod, nextPeriod);
        } else if (nextPeriod) {
          displayWaitingPeriod(now, periods, nextPeriod);
        } else {
          displaySchoolComplete(now);
        }
      }
      function selectDay(day) {
        const now = getCurrentTime();
        const override = getActiveOverride(now);
        if (day === "auto") {
          resetOverrides();
        } else {
          override.day = day;
          if (day === "AB") {
            override.schedule = "combined";
          } else if (override.schedule === "combined" || override.schedule === "none") {
            override.schedule = "auto";
          }
          override.combinedLunch = null;
        }
        updateClock();
      }
      function selectSchedule(schedule) {
        const now = getCurrentTime();
        const override = getActiveOverride(now);
        override.schedule = schedule;
        if (schedule === "combined") {
          override.day = "AB";
        } else if (schedule !== "auto" && override.day === "AB") {
          override.day = "auto";
        } else if (schedule === "auto" && override.day === "AB") {
          override.day = "auto";
        }
        override.combinedLunch = null;
        updateClock();
      }
      function selectLunch(lunch) {
        const now = getCurrentTime();
        const schoolDay = getActiveSchoolDay(now);
        if (schoolDay.isSchoolDay !== true || schoolDay.scheduleType === "minimum") {
          return;
        }
        if (schoolDay.day === "AB") {
          const override = getActiveOverride(now);
          override.combinedLunch = lunch;
        } else {
          const preferences = getLunchPreferences();
          preferences[schoolDay.day] = lunch;
          if (!previewActive) {
            localStorage.setItem(`lunch${schoolDay.day}`, lunch);
          }
        }
        updateClock();
      }
      function updateSimulationBanner() {
        elements.previewBanner.hidden = !previewActive;
        elements.previewToggle.hidden = previewActive;
        if (!previewActive) {
          return;
        }
        const now = getCurrentTime();
        const simulatedDate = now.toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric"
        }).toUpperCase();
        const simulationStatus = previewPlaying ? "RUNNING" : "PAUSED";
        elements.previewBannerText.textContent = `SIMULATION MODE \u2022 ${simulatedDate} \u2022 ${simulationStatus}`;
        elements.pauseResumePreview.textContent = previewPlaying ? "PAUSE" : "RESUME";
      }
      function openPreviewPanel() {
        const now = getCurrentTime();
        elements.previewDate.value = formatDateInput(now);
        elements.previewTime.value = formatTimeInput(now);
        elements.applyPreview.textContent = previewActive ? "UPDATE SIMULATION" : "START SIMULATION";
        elements.previewPanel.hidden = false;
        elements.previewDate.focus();
      }
      function closePreviewPanel() {
        elements.previewPanel.hidden = true;
        if (previewActive) {
          elements.adjustPreview.focus();
        } else {
          elements.previewToggle.focus();
        }
      }
      function applyPreview() {
        const date = elements.previewDate.value;
        const time = elements.previewTime.value;
        if (!date || !time) {
          alert("Please select a date and time.");
          return;
        }
        const dateParts = date.split("-").map(Number);
        const timeParts = time.split(":").map(Number);
        const simulatedDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2], timeParts[0], timeParts[1], timeParts[2] || 0, 0);
        if (Number.isNaN(simulatedDate.getTime())) {
          alert("Please enter a valid date and time.");
          return;
        }
        if (!previewActive) {
          previewLunchPreferences = _objectSpread({}, lunchPreferences);
          previewOverride = createOverride();
        }
        previewDateTime = simulatedDate;
        previewActive = true;
        previewPlaying = true;
        previewRealStart = Date.now();
        updateSimulationBanner();
        closePreviewPanel();
        updateClock();
      }
      function toggleSimulationPlayback() {
        if (!previewActive) {
          return;
        }
        if (previewPlaying) {
          previewDateTime = getCurrentTime();
          previewPlaying = false;
          previewRealStart = null;
        } else {
          previewRealStart = Date.now();
          previewPlaying = true;
        }
        updateSimulationBanner();
        updateClock();
      }
      function exitPreview() {
        previewActive = false;
        previewPlaying = false;
        previewDateTime = null;
        previewRealStart = null;
        previewLunchPreferences = null;
        previewOverride = createOverride();
        updateSimulationBanner();
        closePreviewPanel();
        updateClock();
      }
      elements.autoButton.addEventListener("click", () => selectDay("auto"));
      elements.aButton.addEventListener("click", () => selectDay("A"));
      elements.bButton.addEventListener("click", () => selectDay("B"));
      elements.abButton.addEventListener("click", () => selectDay("AB"));
      elements.firstLunch.addEventListener("click", () => selectLunch("first"));
      elements.secondLunch.addEventListener("click", () => selectLunch("second"));
      elements.scheduleSelect.addEventListener("change", event => selectSchedule(event.target.value));
      elements.previewToggle.addEventListener("click", openPreviewPanel);
      elements.applyPreview.addEventListener("click", applyPreview);
      elements.cancelPreview.addEventListener("click", closePreviewPanel);
      elements.pauseResumePreview.addEventListener("click", toggleSimulationPlayback);
      elements.adjustPreview.addEventListener("click", openPreviewPanel);
      elements.exitPreview.addEventListener("click", exitPreview);
      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !elements.previewPanel.hidden) {
          closePreviewPanel();
        }
      });
      updateSimulationBanner();
      updateClock();
      setInterval(updateClock, 250);
    }
  });
  require_app();
})();

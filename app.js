
/* ========================================
   IMPORT CALENDAR AND BELL SCHEDULES
======================================== */

import {
    getSchoolDay,
    getNextSchoolDay,
    getDateKey
} from "./calendar.js";

import {
    getSchedule,
    scheduleNames,
    classNames as defaultClassNames
} from "./schedule.js";

/* ========================================
   SAVED LUNCH PREFERENCES
======================================== */

const SETTINGS_KEY = "classroomClockSettings.v1";
const periodIds = Object.keys(defaultClassNames);

const DISPLAY_THEMES = {
    classroom: { bg: "#101820", clockColor: "#ffffff", timerColor: "#65d6a6" },
    midnight: { bg: "#000000", clockColor: "#ffffff", timerColor: "#65d6a6" },
    red: { bg: "#000000", clockColor: "#ff5555", timerColor: "#ff5555" },
    navy: { bg: "#17283e", clockColor: "#ffffff", timerColor: "#ffd580" },
    light: { bg: "#ffffff", clockColor: "#111111", timerColor: "#176b4d" }
};

function defaultDisplay() {
    return Object.assign({}, DISPLAY_THEMES.classroom, {
        clockSize: 100, timerSize: 100, layout: "stacked", dateFormat: "short",
        clockStyle: "compact", seconds: true, meridiem: true, className: true, progress: true, times: true, next: true,
        maximize: true, alerts: true,
        alertFirstMinutes: 15, alertSecondMinutes: 10,
        alertFirstColor: "#ffd740", alertSecondColor: "#ff5252",
        alertScope: "classes"
    });
}

function isHexColor(value) {
    return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

function normalizeDisplay(raw) {
    const display = defaultDisplay();
    if (!raw || typeof raw !== "object") return display;
    ["bg", "clockColor", "timerColor", "alertFirstColor", "alertSecondColor"].forEach(key => {
        if (isHexColor(raw[key])) display[key] = raw[key].toLowerCase();
    });
    ["seconds", "meridiem", "className", "progress", "times", "next", "maximize", "alerts"].forEach(key => {
        if (typeof raw[key] === "boolean") display[key] = raw[key];
    });
    if (["stacked", "auto", "wide"].indexOf(raw.layout) !== -1) display.layout = raw.layout;
    if (["compact", "uniform"].indexOf(raw.clockStyle) !== -1) display.clockStyle = raw.clockStyle;
    if (["short", "numeric", "off"].indexOf(raw.dateFormat) !== -1) display.dateFormat = raw.dateFormat;
    if (typeof raw.clockSize === "number" && isFinite(raw.clockSize))
        display.clockSize = Math.min(200, Math.max(50, Math.round(raw.clockSize / 5) * 5));
    if (typeof raw.timerSize === "number" && isFinite(raw.timerSize))
        display.timerSize = Math.min(200, Math.max(50, Math.round(raw.timerSize / 5) * 5));
    if (validWarningMinutes(raw.alertFirstMinutes) &&
        validWarningMinutes(raw.alertSecondMinutes) &&
        raw.alertFirstMinutes > raw.alertSecondMinutes) {
        display.alertFirstMinutes = raw.alertFirstMinutes;
        display.alertSecondMinutes = raw.alertSecondMinutes;
    }
    if (raw.alertScope === "all" || raw.alertScope === "classes") display.alertScope = raw.alertScope;
    return display;
}

function validWarningMinutes(value) {
    return typeof value === "number" && isFinite(value) &&
        value >= 1 && value <= 180 && Math.floor(value) === value;
}

function defaultSettings() {
    return {
        classes: Object.assign({}, defaultClassNames),
        lunch: { A: "first", B: "first" },
        display: defaultDisplay()
    };
}

function validLunch(value) {
    return value === "second" ? "second" : "first";
}

function readSettings() {
    const settings = defaultSettings();
    try {
        // Migrate Version 1.3.1's existing lunch choices.
        settings.lunch.A = validLunch(localStorage.getItem("lunchA"));
        settings.lunch.B = validLunch(localStorage.getItem("lunchB"));
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (raw) {
            const saved = JSON.parse(raw);
            if (saved) settings.display = normalizeDisplay(saved.display);
            if (saved && saved.lunch) {
                settings.lunch.A = validLunch(saved.lunch.A);
                settings.lunch.B = validLunch(saved.lunch.B);
            }
            if (saved && saved.classes) {
                periodIds.forEach(period => {
                    if (typeof saved.classes[period] === "string") {
                        settings.classes[period] = saved.classes[period].slice(0, 60);
                    }
                });
            }
        }
    } catch (error) {
        // The clock can still run if storage is unavailable.
    }
    return settings;
}

let liveSettings = readSettings();
let previewSettings = null;

function copySettings(settings) {
    return {
        classes: Object.assign({}, settings.classes),
        lunch: Object.assign({}, settings.lunch),
        display: Object.assign({}, settings.display)
    };
}

function getSettings() {
    return previewActive ? previewSettings : liveSettings;
}

let settingsDateKey = null;
let settingsDirty = false;

/* ========================================
   MANUAL OVERRIDE SETTINGS
======================================== */

function createOverride() {

    return {
        date: null,
        day: "auto",
        schedule: "auto",
        combinedLunch: null
    };
}

let liveOverride = createOverride();

let previewOverride = createOverride();



/* ========================================
   SIMULATION MODE SETTINGS
======================================== */

let previewActive = false;
let previewPlaying = false;
let previewDateTime = null;
let previewRealStart = null;

/* ========================================
   HTML ELEMENTS
======================================== */

const elements = {

    time: document.getElementById("current-time"),
    date: document.getElementById("current-date"),

    scheduleStatus:
        document.getElementById("schedule-status"),

    className:
        document.getElementById("class-name"),

    countdown:
        document.getElementById("countdown"),

    status:
        document.getElementById("status-label"),

    progressSection:
        document.getElementById("progress-section"),

    progress:
        document.getElementById("progress-bar"),

    start:
        document.getElementById("start-time"),

    end:
        document.getElementById("end-time"),

    next:
        document.getElementById("next-event"),

    settingsOpen: document.getElementById("open-settings"),
    settingsOverlay: document.getElementById("settings-overlay"),
    previewOverlay: document.getElementById("preview-overlay"),
    clockDisplay: document.getElementById("clock-display"),
    settingsForm: document.getElementById("settings-form"),
    settingsMode: document.getElementById("settings-mode"),
    settingsDate: document.getElementById("settings-date"),
    settingsError: document.getElementById("settings-error"),
    daySelect: document.getElementById("day-select"),
    scheduleSelect: document.getElementById("schedule-select"),
    combinedLunch: document.getElementById("combined-lunch"),
    combinedGroup: document.getElementById("combined-lunch-group"),
    effectiveSchedule: document.getElementById("effective-schedule"),

    previewBanner:
        document.getElementById("preview-banner"),

    previewBannerText:
        document.getElementById("preview-banner-text"),

    previewToggle:
        document.getElementById("preview-toggle"),

    previewPanel:
        document.getElementById("preview-panel"),

    previewDate:
        document.getElementById("preview-date"),

    previewTime:
        document.getElementById("preview-time"),

    applyPreview:
        document.getElementById("apply-preview"),

    cancelPreview:
        document.getElementById("cancel-preview"),

    pauseResumePreview:
        document.getElementById("pause-resume-preview"),

    adjustPreview:
        document.getElementById("adjust-preview"),

    exitPreview:
        document.getElementById("exit-preview")

};

/* ========================================
   DATE AND TIME UTILITIES
======================================== */

function toDate(time, baseDate) {

    const [hours, minutes] =
        time.split(":").map(Number);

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

// Break the time into separate visual pieces without depending on
// locale-specific parsing (important for the old iPad's Safari).
function clockParts(date) {
    const hours = date.getHours();
    return {
        main: (hours % 12 || 12) + ":" + String(date.getMinutes()).padStart(2, "0"),
        seconds: ":" + String(date.getSeconds()).padStart(2, "0"),
        meridiem: hours >= 12 ? "PM" : "AM"
    };
}

function renderClockDigits(container, prefix, date, display) {
    const parts = clockParts(date);
    byId(prefix + "-main-digits").textContent = parts.main;
    const seconds = byId(prefix + "-seconds");
    const meridiem = byId(prefix + "-meridiem");
    seconds.textContent = display.clockStyle === "compact"
        ? parts.seconds.replace(/^:/, "")
        : parts.seconds;
    meridiem.textContent = parts.meridiem;
    seconds.hidden = !display.seconds;
    meridiem.hidden = !display.meridiem;
    byId(prefix + "-details").hidden = !display.seconds && !display.meridiem;
    if (display.clockStyle === "compact") {
    container.classList.add("compact-clock");
    } else {
    container.classList.remove("compact-clock");
    }
    container.setAttribute("aria-label", parts.main + (display.seconds ? parts.seconds : "") + " " + parts.meridiem);
}

function formatCountdown(milliseconds) {

    const totalSeconds = Math.max(
        0,
        Math.ceil(milliseconds / 1000)
    );

    const minutes = Math.floor(totalSeconds / 60);

    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatDateInput(date) {

    return getDateKey(date);
}

function formatTimeInput(date) {

    const hours =
        String(date.getHours()).padStart(2, "0");

    const minutes =
        String(date.getMinutes()).padStart(2, "0");

    const seconds =
        String(date.getSeconds()).padStart(2, "0");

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

/* ========================================
   GET CURRENT OR SIMULATED TIME
======================================== */

function getCurrentTime() {

    if (!previewActive) {

        return new Date();
    }

    if (previewPlaying) {

        const elapsed =
            Date.now() - previewRealStart;

        return new Date(
            previewDateTime.getTime() + elapsed
        );
    }

    return new Date(previewDateTime);
}

/* ========================================
   GET ACTIVE MANUAL OVERRIDE
   Overrides expire when the date changes.
======================================== */

function getActiveOverride(now) {

    const dateKey = getDateKey(now);

    let override = previewActive
        ? previewOverride
        : liveOverride;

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

/* ========================================
   DETERMINE ACTIVE SCHOOL SCHEDULE
======================================== */

function getActiveSchoolDay(now, draftOverride, draftLunch) {

    const calendarDay = getSchoolDay(now);

    const override = draftOverride || getActiveOverride(now);

    let day = calendarDay.day;

    let scheduleType = calendarDay.scheduleType;

    let name = calendarDay.name;

    let isSchoolDay = calendarDay.isSchoolDay;

    let provisional = calendarDay.provisional;

    const manualOverride =

        override.day !== "auto" ||
        override.schedule !== "auto" ||
        override.combinedLunch !== null;

    /* MANUAL DAY SELECTION */

    if (override.day !== "auto") {

        day = override.day;

        isSchoolDay = true;

        if (day === "AB") {

            scheduleType = "combined";

        } else if (
            scheduleType === "none" ||
            scheduleType === "unknown" ||
            scheduleType === "combined"
        ) {

            scheduleType = now.getDay() === 3
                ? "wednesday"
                : "normal";
        }
    }

    /* MANUAL BELL SCHEDULE SELECTION */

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

            } else if (
                day !== "A" &&
                day !== "B"
            ) {

                day = null;
            }
        }
    }

    /* VALIDATE COMBINED SCHEDULE */

    if (scheduleType === "combined") {

        day = "AB";

        isSchoolDay = true;
    }

    /* REQUIRE A OR B FOR FOUR-PERIOD SCHEDULES */

    if (
        isSchoolDay === true &&
        scheduleType !== "combined" &&
        day !== "A" &&
        day !== "B"
    ) {

        isSchoolDay = null;

        name = "Select A Day or B Day";
    }

    /* DETERMINE DISPLAY NAME */

    if (isSchoolDay === true) {

        if (scheduleType === "combined") {

            name = "Combined A/B Day";

        } else if (scheduleType === "minimum") {

            name = calendarDay.scheduleType === "minimum"
                ? calendarDay.name
                : "Minimal Day";

        } else if (scheduleType === "wednesday") {

            name = "Wednesday Schedule";

        } else {

            name = `${day} Day`;
        }
    }

    /* PROVISIONAL COMBINED SCHEDULE */

    provisional = scheduleType === "combined";

    /* DETERMINE LUNCH ASSIGNMENT */

    const preferences = draftLunch || getSettings().lunch;

    let lunch = null;

    if (isSchoolDay === true) {

        if (scheduleType === "minimum") {

            lunch = "single";

        } else if (day === "AB") {

            lunch =
                override.combinedLunch ||
                preferences.A;

        } else {

            lunch = preferences[day] || "first";
        }
    }

    return {

        ...calendarDay,

        day: day,
        scheduleType: scheduleType,
        name: name,
        isSchoolDay: isSchoolDay,
        provisional: provisional,
        manualOverride: manualOverride,
        lunch: lunch

    };
}

/* ========================================
   UPDATE SCHEDULE STATUS
======================================== */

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

    } else if (
        schoolDay.isSchoolDay === true &&
        schoolDay.scheduleType !== "normal"
    ) {

        messages.push(
            schoolDay.name.toUpperCase()
        );

        status.classList.add("special");
    }

    if (messages.length > 0) {

        status.textContent = messages.join(" • ");

        status.hidden = false;
    }
}

/* ========================================
   NEXT SCHOOL DAY DISPLAY
======================================== */

function getNextSchoolDayText(now) {

    const nextSchoolDay = getNextSchoolDay(now);

    if (!nextSchoolDay) {

        return "No future school dates loaded";
    }

    const dateText = formatSchoolDate(
        nextSchoolDay.dateObject
    );

    const dayText = formatDayName(
        nextSchoolDay.day
    );

    return `${dateText} · ${dayText}`;
}

/* ========================================
   DISPLAY NON-SCHOOL DAY
======================================== */

function displayNoSchool(now, schoolDay) {

    const calendarUnavailable =

        schoolDay.isSchoolDay === null ||
        (
            schoolDay.name ===
            "Outside Loaded School Calendar"
        );

    elements.className.textContent =
        calendarUnavailable
            ? "SCHEDULE NOT AVAILABLE"
            : "";

    elements.countdown.classList.add("no-school");

    elements.countdown.textContent =
        schoolDay.name.toUpperCase();

    elements.progressSection.hidden = true;

    elements.progress.style.width = "0%";

    elements.start.textContent = "";

    elements.end.textContent = "";

    const nextSchoolDay = getNextSchoolDay(now);

    if (calendarUnavailable) {

        elements.status.textContent =
            "CHECK CALENDAR OR SELECT A SCHEDULE";

    } else if (nextSchoolDay) {

        elements.status.textContent =
            `SCHOOL RESUMES ${formatSchoolDate(nextSchoolDay.dateObject).toUpperCase()}`;

    } else {

        elements.status.textContent =
            "NO UPCOMING SCHOOL DATES LOADED";
    }

    elements.next.textContent =
        getNextSchoolDayText(now);
}

/* ========================================
   DISPLAY ACTIVE CLASS PERIOD
======================================== */

function displayCurrentPeriod(
    now,
    currentPeriod,
    nextPeriod
) {

    const start = toDate(
        currentPeriod.start,
        now
    );

    const end = toDate(
        currentPeriod.end,
        now
    );

    const remaining = end - now;

    const duration = end - start;

    const elapsed = now - start;

    const percent = Math.min(

        100,

        Math.max(
            0,
            (elapsed / duration) * 100
        )
    );

    elements.className.textContent =
        currentPeriod.name;

    elements.countdown.textContent =
        formatCountdown(remaining);

    elements.status.textContent =
        "TIME REMAINING";

    elements.progress.style.width =
        `${percent}%`;

    elements.start.textContent =
        `Started ${formatTime(start)}`;

    elements.end.textContent =
        `Ends ${formatTime(end)}`;

    elements.next.textContent = nextPeriod

        ? `${nextPeriod.name} · ${formatTime(toDate(nextPeriod.start, now))}`

        : "End of school day";
}

/* ========================================
   DISPLAY PASSING PERIOD OR BEFORE SCHOOL
======================================== */

function displayWaitingPeriod(
    now,
    periods,
    nextPeriod
) {

    const start = toDate(nextPeriod.start, now);

    const remaining = start - now;

    const previousPeriod = periods.filter(

        period => toDate(period.end, now) <= now

    ).pop();

    elements.className.textContent =
        previousPeriod
            ? "PASSING PERIOD"
            : "BEFORE SCHOOL";

    elements.countdown.textContent =
        formatCountdown(remaining);

    elements.status.textContent =
        previousPeriod
            ? "UNTIL NEXT PERIOD"
            : "UNTIL SCHOOL STARTS";

    if (previousPeriod) {

        const passingStart = toDate(
            previousPeriod.end,
            now
        );

        const duration = start - passingStart;

        const elapsed = now - passingStart;

        const percent = duration > 0

            ? Math.min(
                100,
                Math.max(
                    0,
                    (elapsed / duration) * 100
                )
            )

            : 0;

        elements.progress.style.width =
            `${percent}%`;

        elements.start.textContent =
            `Started ${formatTime(passingStart)}`;

    } else {

        elements.progress.style.width = "0%";

        elements.start.textContent =
            "Waiting for school to start";
    }

    elements.end.textContent =
        `Starts ${formatTime(start)}`;

    elements.next.textContent =
        `${nextPeriod.name} · ${formatTime(start)}`;
}

/* ========================================
   DISPLAY END OF SCHOOL DAY
======================================== */

function displaySchoolComplete(now) {

    elements.className.textContent =
        "SCHOOL DAY COMPLETE";

    elements.countdown.textContent = "00:00";

    elements.status.textContent =
        "HAVE A GREAT DAY!";

    elements.progress.style.width = "100%";

    elements.start.textContent = "";

    elements.end.textContent = "";

    elements.next.textContent =
        getNextSchoolDayText(now);
}

/* ========================================
   UPDATE MAIN CLOCK
======================================== */

function renderClock() {

    const now = getCurrentTime();

    const schoolDay = getActiveSchoolDay(now);

    /* CURRENT TIME */

    const display = getSettings().display;
    renderClockDigits(elements.time, "clock", now, display);

    /* CURRENT DATE AND A/B DAY */

    const weekday = now.toLocaleDateString(

        "en-US",

        { weekday: "long" }

    ).toUpperCase();

    let dayText;

    if (schoolDay.isSchoolDay === true) {

        dayText = formatDayName(schoolDay.day);

    } else if (
        schoolDay.isSchoolDay === null ||
        schoolDay.name ===
        "Outside Loaded School Calendar"
    ) {

        dayText = "SCHEDULE UNAVAILABLE";

    } else {

        dayText = "NO SCHOOL";
    }

    elements.date.textContent =
        formatDateLine(now, weekday, dayText, display.dateFormat);

    /* UPDATE CONTROLS AND STATUS */

    updateScheduleStatus(schoolDay);

    if (previewActive) {

        updateSimulationBanner();
    }

    /* NON-SCHOOL DAY */

    if (schoolDay.isSchoolDay !== true) {

        displayNoSchool(now, schoolDay);

        return;
    }

    /* RESET NORMAL CLOCK STYLING */

    elements.countdown.classList.remove(
        "no-school"
    );

    elements.progressSection.hidden = false;

    /* LOAD TODAY'S BELL SCHEDULE */

    const periods = getSchedule(

        schoolDay.day,
        schoolDay.lunch,
        now,
        schoolDay.scheduleType,
        getSettings().classes

    );

    /* CHECK FOR INVALID SCHEDULE */

    if (periods.length === 0) {

        displayNoSchool(now, {

            ...schoolDay,

            isSchoolDay: null,

            name: "Schedule Not Available"

        });

        return;
    }

    /* FIND CURRENT CLASS */

    const currentPeriod = periods.find(period => {

        const start = toDate(period.start, now);

        const end = toDate(period.end, now);

        return now >= start && now < end;
    });

    /* FIND NEXT CLASS */

    const nextPeriod = periods.find(period => {

        return toDate(period.start, now) > now;
    });

    /* DISPLAY APPROPRIATE CLOCK MODE */

    if (currentPeriod) {
        activePeriodRemaining = toDate(currentPeriod.end, now) - now;
        activeIsClass = periodIds.indexOf(currentPeriod.period) !== -1;
        displayCurrentPeriod(
            now,
            currentPeriod,
            nextPeriod
        );

    } else if (nextPeriod) {

        displayWaitingPeriod(
            now,
            periods,
            nextPeriod
        );

    } else {

        displaySchoolComplete(now);
    }
}

/* ========================================
   DISPLAY ENGINE — legacy-compatible
======================================== */

const MONTH_NAMES = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
let activePeriodRemaining = null;
let activeIsClass = false;
let lastFitKey = "";

function formatDateLine(date, weekday, dayLabel, format) {
    let dateLabel = "";
    if (format === "short") dateLabel = MONTH_NAMES[date.getMonth()] + " " + date.getDate();
    if (format === "numeric") {
        dateLabel = ("0" + (date.getMonth() + 1)).slice(-2) + "/" +
            ("0" + date.getDate()).slice(-2);
    }
    return weekday + (dateLabel ? ", " + dateLabel : "") + " • " + dayLabel;
}

function rgb(hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16)];
}

function luminance(hex) {
    const values = rgb(hex).map(value => {
        value /= 255;
        return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
    });
    return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
}

function contrast(a, b) {
    const pair = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (pair[0] + 0.05) / (pair[1] + 0.05);
}

function neutralLabel(bg) {
    return contrast(bg, "#ffffff") > contrast(bg, "#111111") ? "#ffffff" : "#111111";
}

function countdownColor(display, remaining, isClass) {
    if (!display.alerts || remaining === null ||
        (!isClass && display.alertScope !== "all")) return display.timerColor;
    if (remaining <= display.alertSecondMinutes * 60000) return display.alertSecondColor;
    if (remaining <= display.alertFirstMinutes * 60000) return display.alertFirstColor;
    return display.timerColor;
}

function useWideLayout(display, width, height) {
    return (display.layout === "wide" && width >= 850 && width > height) ||
        (display.layout === "auto" && width >= 1000 && width / height >= 1.65);
}

// Measure a worst-case string at a known font size so the clock doesn't
// jump around as digits change. Canvas is supported by old Safari; use a
// conservative fallback if text measurement isn't available.
let measurementContext = null;
function fontWidthFactor(element, value, fallback) {
    try {
        if (!measurementContext) measurementContext = document.createElement("canvas").getContext("2d");
        if (measurementContext) {
            const style = window.getComputedStyle(element);
            measurementContext.font = style.fontWeight + " 100px " + style.fontFamily;
            const width = measurementContext.measureText(value).width / 100;
            if (width > 0) return width + 0.04;
        }
    } catch (error) {
        // Retain the width estimate on very old or restricted browsers.
    }
    return fallback;
}

function clockWidthFactor(element, mainDigits, display) {
    // Reserve the width of the widest digits for the current hour length.
    const mainText = mainDigits.replace(/\d/g, "8");
    if (display.clockStyle === "compact") {
        // CSS stacks the details at 36% size, with a 0.12em gap.
        const mainFactor = fontWidthFactor(element, mainText, mainText.length * 0.59);
        const secondsFactor = display.seconds ? fontWidthFactor(element, ":88", 1.5) : 0;
        const meridiemFactor = display.meridiem ? fontWidthFactor(element, "PM", 1.6) : 0;
        const detailFactor = Math.max(secondsFactor, meridiemFactor);
        return mainFactor + (detailFactor ? 0.12 + 0.36 * detailFactor : 0);
    }
    const clockText = mainText + (display.seconds ? ":88" : "") + (display.meridiem ? " PM" : "");
    return fontWidthFactor(element, clockText, clockText.length * 0.62);
}

function fitClock(display) {
    // Use the actual visible viewport instead of CSS vh on older iPad Safari.
    const width = Math.max(240, window.innerWidth || document.documentElement.clientWidth);
    const height = Math.max(180, window.innerHeight || document.documentElement.clientHeight);
    const wide = useWideLayout(display, width, height);
    const noSchool = elements.countdown.classList.contains("no-school");
    const key = [width, height, JSON.stringify(display), wide, previewActive,
        elements.className.textContent, elements.date.textContent,
        elements.status.textContent, elements.next.textContent,
        elements.scheduleStatus.textContent, noSchool ? elements.countdown.textContent : elements.countdown.textContent.length,
        byId("clock-main-digits").textContent.length, elements.progressSection.hidden].join("|");
    if (key === lastFitKey) return;
    lastFitKey = key;
    document.body.style.height = height + "px";
    document.body.style.minHeight = height + "px";
    elements.clockDisplay.classList.toggle("wide-display", wide);
    elements.clockDisplay.classList.toggle("maximize-display", display.maximize);
    elements.clockDisplay.style.marginTop = "0px";
    elements.clockDisplay.style.marginBottom = "0px";

    const safeWidth = Math.max(160, Math.min(width, 1800) - (width <= 600 ? 24 : 48));
    const availableWidth = wide ? safeWidth / 2 - 28 : safeWidth;
    const clockWidth = Math.max(40, (elements.time.clientWidth || availableWidth) - 4);
    const timerWidth = Math.max(40, (elements.countdown.clientWidth || availableWidth) - 4);
    const timerText = noSchool ? elements.countdown.textContent.split(/\s+/).sort((a,b) => b.length-a.length)[0] :
        elements.countdown.textContent.replace(/\d/g, "8");
    const clockFactor = clockWidthFactor(elements.time, byId("clock-main-digits").textContent, display);
    const timerFactor = fontWidthFactor(elements.countdown, timerText,
        Math.max(1.8, timerText.length * 0.67));
    const maxClock = Math.max(20, Math.floor(clockWidth / clockFactor));
    const maxTimer = Math.max(22, Math.floor(Math.min(timerWidth / timerFactor,
        noSchool ? height * 0.15 : height)));
    let clockWeight = (noSchool ? 1.3 : 0.88) * display.clockSize / 100;
    let timerWeight = (noSchool ? 0.48 : 1.12) * display.timerSize / 100;
    if (wide) {
        // A wide clock and timer have different digit counts; let both use
        // their respective column widths rather than capping the longer line.
        clockWeight = maxClock * display.clockSize / 100;
        timerWeight = maxTimer * display.timerSize / 100;
    }
    let upper = Math.max(maxClock / clockWeight, maxTimer / timerWeight);
    if (!display.maximize) {
        // Manual mode keeps the sliders as percentages of the familiar sizes.
        clockWeight = height * 0.14 * display.clockSize / 100;
        timerWeight = height * (noSchool ? 0.10 : 0.24) * display.timerSize / 100;
        upper = 1;
    }
    function setSizes(scale) {
        elements.time.style.fontSize = Math.max(20, Math.floor(Math.min(maxClock, clockWeight * scale))) + "px";
        elements.countdown.style.fontSize = Math.max(22, Math.floor(Math.min(maxTimer, timerWeight * scale))) + "px";
    }
    // Binary search for the largest pair of fonts that fits with every enabled
    // label, progress bar, simulation banner and class time still present.
    let low = 0, high = upper;
    setSizes(high);
    if (elements.clockDisplay.offsetHeight > height - 4) {
        for (let pass = 0; pass < 11; pass++) {
            const middle = (low + high) / 2;
            setSizes(middle);
            if (elements.clockDisplay.offsetHeight <= height - 4) low = middle;
            else high = middle;
        }
        setSizes(low);
    }
    // If fixed labels exceed an unusually short window, allow scrolling rather
    // than hiding information. Explicit equal margins also work on iOS 10.
    const extra = Math.max(0, height - elements.clockDisplay.offsetHeight);
    elements.clockDisplay.style.marginTop = Math.floor(extra / 2) + "px";
    elements.clockDisplay.style.marginBottom = Math.ceil(extra / 2) + "px";
}

function applyDisplay() {
    const d = getSettings().display;
    const label = neutralLabel(d.bg);
    const timer = countdownColor(d, activePeriodRemaining, activeIsClass);
    document.body.style.backgroundColor = d.bg;
    elements.clockDisplay.style.color = label;
    elements.time.style.color = d.clockColor;
    elements.countdown.style.color = timer;
    elements.progress.style.backgroundColor = timer;
    elements.settingsOpen.style.color = label;
    byId("progress-track").style.backgroundColor = label === "#ffffff" ? "#33424e" : "#c2c9cf";
    elements.className.hidden = !d.className && activePeriodRemaining !== null;
    byId("progress-track").hidden = !d.progress;
    byId("class-times").hidden = !d.times;
    elements.progressSection.hidden = elements.progressSection.hidden || (!d.progress && !d.times);
    byId("next-section").hidden = !d.next;
    fitClock(d);
}

function updateClock() {
    activePeriodRemaining = null;
    activeIsClass = false;
    renderClock();
    applyDisplay();
}

/* ========================================
   SETTINGS DIALOG
======================================== */

function byId(id) {
    return document.getElementById(id);
}

function setModal(overlay, open) {
    overlay.hidden = !open;
    const anyOpen = !elements.settingsOverlay.hidden || !elements.previewOverlay.hidden;
    if (anyOpen) {
        elements.clockDisplay.setAttribute("aria-hidden", "true");
        document.body.classList.add("modal-open");
    } else {
        elements.clockDisplay.removeAttribute("aria-hidden");
        document.body.classList.remove("modal-open");
    }
}

function setSettingsError(message) {
    elements.settingsError.textContent = message || "";
    elements.settingsError.hidden = !message;
}

function fillSettingsForm(settings, override) {
    periodIds.forEach(period => {
        byId("name-" + period).value = settings.classes[period];
    });
    byId("lunch-A").value = settings.lunch.A;
    byId("lunch-B").value = settings.lunch.B;
    elements.daySelect.value = override.day;
    elements.scheduleSelect.value = override.schedule;
    elements.combinedLunch.value = override.combinedLunch || "auto";
    fillDisplayFields(settings.display);
    updateSettingsSummary();
}

function readDraftSettings() {
    const classes = {};
    periodIds.forEach(period => {
        classes[period] = byId("name-" + period).value.trim().slice(0, 60);
    });
    return {
        classes: classes,
        lunch: {
            A: validLunch(byId("lunch-A").value),
            B: validLunch(byId("lunch-B").value)
        },
        display: readDraftDisplay()
    };
}

function readDraftOverride() {
    return {
        date: settingsDateKey,
        day: elements.daySelect.value,
        schedule: elements.scheduleSelect.value,
        combinedLunch: elements.combinedLunch.value === "auto"
            ? null : elements.combinedLunch.value
    };
}

function updateSettingsSummary() {
    const now = getCurrentTime();
    const draft = readDraftOverride();
    const prefs = readDraftSettings().lunch;
    const schoolDay = getActiveSchoolDay(now, draft, prefs);

    elements.combinedGroup.hidden = schoolDay.scheduleType !== "combined" ||
        schoolDay.isSchoolDay !== true;
    if (elements.combinedGroup.hidden) {
        elements.combinedLunch.value = "auto";
    }

    let summary;
    if (schoolDay.isSchoolDay === true) {
        const lunchText = schoolDay.lunch === "single" ? "Single lunch" :
            schoolDay.lunch === "second" ? "2nd lunch" : "1st lunch";
        summary = formatDayName(schoolDay.day) + " · " +
            (scheduleNames[schoolDay.scheduleType] || schoolDay.name) + " · " + lunchText;
        if (schoolDay.provisional) summary += " · Provisional";
    } else {
        summary = schoolDay.name;
    }
    elements.effectiveSchedule.textContent = summary;
}

function openSettings() {
    const now = getCurrentTime();
    settingsDateKey = getDateKey(now);
    settingsDirty = false;
    elements.settingsMode.textContent = previewActive
        ? "Simulation only — changes here will not affect the live clock."
        : "Class names, lunch assignments and display preferences are saved on this browser.";
    elements.settingsDate.textContent = formatSchoolDate(now) + ", " + now.getFullYear();
    elements.previewToggle.textContent = previewActive
        ? "Adjust Simulation Time" : "Open Simulation Mode";
    setSettingsError("");
    fillSettingsForm(getSettings(), getActiveOverride(now));
    showSettingsTab("schedule");
    updateFullscreenButton();
    setModal(elements.settingsOverlay, true);
    elements.settingsOverlay.scrollTop = 0;
    byId("settings-panel").scrollTop = 0;
    byId("close-settings").focus();
}

function closeSettings(restoreFocus = true) {
    setModal(elements.settingsOverlay, false);
    settingsDirty = false;
    if (restoreFocus) elements.settingsOpen.focus();
}

function cancelSettings() {
    closeSettings();
}

function saveSettings(event) {
    event.preventDefault();
    setSettingsError("");
    const now = getCurrentTime();
    if (getDateKey(now) !== settingsDateKey) {
        setSettingsError("The date changed while Settings was open. Cancel and reopen Settings before saving.");
        return;
    }
    const invalidColor = displayColorFields.concat(byId("display-alerts").checked ? alertColorFields : [])
        .find(field => !isHexColor(byId(field[1]).value.trim()));
    if (invalidColor) {
        showSettingsTab("display");
        setSettingsError("Enter each color in #RRGGBB format, or select a preset theme.");
        byId(invalidColor[1]).focus();
        return;
    }
    const first = Number(byId("display-alert-first-minutes").value);
    const second = Number(byId("display-alert-second-minutes").value);
    if (byId("display-alerts").checked && (!validWarningMinutes(first) || !validWarningMinutes(second) || first <= second)) {
        showSettingsTab("display");
        setSettingsError("Enter whole numbers from 1 to 180. The first warning must have more minutes remaining than the second.");
        byId("display-alert-first-minutes").focus();
        return;
    }
    const settings = readDraftSettings();
    const override = readDraftOverride();
    if (elements.combinedGroup.hidden) override.combinedLunch = null;
    const schoolDay = getActiveSchoolDay(now, override, settings.lunch);
    if (schoolDay.isSchoolDay === null && override.schedule !== "auto" &&
        override.schedule !== "none") {
        showSettingsTab("schedule");
        setSettingsError("Choose A Day or B Day for this bell schedule.");
        return;
    }

    if (previewActive) {
        previewSettings = settings;
        previewOverride = override;
    } else {
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        } catch (error) {
            setSettingsError("Settings could not be saved to this browser. Please check storage and try again.");
            return;
        }
        liveSettings = settings;
        liveOverride = override;
    }
    closeSettings();
    updateClock();
}

function clearDraftOverrides() {
    elements.daySelect.value = "auto";
    elements.scheduleSelect.value = "auto";
    elements.combinedLunch.value = "auto";
    settingsDirty = true;
    setSettingsError("");
    updateSettingsSummary();
}

function resetDraftSettings() {
    if (!confirm("Restore the original class names, first lunch for both days, automatic scheduling and default appearance? Press Save Settings afterward to apply.")) return;
    fillSettingsForm(defaultSettings(), createOverride());
    settingsDirty = true;
    setSettingsError("");
}

function changeDraftDay() {
    const day = elements.daySelect.value;
    if (day === "AB") {
        elements.scheduleSelect.value = "combined";
    } else if (elements.scheduleSelect.value === "combined" ||
               (day !== "auto" && elements.scheduleSelect.value === "none")) {
        elements.scheduleSelect.value = "auto";
    }
    elements.combinedLunch.value = "auto";
    updateSettingsSummary();
}

function changeDraftSchedule() {
    const schedule = elements.scheduleSelect.value;
    if (schedule === "combined") {
        elements.daySelect.value = "AB";
    } else if (elements.daySelect.value === "AB" || schedule === "none") {
        elements.daySelect.value = "auto";
    }
    elements.combinedLunch.value = "auto";
    updateSettingsSummary();
}

/* Appearance drafts are staged with the existing Save/Cancel workflow. */
const displayColorFields = [
    ["bg", "display-bg"], ["clockColor", "display-clock-color"], ["timerColor", "display-timer-color"]
];
const alertColorFields = [
    ["alertFirstColor", "display-alert-first-color"],
    ["alertSecondColor", "display-alert-second-color"]
];
const displayChecks = [
    ["seconds", "display-seconds"], ["meridiem", "display-meridiem"], ["className", "display-class"],
    ["progress", "display-progress"], ["times", "display-times"],
    ["next", "display-next"], ["maximize", "display-maximize"], ["alerts", "display-alerts"]
];

function matchingTheme(d) {
    return Object.keys(DISPLAY_THEMES).find(key => {
        const theme = DISPLAY_THEMES[key];
        return displayColorFields.every(field => theme[field[0]] === d[field[0]]);
    }) || "custom";
}

function fillDisplayFields(d) {
    displayColorFields.concat(alertColorFields).forEach(field => { byId(field[1]).value = d[field[0]]; });
    byId("display-alert-first-minutes").value = d.alertFirstMinutes;
    byId("display-alert-second-minutes").value = d.alertSecondMinutes;
    byId("display-alert-scope").value = d.alertScope;
    displayChecks.forEach(field => { byId(field[1]).checked = d[field[0]]; });
    byId("display-layout").value = d.layout;
    byId("display-clock-style").value = d.clockStyle;
    byId("display-date-format").value = d.dateFormat;
    byId("display-clock-size").value = d.clockSize;
    byId("display-timer-size").value = d.timerSize;
    byId("display-theme").value = matchingTheme(d);
    updateAppearancePreview();
}

function readDraftDisplay() {
    const raw = {
        layout: byId("display-layout").value,
        clockStyle: byId("display-clock-style").value,
        dateFormat: byId("display-date-format").value,
        clockSize: Number(byId("display-clock-size").value),
        timerSize: Number(byId("display-timer-size").value),
        alertFirstMinutes: Number(byId("display-alert-first-minutes").value),
        alertSecondMinutes: Number(byId("display-alert-second-minutes").value),
        alertScope: byId("display-alert-scope").value
    };
    displayColorFields.concat(alertColorFields).forEach(field => { raw[field[0]] = byId(field[1]).value.trim(); });
    displayChecks.forEach(field => { raw[field[0]] = byId(field[1]).checked; });
    return normalizeDisplay(raw);
}

function updateAppearancePreview() {
    const d = readDraftDisplay();
    const sample = byId("sample-display");
    const sampleFace = byId("sample-face");
    sample.style.backgroundColor = d.bg;
    sample.style.color = neutralLabel(d.bg);
    byId("sample-time").style.color = d.clockColor;
    byId("sample-countdown").style.color = d.timerColor;
    byId("sample-bar").style.backgroundColor = d.timerColor;
    renderClockDigits(byId("sample-time"), "sample", new Date(2027, 0, 5, 10, 45, 32), d);
    byId("sample-date").textContent = formatDateLine(new Date(2027, 0, 5),
        "TUESDAY", "A DAY", d.dateFormat);
    byId("sample-class").hidden = !d.className;
    byId("sample-track").hidden = !d.progress;
    byId("sample-times").hidden = !d.times;
    byId("sample-next").hidden = !d.next;
    // Small sample scales represent the selected relative font sizes.
    sampleFace.classList.toggle("sample-wide", useWideLayout(d,
        window.innerWidth, window.innerHeight));
    const sampleTime = byId("sample-time");
    const sampleCountdown = byId("sample-countdown");
    let sampleBase = 24;
    if (typeof window.getComputedStyle === "function") {
        sampleBase = parseFloat(window.getComputedStyle(sample).fontSize) || sampleBase;
    }
    const sampleClockCap = sampleTime.clientWidth ? (sampleTime.clientWidth - 4) /
        clockWidthFactor(sampleTime, byId("sample-main-digits").textContent, d) : Infinity;
    const sampleTimerCap = sampleCountdown.clientWidth ? (sampleCountdown.clientWidth - 4) /
        fontWidthFactor(sampleCountdown, "88:88", 3.35) : Infinity;
    sampleTime.style.fontSize = Math.max(12, Math.min(sampleClockCap, 1.35 * sampleBase * d.clockSize / 100)) + "px";
    sampleCountdown.style.fontSize = Math.max(12, Math.min(sampleTimerCap, 2.1 * sampleBase * d.timerSize / 100)) + "px";
    byId("display-clock-size-label").textContent = d.clockSize + "%";
    byId("display-timer-size-label").textContent = d.timerSize + "%";
    byId("alert-preview").style.backgroundColor = d.bg;
    byId("alert-preview").style.color = neutralLabel(d.bg);
    byId("alert-normal-preview").textContent = (d.alertFirstMinutes + 1) + ":00";
    byId("alert-first-preview").textContent = d.alertFirstMinutes + ":00";
    byId("alert-second-preview").textContent = d.alertSecondMinutes + ":00";
    byId("alert-normal-preview").style.color = d.timerColor;
    byId("alert-first-preview").style.color = d.alertFirstColor;
    byId("alert-second-preview").style.color = d.alertSecondColor;
    byId("display-alert-fields").hidden = !d.alerts;
    byId("contrast-warning").hidden = contrast(d.bg, d.clockColor) >= 3 &&
        contrast(d.bg, d.timerColor) >= 3 &&
        (!d.alerts || (contrast(d.bg, d.alertFirstColor) >= 3 && contrast(d.bg, d.alertSecondColor) >= 3));
}

function showSettingsTab(tab) {
    byId("settings-schedule-pane").hidden = tab !== "schedule";
    byId("settings-display-pane").hidden = tab !== "display";
    byId("settings-tab-schedule").setAttribute("aria-pressed", String(tab === "schedule"));
    byId("settings-tab-display").setAttribute("aria-pressed", String(tab === "display"));
    byId("settings-panel").scrollTop = 0;
    if (tab === "display") updateAppearancePreview();
}

byId("settings-tab-schedule").addEventListener("click", () => showSettingsTab("schedule"));
byId("settings-tab-display").addEventListener("click", () => showSettingsTab("display"));
byId("display-theme").addEventListener("change", () => {
    const colors = DISPLAY_THEMES[byId("display-theme").value];
    if (colors) displayColorFields.forEach(field => { byId(field[1]).value = colors[field[0]]; });
    settingsDirty = true;
    updateAppearancePreview();
});
displayColorFields.forEach(field => {
    const update = () => {
        byId("display-theme").value = displayColorFields.every(item =>
            isHexColor(byId(item[1]).value.trim())) ? matchingTheme(readDraftDisplay()) : "custom";
        updateAppearancePreview();
    };
    byId(field[1]).addEventListener("input", update);
    byId(field[1]).addEventListener("change", update);
});
byId("settings-display-pane").addEventListener("input", updateAppearancePreview);
byId("settings-display-pane").addEventListener("change", updateAppearancePreview);
byId("reset-display").addEventListener("click", () => {
    fillDisplayFields(defaultDisplay());
    settingsDirty = true;
    setSettingsError("");
});

function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement ||
        document.webkitCurrentFullScreenElement;
}

function fullscreenRequest() {
    const root = document.documentElement;
    return root.requestFullscreen || root.webkitRequestFullscreen || root.webkitRequestFullScreen;
}

function homeScreenMode() {
    const nav = window.navigator || {};
    return nav.standalone === true ||
        (typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone)").matches);
}

function isiPadOriPhone() {
    const nav = window.navigator || {};
    return typeof nav.standalone === "boolean" ||
        /iPad|iPhone|iPod/.test(nav.userAgent || "") ||
        (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);
}

function updateFullscreenButton() {
    const button = byId("fullscreen-toggle");
    const note = byId("fullscreen-note");
    if (homeScreenMode()) {
        button.disabled = true;
        button.textContent = "Home Screen mode active";
        note.hidden = false;
        note.textContent = "The clock is running without the browser bar. Use the iPad Home button or home gesture to leave.";
        return;
    }
    const supported = !!fullscreenRequest() && document.fullscreenEnabled !== false &&
        document.webkitFullscreenEnabled !== false;
    button.disabled = !supported;
    button.textContent = fullscreenElement() ? "Exit full screen" :
        supported ? "Enter full screen" : "Full screen unavailable here";
    if (isiPadOriPhone()) {
        note.hidden = false;
        note.textContent = "For a dedicated clock with no Safari bar: open in Safari, tap Share, choose Add to Home Screen, then launch Classroom Clock from its new icon.";
    } else {
        note.hidden = supported;
        note.textContent = supported ? "" : "Use your browser's full-screen command if available.";
    }
}

function toggleFullscreen() {
    const note = byId("fullscreen-note");
    try {
        const result = fullscreenElement()
            ? (document.exitFullscreen || document.webkitExitFullscreen ||
                document.webkitCancelFullScreen).call(document)
            : fullscreenRequest().call(document.documentElement);
        if (result && typeof result.catch === "function") result.catch(() => {
            note.textContent = "This browser could not enter or exit full screen.";
            note.hidden = false;
        });
    } catch (error) {
        note.textContent = "This browser could not enter or exit full screen.";
        note.hidden = false;
    }
}

byId("fullscreen-toggle").addEventListener("click", toggleFullscreen);
document.addEventListener("fullscreenchange", updateFullscreenButton);
document.addEventListener("webkitfullscreenchange", updateFullscreenButton);

elements.settingsOpen.addEventListener("click", openSettings);
byId("close-settings").addEventListener("click", cancelSettings);
byId("cancel-settings").addEventListener("click", cancelSettings);
byId("clear-overrides").addEventListener("click", clearDraftOverrides);
byId("reset-settings").addEventListener("click", resetDraftSettings);
elements.settingsForm.addEventListener("submit", saveSettings);
elements.settingsForm.addEventListener("input", () => { settingsDirty = true; });
elements.settingsForm.addEventListener("change", () => {
    settingsDirty = true;
    setSettingsError("");
    updateSettingsSummary();
});
elements.daySelect.addEventListener("change", changeDraftDay);
elements.scheduleSelect.addEventListener("change", changeDraftSchedule);

/* ========================================
   SIMULATION MODE BANNER
======================================== */

function updateSimulationBanner() {

    elements.previewBanner.hidden =
        !previewActive;

    if (!previewActive) {

        return;
    }

    const now = getCurrentTime();

    const simulatedDate =
        now.toLocaleDateString("en-US", {

            month: "long",
            day: "numeric",
            year: "numeric"

        }).toUpperCase();

    const simulationStatus = previewPlaying
        ? "RUNNING"
        : "PAUSED";

    elements.previewBannerText.textContent =
        `SIMULATION MODE • ${simulatedDate} • ${simulationStatus}`;

    elements.pauseResumePreview.textContent =
        previewPlaying ? "PAUSE" : "RESUME";
}

/* ========================================
   OPEN SIMULATION SETTINGS
======================================== */

function openPreviewPanel() {
    // A simulation launched from Settings does not apply unsaved drafts.
    if (!elements.settingsOverlay.hidden) {
        if (settingsDirty && !confirm("Discard unsaved settings and open simulation?")) return;
        closeSettings(false);
    }

    const now = getCurrentTime();

    elements.previewDate.value =
        formatDateInput(now);

    elements.previewTime.value =
        formatTimeInput(now);

    elements.applyPreview.textContent =
        previewActive
            ? "UPDATE SIMULATION"
            : "START SIMULATION";

    setModal(elements.previewOverlay, true);

    elements.previewDate.focus();
}

/* ========================================
   CLOSE SIMULATION SETTINGS
======================================== */

function closePreviewPanel() {

    setModal(elements.previewOverlay, false);

    if (previewActive) {

        elements.adjustPreview.focus();

    } else {

        elements.settingsOpen.focus();
    }
}

/* ========================================
   START OR UPDATE SIMULATION
======================================== */

function applyPreview() {

    const date = elements.previewDate.value;

    const time = elements.previewTime.value;

    if (!date || !time) {

        alert("Please select a date and time.");

        return;
    }

    const dateParts = date.split("-").map(Number);
    const timeParts = time.split(":").map(Number);

    const simulatedDate = new Date(
        dateParts[0],
        dateParts[1] - 1,
        dateParts[2],
        timeParts[0],
        timeParts[1],
        timeParts[2] || 0,
        0
);

    if (Number.isNaN(simulatedDate.getTime())) {

        alert("Please enter a valid date and time.");

        return;
    }

    /* CREATE SEPARATE SIMULATION SETTINGS */

    if (!previewActive) {

        previewSettings = copySettings(liveSettings);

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

/* ========================================
   PAUSE OR RESUME SIMULATION
======================================== */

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

/* ========================================
   EXIT SIMULATION MODE
======================================== */

function exitPreview() {

    previewActive = false;

    previewPlaying = false;

    previewDateTime = null;

    previewRealStart = null;

    previewSettings = null;

    previewOverride = createOverride();

    updateSimulationBanner();

    closePreviewPanel();

    updateClock();
}

/* ========================================
   SIMULATION EVENT LISTENERS
======================================== */

elements.previewToggle.addEventListener(
    "click",
    openPreviewPanel
);

elements.applyPreview.addEventListener(
    "click",
    applyPreview
);

elements.cancelPreview.addEventListener(
    "click",
    closePreviewPanel
);

elements.pauseResumePreview.addEventListener(
    "click",
    toggleSimulationPlayback
);

elements.adjustPreview.addEventListener(
    "click",
    openPreviewPanel
);

elements.exitPreview.addEventListener(
    "click",
    exitPreview
);

/* ========================================
   KEYBOARD SHORTCUTS
======================================== */

document.addEventListener("keydown", event => {
    const panel = !elements.previewOverlay.hidden ? elements.previewPanel :
        !elements.settingsOverlay.hidden ? byId("settings-panel") : null;
    if (!panel) return;
    if (event.key === "Escape" || event.keyCode === 27) {
        event.preventDefault();
        if (!elements.previewOverlay.hidden) closePreviewPanel();
        else cancelSettings();
    } else if (event.key === "Tab" || event.keyCode === 9) {
        const focusable = Array.prototype.slice.call(
            panel.querySelectorAll("button, input, select, [tabindex]")
        ).filter(item => !item.disabled && item.getClientRects().length > 0);
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
});

/* ========================================
   INITIALIZE CLASSROOM CLOCK
======================================== */

window.addEventListener("resize", () => {
    lastFitKey = "";
    updateClock();
    if (!elements.settingsOverlay.hidden && !byId("settings-display-pane").hidden) updateAppearancePreview();
});
window.addEventListener("orientationchange", () => {
    setTimeout(() => { lastFitKey = ""; updateClock(); }, 250);
});
updateSimulationBanner();

updateClock();

setInterval(updateClock, 250);

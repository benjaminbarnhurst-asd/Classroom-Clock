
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
    scheduleNames
} from "./schedule.js";

/* ========================================
   SAVED LUNCH PREFERENCES
======================================== */

const lunchPreferences = {

    A: localStorage.getItem("lunchA") || "first",
    B: localStorage.getItem("lunchB") || "first"

};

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

let previewLunchPreferences = null;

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

    autoButton:
        document.getElementById("auto-day-button"),

    aButton:
        document.getElementById("a-day-button"),

    bButton:
        document.getElementById("b-day-button"),

    abButton:
        document.getElementById("ab-day-button"),

    firstLunch:
        document.getElementById("first-lunch-button"),

    secondLunch:
        document.getElementById("second-lunch-button"),

    lunchLabel:
        document.getElementById("lunch-control-label"),

    scheduleSelect:
        document.getElementById("schedule-select"),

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
   GET ACTIVE LUNCH PREFERENCES
======================================== */

function getLunchPreferences() {

    return previewActive
        ? previewLunchPreferences
        : lunchPreferences;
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
   RESET MANUAL OVERRIDES
======================================== */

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

/* ========================================
   DETERMINE ACTIVE SCHOOL SCHEDULE
======================================== */

function getActiveSchoolDay(now) {

    const calendarDay = getSchoolDay(now);

    const override = getActiveOverride(now);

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

    const preferences = getLunchPreferences();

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
   UPDATE CONTROL BUTTONS
======================================== */

function updateControlButtons(now, schoolDay) {

    const override = getActiveOverride(now);

    /* DAY SELECTION BUTTONS */

    elements.autoButton.classList.toggle(
        "active",
        override.day === "auto" &&
        override.schedule === "auto" &&
        override.combinedLunch === null
    );

    elements.aButton.classList.toggle(
        "active",
        override.day === "A"
    );

    elements.bButton.classList.toggle(
        "active",
        override.day === "B"
    );

    elements.abButton.classList.toggle(
        "active",
        override.day === "AB"
    );

    /* BELL SCHEDULE SELECTOR */

    elements.scheduleSelect.value =
        override.schedule;

    elements.scheduleSelect.classList.toggle(
        "override",
        override.schedule !== "auto"
    );

    /* LUNCH BUTTONS */

    elements.firstLunch.classList.toggle(
        "active",
        schoolDay.lunch === "first"
    );

    elements.secondLunch.classList.toggle(
        "active",
        schoolDay.lunch === "second"
    );

    const lunchDisabled =

        schoolDay.isSchoolDay !== true ||
        schoolDay.scheduleType === "minimum";

    elements.firstLunch.disabled = lunchDisabled;

    elements.secondLunch.disabled = lunchDisabled;

    /* LUNCH CONTROL LABEL */

    if (schoolDay.scheduleType === "minimum") {

        elements.lunchLabel.textContent =
            "SINGLE LUNCH";

    } else if (schoolDay.day === "AB") {

        elements.lunchLabel.textContent =
            "A/B LUNCH — TEMPORARY";

    } else if (schoolDay.isSchoolDay !== true) {

        elements.lunchLabel.textContent =
            "LUNCH ASSIGNMENT";

    } else {

        elements.lunchLabel.textContent =
            `${schoolDay.day} DAY LUNCH`;
    }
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
            : "NO SCHOOL";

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

function updateClock() {

    const now = getCurrentTime();

    const schoolDay = getActiveSchoolDay(now);

    /* CURRENT TIME */

    elements.time.textContent =
        now.toLocaleTimeString("en-US", {

            hour: "numeric",
            minute: "2-digit",
            second: "2-digit"

        });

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
        `${weekday} • ${dayText}`;

    /* UPDATE CONTROLS AND STATUS */

    updateControlButtons(now, schoolDay);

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
        schoolDay.scheduleType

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
   MANUAL DAY SELECTION
======================================== */

function selectDay(day) {

    const now = getCurrentTime();

    const override = getActiveOverride(now);

    if (day === "auto") {

        resetOverrides();

    } else {

        override.day = day;

        if (day === "AB") {

            override.schedule = "combined";

        } else if (
            override.schedule === "combined" ||
            override.schedule === "none"
        ) {

            override.schedule = "auto";
        }

        override.combinedLunch = null;
    }

    updateClock();
}

/* ========================================
   MANUAL BELL SCHEDULE SELECTION
======================================== */

function selectSchedule(schedule) {

    const now = getCurrentTime();

    const override = getActiveOverride(now);

    override.schedule = schedule;

    if (schedule === "combined") {

        override.day = "AB";

    } else if (
        schedule !== "auto" &&
        override.day === "AB"
    ) {

        override.day = "auto";

    } else if (
        schedule === "auto" &&
        override.day === "AB"
    ) {

        override.day = "auto";
    }

    override.combinedLunch = null;

    updateClock();
}

/* ========================================
   LUNCH SELECTION
======================================== */

function selectLunch(lunch) {

    const now = getCurrentTime();

    const schoolDay = getActiveSchoolDay(now);

    if (
        schoolDay.isSchoolDay !== true ||
        schoolDay.scheduleType === "minimum"
    ) {

        return;
    }

    /* TEMPORARY COMBINED A/B LUNCH */

    if (schoolDay.day === "AB") {

        const override = getActiveOverride(now);

        override.combinedLunch = lunch;

    } else {

        const preferences = getLunchPreferences();

        preferences[schoolDay.day] = lunch;

        /* ONLY SAVE REAL CLOCK PREFERENCES */

        if (!previewActive) {

            localStorage.setItem(

                `lunch${schoolDay.day}`,

                lunch
            );
        }
    }

    updateClock();
}

/* ========================================
   SIMULATION MODE BANNER
======================================== */

function updateSimulationBanner() {

    elements.previewBanner.hidden =
        !previewActive;

    elements.previewToggle.hidden =
        previewActive;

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

    const now = getCurrentTime();

    elements.previewDate.value =
        formatDateInput(now);

    elements.previewTime.value =
        formatTimeInput(now);

    elements.applyPreview.textContent =
        previewActive
            ? "UPDATE SIMULATION"
            : "START SIMULATION";

    elements.previewPanel.hidden = false;

    elements.previewDate.focus();
}

/* ========================================
   CLOSE SIMULATION SETTINGS
======================================== */

function closePreviewPanel() {

    elements.previewPanel.hidden = true;

    if (previewActive) {

        elements.adjustPreview.focus();

    } else {

        elements.previewToggle.focus();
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

        previewLunchPreferences = {

            ...lunchPreferences

        };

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

    previewLunchPreferences = null;

    previewOverride = createOverride();

    updateSimulationBanner();

    closePreviewPanel();

    updateClock();
}

/* ========================================
   DAY SELECTION EVENT LISTENERS
======================================== */

elements.autoButton.addEventListener(

    "click",

    () => selectDay("auto")
);

elements.aButton.addEventListener(

    "click",

    () => selectDay("A")
);

elements.bButton.addEventListener(

    "click",

    () => selectDay("B")
);

elements.abButton.addEventListener(

    "click",

    () => selectDay("AB")
);

/* ========================================
   LUNCH SELECTION EVENT LISTENERS
======================================== */

elements.firstLunch.addEventListener(

    "click",

    () => selectLunch("first")
);

elements.secondLunch.addEventListener(

    "click",

    () => selectLunch("second")
);

/* ========================================
   BELL SCHEDULE EVENT LISTENER
======================================== */

elements.scheduleSelect.addEventListener(

    "change",

    event => selectSchedule(event.target.value)
);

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

    if (
        event.key === "Escape" &&
        !elements.previewPanel.hidden
    ) {

        closePreviewPanel();
    }
});

/* ========================================
   INITIALIZE CLASSROOM CLOCK
======================================== */

updateSimulationBanner();

updateClock();

setInterval(updateClock, 250);

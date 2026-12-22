
import { getSchedule } from "./schedule.js";

/* ========================================
   SAVED PREFERENCES
======================================== */

let selectedDay =
    localStorage.getItem("selectedDay") || "A";

const lunchPreferences = {
    A: localStorage.getItem("lunchA") || "first",
    B: localStorage.getItem("lunchB") || "first"
};

/* ========================================
   SIMULATION MODE VARIABLES
======================================== */

let previewActive = false;
let previewPlaying = false;
let previewDateTime = null;
let previewRealStart = null;

/* ========================================
   PAGE ELEMENTS
======================================== */

const elements = {

    time: document.getElementById("current-time"),
    date: document.getElementById("current-date"),
    className: document.getElementById("class-name"),
    countdown: document.getElementById("countdown"),
    status: document.getElementById("status-label"),
    progress: document.getElementById("progress-bar"),
    start: document.getElementById("start-time"),
    end: document.getElementById("end-time"),
    next: document.getElementById("next-event"),

    aButton: document.getElementById("a-day-button"),
    bButton: document.getElementById("b-day-button"),

    firstLunch: document.getElementById("first-lunch-button"),
    secondLunch: document.getElementById("second-lunch-button"),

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

/* ========================================
   TIME FORMATTING
======================================== */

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

    const totalSeconds = Math.max(
        0,
        Math.ceil(milliseconds / 1000)
    );

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatDateInput(date) {

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatTimeInput(date) {

    const hours = String(
        date.getHours()
    ).padStart(2, "0");

    const minutes = String(
        date.getMinutes()
    ).padStart(2, "0");

    const seconds = String(
        date.getSeconds()
    ).padStart(2, "0");

    return `${hours}:${minutes}:${seconds}`;
}

/* ========================================
   ACTUAL OR SIMULATED TIME
======================================== */

function getCurrentTime() {

    if (!previewActive) {
        return new Date();
    }

    if (previewPlaying) {

        const elapsed = Date.now() - previewRealStart;

        return new Date(
            previewDateTime.getTime() + elapsed
        );
    }

    return new Date(previewDateTime);
}

/* ========================================
   A/B DAY AND LUNCH BUTTONS
======================================== */

function updateDayButtons() {

    elements.aButton.classList.toggle(
        "active",
        selectedDay === "A"
    );

    elements.bButton.classList.toggle(
        "active",
        selectedDay === "B"
    );

    elements.firstLunch.classList.toggle(
        "active",
        lunchPreferences[selectedDay] === "first"
    );

    elements.secondLunch.classList.toggle(
        "active",
        lunchPreferences[selectedDay] === "second"
    );

    localStorage.setItem(
        "selectedDay",
        selectedDay
    );
}

/* ========================================
   SIMULATION MODE BANNER
======================================== */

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

    const simulatedDate = new Date(
        `${date}T${time}`
    );

    if (Number.isNaN(simulatedDate.getTime())) {

        alert("Please enter a valid date and time.");

        return;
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
   RETURN TO LIVE CLOCK
======================================== */

function exitPreview() {

    previewActive = false;
    previewPlaying = false;

    previewDateTime = null;
    previewRealStart = null;

    updateSimulationBanner();

    closePreviewPanel();

    updateClock();
}

/* ========================================
   MAIN CLOCK ENGINE
======================================== */

function updateClock() {

    const now = getCurrentTime();

    /* CURRENT TIME */

    elements.time.textContent =
        now.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit"
        });

    /* CURRENT DATE */

    const weekday = now.toLocaleDateString("en-US", {
        weekday: "long"
    }).toUpperCase();

    elements.date.textContent =
        `${weekday}  •  ${selectedDay} DAY`;

    /* UPDATE SIMULATION BANNER */

    if (previewActive) {
        updateSimulationBanner();
    }

    /* GET TODAY'S BELL SCHEDULE */

    const periods = getSchedule(
        selectedDay,
        lunchPreferences[selectedDay],
        now
    );

    /* FIND CURRENT PERIOD */

    const currentPeriod = periods.find(period => {

        const start = toDate(period.start, now);
        const end = toDate(period.end, now);

        return now >= start && now < end;
    });

    /* FIND NEXT PERIOD */

    const nextPeriod = periods.find(period => {

        return toDate(period.start, now) > now;
    });

    /* ====================================
       CURRENT CLASS OR LUNCH
    ==================================== */

    if (currentPeriod) {

        const start = toDate(currentPeriod.start, now);
        const end = toDate(currentPeriod.end, now);

        const remaining = end - now;
        const duration = end - start;
        const elapsed = now - start;

        const percent = Math.min(
            100,
            Math.max(0, (elapsed / duration) * 100)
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

    /* ====================================
       PASSING PERIOD OR BEFORE SCHOOL
    ==================================== */

    } else if (nextPeriod) {

        const start = toDate(nextPeriod.start, now);

        const remaining = start - now;

        const previousPeriod = periods
            .filter(period => toDate(period.end, now) <= now)
            .pop();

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

            const passingStart =
                toDate(previousPeriod.end, now);

            const duration = start - passingStart;
            const elapsed = now - passingStart;

            const percent = duration > 0
                ? Math.min(
                    100,
                    Math.max(0, elapsed / duration * 100)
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

    /* ====================================
       AFTER SCHOOL
    ==================================== */

    } else {

        elements.className.textContent =
            "SCHOOL DAY COMPLETE";

        elements.countdown.textContent =
            "00:00";

        elements.status.textContent =
            "HAVE A GREAT DAY!";

        elements.progress.style.width = "100%";

        elements.start.textContent = "";
        elements.end.textContent = "";

        elements.next.textContent =
            "End of school day";
    }
}

/* ========================================
   A/B DAY BUTTON EVENTS
======================================== */

elements.aButton.addEventListener("click", () => {

    selectedDay = "A";

    updateDayButtons();
    updateClock();
});

elements.bButton.addEventListener("click", () => {

    selectedDay = "B";

    updateDayButtons();
    updateClock();
});

/* ========================================
   LUNCH BUTTON EVENTS
======================================== */

elements.firstLunch.addEventListener("click", () => {

    lunchPreferences[selectedDay] = "first";

    localStorage.setItem(
        `lunch${selectedDay}`,
        "first"
    );

    updateDayButtons();
    updateClock();
});

elements.secondLunch.addEventListener("click", () => {

    lunchPreferences[selectedDay] = "second";

    localStorage.setItem(
        `lunch${selectedDay}`,
        "second"
    );

    updateDayButtons();
    updateClock();
});

/* ========================================
   SIMULATION BUTTON EVENTS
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
   START THE CLOCK
======================================== */

updateDayButtons();

updateSimulationBanner();

updateClock();

setInterval(updateClock, 250);

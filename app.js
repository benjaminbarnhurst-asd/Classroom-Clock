import { getSchedule } from "./schedule.js";

let selectedDay =
    localStorage.getItem("selectedDay") || "A";

const lunchPreferences = {
    A: localStorage.getItem("lunchA") || "first",
    B: localStorage.getItem("lunchB") || "first"
};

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
    secondLunch: document.getElementById("second-lunch-button")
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
    const totalSeconds = Math.max(
        0,
        Math.floor(milliseconds / 1000)
    );

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}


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


function updateClock() {
    const now = new Date();

    elements.time.textContent = now.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit"
    });

    const weekday = now.toLocaleDateString("en-US", {
        weekday: "long"
    }).toUpperCase();

    elements.date.textContent =
        `${weekday}  •  ${selectedDay} DAY`;

    const periods = getSchedule(
        selectedDay,
        lunchPreferences[selectedDay],
        now
    );

    const currentPeriod = periods.find(period => {
        const start = toDate(period.start, now);
        const end = toDate(period.end, now);

        return now >= start && now < end;
    });

    const nextPeriod = periods.find(period => {
        return toDate(period.start, now) > now;
    });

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

        elements.className.textContent = currentPeriod.name;
        elements.countdown.textContent =
            formatCountdown(remaining);

        elements.status.textContent = "TIME REMAINING";
        elements.progress.style.width = `${percent}%`;

        elements.start.textContent =
            `Started ${formatTime(start)}`;

        elements.end.textContent =
            `Ends ${formatTime(end)}`;

        elements.next.textContent = nextPeriod
            ? `${nextPeriod.name} · ${formatTime(toDate(nextPeriod.start, now))}`
            : "End of school day";

    } else if (nextPeriod) {
        const start = toDate(nextPeriod.start, now);
        const remaining = start - now;

        elements.className.textContent = "PASSING PERIOD";
        elements.countdown.textContent =
            formatCountdown(remaining);

        elements.status.textContent = "UNTIL NEXT PERIOD";
        elements.progress.style.width = "0%";

        elements.start.textContent = "Waiting for next period";
        elements.end.textContent = `Starts ${formatTime(start)}`;

        elements.next.textContent =
            `${nextPeriod.name} · ${formatTime(start)}`;

    } else {
        elements.className.textContent = "SCHOOL DAY COMPLETE";
        elements.countdown.textContent = "00:00";
        elements.status.textContent = "HAVE A GREAT DAY!";
        elements.progress.style.width = "100%";
        elements.start.textContent = "";
        elements.end.textContent = "";
        elements.next.textContent = "See you tomorrow!";
    }
}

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

updateDayButtons();
updateClock();

setInterval(updateClock, 250);


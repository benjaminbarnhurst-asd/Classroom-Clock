
/* ========================================
   SCHOOL CALENDAR
   Alpine School District
   2026–2027 School Year
======================================== */

export const schoolYear = {
    name: "2026–2027",
    start: "2026-08-19",
    end: "2027-05-28"
};

/* ========================================
   OFFICIAL A/B DAY ASSIGNMENTS
======================================== */

const monthlyCalendar = {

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

/* ========================================
   INDIVIDUAL NON-SCHOOL DAYS
======================================== */

const noSchoolDays = {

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

/* ========================================
   SCHOOL BREAKS
======================================== */

const schoolBreaks = [

    {
        start: "2026-10-15",
        end: "2026-10-16",
        name: "Fall Break"
    },

    {
        start: "2026-11-26",
        end: "2026-11-27",
        name: "Thanksgiving Break"
    },

    {
        start: "2026-12-21",
        end: "2027-01-01",
        name: "Winter Break"
    },

    {
        start: "2027-04-06",
        end: "2027-04-09",
        name: "Spring Break"
    }
];

/* ========================================
   SPECIAL SCHEDULES
======================================== */

const specialDays = {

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

/* ========================================
   FORMAT LOCAL DATE
======================================== */

export function getDateKey(date) {

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

/* ========================================
   GET SCHOOL DAY INFORMATION
======================================== */

export function getSchoolDay(date) {

    const dateKey = getDateKey(date);

    const monthKey = dateKey.slice(0, 7);

    const dayNumber = date.getDate();

    const weekday = date.getDay();

    /* INDIVIDUAL NON-SCHOOL DAYS */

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

    /* SCHOOL BREAKS */

    const schoolBreak = schoolBreaks.find(item => {

        return dateKey >= item.start &&
               dateKey <= item.end;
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

    /* OUTSIDE THE LOADED SCHOOL YEAR */

    if (
        dateKey < schoolYear.start ||
        dateKey > schoolYear.end
    ) {

        return {
            date: dateKey,
            isSchoolDay: false,
            day: null,
            scheduleType: "none",
            name: "Outside Loaded School Calendar",
            provisional: false
        };
    }

    /* WEEKENDS */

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

    /* SPECIAL SCHEDULES */

    if (specialDays[dateKey]) {

        const special = specialDays[dateKey];

        return {
            date: dateKey,
            isSchoolDay: true,
            day: special.day,
            scheduleType: special.scheduleType,
            name: special.name,
            provisional: special.provisional ?? false
        };
    }

    /* REGULAR A/B DAYS */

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

    /* UNRECOGNIZED DATES */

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

    /* DETERMINE BELL SCHEDULE */

    const scheduleType = weekday === 3
        ? "wednesday"
        : "normal";

    return {
        date: dateKey,
        isSchoolDay: true,
        day: day,
        scheduleType: scheduleType,
        name: `${day} Day`,
        provisional: false
    };
}

/* ========================================
   FIND NEXT SCHOOL DAY
======================================== */

export function getNextSchoolDay(date) {

    const nextDate = new Date(date);

    nextDate.setHours(12, 0, 0, 0);

    nextDate.setDate(nextDate.getDate() + 1);

    while (getDateKey(nextDate) <= schoolYear.end) {

        const schoolDay = getSchoolDay(nextDate);

        if (schoolDay.isSchoolDay === true) {

            return {
                ...schoolDay,
                dateObject: new Date(nextDate)
            };
        }

        nextDate.setDate(nextDate.getDate() + 1);
    }

    return null;
}


/* ========================================
   CLASS NAMES
======================================== */

export const classNames = {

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

/* ========================================
   BELL SCHEDULES
   All times use 24-hour format.
======================================== */

export const bellSchedules = {

    /* ====================================
       REGULAR SCHOOL DAY
    ==================================== */

    normal: {

        // FIRST LUNCH

        first: [

            ["P1", "08:15", "09:35"],
            ["DEN TIME", "09:40", "10:15"],
            ["P2", "10:20", "11:35"],
            ["LUNCH", "11:35", "12:05"],
            ["P3", "12:10", "13:25"],
            ["P4", "13:30", "14:45"]

        ],

        // SECOND LUNCH

        second: [

            ["P1", "08:15", "09:35"],
            ["DEN TIME", "09:40", "10:15"],
            ["P2", "10:20", "11:35"],
            ["P3", "11:40", "12:55"],
            ["LUNCH", "12:55", "13:25"],
            ["P4", "13:30", "14:45"]

        ]
    },

    /* ====================================
       WEDNESDAY EARLY-OUT
    ==================================== */

    wednesday: {

        // FIRST LUNCH

        first: [

            ["P1", "08:15", "09:30"],
            ["P2", "09:35", "10:45"],
            ["LUNCH", "10:45", "11:15"],
            ["P3", "11:20", "12:30"],
            ["P4", "12:35", "13:45"]

        ],

        // SECOND LUNCH

        second: [

            ["P1", "08:15", "09:30"],
            ["P2", "09:35", "10:45"],
            ["P3", "10:50", "12:00"],
            ["LUNCH", "12:00", "12:30"],
            ["P4", "12:35", "13:45"]

        ]
    },

    /* ====================================
       MINIMAL DAY
       All students have the same lunch.
    ==================================== */

    minimum: {

        single: [

            ["P1", "08:15", "09:00"],
            ["P2", "09:05", "09:50"],
            ["P3", "09:55", "10:40"],
            ["P4", "10:45", "11:30"],
            ["LUNCH", "11:30", "12:00"]

        ]
    },

    /* ====================================
       COMBINED A/B DAY
       Based on previous year's ACT schedule.
    ==================================== */

    combined: {

        // FIRST LUNCH

        first: [

            ["A1", "08:15", "08:50"],
            ["A2", "08:55", "09:30"],
            ["A3", "09:35", "10:10"],
            ["A4", "10:15", "10:50"],
            ["LUNCH", "10:50", "11:20"],
            ["B5", "11:25", "12:00"],
            ["B6", "12:05", "12:35"],
            ["B7", "12:40", "13:10"],
            ["B8", "13:15", "13:45"]

        ],

        // SECOND LUNCH

        second: [

            ["A1", "08:15", "08:50"],
            ["A2", "08:55", "09:30"],
            ["A3", "09:35", "10:10"],
            ["A4", "10:15", "10:50"],
            ["B5", "10:55", "11:30"],
            ["LUNCH", "11:30", "12:00"],
            ["B6", "12:05", "12:35"],
            ["B7", "12:40", "13:10"],
            ["B8", "13:15", "13:45"]

        ]
    }
};

/* ========================================
   SCHEDULE DISPLAY NAMES
======================================== */

export const scheduleNames = {

    normal: "Regular Schedule",
    wednesday: "Wednesday Schedule",
    minimum: "Minimal Day",
    combined: "Combined A/B Day",
    none: "No School",
    unknown: "Schedule Not Available"

};

/* ========================================
   PERIOD MAPPING
======================================== */

const periodMaps = {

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

/* ========================================
   GET BELL SCHEDULE
======================================== */

export function getSchedule(
    day,
    lunch,
    date,
    scheduleType = null,
    names = classNames
) {

    /* DETERMINE SCHEDULE TYPE */

    let type = scheduleType;

    if (!type) {

        if (day === "AB") {

            type = "combined";

        } else {

            type = date.getDay() === 3
                ? "wednesday"
                : "normal";

        }
    }

    /* HANDLE NON-SCHOOL DAYS */

    if (
        type === "none" ||
        type === "unknown"
    ) {

        return [];
    }

    /* VALIDATE SCHEDULE TYPE */

    if (!bellSchedules[type]) {

        return [];
    }

    /* VALIDATE DAY ASSIGNMENT */

    if (type !== "combined" &&
        day !== "A" &&
        day !== "B") {

        return [];
    }

    /* DETERMINE LUNCH ASSIGNMENT */

    let lunchType = lunch === "second"
        ? "second"
        : "first";

    if (type === "minimum") {

        lunchType = "single";

    }

    /* SELECT BELL SCHEDULE */

    const selectedSchedule =
        bellSchedules[type][lunchType];

    if (!selectedSchedule) {

        return [];
    }

    /* SELECT PERIOD MAP */

    const periodMap =
        periodMaps[day] || {};

    /* BUILD DAILY SCHEDULE */

    return selectedSchedule.map(
        ([period, start, end]) => {

            let periodNumber = null;

            /* REGULAR, WEDNESDAY AND MINIMAL DAYS */

            if (periodMap[period]) {

                periodNumber = periodMap[period];

            /* COMBINED A/B DAYS */

            } else if (
                Object.prototype.hasOwnProperty.call(
                    classNames,
                    period
                )
            ) {

                periodNumber = period;
            }

            /* BUILD CLASS DISPLAY NAME */

            let name = period;

            if (periodNumber) {

                const className =
                    names[periodNumber] || "";

                name = className
                    ? `${periodNumber} · ${className}`
                    : periodNumber;
            }

            /* RETURN PERIOD INFORMATION */

            return {

                period: periodNumber || period,
                name: name,
                start: start,
                end: end

            };
        }
    );
}

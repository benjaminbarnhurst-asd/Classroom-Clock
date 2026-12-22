
export const classNames = {
    A1: "MANUFACTURING 9",
    A2: "PREP",
    A3: "MANUFACTURING 9",
    A4: "EXPLORING TECHNOLOGY 7",

    B5: "MANUFACTURING 9",
    B6: "EXPLORING TECHNOLOGY 8",
    B7: "EXPLORING TECHNOLOGY 7",
    B8: "EXPLORING TECHNOLOGY 7"
};

export const bellSchedules = {

    normal: {
        first: [
            ["P1", "08:15", "09:35"],
            ["DEN TIME", "09:40", "10:15"],
            ["P2", "10:20", "11:35"],
            ["LUNCH", "11:35", "12:05"],
            ["P3", "12:10", "13:25"],
            ["P4", "13:30", "14:45"]
        ],

        second: [
            ["P1", "08:15", "09:35"],
            ["DEN TIME", "09:40", "10:15"],
            ["P2", "10:20", "11:35"],
            ["P3", "11:40", "12:55"],
            ["LUNCH", "12:55", "13:25"],
            ["P4", "13:30", "14:45"]
        ]
    },

    wednesday: {
        first: [
            ["P1", "08:15", "09:30"],
            ["P2", "09:35", "10:45"],
            ["LUNCH", "10:45", "11:15"],
            ["P3", "11:20", "12:30"],
            ["P4", "12:35", "13:45"]
        ],

        second: [
            ["P1", "08:15", "09:30"],
            ["P2", "09:35", "10:45"],
            ["P3", "10:50", "12:00"],
            ["LUNCH", "12:00", "12:30"],
            ["P4", "12:35", "13:45"]
        ]
    }
};

export function getSchedule(day, lunch, date) {

    const scheduleType = date.getDay() === 3
        ? "wednesday"
        : "normal";

    const selectedSchedule =
        bellSchedules[scheduleType][lunch];

    const periodMap = day === "A"
        ? {
            P1: "A1",
            P2: "A2",
            P3: "A3",
            P4: "A4"
        }
        : {
            P1: "B5",
            P2: "B6",
            P3: "B7",
            P4: "B8"
        };

    return selectedSchedule.map(
        ([period, start, end]) => {

            const periodNumber = periodMap[period];

            const name = periodNumber
                ? `${periodNumber} · ${classNames[periodNumber] || ""}`
                : period;

            return {
                name,
                start,
                end
            };
        }
    );
}

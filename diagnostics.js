
(function () {
    "use strict";

    var messages = [];
    var cache = window.applicationCache;

    var statusNames = [
        "0 - UNCACHED",
        "1 - IDLE",
        "2 - CHECKING",
        "3 - DOWNLOADING",
        "4 - UPDATEREADY",
        "5 - OBSOLETE"
    ];

    function render() {
        var output = document.getElementById("diagnostic-output");

        if (output) {
            output.textContent = messages.join("\n");
        }
    }

    function log(message) {
        var time = new Date().toLocaleTimeString();

        messages.push(time + " | " + message);

        if (messages.length > 60) {
            messages.shift();
        }

        render();
    }

    log("Diagnostics started");
    log("URL: " + window.location.href);
    log("Manifest: " +
        document.documentElement.getAttribute("manifest"));
    log("Online: " + navigator.onLine);
    log("Standalone: " + navigator.standalone);
    log("Service Worker: " + ("serviceWorker" in navigator));
    log("Application Cache: " + !!cache);

    if (cache) {
        log("Initial status: " + statusNames[cache.status]);

        var events = [
            "checking",
            "downloading",
            "progress",
            "cached",
            "noupdate",
            "updateready",
            "obsolete",
            "error"
        ];

        events.forEach(function (name) {
            cache.addEventListener(name, function (event) {
                var detail = "";

                if (name === "progress") {
                    detail = " " + event.loaded +
                        "/" + event.total;
                }

                if (name === "error") {
                    detail = " " +
                        (event.message || "No error details");
                }

                log(name + detail + " | " +
                    statusNames[cache.status]);
            });
        });
    }

    try {
        localStorage.setItem("clock-diagnostic-test", "OK");
        localStorage.removeItem("clock-diagnostic-test");
        log("Local storage: Working");
    } catch (error) {
        log("Local storage error: " + error.message);
    }

    window.addEventListener("online", function () {
        log("Network connected");
    });

    window.addEventListener("offline", function () {
        log("Network disconnected");
    });

    document.addEventListener("DOMContentLoaded", function () {
        log("Document ready");
    });

    window.addEventListener("load", function () {
        log("Page loaded");

        if (cache) {
            log("Cache status: " + statusNames[cache.status]);
        }
    });

    var previousStatus = cache ? cache.status : -1;

    window.setInterval(function () {
        if (cache && cache.status !== previousStatus) {
            previousStatus = cache.status;
            log("Status changed: " +
                statusNames[cache.status]);
        }

        render();
    }, 1000);
})();

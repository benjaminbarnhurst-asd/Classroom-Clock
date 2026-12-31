
(function () {
    "use strict";

    var offlineStatus = document.getElementById("offline-status");
    var connectionStatus = document.getElementById("connection-status");
    var updateStatus = document.getElementById("update-status");
    var updateButton = document.getElementById("check-updates");

    var modern = "serviceWorker" in navigator;
    var legacy = !modern && !!window.applicationCache;
    var busy = false;

    function setStatus(message) {
        updateStatus.textContent = message;
    }

    function setBusy(value) {
        busy = value;
        updateButton.disabled = value;
    }

    function refreshStatus() {
        connectionStatus.textContent = navigator.onLine
            ? "Network connected"
            : "Offline";

        if (modern) {
            offlineStatus.textContent =
                navigator.serviceWorker.controller
                    ? "Ready"
                    : "Preparing...";
        } else if (legacy) {
            var status = window.applicationCache.status;

            offlineStatus.textContent =
                status === 1 || status === 4
                    ? "Ready"
                    : "Status: " + status;
        } else {
            offlineStatus.textContent = "Not supported";
        }
    }

    function reloadForUpdate() {
        setStatus("Update downloaded. Restarting clock...");

        window.setTimeout(function () {
            window.location.reload();
        }, 1500);
    }

    function watchWorker(worker) {
        if (!worker) {
            return;
        }

        function checkState() {
            if (worker.state === "installed") {
                setStatus("Activating update...");
                worker.postMessage({ type: "SKIP_WAITING" });
            }

            if (worker.state === "redundant") {
                setStatus("Update failed. Try again.");
                setBusy(false);
            }
        }

        worker.addEventListener("statechange", checkState);
        checkState();
    }

    if (modern) {
        navigator.serviceWorker.addEventListener(
            "controllerchange",
            function () {
                refreshStatus();

                if (busy) {
                    reloadForUpdate();
                }
            }
        );
    }

    if (legacy) {
        var cache = window.applicationCache;

        cache.addEventListener("checking", function () {
            if (busy) {
                setStatus("Checking for updates...");
            }
        });

        cache.addEventListener("downloading", function () {
            if (busy) {
                setStatus("Downloading update...");
            }
        });

        cache.addEventListener("updateready", function () {
            refreshStatus();

            if (busy) {
                try {
                    cache.swapCache();
                    reloadForUpdate();
                } catch (error) {
                    setStatus("Could not activate update.");
                    setBusy(false);
                }
            } else {
                setStatus("An update is ready to install.");
            }
        });

        cache.addEventListener("noupdate", function () {
            if (busy) {
                setStatus("No new update found.");
                setBusy(false);
            }
        });

        cache.addEventListener("cached", function () {
            refreshStatus();
            setStatus("Offline files downloaded.");
            setBusy(false);
        });

        cache.addEventListener("error", function () {
            refreshStatus();

            if (busy) {
                setStatus("Update failed. Check your connection.");
                setBusy(false);
            }
        });
    }

    updateButton.addEventListener("click", function () {
        if (busy) {
            return;
        }

        if (!navigator.onLine) {
            setStatus("Connect to Wi-Fi or your hotspot first.");
            return;
        }

        if (!window.confirm(
            "Save any settings changes before updating. Continue?"
        )) {
            return;
        }

        setBusy(true);
        setStatus("Checking for updates...");

        if (modern) {
            navigator.serviceWorker.getRegistration()
                .then(function (registration) {
                    if (!registration) {
                        throw new Error("No service worker");
                    }

                    if (registration.waiting) {
                        watchWorker(registration.waiting);
                        return;
                    }

                    if (registration.installing) {
                        watchWorker(registration.installing);
                        return;
                    }

                    return registration.update().then(function () {
                        if (registration.waiting) {
                            watchWorker(registration.waiting);
                        } else if (registration.installing) {
                            watchWorker(registration.installing);
                        } else {
                            setStatus("No new update found.");
                            setBusy(false);
                        }
                    });
                })
                .catch(function () {
                    setStatus("Update failed. Check your connection.");
                    setBusy(false);
                });

        } else if (legacy) {
            try {
                if (cache.status === 4) {
                    cache.swapCache();
                    reloadForUpdate();
                } else {
                    cache.update();
                }
            } catch (error) {
                setStatus("Update unavailable. Try again.");
                setBusy(false);
            }

        } else {
            setStatus("Offline updates are not supported.");
            setBusy(false);
        }
    });

    window.addEventListener("online", refreshStatus);
    window.addEventListener("offline", refreshStatus);

    refreshStatus();

    window.setInterval(refreshStatus, 3000);
})();

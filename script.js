// =========================================================
// GET HTML ELEMENTS
// =========================================================

const homeScreen =
    document.getElementById("home-screen");

const breathingScreen =
    document.getElementById("breathing-screen");

const completeScreen =
    document.getElementById("complete-screen");

const settingsPanel =
    document.getElementById("settings-panel");


// =========================================================
// INPUTS
// =========================================================

const secondsInput =
    document.getElementById("seconds");

const roundsInput =
    document.getElementById("rounds");


// =========================================================
// BUTTONS
// =========================================================

const startButton =
    document.getElementById("start-button");

const restartButton =
    document.getElementById("restart-button");

const settingsButton =
    document.getElementById("settings-button");

const closeSettingsButton =
    document.getElementById("close-settings-button");

const doneSettingsButton =
    document.getElementById("done-settings-button");


// =========================================================
// BREATHING INFORMATION
// =========================================================

const currentRoundText =
    document.getElementById("current-round");

const totalRoundsText =
    document.getElementById("total-rounds");

const breathingText =
    document.getElementById("breathing-text");

const timerText =
    document.getElementById("timer");

const breathingCircle =
    document.getElementById("breathing-circle");

const completedRoundsText =
    document.getElementById("completed-rounds");


// =========================================================
// SETTINGS ELEMENTS
// =========================================================

const soundToggle =
    document.getElementById("sound-toggle");

const volumeSlider =
    document.getElementById("volume-slider");

const volumeValue =
    document.getElementById("volume-value");

const preparationTimeSelect =
    document.getElementById("preparation-time");

const themeSelect =
    document.getElementById("theme-select");

const animationToggle =
    document.getElementById("animation-toggle");

const countdownOptions =
    document.querySelectorAll(
        'input[name="countdown-start"]'
    );


// =========================================================
// SETTINGS VALUES
// =========================================================

let settings = {

    sound: true,

    volume: 50,

    preparationTime: 3,

    theme: "pink",

    countdownStart: "one",

    animation: true

};


// =========================================================
// LOAD SAVED SETTINGS
// =========================================================

function loadSettings() {

    const savedSettings =
        localStorage.getItem(
            "breatheBloomSettings"
        );


    if (savedSettings) {

        try {

            settings =
                {
                    ...settings,
                    ...JSON.parse(savedSettings)
                };

        } catch (error) {

            console.log(
                "Could not load saved settings."
            );

        }

    }


    // Apply settings to UI

    soundToggle.checked =
        settings.sound;


    volumeSlider.value =
        settings.volume;


    volumeValue.textContent =
        `${settings.volume}%`;


    preparationTimeSelect.value =
        settings.preparationTime;


    themeSelect.value =
        settings.theme;


    animationToggle.checked =
        settings.animation;


    countdownOptions.forEach(
        option => {

            option.checked =
                option.value ===
                settings.countdownStart;

        }
    );


    applyTheme(
        settings.theme
    );

}


// =========================================================
// SAVE SETTINGS
// =========================================================

function saveSettings() {

    localStorage.setItem(
        "breatheBloomSettings",
        JSON.stringify(settings)
    );

}


// =========================================================
// UPDATE SETTINGS FROM UI
// =========================================================

function updateSettings() {

    settings.sound =
        soundToggle.checked;


    settings.volume =
        Number(volumeSlider.value);


    settings.preparationTime =
        Number(
            preparationTimeSelect.value
        );


    settings.theme =
        themeSelect.value;


    settings.animation =
        animationToggle.checked;


    countdownOptions.forEach(
        option => {

            if (option.checked) {

                settings.countdownStart =
                    option.value;

            }

        }
    );


    volumeValue.textContent =
        `${settings.volume}%`;


    applyTheme(
        settings.theme
    );


    saveSettings();

}


// =========================================================
// THEME SYSTEM
// =========================================================

function applyTheme(theme) {

    document.body.classList.remove(
        "theme-ocean",
        "theme-mint"
    );


    if (theme === "ocean") {

        document.body.classList.add(
            "theme-ocean"
        );

    }


    if (theme === "mint") {

        document.body.classList.add(
            "theme-mint"
        );

    }

}


// =========================================================
// SETTINGS PANEL
// =========================================================

settingsButton.addEventListener(
    "click",
    openSettings
);


closeSettingsButton.addEventListener(
    "click",
    closeSettings
);


doneSettingsButton.addEventListener(
    "click",
    closeSettings
);


function openSettings() {

    settingsPanel.classList.remove(
        "hidden"
    );

}


function closeSettings() {

    updateSettings();

    settingsPanel.classList.add(
        "hidden"
    );

}


// =========================================================
// SETTINGS EVENT LISTENERS
// =========================================================

soundToggle.addEventListener(
    "change",
    updateSettings
);


volumeSlider.addEventListener(
    "input",
    () => {

        settings.volume =
            Number(volumeSlider.value);

        volumeValue.textContent =
            `${settings.volume}%`;

        saveSettings();

    }
);


preparationTimeSelect.addEventListener(
    "change",
    updateSettings
);


themeSelect.addEventListener(
    "change",
    updateSettings
);


animationToggle.addEventListener(
    "change",
    updateSettings
);


countdownOptions.forEach(
    option => {

        option.addEventListener(
            "change",
            updateSettings
        );

    }
);


// =========================================================
// AUDIO SYSTEM
// =========================================================

let audioContext = null;


// =========================================================
// START AUDIO
// =========================================================

function startAudio() {

    if (!settings.sound) {
        return;
    }


    if (!audioContext) {

        audioContext =
            new (
                window.AudioContext ||
                window.webkitAudioContext
            )();

    }


    if (
        audioContext.state ===
        "suspended"
    ) {

        audioContext.resume();

    }

}


// =========================================================
// CREATE SOFT TONE
// =========================================================

function softTone(
    startFrequency,
    endFrequency,
    duration,
    volume
) {

    if (!settings.sound) {
        return;
    }


    if (!audioContext) {
        return;
    }


    // Convert 0-100 volume
    // into a small audio volume.

    const userVolume =
        settings.volume / 100;


    const finalVolume =
        volume * userVolume;


    if (finalVolume <= 0) {
        return;
    }


    const oscillator =
        audioContext.createOscillator();


    const gain =
        audioContext.createGain();


    oscillator.type =
        "sine";


    oscillator.frequency.setValueAtTime(
        startFrequency,
        audioContext.currentTime
    );


    oscillator.frequency.exponentialRampToValueAtTime(
        endFrequency,
        audioContext.currentTime +
        duration
    );


    gain.gain.setValueAtTime(
        0.001,
        audioContext.currentTime
    );


    gain.gain.exponentialRampToValueAtTime(
        finalVolume,
        audioContext.currentTime +
        0.25
    );


    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime +
        duration
    );


    oscillator.connect(gain);

    gain.connect(
        audioContext.destination
    );


    oscillator.start();


    oscillator.stop(
        audioContext.currentTime +
        duration
    );

}


// =========================================================
// INHALE SOUND
// =========================================================

function playInhaleSound() {

    softTone(
        220,
        440,
        2.2,
        0.035
    );

}


// =========================================================
// HOLD SOUND
// =========================================================

function playHoldSound() {

    softTone(
        330,
        330,
        1.8,
        0.025
    );

}


// =========================================================
// EXHALE SOUND
// =========================================================

function playExhaleSound() {

    softTone(
        440,
        220,
        2.2,
        0.035
    );

}


// =========================================================
// COMPLETION SOUND
// =========================================================

function playCompleteSound() {

    if (!settings.sound) {
        return;
    }


    if (!audioContext) {
        return;
    }


    softTone(
        392,
        392,
        0.7,
        0.035
    );


    setTimeout(() => {

        softTone(
            523,
            523,
            0.7,
            0.035
        );

    }, 250);


    setTimeout(() => {

        softTone(
            659,
            659,
            1.0,
            0.035
        );

    }, 500);

}


// =========================================================
// START GAME
// =========================================================

startButton.addEventListener(
    "click",
    startGame
);


function startGame() {

    const seconds =
        Number(secondsInput.value);


    const rounds =
        Number(roundsInput.value);


    // =====================================================
    // CHECK VALUES
    // =====================================================

    if (
        !Number.isFinite(seconds) ||
        !Number.isFinite(rounds) ||
        seconds < 1 ||
        rounds < 1
    ) {

        alert(
            "Please enter values greater than 0."
        );

        return;

    }


    // =====================================================
    // START AUDIO
    // =====================================================

    startAudio();


    // =====================================================
    // HIDE HOME
    // =====================================================

    homeScreen.classList.add(
        "hidden"
    );


    // =====================================================
    // SHOW BREATHING SCREEN
    // =====================================================

    breathingScreen.classList.remove(
        "hidden"
    );


    // =====================================================
    // DISPLAY TOTAL ROUNDS
    // =====================================================

    totalRoundsText.textContent =
        rounds;


    // =====================================================
    // START ROUND 1
    // =====================================================

    startRound(
        1,
        seconds,
        rounds
    );

}


// =========================================================
// START ROUND
// =========================================================

function startRound(
    round,
    seconds,
    totalRounds
) {

    // =====================================================
    // CURRENT ROUND
    // =====================================================

    currentRoundText.textContent =
        round;


    // =====================================================
    // RESET CIRCLE
    // =====================================================

    breathingCircle.className = "";

    breathingCircle.style.transition =
        "transform 0.5s ease";


    // =====================================================
    // GET READY
    // =====================================================

    breathingText.textContent =
        "GET READY";


    timerText.textContent =
        "0";


    // =====================================================
    // PREPARATION TIME
    // =====================================================

    const preparationTime =
        settings.preparationTime;


    if (preparationTime <= 0) {

        startBreathingPhases(
            seconds,
            round,
            totalRounds
        );

        return;

    }


    // =====================================================
    // PREPARATION COUNTDOWN
    // =====================================================

    let preparationCurrent = 1;


    timerText.textContent =
        preparationCurrent;


    const preparationTimer =
        setInterval(() => {

            preparationCurrent++;


            if (
                preparationCurrent >
                preparationTime
            ) {

                clearInterval(
                    preparationTimer
                );


                startBreathingPhases(
                    seconds,
                    round,
                    totalRounds
                );

            }

            else {

                timerText.textContent =
                    preparationCurrent;

            }

        }, 1000);

}


// =========================================================
// START BREATHING PHASES
// =========================================================

function startBreathingPhases(
    seconds,
    round,
    totalRounds
) {

    inhale(
        seconds,
        () => {

            hold(
                seconds,
                () => {

                    exhale(
                        seconds,
                        () => {

                            // =================================================
                            // MORE ROUNDS?
                            // =================================================

                            if (
                                round <
                                totalRounds
                            ) {

                                setTimeout(
                                    () => {

                                        startRound(
                                            round + 1,
                                            seconds,
                                            totalRounds
                                        );

                                    },
                                    settings.preparationTime > 0
                                        ? 2000
                                        : 0
                                );

                            }

                            else {

                                showCompleteScreen(
                                    totalRounds
                                );

                            }

                        }
                    );

                }
            );

        }
    );

}


// =========================================================
// INHALE
// =========================================================

function inhale(
    seconds,
    next
) {

    breathingText.textContent =
        "INHALE";


    // =====================================================
    // PLAY SOUND
    // =====================================================

    playInhaleSound();


    // =====================================================
    // ANIMATION
    // =====================================================

    if (settings.animation) {

        breathingCircle.style.transition =
            `transform ${seconds}s ease`;

        breathingCircle.className =
            "inhale";

    }

    else {

        breathingCircle.style.transition =
            "none";

        breathingCircle.className = "";

    }


    // =====================================================
    // COUNTDOWN
    // =====================================================

    countdown(
        seconds,
        next
    );

}


// =========================================================
// HOLD
// =========================================================

function hold(
    seconds,
    next
) {

    breathingText.textContent =
        "HOLD";


    // =====================================================
    // PLAY SOUND
    // =====================================================

    playHoldSound();


    // =====================================================
    // ANIMATION
    // =====================================================

    if (settings.animation) {

        breathingCircle.style.transition =
            "transform 0.5s ease";

        breathingCircle.className =
            "hold";

    }

    else {

        breathingCircle.style.transition =
            "none";

        breathingCircle.className = "";

    }


    // =====================================================
    // COUNTDOWN
    // =====================================================

    countdown(
        seconds,
        next
    );

}


// =========================================================
// EXHALE
// =========================================================

function exhale(
    seconds,
    next
) {

    breathingText.textContent =
        "EXHALE";


    // =====================================================
    // PLAY SOUND
    // =====================================================

    playExhaleSound();


    // =====================================================
    // ANIMATION
    // =====================================================

    if (settings.animation) {

        breathingCircle.style.transition =
            `transform ${seconds}s ease`;

        breathingCircle.className =
            "exhale";

    }

    else {

        breathingCircle.style.transition =
            "none";

        breathingCircle.className = "";

    }


    // =====================================================
    // COUNTDOWN
    // =====================================================

    countdown(
        seconds,
        next
    );

}


// =========================================================
// COUNTDOWN
// =========================================================
//
// Two modes:
//
// 1. Start from 1
//
//    1 → 2 → 3 → 4
//
// 2. Start from last
//
//    4 → 3 → 2 → 1
//
// =========================================================

function countdown(
    seconds,
    next
) {

    let current;


    // =====================================================
    // START FROM 1
    // =====================================================

    if (
        settings.countdownStart ===
        "one"
    ) {

        current = 1;


        timerText.textContent =
            current;


        const timer =
            setInterval(() => {

                current++;


                if (
                    current >
                    seconds
                ) {

                    clearInterval(timer);

                    next();

                }

                else {

                    timerText.textContent =
                        current;

                }

            }, 1000);


        return;

    }


    // =====================================================
    // START FROM LAST
    // =====================================================

    current = seconds;


    timerText.textContent =
        current;


    const timer =
        setInterval(() => {

            current--;


            if (
                current <
                1
            ) {

                clearInterval(timer);

                next();

            }

            else {

                timerText.textContent =
                    current;

            }

        }, 1000);

}


// =========================================================
// COMPLETION SCREEN
// =========================================================

function showCompleteScreen(
    totalRounds
) {

    // =====================================================
    // HIDE BREATHING
    // =====================================================

    breathingScreen.classList.add(
        "hidden"
    );


    // =====================================================
    // SHOW COMPLETION
    // =====================================================

    completeScreen.classList.remove(
        "hidden"
    );


    // =====================================================
    // DISPLAY ROUNDS
    // =====================================================

    completedRoundsText.textContent =
        totalRounds;


    // =====================================================
    // PLAY CELEBRATION SOUND
    // =====================================================

    playCompleteSound();

}


// =========================================================
// RESTART GAME
// =========================================================

restartButton.addEventListener(
    "click",
    () => {

        // =================================================
        // HIDE COMPLETION
        // =================================================

        completeScreen.classList.add(
            "hidden"
        );


        // =================================================
        // SHOW HOME
        // =================================================

        homeScreen.classList.remove(
            "hidden"
        );


        // =================================================
        // RESET TEXT
        // =================================================

        breathingText.textContent =
            "GET READY";


        timerText.textContent =
            "0";


        // =================================================
        // RESET CIRCLE
        // =================================================

        breathingCircle.className = "";

        breathingCircle.style.transition =
            "transform 0.5s ease";

    }
);


// =========================================================
// CLOSE SETTINGS WITH ESCAPE KEY
// =========================================================

document.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key === "Escape" &&
            !settingsPanel.classList.contains(
                "hidden"
            )
        ) {

            closeSettings();

        }

    }
);


// =========================================================
// INITIALIZE SETTINGS
// =========================================================

loadSettings();
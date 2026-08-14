// =========================================================
// BREATHE BLOOM
// =========================================================
// Features:
// - Breathing timer
// - Sound ON/OFF
// - Volume control
// - Settings
// - Themes
// - Countdown direction
// - Animation ON/OFF
// - Pause when app goes into background
// - Resume when app returns
// =========================================================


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
// SETTINGS
// =========================================================

let settings = {

    sound: true,

    volume: 85,

    preparationTime: 3,

    theme: "pink",

    countdownStart: "one",

    animation: true

};


// =========================================================
// AUDIO VARIABLES
// =========================================================

let audioContext = null;

let masterGain = null;


// =========================================================
// LOAD SETTINGS
// =========================================================

function loadSettings() {

    const savedSettings =
        localStorage.getItem(
            "breatheBloomSettings"
        );


    if (savedSettings) {

        try {

            settings = {
                ...settings,
                ...JSON.parse(savedSettings)
            };

        }

        catch (error) {

            console.log(
                "Could not load saved settings."
            );

        }

    }


    // Safety check for volume

    if (
        typeof settings.volume !== "number" ||
        settings.volume < 0 ||
        settings.volume > 100
    ) {

        settings.volume = 85;

    }


    // =====================================================
    // UPDATE UI
    // =====================================================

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
// UPDATE SETTINGS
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


    updateMasterVolume();

    saveSettings();

}


// =========================================================
// THEME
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
// SETTINGS OPEN / CLOSE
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
// SETTINGS LISTENERS
// =========================================================

soundToggle.addEventListener(
    "change",
    () => {

        settings.sound =
            soundToggle.checked;


        updateMasterVolume();

        saveSettings();

    }
);


volumeSlider.addEventListener(
    "input",
    () => {

        settings.volume =
            Number(
                volumeSlider.value
            );


        volumeValue.textContent =
            `${settings.volume}%`;


        // IMPORTANT:
        // Change audio volume immediately.

        updateMasterVolume();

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
// CREATE AUDIO SYSTEM
// =========================================================

function createAudioSystem() {

    if (audioContext) {

        return;

    }


    audioContext =
        new (
            window.AudioContext ||
            window.webkitAudioContext
        )();


    masterGain =
        audioContext.createGain();


    masterGain.connect(
        audioContext.destination
    );


    updateMasterVolume();

}


// =========================================================
// START AUDIO
// =========================================================

function startAudio() {

    createAudioSystem();


    if (
        audioContext.state ===
        "suspended"
    ) {

        audioContext.resume();

    }


    updateMasterVolume();

}


// =========================================================
// MASTER VOLUME
// =========================================================
// New volume curve:
//
// 0%   = silent
// 10%  = very quiet
// 25%  = quiet
// 50%  = medium
// 75%  = loud
// 100% = very loud
//
// This gives the slider a much stronger effect.
// =========================================================

function updateMasterVolume() {

    if (
        !audioContext ||
        !masterGain
    ) {

        return;

    }


    if (!settings.sound) {

        masterGain.gain.setTargetAtTime(
            0,
            audioContext.currentTime,
            0.02
        );

        return;

    }


    const percentage =
        Math.max(
            0,
            Math.min(
                100,
                settings.volume
            )
        );


    // Non-linear volume curve.
    // Makes changes much more noticeable.

    const normalized =
        percentage / 100;


    const curvedVolume =
        Math.pow(
            normalized,
            0.55
        );


    // Maximum master volume.
    // Increased considerably.

    const finalVolume =
        curvedVolume * 0.42;


    masterGain.gain.setTargetAtTime(
        finalVolume,
        audioContext.currentTime,
        0.02
    );

}


// =========================================================
// CREATE SOFT TONE
// =========================================================

function softTone(
    startFrequency,
    endFrequency,
    duration
) {

    if (
        !settings.sound ||
        !audioContext ||
        !masterGain
    ) {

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
        Math.max(
            1,
            endFrequency
        ),
        audioContext.currentTime +
        duration
    );


    // Individual sound envelope

    gain.gain.setValueAtTime(
        0.001,
        audioContext.currentTime
    );


    gain.gain.exponentialRampToValueAtTime(
        1,
        audioContext.currentTime +
        0.15
    );


    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime +
        duration
    );


    oscillator.connect(gain);


    // IMPORTANT:
    // Everything goes through masterGain.

    gain.connect(
        masterGain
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
        2.2
    );

}


// =========================================================
// HOLD SOUND
// =========================================================

function playHoldSound() {

    softTone(
        330,
        330,
        1.8
    );

}


// =========================================================
// EXHALE SOUND
// =========================================================

function playExhaleSound() {

    softTone(
        440,
        220,
        2.2
    );

}


// =========================================================
// COMPLETION SOUND
// =========================================================

function playCompleteSound() {

    if (
        !settings.sound ||
        !audioContext
    ) {

        return;

    }


    softTone(
        392,
        392,
        0.7
    );


    setTimeout(
        () => {

            if (!gameState.paused) {

                softTone(
                    523,
                    523,
                    0.7
                );

            }

        },
        250
    );


    setTimeout(
        () => {

            if (!gameState.paused) {

                softTone(
                    659,
                    659,
                    1.0
                );

            }

        },
        500
    );

}


// =========================================================
// GAME STATE
// =========================================================

const gameState = {

    active: false,

    paused: false,

    phase: null,

    round: 1,

    totalRounds: 1,

    seconds: 1,

    preparationTime: 0,

    phaseDuration: 0,

    phaseElapsed: 0,

    phaseStartTime: 0,

    timerId: null

};


// =========================================================
// START GAME
// =========================================================

startButton.addEventListener(
    "click",
    startGame
);


function startGame() {

    const seconds =
        Number(
            secondsInput.value
        );


    const rounds =
        Number(
            roundsInput.value
        );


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


    startAudio();


    gameState.active =
        true;


    gameState.paused =
        false;


    gameState.round =
        1;


    gameState.totalRounds =
        rounds;


    gameState.seconds =
        seconds;


    gameState.preparationTime =
        settings.preparationTime;


    homeScreen.classList.add(
        "hidden"
    );


    completeScreen.classList.add(
        "hidden"
    );


    breathingScreen.classList.remove(
        "hidden"
    );


    totalRoundsText.textContent =
        rounds;


    startRound();

}


// =========================================================
// START ROUND
// =========================================================

function startRound() {

    if (!gameState.active) {

        return;

    }


    currentRoundText.textContent =
        gameState.round;


    breathingCircle.className = "";


    breathingCircle.style.transition =
        "transform 0.5s ease";


    breathingText.textContent =
        "GET READY";


    timerText.textContent =
        "0";


    if (
        gameState.preparationTime > 0
    ) {

        startPhase(
            "preparation",
            gameState.preparationTime
        );

    }

    else {

        startBreathingPhases();

    }

}


// =========================================================
// START BREATHING PHASES
// =========================================================

function startBreathingPhases() {

    startPhase(
        "inhale",
        gameState.seconds
    );

}


// =========================================================
// START PHASE
// =========================================================

function startPhase(
    phase,
    duration
) {

    clearGameTimer();


    gameState.phase =
        phase;


    gameState.phaseDuration =
        duration;


    gameState.phaseElapsed =
        0;


    gameState.phaseStartTime =
        performance.now();


    updatePhaseVisual();


    if (phase === "inhale") {

        playInhaleSound();

    }


    if (phase === "hold") {

        playHoldSound();

    }


    if (phase === "exhale") {

        playExhaleSound();

    }


    updatePhaseDisplay();


    gameState.timerId =
        setInterval(
            updateGameTimer,
            100
        );

}


// =========================================================
// VISUAL PHASE
// =========================================================

function updatePhaseVisual() {

    if (
        gameState.phase ===
        "preparation"
    ) {

        breathingText.textContent =
            "GET READY";

        breathingCircle.className = "";

        return;

    }


    if (
        gameState.phase ===
        "inhale"
    ) {

        breathingText.textContent =
            "INHALE";


        if (settings.animation) {

            breathingCircle.style.transition =
                `transform ${gameState.seconds}s ease`;

            breathingCircle.className =
                "inhale";

        }

        else {

            breathingCircle.style.transition =
                "none";

            breathingCircle.className =
                "";

        }

    }


    if (
        gameState.phase ===
        "hold"
    ) {

        breathingText.textContent =
            "HOLD";


        if (settings.animation) {

            breathingCircle.style.transition =
                "transform 0.5s ease";

            breathingCircle.className =
                "hold";

        }

        else {

            breathingCircle.style.transition =
                "none";

            breathingCircle.className =
                "";

        }

    }


    if (
        gameState.phase ===
        "exhale"
    ) {

        breathingText.textContent =
            "EXHALE";


        if (settings.animation) {

            breathingCircle.style.transition =
                `transform ${gameState.seconds}s ease`;

            breathingCircle.className =
                "exhale";

        }

        else {

            breathingCircle.style.transition =
                "none";

            breathingCircle.className =
                "";

        }

    }

}


// =========================================================
// UPDATE TIMER
// =========================================================

function updateGameTimer() {

    if (
        !gameState.active ||
        gameState.paused
    ) {

        return;

    }


    gameState.phaseElapsed =
        performance.now() -
        gameState.phaseStartTime;


    const durationMilliseconds =
        gameState.phaseDuration *
        1000;


    if (
        gameState.phaseElapsed >=
        durationMilliseconds
    ) {

        clearGameTimer();


        finishPhase();


        return;

    }


    updatePhaseDisplay();

}


// =========================================================
// COUNTDOWN DISPLAY
// =========================================================

function updatePhaseDisplay() {

    const duration =
        gameState.phaseDuration;


    const elapsed =
        gameState.phaseElapsed /
        1000;


    if (
        settings.countdownStart ===
        "last"
    ) {

        const remaining =
            Math.max(
                1,
                Math.ceil(
                    duration -
                    elapsed
                )
            );


        timerText.textContent =
            remaining;

    }

    else {

        const current =
            Math.min(
                duration,
                Math.floor(
                    elapsed
                ) + 1
            );


        timerText.textContent =
            current;

    }

}


// =========================================================
// FINISH PHASE
// =========================================================

function finishPhase() {

    if (!gameState.active) {

        return;

    }


    if (
        gameState.phase ===
        "preparation"
    ) {

        startPhase(
            "inhale",
            gameState.seconds
        );


        return;

    }


    if (
        gameState.phase ===
        "inhale"
    ) {

        startPhase(
            "hold",
            gameState.seconds
        );


        return;

    }


    if (
        gameState.phase ===
        "hold"
    ) {

        startPhase(
            "exhale",
            gameState.seconds
        );


        return;

    }


    if (
        gameState.phase ===
        "exhale"
    ) {

        if (
            gameState.round <
            gameState.totalRounds
        ) {

            gameState.round++;


            startBetweenRoundPause();

        }

        else {

            showCompleteScreen(
                gameState.totalRounds
            );

        }

    }

}


// =========================================================
// BETWEEN ROUND PAUSE
// =========================================================

function startBetweenRoundPause() {

    clearGameTimer();


    gameState.phase =
        "between-rounds";


    gameState.phaseDuration =
        2;


    gameState.phaseElapsed =
        0;


    gameState.phaseStartTime =
        performance.now();


    breathingText.textContent =
        "GET READY";


    timerText.textContent =
        "0";


    breathingCircle.className = "";


    gameState.timerId =
        setInterval(
            updateBetweenRoundTimer,
            100
        );

}


// =========================================================
// BETWEEN ROUND TIMER
// =========================================================

function updateBetweenRoundTimer() {

    if (
        !gameState.active ||
        gameState.paused
    ) {

        return;

    }


    const elapsed =
        performance.now() -
        gameState.phaseStartTime;


    if (
        elapsed >=
        2000
    ) {

        clearGameTimer();


        startRound();

    }

}


// =========================================================
// CLEAR TIMER
// =========================================================

function clearGameTimer() {

    if (
        gameState.timerId !== null
    ) {

        clearInterval(
            gameState.timerId
        );


        gameState.timerId =
            null;

    }

}


// =========================================================
// PAGE VISIBILITY
// =========================================================
// FIXES PHONE BACKGROUND PROBLEM
// =========================================================

document.addEventListener(
    "visibilitychange",
    () => {

        if (
            document.visibilityState ===
            "hidden"
        ) {

            pauseGame();

        }

        else {

            resumeGame();

        }

    }
);


// =========================================================
// PAUSE GAME
// =========================================================

function pauseGame() {

    if (
        !gameState.active ||
        gameState.paused
    ) {

        return;

    }


    if (
        gameState.timerId !== null &&
        gameState.phaseStartTime
    ) {

        gameState.phaseElapsed =
            performance.now() -
            gameState.phaseStartTime;

    }


    clearGameTimer();


    gameState.paused =
        true;


    breathingCircle.style.transition =
        "none";


    if (
        audioContext &&
        audioContext.state ===
        "running"
    ) {

        audioContext.suspend();

    }

}


// =========================================================
// RESUME GAME
// =========================================================

function resumeGame() {

    if (
        !gameState.active ||
        !gameState.paused
    ) {

        return;

    }


    gameState.paused =
        false;


    if (
        audioContext &&
        audioContext.state ===
        "suspended"
    ) {

        audioContext.resume();

    }


    updateMasterVolume();


    if (
        gameState.phase ===
        "between-rounds"
    ) {

        if (
            gameState.phaseElapsed >=
            2000
        ) {

            startRound();

            return;

        }


        gameState.phaseStartTime =
            performance.now() -
            gameState.phaseElapsed;


        gameState.timerId =
            setInterval(
                updateBetweenRoundTimer,
                100
            );


        return;

    }


    const durationMilliseconds =
        gameState.phaseDuration *
        1000;


    if (
        gameState.phaseElapsed >=
        durationMilliseconds
    ) {

        finishPhase();

        return;

    }


    gameState.phaseStartTime =
        performance.now() -
        gameState.phaseElapsed;


    updatePhaseVisual();


    updatePhaseDisplay();


    gameState.timerId =
        setInterval(
            updateGameTimer,
            100
        );

}


// =========================================================
// COMPLETION
// =========================================================

function showCompleteScreen(
    totalRounds
) {

    gameState.active =
        false;


    gameState.paused =
        false;


    clearGameTimer();


    breathingScreen.classList.add(
        "hidden"
    );


    completeScreen.classList.remove(
        "hidden"
    );


    completedRoundsText.textContent =
        totalRounds;


    playCompleteSound();

}


// =========================================================
// RESTART
// =========================================================

restartButton.addEventListener(
    "click",
    () => {

        clearGameTimer();


        gameState.active =
            false;


        gameState.paused =
            false;


        completeScreen.classList.add(
            "hidden"
        );


        homeScreen.classList.remove(
            "hidden"
        );


        breathingText.textContent =
            "GET READY";


        timerText.textContent =
            "0";


        breathingCircle.className = "";


        breathingCircle.style.transition =
            "transform 0.5s ease";

    }
);


// =========================================================
// INITIALIZE
// =========================================================

loadSettings();


// =========================================================
// DEFAULT INPUT VALUES
// =========================================================

if (
    Number(secondsInput.value) < 1
) {

    secondsInput.value =
        0;

}


if (
    Number(roundsInput.value) < 1
) {

    roundsInput.value =
        0;

}
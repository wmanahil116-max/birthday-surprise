const scenes = Array.from(document.querySelectorAll(".scene"));
const progressDots = Array.from(document.querySelectorAll(".progress-dots i"));
const sceneCount = document.getElementById("scene-count");
const confettiLayer = document.getElementById("confetti-layer");
const toast = document.getElementById("toast");

let currentSceneIndex = 0;
let toastTimer;
let typingTimer;
let letterStarted = false;
let poppedCount = 0;
let audioContext;
let musicStarted = false;
let musicTimer;
let musicOn = false;

const sceneNames = [
    "A little surprise",
    "Pop the balloons",
    "Make a wish",
    "A bouquet for you",
    "Sweet moments",
    "From my heart",
    "Lots of love"
];

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function burstConfetti(amount = 50, hearts = false) {
    for (let i = 0; i < amount; i += 1) {
        const piece = document.createElement("span");
        piece.className = hearts ? "heart-float" : "confetti-piece";

        if (hearts) {
            piece.textContent = i % 3 === 0 ? "♡" : "♥";
            piece.style.setProperty("--heart-size", `${10 + Math.random() * 11}px`);
        } else {
            const colors = ["#91b9d7", "#c6ddef", "#e7bac4", "#f4d5a8", "#fff"];
            piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        }

        piece.style.left = `${Math.random() * 100}%`;
        piece.style.setProperty("--drift", `${-100 + Math.random() * 200}px`);
        piece.style.setProperty("--fall-time", `${3.5 + Math.random() * 3}s`);
        piece.style.animationDelay = `${Math.random() * .8}s`;

        confettiLayer.appendChild(piece);
        setTimeout(() => piece.remove(), 7000);
    }
}

function goToScene(sceneId) {
    const target = document.getElementById(sceneId);
    if (!target) return;

    const current = scenes[currentSceneIndex];
    current.classList.remove("is-active");
    current.classList.add("is-leaving");

    setTimeout(() => {
        current.hidden = true;
        current.classList.remove("is-leaving");
        target.hidden = false;
        currentSceneIndex = scenes.indexOf(target);
        target.classList.add("is-active");

        progressDots.forEach((dot, index) => {
            dot.classList.toggle("is-current", index === currentSceneIndex);
        });
        sceneCount.textContent = sceneNames[currentSceneIndex];

        window.scrollTo({ top: 0, behavior: "smooth" });

        if (sceneId === "memories") {
            document.querySelectorAll(".memory-frame").forEach((frame, index) => {
                frame.style.animation = "none";
                void frame.offsetWidth;
                frame.style.animation = `photoIn .65s ${index * .08}s ease forwards`;
            });
        }

        if (sceneId === "letter") startLetterTyping();
        if (sceneId === "final") {
            burstConfetti(70);
            burstConfetti(18, true);
        }
    }, 300);
}

document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => goToScene(button.dataset.go));
});

// Welcome page
const noButton = document.getElementById("no-button");
const welcomeNote = document.getElementById("welcome-note");
let noCount = 0;
noButton.addEventListener("click", () => {
    noCount += 1;
    const messages = [
        "Are you sure? There's something lovely waiting...",
        "Hmm... I think you mean yes!",
        "Okay, the surprise is coming anyway ♡"
    ];
    welcomeNote.textContent = messages[Math.min(noCount - 1, messages.length - 1)];

    if (noCount >= 2) {
        noButton.style.position = "relative";
        noButton.style.transform = `translate(${noCount % 2 ? "10" : "-10"}px, -2px)`;
    }
});

document.querySelector('[data-go="balloons"]').addEventListener("click", () => {
    burstConfetti(35);
});

// Balloon scene
document.querySelectorAll(".balloon").forEach((balloon) => {
    balloon.addEventListener("click", () => {
        if (balloon.classList.contains("is-popped")) return;
        balloon.classList.add("is-popped");
        poppedCount += 1;
        burstConfetti(12);

        const status = document.getElementById("balloon-status");
        const remaining = 4 - poppedCount;
        if (remaining > 0) {
            status.textContent = `${remaining} balloon${remaining === 1 ? " left" : "s left"} — keep going!`;
        } else {
            status.textContent = "Every balloon popped — magic unlocked! ✦";
            document.getElementById("balloon-continue").hidden = false;
            burstConfetti(55);
            burstConfetti(12, true);
        }
    });
});

// Candle scene
const blowButton = document.getElementById("blow-button");
const wishCake = document.querySelector(".wish-cake");
const wishMessage = document.getElementById("wish-message");
let candleBlown = false;
blowButton.addEventListener("click", () => {
    if (candleBlown) return;
    candleBlown = true;
    wishCake.classList.add("is-blown");
    blowButton.hidden = true;
    wishMessage.textContent = "Wish made! May every beautiful thing find you. ❤️";
    document.getElementById("candle-continue").hidden = false;
    burstConfetti(28);
    burstConfetti(8, true);
});

// Letter typing
const letterText =
    "You are not just my love, but also my best friend and my safe place. With you, I have the comfort of friendship and the warmth of love. " +
    "Every little moment with you means so much to me. " +
    "I pray Allah fills your life with endless happiness, success, and peace. May your smile never fade and may all your dreams come true. " +
    "I’m so lucky to have you in my life. You will always be my favourite person, in every way ❤️✨";

function startLetterTyping() {
    if (letterStarted) return;
    letterStarted = true;
    const letterCopy = document.getElementById("letter-copy");
    const signoff = document.getElementById("letter-signoff");
    letterCopy.textContent = "";
    signoff.hidden = true;
    let index = 0;

    typingTimer = setInterval(() => {
        letterCopy.textContent += letterText[index];
        index += 1;
        if (index >= letterText.length) {
            clearInterval(typingTimer);
            signoff.hidden = false;
        }
    }, 24);
}

// Heart letter interaction
const heartButton = document.getElementById("heart-button");
const heartResponse = document.getElementById("heart-response");
heartButton.addEventListener("click", () => {
    const loved = heartButton.classList.toggle("is-loved");
    heartButton.setAttribute("aria-pressed", String(loved));
    heartButton.textContent = loved ? "♥" : "♡";
    heartResponse.textContent = loved
        ? "Love received — and sent right back to you. ♥"
        : "Tap the heart to send a little love back.";
    if (loved) {
        burstConfetti(10, true);
        burstConfetti(12);
    }
});

// Personal photo gallery
const photoPicker = document.getElementById("photo-picker");
const photoHint = document.getElementById("photo-hint");
photoPicker.addEventListener("change", (event) => {
    const file = Array.from(event.target.files).find((item) => item.type.startsWith("image/"));
    if (!file) {
        photoHint.textContent = "Please choose image files for these frames.";
        return;
    }

    const frame = document.querySelector(".memory-frame");
    frame.querySelector("img")?.remove();
    const placeholder = frame.querySelector(".memory-placeholder");
    if (placeholder) placeholder.hidden = true;

    const img = document.createElement("img");
    img.alt = "Your favourite birthday memory";
    img.src = URL.createObjectURL(file);
    img.addEventListener("load", () => URL.revokeObjectURL(img.src), { once: true });
    frame.appendChild(img);
    photoHint.textContent = "Your favourite memory has been added — beautifully saved for this moment.";
});

// Replay
document.getElementById("replay-button").addEventListener("click", () => {
    const finalScene = document.getElementById("final");
    finalScene.classList.remove("is-active");
    finalScene.classList.add("is-leaving");
    setTimeout(() => {
        finalScene.hidden = true;
        finalScene.classList.remove("is-leaving");
        const welcome = document.getElementById("welcome");
        welcome.hidden = false;
        welcome.classList.add("is-active");
        currentSceneIndex = 0;
        progressDots.forEach((dot, index) => dot.classList.toggle("is-current", index === 0));
        sceneCount.textContent = sceneNames[0];

        poppedCount = 0;
        document.querySelectorAll(".balloon").forEach((balloon) => {
            balloon.classList.remove("is-popped");
        });
        document.getElementById("balloon-status").textContent = "4 balloons left — you can do it!";
        document.getElementById("balloon-continue").hidden = true;

        candleBlown = false;
        wishCake.classList.remove("is-blown");
        blowButton.hidden = false;
        wishMessage.textContent = "Your wish is safe with me. ✨";
        document.getElementById("candle-continue").hidden = true;

        letterStarted = false;
        document.getElementById("letter-copy").textContent = "";
        document.getElementById("letter-signoff").hidden = true;
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, 300);
});

// Small original Web Audio birthday melody
const musicToggle = document.getElementById("music-toggle");
const musicLabel = document.getElementById("music-label");

function ensureAudio() {
    if (!audioContext) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return null;
        audioContext = new AudioContext();
    }
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
}

function playMusicNote(frequency, duration, delay) {
    if (!audioContext || !musicOn) return;
    const start = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.035, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
}

function playMelody() {
    if (!musicOn || !audioContext) return;
    const notes = [
        261.63, 261.63, 293.66, 261.63, 349.23, 329.63,
        261.63, 261.63, 293.66, 261.63, 392.00, 349.23,
        261.63, 261.63, 523.25, 440.00, 349.23, 329.63, 293.66,
        466.16, 466.16, 440.00, 349.23, 392.00, 349.23
    ];
    notes.forEach((frequency, index) => playMusicNote(frequency, 0.38, index * 0.44));
}

function startMusic() {
    const context = ensureAudio();
    if (!context) {
        showToast("Music isn't supported in this browser.");
        return;
    }
    musicOn = true;
    musicToggle.setAttribute("aria-pressed", "true");
    musicToggle.setAttribute("aria-label", "Turn birthday music off");
    musicLabel.textContent = "Music on";

    playMelody();
    if (!musicStarted) {
        musicStarted = true;
        musicTimer = setInterval(playMelody, 11500);
    }
}

function stopMusic() {
    musicOn = false;
    musicToggle.setAttribute("aria-pressed", "false");
    musicToggle.setAttribute("aria-label", "Turn birthday music on");
    musicLabel.textContent = "Music off";
}

musicToggle.addEventListener("click", () => {
    if (musicOn) stopMusic();
    else startMusic();
});

// Add a soft confetti moment on every intentional scene transition.
document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => {
        if (button.dataset.go === "roses" || button.dataset.go === "memories") {
            burstConfetti(20);
        }
    });
});

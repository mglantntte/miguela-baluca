// =====================================
// CUSTOM ICON SOUNDS
// =====================================

let soundEnabled = true;
let audioContext;

function getAudioContext() {
    if (!audioContext) {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return null;

        audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    return audioContext;
}

// Short tone with a smooth fade
function playTone(frequency, endFrequency, duration, volume = 0.035) {
    if (!soundEnabled) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(1, endFrequency),
        ctx.currentTime + duration
    );

    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
}

// Different sound for each icon
function playIconSound(type) {
    if (!soundEnabled) return;

    switch (type) {
        case "sun":
            playTone(700, 1100, 0.16, 0.025);
            setTimeout(() => playTone(1050, 1400, 0.13, 0.018), 90);
            break;

        case "github":
            playTone(300, 180, 0.10, 0.045);
            break;

        case "linkedin":
            playTone(520, 780, 0.09, 0.035);
            break;

        case "email":
            playTone(850, 500, 0.13, 0.035);
            break;

        case "toggle":
            playTone(600, 450, 0.07, 0.025);
            break;
    }
}


// =====================================
// ICON ANIMATIONS
// =====================================

function animateIcon(element, className) {
    element.classList.remove("is-animated");

    // Restart animation
    void element.offsetWidth;

    element.classList.add("is-animated");

    setTimeout(() => {
        element.classList.remove("is-animated");
    }, 700);
}


// =====================================
// MANILA CLOCK
// =====================================

const manilaTime = document.getElementById("manila-time");
if (manilaTime) {
    function updateManilaTime() {
        const now = new Date();

        const time = new Intl.DateTimeFormat("en-PH", {
            timeZone: "Asia/Manila",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        }).format(now);

        manilaTime.textContent = time + " · Manila, PH";
    }

    updateManilaTime();
    setInterval(updateManilaTime, 1000);
}


// =====================================
// THEME BUTTON
// =====================================

const projectsEmbed = document.querySelector(".projects-embed");
const heightEmbeds = Array.from(
    document.querySelectorAll(".projects-embed, .last-embed, .tools-embed")
);

function syncEmbeddedProjectsTheme() {
    if (!projectsEmbed || !projectsEmbed.contentWindow) return;

    projectsEmbed.contentWindow.postMessage({
        type: "projects-embed-theme",
        theme: document.body.classList.contains("dark") ? "dark" : "light"
    }, "*");
}

if (projectsEmbed) {
    projectsEmbed.addEventListener("load", syncEmbeddedProjectsTheme);
}

if (heightEmbeds.length) {
    window.addEventListener("message", (event) => {
        const data = event.data;
        const embed = heightEmbeds.find(
            (candidate) => candidate.contentWindow === event.source
        );
        if (
            !embed ||
            !data ||
            data.type !== "projects-embed-height" ||
            typeof data.height !== "number" ||
            !Number.isFinite(data.height) ||
            data.height < 1 ||
            data.height > 20000
        ) {
            return;
        }

        embed.style.height = `${Math.ceil(data.height)}px`;
    });
}

const themeButton = document.getElementById("theme-toggle");

if (themeButton) {
    const themeStorageKey = "miguela-theme";

    if (localStorage.getItem(themeStorageKey) === "dark") {
        document.body.classList.add("dark");
    }

    const updateThemeButton = () => {
        const isDark = document.body.classList.contains("dark");
        themeButton.classList.toggle("is-dark", isDark);
        themeButton.setAttribute(
            "aria-label",
            isDark ? "Switch to light theme" : "Switch to dark theme"
        );
    };

    updateThemeButton();
    syncEmbeddedProjectsTheme();
    window.addEventListener("portfolio-theme-change", updateThemeButton);

    themeButton.addEventListener("click", () => {
        window.setPortfolioTheme(
            document.body.classList.contains("dark") ? "light" : "dark"
        );
        updateThemeButton();
        syncEmbeddedProjectsTheme();

        animateIcon(themeButton, "is-animated");
        playIconSound("sun");
    });
}


// =====================================
// SOUND BUTTON
// =====================================

const soundButton = document.getElementById("sound-toggle");

if (soundButton) {
    soundButton.addEventListener("click", () => {
        soundEnabled = !soundEnabled;

        soundButton.classList.toggle("is-muted", !soundEnabled);
        soundButton.style.opacity = "1";
        soundButton.setAttribute(
            "aria-label",
            soundEnabled ? "Turn sound off" : "Turn sound on"
        );

        animateIcon(soundButton, "is-animated");

        // Play a sound only when enabling audio
        if (soundEnabled) {
            playIconSound("toggle");
        }
    });
}


// =====================================
// SOCIAL ICONS
// =====================================


// =====================================
// SOCIAL ICONS - MOUSE + TOUCH
// =====================================

const socialIcons = document.querySelectorAll(".socials a");

socialIcons.forEach(icon => {

    icon.addEventListener("pointerdown", () => {

        if (icon.getAttribute("aria-label") === "GitHub") {
            animateIcon(icon, "is-animated");
            playIconSound("github");
        }

        else if (icon.getAttribute("aria-label") === "LinkedIn") {
            animateIcon(icon, "is-animated");
            playIconSound("linkedin");
        }

        else if (icon.getAttribute("aria-label") === "Email") {
            animateIcon(icon, "is-animated");
            playIconSound("email");
        }

    });

});


// =====================================
// ROBOT EYES FOLLOW THE POINTER
// =====================================

const robot = document.querySelector(".robot-icon");
const robotEyes = robot ? robot.querySelectorAll(".robot-eye") : [];

if (robot && robotEyes.length) {
    const maxX = 3.5;
    const maxY = 3;

    function moveRobotEyes(clientX, clientY) {
        const rect = robot.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // Normalize cursor direction relative to the robot's center.
        const directionX = Math.max(-1, Math.min(1, (clientX - centerX) / (rect.width / 2)));
        const directionY = Math.max(-1, Math.min(1, (clientY - centerY) / (rect.height / 2)));

        robotEyes.forEach((eye) => {
            eye.style.setProperty("--eye-x", `${directionX * maxX}px`);
            eye.style.setProperty("--eye-y", `${directionY * maxY}px`);
        });
    }

    document.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        moveRobotEyes(event.clientX, event.clientY);
    });

    // Keyboard focus gives the eyes a subtle forward-facing position.
    robot.addEventListener("focus", () => {
        robotEyes.forEach((eye) => {
            eye.style.setProperty("--eye-x", "0px");
            eye.style.setProperty("--eye-y", "0px");
        });
    });
}


// =====================================
// NAVIGATION ROBOT FACE
// =====================================

const navLinks = document.querySelectorAll(".navigation a[href^='#']");
const faceByHash = {
    "#projects": "bytesize:portfolio",
    "#about": "bi:person"
};

function updateRobotFace() {
    if (!robot) return;

    const face = faceByHash[window.location.hash] ||
        (document.body.dataset.page === "about" ? "bi:person" : "");

    if (face) {
        robot.dataset.face = face;
    } else {
        delete robot.dataset.face;
    }

    navLinks.forEach((link) => {
        link.classList.toggle("active", link.hash === (window.location.hash || "#home"));
    });
}

window.addEventListener("hashchange", updateRobotFace);

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        navLinks.forEach((item) => item.classList.remove("active"));
        link.classList.add("active");
        playIconSound("toggle");
    });
});

const aboutNavigationLink = document.querySelector('.navigation a[href="about.html"]');
if (aboutNavigationLink) {
    aboutNavigationLink.addEventListener("click", () => playIconSound("toggle"));
}

updateRobotFace();

const navigationWrapper = document.querySelector(".navigation-wrapper");
if (navigationWrapper) {
    const updateNavigationPosition = () => {
        navigationWrapper.classList.toggle(
            "is-scrolled",
            document.body.dataset.page === "about" || window.scrollY > 24
        );
    };

    window.addEventListener("scroll", updateNavigationPosition, { passive: true });
    updateNavigationPosition();
}

(() => {
    const openTile = document.getElementById("open-certs");
    const modal = document.getElementById("cert-modal");
    const viewer = document.getElementById("cert-viewer");
    if (!openTile || !modal || !viewer) return;

    const rows = Array.from(modal.querySelectorAll(".cert-row"));
    const img = document.getElementById("cert-viewer-img");
    const fallback = document.getElementById("cert-viewer-fallback");
    const titleEl = document.getElementById("cert-viewer-title");
    const metaEl = document.getElementById("cert-viewer-meta");
    const countEl = document.getElementById("cert-count");
    const nav = document.getElementById("cert-nav");
    let current = 0;

    function showFallback() {
        img.hidden = true;
        fallback.hidden = false;
    }

    function showCertificate(index) {
        current = (index + rows.length) % rows.length;
        const row = rows[current];
        const title = row.querySelector(".cert-name").textContent;
        const meta = row.querySelector(".cert-meta").textContent;
        const src = row.dataset.src;

        titleEl.textContent = title;
        metaEl.textContent = meta;
        countEl.textContent = `${current + 1} of ${rows.length}`;
        nav.hidden = rows.length < 2;
        img.alt = `${title}, ${meta}`;
        img.hidden = false;
        fallback.hidden = true;

        if (src) {
            img.src = src;
        } else {
            showFallback();
        }
    }

    function openModal() {
        if (!modal.open) modal.showModal();
        document.documentElement.style.overflow = "hidden";
    }

    img.addEventListener("error", showFallback);

    openTile.addEventListener("click", (event) => {
        event.preventDefault();
        openModal();
    });
    openTile.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openModal();
        }
    });

    modal.addEventListener("close", () => {
        document.documentElement.style.overflow = "";
    });
    modal.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            modal.close();
        }
    });

    rows.forEach((row, index) => {
        row.querySelector("[data-cert-view]").addEventListener("click", () => {
            showCertificate(index);
            viewer.showModal();
        });
    });

    document.getElementById("cert-prev").addEventListener("click", () => {
        showCertificate(current - 1);
    });
    document.getElementById("cert-next").addEventListener("click", () => {
        showCertificate(current + 1);
    });

    viewer.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            viewer.close();
            return;
        }
        if (event.key === "ArrowLeft") showCertificate(current - 1);
        if (event.key === "ArrowRight") showCertificate(current + 1);
    });

    document.querySelectorAll("[data-cert-close]").forEach((button) => {
        button.addEventListener("click", () => button.closest("dialog").close());
    });

    [modal, viewer].forEach((dialog) => {
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) dialog.close();
        });
    });
})();



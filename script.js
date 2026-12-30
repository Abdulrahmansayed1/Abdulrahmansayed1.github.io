/* =========================================================
   SCROLL REVEAL ANIMATION
========================================================= */

const revealElements = document.querySelectorAll(
    '.section-heading, .about-text, .about-card, .skill-card, .project-card, .contact-info, .contact-form'
);


const observer = new IntersectionObserver(
    (entries) => {

        entries.forEach((entry) => {

            if (entry.isIntersecting) {

                entry.target.classList.add('active');

                observer.unobserve(entry.target);

            }

        });

    },
    {
        threshold: 0.15
    }
);


revealElements.forEach((element) => {

    element.classList.add('reveal');

    observer.observe(element);

});
/* =========================================================
   MOBILE NAVBAR
========================================================= */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelector(".nav-links");


menuToggle.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("active");

    menuToggle.classList.toggle("active");

    menuToggle.setAttribute(
        "aria-expanded",
        isOpen
    );

});


/* Close menu when clicking a link */

document.querySelectorAll(".nav-links a").forEach((link) => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("active");

        menuToggle.classList.remove("active");

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

    });

});

/* =========================================================
   PROJECT DEMO VIDEO MODAL
========================================================= */
const demoModal = document.getElementById("projectDemoModal");
const demoPlayer = document.getElementById("projectDemoPlayer");

function openProjectDemo(event) {
    event.preventDefault();
    if (!demoModal || !demoPlayer) return;

    const trigger = event.currentTarget;
    const videoPath = trigger.dataset.demoVideo;
    const videoTitle = trigger.dataset.demoTitle;

    demoPlayer.src = videoPath;

    const titleElement = document.getElementById("demoVideoTitle");
    if (titleElement) {
        titleElement.textContent = videoTitle || "Project Live Demo";
    }

    demoModal.classList.add("active");
    demoModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("video-modal-open");

    demoPlayer.currentTime = 0;
    const playRequest = demoPlayer.play();

    if (playRequest && typeof playRequest.catch === "function") {
        playRequest.catch(() => {});
    }
}

function closeProjectDemo() {
    if (!demoModal || !demoPlayer) return;
    demoPlayer.pause();
    demoPlayer.currentTime = 0;
    demoModal.classList.remove("active");
    demoModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("video-modal-open");
}

document.querySelectorAll("[data-demo-video]").forEach((trigger) => {
    trigger.addEventListener("click", openProjectDemo);
});

document.querySelectorAll("[data-close-demo]").forEach((control) => {
    control.addEventListener("click", closeProjectDemo);
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && demoModal?.classList.contains("active")) {
        closeProjectDemo();
    }
});



/* =========================================================
   IN-CARD DEMO PREVIEW (plays on hover)
========================================================= */
document.querySelectorAll(".project-card").forEach((card) => {

    const preview = card.querySelector(".card-video");

    if (!preview) return;

    const startPreview = () => {

        const playRequest = preview.play();

        if (playRequest && typeof playRequest.catch === "function") {
            playRequest.catch(() => {});
        }

    };

    const stopPreview = () => {

        preview.pause();

        preview.currentTime = 0;

    };

    card.addEventListener("mouseenter", startPreview);
    card.addEventListener("mouseleave", stopPreview);

});


/* =========================================================
   CERTIFICATE VIEWER MODAL
========================================================= */
const certModal = document.getElementById("certificateModal");
const certImage = document.getElementById("certificateImage");
const certTitle = document.getElementById("certificateTitle");
const certOpenLink = document.getElementById("certificateOpen");

function openCertificate(event) {
    event.preventDefault();
    if (!certModal || !certImage) return;

    const trigger = event.currentTarget;
    const imagePath = trigger.dataset.certImage;
    const title = trigger.dataset.certTitle;

    if (!imagePath) return;

    certImage.src = imagePath;
    certImage.alt = title || "Certificate";

    if (certTitle) {
        certTitle.textContent = title || "Certificate";
    }

    if (certOpenLink) {
        certOpenLink.href = imagePath;
    }

    certModal.classList.add("active");
    certModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("cert-modal-open");
}

function closeCertificate() {
    if (!certModal) return;

    certModal.classList.remove("active");
    certModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("cert-modal-open");

    if (certImage) {
        certImage.removeAttribute("src");
    }
}

document.querySelectorAll("[data-cert-image]").forEach((trigger) => {
    trigger.addEventListener("click", openCertificate);
});

document.querySelectorAll("[data-close-cert]").forEach((control) => {
    control.addEventListener("click", closeCertificate);
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && certModal?.classList.contains("active")) {
        closeCertificate();
    }
});


/* =========================================================
   THEME TOGGLE (dark / light)
========================================================= */
(function () {

    const root = document.documentElement;
    const toggle = document.getElementById("themeToggle");

    if (!toggle) return;

    const icon = toggle.querySelector("use");

    const applyTheme = (theme) => {

        root.setAttribute("data-theme", theme);

        toggle.setAttribute(
            "aria-pressed",
            theme === "light" ? "true" : "false"
        );

        toggle.setAttribute(
            "aria-label",
            theme === "light" ? "Switch to dark mode" : "Switch to light mode"
        );

        if (icon) {
            icon.setAttribute(
                "href",
                theme === "light" ? "#i-moon" : "#i-sun"
            );
        }
    };

    applyTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark");

    toggle.addEventListener("click", () => {

        const next = root.getAttribute("data-theme") === "light"
            ? "dark"
            : "light";

        applyTheme(next);

        try {
            localStorage.setItem("theme", next);
        } catch (error) {
            /* storage unavailable, theme still applies for this page */
        }
    });

})();

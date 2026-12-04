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

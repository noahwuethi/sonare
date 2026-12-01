const revealElements = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver(
    (entries) => {

        entries.forEach((entry) => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                observer.unobserve(entry.target);

            }

        });

    },
    {
        threshold: 0.15
    }
);

revealElements.forEach((element) => {

    observer.observe(element);

});

const brandMark = document.querySelector("#brandMark img");

function moveBrandMark() {

    if (!brandMark) return;

    const rect = brandMark.getBoundingClientRect();
    const windowHeight = window.innerHeight;

    const centerDifference =
        windowHeight / 2 -
        (rect.top + rect.height / 2);

    const movement = centerDifference * 0.28;

    brandMark.style.transform =
        `translateY(${movement}px)`;
}

window.addEventListener("scroll", moveBrandMark);

moveBrandMark();

/* =========================================
   EPISODE PLAYER
========================================= */

const videoPlayer = document.querySelector("#videoPlayer");
const closePlayer = document.querySelector("#closePlayer");
const episodeVideo = document.querySelector("#episodeVideo");


function openSessionPlayer(source) {

    if (!source) return;

    const url = new URL(source);
    url.searchParams.set("autoplay", "1");
    url.searchParams.set("playsinline", "1");

    episodeVideo.src = url.href;

    videoPlayer.classList.add("active");

    document.body.classList.add("player-open");

}


function hidePlayer() {

    episodeVideo.src = "about:blank";

    videoPlayer.classList.remove("active");

    document.body.classList.remove("player-open");

}


closePlayer.addEventListener("click", hidePlayer);


document.addEventListener("keydown", (event) => {

    if (
        event.key === "Escape" &&
        videoPlayer.classList.contains("active")
    ) {
        hidePlayer();
    }

});

/* =========================================
   ARTIST PROFILE
========================================= */

const artistCards =
    document.querySelectorAll("[data-profile]");

const artistProfiles =
    document.querySelectorAll(".artist-profile");

const artistProfileCloseButtons =
    document.querySelectorAll(".artist-profile-close");


function closeArtistProfiles() {

    artistProfiles.forEach((profile) => {
        profile.classList.remove("active");
    });

    document.body.classList.remove("player-open");
}

/* ---------- OPEN PROFILE FROM ARCHIVE ---------- */

const profileFromArchive =
    new URLSearchParams(window.location.search).get("profile");

if (profileFromArchive) {
    const profile = document.getElementById(profileFromArchive);

    if (profile && profile.classList.contains("artist-profile")) {
        closeArtistProfiles();

        profile.classList.add("active");
        document.body.classList.add("player-open");
    }
}


artistCards.forEach((card) => {

    card.addEventListener("click", () => {

        const profileId =
            card.dataset.profile;

        const profile =
            document.getElementById(profileId);

        if (!profile) return;

        closeArtistProfiles();

        profile.classList.add("active");

        document.body.classList.add("player-open");

    });

});


artistProfileCloseButtons.forEach((button) => {

    button.addEventListener("click", () => {
        closeArtistProfiles();
    });

});


document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
        closeArtistProfiles();
    }

});

/* =========================================
   APPLICATION FORM
========================================= */

const applyForm = document.querySelector("#applyForm");
const demoFile = document.querySelector("#demoFile");
const selectedFile = document.querySelector("#selectedFile");
const formStatus = document.querySelector("#formStatus");

const APPLICATION_URL = "https://script.google.com/macros/s/AKfycbyGIKQ7Ho9Z8e23r8HiE9XsbFVXcDAM1xYQR8VOPkcWkcqjweGNd9jvtZmGXqVhumUi/exec";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const allowedExtensions = ["mp3", "wav", "m4a"];

function getApplyLanguage() {
    return localStorage.getItem("sonare-language") === "de"
        ? "de"
        : "en";
}

function applyMessage(en, de) {
    return getApplyLanguage() === "de" ? de : en;
}


/* FILE SELECTION */

demoFile.addEventListener("change", () => {

    const file = demoFile.files[0];

    if (!file) {
        selectedFile.textContent = applyMessage(
            "No file selected",
            "Keine Datei ausgewählt"
        );
        return;
    }

    const extension = file.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(extension)) {
        demoFile.value = "";

        selectedFile.textContent = applyMessage(
            "Please select an MP3, WAV, or M4A file.",
            "Bitte wähle eine MP3-, WAV- oder M4A-Datei."
        );

        return;
    }

    if (file.size > MAX_FILE_SIZE) {
        demoFile.value = "";

        selectedFile.textContent = applyMessage(
            "File is too large. Maximum size: 25 MB.",
            "Datei zu gross. Maximale Grösse: 25 MB."
        );

        return;
    }

    selectedFile.textContent = file.name;
    formStatus.textContent = "";

});


/* FORM SUBMISSION */

applyForm.addEventListener("submit", async (event) => {

    event.preventDefault();


    const submitButton = applyForm.querySelector(
        ".submit-application"
    );

    const data = {
        artistName: document.querySelector("#artistName").value.trim(),
        email: document.querySelector("#artistEmail").value.trim(),
        socials: document.querySelector("#socials").value.trim(),
        aboutArtist: document.querySelector("#aboutArtist").value.trim(),
        musicLink: document.querySelector("#musicLink").value.trim(),
        companyWebsite: document.querySelector("#companyWebsite").value.trim()
    };

    /* OPTIONAL DEMO FILE */

    const file = demoFile.files[0];

    if (file) {

        if (file.size > MAX_FILE_SIZE) {
            formStatus.textContent = applyMessage(
                "File is too large. Maximum size: 25 MB.",
                "Datei zu gross. Maximale Grösse: 25 MB."
            );
            return;
        }

        const base64 = await new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = () => {
                resolve(
                    String(reader.result).split(",")[1]
                );
            };

            reader.onerror = reject;

            reader.readAsDataURL(file);

        });

        data.demo = {
            type: file.type,
            base64: base64
        };

    }    

    if (!data.artistName || !data.email) {
        formStatus.textContent = applyMessage(
            "Please enter your artist name and email.",
            "Bitte gib deinen Künstlernamen und deine E-Mail-Adresse ein."
        );
        return;
    }

    submitButton.disabled = true;

    formStatus.textContent = applyMessage(
        "Sending application...",
        "Bewerbung wird gesendet..."
    );

    try {

        await fetch(APPLICATION_URL, {
            method: "POST",
            body: JSON.stringify(data),
            headers: {
                "Content-Type": "text/plain"
            },
            redirect: "follow",
            mode: "no-cors"
        });

        formStatus.textContent = applyMessage(
        "Application submitted. If you experience any issues, please contact us.",
        "Bewerbung abgeschickt. Falls Probleme auftreten, kontaktiere uns bitte."
        );

        // Do not reset the form until we have
        // reliable server-side confirmation.

    } catch (error) {

        console.error(
            "APPLICATION ERROR: " +
            (error.stack || error.message || String(error))
        );
        formStatus.textContent = applyMessage(
            "Something went wrong. Please try again.",
            "Etwas ist schiefgelaufen. Bitte versuche es erneut."
        );

    } finally {

        submitButton.disabled = false;

    }

});

/* =========================================
   EPISODE ACCORDION
========================================= */

const episodeButtons =
    document.querySelectorAll(
        ".episode-item:not(.upcoming) .episode-row"
    );


episodeButtons.forEach((button) => {

    button.addEventListener("click", () => {

        const episode =
            button.closest(".episode-item");

        const isActive =
            episode.classList.contains("active");


        if (isActive) {

            episode.classList.remove("active");

            button.setAttribute(
                "aria-expanded",
                "false"
            );

        } else {

            episode.classList.add("active");

            button.setAttribute(
                "aria-expanded",
                "true"
            );

        }

    });

});

/* =========================================
   SESSIONS — SHARED CATALOG
========================================= */

const sessionsCarousel = document.querySelector("#sessionsCarousel");
const sessionsUpcoming = document.querySelector("#sessionsUpcoming");
const upcomingSessionsList = document.querySelector("#upcomingSessionsList");

const sessionsPrev = document.querySelector("#sessionsPrev");
const sessionsNext = document.querySelector("#sessionsNext");

const sessionCurrent = document.querySelector("#sessionCurrent");
const sessionTotal = document.querySelector("#sessionTotal");

const sessionsNavigation = document.querySelector(".sessions-navigation");

let releasedSessions = [];


/* ---------- LOAD CATALOG ---------- */

async function loadHomepageSessions() {

    try {

        const response = await fetch("assets/sessions/catalog.json");

        if (!response.ok) {
            throw new Error("Could not load sessions catalog");
        }

        const catalog = await response.json();

        releasedSessions = catalog.sessions
            .filter(session => session.status === "released")
            .sort((a, b) =>
                new Date(b.releaseDate || 0) -
                new Date(a.releaseDate || 0)
            );

        const upcomingSessions = catalog.sessions
            .filter(session => session.status === "upcoming")
            .sort((a, b) =>
                a.episode.localeCompare(b.episode)
            );

        renderReleasedSessions();
        renderUpcomingSessions(upcomingSessions);

        updateSessionsNavigation();
        updateSessionsNavigationVisibility();

    } catch (error) {

        console.error("Sessions catalog error:", error);

    }

}


/* ---------- RELEASED SESSIONS ---------- */

function renderReleasedSessions() {

    sessionsCarousel.replaceChildren();

    releasedSessions.forEach(session => {

        const card = document.createElement("article");
        card.className = "session-card";

        const button = document.createElement("button");
        button.className = "session-thumbnail";
        button.type = "button";

        button.setAttribute(
            "aria-label",
            `Play ${session.artist} session`
        );

        const image = document.createElement("img");
        image.src = session.thumbnail;
        image.alt = `${session.artist} performing for sonaré`;
        image.loading = "lazy";

        const play = document.createElement("span");
        play.className = "session-play";
        play.textContent = "▶";

        button.append(image, play);

        button.addEventListener("click", () => {
            openSessionPlayer(session.video);
        });

        const info = document.createElement("div");
        info.className = "session-card-info";

        const episode = document.createElement("span");
        episode.className = "session-episode";
        episode.textContent = session.episode;

        const artist = document.createElement("h3");

        if (session.profile) {
            const profileButton = document.createElement("button");

            profileButton.type = "button";
            profileButton.className = "session-artist-link";
            profileButton.textContent = session.artist;

            profileButton.addEventListener("click", () => {
                openSessionArtistProfile(session.profile);
            });

            artist.appendChild(profileButton);
        } else {
            artist.textContent = session.artist;
        }

        const description = document.createElement("span");
        description.className = "session-description";

        description.dataset.en = "Created by sonaré";
        description.dataset.de = "Produziert von sonaré";

        description.textContent =
            document.documentElement.lang === "de"
                ? description.dataset.de
                : description.dataset.en;

        info.append(episode, artist, description);

        /* ---------- MUSIC LINKS ---------- */

        const musicLinks = document.createElement("div");
        musicLinks.className = "session-music-links";

        const platforms = [
            ["spotify", "SPOTIFY"],
            ["appleMusic", "APPLE MUSIC"],
            ["youtube", "YOUTUBE"]
        ];

        platforms.forEach(([key, label]) => {
            const url = session.links?.[key];

            if (!url) return;

            const link = document.createElement("a");

            link.href = url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = `${label} `;

            musicLinks.appendChild(link);
        });

        if (musicLinks.childElementCount > 0) {
            info.appendChild(musicLinks);
        }

        card.append(button, info);

        sessionsCarousel.appendChild(card);

    });

}


/* ---------- UPCOMING SESSIONS ---------- */

function renderUpcomingSessions(sessions) {

    upcomingSessionsList.replaceChildren();

    sessionsUpcoming.style.display =
        sessions.length > 0 ? "" : "none";

    sessions.forEach(session => {

        const row = document.createElement("div");
        row.className = "sessions-upcoming-row";

        const episode = document.createElement("span");
        episode.textContent = session.episode;

        const artist = document.createElement("span");

        const isUnknown = session.artist === "To be announced";

        if (session.profile) {
            const profileButton = document.createElement("button");

            profileButton.type = "button";
            profileButton.className = "session-artist-link";
            profileButton.textContent = session.artist;

            profileButton.addEventListener("click", () => {
                openSessionArtistProfile(session.profile);
            });

            artist.appendChild(profileButton);
        } else {
            artist.dataset.en = session.artist;
            artist.dataset.de = isUnknown
                ? "WIRD NOCH BEKANNT GEGEBEN"
                : session.artist;

            artist.textContent =
                document.documentElement.lang === "de"
                    ? artist.dataset.de
                    : artist.dataset.en;
        }

        const status = document.createElement("span");

        status.dataset.en = "COMING SOON";
        status.dataset.de = "BALD VERFÜGBAR";

        status.textContent =
            document.documentElement.lang === "de"
                ? status.dataset.de
                : status.dataset.en;

        row.append(episode, artist, status);

        upcomingSessionsList.appendChild(row);

    });

}


/* ---------- NAVIGATION ---------- */

function getSessionStep() {

    const firstCard =
        sessionsCarousel.querySelector(".session-card");

    if (!firstCard) return 0;

    const width = firstCard.getBoundingClientRect().width;

    const gap =
        parseFloat(getComputedStyle(sessionsCarousel).gap) || 0;

    return width + gap;

}


function updateSessionsNavigation() {

    const step = getSessionStep();

    const current = step
        ? Math.round(sessionsCarousel.scrollLeft / step) + 1
        : 0;

    sessionCurrent.textContent =
        String(current).padStart(2, "0");

    sessionTotal.textContent =
        String(releasedSessions.length).padStart(2, "0");

    sessionsPrev.disabled =
        sessionsCarousel.scrollLeft <= 2;

    sessionsNext.disabled =
        sessionsCarousel.scrollLeft +
        sessionsCarousel.clientWidth >=
        sessionsCarousel.scrollWidth - 2;

}


function updateSessionsNavigationVisibility() {

    const canScroll =
        sessionsCarousel.scrollWidth >
        sessionsCarousel.clientWidth + 2;

    sessionsNavigation.style.display =
        canScroll ? "flex" : "none";

}


function scrollSessions(direction) {

    sessionsCarousel.scrollBy({
        left: direction * getSessionStep(),
        behavior: "smooth"
    });

}


sessionsPrev.addEventListener("click", () => {
    scrollSessions(-1);
});

sessionsNext.addEventListener("click", () => {
    scrollSessions(1);
});

sessionsCarousel.addEventListener(
    "scroll",
    updateSessionsNavigation,
    { passive: true }
);

window.addEventListener("resize", () => {
    updateSessionsNavigation();
    updateSessionsNavigationVisibility();
});

/* ---------- OPEN ARTIST PROFILE FROM SESSIONS ---------- */

function openSessionArtistProfile(profileId) {
    const profile = document.getElementById(profileId);

    if (!profile) return;

    closeArtistProfiles();

    profile.classList.add("active");
    document.body.classList.add("player-open");
}

/* ---------- INITIALIZE ---------- */

loadHomepageSessions();

/* =========================================
   HERO LOGO PARALLAX
========================================= */

const heroLogo = document.querySelector(".hero-logo");

function moveHeroLogo() {

    if (!heroLogo) return;

    const movement = window.scrollY * 0.18;

    heroLogo.style.setProperty(
        "--hero-parallax",
        `${movement}px`
    );
}

window.addEventListener("scroll", moveHeroLogo);

moveHeroLogo();
/* =========================================
   SECTION ARRIVAL
========================================= */

const internalNavLinks =
    document.querySelectorAll(
        '.navbar a[href^="#"]'
    );

internalNavLinks.forEach((link) => {

    link.addEventListener("click", () => {

        const targetId =
            link.getAttribute("href");

        if (
            !targetId ||
            targetId === "#home"
        ) {
            return;
        }

        const targetSection =
            document.querySelector(targetId);

        if (!targetSection) return;


        targetSection.classList.remove(
            "section-arrived"
        );


        setTimeout(() => {

            targetSection.classList.add(
                "section-arrived"
            );

        }, 350);


        setTimeout(() => {

            targetSection.classList.remove(
                "section-arrived"
            );

        }, 1200);

    });

});



/* =========================================
   LANGUAGE SWITCH
========================================= */

const languageButtons =
    document.querySelectorAll(".lang-btn");

const translatedElements =
    document.querySelectorAll("[data-en][data-de]");

const placeholderElements =
    document.querySelectorAll(
        "[data-placeholder-en][data-placeholder-de]"
    );


function setLanguage(language) {

    document
        .querySelectorAll("[data-en][data-de]")
        .forEach(element => {
            element.innerHTML = element.dataset[language];
        });


    // Translate form placeholders
    placeholderElements.forEach((element) => {

        if (language === "en") {
            element.placeholder =
                element.dataset.placeholderEn;
        }

        if (language === "de") {
            element.placeholder =
                element.dataset.placeholderDe;
        }

    });


    // Show which language is active
    languageButtons.forEach((button) => {

        button.classList.toggle(
            "active",
            button.dataset.lang === language
        );

    });


    // Change HTML language
    document.documentElement.lang = language;


    // Remember selected language
    localStorage.setItem(
        "sonare-language",
        language
    );

}


languageButtons.forEach((button) => {

    button.addEventListener("click", () => {

        setLanguage(
            button.dataset.lang
        );

    });

});


const savedLanguage =
    localStorage.getItem("sonare-language") || "en";

setLanguage(savedLanguage);

/* =========================================
   HERO SONAR PULSE
========================================= */

const heroLogoLink =
    document.querySelector(".hero-logo-link");

const sonarPulse =
    document.querySelector(".sonar-pulse");

let sonarTimer = null;


/* Create one complete sonar ring */

function createSonarRing() {

    if (!sonarPulse) return;

    const ring =
        document.createElement("span");

    ring.classList.add("active");

    sonarPulse.appendChild(ring);


    /* Remove the ring only after
       its animation has completely finished */

    ring.addEventListener(
        "animationend",
        () => {
            ring.remove();
        }
    );

}


/* Start transmitting */

function startSonar() {

    createSonarRing();

    sonarTimer =
        setInterval(
            createSonarRing,
            1800
        );

}


/* Stop transmitting */

function stopSonar() {

    clearInterval(sonarTimer);

    sonarTimer = null;

}


if (heroLogoLink && sonarPulse) {

    heroLogoLink.addEventListener(
        "mouseenter",
        startSonar
    );

    heroLogoLink.addEventListener(
        "mouseleave",
        stopSonar
    );

}

/* =========================================
   DISCOVER
========================================= */

let discoveryBank = [];
async function loadDiscoveryCatalog() {

    try {

        const response =
            await fetch(
                "assets/discovery/catalog.json"
            );

        if (!response.ok) {
            throw new Error(
                "Could not load discovery catalog."
            );
        }

        const catalog =
            await response.json();


        discoveryBank =
                catalog.artists.map((artist) => {

                    return {
                        artist: artist.artist,
                        episode: artist.episode,
                        profile: artist.profile,
                        released: artist.released,

                        snippets:
                            artist.snippets.map(
                                (file) =>
                                    `assets/discovery/${artist.folder}/${file}`
                            )
                    };

                });


        console.log(
            "Discover catalog loaded:",
            discoveryBank
        );

    } catch (error) {

        console.error(
            "Discover catalog error:",
            error
        );

    }

}


loadDiscoveryCatalog();


/* Elements */

const discoverStates =
    document.querySelectorAll(".discover-state");

const findSignalButton =
    document.querySelector("#findSignal");

const signalPlayButton =
    document.querySelector("#signalPlay");

const signalPlayText =
    document.querySelector(".signal-play-text");

const signalPlayIcon =
    document.querySelector(".signal-play-icon");

const revealArtistButton =
    document.querySelector("#revealArtist");

const discoverAgainButton =
    document.querySelector("#discoverAgain");

const discoveryAudio =
    document.querySelector("#discoveryAudio");

const discoveredArtistName =
    document.querySelector("#discoveredArtistName");

const discoveredEpisode =
    document.querySelector("#discoveredEpisode");

const signalNumbers =
    document.querySelectorAll(".signal-number");

const signalCurrent =
    document.querySelector("#signalCurrent");

const signalDuration =
    document.querySelector("#signalDuration");

const signalProgressFill =
    document.querySelector("#signalProgressFill");

const discoverSonar =
    document.querySelector("#discoverSonar");

const discoverArtistProfile =
    document.querySelector("#discoverArtistProfile");

/* Current discovery */

let currentDiscovery = null;
let previousSnippet = null;
let signalCount = 0;


/* Change visible state */

function showDiscoverState(className) {

    discoverStates.forEach((state) => {
        state.classList.remove("active");
    });

    const nextState =
        document.querySelector(className);

    if (nextState) {
        nextState.classList.add("active");
    }
}

function openDiscoveredArtistProfile() {

    if (!currentDiscovery) return;

    const profile =
        document.getElementById(
            currentDiscovery.profile
        );

    if (!profile) return;


    /* Stop the discovered audio */

    discoveryAudio.pause();


    /* Close any other profile first */

    closeArtistProfiles();


    /* Open the discovered artist */

    profile.classList.add("active");

    document.body.classList.add(
        "player-open"
    );
}

discoverArtistProfile?.addEventListener(
    "click",
    openDiscoveredArtistProfile
);

/* Build a flat list of every available snippet */

function getAllDiscoverySnippets() {

    const allSnippets = [];

    discoveryBank.forEach((artist) => {

        artist.snippets.forEach((snippet) => {

            allSnippets.push({
                artist: artist.artist,
                episode: artist.episode,
                profile: artist.profile,
                released: artist.released,
                audio: snippet
            });

        });

    });

    return allSnippets;
}


/* Pick a random signal */

function chooseRandomSignal() {

    const allSnippets =
        getAllDiscoverySnippets();

    let availableSnippets =
        allSnippets.filter(
            (item) =>
                item.audio !== previousSnippet
        );


    if (availableSnippets.length === 0) {
        availableSnippets = allSnippets;
    }


    const randomIndex =
        Math.floor(
            Math.random() *
            availableSnippets.length
        );


    currentDiscovery =
        availableSnippets[randomIndex];

    previousSnippet =
        currentDiscovery.audio;


    discoveryAudio.src =
        currentDiscovery.audio;

    discoveryAudio.load();
}


/* Format audio time */

function formatDiscoveryTime(seconds) {

    if (!Number.isFinite(seconds)) {
        return "00:00";
    }

    const minutes =
        Math.floor(seconds / 60);

    const remainingSeconds =
        Math.floor(seconds % 60);

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0")
    );
}


/* Start searching */

function findSignal() {

    discoveryAudio.pause();
    discoveryAudio.currentTime = 0;
    signalPlayIcon.textContent = "▶";

    signalPlayText.textContent =
        document.documentElement.lang === "de"
            ? "Signal abspielen"
            : "play the signal";

    signalProgressFill.style.width = "0%";

    signalCurrent.textContent = "00:00";
    signalDuration.textContent = "00:00";

    chooseRandomSignal();

    showDiscoverState(
        ".discover-searching"
    );


    /* Let the sonar search before revealing
       that a signal has been found */

    setTimeout(() => {

    signalCount++;

    const number =
        String(signalCount).padStart(3, "0");

    signalNumbers.forEach((element) => {
        element.textContent =
            `SIGNAL ${number}`;
    });

    showDiscoverState(
        ".discover-found"
    );

}, 2200);
}


/* Play / pause signal */

async function toggleSignalPlayback() {

    if (!currentDiscovery) return;

    try {

        /* Replay after the signal finished */

        if (discoveryAudio.ended) {

            discoveryAudio.currentTime = 0;

            await discoveryAudio.play();

            return;
        }


        /* Play */

        if (discoveryAudio.paused) {

            await discoveryAudio.play();

        }

        /* Pause */

        else {

            discoveryAudio.pause();

        }

    } catch (error) {

        console.error(
            "Could not play discovery audio:",
            error
        );

    }
}


/* Reveal artist */

function revealDiscoveredArtist() {

    if (!currentDiscovery) return;

    discoveredArtistName.textContent =
        currentDiscovery.artist;

    discoveredEpisode.textContent =
        currentDiscovery.episode;

    showDiscoverState(
        ".discover-revealed"
    );
}


/* Update duration */

discoveryAudio.addEventListener(
    "loadedmetadata",
    () => {

        signalDuration.textContent =
            formatDiscoveryTime(
                discoveryAudio.duration
            );

    }
);


/* Update progress */

discoveryAudio.addEventListener(
    "timeupdate",
    () => {

        signalCurrent.textContent =
            formatDiscoveryTime(
                discoveryAudio.currentTime
            );


        if (
            Number.isFinite(
                discoveryAudio.duration
            ) &&
            discoveryAudio.duration > 0
        ) {

            const progress =
                (
                    discoveryAudio.currentTime /
                    discoveryAudio.duration
                ) * 100;

            signalProgressFill.style.width =
                `${progress}%`;

        }

    }
);


/* Audio finished */

discoveryAudio.addEventListener(
    "ended",
    () => {

        signalProgressFill.style.width =
            "100%";

    }
);

/* Audio finished */

discoveryAudio.addEventListener(
    "ended",
    () => {

        signalProgressFill.style.width =
            "100%";

    }
);


/* =========================================
   DISCOVER PLAYER STATES
========================================= */

discoveryAudio.addEventListener(
    "play",
    () => {

        signalPlayIcon.textContent = "Ⅱ";

        signalPlayText.textContent =
            document.documentElement.lang === "de"
                ? "Signal pausieren"
                : "pause the signal";
        
        signalPlayIcon.classList.remove("replay");        

    }
);


discoveryAudio.addEventListener(
    "pause",
    () => {

        if (discoveryAudio.ended) return;

        signalPlayIcon.textContent = "▶";

        signalPlayText.textContent =
            document.documentElement.lang === "de"
                ? "Signal abspielen"
                : "play the signal";

    }
);


discoveryAudio.addEventListener(
    "ended",
    () => {

        signalPlayIcon.textContent = "↻";
        signalPlayIcon.classList.add("replay");

        signalPlayText.textContent =
            document.documentElement.lang === "de"
                ? "Signal erneut abspielen"
                : "replay the signal";

    }
);

/* Buttons */

findSignalButton?.addEventListener(
    "click",
    findSignal
);

discoverSonar?.addEventListener(
    "click",
    findSignal
);

discoverSonar?.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key === "Enter" ||
            event.key === " "
        ) {

            event.preventDefault();

            findSignal();
        }

    }
);

signalPlayButton?.addEventListener(
    "click",
    toggleSignalPlayback
);


revealArtistButton?.addEventListener(
    "click",
    revealDiscoveredArtist
);


discoverAgainButton?.addEventListener(
    "click",
    findSignal
);
/* =========================================
   MOBILE NAVIGATION
========================================= */

const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector("#mobile-menu");

if (menuToggle && mobileMenu) {

    function closeMobileMenu() {
        menuToggle.classList.remove("active");
        mobileMenu.classList.remove("open");
        document.body.classList.remove("menu-open");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open menu");
    }

    menuToggle.addEventListener("click", () => {
        const isOpen = mobileMenu.classList.toggle("open");

        menuToggle.classList.toggle("active", isOpen);
        document.body.classList.toggle("menu-open", isOpen);

        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close menu" : "Open menu"
        );
    });

    mobileMenu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMobileMenu();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 700) {
            closeMobileMenu();
        }
    });
}
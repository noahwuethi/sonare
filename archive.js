/* =========================================
   SESSIONS ARCHIVE
========================================= */

const archiveGrid = document.querySelector("#archiveGrid");
const archiveSeason = document.querySelector("#archiveSeason");
const archiveSearch = document.querySelector("#archiveSearch");
const archiveCount = document.querySelector("#archiveCount");
const archiveEmpty = document.querySelector("#archiveEmpty");

const archivePlayer = document.querySelector("#archivePlayer");
const archiveVideo = document.querySelector("#archiveVideo");
const archivePlayerClose = document.querySelector("#archivePlayerClose");

let releasedSessions = [];


/* ---------- LOAD CATALOG ---------- */

async function loadArchive() {
    try {
        const response = await fetch("assets/sessions/catalog.json");

        if (!response.ok) {
            throw new Error("Could not load sessions catalog");
        }

        const catalog = await response.json();

        releasedSessions = catalog.sessions
            .filter(session => session.status === "released")
            .sort((a, b) => {
                return new Date(b.releaseDate || 0) - new Date(a.releaseDate || 0);
            });

        populateSeasons();
        renderArchive();

    } catch (error) {
        console.error("Archive error:", error);
        archiveEmpty.hidden = false;
        archiveEmpty.textContent = "COULD NOT LOAD SESSIONS.";
    }
}


/* ---------- SEASON FILTER ---------- */

function populateSeasons() {
    const seasons = [...new Set(
        releasedSessions.map(session => session.season)
    )].sort((a, b) => Number(b) - Number(a));

    seasons.forEach(season => {
        const option = document.createElement("option");
        option.value = season;
        option.textContent = `SEASON ${season}`;
        archiveSeason.appendChild(option);
    });
}


/* ---------- RENDER SESSIONS ---------- */

function renderArchive() {
    const query = archiveSearch.value.trim().toLowerCase();
    const selectedSeason = archiveSeason.value;

    const filtered = releasedSessions.filter(session => {
        const matchesSeason =
            selectedSeason === "all" ||
            session.season === selectedSeason;

        const matchesSearch =
            session.artist.toLowerCase().includes(query) ||
            session.episode.toLowerCase().includes(query);

        return matchesSeason && matchesSearch;
    });

    archiveGrid.replaceChildren();

    filtered.forEach(session => {
        const card = document.createElement("article");
        card.className = "archive-card";

        const button = document.createElement("button");
        button.className = "archive-thumbnail";
        button.type = "button";
        button.setAttribute("aria-label", `Play ${session.artist} session`);

        const image = document.createElement("img");
        image.src = session.thumbnail;
        image.alt = `${session.artist} performing for sonaré`;
        image.loading = "lazy";

        const play = document.createElement("span");
        play.className = "archive-play";
        play.textContent = "▶";

        button.append(image, play);

        button.addEventListener("click", () => {
            openArchivePlayer(session.video);
        });

        const info = document.createElement("div");
        info.className = "archive-card-info";

        const episode = document.createElement("span");
        episode.textContent = session.episode;

        const artist = document.createElement("h2");

        if (session.profile) {
            const profileLink = document.createElement("a");

            profileLink.className = "archive-artist-link";
            profileLink.href = `index.html?profile=${encodeURIComponent(session.profile)}#artists`;
            profileLink.textContent = session.artist;

            artist.appendChild(profileLink);
        } else {
            artist.textContent = session.artist;
        }

        info.append(episode, artist);


        /* ---------- MUSIC LINKS ---------- */

        const musicLinks = document.createElement("div");
        musicLinks.className = "archive-music-links";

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
            link.textContent = `${label} ↗`;

            musicLinks.appendChild(link);
        });

        if (musicLinks.childElementCount > 0) {
            info.appendChild(musicLinks);
        }

        card.append(button, info);

        archiveGrid.appendChild(card);
    });

    archiveCount.textContent =
        `${String(filtered.length).padStart(2, "0")} SESSIONS`;

    archiveEmpty.hidden = filtered.length !== 0;

    if (filtered.length === 0) {
        archiveEmpty.textContent = "NO SESSIONS FOUND.";
    }
}


/* ---------- VIDEO PLAYER ---------- */

function openArchivePlayer(source) {

    if (!source) return;

    const url = new URL(source);
    url.searchParams.set("autoplay", "1");
    url.searchParams.set("playsinline", "1");

    archiveVideo.src = url.href;

    archivePlayer.classList.add("active");
    archivePlayer.setAttribute("aria-hidden", "false");

    document.body.classList.add("player-open");

}


function closeArchivePlayer() {

    archiveVideo.src = "about:blank";

    archivePlayer.classList.remove("active");
    archivePlayer.setAttribute("aria-hidden", "true");

    document.body.classList.remove("player-open");

}

archivePlayerClose.addEventListener("click", closeArchivePlayer);

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && archivePlayer.classList.contains("active")) {
        closeArchivePlayer();
    }
});


/* ---------- EVENTS ---------- */

archiveSearch.addEventListener("input", renderArchive);
archiveSeason.addEventListener("change", renderArchive);

loadArchive();
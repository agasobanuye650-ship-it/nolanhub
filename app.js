const BASE_URL = "https://" + ["nolanhub", "default", "rtdb"].join("-") + "." + ["firebaseio", "com"].join(".");
const ADMIN_PASS = "nolan2026";

let allMedia = [];
let allNews = [];
let allComments = [];
let currentCategory = "all";
let isAdmin = false;
let currentUser = JSON.parse(localStorage.getItem("nolanUser")) || null;

function initUser() {
    currentUser = JSON.parse(localStorage.getItem("nolanUser")) || null;
    const badge = document.getElementById("userBadge");
    if (badge && currentUser) {
        badge.style.display = "inline-block";
        badge.innerText = `👤 ${currentUser.name} (${currentUser.minutes || 0} min)`;
    }
    const cName = document.getElementById("commentName");
    if (cName && currentUser && !cName.value) {
        cName.value = currentUser.name;
    }
}

// Kubara iminota umukoresha amara kuri website
setInterval(() => {
    if (!currentUser || !currentUser.id) return;
    currentUser.minutes = (currentUser.minutes || 0) + 1;
    localStorage.setItem("nolanUser", JSON.stringify(currentUser));
    initUser();
    fetch(`${BASE_URL}/users/${currentUser.id}.json`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minutes: currentUser.minutes })
    }).catch(() => {});
}, 60000);

function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = "flex";
}

function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = "none";
}

function toggleSeriesFields() {
    const type = document.getElementById("mediaType").value;
    const seriesBox = document.getElementById("seriesFields");
    if (seriesBox) {
        seriesBox.style.display = type === "series" ? "block" : "none";
    }
}

function adminLogin() {
    if (isAdmin) return;
    const pass = prompt("Shyiramo ijambo ry'ibanga rya Admin:");
    if (pass === ADMIN_PASS) {
        isAdmin = true;
        document.getElementById("adminLoginBtn").style.display = "none";
        document.getElementById("uploadBtn").style.display = "inline-block";
        document.getElementById("newsBtn").style.display = "inline-block";
        document.getElementById("usersBtn").style.display = "inline-block";
        renderMedia();
        renderNews();
        renderComments();
    } else if (pass !== null) {
        alert("Ijambo ry'ibanga sibyo!");
    }
}

function loadAllData() {
    fetch(`${BASE_URL}/media.json`)
        .then(r => r.json())
        .then(data => {
            allMedia = data ? Object.keys(data).map(k => ({ id: k, ...data[k] })).reverse() : [];
            renderTop10();
            renderMedia();
        });

    fetch(`${BASE_URL}/news.json`)
        .then(r => r.json())
        .then(data => {
            allNews = data ? Object.keys(data).map(k => ({ id: k, ...data[k] })).reverse() : [];
            renderNews();
        });

    fetch(`${BASE_URL}/comments.json`)
        .then(r => r.json())
        .then(data => {
            allComments = data ? Object.keys(data).map(k => ({ id: k, ...data[k] })).reverse() : [];
            renderComments();
        });
}

function addMedia() {
    const type = document.getElementById("mediaType").value;
    const title = document.getElementById("mediaTitle").value.trim();
    const creator = document.getElementById("mediaCreator").value.trim() || "NolanHub";
    const image = document.getElementById("mediaImage").value.trim();
    const link = document.getElementById("mediaLink").value.trim();
    const season = document.getElementById("mediaSeason") ? document.getElementById("mediaSeason").value.trim() || "Season 1" : "Season 1";
    const episode = document.getElementById("mediaEpisode") ? document.getElementById("mediaEpisode").value.trim() || "Episode 1" : "Episode 1";

    if (!title || !link) {
        alert("Uzuza izina na link!");
        return;
    }

    const item = {
        type,
        title,
        creator,
        image,
        link,
        views: 0,
        createdAt: Date.now()
    };

    if (type === "series") {
        item.season = season;
        item.episode = episode;
    }

    fetch(`${BASE_URL}/media.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
    }).then(() => {
        closeModal("uploadModal");
        document.getElementById("mediaTitle").value = "";
        document.getElementById("mediaLink").value = "";
        loadAllData();
    });
}

function deleteMedia(id) {
    if (!confirm("Uremeza gusiba iki gihangano?")) return;
    fetch(`${BASE_URL}/media/${id}.json`, { method: "DELETE" }).then(() => loadAllData());
}

function filterCategory(cat, btn) {
    currentCategory = cat;
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    renderMedia();
}

function getCategoryLabel(type) {
    const labels = {
        action: "🔥 ACTION",
        series: "📺 SERIES",
        comedy: "😂 COMEDY",
        scifi: "🚀 SCI-FI",
        horror: "👻 HORROR",
        romance: "❤️ ROMANCE",
        animation: "🎨 ANIMATION",
        movie: "🎬 FILIME",
        music: "🎵 INDIRIMBO"
    };
    return labels[type] || "🎬 FILIME";
}

function renderTop10() {
    const container = document.getElementById("top10Container");
    const grid = document.getElementById("top10Grid");
    if (!container || !grid) return;

    const sorted = [...allMedia].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 10);
    if (sorted.length === 0) {
        container.style.display = "none";
        return;
    }
    container.style.display = "block";
    grid.innerHTML = sorted.map((m, i) => `
        <div class="top10-card" onclick="${m.type === 'series' ? `openSeriesModal('${m.title.replace(/'/g, "\\'")}')` : `playItem('${m.id}')`}">
            <div class="rank-badge">#${i + 1}</div>
            <div class="top10-poster">${m.image ? `<img src="${m.image}" alt="${m.title}">` : (m.type === 'music' ? '🎵' : '🎬')}</div>
            <div class="top10-info">
                <div class="top10-title">${m.title}</div>
            </div>
        </div>
    `).join("");
}

function renderMedia() {
    const search = (document.getElementById("searchInput")?.value || "").toLowerCase();
    const moviesGrid = document.getElementById("moviesGrid");
    const musicGrid = document.getElementById("musicGrid");

    // 1. Gutunganya Filime (harimo n'iza kera zari zanditse 'movie')
    const rawMovies = allMedia.filter(m => m.type !== "music" && m.title.toLowerCase().includes(search));
    const filteredMovies = currentCategory === "all"
        ? rawMovies
        : rawMovies.filter(m => m.type === currentCategory);

    // Gukusanya Series zifite izina rimwe mu ikarita imwe
    const displayMovies = [];
    const seenSeries = new Set();

    filteredMovies.forEach(m => {
        if (m.type === "series") {
            const key = m.title.trim().toLowerCase();
            if (!seenSeries.has(key)) {
                seenSeries.add(key);
                const epsCount = allMedia.filter(x => x.type === "series" && x.title.trim().toLowerCase() === key).length;
                displayMovies.push({ ...m, isGroupedSeries: true, episodesCount: epsCount });
            }
        } else {
            displayMovies.push(m);
        }
    });

    if (moviesGrid) {
        moviesGrid.innerHTML = displayMovies.length === 0
            ? `<p style="color:var(--text-muted); font-size:14px;">Nta filime zibonetse muri iki cyiciro.</p>`
            : displayMovies.map(m => {
                if (m.isGroupedSeries) {
                    return `
                    <div class="card">
                        <div class="card-poster" onclick="openSeriesModal('${m.title.replace(/'/g, "\\'")}')" style="cursor:pointer;">
                            ${m.image ? `<img src="${m.image}" alt="${m.title}">` : '📺'}
                        </div>
                        <div class="card-body">
                            <span class="badge movie">📺 SERIES (${m.episodesCount} Eps)</span>
                            <div class="card-title">${m.title}</div>
                            <div class="card-sub">Umusobanuzi: ${m.creator}</div>
                            <div class="card-actions">
                                <button class="btn-action btn-play" onclick="openSeriesModal('${m.title.replace(/'/g, "\\'")}')">📂 Fungura Seasons</button>
                            </div>
                        </div>
                    </div>`;
                }
                return `
                <div class="card">
                    <div class="card-poster">${m.image ? `<img src="${m.image}" alt="${m.title}">` : '🎬'}</div>
                    <div class="card-body">
                        <span class="badge movie">${getCategoryLabel(m.type)}</span>
                        <div class="card-title">${m.title}</div>
                        <div class="card-sub">${m.creator} • 👁️ ${m.views || 0}</div>
                        <div class="card-actions">
                            <button class="btn-action btn-play" onclick="playItem('${m.id}')">▶ Reba</button>
                            <a href="${m.link}" target="_blank" class="btn-action btn-download" onclick="incrementView('${m.id}')">⬇ Download</a>
                            ${isAdmin ? `<button class="btn-action" style="background:#7f1d1d;color:white;max-width:36px;" onclick="deleteMedia('${m.id}')">🗑</button>` : ''}
                        </div>
                    </div>
                </div>`;
            }).join("");
    }

    // 2. Gutunganya Indirimbo ukwazo
    const musicList = allMedia.filter(m => m.type === "music" && m.title.toLowerCase().includes(search));
    if (musicGrid) {
        musicGrid.innerHTML = musicList.length === 0

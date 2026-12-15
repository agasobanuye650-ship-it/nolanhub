const BASE_URL = "https://" + ["nolanhub", "default", "rtdb"].join("-") + "." + ["firebaseio", "com"].join(".");
const ADMIN_PASS = "nolan2026";

let allMedia = [];
let allNews = [];
let allComments = [];
let currentCategory = "all";
let currentMusicCategory = "all";
let currentInterpreter = "all";
let isAdmin = false;
let currentUser = JSON.parse(localStorage.getItem("nolanUser")) || null;

function initUser() {
    currentUser = JSON.parse(localStorage.getItem("nolanUser")) || null;
    const badge = document.getElementById("userBadge");
    if (badge && currentUser) {
        badge.style.display = "inline-block";
        badge.innerText = "👤 " + currentUser.name + " (" + (currentUser.minutes || 0) + " min)";
    }
    const cName = document.getElementById("commentName");
    if (cName && currentUser && !cName.value) {
        cName.value = currentUser.name;
    }
}

setInterval(function() {
    if (!currentUser || !currentUser.id) return;
    currentUser.minutes = (currentUser.minutes || 0) + 1;
    localStorage.setItem("nolanUser", JSON.stringify(currentUser));
    initUser();
    fetch(BASE_URL + "/users/" + currentUser.id + ".json", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minutes: currentUser.minutes })
    }).catch(function() {});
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
    const videoBox = document.getElementById("musicVideoField");
    if (videoBox) {
        videoBox.style.display = type.indexOf("music") === 0 ? "block" : "none";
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
    fetch(BASE_URL + "/media.json")
        .then(function(r) { return r.json(); })
        .then(function(data) {
            allMedia = data ? Object.keys(data).map(function(k) { return Object.assign({ id: k }, data[k]); }).reverse() : [];
            renderTop10();
            renderMedia();
        });

    fetch(BASE_URL + "/news.json")
        .then(function(r) { return r.json(); })
        .then(function(data) {
            allNews = data ? Object.keys(data).map(function(k) { return Object.assign({ id: k }, data[k]); }).reverse() : [];
            renderNews();
        });

    fetch(BASE_URL + "/comments.json")
        .then(function(r) { return r.json(); })
        .then(function(data) {
            allComments = data ? Object.keys(data).map(function(k) { return Object.assign({ id: k }, data[k]); }).reverse() : [];
            renderComments();
        });
}

function addMedia() {
    const type = document.getElementById("mediaType").value;
    const title = document.getElementById("mediaTitle").value.trim();
    const creator = document.getElementById("mediaCreator").value.trim() || "NolanHub";
    const image = document.getElementById("mediaImage").value.trim();
    const link = document.getElementById("mediaLink").value.trim(); 
    const videoLink = document.getElementById("mediaVideoLink") ? document.getElementById("mediaVideoLink").value.trim() : "";
    const season = document.getElementById("mediaSeason") ? document.getElementById("mediaSeason").value.trim() || "Season 1" : "Season 1";
    const episode = document.getElementById("mediaEpisode") ? document.getElementById("mediaEpisode").value.trim() || "Episode 1" : "Episode 1";

    if (!title || !link) {
        alert("Uzuza izina na link!");
        return;
    }

    const item = { type: type, title: title, creator: creator, image: image, link: link, views: 0, createdAt: Date.now() };
    if (type === "series") {
        item.season = season;
        item.episode = episode;
    }
    if (videoLink) item.videoLink = videoLink;
    fetch(BASE_URL + "/media.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
    }).then(function() {
        closeModal("uploadModal");
        document.getElementById("mediaTitle").value = "";
        document.getElementById("mediaLink").value = "";
        loadAllData();
    });
}

function deleteMedia(id) {
    if (!confirm("Uremeza gusiba iki gihangano?")) return;
    fetch(BASE_URL + "/media/" + id + ".json", { method: "DELETE" }).then(function() { loadAllData(); });
}

function filterCategory(cat, btn) {
    currentCategory = cat;
       document.querySelectorAll(".tab-btn:not(.music-tab)").forEach(function(b) { b.classList.remove("active"); });

    if (btn) btn.classList.add("active");
    renderMedia();
}

function getCategoryLabel(type) {
    const labels = {
        action: "🔥 ACTION", series: "📺 SERIES", comedy: "😂 COMEDY",
        scifi: "🚀 SCI-FI", horror: "👻 HORROR", romance: "❤️ ROMANCE",
        animation: "🎨 ANIMATION", movie: "🎬 FILIME", music: "🎵 INDIRIMBO"
    };
    return labels[type] || "🎬 FILIME";
}

function renderTop10() {
    const container = document.getElementById("top10Container");
    const grid = document.getElementById("top10Grid");
    if (!container || !grid) return;

    const sorted = allMedia.slice().sort(function(a, b) { return (b.views || 0) - (a.views || 0); }).slice(0, 10);
    if (sorted.length === 0) {
        container.style.display = "none";
        return;
    }
    container.style.display = "block";
    grid.innerHTML = sorted.map(function(m, i) {
        const safeTitle = (m.title || "").replace(/'/g, "\\'");
        const action = m.type === "series" ? "openSeriesModal('" + safeTitle + "')" : "playItem('" + m.id + "')";
        const poster = m.image ? '<img src="' + m.image + '" alt="">' : (m.type === "music" ? "🎵" : "🎬");
        return '<div class="top10-card" onclick="' + action + '">' +
            '<div class="rank-badge">#' + (i + 1) + '</div>' +
            '<div class="top10-poster">' + poster + '</div>' +
            '<div class="top10-info"><div class="top10-title">' + m.title + '</div></div>' +
        '</div>';
    }).join("");
}
function filterMusic(cat, btn) {
    currentMusicCategory = cat;
    document.querySelectorAll(".music-tab").forEach(function(b) { b.classList.remove("active"); });
    if (btn) btn.classList.add("active");
    renderMedia();
}

function getMusicLabel(type) {
    const labels = {
        music_hiphop: "🎤 HIP HOP / TRAP",
        music_rnb: "💜 R&B",
        music_afrobeat: "🌍 AFROBEAT / AMAPIANO",
        music_gospel: "🙌 GOSPEL",
        music_dancehall: "💃 DANCEHALL / REGGAE",
        music_gakondo: "🇷🇼 GAKONDO",
        music: "🎵 INDIRIMBO"
    };
    return labels[type] || "🎵 INDIRIMBO";
}
function selectInterpreter(name) {
    currentInterpreter = name;
    renderMedia();
}
function renderMedia() {
    const search = (document.getElementById("searchInput") ? document.getElementById("searchInput").value : "").toLowerCase();
    const moviesGrid = document.getElementById("moviesGrid");
    const musicGrid = document.getElementById("musicGrid");

    const isMusicItem = function(m) { return m.type === "music" || (m.type && m.type.indexOf("music_") === 0); };

    const allMoviesOnly = allMedia.filter(function(m) { return !isMusicItem(m); });
    const interpCounts = {};
    allMoviesOnly.forEach(function(m) {
        const cName = (m.creator || "NolanHub").trim();
        interpCounts[cName] = (interpCounts[cName] || 0) + 1;
    });

    const interpGrid = document.getElementById("interpretersGrid");
    if (interpGrid) {
        const names = Object.keys(interpCounts);
        let html = '<div class="interp-card ' + (currentInterpreter === "all" ? "active" : "") + '" onclick="selectInterpreter(\'all\')">' +
            '<div class="interp-avatar">🎙️</div>' +
            '<div class="interp-name">Bose</div>' +
            '<div class="interp-count">' + allMoviesOnly.length + ' Films</div>' +
        '</div>';
        names.forEach(function(name) {
            const safeN = name.replace(/'/g, "\\'");
            const initial = name.charAt(0).toUpperCase();
            html += '<div class="interp-card ' + (currentInterpreter === name ? "active" : "") + '" onclick="selectInterpreter(\'' + safeN + '\')">' +
                '<div class="interp-avatar">' + initial + '</div>' +
                '<div class="interp-name">' + name + '</div>' +
                '<div class="interp-count">' + interpCounts[name] + ' Films</div>' +
            '</div>';
        });
        interpGrid.innerHTML = html;
    }

    const secTitle = document.getElementById("moviesSectionTitle");
    if (secTitle) {
        secTitle.innerHTML = currentInterpreter === "all"
            ? '🎬 Filime Zisobanuye'
            : '🎬 Filime za ' + currentInterpreter + ' <button onclick="selectInterpreter(\'all\')" style="margin-left:8px;padding:3px 8px;border-radius:12px;border:1px solid #444;background:#262936;color:white;font-size:11px;cursor:pointer;">Bose ✕</button>';
    }

    const rawMovies = allMoviesOnly.filter(function(m) {
        const matchSearch = (m.title || "").toLowerCase().includes(search);
        const matchInterp = currentInterpreter === "all" || (m.creator || "NolanHub").trim() === currentInterpreter;
        return matchSearch && matchInterp;
    });

    let filteredMovies = [];
    if (currentCategory === "all") {
        filteredMovies = rawMovies;
    } else if (currentCategory === "new") {
        filteredMovies = rawMovies.slice(0, 12);
    } else if (currentCategory === "popular") {
        filteredMovies = rawMovies.slice().sort(function(a, b) { return (b.views || 0) - (a.views || 0); }).slice(0, 12);
    } else if (currentCategory === "recent") {
        const recentIds = JSON.parse(localStorage.getItem("nolanRecentWatched")) || [];
        filteredMovies = recentIds.map(function(rid) {
            return rawMovies.find(function(m) { return m.id === rid; });
        }).filter(Boolean);
    } else {
        filteredMovies = rawMovies.filter(function(m) { return m.type === currentCategory; });
    }

    const displayMovies = [];
    const seenSeries = {};

    filteredMovies.forEach(function(m) {
        if (m.type === "series") {
            const key = (m.title || "").trim().toLowerCase();
            if (!seenSeries[key]) {
                seenSeries[key] = true;
                const epsCount = allMedia.filter(function(x) { return x.type === "series" && (x.title || "").trim().toLowerCase() === key; }).length;
                displayMovies.push(Object.assign({}, m, { isGroupedSeries: true, episodesCount: epsCount }));
            }
        } else {
            displayMovies.push(m);
        }
    });

    if (moviesGrid) {
        if (displayMovies.length === 0) {
            moviesGrid.innerHTML = '<p style="color:#9ca3af; font-size:14px;">Nta filime zibonetse muri iki cyiciro.</p>';
        } else {
            moviesGrid.innerHTML = displayMovies.map(function(m) {
                const poster = m.image ? '<img src="' + m.image + '" alt="">' : (m.isGroupedSeries ? '📺' : '🎬');
                if (m.isGroupedSeries) {
                    const safeTitle = (m.title || "").replace(/'/g, "\\'");
                    return `<div class="card">
                        <div class="card-poster" onclick="openSeriesModal('${safeTitle}')" style="cursor:pointer;">${poster}</div>
                        <div class="card-body">
                            <span class="badge movie">📺 SERIES (${m.episodesCount} Eps)</span>
                            <div class="card-title">${m.title}</div>
                            <div class="card-sub">Umusobanuzi: ${m.creator}</div>
                            <div class="card-actions"><button class="btn-action btn-play" onclick="openSeriesModal('${safeTitle}')">📂 Fungura Seasons</button></div>
                        </div></div>`;
                }
                const delBtn = isAdmin ? `<button class="btn-action" style="background:#7f1d1d;color:white;max-width:36px;" onclick="deleteMedia('${m.id}')">🗑</button>` : '';
                return `<div class="card">
                    <div class="card-poster">${poster}</div>
                    <div class="card-body">
                        <span class="badge movie">${getCategoryLabel(m.type)}</span>
                        <div class="card-title">${m.title}</div>
                        <div class="card-sub">${m.creator} • 👁️ ${m.views || 0}</div>
                        <div class="card-actions">
                            <button class="btn-action btn-play" onclick="playItem('${m.id}')">▶ Reba</button>
                            <a href="${m.link}" target="_blank" class="btn-action btn-download" onclick="incrementView('${m.id}')">⬇ Download</a>
                            ${delBtn}
                        </div></div></div>`;
            }).join("");
        }
    }

    const allMusic = allMedia.filter(function(m) { return isMusicItem(m) && (m.title || "").toLowerCase().includes(search); });
    let filteredMusic = [];

    if (currentMusicCategory === "all") {
        filteredMusic = allMusic;
    } else if (currentMusicCategory === "trending" || currentMusicCategory === "popular" || currentMusicCategory === "top10") {
        const limit = currentMusicCategory === "top10" ? 10 : 15;
        filteredMusic = allMusic.slice().sort(function(a, b) { return (b.views || 0) - (a.views || 0); }).slice(0, limit);
    } else if (currentMusicCategory === "new") {
        filteredMusic = allMusic.slice(0, 15);
    } else if (currentMusicCategory === "audio_only") {
        filteredMusic = allMusic.filter(function(m) { return m.link && !m.videoLink; });
    } else if (currentMusicCategory === "video_only") {
        filteredMusic = allMusic.filter(function(m) { return !!m.videoLink; });
    } else {
        filteredMusic = allMusic.filter(function(m) { return m.type === "music_" + currentMusicCategory; });
    }

    window.currentMusicPlaylist = filteredMusic;

    if (musicGrid) {
        if (filteredMusic.length === 0) {
            musicGrid.innerHTML = '<p style="color:#9ca3af; font-size:14px;">Nta ndirimbo zibonetse muri iyi njyana.</p>';
        } else {
            musicGrid.innerHTML = filteredMusic.map(function(m, idx) {
                const poster = m.image ? '<img src="' + m.image + '" alt="">' : '🎵';
                const delBtn = isAdmin ? `<button class="btn-action" style="background:#7f1d1d;color:white;max-width:36px;" onclick="deleteMedia('${m.id}')">🗑</button>` : '';
                const rankTag = (currentMusicCategory === "top10" || currentMusicCategory === "trending") ? '#' + (idx + 1) + ' • ' : '';
                return `<div class="card">
                    <div class="card-poster" onclick="openSingleSong('${m.id}')" style="cursor:pointer;">${poster}</div>
                    <div class="card-body">
                        <span class="badge music">${rankTag}${getMusicLabel(m.type)}</span>
                        <div class="card-title" onclick="openSingleSong('${m.id}')" style="cursor:pointer;">${m.title}</div>
                        <div class="card-sub">${m.creator} • 🎧 ${m.views || 0}</div>
                        <div class="card-actions">
                            <button class="btn-action btn-play" onclick="playBoomSong('${m.id}')">▶ Umva</button>
                            <button class="btn-action btn-download" onclick="openSingleSong('${m.id}')">📄 Options</button>
                            ${delBtn}
                        </div></div></div>`;
            }).join("");
        }
    }
}

let activeSeriesTitle = "";
let activeSeason = "";

function openSeriesModal(seriesTitle) {
    activeSeriesTitle = seriesTitle;
    document.getElementById("seriesModalTitle").innerText = "📺 " + seriesTitle;
    const episodes = allMedia.filter(function(m) { return m.type === "series" && (m.title || "").trim().toLowerCase() === seriesTitle.trim().toLowerCase(); });

    const seasonsMap = {};
    episodes.forEach(function(e) { seasonsMap[e.season || "Season 1"] = true; });
    const seasons = Object.keys(seasonsMap);
    if (!seasons.includes(activeSeason)) activeSeason = seasons[0] || "Season 1";

    const tabsEl = document.getElementById("seasonTabs");
    tabsEl.innerHTML = seasons.map(function(s) {
        const safeS = s.replace(/'/g, "\\'");
        return `<button class="tab-btn ${s === activeSeason ? 'active' : ''}" onclick="selectSeriesSeason('${safeS}')">${s}</button>`;
    }).join("");

    const container = document.getElementById("episodesListContainer");
    const seasonEps = episodes.filter(function(e) { return (e.season || "Season 1") === activeSeason; }).reverse();

    container.innerHTML = seasonEps.map(function(ep) {

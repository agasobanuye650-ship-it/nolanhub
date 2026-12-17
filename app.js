const BASE_URL = "https://" + ["nolanhub", "default", "rtdb"].join("-") + "." + ["firebaseio", "com"].join(".");
const ADMIN_PASS = "NolanAdmin@2026";
const ADMIN_EMAIL = "agasobanuye650@gmail.com"
let allMedia = [];
let allNews = [];
let allComments = [];
let currentCategory = "all";
let currentMusicCategory = "all";
let currentInterpreter = "all";
let isAdmin = false;
let currentUser = JSON.parse(localStorage.getItem("nolanUser")) || JSON.parse(sessionStorage.getItem("nolanUser")) || null;
function showAuthMsg(msg, isOk) {
    const err = document.getElementById("authErr");
    const ok = document.getElementById("authOk");
    if (err) err.style.display = "none";
    if (ok) ok.style.display = "none";
    const target = isOk ? ok : err;
    if (target) { target.innerText = msg; target.style.display = "block"; }
}

function togglePassView(id) {
    const inp = document.getElementById(id);
    if (inp) inp.type = inp.type === "password" ? "text" : "password";
}

function toggleAuthMode(mode) {
    document.getElementById("loginBox").style.display = mode === "login" ? "block" : "none";
    document.getElementById("signupBox").style.display = mode === "signup" ? "block" : "none";
    document.getElementById("forgotBox").style.display = mode === "forgot" ? "block" : "none";
    const err = document.getElementById("authErr");
    const ok = document.getElementById("authOk");
    if (err) err.style.display = "none";
    if (ok) ok.style.display = "none";
}

function handleSignUp() {
    const name = document.getElementById("authRegName").value.trim();
    const contact = document.getElementById("authRegContact").value.trim().toLowerCase();
    const pass = document.getElementById("authRegPass").value.trim();
    const pin = document.getElementById("authRegPin").value.trim();
    if (!name || !contact || !pass || !pin) return showAuthMsg("Uzuza imyanya yose hamwe na PIN y'imibare 4!", false);

    fetch(BASE_URL + "/users.json").then(function(r) { return r.json(); }).then(function(data) {
        if (data) {
            const exists = Object.keys(data).some(function(k) { return (data[k].contact || "").toLowerCase() === contact; });
            if (exists) return showAuthMsg("Iyi imeyili cyangwa telefone isanzwe ifite konti! Kanda Injira.", false);
        }
        const newUser = { name: name, contact: contact, pass: pass, pin: pin, minutes: 0, joinedAt: new Date().toLocaleDateString("rw-RW") };
        fetch(BASE_URL + "/users.json", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newUser)
        }).then(function(r) { return r.json(); }).then(function(res) {
            newUser.id = res.name;
            currentUser = newUser;
            localStorage.setItem("nolanUser", JSON.stringify(currentUser));
            initUser();
        });
    }).catch(function() { showAuthMsg("Habayemo ikibazo cya internet. Ongera ugerageze.", false); });
}

function handleLogin() {
    const contact = document.getElementById("authLoginContact").value.trim().toLowerCase();
    const pass = document.getElementById("authLoginPass").value.trim();
    const remember = document.getElementById("rememberMe").checked;
    if (!contact || !pass) return showAuthMsg("Andika imeyili/telefone n'ijambo ry'ibanga!", false);

    fetch(BASE_URL + "/users.json").then(function(r) { return r.json(); }).then(function(data) {
        if (!data) return showAuthMsg("Nta konti ibonetse. Kanda Iyandikishe.", false);
        let found = null;
        Object.keys(data).forEach(function(k) {
            if ((data[k].contact || "").toLowerCase() === contact && data[k].pass === pass) {
                found = data[k];
                found.id = k;
            }
        });
        if (!found) return showAuthMsg("Imeyili/Telefone cyangwa Ijambo ry'ibanga si byo!", false);
        currentUser = found;
        if (remember) localStorage.setItem("nolanUser", JSON.stringify(currentUser));
        else sessionStorage.setItem("nolanUser", JSON.stringify(currentUser));
        initUser();
    }).catch(function() { showAuthMsg("Ikibazo cya internet. Ongera ugerageze.", false); });
}

function handleRestorePassword() {
    const contact = document.getElementById("forgotContact").value.trim().toLowerCase();
    const pin = document.getElementById("forgotPin").value.trim();
    const newPass = document.getElementById("forgotNewPass").value.trim();
    if (!contact || !pin || !newPass) return showAuthMsg("Uzuza imeyili/telefone, PIN, n'ijambo ry'ibanga rishya!", false);

    fetch(BASE_URL + "/users.json").then(function(r) { return r.json(); }).then(function(data) {
        if (!data) return showAuthMsg("Nta konti ibonetse.", false);
        let targetId = null;
        Object.keys(data).forEach(function(k) {
            if ((data[k].contact || "").toLowerCase() === contact && data[k].pin === pin) {
                targetId = k;
            }
        });
        if (!targetId) return showAuthMsg("Imeyili/Telefone cyangwa PIN y'imibare 4 ntibihura!", false);
        fetch(BASE_URL + "/users/" + targetId + ".json", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ pass: newPass })
        }).then(function() {
            toggleAuthMode("login");
            showAuthMsg("Ijambo ry'ibanga ryahinduwe neza! Injira ubu.", true);
        });
    });
}

function logoutUser() {
    if (confirm("Urashaka gusohoka muri konti yawe (Log Out)?")) {
        localStorage.removeItem("nolanUser");
        sessionStorage.removeItem("nolanUser");
        currentUser = null;
        location.reload();
    }
}

function initUser() {
    const gate = document.getElementById("authGate");
    const main = document.getElementById("mainApp");
    if (currentUser) {
        if (gate) gate.style.display = "none";
        if (main) main.style.display = "block";
                if (currentUser.contact === ADMIN_EMAIL.toLowerCase()) {
            isAdmin = true;
            document.getElementById("adminLoginBtn").style.display = "none";
            document.getElementById("uploadBtn").style.display = "inline-block";
            document.getElementById("newsBtn").style.display = "inline-block";
            document.getElementById("usersBtn").style.display = "inline-block";
        }

        const badge = document.getElementById("userBadge");
        if (badge) {
            badge.style.display = "inline-block";
            badge.innerText = "👤 " + currentUser.name + " (" + (currentUser.minutes || 0) + " min) • Log Out";
        }
        const cName = document.getElementById("commentName");
        if (cName && !cName.value) cName.value = currentUser.name;
    } else {
        } else {
            if (gate) gate.style.display = "none";
            if (main) main.style.display = "block";
            const badge = document.getElementById("userBadge");
            if (badge) {
                badge.style.display = "inline-block";
                badge.innerText = "👤 Sign In";
                badge.onclick = function() {
                    if (gate) gate.style.display = "flex";
                    if (main) main.style.display = "none";
                };
            }
        }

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
    const cachedMedia = JSON.parse(localStorage.getItem("nolanCacheMedia") || "null");
    if (cachedMedia && cachedMedia.length) {
        allMedia = cachedMedia;
        renderTop10();
        renderMedia();
    }
    fetch(BASE_URL + "/media.json")
        .then(function(r) { return r.json(); })
        .then(function(data) {
            allMedia = data ? Object.keys(data).map(function(k) { return Object.assign({ id: k }, data[k]); }).reverse() : [];
            try { localStorage.setItem("nolanCacheMedia", JSON.stringify(allMedia)); } catch(e) {}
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
 <button class="cat-btn active" onclick="filterNews('all', this)">📰 All</button>
<button class="cat-btn" onclick="filterNews('showbiz_rw', this)">🇷🇼 Rwandan Showbiz</button>
<button class="cat-btn" onclick="filterNews('foreign_ent', this)">🌍 International News</button>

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
            const matchSearch = (m.title || "").toLowerCase().includes(search) || (m.creator || "").toLowerCase().includes(search);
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
    if (search) {
        filteredMusic = filteredMusic.filter(function(m) {
            return (m.title || "").toLowerCase().includes(search) || (m.creator || "").toLowerCase().includes(search);
        });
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
                        <button class="btn-action btn-play" onclick="openSingleSong('${m.id}')">▶ Listen / Watch</button>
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
        const delBtn = isAdmin ? '<button class="btn-action" style="background:#7f1d1d;color:white;padding:6px 10px;" onclick="closeModal(\'seriesModal\'); deleteMedia(\'' + ep.id + '\')">🗑</button>' : '';
        return '<div style="background:#0b0c10; border:1px solid #262936; padding:10px; border-radius:8px; display:flex; justify-content:space-between; align-items:center; gap:8px;">' +
            '<div><div style="font-weight:bold; font-size:14px;">' + (ep.episode || 'Episode') + '</div>' +
            '<div style="font-size:11px; color:#9ca3af;">' + ep.creator + ' • 👁️ ' + (ep.views || 0) + '</div></div>' +
            '<div style="display:flex; gap:6px;">' +
                '<button class="btn-action btn-play" style="padding:6px 12px;" onclick="closeModal(\'seriesModal\'); playItem(\'' + ep.id + '\')">▶ Reba</button>' +
                '<a href="' + ep.link + '" target="_blank" class="btn-action btn-download" style="padding:6px 10px;" onclick="incrementView(\'' + ep.id + '\')">⬇</a>' +
                delBtn +
            '</div></div>';
    }).join("");

    openModal("seriesModal");
}

function selectSeriesSeason(seasonName) {
    activeSeason = seasonName;
    openSeriesModal(activeSeriesTitle);
}

function incrementView(id) {
    const item = allMedia.find(function(m) { return m.id === id; });
    if (!item) return;
    item.views = (item.views || 0) + 1;
    fetch(BASE_URL + "/media/" + id + ".json", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ views: item.views })
    }).catch(function() {});
}

function playItem(id) {
    const item = allMedia.find(function(m) { return m.id === id; });
    if (!item) return;
    incrementView(id);

    let recentIds = JSON.parse(localStorage.getItem("nolanRecentWatched")) || new Array();
    recentIds = [id].concat(recentIds.filter(function(x) { return x !== id; })).slice(0, 15);
    localStorage.setItem("nolanRecentWatched", JSON.stringify(recentIds));

   openCustomVideoPlayer(item.title, item.link);
}

function openSingleSong(id) {
    const song = allMedia.find(function(m) { return m.id === id; });
    if (!song) return;

    let modal = document.getElementById("singleSongModal");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "singleSongModal";
        modal.className = "modal";
        modal.innerHTML = '<div class="modal-content" style="text-align:center;max-width:400px;">' +
            '<img id="ssCover" class="single-song-cover" src="" alt="" style="width:160px;height:160px;border-radius:12px;object-fit:cover;margin:0 auto 12px;display:block;border:2px solid #1db954;">' +
            '<h2 id="ssTitle" style="margin-bottom:4px;"></h2>' +
            '<p id="ssArtist" style="color:#9ca3af;font-size:13px;margin-bottom:6px;"></p>' +
            '<span id="ssGenre" class="badge music"></span>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px;">' +
                '<button class="btn-action" style="background:#1db954;color:black;" id="ssPlayAudioBtn">▶ Play Audio</button>' +
                '<a href="#" target="_blank" class="btn-action btn-download" id="ssDownloadMp3Btn">⬇ Download MP3</a>' +
                '<button class="btn-action btn-play" id="ssWatchVideoBtn">🎬 Watch Video</button>' +
                '<a href="#" target="_blank" class="btn-action" style="background:#2563eb;color:white;" id="ssDownloadMp4Btn">⬇ Download MP4</a>' +
            '</div>' +
            '<div class="modal-btns" style="justify-content:center;margin-top:16px;">' +
                '<button class="btn-action btn-save" style="max-width:120px;" onclick="closeModal(\'singleSongModal\')">Funga</button>' +
            '</div></div>';
        document.body.appendChild(modal);
    }

    document.getElementById("ssCover").src = song.image || "https://placeholder.com";
    document.getElementById("ssTitle").innerText = song.title;
    document.getElementById("ssArtist").innerText = song.creator;
    document.getElementById("ssGenre").innerText = getMusicLabel(song.type);

      const mediaUrl = song.videoLink || song.link;
    document.getElementById("ssPlayAudioBtn").onclick = function() {
        closeModal("singleSongModal");
        incrementView(song.id);
        openCustomVideoPlayer("🎵 " + song.title + " - " + song.creator, mediaUrl, song.image, true);
    };
    document.getElementById("ssDownloadMp3Btn").href = mediaUrl || "#";
    document.getElementById("ssDownloadMp3Btn").onclick = function() { incrementView(song.id); };

    document.getElementById("ssWatchVideoBtn").onclick = function() {
        closeModal("singleSongModal");
        incrementView(song.id);
        openCustomVideoPlayer("🎬 " + song.title + " - " + song.creator, mediaUrl, song.image, false);
    };
    document.getElementById("ssDownloadMp4Btn").href = mediaUrl || "#";
    document.getElementById("ssDownloadMp4Btn").onclick = function() { incrementView(song.id); };

    modal.style.display = "flex";
}


let currentBoomSongId = null;
    function playBoomSong(id) {
    const song = allMedia.find(function(m) { return m.id === id; });
    if (!song) return;
    incrementView(id);
  openCustomVideoPlayer("🎵 " + song.title + " - " + song.creator, song.link, song.image, true);
}
function toggleBoomPlay() {
    const audio = document.getElementById("mainAudioElement");
    const btn = document.getElementById("boomPlayPauseBtn");
    if (audio.paused) {
        audio.play();
        btn.innerText = "⏸";
    } else {
        audio.pause();
        btn.innerText = "▶";
    }
}

function playNextSong() {
    const list = window.currentMusicPlaylist || new Array();
    if (list.length === 0) return;
    const idx = list.findIndex(function(s) { return s.id === currentBoomSongId; });
    const nextIdx = (idx + 1) % list.length;
    playBoomSong(list[nextIdx].id);
}

function playPrevSong() {
    const list = window.currentMusicPlaylist || new Array();
    if (list.length === 0) return;
    const idx = list.findIndex(function(s) { return s.id === currentBoomSongId; });
    const prevIdx = (idx - 1 + list.length) % list.length;
    playBoomSong(list[prevIdx].id);
}

function formatTime(sec) {
    if (!sec || isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
}

function updateBoomProgress() {
    const audio = document.getElementById("mainAudioElement");
    const bar = document.getElementById("boomProgressBar");
    if (!audio || !bar) return;
    if (audio.duration) {
        bar.value = (audio.currentTime / audio.duration) * 100;
        document.getElementById("boomCurrentTime").innerText = formatTime(audio.currentTime);
        document.getElementById("boomDuration").innerText = formatTime(audio.duration);
    }
}

function seekBoomAudio(val) {
    const audio = document.getElementById("mainAudioElement");
    if (audio && audio.duration) {
        audio.currentTime = (val / 100) * audio.duration;
    }
}

function closeBoomPlayer() {
    const audio = document.getElementById("mainAudioElement");
    if (audio) audio.pause();
    document.getElementById("boomPlayer").style.display = "none";
}

let currentNewsCategory = "all";

function filterNews(cat, btn) {
    currentNewsCategory = cat;
    document.querySelectorAll(".news-tab").forEach(function(b) { b.classList.remove("active"); });
    if (btn) btn.classList.add("active");
    renderNews();
}

function getNewsCatLabel(cat) {
    const map = {
        showbiz_rw: "🇷🇼 SHOWBIZ NYARWANDA",
        foreign_ent: "🌍 IMYIDAGADURO YO HANZE",
        events: "🎤 EVENTS & CONCERTS"
    };
    return map[cat] || "📰 IMYIDAGADURO";
}

function addNews() {
    const category = document.getElementById("newsCategory") ? document.getElementById("newsCategory").value : "showbiz_rw";
    const title = document.getElementById("newsTitle").value.trim();
    const image = document.getElementById("newsImage") ? document.getElementById("newsImage").value.trim() : "";
    const video = document.getElementById("newsVideo") ? document.getElementById("newsVideo").value.trim() : "";
    const body = document.getElementById("newsBody").value.trim();

    if (!title || !body) return alert("Uzuza umutwe n'inkuru!");

    const item = {
        category: category,
        title: title,
        image: image,
        video: video,
        body: body,
        views: 0,
        date: new Date().toLocaleDateString("rw-RW"),
        createdAt: Date.now()
    };

    fetch(BASE_URL + "/news.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
    }).then(function() {
        closeModal("newsModal");
        document.getElementById("newsTitle").value = "";
        if (document.getElementById("newsImage")) document.getElementById("newsImage").value = "";
        if (document.getElementById("newsVideo")) document.getElementById("newsVideo").value = "";
        document.getElementById("newsBody").value = "";
        loadAllData();
    });
}

function deleteNews(id) {
    if (!confirm("Usibe iyi nkuru?")) return;
    fetch(BASE_URL + "/news/" + id + ".json", { method: "DELETE" }).then(function() { loadAllData(); });
}

function renderNews() {
    const heroGrid = document.getElementById("newsHeroGrid");
    const grid = document.getElementById("newsGrid");
    const popList = document.getElementById("popularNewsList");

    if (heroGrid) {
        if (allNews.length === 0) {
            heroGrid.innerHTML = "";
        } else {
            const mainN = allNews[0];
            const side1 = allNews[1];
            const side2 = allNews[2];
            const mainImg = mainN.image ? '<img src="' + mainN.image + '" alt="">' : '';

            let sideHtml = "";
            if (side1 || side2) {
                sideHtml = '<div class="hero-side-col">';
                [side1, side2].forEach(function(sn) {
                    if (!sn) return;
                    const sImg = sn.image ? '<img src="' + sn.image + '" alt="">' : '';
                    sideHtml += '<div class="hero-side-card" onclick="openArticle(\'' + sn.id + '\')">' + sImg +
                        '<div class="hero-overlay" style="padding:12px;">' +
                            '<span class="badge" style="background:#e50914;color:white;">🔥 HOT</span>' +
                            '<div style="font-weight:bold;font-size:14px;line-height:1.3;">' + sn.title + '</div>' +
                            '<div style="font-size:11px;color:#d1d5db;margin-top:4px;">' + (sn.date || "") + '</div>' +
                        '</div></div>';
                });
                sideHtml += '</div>';
            }

            heroGrid.innerHTML = '<div class="hero-main-card" onclick="openArticle(\'' + mainN.id + '\')">' + mainImg +
                '<div class="hero-overlay">' +
                    '<span class="badge" style="background:#f59e0b;color:black;">⚡ BREAKING NEWS</span>' +
                    '<h2 style="font-size:20px;line-height:1.3;margin:4px 0;">' + mainN.title + '</h2>' +
                    '<div style="font-size:12px;color:#d1d5db;">' + getNewsCatLabel(mainN.category) + ' • ' + (mainN.date || "") + ' • 👁️ ' + (mainN.views || 0) + '</div>' +
                '</div></div>' + sideHtml;
        }
    }

    const filteredNews = currentNewsCategory === "all"
        ? allNews
        : allNews.filter(function(n) { return n.category === currentNewsCategory; });

    if (grid) {
        if (filteredNews.length === 0) {
            grid.innerHTML = '<p style="color:#9ca3af;font-size:14px;">Nta nkuru zibonetse muri iki cyiciro.</p>';
        } else {
            grid.innerHTML = filteredNews.map(function(n) {
                const thumb = n.image
                    ? '<img src="' + n.image + '" class="latest-thumb" alt="">'
                    : '<div class="latest-thumb" style="display:flex;align-items:center;justify-content:center;font-size:28px;">📰</div>';
                const delBtn = isAdmin ? '<button class="btn-action" style="background:#7f1d1d;color:white;max-width:60px;margin-top:6px;" onclick="event.stopPropagation(); deleteNews(\'' + n.id + '\')">Siba</button>' : '';
                return '<div class="latest-news-item" onclick="openArticle(\'' + n.id + '\')">' +
                    thumb +
                    '<div style="flex:1;">' +
                        '<span class="badge" style="background:rgba(245,158,11,0.15);color:#f59e0b;margin-bottom:4px;">' + getNewsCatLabel(n.category) + '</span>' +
                        '<div style="font-weight:bold;font-size:15px;margin-bottom:4px;line-height:1.3;">' + n.title + '</div>' +
                        '<div style="font-size:11px;color:#9ca3af;">🕒 ' + (n.date || "") + ' • 👁️ ' + (n.views || 0) + ' views</div>' +
                        delBtn +
                    '</div></div>';
            }).join("");
        }
    }

    if (popList) {
        const top5 = allNews.slice().sort(function(a, b) { return (b.views || 0) - (a.views || 0); }).slice(0, 5);
        popList.innerHTML = top5.length === 0
            ? '<p style="color:#9ca3af;font-size:12px;">Nta nkuru ziraboneka.</p>'
            : top5.map(function(n, i) {
                return '<div class="pop-item" onclick="openArticle(\'' + n.id + '\')">' +
                    '<div class="pop-rank">#' + (i + 1) + '</div>' +
                    '<div>' +
                        '<div style="font-weight:bold;font-size:13px;line-height:1.3;">' + n.title + '</div>' +
                        '<div style="font-size:11px;color:#9ca3af;">👁️ ' + (n.views || 0) + ' views</div>' +
                    '</div></div>';
            }).join("");
    }
}
function getYoutubeEmbed(url) {
    if (!url) return "";
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
        return "https://youtube.com" + match[2];
    }
    return "";
}

function openArticle(id) {
    const art = allNews.find(function(n) { return n.id === id; });
    if (!art) return;

    art.views = (art.views || 0) + 1;
    fetch(BASE_URL + "/news/" + id + ".json", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ views: art.views })
    }).catch(function() {});

    let oldModal = document.getElementById("singleArticleModal");
    if (oldModal) oldModal.remove();

    const paragraphs = (art.body || "").split("\n").filter(function(p) { return p.trim() !== ""; }).map(function(p) {
        return '<p style="margin-bottom:12px;line-height:1.6;color:#e5e7eb;font-size:14px;">' + p + '</p>';
    }).join("");

    let mediaHtml = "";
    if (art.video) {
        const yt = getYoutubeEmbed(art.video);
        if (yt) {
            mediaHtml = '<div style="margin:14px 0;border-radius:10px;overflow:hidden;"><iframe width="100%" height="230" src="' + yt + '" frameborder="0" allowfullscreen></iframe></div>';
        } else {
            mediaHtml = '<div style="margin:14px 0;"><video controls style="width:100%;border-radius:10px;max-height:260px;" src="' + art.video + '"></video></div>';
        }
    }

    const shareText = encodeURIComponent(art.title + " - Soma inkuru yose kuri NolanHub: " + window.location.href);
    const shareUrl = encodeURIComponent(window.location.href);

    const modal = document.createElement("div");
    modal.id = "singleArticleModal";
    modal.className = "modal";
    modal.style.zIndex = "9999";
    modal.innerHTML = '<div class="modal-content" style="max-width:560px;max-height:88vh;overflow-y:auto;">' +
        '<span class="badge" style="background:#f59e0b;color:black;">' + getNewsCatLabel(art.category) + '</span>' +
        '<h2 style="font-size:20px;line-height:1.35;margin:8px 0;">' + art.title + '</h2>' +
        '<div style="font-size:12px;color:#9ca3af;margin-bottom:12px;">🕒 ' + (art.date || "") + ' • 👁️ ' + art.views + ' views</div>' +
        (art.image ? '<img src="' + art.image + '" style="width:100%;max-height:280px;object-fit:cover;border-radius:10px;margin-bottom:14px;" alt="">' : '') +
        '<div>' + paragraphs + '</div>' +
        mediaHtml +
        '<div style="border-top:1px solid #262936;padding-top:12px;margin-top:14px;">' +
            '<div style="font-size:12px;font-weight:bold;color:#9ca3af;">📲 Share on:</div>' +
            '<div class="share-row">' +
                '<a href="https://whatsapp.com' + shareText + '" target="_blank" class="share-btn" style="background:#25D366;">WhatsApp</a>' +
                '<a href="https://facebook.com' + shareUrl + '" target="_blank" class="share-btn" style="background:#1877F2;">Facebook</a>' +
                '<button class="share-btn" style="background:#374151;" onclick="navigator.clipboard.writeText(window.location.href); alert(\'Link yakoporowe!\');">🔗 Copy Link</button>' +
            '</div>' +
        '</div>' +
        '<div style="border-top:1px solid #262936;padding-top:12px;margin-top:10px;">' +
            '<h4 style="font-size:14px;margin-bottom:8px;">💬 Ibitekerezo kuri iyi nkuru</h4>' +
            '<div style="display:flex;gap:6px;margin-bottom:10px;">' +
                '<input type="text" id="artCommentInput" placeholder="Andika igitekerezo cyawe..." style="flex:1;padding:8px;border-radius:6px;border:1px solid #333;background:#0b0c10;color:white;">' +
                '<button class="btn-action" style="background:var(--accent);color:black;max-width:90px;" onclick="addArticleComment(\'' + art.id + '\')">Ohereza</button>' +
            '</div>' +
            '<div id="artCommentsBox" style="display:flex;flex-direction:column;gap:8px;max-height:180px;overflow-y:auto;"></div>' +
        '</div>' +
        '<div class="modal-btns" style="margin-top:14px;">' +
            '<button class="btn-action btn-save" onclick="closeModal(\'singleArticleModal\')">Funga Inkuru</button>' +
        '</div></div>';

    document.body.appendChild(modal);
    modal.style.display = "flex";
    loadArticleComments(art.id);
}

function addArticleComment(artId) {
    const input = document.getElementById("artCommentInput");
    const text = input ? input.value.trim() : "";
    if (!text) return alert("Andika igitekerezo!");
    const author = (currentUser && currentUser.name) ? currentUser.name : "Umukunzi wa NolanHub";

    fetch(BASE_URL + "/newsComments/" + artId + ".json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: author, text: text, createdAt: Date.now() })
    }).then(function() {
        input.value = "";
        loadArticleComments(artId);
    });
}

function loadArticleComments(artId) {
    const box = document.getElementById("artCommentsBox");
    if (!box) return;
    fetch(BASE_URL + "/newsComments/" + artId + ".json")
        .then(function(r) { return r.json(); })
        .then(function(data) {
            if (!data) {
                box.innerHTML = '<p style="color:#9ca3af;font-size:12px;">Ba uwa mbere gutanga igitekerezo kuri iyi nkuru!</p>';
                return;
            }
            const list = Object.values(data).reverse();
            box.innerHTML = list.map(function(c) {
                return '<div style="background:#0b0c10;padding:8px;border-radius:6px;border:1px solid #262936;">' +
                    '<div style="font-weight:bold;font-size:12px;color:#1db954;">' + c.name + '</div>' +
                    '<div style="font-size:13px;color:#e5e7eb;margin-top:2px;">' + c.text + '</div>' +
                '</div>';
            }).join("");
        });
}

function addComment() {
    const name = document.getElementById("commentName").value.trim();
    const text = document.getElementById("commentText").value.trim();
    if (!name || !text) return alert("Andika izina n'igitekerezo!");
    fetch(BASE_URL + "/comments.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, text: text, createdAt: Date.now() })
    }).then(function() {
        document.getElementById("commentText").value = "";
        loadAllData();
    });
}

function deleteComment(id) {
    fetch(BASE_URL + "/comments/" + id + ".json", { method: "DELETE" }).then(function() { loadAllData(); });
}

function renderComments() {
    const list = document.getElementById("commentsList");
    if (!list) return;
    list.innerHTML = allComments.map(function(c) {
        const delBtn = isAdmin ? '<button class="btn-action" style="background:#7f1d1d;color:white;max-width:60px;" onclick="deleteComment(\'' + c.id + '\')">Siba</button>' : '';
        return '<div class="comment-item"><div><div class="comment-author">' + c.name + '</div><div class="comment-text">' + c.text + '</div></div>' + delBtn + '</div>';
    }).join("");
}

function openUsersModal() {
    const container = document.getElementById("usersListContainer");
    container.innerHTML = "Tegereza...";
    openModal("usersModal");
    fetch(BASE_URL + "/users.json")
        .then(function(r) { return r.json(); })
        .then(function(data) {
            if (!data) { container.innerHTML = "Nta banyamuryango baraboneka."; return; }
            const users = Object.values(data).sort(function(a, b) { return (b.minutes || 0) - (a.minutes || 0); });
            container.innerHTML = users.map(function(u) {
                return '<div class="user-row"><div><strong>' + u.name + '</strong><br><span style="color:#9ca3af;font-size:11px;">' + (u.contact || "") + '</span></div>' +
                    '<div style="color:#34d399;font-weight:bold;">' + (u.minutes || 0) + ' min</div></div>';
            }).join("");
        });
}
function openCustomVideoPlayer(title, url, coverImg, isAudio) {
    if (!url || url === "#") return alert("Link ntirashyirwaho!");
    const modal = document.getElementById("customVideoModal");
    const vid = document.getElementById("vpNativeVideo");
    const ifr = document.getElementById("vpIframe");
    const wrap = document.getElementById("vpFrameWrap");
    document.getElementById("vpTitle").innerText = title || "NolanHub Player";

    vid.pause();
    vid.style.display = "none";
    ifr.style.display = "none";
    ifr.src = "";

    let audioArt = document.getElementById("vpAudioCoverBox");
    if (!audioArt) {
        audioArt = document.createElement("div");
        audioArt.id = "vpAudioCoverBox";
        audioArt.style.cssText = "display:none; flex-direction:column; align-items:center; justify-content:center; padding:24px 15px 10px; background:radial-gradient(circle, #1f2433 0%, #0b0c10 100%);";
               audioArt.innerHTML = '<img id="vpAudioImg" src="" style="width:165px; height:165px; border-radius:16px; object-fit:cover; box-shadow:0 10px 30px rgba(229,9,20,0.4); border:2px solid #e50914; margin-bottom:10px;"><span style="color:#1db954; font-size:12px; font-weight:bold; margin-bottom:12px;">🎵 NOW PLAYING AUDIO</span><div style="display:flex; align-items:center; gap:18px; margin-bottom:6px;"><button onclick="vpNavSong(-1)" style="background:#1f222e; color:#fff; border:1px solid #333; width:40px; height:40px; border-radius:50%; cursor:pointer; font-size:16px;">⏮</button><button onclick="vpToggleAudioPlay()" id="vpBigPlayBtn" style="background:#e50914; color:#fff; border:none; width:50px; height:50px; border-radius:50%; cursor:pointer; font-size:20px; box-shadow:0 4px 15px rgba(229,9,20,0.6);">⏸</button><button onclick="vpNavSong(1)" style="background:#1f222e; color:#fff; border:1px solid #333; width:40px; height:40px; border-radius:50%; cursor:pointer; font-size:16px;">⏭</button></div>';
        wrap.parentNode.insertBefore(audioArt, wrap);
    }

    let nativeAudio = document.getElementById("vpNativeAudio");
    if (!nativeAudio) {
        nativeAudio = document.createElement("audio");
        nativeAudio.id = "vpNativeAudio";
        nativeAudio.controls = true;
        nativeAudio.style.cssText = "width:92%; margin:10px auto; display:none;";
        wrap.appendChild(nativeAudio);
    }
    nativeAudio.pause();
    nativeAudio.style.display = "none";

    if (isAudio) {
        audioArt.style.display = "flex";
        document.getElementById("vpAudioImg").src = coverImg || "https://placeholder.com";
        wrap.style.aspectRatio = "auto";
        wrap.style.height = "75px";
        document.getElementById("vpQualityBadge").innerText = "HQ AUDIO";
        document.getElementById("vpQualityBadge").style.background = "#1db954";
        document.getElementById("vpQualityBadge").style.color = "#000";

        let audioUrl = url.replace("dl=0", "raw=1");
        nativeAudio.src = audioUrl;
        nativeAudio.style.display = "block";
        nativeAudio.play().catch(function() {});
        modal.style.display = "flex";
        return;


} else {
        audioArt.style.display = "none";
        wrap.style.aspectRatio = "16/9";
        wrap.style.height = "auto";
                 wrap.style.overflow = "hidden";
     ifr.style.cssText = "width:100%; height:100%; margin-top:0; border:none; display:block;";
        document.getElementById("vpQualityBadge").innerText = "1080p HD";
        document.getElementById("vpQualityBadge").style.background = "#e50914";
        document.getElementById("vpQualityBadge").style.color = "#fff";
    }

    const gMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
    if (gMatch && gMatch[1]) {
        ifr.src = "https://" + ["drive", "google", "com"].join(".") + "/file/d/" + gMatch[1] + "/preview";
        ifr.style.display = "block";
    } else if (url.indexOf("youtube.com") !== -1 || url.indexOf("youtu.be") !== -1) {
        let ytId = "";
        if (url.indexOf("v=") !== -1) ytId = url.split("v=")[1].split("&")[0];
        else if (url.indexOf("youtu.be/") !== -1) ytId = url.split("youtu.be/")[1].split("?")[0];
        ifr.src = "https://www." + ["youtube", "com"].join(".") + "/embed/" + ytId + "?autoplay=1";
        ifr.style.display = "block";
    } else {
        vid.src = url;
        vid.style.display = "block";
        vid.play();
    }
    modal.style.display = "flex";
}


function closeCustomVideoPlayer() {
    const modal = document.getElementById("customVideoModal");
    const vid = document.getElementById("vpNativeVideo");
    const ifr = document.getElementById("vpIframe");
    vid.pause();
    vid.src = "";
    ifr.src = "";
    modal.style.display = "none";
}

function toggleVpQualityMenu() {
    const m = document.getElementById("vpQualityMenu");
    m.style.display = m.style.display === "block" ? "none" : "block";
}

function setVpQuality(q) {
    document.getElementById("vpQualityBadge").innerText = q;
    document.getElementById("vpQualityMenu").style.display = "none";
}

function toggleVpCC() {
    const cc = document.getElementById("vpSubtitleOverlay");
    const btn = document.getElementById("vpCCBtn");
    const active = cc.style.display === "block";
    cc.style.display = active ? "none" : "block";
    btn.style.color = active ? "#9ca3af" : "#1db954";
}

function toggleVpFullscreen() {
    const wrap = document.getElementById("vpFrameWrap");
    if (wrap.requestFullscreen) wrap.requestFullscreen();
    else if (wrap.webkitRequestFullscreen) wrap.webkitRequestFullscreen();
}
function vpToggleAudioPlay() {
    const aud = document.getElementById("vpNativeAudio");
    const btn = document.getElementById("vpBigPlayBtn");
    if (!aud) return;
    if (aud.paused) {
        aud.play();
        if (btn) btn.innerText = "⏸";
    } else {
        aud.pause();
        if (btn) btn.innerText = "▶";
    }
}

function vpNavSong(dir) {
    const songs = allMedia.filter(function(m) { return (m.type || "").indexOf("music") === 0; });
    if (!songs.length) return;
    const curTitle = document.getElementById("vpTitle").innerText;
    let idx = songs.findIndex(function(s) { return curTitle.indexOf(s.title) !== -1; });
    idx = (idx + dir + songs.length) % songs.length;
    const nextSong = songs[idx];
    incrementView(nextSong.id);
    openCustomVideoPlayer("🎵 " + nextSong.title + " - " + nextSong.creator, nextSong.link, nextSong.image, true);
}

initUser();
loadAllData();

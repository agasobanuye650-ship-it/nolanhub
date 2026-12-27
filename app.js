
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
    if (confirm("Are you sure you want to log out?")) {
        localStorage.removeItem("nolanUser");
        sessionStorage.removeItem("nolanUser");
        sessionStorage.setItem("justLoggedOut", "true");
        currentUser = null;
        location.reload();
    }
}


function initUser() {
    const gate = document.getElementById("authGate");
    const main = document.getElementById("mainApp");
    const badge = document.getElementById("userBadge");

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
        if (badge) {
            const firstName = (currentUser.name || "User").trim().split(/\s+/)[0];
            badge.style.display = "inline-flex";
            badge.innerText = "👤 " + firstName + " ⌄";
            badge.onclick = function(e) { e.stopPropagation(); if (typeof toggleProfileDropdown === "function") toggleProfileDropdown(e); };
        }
        const cName = document.getElementById("commentName");
        if (cName && !cName.value) cName.value = currentUser.name;
        } else {
        if (sessionStorage.getItem("justLoggedOut") === "true") {
            sessionStorage.removeItem("justLoggedOut");
            if (gate) gate.style.display = "flex";
            if (main) main.style.display = "none";
            return;
        }
        if (gate) gate.style.display = "none";
        if (main) main.style.display = "block";
        if (badge) {
            badge.style.display = "inline-flex";
            badge.innerText = "👤 Sign In ⌄";
            badge.onclick = function(e) { e.stopPropagation(); if (typeof toggleProfileDropdown === "function") toggleProfileDropdown(e); };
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
    document.querySelectorAll("#movieCatBar .cat-btn, .tab-btn:not(.music-tab)").forEach(function(b) { b.classList.remove("active"); });
    if (btn) btn.classList.add("active");
    renderMedia();
}
window.filterMedia = filterCategory;
function filterMusic(cat, btn) {
    currentMusicCategory = cat;
    document.querySelectorAll("#musicCatBar .cat-btn, .music-tab").forEach(function(b) { b.classList.remove("active"); });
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
        const baseImg = "https://agasobanuye650-ship-it." + "github.io/nolanhub/";
        const interpPhotos = {
            "rocky kimomo": baseImg + "rocky.jpg",
            "junior giti": baseImg + "junior%20giti.jpg",
            "sankara da premier": baseImg + "sankara%20da%20premier.jpg",
            "gaheza simba": baseImg + "gaheza.jpg",
            "pk": baseImg + "pk.jpg"
        };

        const names = Object.keys(interpCounts);
        let html = '<div class="interp-card ' + (currentInterpreter === "all" ? "active" : "") + '" onclick="selectInterpreter(\'all\')">' +
            '<div class="interp-avatar">🎬</div>' +
            '<div style="display:flex;flex-direction:column;">' +
                '<div class="interp-name" style="font-weight:800;font-size:13.5px;color:#fff;">All</div>' +
                '<div class="interp-count" style="font-size:11px;color:#9ca3af;">' + allMoviesOnly.length + ' Films</div>' +
            '</div>' +
        '</div>';

        names.forEach(function(name) {
            const safeN = name.replace(/'/g, "\\'");
            const initial = name.charAt(0).toUpperCase();
            const photoUrl = interpPhotos[name.trim().toLowerCase()];
            const avatarHtml = photoUrl
                ? '<img src="' + photoUrl + '" alt="' + name + '" onerror="this.parentElement.innerHTML=\'' + initial + '\'">'
                : initial;

            html += '<div class="interp-card ' + (currentInterpreter === name ? "active" : "") + '" onclick="selectInterpreter(\'' + safeN + '\')">' +
                '<div class="interp-avatar">' + avatarHtml + '</div>' +
                '<div style="display:flex;flex-direction:column;">' +
                    '<div class="interp-name" style="font-weight:800;font-size:13.5px;color:#fff;">' + name + '</div>' +
                    '<div class="interp-count" style="font-size:11px;color:#9ca3af;">' + interpCounts[name] + ' Films</div>' +
                '</div>' +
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
        document.body.appendChild(modal);
    }
    const vidUrl = song.videoLink || song.link || "";
    const audUrl = song.link || "";
    const hasSeparateVideo = Boolean(song.videoLink && song.videoLink !== song.link);

    modal.innerHTML = [
        '<div class="modal-content" style="text-align:center; max-width:420px; width:92%; background:#12141c; border:1px solid rgba(255,255,255,0.14); border-radius:18px; padding:22px;">',
        '  <img id="ssCover" src="' + (song.image || 'https://placeholder.com') + '" alt="" style="width:170px; height:170px; border-radius:14px; object-fit:cover; margin:0 auto 12px; display:block; box-shadow:0 10px 28px rgba(0,0,0,0.75);">',
        '  <h2 style="margin:0 0 4px; font-size:20px; font-weight:900; color:#fff;">' + (song.title || 'Song') + '</h2>',
        '  <p style="color:#9ca3af; font-size:13.5px; margin:0 0 8px;">' + (song.creator || 'Artist') + '</p>',
        '  <span class="badge music" style="display:inline-block; margin-bottom:14px;">' + getMusicLabel(song.type) + '</span>',
        '  <div id="ssInlinePlayer" style="display:none; margin-bottom:14px; border-radius:12px; overflow:hidden; background:#08090c; border:1px solid rgba(255,255,255,0.1);"></div>',
        '  <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:8px;">',
        '    <button id="ssPlayAudioBtn" style="background:#1db954; color:#000; border:none; border-radius:10px; padding:11px 10px; font-size:13px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; width:100%;">▶ Play Audio</button>',
        '    <a id="ssDownloadMp3Btn" href="' + (audUrl || '#') + '" target="_blank" style="background:#1f2433; color:#fff; border:1px solid rgba(255,255,255,0.15); border-radius:10px; padding:11px 10px; font-size:13px; font-weight:700; text-decoration:none; display:flex; align-items:center; justify-content:center; gap:6px; width:100%; box-sizing:border-box;">⬇ Download MP3</a>',
        '    <button id="ssWatchVideoBtn" style="background:#e50914; color:#fff; border:none; border-radius:10px; padding:11px 10px; font-size:13px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; width:100%;">🎬 Watch Video</button>',
        '    <a id="ssDownloadMp4Btn" href="' + (vidUrl || '#') + '" target="_blank" style="background:#2563eb; color:#fff; border:none; border-radius:10px; padding:11px 10px; font-size:13px; font-weight:700; text-decoration:none; display:flex; align-items:center; justify-content:center; gap:6px; width:100%; box-sizing:border-box;">⬇ Download MP4</a>',
        '  </div>',
        '  <div style="margin-top:16px;">',
        '    <button onclick="document.getElementById(\'ssInlinePlayer\').innerHTML=\'\'; closeModal(\'singleSongModal\');" style="background:#dc2626; color:#fff; border:none; border-radius:10px; padding:10px 28px; font-size:13.5px; font-weight:800; cursor:pointer; width:100%;">Close</button>',
        '  </div>',
        '</div>'
    ].join("");

    // Play Audio imbere muri NolanHub (ntibifungukire hanze muri Drive)
    document.getElementById("ssPlayAudioBtn").onclick = function() {
        incrementView(song.id);
        var pBox = document.getElementById("ssInlinePlayer");
        pBox.style.display = "block";
        var driveMatch = audUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) || audUrl.match(/id=([a-zA-Z0-9_-]+)/);
        if (driveMatch && driveMatch[1]) {
            pBox.innerHTML = '<iframe src="https://google.com' + driveMatch[1] + '/preview" style="width:100%; height:82px; border:none;" allow="autoplay"></iframe>';
        } else {
            pBox.innerHTML = '<audio controls autoplay style="width:100%; height:44px; outline:none;"><source src="' + audUrl + '"></audio>';
        }
    };

    // Watch Video imbere muri NolanHub (ntibifungukire hanze muri Drive)
    document.getElementById("ssWatchVideoBtn").onclick = function() {
        document.getElementById("ssInlinePlayer").innerHTML = "";
        closeModal("singleSongModal");
        incrementView(song.id);
        openCustomVideoPlayer(song.title + (hasSeparateVideo ? " (Official Video)" : ""), vidUrl);
    };

    document.getElementById("ssDownloadMp3Btn").onclick = function() { incrementView(song.id); };
    document.getElementById("ssDownloadMp4Btn").onclick = function() { incrementView(song.id); };
    modal.style.display = "flex";
}

let currentBoomSongId = null;
function playBoomSong(id) {
    const song = allMedia.find(function(m) { return m.id === id; });
    if (!song) return;
    currentBoomSongId = id;
    incrementView(id);
    document.getElementById("boomThumb").src = song.image || "https://placeholder.com";
    document.getElementById("boomTitle").innerText = song.title;
    document.getElementById("boomArtist").innerText = song.creator;
    document.getElementById("boomPlayer").style.display = "flex";
    const audio = document.getElementById("mainAudioElement");
    let streamUrl = song.link || "";
const gMatch = streamUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) || streamUrl.match(/id=([a-zA-Z0-9_-]+)/);
    if (gMatch && gMatch[1]) streamUrl = "https://" + ["drive", "google", "com"].join(".") + "/uc?export=download&id=" + gMatch[1];
audio.src = streamUrl;
    audio.play().then(function() {
        document.getElementById("boomPlayPauseBtn").innerText = "⏸";
    }).catch(function() {
        window.open(song.link, "_blank");
    });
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
        showbiz_rw: "🇷🇼 RWANDA SHOWBIZ",
        foreign_ent: "🌍 GLOBAL ENTERTAINMENT",
        events: "🎤 EVENTS & CONCERTS"
    };
    return map[cat] || "📰 ENTERTAINMENT NEWS";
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
function openCustomVideoPlayer(title, url) {
    if (!url || url === "#") return alert("Link ya video ntirashyirwaho!");
    const modal = document.getElementById("customVideoModal");
    const vid = document.getElementById("vpNativeVideo");
    const ifr = document.getElementById("vpIframe");
    document.getElementById("vpTitle").innerText = title || "NolanHub Video";
    vid.pause();
    vid.style.display = "none";
    ifr.style.display = "none";
    ifr.src = "";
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
initUser();
loadAllData();
/* === NETFLIX STYLE TOP 10 CONTENTS TODAY === */
(function() {
    var s = document.createElement("style");
    s.textContent = "#top10Container{display:none!important}.nf-top10-sec{width:92%;max-width:1320px;margin:10px auto 30px;padding:14px 0 6px}.nf-top10-head{display:flex;align-items:center;gap:14px;margin-bottom:16px}.nf-top10-big{font-size:46px;font-weight:900;line-height:.9;color:transparent;-webkit-text-stroke:2px #e50914;letter-spacing:1px;font-family:'Arial Black',Impact,sans-serif}.nf-top10-sub{display:flex;flex-direction:column;justify-content:center;font-size:13px;font-weight:800;color:#e5e7eb;letter-spacing:3px;line-height:1.35;text-transform:uppercase}.nf-top10-row{display:flex;gap:16px;overflow-x:auto;padding:8px 4px 16px;scroll-behavior:smooth}.nf-top10-row::-webkit-scrollbar{height:5px}.nf-top10-row::-webkit-scrollbar-thumb{background:#262936;border-radius:10px}.nf-top10-item{position:relative;display:flex;align-items:flex-end;flex-shrink:0;cursor:pointer;padding-left:46px;transition:transform .25s ease}.nf-top10-item:hover{transform:scale(1.04)}.nf-top10-item.rank10{padding-left:72px}.nf-top10-num{position:absolute;left:0;bottom:-10px;font-size:135px;font-weight:900;line-height:.82;color:#08090c;-webkit-text-stroke:2.5px #e50914;font-family:'Arial Black',Impact,sans-serif;z-index:1;user-select:none;pointer-events:none}.nf-top10-item.rank10 .nf-top10-num{font-size:115px;letter-spacing:-8px;left:-4px}.nf-top10-poster{position:relative;z-index:2;width:148px;height:215px;border-radius:8px;overflow:hidden;background:#141722;box-shadow:-6px 8px 20px rgba(0,0,0,.85);border:1px solid rgba(255,255,255,.12)}.nf-top10-poster img{width:100%;height:100%;object-fit:cover;display:block}@media(max-width:768px){.nf-top10-big{font-size:36px;-webkit-text-stroke:1.6px #e50914}.nf-top10-sub{font-size:11px;letter-spacing:2px}.nf-top10-item{padding-left:36px}.nf-top10-item.rank10{padding-left:56px}.nf-top10-num{font-size:105px;-webkit-text-stroke:2px #e50914;bottom:-6px}.nf-top10-item.rank10 .nf-top10-num{font-size:88px}.nf-top10-poster{width:118px;height:172px}}";
    document.head.appendChild(s);

    var built = false;
    setInterval(function() {
        if (built) return;
        if (typeof allMedia === "undefined" || !Array.isArray(allMedia) || !allMedia.length) return;
        var items = allMedia.filter(function(m) { return (m.type || "").indexOf("music") !== 0 && m.image; }).slice(0, 10);
        if (!items.length) return;

        var oldTop = document.getElementById("top10Container");
        var hero = document.getElementById("nhHeroSection");
        var target = oldTop || (hero ? hero.nextElementSibling : null);
        if (!target || !target.parentNode) return;

        var wrap = document.createElement("section");
        wrap.id = "nfTop10Section";
        wrap.className = "nf-top10-sec";

        var html = "";
        for (var i = 0; i < items.length; i++) {
            var it = items[i];
            var r = i + 1;
            html += '<div class="nf-top10-item ' + (r === 10 ? 'rank10' : '') + '" onclick="if(typeof playItem===\'function\') playItem(\'' + it.id + '\')">' +
                '<span class="nf-top10-num">' + r + '</span>' +
                '<div class="nf-top10-poster"><img src="' + it.image + '" alt="' + (it.title || 'Movie') + '" loading="lazy"></div>' +
            '</div>';
        }
        wrap.innerHTML = '<div class="nf-top10-head"><div class="nf-top10-big">TOP 10</div><div class="nf-top10-sub"><span>CONTENTS</span><span>TODAY</span></div></div><div class="nf-top10-row">' + html + '</div>';
        target.parentNode.insertBefore(wrap, target);
        built = true;
    }, 800);
})();
/* === NOLANHUB CHRISTMAS & NEW YEAR 2027 GREETING BANNER === */
(function() {
    if (sessionStorage.getItem("hideXmasBanner") === "1") return;

    var st = document.createElement("style");
    st.textContent = [
        "@keyframes nhSnowFall { 0% { transform: translateY(-10px) rotate(0deg); opacity: 0.9; } 100% { transform: translateY(65px) rotate(360deg); opacity: 0.1; } }",
        "@keyframes nhGlowPulse { 0%, 100% { box-shadow: 0 6px 24px rgba(229, 9, 20, 0.35); } 50% { box-shadow: 0 6px 32px rgba(245, 158, 11, 0.55); } }",
        ".nh-xmas-bar { position: relative; width: 92%; max-width: 1320px; margin: 14px auto 10px; padding: 14px 44px 14px 20px; border-radius: 14px; background: linear-gradient(135deg, #1b0b10 0%, #2c0d16 45%, #121722 100%); border: 1.5px solid rgba(245, 158, 11, 0.45); display: flex; align-items: center; justify-content: space-between; gap: 14px; overflow: hidden; animation: nhGlowPulse 3.5s infinite ease-in-out; z-index: 10; }",
        ".nh-xmas-left { display: flex; align-items: center; gap: 14px; z-index: 2; }",
        ".nh-xmas-icons { font-size: 30px; line-height: 1; display: flex; align-items: center; gap: 4px; filter: drop-shadow(0 2px 8px rgba(245,158,11,0.5)); }",
        ".nh-xmas-text { display: flex; flex-direction: column; gap: 3px; }",
        ".nh-xmas-title { font-size: 15px; font-weight: 900; color: #ffffff; letter-spacing: 0.3px; }",
        ".nh-xmas-title span { color: #fbbf24; }",
        ".nh-xmas-sub { font-size: 12.5px; font-weight: 600; color: #e5e7eb; }",
        ".nh-xmas-gifts { font-size: 26px; display: flex; align-items: center; gap: 6px; z-index: 2; }",
        ".nh-xmas-close { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: rgba(255,255,255,0.12); border: none; color: #fff; width: 26px; height: 26px; border-radius: 50%; font-size: 13px; cursor: pointer; z-index: 3; display: flex; align-items: center; justify-content: center; }",
        ".nh-xmas-close:hover { background: #e50914; }",
        ".nh-flake { position: absolute; top: -10px; color: #fff; font-size: 12px; pointer-events: none; z-index: 1; animation: nhSnowFall 4s linear infinite; }",
        "@media (max-width: 768px) { .nh-xmas-bar { padding: 12px 38px 12px 14px; margin: 10px auto 8px; } .nh-xmas-icons { font-size: 24px; } .nh-xmas-title { font-size: 13px; } .nh-xmas-sub { font-size: 11.5px; } .nh-xmas-gifts { display: none; } }"
    ].join("");
    document.head.appendChild(st);

    var added = false;
    setInterval(function() {
        if (added || document.getElementById("nhXmasBanner")) return;
        var hero = document.getElementById("nhHeroSection");
        var mainApp = document.getElementById("mainApp");
        if (!hero && !mainApp) return;

        var bar = document.createElement("div");
        bar.id = "nhXmasBanner";
        bar.className = "nh-xmas-bar";
        bar.innerHTML = [
            '<span class="nh-flake" style="left:8%; animation-delay:0s;">❄</span>',
            '<span class="nh-flake" style="left:28%; animation-delay:1.2s;">✨</span>',
            '<span class="nh-flake" style="left:52%; animation-delay:0.6s;">❄</span>',
            '<span class="nh-flake" style="left:75%; animation-delay:1.8s;">✨</span>',
            '<span class="nh-flake" style="left:90%; animation-delay:0.9s;">❄</span>',
            '<div class="nh-xmas-left">',
            '  <div class="nh-xmas-icons">🎄🎅</div>',
            '  <div class="nh-xmas-text">',
            '    <div class="nh-xmas-title">🎄 NolanHub wishes you a <span>Merry Christmas &amp; a Happy New Year 2027!</span></div>',
            '    <div class="nh-xmas-sub">✨ Enjoy unlimited movies &amp; music in Full HD!</div>',
            '  </div>',
            '</div>',
            '<div class="nh-xmas-gifts">🎁✨🥂</div>',
            '<button class="nh-xmas-close" title="Close" onclick="document.getElementById(\'nhXmasBanner\').remove(); sessionStorage.setItem(\'hideXmasBanner\', \'1\');">✕</button>'
        ].join("");

        if (hero && hero.parentNode) hero.parentNode.insertBefore(bar, hero);
        else mainApp.prepend(bar);
        added = true;
    }, 600);
})();
/* === NOLANHUB ADSTERRA MONETIZATION ENGINE (FULL WORKING) === */
(function() {


    // Function ikora udusanduku twa Banner tutazigera tuba ubusa
    function createAdFrame(w, h, key, labelText) {
        var wrap = document.createElement("div");
        wrap.className = "nh-ad-slot";
        wrap.style.cssText = "width:92%; max-width:1320px; margin:18px auto; padding:10px; background:#0d0f17; border:1px solid rgba(255,255,255,0.08); border-radius:12px; display:flex; flex-direction:column; align-items:center; justify-content:center; overflow:hidden;";

        var lbl = document.createElement("div");
        lbl.style.cssText = "font-size:10px; color:#6b7280; letter-spacing:1.5px; margin-bottom:5px; text-transform:uppercase;";
        lbl.innerText = labelText || "Advertisement";
        wrap.appendChild(lbl);

        var frame = document.createElement("iframe");
        frame.style.cssText = "border:none; overflow:hidden; background:transparent; max-width:100%;";
        frame.width = String(w);
        frame.height = String(h);
        frame.scrolling = "no";
        wrap.appendChild(frame);

        var htmlCode = [
            '<!DOCTYPE html><html><body style="margin:0;padding:0;background:transparent;display:flex;justify-content:center;">',
            '<script type="text/javascript">',
            'atOptions = { "key" : "' + key + '", "format" : "iframe", "height" : ' + h + ', "width" : ' + w + ', "params" : {} };',
            '<\/script>',
        '<script type="text/javascript" src="https://' + 'bancadeltempoidea.org/22/' + key + '"><\/script>',
            '</body></html>'
        ].join("");

        frame.srcdoc = htmlCode;
        return wrap;
    }

    var isMob = window.innerWidth <= 768;
    var bW = isMob ? 320 : 728;
    var bH = isMob ? 50 : 90;
    var bKey = isMob ? "9c9750f7c7a5b1d590d389bdb8a8b6d4" : "bb388aea6438aaaadcab9548d7e71f49";

    setInterval(function() {
        // UMWANYA WA 1: NATIVE BANNER (Hagati ya TOP 10 na Translated Movies)
        if (!document.getElementById("nhAdSlot1")) {
            var top10 = document.getElementById("nfTop10Section") || document.getElementById("top10Container");
            if (top10 && top10.parentNode) {
                var box = document.createElement("div");
                box.id = "nhAdSlot1";
                box.style.cssText = "width:92%; max-width:1320px; margin:16px auto 22px; padding:12px; background:#0d0f17; border:1px solid rgba(255,255,255,0.08); border-radius:14px; text-align:center;";
                box.innerHTML = '<div style="font-size:10px; color:#6b7280; letter-spacing:1.5px; margin-bottom:6px; text-transform:uppercase;">Sponsored Content</div><div id="container-52355592d46e1fad7540420cc1f67b7b"></div>';
                top10.parentNode.insertBefore(box, top10.nextSibling);
                var s = document.createElement("script");
                s.async = true;
                s.setAttribute("data-cfasync", "false");
              s.src = "https://" + "bancadeltempoidea.org/21/52355592d46e1fad7540420cc1f67b7b";
                box.appendChild(s);
            }
        }

        // UMWANYA WA 2: BANNER HEJURU YA MUSIC
        if (!document.getElementById("nhAdSlot2")) {
            var mBar = document.getElementById("musicCatBar");
            var mSec = mBar ? mBar.parentElement : null;
            if (mSec && mSec.parentNode) {
                var ad2 = createAdFrame(bW, bH, bKey, "Sponsored");
                ad2.id = "nhAdSlot2";
                mSec.parentNode.insertBefore(ad2, mSec);
            }
        }

        // UMWANYA WA 3: BANNER HEJURU YA ENTERTAINMENT NEWS
        if (!document.getElementById("nhAdSlot3")) {
            var nGrid = document.getElementById("newsHeroGrid");
            var nSec = nGrid ? nGrid.parentElement : null;
            if (nSec && nSec.parentNode) {
                var ad3 = createAdFrame(bW, bH, bKey, "Advertisement");
                ad3.id = "nhAdSlot3";
                nSec.parentNode.insertBefore(ad3, nSec);
            }
        }

        // UMWANYA WA 4: BANNER 300x250 IMBERE MURI PLAYER MODAL
        if (!document.getElementById("nhAdSlot4")) {
            var pMod = document.getElementById("playerModal") || document.getElementById("videoModal");
            if (pMod) {
                var pIn = pMod.querySelector(".modal-content") || pMod.firstElementChild;
                if (pIn) {
                    var ad4 = createAdFrame(300, 250, "61e3d329df2df83367636135576054a4", "Sponsored");
                    ad4.id = "nhAdSlot4";
                    ad4.style.width = "100%";
                    pIn.appendChild(ad4);
                }
            }
        }

        // UMWANYA WA 5: BANNER HASI HEJURU YA FOOTER
        if (!document.getElementById("nhAdSlot5")) {
            var ftr = document.querySelector("footer");
            if (ftr && ftr.parentNode) {
                var ad5 = createAdFrame(bW, bH, bKey, "Sponsored");
                ad5.id = "nhAdSlot5";
                ftr.parentNode.insertBefore(ad5, ftr);
            }
        }
    }, 1200);
})();
/* === NOLANHUB MOBILE & PAGE SPEED OPTIMIZER === */
(function() {
    // 1. Tuma amafoto yose akuruka buhoro buhoro atabanje gutindana ipaji (Lazy + Async)
    function optimizeImages() {
        var imgs = document.querySelectorAll("img:not([data-opt])");
        for (var i = 0; i < imgs.length; i++) {
            imgs[i].setAttribute("data-opt", "1");
            imgs[i].loading = "lazy";
            imgs[i].decoding = "async";
        }
    }
    optimizeImages();
    var optTimer = setInterval(optimizeImages, 2000);
    setTimeout(function() { clearInterval(optTimer); }, 15000);

    // 2. Kuraho animations ziremereye kuri telefone niba ifite umuvuduko muke
    if (window.innerWidth <= 768) {
        var flakes = document.querySelectorAll(".nh-flake");
        for (var j = 2; j < flakes.length; j++) flakes[j].remove();
    }
})();
/* === NOLANHUB ENTERTAINMENT NEWS (#1 MODERN HERO + #10 SHOWBIZ TOP 10) === */
(function() {
    var st = document.createElement("style");
    st.textContent = [
        ".nh-news-master { width: 92%; max-width: 1320px; margin: 18px auto 34px; display: grid; grid-template-columns: 1.65fr 1fr; gap: 22px; align-items: start; }",
        ".nh-news-left { display: flex; flex-direction: column; gap: 18px; }",
        ".nh-news-hero { position: relative; height: 390px; border-radius: 16px; overflow: hidden; background: #12141c center/cover no-repeat; border: 1px solid rgba(255,255,255,0.12); display: flex; align-items: flex-end; box-shadow: 0 14px 36px rgba(0,0,0,0.8); cursor: pointer; }",
        ".nh-news-hero-ov { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(8,9,12,0.98) 0%, rgba(8,9,12,0.65) 48%, rgba(8,9,12,0.15) 100%); }",
        ".nh-news-hero-in { position: relative; z-index: 2; padding: 26px; width: 100%; }",
        ".nh-news-pill { display: inline-block; background: #e50914; color: #fff; font-size: 11px; font-weight: 800; padding: 4px 11px; border-radius: 6px; margin-bottom: 10px; }",
        ".nh-news-htitle { font-size: 26px; font-weight: 900; color: #fff; line-height: 1.22; margin-bottom: 8px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }",
        ".nh-news-hdesc { font-size: 13px; color: #d1d5db; line-height: 1.45; margin-bottom: 14px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }",
        ".nh-news-hbtn { background: #e50914; color: #fff; border: none; padding: 9px 18px; border-radius: 8px; font-size: 13px; font-weight: 800; cursor: pointer; }",
        ".nh-news-hdots { position: absolute; bottom: 16px; right: 20px; z-index: 3; display: flex; gap: 6px; }",
        ".nh-news-hdot { width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,0.35); cursor: pointer; }",
        ".nh-news-hdot.active { width: 20px; border-radius: 6px; background: #e50914; }",
        ".nh-news-subhead { display: flex; align-items: center; justify-content: space-between; font-size: 15px; font-weight: 800; color: #fff; margin-bottom: 10px; }",
        ".nh-news-3grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }",
        ".nh-news-mini { background: #12141c; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; overflow: hidden; cursor: pointer; transition: 0.2s; }",
        ".nh-news-mini:hover { border-color: #e50914; transform: translateY(-2px); }",
        ".nh-news-mini img { width: 100%; aspect-ratio: 16/10; object-fit: cover; display: block; background: #1a1d29; }",
        ".nh-news-mini-body { padding: 10px; }",
        ".nh-news-mini-tit { font-size: 12.5px; font-weight: 800; color: #fff; line-height: 1.3; margin-bottom: 5px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }",
        ".nh-news-mini-dt { font-size: 10.5px; color: #6b7280; display: flex; justify-content: space-between; align-items: center; }",
        /* #10 SHOWBIZ TOP 10 PANEL */
        ".nh-top10-news { background: linear-gradient(160deg, #1b0b10 0%, #11131b 55%, #0c0e14 100%); border: 1px solid rgba(245, 158, 11, 0.3); border-radius: 16px; padding: 20px; box-shadow: 0 14px 36px rgba(0,0,0,0.75); }",
        ".nh-t10-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,0.08); }",
        ".nh-t10-badge { font-size: 24px; font-weight: 900; color: #fff; line-height: 1.1; }",
        ".nh-t10-badge span { color: #fbbf24; display: block; font-size: 28px; }",
        ".nh-t10-sub { font-size: 12px; color: #9ca3af; margin-top: 4px; }",
        ".nh-t10-trophy { font-size: 48px; filter: drop-shadow(0 4px 12px rgba(245,158,11,0.5)); }",
        ".nh-t10-list { display: flex; flex-direction: column; gap: 10px; }",
        ".nh-t10-row { display: flex; align-items: center; gap: 12px; padding: 9px 10px; border-radius: 10px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); cursor: pointer; transition: 0.2s; }",
        ".nh-t10-row:hover { background: rgba(229,9,20,0.14); border-color: rgba(229,9,20,0.45); }",
        ".nh-t10-rank { width: 24px; height: 24px; border-radius: 50%; background: #e50914; color: #fff; font-size: 12px; font-weight: 900; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }",
        ".nh-t10-rtit { font-size: 13px; font-weight: 700; color: #f3f4f6; line-height: 1.3; flex: 1; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }",
        "@media (max-width: 900px) { .nh-news-master { grid-template-columns: 1fr; } .nh-news-hero { height: 330px; } .nh-news-htitle { font-size: 21px; } .nh-news-3grid { grid-template-columns: 1fr; } }"
    ].join("");
    document.head.appendChild(st);

    function canManageNews() {
        if (typeof isAdmin !== "undefined" && isAdmin) return true;
        try {
            var u = JSON.parse(localStorage.getItem("nolanUser") || "{}");
            var c = (u.contact || "").trim();
            var n = (u.name || "").toLowerCase();
            return c.indexOf("0780325631") !== -1 || n.indexOf("mana ange gabriel") !== -1;
        } catch (e) { return false; }
    }

    window.deleteNolanNewsNow = function(id) {
        if (!confirm("Uremeza gusiba iyi nkuru burundu?")) return;
        if (typeof deleteNews === "function") {
            deleteNews(id);
        } else if (typeof BASE_URL !== "undefined") {
            fetch(BASE_URL + "/news/" + id + ".json", { method: "DELETE" }).then(function() {
                if (typeof allNews !== "undefined") allNews = allNews.filter(function(x) { return x.id !== id; });
                lastNewsSig = "";
            });
        }
    };

    window.openNolanNewsReader = function(id) {
        if (typeof allNews === "undefined" || !Array.isArray(allNews)) return;
        var item = allNews.find(function(n) { return n.id === id; });
        if (!item) return;

        var modal = document.getElementById("nhNewsReaderModal");
        if (!modal) {
            modal = document.createElement("div");
            modal.id = "nhNewsReaderModal";
            modal.style.cssText = "position:fixed; inset:0; background:rgba(0,0,0,0.88); z-index:99999; display:flex; align-items:center; justify-content:center; padding:14px; backdrop-filter:blur(6px);";
            document.body.appendChild(modal);
        }

        var articleText = item.body || item.content || item.description || "";
        var shareText = encodeURIComponent("📰 " + (item.title || "Entertainment News") + "\n\nSoma inkuru yose kuri NolanHub:\nhttps://github.io");

        modal.innerHTML = [
            '<div style="background:#12141c; border:1px solid rgba(255,255,255,0.14); border-radius:16px; max-width:680px; width:100%; max-height:90vh; overflow-y:auto; padding:20px; position:relative; box-shadow:0 20px 50px rgba(0,0,0,0.9);">',
            '  <button onclick="document.getElementById(\'nhNewsReaderModal\').style.display=\'none\'" style="position:sticky; top:0; float:right; background:#e50914; color:#fff; border:none; border-radius:8px; padding:7px 14px; font-size:13px; font-weight:800; cursor:pointer; z-index:5;">✕ Close</button>',
            '  <span class="nh-news-pill">' + (typeof getNewsCatLabel === "function" ? getNewsCatLabel(item.category) : "📰 IMYIDAGADURO") + '</span>',
            '  <h2 style="font-size:22px; font-weight:900; color:#fff; line-height:1.3; margin:6px 0 10px;">' + (item.title || "") + '</h2>',
            '  <div style="font-size:12px; color:#9ca3af; margin-bottom:14px;">By <strong style="color:#fff;">NolanHub Editorial</strong> • ' + (item.date || "Trending") + '</div>',
            (item.image ? '  <img src="' + item.image + '" style="width:100%; max-height:360px; object-fit:cover; border-radius:12px; margin-bottom:16px;">' : ''),
            '  <div style="font-size:15px; color:#e5e7eb; line-height:1.75; white-space:pre-line; margin-bottom:18px;">' + articleText + '</div>',
            '  <div style="margin:16px 0; padding:10px; background:#0b0d13; border-radius:12px; text-align:center;">',
            '    <div style="font-size:10px; color:#6b7280; margin-bottom:5px;">SPONSORED</div>',
            '    <iframe width="300" height="250" scrolling="no" style="border:none; overflow:hidden;" srcdoc=\'<!DOCTYPE html><html><body style="margin:0;padding:0;background:transparent;"><script>atOptions={"key":"61e3d329df2df83367636135576054a4","format":"iframe","height":250,"width":300,"params":{}};<\/script><script src="https://' + 'bancadeltempoidea.org/22/61e3d329df2df83367636135576054a4"><\/script></body></html>\'></iframe>',
            '  </div>',
            '  <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">',
            '    <a href="https://wa.me' + shareText + '" target="_blank" style="flex:1; background:#25D366; color:#000; text-align:center; padding:11px; border-radius:10px; font-size:13.5px; font-weight:800; text-decoration:none;">📲 Share on WhatsApp</a>',
            '    <button onclick="document.getElementById(\'nhNewsReaderModal\').style.display=\'none\'" style="flex:1; background:#262936; color:#fff; border:none; padding:11px; border-radius:10px; font-size:13.5px; font-weight:700; cursor:pointer;">Close Article</button>',
            '  </div>',
            '</div>'
        ].join("");

        modal.style.display = "flex";
    };

    var heroIdx = 0;
    var lastNewsSig = "";

    function renderNewsHeroSlide() {
        if (typeof allNews === "undefined" || !Array.isArray(allNews) || !allNews.length) return;
        var slides = allNews.slice(0, 4);
        if (heroIdx >= slides.length) heroIdx = 0;
        var item = slides[heroIdx];

        var box = document.getElementById("nhNewsHeroCard");
        if (!box) return;
        if (item.image) box.style.backgroundImage = "url('" + item.image + "')";
        box.onclick = function() { window.openNolanNewsReader(item.id); };

        var pill = document.getElementById("nhNewsHeroPill");
        if (pill) pill.innerText = typeof getNewsCatLabel === "function" ? getNewsCatLabel(item.category) : "📰 IMYIDAGADURO";

        var tit = document.getElementById("nhNewsHeroTitle");
        if (tit) tit.innerText = item.title || "";

        var desc = document.getElementById("nhNewsHeroDesc");
        if (desc) desc.innerText = item.body || item.content || item.description || "";

        var dots = document.getElementById("nhNewsHeroDots");
        if (dots) {
            var h = "";
            for (var i = 0; i < slides.length; i++) {
                h += '<span class="nh-news-hdot ' + (i === heroIdx ? 'active' : '') + '" onclick="event.stopPropagation(); window.setNewsHero(' + i + ')"></span>';
            }
            dots.innerHTML = h;
        }
    }

    window.setNewsHero = function(i) { heroIdx = i; renderNewsHeroSlide(); };

    setInterval(function() {
        var oldGrid = document.getElementById("newsHeroGrid");
        if (!oldGrid || typeof allNews === "undefined" || !Array.isArray(allNews) || !allNews.length) return;

        var adminOk = canManageNews();
        var sig = allNews.length + "_" + (adminOk ? "1" : "0");
        if (sig === lastNewsSig && document.getElementById("nhNewsMasterBox")) return;
        lastNewsSig = sig;

        // Hisha igice cya kera cyavangaga amakuru
        oldGrid.style.display = "none";
        var oldLatest = document.getElementById("newsLatestList");
        if (oldLatest && oldLatest.parentElement && oldLatest.parentElement.parentElement) {
            oldLatest.parentElement.parentElement.style.display = "none";
        }

        var master = document.getElementById("nhNewsMasterBox");
        if (!master) {
            master = document.createElement("div");
            master.id = "nhNewsMasterBox";
            master.className = "nh-news-master";
            oldGrid.parentNode.insertBefore(master, oldGrid);
        }

        // Inkuru 3 ziza munsi ya Hero (#1 Latest Showbiz News)
        var latestThree = allNews.slice(0, 3).map(function(n) {
                      var del = adminOk ? '<button onclick="event.stopPropagation(); window.deleteNolanNewsNow(\'' + n.id + '\')" style="background:#dc2626;color:#fff;border:none;border-radius:5px;padding:2px 6px;font-size:10px;font-weight:800;cursor:pointer;">🗑 Siba</button>' : '';

                '<img src="' + (n.image || 'https://unsplash.com') + '" alt="" loading="lazy">' +
                '<div class="nh-news-mini-body">' +
                    '<div class="nh-news-mini-tit">' + (n.title || '') + '</div>' +
                    '<div class="nh-news-mini-dt"><span>' + (n.date || 'Vuba') + '</span>' + del + '</div>' +
                '</div>' +
            '</div>';
        }).join("");

        // Urutonde rw'inkuru 10 zikunzwe (#10 Showbiz Top 10)
        var sortedTop = allNews.slice().sort(function(a, b) { return (b.views || 0) - (a.views || 0); }).slice(0, 10);
        var top10Rows = sortedTop.map(function(n, idx) {
            var del = adminOk ? '<button onclick="event.stopPropagation(); window.deleteNolanNewsNow(\'' + n.id + '\')" style="background:#dc2626;color:#fff;border:none;border-radius:5px;padding:2px 6px;font-size:10px;font-weight:800;cursor:pointer;">🗑</button>' : '';
            return '<div class="nh-t10-row" onclick="window.openNolanNewsReader(\'' + n.id + '\')">' +
                '<span class="nh-t10-rank">' + (idx + 1) + '</span>' +
                '<div class="nh-t10-rtit">' + (n.title || '') + '</div>' +
                del +
            '</div>';
        }).join("");

        master.innerHTML = [
            '<div class="nh-news-left">',
            '  <div class="nh-news-hero" id="nhNewsHeroCard">',
            '    <div class="nh-news-hero-ov"></div>',
            '    <div class="nh-news-hero-in">',
            '      <span class="nh-news-pill" id="nhNewsHeroPill">📰 IMYIDAGADURO</span>',
            '      <h2 class="nh-news-htitle" id="nhNewsHeroTitle"></h2>',
            '      <p class="nh-news-hdesc" id="nhNewsHeroDesc"></p>',
            '      <button class="nh-news-hbtn">Read More →</button>',
            '    </div>',
            '    <div class="nh-news-hdots" id="nhNewsHeroDots"></div>',
            '  </div>',
            '  <div>',
            '    <div class="nh-news-subhead"><span>Latest Showbiz News</span></div>',
            '    <div class="nh-news-3grid">' + latestThree + '</div>',
            '  </div>',
            '</div>',
            '<div class="nh-top10-news">',
            '  <div class="nh-t10-top">',
            '    <div>',
            '      <div class="nh-t10-badge">Showbiz <span>Top 10</span></div>',
            '      <div class="nh-t10-sub">Inkuru zikunzwe cyane mu cyumweru</div>',
            '    </div>',
            '    <div class="nh-t10-trophy">🏆</div>',
            '  </div>',
            '  <div class="nh-t10-list">' + top10Rows + '</div>',
            '</div>'
        ].join("");

        renderNewsHeroSlide();
    }, 1200);

    setInterval(function() {
        if (typeof allNews !== "undefined" && allNews.length > 1) {
            heroIdx++;
            renderNewsHeroSlide();
        }
    }, 6000);
})();
/* === NOLANHUB MUSIC PRO UPGRADE (#2 TABS + #4/#6 DUAL PLAYER + #10 TOP 10 SONGS) === */
(function() {
    var st = document.createElement("style");
    st.textContent = [
        ".nh-music-master { width: 92%; max-width: 1320px; margin: 16px auto 34px; display: grid; grid-template-columns: 1.75fr 1fr; gap: 22px; align-items: start; }",
        ".nh-music-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 14px; }",
        ".nh-mcard { background: #12141c; border: 1px solid rgba(255,255,255,0.09); border-radius: 14px; overflow: hidden; display: flex; flex-direction: column; transition: transform 0.2s ease, border-color 0.2s ease; }",
        ".nh-mcard:hover { transform: translateY(-3px); border-color: #e50914; }",
        ".nh-mcard-img { position: relative; width: 100%; aspect-ratio: 1/1; overflow: hidden; cursor: pointer; background: #1a1d29; }",
        ".nh-mcard-img img { width: 100%; height: 100%; object-fit: cover; display: block; }",
        ".nh-mcard-playov { position: absolute; inset: 0; background: rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; }",
        ".nh-mcard-circle { width: 44px; height: 44px; border-radius: 50%; background: rgba(229,9,20,0.92); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 17px; box-shadow: 0 4px 14px rgba(0,0,0,0.7); }",
        ".nh-mcard-body { padding: 11px; display: flex; flex-direction: column; flex: 1; justify-content: space-between; }",
        ".nh-mcard-tit { font-size: 14px; font-weight: 800; color: #fff; margin: 0 0 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
        ".nh-mcard-art { font-size: 11.5px; color: #9ca3af; margin: 0 0 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
        ".nh-mcard-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }",
        ".nh-mbtn-play { background: #e50914; color: #fff; border: none; border-radius: 8px; padding: 7px 6px; font-size: 12px; font-weight: 800; cursor: pointer; text-align: center; }",
        ".nh-mbtn-dl { background: #1f2433; color: #fff; border: 1px solid rgba(255,255,255,0.14); border-radius: 8px; padding: 7px 6px; font-size: 12px; font-weight: 700; text-decoration: none; text-align: center; }",
        /* #10 TOP 10 SONGS PANEL */
        ".nh-top10-songs { background: linear-gradient(160deg, #1b0b10 0%, #11131b 55%, #0c0e14 100%); border: 1px solid rgba(245, 158, 11, 0.32); border-radius: 16px; padding: 20px; box-shadow: 0 14px 36px rgba(0,0,0,0.75); }",
        ".nh-s10-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 16px; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,0.08); }",
        ".nh-s10-title { font-size: 23px; font-weight: 900; color: #fff; line-height: 1.15; }",
        ".nh-s10-title span { color: #fbbf24; display: block; font-size: 27px; }",
        ".nh-s10-sub { font-size: 11.5px; color: #9ca3af; margin-top: 4px; }",
        ".nh-s10-icon { font-size: 46px; filter: drop-shadow(0 4px 12px rgba(245,158,11,0.5)); }",
        ".nh-s10-list { display: flex; flex-direction: column; gap: 9px; }",
        ".nh-s10-row { display: flex; align-items: center; gap: 11px; padding: 8px 10px; border-radius: 10px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); cursor: pointer; transition: 0.2s; }",
        ".nh-s10-row:hover { background: rgba(229,9,20,0.16); border-color: rgba(229,9,20,0.45); }",
        ".nh-s10-rank { width: 24px; height: 24px; border-radius: 50%; background: #e50914; color: #fff; font-size: 12px; font-weight: 900; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }",
        ".nh-s10-info { flex: 1; min-width: 0; }",
        ".nh-s10-rtit { font-size: 13px; font-weight: 800; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
        ".nh-s10-rart { font-size: 11px; color: #9ca3af; }",
        "@media (max-width: 900px) { .nh-music-master { grid-template-columns: 1fr; } .nh-music-grid { grid-template-columns: repeat(2, 1fr); gap: 11px; } }"
    ].join("");
    document.head.appendChild(st);

    function toEmbedDrive(url) {
        if (!url) return "";
        var m = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
                   if (m && m[1]) return "https://" + "drive." + "google.com" + "/file/d/" + m[1] + "/preview";
        return url;
    }

    // NOLANHUB DUAL PLAYER (VIDEO + AUDIO IMBERE MURI NOLANHUB)
    window.openNolanMusicPlayer = function(id, defaultMode) {
        if (typeof allMedia === "undefined" || !Array.isArray(allMedia)) return;
        var song = allMedia.find(function(x) { return x.id === id; });
        if (!song) return;

        if (typeof incrementView === "function") incrementView(song.id);

        var modal = document.getElementById("nhMusicPlayerModal");
        if (!modal) {
            modal = document.createElement("div");
            modal.id = "nhMusicPlayerModal";
            modal.style.cssText = "position:fixed; inset:0; background:rgba(0,0,0,0.9); z-index:99999; display:flex; align-items:center; justify-content:center; padding:14px; backdrop-filter:blur(8px);";
            document.body.appendChild(modal);
        }

        var vidRaw = song.videoLink || song.link || "";
        var audRaw = song.link || song.videoLink || "";
        var mode = defaultMode || "video";

        function renderPlayerBox(curMode) {
            var targetUrl = curMode === "audio" ? audRaw : vidRaw;
            var embedUrl = toEmbedDrive(targetUrl);
            var isDrive = embedUrl.indexOf("google.com") !== -1 || embedUrl.indexOf("youtube.com") !== -1 || embedUrl.indexOf("youtu.be") !== -1;

            var playerHtml = "";
            if (curMode === "audio") {
                playerHtml = '<div style="background:#0a0c12; border:1px solid rgba(255,255,255,0.1); border-radius:14px; padding:16px; text-align:center;">' +
                    '<img src="' + (song.image || '') + '" style="width:140px; height:140px; border-radius:14px; object-fit:cover; margin:0 auto 12px; display:block; box-shadow:0 8px 24px rgba(0,0,0,0.8);">' +
                    (isDrive
                        ? '<iframe src="' + embedUrl + '" style="width:100%; height:85px; border:none; border-radius:10px;" allow="autoplay"></iframe>'
                        : '<audio controls autoplay style="width:100%; height:44px;"><source src="' + targetUrl + '"></audio>') +
                '</div>';
            } else {
                playerHtml = '<div style="background:#000; border-radius:14px; overflow:hidden; aspect-ratio:16/9; border:1px solid rgba(255,255,255,0.12);">' +
                    (isDrive
                        ? '<iframe src="' + embedUrl + '" style="width:100%; height:100%; border:none;" allow="autoplay; fullscreen" allowfullscreen></iframe>'
                        : '<video controls autoplay playsinline style="width:100%; height:100%; background:#000;"><source src="' + targetUrl + '"></video>') +
                '</div>';
            }

            modal.innerHTML = [
                '<div style="background:#12141c; border:1px solid rgba(255,255,255,0.15); border-radius:18px; max-width:640px; width:100%; max-height:92vh; overflow-y:auto; padding:18px; box-shadow:0 22px 55px rgba(0,0,0,0.95);">',
                '  <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:12px;">',
                '    <div>',
                '      <div style="font-size:17px; font-weight:900; color:#fff;">' + (song.title || 'Music') + '</div>',
                '      <div style="font-size:12px; color:#9ca3af;">' + (song.creator || 'Artist') + ' • NolanHub Player</div>',
                '    </div>',
                '    <button onclick="document.getElementById(\'nhMusicPlayerModal\').innerHTML=\'\'; document.getElementById(\'nhMusicPlayerModal\').style.display=\'none\';" style="background:#e50914; color:#fff; border:none; border-radius:8px; padding:7px 14px; font-size:13px; font-weight:800; cursor:pointer;">✕ Close</button>',
                '  </div>',
                '  <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:14px;">',
                '    <button id="nhModeVideoBtn" style="padding:9px; border-radius:10px; border:none; font-size:13px; font-weight:800; cursor:pointer; background:' + (curMode === 'video' ? '#e50914' : '#1e2230') + '; color:#fff;">🎬 Video Player</button>',
                '    <button id="nhModeAudioBtn" style="padding:9px; border-radius:10px; border:none; font-size:13px; font-weight:800; cursor:pointer; background:' + (curMode === 'audio' ? '#1db954' : '#1e2230') + '; color:' + (curMode === 'audio' ? '#000' : '#fff') + ';">🎵 Audio Player</button>',
                '  </div>',
                playerHtml,
                '  <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:14px;">',
                '    <a href="' + (vidRaw || '#') + '" target="_blank" style="background:#2563eb; color:#fff; text-align:center; padding:10px; border-radius:10px; font-size:13px; font-weight:800; text-decoration:none;">⬇ Download MP4</a>',
                '    <a href="' + (audRaw || '#') + '" target="_blank" style="background:#1f2433; color:#fff; border:1px solid rgba(255,255,255,0.16); text-align:center; padding:10px; border-radius:10px; font-size:13px; font-weight:700; text-decoration:none;">⬇ Download MP3</a>',
                '  </div>',
                '</div>'
            ].join("");

            document.getElementById("nhModeVideoBtn").onclick = function() { renderPlayerBox("video"); };
            document.getElementById("nhModeAudioBtn").onclick = function() { renderPlayerBox("audio"); };
        }

        renderPlayerBox(mode);
        modal.style.display = "flex";
    };

    var lastMusicSig = "";
    setInterval(function() {
        var oldGrid = document.getElementById("musicGrid");
        if (!oldGrid || typeof allMedia === "undefined" || !Array.isArray(allMedia)) return;

        var songs = allMedia.filter(function(m) { return (m.type || "").indexOf("music") === 0; });
        var adminOk = typeof isAdmin !== "undefined" && isAdmin === true;
        var sig = songs.length + "_" + (adminOk ? "1" : "0");
        if (sig === lastMusicSig && document.getElementById("nhMusicMasterBox")) return;
        lastMusicSig = sig;

        if (!songs.length) return;

        oldGrid.style.display = "none";

        var master = document.getElementById("nhMusicMasterBox");
        if (!master) {
            master = document.createElement("div");
            master.id = "nhMusicMasterBox";
            master.className = "nh-music-master";
            oldGrid.parentNode.insertBefore(master, oldGrid);
        }

        var cardsHtml = songs.map(function(s) {
            var dl = s.videoLink || s.link || "#";
            var del = adminOk ? '<button onclick="event.stopPropagation(); if(typeof deleteMedia===\'function\') deleteMedia(\'' + s.id + '\')" style="background:#7f1d1d;color:#fff;border:none;border-radius:6px;padding:4px 7px;font-size:11px;cursor:pointer;margin-top:6px;">🗑 Delete</button>' : '';
            return '<div class="nh-mcard">' +
                '<div class="nh-mcard-img" onclick="window.openNolanMusicPlayer(\'' + s.id + '\', \'video\')">' +
                    '<img src="' + (s.image || 'https://placeholder.com') + '" alt="" loading="lazy">' +
                    '<div class="nh-mcard-playov"><div class="nh-mcard-circle">▶</div></div>' +
                '</div>' +
                '<div class="nh-mcard-body">' +
                    '<div>' +
                        '<div class="nh-mcard-tit">' + (s.title || 'Song') + '</div>' +
                        '<div class="nh-mcard-art">' + (s.creator || 'Artist') + ' • 🎧 ' + (s.views || 0) + '</div>' +
                    '</div>' +
                    '<div class="nh-mcard-btns">' +
                        '<button class="nh-mbtn-play" onclick="window.openNolanMusicPlayer(\'' + s.id + '\', \'video\')">▶ Play</button>' +
                        '<a class="nh-mbtn-dl" href="' + dl + '" target="_blank">⬇ Download</a>' +
                    '</div>' +
                    del +
                '</div>' +
            '</div>';
        }).join("");

        var topSongs = songs.slice().sort(function(a, b) { return (b.views || 0) - (a.views || 0); }).slice(0, 10);
        var top10Html = topSongs.map(function(s, idx) {
            return '<div class="nh-s10-row" onclick="window.openNolanMusicPlayer(\'' + s.id + '\', \'audio\')">' +
                '<span class="nh-s10-rank">' + (idx + 1) + '</span>' +
                '<div class="nh-s10-info">' +
                    '<div class="nh-s10-rtit">' + (s.title || 'Song') + '</div>' +
                    '<div class="nh-s10-rart">' + (s.creator || 'Artist') + '</div>' +
                '</div>' +
                '<span style="color:#fbbf24; font-size:13px;">▶</span>' +
            '</div>';
        }).join("");

        master.innerHTML = [
            '<div class="nh-music-grid">' + cardsHtml + '</div>',
            '<div class="nh-top10-songs">',
            '  <div class="nh-s10-top">',
            '    <div>',
            '      <div class="nh-s10-title">👑 Top 10 <span>Songs</span></div>',
            '      <div class="nh-s10-sub">Indirimbo zikunzwe cyane mu cyumweru</div>',
            '    </div>',
            '    <div class="nh-s10-icon">🎧</div>',
            '  </div>',
            '  <div class="nh-s10-list">' + top10Html + '</div>',
            '</div>'
        ].join("");
    }, 1200);
})();
/* === NOLANHUB SOCIAL MEDIA PRO HUB & VIRAL SHARE === */
(function() {
    // 1. HINDURA IZI LINK USHYIREHO IZAWE NYAZO (WhatsApp, TikTok, Instagram, YouTube)
    var SOCIAL_LINKS = {
        whatsapp: "https://whatsapp.com...", // Shyiramo link ya WhatsApp Channel cyangwa Group yawe
        tiktok: "https://tiktok.com",         // Shyiramo TikTok yawe
        instagram: "https://instagram.com",    // Shyiramo Instagram yawe
        youtube: "https://youtube.com"        // Shyiramo YouTube yawe
    };

    var st = document.createElement("style");
    st.textContent = [
        ".nh-social-banner { width: 92%; max-width: 1320px; margin: 24px auto; padding: 20px; border-radius: 16px; background: linear-gradient(135deg, #161924 0%, #1e1218 100%); border: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; box-shadow: 0 12px 30px rgba(0,0,0,0.6); }",
        ".nh-soc-text h3 { margin: 0 0 4px; font-size: 18px; font-weight: 900; color: #fff; }",
        ".nh-soc-text p { margin: 0; font-size: 13px; color: #9ca3af; }",
        ".nh-soc-btns { display: flex; gap: 10px; flex-wrap: wrap; }",
        ".nh-soc-btn { display: inline-flex; align-items: center; gap: 7px; padding: 10px 16px; border-radius: 10px; font-size: 13px; font-weight: 800; text-decoration: none; color: #fff; transition: transform 0.2s; }",
        ".nh-soc-btn:hover { transform: translateY(-2px); }",
        ".nh-wa { background: #25D366; color: #000; }",
        ".nh-tt { background: #000000; border: 1px solid rgba(255,255,255,0.25); }",
        ".nh-ig { background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%); }",
        ".nh-yt { background: #FF0000; }",
        "@media (max-width: 768px) { .nh-social-banner { flex-direction: column; text-align: center; } .nh-soc-btns { justify-content: center; width: 100%; } .nh-soc-btn { flex: 1; justify-content: center; min-width: 130px; } }"
    ].join("");
    document.head.appendChild(st);

    setInterval(function() {
        if (document.getElementById("nhSocialHubBox")) return;
        var ftr = document.querySelector("footer");
        if (!ftr || !ftr.parentNode) return;

        var box = document.createElement("div");
        box.id = "nhSocialHubBox";
        box.className = "nh-social-banner";
        box.innerHTML = [
            '<div class="nh-soc-text">',
            '  <h3>🚀 Join NolanHub Official Community</h3>',
            '  <p>Kurikira imbuga zacu umenye filime nshya zisobanuwe n\'indirimbo zigezweho mbere y\'abandi!</p>',
            '</div>',
            '<div class="nh-soc-btns">',
            '  <a href="' + SOCIAL_LINKS.whatsapp + '" target="_blank" class="nh-soc-btn nh-wa">💬 WhatsApp</a>',
            '  <a href="' + SOCIAL_LINKS.tiktok + '" target="_blank" class="nh-soc-btn nh-tt">🎵 TikTok</a>',
            '  <a href="' + SOCIAL_LINKS.instagram + '" target="_blank" class="nh-soc-btn nh-ig">📸 Instagram</a>',
            '  <a href="' + SOCIAL_LINKS.youtube + '" target="_blank" class="nh-soc-btn nh-yt">▶ YouTube</a>',
            '</div>'
        ].join("");

        ftr.parentNode.insertBefore(box, ftr);
    }, 1500);
})();
/* === NOLANHUB WHATSAPP CHANNEL COMMUNITY BANNER === */
(function() {
    var WA_CHANNEL_LINK = "https://whatsapp.com/channel/0029VbEB0a7GzzKYDwQLk60Y/100";

    var st = document.createElement("style");
    st.textContent = [
        ".nh-wa-box { width: 92%; max-width: 1320px; margin: 24px auto; padding: 20px 24px; border-radius: 16px; background: linear-gradient(135deg, #0d1f17 0%, #121622 100%); border: 1px solid rgba(37, 211, 102, 0.35); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; box-shadow: 0 12px 30px rgba(0,0,0,0.65); }",
        ".nh-wa-info h3 { margin: 0 0 4px; font-size: 18px; font-weight: 900; color: #fff; }",
        ".nh-wa-info p { margin: 0; font-size: 13px; color: #cbd5e1; }",
        ".nh-wa-join { display: inline-flex; align-items: center; gap: 8px; background: #25D366; color: #000; padding: 12px 22px; border-radius: 10px; font-size: 14px; font-weight: 900; text-decoration: none; box-shadow: 0 6px 18px rgba(37,211,102,0.35); transition: transform 0.2s; }",
        ".nh-wa-join:hover { transform: translateY(-2px); }",
        "@media (max-width: 768px) { .nh-wa-box { flex-direction: column; text-align: center; } .nh-wa-join { width: 100%; justify-content: center; } }"
    ].join("");
    document.head.appendChild(st);

    setInterval(function() {
        if (document.getElementById("nhWaChannelBox")) return;
        var ftr = document.querySelector("footer");
        if (!ftr || !ftr.parentNode) return;

        var box = document.createElement("div");
        box.id = "nhWaChannelBox";
        box.className = "nh-wa-box";
        box.innerHTML = [
            '<div class="nh-wa-info">',
            '  <h3>💬 Join NolanHub Official WhatsApp Channel</h3>',
            '  <p>Injira muri WhatsApp Channel yacu umenye filime nshya zisobanuwe n\'indirimbo zigezweho mbere y\'abandi!</p>',
            '</div>',
            '<a href="' + WA_CHANNEL_LINK + '" target="_blank" class="nh-wa-join">📲 Follow WhatsApp Channel</a>'
        ].join("");

        ftr.parentNode.insertBefore(box, ftr);
    }, 1500);
})();

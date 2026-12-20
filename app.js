(function() {
    var heroStyle = document.createElement("style");
    heroStyle.innerHTML = "#mbMobileHero{display:none!important}.big-hero{position:relative!important;width:92%!important;max-width:1300px!important;height:420px!important;margin:18px auto 26px!important;border-radius:18px!important;overflow:hidden!important;background:#141722 center/cover no-repeat!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:0 18px 45px rgba(0,0,0,.85)!important;display:flex!important;align-items:flex-end!important}.big-hero-overlay{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,9,12,.96) 0%,rgba(8,9,12,.72) 48%,rgba(8,9,12,.15) 100%),linear-gradient(0deg,rgba(8,9,12,.98) 0%,rgba(8,9,12,.2) 55%,transparent 100%)}.big-hero-content{position:relative;z-index:2;padding:36px 44px;max-width:620px}.big-hero-badges{display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap}.hero-tag{background:#e50914;color:#fff;font-size:11px;font-weight:900;padding:4px 10px;border-radius:6px}.hero-rating{color:#f59e0b;font-size:13px;font-weight:800}.hero-interp{color:#34d399;font-size:12.5px;font-weight:700;background:rgba(29,185,84,.15);padding:3px 10px;border-radius:20px;border:1px solid rgba(29,185,84,.35)}.big-hero-title{font-size:36px;font-weight:900;color:#fff;line-height:1.15;margin-bottom:10px}.big-hero-desc{font-size:14px;color:#d1d5db;line-height:1.5;margin-bottom:20px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.big-hero-btns{display:flex;gap:12px;align-items:center}.hero-btn-play{background:#e50914;color:#fff;border:none;padding:12px 26px;border-radius:10px;font-size:14.5px;font-weight:800;cursor:pointer}.hero-btn-dl{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.22);padding:11px 22px;border-radius:10px;font-size:14px;font-weight:700;text-decoration:none}.hero-arrow{position:absolute;top:50%;transform:translateY(-50%);z-index:3;background:rgba(0,0,0,.55);color:#fff;border:1px solid rgba(255,255,255,.2);width:40px;height:40px;border-radius:50%;font-size:24px;cursor:pointer;display:flex;align-items:center;justify-content:center}.hero-arrow.left{left:14px}.hero-arrow.right{right:14px}.big-hero-dots{position:absolute;bottom:16px;right:24px;z-index:3;display:flex;gap:6px}.hero-dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.35);cursor:pointer}.hero-dot.active{width:22px;border-radius:6px;background:#e50914}@media(max-width:768px){.big-hero{height:280px!important;margin:12px auto 18px!important}.big-hero-content{padding:20px!important}.big-hero-title{font-size:22px!important}.big-hero-desc{font-size:12px!important;margin-bottom:14px!important}.hero-btn-play{padding:9px 18px!important;font-size:13px!important}.hero-btn-dl{padding:8px 14px!important;font-size:12.5px!important}}";
    document.head.appendChild(heroStyle);

    var hIdx = 0, hList = [];
    function drawHero() {
        var oldHero = document.querySelector(".hero");
if (oldHero) oldHero.style.display = "none";
        var mainApp = document.getElementById("mainApp");
        var top10 = document.getElementById("top10Container");
        if (!mainApp || !top10) return;
        var box = document.getElementById("bigHeroBanner");
        if (!box) {
            box = document.createElement("div");
            box.id = "bigHeroBanner";
            box.className = "big-hero";
            box.innerHTML = '<div class="big-hero-overlay"></div><button class="hero-arrow left" onclick="stepHero(-1)">&#8249;</button><button class="hero-arrow right" onclick="stepHero(1)">&#8250;</button><div class="big-hero-content"><div class="big-hero-badges"><span class="hero-tag" id="hTag">🔥 FEATURED</span><span class="hero-rating">★ 9.4</span><span class="hero-interp" id="hInterp"></span></div><h1 class="big-hero-title" id="hTitle">Welcome to NolanHub</h1><p class="big-hero-desc" id="hDesc">Stream Kinyarwanda translated movies, series, and music in HD.</p><div class="big-hero-btns"><button class="hero-btn-play" id="hPlay">▶ Watch Now</button><a class="hero-btn-dl" id="hDl" href="#" target="_blank">⬇ Download</a></div></div><div class="big-hero-dots" id="hDots"></div>';
                       top10.parentNode.insertBefore(box, top10);

        }
        if (!hList.length) return;
        if (hIdx >= hList.length) hIdx = 0;
        if (hIdx < 0) hIdx = hList.length - 1;
        var it = hList[hIdx];
        if (it.image) box.style.setProperty("background-image", "url('" + it.image + "')", "important");
        document.getElementById("hTitle").innerText = it.title || "Featured";
        document.getElementById("hTag").innerText = (it.type === "series" || it.isSeries) ? "📺 FEATURED SERIES" : "🔥 FEATURED MOVIE";
        var inp = document.getElementById("hInterp");
        if (it.interpreter) { inp.style.display = "inline-block"; inp.innerText = "🎙 " + it.interpreter; } else { inp.style.display = "none"; }
        document.getElementById("hDesc").innerText = it.description || "Watch in Full HD translated in Kinyarwanda on NolanHub.";
        document.getElementById("hPlay").onclick = function() { if (typeof playItem === "function") playItem(it.id); };
        var dl = document.getElementById("hDl");
        if (it.downloadUrl || it.videoUrl) { dl.style.display = "inline-block"; dl.href = it.downloadUrl || it.videoUrl; } else { dl.style.display = "none"; }
        var dots = "";
        for (var i = 0; i < hList.length; i++) dots += '<span class="hero-dot ' + (i === hIdx ? 'active' : '') + '" onclick="goHero(' + i + ')"></span>';
        document.getElementById("hDots").innerHTML = dots;
    }
    window.stepHero = function(d) { hIdx += d; drawHero(); };
    window.goHero = function(i) { hIdx = i; drawHero(); };
    setInterval(function() {
        if (typeof allMedia !== "undefined" && allMedia.length && !hList.length) {
            hList = allMedia.filter(function(m) { return (m.type || "").indexOf("music") !== 0 && m.image; }).slice(0, 5);
        }
        drawHero();
    }, 1000);
    setInterval(function() { if (hList.length > 1) { hIdx++; drawHero(); } }, 6000);
})();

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
    document.getElementById("ssPlayAudioBtn").onclick = function() {
        closeModal("singleSongModal");
        playBoomSong(song.id);
    };
    document.getElementById("ssDownloadMp3Btn").href = song.link || "#";
    document.getElementById("ssDownloadMp3Btn").onclick = function() { incrementView(song.id); };
    const vidUrl = song.videoLink || song.link;
    document.getElementById("ssWatchVideoBtn").onclick = function() {
        incrementView(song.id);
        window.open(vidUrl, "_blank");
    };
    document.getElementById("ssDownloadMp4Btn").href = vidUrl || "#";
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

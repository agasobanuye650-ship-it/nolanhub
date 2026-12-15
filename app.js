var BASE_URL = "https://" + ["nolanhub", "default", "rtdb"].join("-") + "." + ["firebaseio", "com"].join(".");
var ADMIN_PASS = "nolan2026";
var isAdmin = false;
var mediaList = new Array();
var newsList = new Array();
var commentsList = new Array();
var currentCategory = 'all';
var currentUser = JSON.parse(localStorage.getItem('nolanUser')) || null;

function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
}

function initUser() {
    if (currentUser) {
        document.getElementById('signupBtn').style.display = 'none';
        var badge = document.getElementById('userBadge');
        badge.style.display = 'inline-block';
        badge.textContent = "👤 " + currentUser.name + " (" + (currentUser.minutes || 0) + " min)";
        document.getElementById('commentName').value = currentUser.name;
    }
}

function registerUser() {
    var name = document.getElementById('regName').value.trim();
    var contact = document.getElementById('regContact').value.trim();
    if (!name || !contact) return alert("Andika amazina yawe na telefone cyangwa email!");
    var newUser = { name: name, contact: contact, minutes: 0, joinedAt: new Date().toLocaleDateString('rw-RW') };
    fetch(BASE_URL + "/users.json", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
    }).then(function(r) { return r.json(); }).then(function(res) {
        newUser.id = res.name;
        currentUser = newUser;
        localStorage.setItem('nolanUser', JSON.stringify(currentUser));
        closeModal('signupModal');
        initUser();
        alert("Murakaza neza kuri NolanHub, " + name + "!");
    });
}

function logoutUser() {
    if (confirm("Urashaka gusohoka muri konti yawe ya " + currentUser.name + "?")) {
        localStorage.removeItem('nolanUser');
        currentUser = null;
        location.reload();
    }
}

setInterval(function() {
    if (currentUser && currentUser.id && !document.hidden) {
        currentUser.minutes = (currentUser.minutes || 0) + 1;
        localStorage.setItem('nolanUser', JSON.stringify(currentUser));
        document.getElementById('userBadge').textContent = "👤 " + currentUser.name + " (" + currentUser.minutes + " min)";
        fetch(BASE_URL + "/users/" + currentUser.id + ".json", {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ minutes: currentUser.minutes })
        });
    }
}, 60000);

function openUsersModal() {
    var box = document.getElementById('usersListContainer');
    box.innerHTML = '<p style="color:#9ca3af;">Tegereza...</p>';
    openModal('usersModal');
    fetch(BASE_URL + "/users.json").then(function(r) { return r.json(); }).then(function(data) {
        box.innerHTML = '';
        if (!data) { box.innerHTML = '<p style="color:#9ca3af;">Nta munyamuryango uriyandikisha.</p>'; return; }
        var keys = Object.keys(data);
        box.appendChild(el('p', '', 'Abanyamuryango bose: ' + keys.length));
        keys.reverse().forEach(function(k) {
            var u = data[k];
            var row = el('div', 'user-row');
            row.appendChild(el('span', '', u.name + " (" + u.contact + ")"));
            row.appendChild(el('strong', '', (u.minutes || 0) + " min"));
            box.appendChild(row);
        });
    });
}

function adminLogin() {
    var pass = prompt("Andika ijambo ry'ibanga rya Admin:");
    if (pass === ADMIN_PASS) {
        isAdmin = true;
        document.getElementById('uploadBtn').style.display = 'inline-block';
        document.getElementById('newsBtn').style.display = 'inline-block';
        document.getElementById('usersBtn').style.display = 'inline-block';
        document.getElementById('adminLoginBtn').style.display = 'none';
        renderAll();
    } else if (pass !== null) {
        alert("Ijambo ry'ibanga si ryo!");
    }
}
function loadAllData() {
    fetch(BASE_URL + "/media.json").then(function(r) { return r.json(); }).then(function(d) {
        mediaList = d ? Object.keys(d).reverse().map(function(k) { d[k].id = k; return d[k]; }) : new Array();
        renderHero();
        renderTop10();
        renderMedia();
    });
    fetch(BASE_URL + "/news.json").then(function(r) { return r.json(); }).then(function(d) {
        newsList = d ? Object.keys(d).reverse().map(function(k) { d[k].id = k; return d[k]; }) : new Array();
        renderNews();
    });
    fetch(BASE_URL + "/comments.json").then(function(r) { return r.json(); }).then(function(d) {
        commentsList = d ? Object.keys(d).reverse().map(function(k) { d[k].id = k; return d[k]; }) : new Array();
        renderComments();
    });
}

function renderAll() { renderHero(); renderTop10(); renderMedia(); renderNews(); renderComments(); }

function renderHero() {
    var movies = mediaList.filter(function(m) { return m.type === 'movie'; });
    if (!movies.length) return;
    var featured = movies[0];
    var banner = document.getElementById('heroBanner');
    if (featured.image) {
        banner.style.backgroundImage = "linear-gradient(to top, #08090c 12%, rgba(8,9,12,0.3) 60%, rgba(8,9,12,0.75) 100%), linear-gradient(to right, #08090c 25%, transparent 100%), url('" + featured.image + "')";
    }
    document.getElementById('heroTag').textContent = '🔥 FILIME NSHYA ISOBANUYE';
    document.getElementById('heroTitle').textContent = featured.title;
    document.getElementById('heroMeta').textContent = "Umusobanuzi: " + featured.creator;
    document.getElementById('heroBtns').style.display = 'flex';
    document.getElementById('heroPlayBtn').onclick = function() { playItem(featured); };
    document.getElementById('heroDlBtn').href = featured.link || '#';
}

function renderTop10() {
    var movies = mediaList.filter(function(m) { return m.type === 'movie'; });
    var c = document.getElementById('top10Container');
    var row = document.getElementById('top10Grid');
    if (!movies.length) { c.style.display = 'none'; return; }
    c.style.display = 'block';
    row.innerHTML = '';
    movies.slice(0, 10).forEach(function(item, idx) {
        var box = el('div', 'top10-item');
        box.onclick = function() { playItem(item); };
        box.appendChild(el('div', 'giant-num', String(idx + 1)));
        var poster = el('div', 'top10-poster-box');
        if (item.image) { var img = el('img'); img.src = item.image; poster.appendChild(img); }
        else { poster.textContent = '🎬'; }
        box.appendChild(poster);
        row.appendChild(box);
    });
}

function renderMedia() {
    var grid = document.getElementById('mediaGrid');
    var q = document.getElementById('searchInput').value.toLowerCase();
    grid.innerHTML = '';
    mediaList.forEach(function(item) {
        if ((currentCategory === 'all' || item.type === currentCategory) &&
            (item.title.toLowerCase().indexOf(q) !== -1 || item.creator.toLowerCase().indexOf(q) !== -1)) {
            var card = el('div', 'card');
            var poster = el('div', 'card-poster');
            if (item.image) { var img = el('img'); img.src = item.image; poster.appendChild(img); }
            else { poster.textContent = item.type === 'movie' ? '🎬' : '🎵'; }
            card.appendChild(poster);

            var body = el('div', 'card-body');
            body.appendChild(el('span', 'badge ' + (item.type === 'movie' ? 'movie' : 'music'), item.type === 'movie' ? 'FILIME ISOBANUYE' : 'INDIRIMBO'));
            body.appendChild(el('div', 'card-title', item.title));
            body.appendChild(el('div', 'card-sub', item.creator));

            var actions = el('div', 'card-actions');
            var playBtn = el('button', 'btn-action btn-play', item.type === 'movie' ? '▶ Reba' : '▶ Umva');
            playBtn.onclick = function() { playItem(item); };
            var dlBtn = el('a', 'btn-action btn-download', '⬇ Download');
            dlBtn.href = item.link || '#';
            dlBtn.target = '_blank';
            actions.appendChild(playBtn);
            actions.appendChild(dlBtn);

            if (isAdmin && item.id) {
                var del = el('button', 'btn-action', '🗑️');
                del.style.cssText = 'background:#991b1b;color:white;max-width:40px;';
                del.onclick = function() { delItem('media', item.id); };
                actions.appendChild(del);
            }
            body.appendChild(actions);
            card.appendChild(body);
            grid.appendChild(card);
        }
    });
}

function renderNews() {
    var grid = document.getElementById('newsGrid');
    grid.innerHTML = newsList.length ? '' : '<p style="color:#9ca3af;">Nta makuru mashya y\'imyidagaduro aratangazwa.</p>';
    newsList.forEach(function(item) {
        var card = el('div', 'news-card');
        var top = el('div');
        top.appendChild(el('div', 'news-date', item.date || 'Amakuru Mashya'));
        top.appendChild(el('div', 'news-title', item.title));
        top.appendChild(el('div', 'news-body', item.body));
        card.appendChild(top);
        if (isAdmin && item.id) {
            var del = el('button', 'btn-action', 'Siba Inkuru');
            del.style.cssText = 'background:#991b1b;color:white;max-width:100px;';
            del.onclick = function() { delItem('news', item.id); };
            card.appendChild(del);
        }
        grid.appendChild(card);
    });
}

function renderComments() {
    var list = document.getElementById('commentsList');
    list.innerHTML = commentsList.length ? '' : '<p style="color:#9ca3af;font-size:13px;">Ba uwa mbere gutanga igitekerezo cyangwa gusaba filime!</p>';
    commentsList.forEach(function(item) {
        var div = el('div', 'comment-item');
        var box = el('div');
        box.appendChild(el('div', 'comment-author', item.name));
        box.appendChild(el('div', 'comment-text', item.text));
        div.appendChild(box);
        if (isAdmin && item.id) {
            var del = el('button', 'btn-action', '🗑️');
            del.style.cssText = 'background:#991b1b;color:white;max-width:35px;';
            del.onclick = function() { delItem('comments', item.id); };
            div.appendChild(del);
        }
        list.appendChild(div);
    });
}

function postData(path, payload, done) {
    fetch(BASE_URL + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        .then(function() { done(); loadAllData(); });
}

function addMedia() {
    var t = document.getElementById('mediaTitle').value;
    var c = document.getElementById('mediaCreator').value;
    if (!t || !c) return alert("Andika izina n'umusobanuzi/umuhanzi!");
    var payload = {
        type: document.getElementById('mediaType').value,
        title: t,
        creator: c,
        image: document.getElementById('mediaImage').value,
        link: document.getElementById('mediaLink').value || '#'
    };
    postData('/media.json', payload, function() {
        closeModal('uploadModal');
        document.getElementById('mediaTitle').value = '';
        document.getElementById('mediaCreator').value = '';
        document.getElementById('mediaImage').value = '';
        document.getElementById('mediaLink').value = '';
    });
}

function addNews() {
    var t = document.getElementById('newsTitle').value;
    var b = document.getElementById('newsBody').value;
    if (!t || !b) return alert("Andika umutwe n'ibisobanuro!");
    postData('/news.json', { title: t, body: b, date: new Date().toLocaleDateString('rw-RW') }, function() {
        closeModal('newsModal');
        document.getElementById('newsTitle').value = '';
        document.getElementById('newsBody').value = '';
    });
}

function addComment() {
    var n = document.getElementById('commentName').value;
    var t = document.getElementById('commentText').value;
    if (!n || !t) return alert("Andika izina ryawe n'igitekerezo!");
    postData('/comments.json', { name: n, text: t }, function() {
        document.getElementById('commentText').value = '';
    });
}

function delItem(folder, id) {
    if (confirm("Urashaka koko gusiba iki kintu?")) {
        fetch(BASE_URL + "/" + folder + "/" + id + ".json", { method: 'DELETE' }).then(loadAllData);
    }
}

function filterCategory(cat, btn) {
    currentCategory = cat;
    document.querySelectorAll('.tab-btn').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
    renderMedia();
}

function openModal(id) { document.getElementById(id).style.display = 'flex'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }

function playItem(item) {
    if (item.link && item.link !== '#') return window.open(item.link, '_blank');
    document.getElementById('nowPlayingTitle').innerText = item.title;
    document.getElementById('nowPlayingSub').innerText = " - " + item.creator;
    document.getElementById('playerBar').style.display = 'flex';
}

function closePlayer() { document.getElementById('playerBar').style.display = 'none'; }

initUser();
loadAllData();

var BASE_URL = "https://" + ["nolanhub", "default", "rtdb"].join("-") + "." + ["firebaseio", "com"].join(".");
var ADMIN_PASS = "nolan2026";
var isAdmin = false;
var mediaList = [];
var newsList = [];
var commentsList = [];
var currentCategory = 'all';

function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
}

function adminLogin() {
    var pass = prompt("Andika ijambo ry'ibanga rya Admin:");
    if (pass === ADMIN_PASS) {
        isAdmin = true;
        document.getElementById('uploadBtn').style.display = 'inline-block';
        document.getElementById('newsBtn').style.display = 'inline-block';
        document.getElementById('adminLoginBtn').style.display = 'none';
        renderAll();
    } else if (pass !== null) {
        alert("Ijambo ry'ibanga si ryo!");
    }
}

function loadAllData() {
    fetch(BASE_URL + "/media.json").then(function(r) { return r.json(); }).then(function(d) {
        mediaList = d ? Object.keys(d).reverse().map(function(k) { d[k].id = k; return d[k]; }) : [];
        renderTop10();
        renderMedia();
    });
    fetch(BASE_URL + "/news.json").then(function(r) { return r.json(); }).then(function(d) {
        newsList = d ? Object.keys(d).reverse().map(function(k) { d[k].id = k; return d[k]; }) : [];
        renderNews();
    });
    fetch(BASE_URL + "/comments.json").then(function(r) { return r.json(); }).then(function(d) {
        commentsList = d ? Object.keys(d).reverse().map(function(k) { d[k].id = k; return d[k]; }) : [];
        renderComments();
    });
}

function renderAll() { renderTop10(); renderMedia(); renderNews(); renderComments(); }

function renderTop10() {
    var c = document.getElementById('top10Container');
    var row = document.getElementById('top10Grid');
    if (!mediaList.length) { c.style.display = 'none'; return; }
    c.style.display = 'block';
    row.innerHTML = '';
    mediaList.slice(0, 10).forEach(function(item, idx) {
        var card = el('div', 'top10-card');
        card.onclick = function() { playIndex(idx); };
        card.appendChild(el('div', 'rank-badge', '#' + (idx + 1)));
        var poster = el('div', 'top10-poster');
        if (item.image) { var img = el('img'); img.src = item.image; poster.appendChild(img); }
        else { poster.textContent = item.type === 'movie' ? '🎬' : '🎵'; }
        card.appendChild(poster);
        var info = el('div', 'top10-info');
        info.appendChild(el('div', 'top10-title', item.title));
        card.appendChild(info);
        row.appendChild(card);
    });
}

function renderMedia() {
    var grid = document.getElementById('mediaGrid');
    var q = document.getElementById('searchInput').value.toLowerCase();
    grid.innerHTML = '';
    mediaList.forEach(function(item, idx) {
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
            playBtn.onclick = function() { playIndex(idx); };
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
    var t = document.getElementById('mediaTitle').value, c = document.getElementById('mediaCreator').value;
    if (!t || !c) return alert("Andika izina n'umusobanuzi/umuhanzi!");
    postData('/media.json', {
        type: document.getElementById('mediaType').value, title: t, creator: c,
        image: document.getElementById('mediaImage').value, link: document.getElementById('mediaLink').value || '#'
    }, function() {
        closeModal('uploadModal');
        ['mediaTitle', 'mediaCreator', 'mediaImage', 'mediaLink'].forEach(function(id) { document.getElementById(id).value = ''; });
    });
}

function addNews() {
    var t = document.getElementById('newsTitle').value, b = document.getElementById('newsBody').value;
    if (!t || !b) return alert("Andika umutwe n'ibisobanuro!");
    postData('/news.json', { title: t, body: b, date: new Date().toLocaleDateString('rw-RW') }, function() {
        closeModal('newsModal');
        document.getElementById('newsTitle').value = '';
        document.getElementById('newsBody').value = '';
    });
}

function addComment() {
    var n = document.getElementById('commentName').value, t = document.getElementById('commentText').value;
    if (!n || !t) return alert("Andika izina ryawe n'igitekerezo!");
    postData('/comments.json', { name: n, text: t }, function() {
        document.getElementById('commentName').value = '';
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
function playIndex(idx) {
    var item = mediaList[idx];
    if (item.link && item.link !== '#') return window.open(item.link, '_blank');
    document.getElementById('nowPlayingTitle').innerText = item.title;
    document.getElementById('nowPlayingSub').innerText = " - " + item.creator;
    document.getElementById('playerBar').style.display = 'flex';
}
function closePlayer() { document.getElementById('playerBar').style.display = 'none'; }

loadAllData();

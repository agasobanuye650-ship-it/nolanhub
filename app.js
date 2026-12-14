var HOST = ["nolanhub", "default", "rtdb"].join("-");
var DOMAIN = ["firebaseio", "com"].join(".");
var BASE_URL = "https://" + HOST + "." + DOMAIN;
var MEDIA_URL = BASE_URL + "/media.json";
var NEWS_URL = BASE_URL + "/news.json";
var COMMENTS_URL = BASE_URL + "/comments.json";

var ADMIN_PASS = "nolan2026";
var isAdmin = false;
var mediaList = new Array();
var newsList = new Array();
var commentsList = new Array();
var currentCategory = 'all';

function loadAllData() {
    loadMedia();
    loadNews();
    loadComments();
}

function adminLogin() {
    var pass = prompt("Andika ijambo ry'ibanga rya Admin:");
    if (pass === ADMIN_PASS) {
        isAdmin = true;
        document.getElementById('uploadBtn').style.display = 'inline-block';
        document.getElementById('newsBtn').style.display = 'inline-block';
        document.getElementById('adminLoginBtn').style.display = 'none';
        alert("Ikaze Admin! Ubu ushobora gushyiraho filime, amakuru, cyangwa gusiba ibitekerezo.");
        renderMedia();
        renderNews();
        renderComments();
    } else if (pass !== null) {
        alert("Ijambo ry'ibanga si ryo!");
    }
}

function loadMedia() {
    var grid = document.getElementById('mediaGrid');
    grid.innerHTML = '<p style="color:#9ca3af;">Tegereza gato...</p>';
    fetch(MEDIA_URL)
        .then(function(r) { return r.json(); })
        .then(function(data) {
            mediaList = new Array();
            if (data) {
                var keys = Object.keys(data);
                for (var i = keys.length - 1; i >= 0; i--) {
                    var item = data[keys[i]];
                    item.id = keys[i];
                    mediaList.push(item);
                }
            }
            renderTop10();
            renderMedia();
        });
}

function renderTop10() {
    var container = document.getElementById('top10Container');
    var row = document.getElementById('top10Grid');
    if (mediaList.length === 0) { container.style.display = 'none'; return; }
    container.style.display = 'block';
    row.innerHTML = '';

    var limit = mediaList.length > 10 ? 10 : mediaList.length;
    for (var i = 0; i < limit; i++) {
        (function(idx) {
            var item = mediaList[idx];
            var card = document.createElement('div');
            card.className = 'top10-card';
            card.onclick = function() { playIndex(idx); };

            var rank = document.createElement('div');
            rank.className = 'rank-badge';
            rank.textContent = '#' + (idx + 1);

            var poster = document.createElement('div');
            poster.className = 'top10-poster';
            if (item.image) {
                var img = document.createElement('img');
                img.src = item.image;
                poster.appendChild(img);
            } else {
                poster.textContent = item.type === 'movie' ? '🎬' : '🎵';
            }

            var info = document.createElement('div');
            info.className = 'top10-info';
            var title = document.createElement('div');
            title.className = 'top10-title';
            title.textContent = item.title;
            info.appendChild(title);

            card.appendChild(rank);
            card.appendChild(poster);
            card.appendChild(info);
            row.appendChild(card);
        })(i);
    }
}

function renderMedia() {
    var grid = document.getElementById('mediaGrid');
    var search = document.getElementById('searchInput').value.toLowerCase();
    grid.innerHTML = '';

    if (mediaList.length === 0) {
        grid.innerHTML = '<p style="color:#9ca3af;">Nta filime cyangwa indirimbo zirashyirwaho.</p>';
        return;
    }

    for (var i = 0; i < mediaList.length; i++) {
        (function(idx) {
            var item = mediaList[idx];
            var matchesCat = (currentCategory === 'all' || item.type === currentCategory);
            var matchesSearch = (item.title.toLowerCase().indexOf(search) !== -1 || item.creator.toLowerCase().indexOf(search) !== -1);

            if (matchesCat && matchesSearch) {
                var card = document.createElement('div');
                card.className = 'card';

                var poster = document.createElement('div');
                poster.className = 'card-poster';
                if (item.image) {
                    var img = document.createElement('img');
                    img.src = item.image;
                    poster.appendChild(img);
                } else {
                    poster.textContent = item.type === 'movie' ? '🎬' : '🎵';
                }

                var body = document.createElement('div');
                body.className = 'card-body';

                var badge = document.createElement('span');
                badge.className = 'badge ' + (item.type === 'movie' ? 'movie' : 'music');
                badge.textContent = item.type === 'movie' ? 'FILIME ISOBANUYE' : 'INDIRIMBO';

                var title = document.createElement('div');
                title.className = 'card-title';
                title.textContent = item.title;

                var sub = document.createElement('div');
                sub.className = 'card-sub';
                sub.textContent = item.creator;

                var actions = document.createElement('div');
                actions.className = 'card-actions';

                var playBtn = document.createElement('button');
                playBtn.className = 'btn-action btn-play';
                playBtn.textContent = item.type === 'movie' ? '▶ Reba' : '▶ Umva';
                playBtn.onclick = function() { playIndex(idx); };

                var dlBtn = document.createElement('a');
                dlBtn.className = 'btn-action btn-download';
                dlBtn.href = item.link || '#';
                dlBtn.target = '_blank';
                dlBtn.textContent = '⬇ Download';

                actions.appendChild(playBtn);
                actions.appendChild(dlBtn);

                if (isAdmin && item.id) {
                    var delBtn = document.createElement('button');
                    delBtn.className = 'btn-action';
                    delBtn.style.background = '#991b1b';
                    delBtn.style.color = 'white';
                    delBtn.style.maxWidth = '40px';
                    delBtn.textContent = '🗑️';
                    delBtn.onclick = function() { deleteItem('media', item.id, loadMedia); };
                    actions.appendChild(delBtn);
                }

                body.appendChild(badge);
                body.appendChild(title);
                body.appendChild(sub);
                body.appendChild(actions);
                card.appendChild(poster);
                card.appendChild(body);
                grid.appendChild(card);
            }
        })(i);
    }
}

function addMedia() {
    var type = document.getElementById('mediaType').value;
    var title = document.getElementById('mediaTitle').value;
    var creator = document.getElementById('mediaCreator').value;
    var image = document.getElementById('mediaImage').value;
    var link = document.getElementById('mediaLink').value;
    if (!title || !creator) { alert("Andika izina n'umusobanuzi cyangwa umuhanzi!"); return; }

    fetch(MEDIA_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: type, title: title, creator: creator, image: image, link: link || '#', createdAt: Date.now() })
    }).then(function() {
        closeModal('uploadModal');
        document.getElementById('mediaTitle').value = '';
        document.getElementById('mediaCreator').value = '';
        document.getElementById('mediaImage').value = '';
        document.getElementById('mediaLink').value = '';
        loadMedia();
    });
}

function loadNews() {
    fetch(NEWS_URL)
        .then(function(r) { return r.json(); })
        .then(function(data) {
            newsList = new Array();
            if (data) {
                var keys = Object.keys(data);
                for (var i = keys.length - 1; i >= 0; i--) {
                    var item = data[keys[i]];
                    item.id = keys[i];
                    newsList.push(item);
                }
            }
            renderNews();
        });
}

function renderNews() {
    var grid = document.getElementById('newsGrid');
    grid.innerHTML = '';
    if (newsList.length === 0) {
        grid.innerHTML = '<p style="color:#9ca3af;">Nta makuru mashya y\'imyidagaduro aratangazwa.</p>';
        return;
    }
    for (var i = 0; i < newsList.length; i++) {
        (function(item) {
            var card = document.createElement('div');
            card.className = 'news-card';

            var top = document.createElement('div');
            var date = document.createElement('div');
            date.className = 'news-date';
            date.textContent = item.date || 'Amakuru Mashya';

            var title = document.createElement('div');
            title.className = 'news-title';
            title.textContent = item.title;

            var body = document.createElement('div');
            body.className = 'news-body';
            body.textContent = item.body;

            top.appendChild(date);
            top.appendChild(title);
            top.appendChild(body);
            card.appendChild(top);

            if (isAdmin && item.id) {
                var delBtn = document.createElement('button');
                delBtn.className = 'btn-action';
                delBtn.style.background = '#991b1b';
                delBtn.style.color = 'white';
                delBtn.style.maxWidth = '100px';
                delBtn.textContent = 'Siba Inkuru';
                delBtn.onclick = function() { deleteItem('news', item.id, loadNews); };
                card.appendChild(delBtn);
            }
            grid.appendChild(card);
        })(newsList[i]);
    }
}

function addNews() {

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
    var title = document.getElementById('newsTitle').value;
    var body = document.getElementById('newsBody').value;
    if (!title || !body) { alert("Andika umutwe n'ibisobanuro by'inkuru!"); return; }
    var today = new Date().toLocaleDateString('rw-RW');

    fetch(NEWS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title, body: body, date: today })
    }).then(function() {
        closeModal('newsModal');
        document.getElementById('newsTitle').value = '';
        document.getElementById('newsBody').value = '';
        loadNews();
    });
}

function loadComments() {
    fetch(COMMENTS_URL)
        .then(function(r) { return r.json(); })
        .then(function(data) {
            commentsList = new Array();
            if (data) {
                var keys = Object.keys(data);
                for (var i = keys.length - 1; i >= 0; i--) {
                    var item = data[keys[i]];
                    item.id = keys[i];
                    commentsList.push(item);
                }
            }
            renderComments();
        });
}

function renderComments() {
    var list = document.getElementById('commentsList');
    list.innerHTML = '';
    if (commentsList.length === 0) {
        list.innerHTML = '<p style="color:#9ca3af; font-size:13px;">Ba uwa mbere gutanga igitekerezo cyangwa gusaba filime!</p>';
        return;
    }
    for (var i = 0; i < commentsList.length; i++) {
        (function(item) {
            var div = document.createElement('div');
            div.className = 'comment-item';

            var content = document.createElement('div');
            var author = document.createElement('div');
            author.className = 'comment-author';
            author.textContent = item.name;

            var text = document.createElement('div');
            text.className = 'comment-text';
            text.textContent = item.text;

            content.appendChild(author);
            content.appendChild(text);
            div.appendChild(content);

            if (isAdmin && item.id) {
                var delBtn = document.createElement('button');
                delBtn.className = 'btn-action';
                delBtn.style.background = '#991b1b';
                delBtn.style.color = 'white';
                delBtn.style.maxWidth = '35px';
                delBtn.textContent = '🗑️';
                delBtn.onclick = function() { deleteItem('comments', item.id, loadComments); };
                div.appendChild(delBtn);
            }
            list.appendChild(div);
        })(commentsList[i]);
    }
}

function addComment() {
    var name = document.getElementById('commentName').value;
    var text = document.getElementById('commentText').value;
    if (!name || !text) { alert("Andika izina ryawe n'igitekerezo!"); return; }

    fetch(COMMENTS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, text: text })
    }).then(function() {
        document.getElementById('commentName').value = '';
        document.getElementById('commentText').value = '';
        loadComments();
    });
}

function deleteItem(folder, id, callback) {
    if (!confirm("Urashaka koko gusiba iki kintu?")) return;
    fetch(BASE_URL + "/" + folder + "/" + id + ".json", { method: 'DELETE' })
        .then(function() { callback(); });
}

function filterCategory(cat, btn) {
    currentCategory = cat;
    var btns = document.querySelectorAll('.tab-btn');
    for (var i = 0; i < btns.length; i++) { btns[i].classList.remove('active'); }
    btn.classList.add('active');
    renderMedia();
}

function openModal(id) { document.getElementById(id).style.display = 'flex'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }

function playIndex(idx) {
    var item = mediaList[idx];
    if (item.link && item.link !== '#') { window.open(item.link, '_blank'); return; }
    document.getElementById('nowPlayingTitle').innerText = item.title;
    document.getElementById('nowPlayingSub').innerText = " - " + item.creator;
    document.getElementById('playerBar').style.display = 'flex';
}

function closePlayer() { document.getElementById('playerBar').style.display = 'none'; }

loadAllData();

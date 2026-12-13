var HOST = ["nolanhub", "default", "rtdb"].join("-");
var DOMAIN = ["firebaseio", "com"].join(".");
var BASE_URL = "https://" + HOST + "." + DOMAIN;
var DB_URL = BASE_URL + "/media.json";
var ADMIN_PASS = "nolan2026";
var isAdmin = false;
var mediaList = [];
var currentCategory = 'all';

function loadMediaFromFirebase() {
    var grid = document.getElementById('mediaGrid');
    grid.innerHTML = '<p style="color:#9ca3af;">Tegereza gato, turimo gushaka filime n\'indirimbo...</p>';

    fetch(DB_URL)
        .then(function(response) {
            if (!response.ok) { throw new Error("HTTP " + response.status); }
            return response.json();
        })
        .then(function(data) {
            mediaList = [];
            if (data) {
                var keys = Object.keys(data);
                for (var i = keys.length - 1; i >= 0; i--) {
                    var key = keys[i];
                    var item = data[key];
                    item.id = key;
                    mediaList.push(item);
                }
            }
            renderMedia();
        })
        .catch(function(error) {
            grid.innerHTML = '<p style="color:#ff5252;">Ikibazo (' + DB_URL + '): ' + error.message + '</p>';
        });
}

function adminLogin() {
    var pass = prompt("Andika ijambo ry'ibanga rya Admin:");
    if (pass === ADMIN_PASS) {
        isAdmin = true;
        document.getElementById('uploadBtn').style.display = 'inline-block';
        document.getElementById('adminLoginBtn').style.display = 'none';
        alert("Ikaze Admin! Ubu ushobora gushyiraho filime n'indirimbo.");
        renderMedia();
    } else if (pass !== null) {
        alert("Ijambo ry'ibanga si ryo!");
    }
}

function renderMedia() {
    var grid = document.getElementById('mediaGrid');
    var search = document.getElementById('searchInput').value.toLowerCase();
    grid.innerHTML = '';

    if (mediaList.length === 0) {
        grid.innerHTML = '<p style="color:#9ca3af;">Nta filime cyangwa indirimbo zirashyirwaho. Kanda kuri Admin ushyireho iya mbere!</p>';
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
                    img.alt = item.title;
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
                    delBtn.onclick = function() { deleteMedia(item.id); };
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

function filterCategory(cat, btn) {
    currentCategory = cat;
    var btns = document.querySelectorAll('.tab-btn');
    for (var i = 0; i < btns.length; i++) { btns[i].classList.remove('active'); }
    btn.classList.add('active');
    renderMedia();
}

function openModal() { document.getElementById('uploadModal').style.display = 'flex'; }
function closeModal() { document.getElementById('uploadModal').style.display = 'none'; }

function addMedia() {
    var type = document.getElementById('mediaType').value;
    var title = document.getElementById('mediaTitle').value;
    var creator = document.getElementById('mediaCreator').value;
    var image = document.getElementById('mediaImage').value;
    var link = document.getElementById('mediaLink').value;

    if (!title || !creator) {
        alert("Andika izina n'umusobanuzi cyangwa umuhanzi!");
        return;
    }

    var newItem = {
        type: type,
        title: title,
        creator: creator,
        image: image,
        link: link || '#',
        createdAt: Date.now()
    };

    fetch(DB_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
    })
    .then(function(response) {
        if (!response.ok) { throw new Error("Firebase yanze: " + response.status); }
        return response.json();
    })
    .then(function() {
        closeModal();
        document.getElementById('mediaTitle').value = '';
        document.getElementById('mediaCreator').value = '';
        document.getElementById('mediaImage').value = '';
        document.getElementById('mediaLink').value = '';
        loadMediaFromFirebase();
    })
    .catch(function(err) {
        alert("Ikibazo (" + DB_URL + "): " + err.message);
    });
}

function deleteMedia(id) {
    if (!confirm("Urashaka koko gusiba iki gihangano?")) return;
    var deleteUrl = BASE_URL + "/media/" + id + ".json";
    fetch(deleteUrl, { method: 'DELETE' })
        .then(function() {
            loadMediaFromFirebase();
        });
}

function playIndex(idx) {
    var item = mediaList[idx];
    if (item.link && item.link !== '#') {
        window.open(item.link, '_blank');
        return;
    }
    document.getElementById('nowPlayingTitle').innerText = item.title;
    document.getElementById('nowPlayingSub').innerText = " - " + item.creator;
    document.getElementById('playerBar').style.display = 'flex';
}

function closePlayer() { document.getElementById('playerBar').style.display = 'none'; }

loadMediaFromFirebase();

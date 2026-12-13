var ADMIN_PASS = "nolan2026";
var mediaList = JSON.parse(localStorage.getItem('nolanHubData')) || [
    { type: 'movie', title: 'Extraction 2 (Agasobanuye)', creator: 'Rocky Kirabiranya', image: '', link: '#' },
    { type: 'music', title: 'Katerina (Official Audio)', creator: 'Bruce Melodie', image: '', link: '#' },
    { type: 'movie', title: 'Fast X (Agasobanuye)', creator: 'Junior Giti', image: '', link: '#' },
    { type: 'music', title: 'Selebura (New Hit)', creator: 'Chriss Eazy', image: '', link: '#' }
];
var currentCategory = 'all';

function adminLogin() {
    var pass = prompt("Andika ijambo ry'ibanga rya Admin:");
    if (pass === ADMIN_PASS) {
        document.getElementById('uploadBtn').style.display = 'inline-block';
        document.getElementById('adminLoginBtn').style.display = 'none';
        alert("Ikaze Admin! Ubu ushobora gushyiraho filime n'indirimbo.");
    } else if (pass !== null) {
        alert("Ijambo ry'ibanga si ryo!");
    }
}

function renderMedia() {
    var grid = document.getElementById('mediaGrid');
    var search = document.getElementById('searchInput').value.toLowerCase();
    grid.innerHTML = '';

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
    if (!title || !creator) { alert("Andika izina n'umusobanuzi cyangwa umuhanzi!"); return; }
    mediaList.unshift({ type: type, title: title, creator: creator, image: image, link: link || '#' });
    localStorage.setItem('nolanHubData', JSON.stringify(mediaList));
    renderMedia();
    closeModal();
    document.getElementById('mediaTitle').value = '';
    document.getElementById('mediaCreator').value = '';
    document.getElementById('mediaImage').value = '';
    document.getElementById('mediaLink').value = '';
}

function playIndex(idx) {
    var item = mediaList[idx];
    if (item.link && item.link !== '#') { window.open(item.link, '_blank'); return; }
    document.getElementById('nowPlayingTitle').innerText = item.title;
    document.getElementById('nowPlayingSub').innerText = " - " + item.creator;
    document.getElementById('playerBar').style.display = 'flex';
}

function closePlayer() { document.getElementById('playerBar').style.display = 'none'; }
renderMedia();

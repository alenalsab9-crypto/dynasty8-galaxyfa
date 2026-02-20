// FILTER
function doFilter(type, btn) {
  var cards = document.querySelectorAll('#propGrid .pcard');
  for (var i = 0; i < cards.length; i++) {
    var c = cards[i];
    if (type === 'all') {
      c.style.display = '';
    } else {
      c.style.display = (c.getAttribute('data-cat') === type) ? '' : 'none';
    }
  }
  var btns = document.querySelectorAll('.fbtn');
  for (var j = 0; j < btns.length; j++) btns[j].classList.remove('on');
  if (btn) btn.classList.add('on');
  document.getElementById('catalogue').scrollIntoView({ behavior: 'smooth' });
}

function showCat(type) {
  var btn = document.getElementById('fb-' + type);
  doFilter(type, btn);
}

// UPLOAD
var _pendingSrc = null;

function handleUpload(e) {
  var files = e.target.files;
  for (var i = 0; i < files.length; i++) {
    (function(file) {
      var reader = new FileReader();
      reader.onload = function(ev) { addToGallery(ev.target.result, file.name); };
      reader.readAsDataURL(file);
    })(files[i]);
  }
}

function addToGallery(src, name) {
  var label = name.replace(/\.[^/.]+$/, '');
  var key = 'img_' + Date.now() + '_' + Math.random().toString(36).substr(2,5);
  window[key] = src;
  var grid = document.getElementById('galGrid');
  var div = document.createElement('div');
  div.className = 'gal-item';
  div.innerHTML =
    '<img src="' + src + '" alt="">' +
    '<div class="gal-ov">' +
      '<div class="gal-nm">' + label + '</div>' +
      '<button class="gal-add" onclick="openModal(\'' + key + '\',\'' + label.replace(/'/g,'&#39;') + '\')">+ Ajouter au catalogue</button>' +
      '<button class="gal-del" onclick="this.closest(\'.gal-item\').remove()">Supprimer</button>' +
    '</div>';
  grid.appendChild(div);
}

// MODAL
function openModal(key, label) {
  _pendingSrc = window[key] || null;
  document.getElementById('mName').value = label;
  document.getElementById('mLoc').value = '';
  document.getElementById('mPrice').value = '';
  document.getElementById('modalOv').classList.add('open');
}

function closeModal() {
  document.getElementById('modalOv').classList.remove('open');
  _pendingSrc = null;
}

document.getElementById('modalOv').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

function confirmListing() {
  var name  = document.getElementById('mName').value  || 'Mon bien';
  var loc   = document.getElementById('mLoc').value   || 'Los Santos';
  var type  = document.getElementById('mType').value;
  var price = document.getElementById('mPrice').value || 'Sur demande';

  var icons  = { villa:'🏡', immeuble:'🏢', entrepot:'🏭', entreprise:'🏬', motel:'🏨', garage:'🚗' };
  var labels = { villa:'Villa', immeuble:'Immeuble', entrepot:'Entrepôt', entreprise:'Entreprise', motel:'Motel', garage:'Garage' };

  var card = document.createElement('div');
  card.className = 'pcard';
  card.setAttribute('data-cat', 'custom');

  var imgHtml = _pendingSrc
    ? '<img class="pcard-rimg" src="' + _pendingSrc + '" alt=""><div class="pbadge b-vt">Nouveau</div>'
    : '<div class="pcard-emoji">' + (icons[type] || '🏠') + '</div><div class="pbadge b-vt">Nouveau</div>';

  var priceFmt = price.indexOf('$') >= 0 ? price : '$' + price;

  card.innerHTML =
    '<div class="pcard-img">' + imgHtml + '</div>' +
    '<div class="pcard-body">' +
      '<div class="pcard-type">' + (labels[type]||'Bien') + '</div>' +
      '<div class="pcard-name">' + name + '</div>' +
      '<div class="pcard-loc">📍 ' + loc + '</div>' +
      '<div class="pcard-specs"><span class="sp">' + (icons[type]||'🏠') + ' ' + (labels[type]||'Bien') + '</span></div>' +
      '<div class="pcard-price">' + priceFmt + ' <small>/ vente</small></div>' +
    '</div>';

  document.getElementById('propGrid').appendChild(card);
  closeModal();
  var btn = document.getElementById('fb-custom');
  doFilter('custom', btn);
}

// DRAG & DROP
var dz = document.getElementById('dropZone');
dz.addEventListener('dragover', function(e) { e.preventDefault(); dz.style.borderColor = 'var(--green-bright)'; });
dz.addEventListener('dragleave', function() { dz.style.borderColor = ''; });
dz.addEventListener('drop', function(e) {
  e.preventDefault();
  dz.style.borderColor = '';
  handleUpload({ target: { files: e.dataTransfer.files } });
});

// FORM
function sendForm() {
  //  WEBHOOK DISCORD 
  const webhookUrl = "https://discord.com/api/webhooks/1474386359085961226/AkxOYpkMiBagdNqWa0gVoxnCoWttMiD2hzUvJvMu0EoHVPQGqoUWl4_mBQSXfsxAlOhq";
  alert('✅ Demande envoyée !\nNotre équipe vous contactera sous 24h.\nBienvenue chez Dynasty 8 Galaxy FA !');
}

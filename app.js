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

// FORM (Discord Webhook)
function sendForm() {
  var webhook = "https://discord.com/api/webhooks/1474386359085961226/AkxOYpkMiBagdNqWa0gVoxnCoWttMiD2hzUvJvMu0EoHVPQGqoUWl4_mBQSXfsxAlOhq";

  var prenom   = document.getElementById('f-prenom').value  || "Non renseigné";
  var nom      = document.getElementById('f-nom').value     || "Non renseigné";
  var discord  = document.getElementById('f-discord').value || "Non renseigné";
  var typeBien = document.getElementById('f-type').value    || "Non renseigné";
  var budget   = document.getElementById('f-budget').value  || "Non renseigné";
  var message  = document.getElementById('f-message').value || "Aucun message";

  var embed = {
    embeds: [{
      title: "🏠 Nouvelle demande — Dynasty 8 Galaxy FA",
      color: 0x2ecc71,
      fields: [
        { name: "👤 Nom", value: prenom + " " + nom, inline: true },
        { name: "💬 Discord", value: discord, inline: true },
        { name: "🏡 Type de bien", value: typeBien, inline: true },
        { name: "💰 Budget", value: budget, inline: true },
        { name: "📝 Message", value: message, inline: false }
      ],
      footer: { text: "Dynasty 8 Galaxy FA • Los Santos" },
      timestamp: new Date().toISOString()
    }]
  };

  // POST via form + iframe (contournement)
  var form = document.createElement('form');
  form.method = 'POST';
  form.action = webhook;
  form.enctype = 'application/x-www-form-urlencoded';
  form.target = 'discord-iframe';
  form.style.display = 'none';

  var payload = JSON.stringify(embed);
  var input = document.createElement('input');
  input.type = 'hidden';
  input.name = 'payload_json';
  input.value = payload;
  form.appendChild(input);
  document.body.appendChild(form);

  var iframe = document.getElementById('discord-iframe');
  if (!iframe) {
    iframe = document.createElement('iframe');
    iframe.name = 'discord-iframe';
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
  }

  iframe.onload = function() {
    alert("✅ Demande envoyée ! Notre équipe vous contactera bientôt sur Discord.");
    document.getElementById('f-prenom').value  = "";
    document.getElementById('f-nom').value     = "";
    document.getElementById('f-discord').value = "";
    document.getElementById('f-budget').value  = "";
    document.getElementById('f-message').value = "";
    document.body.removeChild(form);
  };

  form.submit();
}

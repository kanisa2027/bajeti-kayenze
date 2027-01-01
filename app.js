// app.js - Ubongo wa Mfumo Wenye Kasi ya Juu
const API_KEY = "AIzaSyAJuGAzt-iO9czObVVs24OfWp3UPYMis6Y";
const PROJECT_ID = "bajeti-ya-kanisa";
const G_COM = String.fromCharCode(103,111,111,103,108,101,97,112,105,115,46,99,111,109);
const AUTH_HOST = "https://identitytoolkit." + G_COM;
const BASE_DB = "https://firestore." + G_COM + "/v1/projects/" + PROJECT_ID + "/databases/(default)/documents";

setTimeout(() => {
  window.googleTranslateElementInit = function() {
    new google.translate.TranslateElement({ pageLanguage: 'sw', includedLanguages: 'sw,en,fr', layout: google.translate.TranslateElement.InlineLayout.SIMPLE }, 'google_translate_element');
  };
  const gtS = document.createElement('script');
  gtS.src = "https://translate." + String.fromCharCode(103,111,111,103,108,101,46,99,111,109) + "/translate_a/element.js?cb=googleTranslateElementInit";
  document.body.appendChild(gtS);
}, 1200);

const SDA_DEPARTMENTS = [
  { group: "UONGOZI & UTAWALA", items: ["Ofisi ya Mchungaji", "Baraza la Wazee / Ofisi ya Mzee", "Ofisi ya Karani / Katibu", "Ofisi ya Mweka Hazina", "Kamati ya Fedha", "Mashemasi (Wanaume)", "Mashemasi (Wanawake)"] },
  { group: "HUDUMA ZA KIROHO & UINJILISTI", items: ["Huduma za Uinjilisti / Personal Ministries", "Shule ya Sabato (Sabbath School)", "Idara ya Uwakili (Stewardship)", "Idara ya Ubatizo & Mafundisho", "Idara ya Maombi", "Idara ya Muziki & Kwaya", "Idara ya Mawasiliano (Communication)"] },
  { group: "VIJANA, WATOTO & FAMILIA", items: ["Huduma za Watoto (Children's Ministries)", "Wavumbuzi (Adventurers)", "Watafuta Njia (Pathfinders)", "Mabalozi (Ambassadors)", "Vijana Wakubwa (AY / Young Adults)", "Huduma za Wanawake (Dorcas)", "Huduma za Wanaume (AMO)", "Huduma za Familia (Family Ministries)"] },
  { group: "ELIMU, AFYA & MAENDELEO", items: ["Idara ya Elimu (Education)", "Idara ya Afya na Kiasi (Health)", "Idara ya Uchapishaji (Publishing)", "Idara ya Uhuru wa Kidini (PARL)", "Idara ya Miradi & Ujenzi", "Idara ya Mazingira & Usafi", "Idara ya Usalama & Mapokezi"] }
];

function checkAuth(allowedRoles = []) {
  const user = JSON.parse(localStorage.getItem('sda_user'));
  if (!user || !user.token) { window.location.href = "index.html"; return null; }

  if (user.role !== 'it') {
    fetch(BASE_DB + "/districts/__system_settings__").then(r => r.json()).then(doc => {
      if (doc.fields && doc.fields.maintenanceMode && doc.fields.maintenanceMode.booleanValue === true) {
        alert("SAMAHANI: Mfumo umezimwa kwa muda na IT Admin kwa ajili ya matengenezo. Tafadhali jaribu tena baadaye.");
        logout();
      }
      if (doc.fields && doc.fields.allowPastorDelete) {
        localStorage.setItem('it_allow_pastor_delete', doc.fields.allowPastorDelete.booleanValue ? 'true' : 'false');
      }
    }).catch(() => {});
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role) && user.role !== 'it') {
    redirectByRole(user.role); return null;
  }
  return user;
}

function redirectByRole(role) {
  if (role === 'it') window.location.href = "it.html";
  else if (role === 'mchungaji') window.location.href = "mchungaji.html";
  else if (role === 'karani' || role === 'katibu_mtaa') window.location.href = "karani.html";
  else if (role === 'mhazini' || role === 'mhazini_mtaa') window.location.href = "mhazini.html";
  else if (role === 'mzee') window.location.href = "mzee.html";
  else window.location.href = "dashboard.html";
}

function logout() { localStorage.removeItem('sda_user'); window.location.href = "index.html"; }
function toggleDarkMode() { document.body.classList.toggle('dark-mode'); }

function toggleSidebarMenu() {
  const sb = document.getElementById('appSidebar');
  if (window.innerWidth <= 768) sb.classList.toggle('mobile-open');
  else sb.classList.toggle('collapsed');
}

function toggleSubMenu(id) { document.getElementById(id).classList.toggle('open'); }
function buildShell(user, pageTitle, pageSubtitle) {
  const isIT = user.role === 'it';
  const isPastor = user.role === 'mchungaji' || isIT;
  const isClerk = user.role === 'karani' || user.role === 'katibu_mtaa' || isIT;
  const isTreasurer = user.role === 'mhazini' || user.role === 'mhazini_mtaa' || isIT;
  const isElder = user.role === 'mzee' || isIT;

  const roleTitle = user.role === 'mhazini' ? 'Mhazini'
    : user.role === 'mhazini_mtaa' ? 'Mhazini wa Mtaa'
    : user.role === 'karani' ? 'Karani'
    : user.role === 'katibu_mtaa' ? 'Katibu wa Mtaa'
    : user.role === 'mchungaji' ? 'Mchungaji'
    : user.role === 'mzee' ? 'Mzee wa Kanisa' : 'IT Admin';

  const placeName = (user.church && user.church !== 'ALL') ? `SDA ${user.church}` : `Mtaa wa ${user.district}`;
  const savedChurchImg = localStorage.getItem('sda_church_photo_' + placeName) || "logo.png";
  const isDefaultLogo = savedChurchImg === 'logo.png';

  const sidebarHTML = `
    <aside class="sidebar no-print" id="appSidebar">
      <label class="church-photo-card" style="margin-top:14px;" title="Bofya kupakia picha ya jengo la kanisa">
        <img src="${savedChurchImg}" id="sidebarChurchImg" alt="Kanisa" style="width:100%; height:130px; object-fit:${isDefaultLogo ? 'contain' : 'cover'}; object-position:center top; padding:${isDefaultLogo ? '10px' : '0'}; background:${isDefaultLogo ? '#FFFFFF' : '#04254E'}; display:block;">
        <input type="file" accept="image/*" style="display:none;" onchange="saveChurchPhoto(event, '${placeName}')">
        <div class="church-welcome-box">
          <strong>Karibu, ${roleTitle}</strong>
          <small class="notranslate">${placeName}</small>
          <span class="online-dot">Mtandaoni</span>
        </div>
      </label>

      <ul class="menu-list">
        <li class="menu-item"><a href="dashboard.html" class="menu-btn" style="text-decoration:none;color:#fff;"><span>&#128202; Muhtasari Mkuu</span></a></li>

        ${isTreasurer ? `
        <li class="menu-item">
          <button class="menu-btn" style="color:#fff;" onclick="toggleSubMenu('subHazina')"><span>&#128176; Ofisi ya Mweka Hazina</span><span>&#9662;</span></button>
          <ul class="submenu open" id="subHazina">
            <li><a href="mhazini.html?view=dashboard" style="color:#E2E8F0;">&bull; Dashboard ya Hazina</a></li>
            <li><a href="mhazini.html?view=income" style="color:#E2E8F0;">&bull; Mapato (50% / 50%)</a></li>
            <li><a href="mhazini.html?view=expense" style="color:#E2E8F0;">&bull; Matumizi ya Idara</a></li>
            <li><a href="mhazini.html?view=tithe" style="color:#E2E8F0;">&bull; Zaka na Sadaka</a></li>
            <li><a href="mhazini.html?view=dept_budget" style="color:#E2E8F0;">&bull; Fedha za Idara</a></li>
            <li><a href="mhazini.html?view=receipts" style="color:#E2E8F0;">&bull; Risiti na Vocha</a></li>
            <li><a href="mhazini.html?view=statement" style="color:#E2E8F0;">&bull; Taarifa & Ripoti za Fedha</a></li>
          </ul>
        </li>` : ''}

        ${isClerk ? `
        <li class="menu-item">
          <button class="menu-btn" style="color:#fff;" onclick="toggleSubMenu('subKarani')"><span>&#128221; ${user.role === 'katibu_mtaa' ? 'Ofisi ya Katibu wa Mtaa' : 'Ofisi ya Karani'}</span><span>&#9662;</span></button>
          <ul class="submenu open" id="subKarani">
            <li><a href="karani.html" style="color:#E2E8F0;">&bull; Bajeti ya Kanisa (50%)</a></li>
            <li><a href="karani-ofisi.html" style="color:#E2E8F0;">&bull; Washiriki, Vikao & Barua</a></li>
          </ul>
        </li>` : ''}

        ${isPastor ? `
        <li class="menu-item">
          <button class="menu-btn" style="color:#fff;" onclick="toggleSubMenu('subMchungaji')"><span>&#9989; Ofisi ya Mchungaji</span><span>&#9662;</span></button>
          <ul class="submenu open" id="subMchungaji">
            <li><a href="mchungaji.html?view=dash" style="color:#E2E8F0;">&bull; Dashboard ya Mtaa</a></li>
            <li><a href="mchungaji.html?view=budgets" style="color:#E2E8F0;">&bull; Idhini ya Bajeti</a></li>
            <li><a href="mchungaji.html?view=book" style="color:#E2E8F0;">&bull; Kitabu cha Bajeti A4</a></li>
            <li><a href="mchungaji.html?view=circulars" style="color:#E2E8F0;">&bull; Barua & Miongozo</a></li>
            <li><a href="mchungaji.html?view=pastoral" style="color:#E2E8F0;">&bull; Uchungaji & Vikao</a></li>
          </ul>
        </li>` : ''}

        ${isElder ? `
        <li class="menu-item">
          <button class="menu-btn" style="color:#fff;" onclick="toggleSubMenu('subMzee')"><span>&#128203; Ofisi ya Mzee wa Kanisa</span><span>&#9662;</span></button>
          <ul class="submenu open" id="subMzee">
            <li><a href="mzee.html" style="color:#E2E8F0;">&bull; Ratiba ya Sabato & Uchungaji</a></li>
          </ul>
        </li>` : ''}

        ${isIT ? `
        <li class="menu-item">
          <button class="menu-btn" style="color:#fff;" onclick="toggleSubMenu('subIT')"><span>&#9881; Utawala (IT Admin)</span><span>&#9662;</span></button>
          <ul class="submenu open" id="subIT">
            <li><a href="it.html" style="color:#E2E8F0;">&bull; Mitaa, Makanisa & Backup</a></li>
            <li><a href="it.html#usersSection" style="color:#E2E8F0;">&bull; Sajili Watumiaji Wote</a></li>
          </ul>
        </li>` : ''}

        <li class="menu-item">
          <button class="menu-btn" style="color:#fff;" onclick="toggleSubMenu('subMsaada')"><span>&#128218; Miongozo & Mafunzo</span><span>&#9662;</span></button>
          <ul class="submenu" id="subMsaada">
            <li><a href="msaada.html?tab=manuals" style="color:#E2E8F0;">&bull; Miongozo & Ngazi za Juu</a></li>
            <li><a href="msaada.html" style="color:#E2E8F0;">&bull; Kitabu cha Mafunzo (Sura 25)</a></li>
          </ul>
        </li>
      </ul>

      <button class="btn-logout-pill" onclick="logout()">&#128682; Toka nje</button>
    </aside>
  `;
  const now = new Date();
  const dateStr = now.toLocaleDateString('sw-TZ', { day: 'numeric', month: 'long', year: 'numeric' });
  const dayStr = now.toLocaleDateString('sw-TZ', { weekday: 'long' });

  const topbarHTML = `
    <header class="topbar no-print">
      <div class="topbar-left">
        <button class="hamburger-btn" style="color:#fff;border-color:rgba(255,255,255,0.3);" onclick="toggleSidebarMenu()" title="Ficha / Onyesha Menyu">&#9776;</button>
        <div>
          <strong style="font-size:15.5px;">Kanisa la Waadventista wa Sabato (SDA)</strong>
          <div class="topbar-motto">Umoja &bull; Utumishi &bull; Injili &nbsp;|&nbsp; <span style="color:#E2E8F0;font-style:normal;font-weight:500;">${pageTitle}</span></div>
        </div>
      </div>
      <div class="topbar-right">
        <div class="hide-mobile" style="text-align:right; font-size:11.5px; margin-right:6px;">
          <div>&#128197; <strong>${dateStr}</strong></div>
          <div style="color:#FACC15 !important;">${dayStr}</div>
        </div>
        <div id="google_translate_element"></div>
        <button class="icon-btn" style="color:#fff;border-color:rgba(255,255,255,0.3);" onclick="toggleDarkMode()" title="Mchana / Usiku">&#9790;</button>
        <div class="profile-box" onclick="document.getElementById('profDrop').classList.toggle('show')" title="Bofya kuona wasifu au kupakia picha yako">
          <img src="" id="navAvatarImg" class="avatar" style="display:none; object-fit:cover; width:38px; height:38px; border-radius:50%; border:2px solid #D4AF37;">
          <div id="navAvatarTxt" class="avatar notranslate" style="background:#D4AF37;color:#04254E;font-weight:900;">${user.name.substring(0,2).toUpperCase()}</div>
          <div class="hide-mobile" style="line-height:1.15; text-align:left;">
            <div class="notranslate" style="font-size:12.5px; font-weight:800; color:#FFFFFF !important;">${user.name} &#9662;</div>
            <small class="notranslate" style="font-size:10.5px; color:#FACC15 !important; font-weight:700;">${roleTitle} &bull; ${placeName}</small>
          </div>
          <div class="profile-dropdown" id="profDrop" onclick="event.stopPropagation()" style="color:#0F172A;">
            <div style="background:rgba(0,85,112,0.08); color:#0F172A !important;">
              <strong class="notranslate" style="color:#0F172A !important; font-size:13.5px;">${user.name}</strong><br>
              <small class="notranslate" style="color:#005570 !important; font-weight:bold;">${roleTitle.toUpperCase()} (${placeName})</small><br>
              <small class="notranslate" style="color:#475569 !important; font-size:11px;">${user.email}</small>
            </div>
            <div onclick="document.getElementById('userAvatarInput').click()" style="padding:11px 14px; display:block; font-size:13px; border-bottom:1px solid #CBD5E1; cursor:pointer; color:#005570; font-weight:700;">
              &#128247; Pakia Picha Yako
                          <div onclick="changeMyPassword()" style="padding:11px 14px; display:block; font-size:13px; border-bottom:1px solid #CBD5E1; cursor:pointer; color:#0F172A; font-weight:700;">
              &#128273; Badili Nenosiri Langu
            </div>
            <a onclick="logout()" style="color:#B91C1C !important; font-weight:700;">&#128682; Toka (Logout)</a>
          </div>
        </div>
        <input type="file" id="userAvatarInput" accept="image/*" style="display:none;" onchange="saveNavPhoto(event, '${user.uid}')">
      </div>
    </header>
  `;

  const footerHTML = `
    <footer class="sys-footer-bar no-print">
      <div><strong>SDA Church System v1.0</strong> &nbsp;|&nbsp; Elimu kwa Kristo, Utumishi kwa Mungu</div>
      <div>&#128737; Usalama: Mfumo salama na wa kuaminika</div>
    </footer>
  `;

  document.body.insertAdjacentHTML('afterbegin', sidebarHTML);
  const mainWrap = document.getElementById('mainWrapper');
  mainWrap.insertAdjacentHTML('afterbegin', topbarHTML);
  mainWrap.insertAdjacentHTML('beforeend', footerHTML);

  const savedPic = localStorage.getItem('sda_photo_' + user.uid);
  if (savedPic) {
    const imgEl = document.getElementById('navAvatarImg');
    imgEl.src = savedPic;
    imgEl.style.display = 'block';
    document.getElementById('navAvatarTxt').style.display = 'none';
  }
}
function saveChurchPhoto(e, placeKey) {
  const file = e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = (ev) => {
    const imgObj = new Image();
    imgObj.onload = () => {
      const canvas = document.createElement('canvas');
      const maxW = 420;
      const scale = Math.min(1, maxW / imgObj.width);
      canvas.width = imgObj.width * scale;
      canvas.height = imgObj.height * scale;
      canvas.getContext('2d').drawImage(imgObj, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL('image/jpeg', 0.8);
      localStorage.setItem('sda_church_photo_' + placeKey, compressed);
      const img = document.getElementById('sidebarChurchImg');
      img.src = compressed;
      img.style.width = '100%';
      img.style.height = '130px';
      img.style.objectFit = 'cover';
      img.style.objectPosition = 'center top';
      img.style.padding = '0';
      img.style.background = '#04254E';
    };
    imgObj.src = ev.target.result;
  };
  r.readAsDataURL(file);
}

function saveNavPhoto(e, uid) {
  const file = e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = (ev) => {
    const imgObj = new Image();
    imgObj.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 180;
      canvas.height = 180;
      canvas.getContext('2d').drawImage(imgObj, 0, 0, 180, 180);
      const compressed = canvas.toDataURL('image/jpeg', 0.85);
      localStorage.setItem('sda_photo_' + uid, compressed);
      const img = document.getElementById('navAvatarImg');
      img.src = compressed;
      img.style.display = 'block';
      document.getElementById('navAvatarTxt').style.display = 'none';
      document.getElementById('profDrop').classList.remove('show');
    };
    imgObj.src = ev.target.result;
  };
  r.readAsDataURL(file);
}
async function changeMyPassword() {
  const user = JSON.parse(localStorage.getItem('sda_user'));
  if (!user || !user.token) return;
  const newPass = prompt("Andika Nenosiri Jipya (angalau herufi 6):");
  if (!newPass) return;
  if (newPass.trim().length < 6) {
    alert("Hitilafu: Nenosiri lazima liwe na herufi 6 au zaidi.");
    return;
  }
  const confirmPass = prompt("Thibitisha Nenosiri Jipya (andika tena):");
  if (newPass !== confirmPass) {
    alert("Hitilafu: Nenosiri uliloandika halifanani. Jaribu tena.");
    return;
  }

  try {
    const res = await fetch(`${AUTH_HOST}/v1/accounts:update?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idToken: user.token,
        password: newPass.trim(),
        returnSecureToken: true
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ? data.error.message : "Imeshindwa kubadili nenosiri.");

    user.token = data.idToken;
    localStorage.setItem('sda_user', JSON.stringify(user));
    alert("Hongera! Nenosiri lako limebadilishwa kikamilifu. Tumia nenosiri hili jipya utakapoingia tena.");
  } catch (err) {
    alert("Hitilafu: " + err.message + " (Kama kikao kimekaa muda mrefu, toka kisha uingie tena ndipo ubadili nenosiri).");
  }
}

async function fetchDistricts(token) {
  const res = await fetch(BASE_DB + "/districts?pageSize=200", { headers: { 'Authorization': 'Bearer ' + token } });
  const json = await res.json();
  const data = {};
  if (json.documents) {
    json.documents.forEach(doc => {
      const name = doc.name.split('/').pop();
      const arr = (doc.fields && doc.fields.churches && doc.fields.churches.arrayValue && doc.fields.churches.arrayValue.values) || [];
      data[name] = arr.map(v => v.stringValue);
    });
  }
  localStorage.setItem('cache_districts', JSON.stringify(data));
  return data;
}

async function batchWriteBudgets(token, writesArray) {
  if (!writesArray.length) return;
  await fetch(BASE_DB + ":commit", {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes: writesArray })
  });
}

function protectSdaTerms() {
  document.querySelectorAll('select, datalist, .notranslate').forEach(el => {
    if (!el.classList.contains('notranslate')) el.classList.add('notranslate');
  });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
  let node;
  while ((node = walker.nextNode())) {
    if (node.parentElement && ['SCRIPT', 'STYLE', 'INPUT', 'TEXTAREA'].includes(node.parentElement.tagName)) continue;
    if (/\bStreet(s)?\b/i.test(node.nodeValue)) {
      node.nodeValue = node.nodeValue.replace(/\bStreets\b/g, 'Districts').replace(/\bStreet\b/g, 'District');
    }
  }
}
setInterval(protectSdaTerms, 1500);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

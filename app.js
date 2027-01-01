// app.js - Ubongo wa Mfumo Wenye Kasi ya Juu (Batch Commit & Instant Cache)
const API_KEY = "AIzaSyAJuGAzt-iO9czObVVs24OfWp3UPYMis6Y";
const PROJECT_ID = "bajeti-ya-kanisa";
const G_COM = String.fromCharCode(103,111,111,103,108,101,97,112,105,115,46,99,111,109);
const AUTH_HOST = "https://identitytoolkit." + G_COM;
const BASE_DB = "https://firestore." + G_COM + "/v1/projects/" + PROJECT_ID + "/databases/(default)/documents";

// Pakia Google Translate kwa kuchelewa kidogo (Lazy Load) ili isicheleweshe ukurasa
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

  // Angalia kama IT amezima mfumo kwa ajili ya matengenezo (Maintenance Mode)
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

  const clerkTitle = user.role === 'katibu_mtaa' ? 'Ofisi ya Katibu wa Mtaa' : 'Ofisi ya Karani';
  const treasTitle = user.role === 'mhazini_mtaa' ? 'Ofisi ya Mhazini wa Mtaa' : 'Ofisi ya Mweka Hazina';

  const sidebarHTML = `
    <aside class="sidebar no-print" id="appSidebar">
      <div class="sidebar-brand">
        <div class="logo-circle"><img src="logo.png" alt="SDA Logo"></div>
        <h2>KANISA LA WAADVENTISTA WASABATO</h2>
        <p>${user.district === 'ALL' ? 'MITAA YOTE (ADMIN)' : user.district}</p>
      </div>
      <ul class="menu-list">
        <li class="menu-item"><a href="dashboard.html" class="menu-btn" style="text-decoration:none;"><span>📊 Muhtasari & Uchambuzi</span></a></li>
        <li class="menu-item"><a href="msaada.html?tab=manuals" class="menu-btn" style="text-decoration:none;"><span>📚 Miongozo & Ngazi za Juu</span></a></li>
        <li class="menu-item"><a href="msaada.html" class="menu-btn" style="text-decoration:none;"><span>❓ Msaada & Mwongozo</span></a></li>

        ${isClerk ? `
        <li class="menu-item">
          <button class="menu-btn" onclick="toggleSubMenu('subKarani')"><span>📝 ${clerkTitle}</span><span>▾</span></button>
          <ul class="submenu open" id="subKarani">
            <li><a href="karani.html">• Bajeti (50%)</a></li>
            <li><a href="karani-ofisi.html" id="navClerkOffice">• Washiriki, Vikao & Nyaraka</a></li>
          </ul>
        </li>` : ''}

        ${isTreasurer ? `
        <li class="menu-item">
          <button class="menu-btn" onclick="toggleSubMenu('subMhazini')"><span>💰 ${treasTitle}</span><span>▾</span></button>
          <ul class="submenu open" id="subMhazini">
            <li><a href="mhazini.html">• Mapato, Matumizi & Risiti</a></li>
          </ul>
        </li>` : ''}

        ${isElder ? `
        <li class="menu-item">
          <button class="menu-btn" onclick="toggleSubMenu('subMzee')"><span>📋 Ofisi ya Mzee wa Kanisa</span><span>▾</span></button>
          <ul class="submenu open" id="subMzee">
            <li><a href="mzee.html">• Ratiba za Sabato & Ufuatiliaji</a></li>
          </ul>
        </li>` : ''}

        ${isPastor ? `
        <li class="menu-item">
          <button class="menu-btn" onclick="toggleSubMenu('subMchungaji')"><span>✅ Ofisi ya Mchungaji</span><span>▾</span></button>
          <ul class="submenu open" id="subMchungaji">
            <li><a href="mchungaji.html?view=dash">• Dashboard & Takwimu za Mtaa</a></li>
            <li><a href="mchungaji.html?view=budgets" id="navPastorBudgets">• Idhini ya Bajeti za Makanisa</a></li>
            <li><a href="mchungaji.html?view=book">• Kitabu cha Bajeti A4 (Kava)</a></li>
            <li><a href="mchungaji.html?view=circulars" id="navPastorLetters">• Barua, Miongozo & Matangazo</a></li>
            <li><a href="mchungaji.html?view=pastoral">• Uchungaji, Vikao & Uhamisho</a></li>
          </ul>
        </li>` : ''}

        ${isIT ? `
        <li class="menu-item">
          <button class="menu-btn" onclick="toggleSubMenu('subIT')"><span>⚙ Utawala (IT Admin)</span><span>▾</span></button>
          <ul class="submenu open" id="subIT">
            <li><a href="it.html">• Mitaa (50+) & Makanisa (15+)</a></li>
            <li><a href="it.html#usersSection">• Sajili Watumiaji Wote</a></li>
          </ul>
        </li>` : ''}
      </ul>
    </aside>
  `;

  const topbarHTML = `
    <header class="topbar no-print">
      <div class="topbar-left">
        <button class="hamburger-btn" onclick="toggleSidebarMenu()" title="Ficha / Onyesha Menyu">☰</button>
        <div>
          <strong style="font-size:15px;">${pageTitle}</strong>
          <div style="font-size:11.5px; color:var(--text-muted);">${pageSubtitle}</div>
        </div>
      </div>
      <div class="topbar-right">
        <div id="google_translate_element"></div>
        <button class="icon-btn" onclick="toggleDarkMode()" title="Mchana / Usiku">☾</button>
        <div class="profile-box" onclick="document.getElementById('profDrop').classList.toggle('show')">
          <img src="" id="navAvatarImg" class="avatar" style="display:none;">
          <div id="navAvatarTxt" class="avatar">${user.name.substring(0,2).toUpperCase()}</div>
          <span class="hide-mobile" style="font-size:12.5px; font-weight:600;">${user.name}</span>
          <div class="profile-dropdown" id="profDrop" onclick="event.stopPropagation()">
            <div style="background:rgba(0,85,112,0.08);">
              <strong>${user.name}</strong><br>
              <small style="color:var(--sda-teal); font-weight:bold;">${user.role.replace('_',' ').toUpperCase()}</small><br>
              <small style="color:var(--text-muted); font-size:11px;">${user.email}</small>
            </div>
            <label style="padding:11px 14px; display:block; font-size:13px; border-bottom:1px solid var(--border-color); cursor:pointer;">
              📷 Pakia Picha Yako
              <input type="file" accept="image/*" style="display:none;" onchange="saveNavPhoto(event, '${user.uid}')">
            </label>
            <a onclick="logout()">🚪 Toka (Logout)</a>
          </div>
        </div>
      </div>
    </header>
  `;

  document.body.insertAdjacentHTML('afterbegin', sidebarHTML);
  document.getElementById('mainWrapper').insertAdjacentHTML('afterbegin', topbarHTML);

  const savedPic = localStorage.getItem('sda_photo_' + user.uid);
  if (savedPic) {
    document.getElementById('navAvatarImg').src = savedPic;
    document.getElementById('navAvatarImg').style.display = 'block';
    document.getElementById('navAvatarTxt').style.display = 'none';
  }

  loadLiveNavBadges(user);
}

async function loadLiveNavBadges(user) {
  if (!user || !user.token) return;
  try {
    const res = await fetch(BASE_DB + "/budgets?pageSize=300", { headers: { 'Authorization': 'Bearer ' + user.token } });
    if (!res.ok) return;
    const json = await res.json();
    if (!json.documents) return;

    let waitBudgets = 0, waitLetters = 0, inboxCount = 0;
    json.documents.forEach(doc => {
      const f = doc.fields || {};
      const dist = f.district ? f.district.stringValue : '';
      const ch = f.church ? f.church.stringValue : '';
      const rType = f.recordType ? f.recordType.stringValue : '';

      if (user.role === 'mchungaji' && (user.district === 'ALL' || dist === user.district)) {
        if (f.dept && f.status && f.status.stringValue === 'Inasubiri') waitBudgets++;
        if (rType === 'official_letter' && f.c6 && f.c6.stringValue === 'Inasubiri Mchungaji') waitLetters++;
      } else if ((user.role === 'karani' || user.role === 'katibu_mtaa') && ch === user.church) {
        if (rType === 'official_letter' && f.c2 && f.c2.stringValue.toLowerCase() === ch.toLowerCase() && f.c6 && f.c6.stringValue === 'Imepitishwa') inboxCount++;
      }
    });

    if (waitBudgets > 0 && document.getElementById('navPastorBudgets')) {
      document.getElementById('navPastorBudgets').innerHTML += ` <span class="nav-badge">${waitBudgets}</span>`;
    }
    if (waitLetters > 0 && document.getElementById('navPastorLetters')) {
      document.getElementById('navPastorLetters').innerHTML += ` <span class="nav-badge">${waitLetters}</span>`;
    }
    if (inboxCount > 0 && document.getElementById('navClerkOffice')) {
      document.getElementById('navClerkOffice').innerHTML += ` <span class="nav-badge">${inboxCount}</span>`;
    }
  } catch (e) {}
}

function saveNavPhoto(e, uid) {
  const file = e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = (ev) => {
    localStorage.setItem('sda_photo_' + uid, ev.target.result);
    document.getElementById('navAvatarImg').src = ev.target.result;
    document.getElementById('navAvatarImg').style.display = 'block';
    document.getElementById('navAvatarTxt').style.display = 'none';
  };
  r.readAsDataURL(file);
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

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// app.js - Ubongo wa Mfumo Wenye Kasi ya Juu (Batch Commit & Instant Cache)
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
  const isPastor = user.role === 'mchungaji';
  const isClerk = user.role === 'karani' || user.role === 'katibu_mtaa';
  const isTreasurer = user.role === 'mhazini' || user.role === 'mhazini_mtaa';
  const isElder = user.role === 'mzee';

  const roleTitle = user.role === 'mhazini' ? 'Mhazini'
    : user.role === 'mhazini_mtaa' ? 'Mhazini wa Mtaa'
    : user.role === 'karani' ? 'Karani'
    : user.role === 'katibu_mtaa' ? 'Katibu wa Mtaa'
    : user.role === 'mchungaji' ? 'Mchungaji'
    : user.role === 'mzee' ? 'Mzee wa Kanisa' : 'IT Admin';

  const placeName = (user.church && user.church !== 'ALL') ? `SDA ${user.church}` : `Mtaa wa ${user.district}`;
  const defaultChurchImg = "https://unsplash.com";
  const savedChurchImg = localStorage.getItem('sda_church_photo_' + placeName) || defaultChurchImg;

  let navItemsHTML = `<a href="dashboard.html" class="sidebar-link-item"><span>&#128202;</span> Muhtasari Mkuu</a>`;

  if (isTreasurer || isIT) {
    navItemsHTML += `
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('dashboard');return false;}" class="sidebar-link-item"><span>&#127968;</span> Dashboard</a>
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('income');return false;}" class="sidebar-link-item"><span>&#128176;</span> Mapato</a>
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('expense');return false;}" class="sidebar-link-item"><span>&#128184;</span> Matumizi</a>
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('tithe');return false;}" class="sidebar-link-item"><span>&#128156;</span> Zaka na Sadaka</a>
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('dept_budget');return false;}" class="sidebar-link-item"><span>&#128101;</span> Fedha za Idara</a>
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('bank');return false;}" class="sidebar-link-item"><span>&#127974;</span> Benki na Fedha Taslimu</a>
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('receipts');return false;}" class="sidebar-link-item"><span>&#129534;</span> Risiti na Vocha</a>
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('statement');return false;}" class="sidebar-link-item"><span>&#128202;</span> Ripoti za Fedha</a>
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('budget_rel');return false;}" class="sidebar-link-item"><span>&#128197;</span> Bajeti ya Mwaka</a>
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('donors');return false;}" class="sidebar-link-item"><span>&#129309;</span> Wachangiaji</a>
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('audit');return false;}" class="sidebar-link-item"><span>&#128737;</span> Ukaguzi wa Fedha</a>
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('settings');return false;}" class="sidebar-link-item"><span>&#9881;</span> Mipangilio</a>
    `;
  }

  if (isClerk || isIT) {
    navItemsHTML += `
      <a href="karani.html" class="sidebar-link-item"><span>&#128221;</span> Bajeti ya Kanisa (50%)</a>
      <a href="karani-ofisi.html" id="navClerkOffice" class="sidebar-link-item"><span>&#128193;</span> Ofisi, Barua & Ripoti 20</a>
    `;
  }
  if (isPastor || isIT) {
    navItemsHTML += `
      <a href="mchungaji.html?view=dash" class="sidebar-link-item"><span>&#128202;</span> Dashboard ya Mtaa</a>
      <a href="mchungaji.html?view=budgets" id="navPastorBudgets" class="sidebar-link-item"><span>&#9989;</span> Idhini ya Bajeti</a>
      <a href="mchungaji.html?view=book" class="sidebar-link-item"><span>&#128214;</span> Kitabu cha Bajeti A4</a>
      <a href="mchungaji.html?view=circulars" id="navPastorLetters" class="sidebar-link-item"><span>&#9993;</span> Barua & Miongozo</a>
      <a href="mchungaji.html?view=pastoral" class="sidebar-link-item"><span>&#128221;</span> Uchungaji & Vikao</a>
    `;
  }
  if (isElder || isIT) {
    navItemsHTML += `<a href="mzee.html" class="sidebar-link-item"><span>&#128203;</span> Ofisi ya Mzee wa Kanisa</a>`;
  }
  if (isIT) {
    navItemsHTML += `
      <a href="it.html" class="sidebar-link-item"><span>&#9881;</span> Utawala (IT Admin)</a>
      <a href="it.html#usersSection" class="sidebar-link-item"><span>&#128101;</span> Sajili Watumiaji</a>
    `;
  }

  navItemsHTML += `
    <a href="msaada.html?tab=manuals" class="sidebar-link-item"><span>&#128218;</span> Miongozo & Ngazi za Juu</a>
    <a href="msaada.html" class="sidebar-link-item"><span>&#10067;</span> Kitabu cha Mafunzo (Sura 25)</a>
  `;
  const now = new Date();
  const dateStr = now.toLocaleDateString('sw-TZ', { day: 'numeric', month: 'long', year: 'numeric' });
  const dayStr = now.toLocaleDateString('sw-TZ', { weekday: 'long' });

  const sidebarHTML = `
    <aside class="sidebar no-print" id="appSidebar">
      <div class="sidebar-brand" style="padding:12px 10px 6px;">
        <div class="logo-circle" style="width:62px;height:62px;margin:0 auto;"><img src="logo.png" alt="SDA Logo"></div>
      </div>

      <label class="church-photo-card" title="Bofya kubadili picha ya jengo la kanisa">
        <img src="${savedChurchImg}" id="sidebarChurchImg" alt="Kanisa">
        <input type="file" accept="image/*" style="display:none;" onchange="saveChurchPhoto(event, '${placeName}')">
        <div class="church-welcome-box">
          <strong>Karibu, ${roleTitle}</strong>
          <small>${placeName}</small>
          <span class="online-dot">Mtandaoni</span>
        </div>
      </label>

      <div style="padding-bottom:10px;">
        ${navItemsHTML}
        <button class="btn-logout-pill" onclick="logout()">&#128682; Toka nje</button>
      </div>
    </aside>
  `;

  const topbarHTML = `
    <header class="topbar no-print">
      <div class="topbar-left">
        <button class="hamburger-btn" style="color:#fff;border-color:rgba(255,255,255,0.3);" onclick="toggleSidebarMenu()" title="Ficha / Onyesha Menyu">&#9776;</button>
        <div>
          <strong style="font-size:16px;">Kanisa la Waadventista wa Sabato (SDA)</strong>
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
        <div class="profile-box" onclick="document.getElementById('profDrop').classList.toggle('show')">
          <img src="" id="navAvatarImg" class="avatar" style="display:none;">
          <div id="navAvatarTxt" class="avatar" style="background:#D4AF37;color:#04254E;">${user.name.substring(0,2).toUpperCase()}</div>
          <div class="hide-mobile" style="line-height:1.15;">
            <div style="font-size:12.5px; font-weight:700;">${roleTitle} &#9662;</div>
            <small style="font-size:10.5px; color:#FACC15 !important;">${placeName}</small>
          </div>
          <div class="profile-dropdown" id="profDrop" onclick="event.stopPropagation()" style="color:#0F172A;">
            <div style="background:rgba(0,85,112,0.08); color:#0F172A !important;">
              <strong style="color:#0F172A !important;">${user.name}</strong><br>
              <small style="color:#005570 !important; font-weight:bold;">${roleTitle.toUpperCase()}</small><br>
              <small style="color:#475569 !important; font-size:11px;">${user.email}</small>
            </div>
            <label style="padding:11px 14px; display:block; font-size:13px; border-bottom:1px solid #CBD5E1; cursor:pointer; color:#0F172A;">
              &#128247; Pakia Picha Yako
              <input type="file" accept="image/*" style="display:none;" onchange="saveNavPhoto(event, '${user.uid}')">
            </label>
            <a onclick="logout()" style="color:#B91C1C !important;">&#128682; Toka (Logout)</a>
          </div>
        </div>
      </div>
    </header>
  `;

  const footerHTML = `
    <footer class="sys-footer-bar no-print">
      <div><strong>SDA Church System v1.0</strong> &nbsp;|&nbsp; Elimu kwa Kristo, Utumishi kwa Mungu</div>
      <div>&#128737; Usalama: Mfumo salama na wa kuaminika</div>
    </footer>
    <nav class="mobile-bottom-nav no-print">
      <a href="dashboard.html" class="mob-nav-btn active"><span>&#127968;</span>Nyumbani</a>
      <a href="mhazini.html" onclick="if(typeof openFinView==='function'){openFinView('statement');return false;}" class="mob-nav-btn"><span>&#128202;</span>Ripoti</a>
      <a href="msaada.html?tab=manuals" class="mob-nav-btn"><span>&#128276;</span>Taarifa</a>
      <a onclick="toggleSidebarMenu()" class="mob-nav-btn"><span>&#8226;&#8226;&#8226;</span>Zaidi</a>
    </nav>
  `;

  document.body.insertAdjacentHTML('afterbegin', sidebarHTML);
  const mainWrap = document.getElementById('mainWrapper');
  mainWrap.insertAdjacentHTML('afterbegin', topbarHTML);
  mainWrap.insertAdjacentHTML('beforeend', footerHTML);

  const savedPic = localStorage.getItem('sda_photo_' + user.uid);
  if (savedPic) {
    document.getElementById('navAvatarImg').src = savedPic;
    document.getElementById('navAvatarImg').style.display = 'block';
    document.getElementById('navAvatarTxt').style.display = 'none';
  }

  const currentPage = window.location.pathname.split('/').pop();
  document.querySelectorAll('.sidebar-link-item').forEach(a => {
    if (currentPage && (a.getAttribute('href') || '').includes(currentPage)) {
      a.classList.add('active-item');
    }
  });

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

function saveChurchPhoto(e, placeKey) {
  const file = e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = (ev) => {
    localStorage.setItem('sda_church_photo_' + placeKey, ev.target.result);
    document.getElementById('sidebarChurchImg').src = ev.target.result;
  };
  r.readAsDataURL(file);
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

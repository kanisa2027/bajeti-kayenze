const PROJECT_ID = "bajeti-ya-kanisa";
const AUTH_HOST = "https://googleapis.com";
const BASE_DB = `https://googleapis.com{PROJECT_ID}/databases/(default)/documents`;

const DEFAULT_DISTRICTS = {
,
  "Kayenze": ["Bezi", "Chasubi", "Iponya", "Kayenze", "Kayenze ng'ambo", "Lagi", "Sangabuyea"],
  "Buzuruga": ["Buzuruga", "Kisesa", "Mkolani"]
};

const SDA_DEPARTMENTS = [
  { group: "UONGOZI & UTAWALA", items: ["Ofisi ya Mchungaji", "Baraza la Wazee", "Ofisi ya Karani / Katibu", "Ofisi ya Mweka Hazina", "Kamati ya Fedha", "Mashemasi (Wanaume)", "Mashemasi (Wanawake)"] },
  { group: "HUDUMA ZA KIROHO & UINJILISTI", items: ["Huduma za Uinjilisti / Personal Ministries", "Shule ya Sabato (Sabbath School)", "Idara ya Uwakili (Stewardship)", "Idara ya Ubatizo & Mafundisho", "Idara ya Maombi", "Idara ya Muziki & Kwaya", "Idara ya Mawasiliano (Communication)"] },
  { group: "VIJANA, WATOTO & FAMILIA", items: ["Huduma za Watoto (Children's Ministries)", "Wavumbuzi (Adventurers)", "Watafuta Njia (Pathfinders)", "Mabalozi (Ambassadors)", "Vijana Wakubwa (AY / Young Adults)", "Huduma za Wanawake (Dorcas)", "Huduma za Wanaume (AMO)", "Huduma za Familia (Family Ministries)"] },
  { group: "ELIMU, AFYA & MAENDELEO", items: ["Idara ya Elimu (Education)", "Idara ya Afya na Kiasi (Health)", "Idara ya Uchapishaji (Publishing)", "Idara ya Uhuru wa Kidini (PARL)", "Idara ya Miradi & Ujenzi", "Idara ya Mazingira & Usafi", "Idara ya Usalama & Mapokezi"] }
];
function checkAuth(allowedRoles = []) {
  const raw = localStorage.getItem('sda_user');
  if (!raw) {
    window.location.href = 'index.html';
    return null;
  }
  const user = JSON.parse(raw);
  if (allowedRoles.length && !allowedRoles.includes(user.role) && user.role !== 'it') {
    alert("Huna ruhusa ya kufungua ukurasa huu.");
    window.location.href = 'index.html';
    return null;
  }
  return user;
}

function logout() {
  localStorage.removeItem('sda_user');
  window.location.href = 'index.html';
}

async function fetchDistricts(token) {
  let merged = JSON.parse(JSON.stringify(DEFAULT_DISTRICTS));
  try {
    const res = await fetch(`${BASE_DB}/settings/districts`, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    if (res.ok) {
      const data = await res.json();
      if (data.fields && data.fields.json) {
        const custom = JSON.parse(data.fields.json.stringValue || '{}');
        Object.keys(custom).forEach(d => {
          merged[d] = Array.from(new Set([...(merged[d] || []), ...custom[d]]));
        });
      }
    }
  } catch (e) {}
  return merged;
}

async function batchWriteBudgets(token, writes) {
  if (!writes || !writes.length) return;
  const res = await fetch(`${BASE_DB}:batchWrite`, {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes })
  });
  if (res.status === 401) {
    alert("Muda wa kikao umeisha. Tafadhali ingia tena.");
    logout();
    return;
  }
  if (!res.ok) throw new Error("Imeshindwa kuhifadhi kwa pamoja.");
}
function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  if (sb) sb.classList.toggle('open');
}

function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem('sda_dark_mode', isDark ? '1' : '0');
}

function buildShell(user, pageTitle, pageSub) {
  if (!user) return;
  if (localStorage.getItem('sda_dark_mode') === '1') {
    document.body.classList.add('dark-mode');
  }

  let roleLinks = '';
  if (user.role === 'karani') {
    roleLinks = `
      <a href="karani.html" class="nav-item">&#128221; Bajeti ya Kanisa (50%)</a>
      <a href="karani-ofisi.html" class="nav-item">&#128193; Ofisi, Barua & Ripoti 20</a>
    `;
  } else if (user.role === 'mchungaji') {
    roleLinks = `
      <a href="mchungaji.html?view=dash" class="nav-item">&#128202; Dashboard ya Mtaa</a>
      <a href="mchungaji.html?view=budgets" class="nav-item">&#9989; Idhini ya Bajeti</a>
      <a href="mchungaji.html?view=book" class="nav-item">&#128214; Kitabu cha Bajeti A4</a>
      <a href="mchungaji.html?view=circulars" class="nav-item">&#9993; Barua & Miongozo</a>
      <a href="mchungaji.html?view=pastoral" class="nav-item">&#128221; Uchungaji & Vikao</a>
    `;
  } else if (user.role === 'mzee') {
    roleLinks = `
      <a href="mzee.html" class="nav-item">&#128203; Ofisi ya Mzee wa Kanisa</a>
    `;
  } else if (user.role === 'mhazini') {
    roleLinks = `
      <a href="mhazini.html" class="nav-item">&#128176; Ofisi ya Mweka Hazina</a>
    `;
  } else if (user.role === 'it') {
    roleLinks = `
      <a href="it.html" class="nav-item">&#128736; Usimamizi wa TEHAMA (IT)</a>
      <a href="mchungaji.html?view=dash" class="nav-item">&#128202; Mwonekano wa Mchungaji</a>
      <a href="karani-ofisi.html" class="nav-item">&#128193; Mwonekano wa Karani</a>
      <a href="mhazini.html" class="nav-item">&#128176; Mwonekano wa Mhazini</a>
    `;
  }

  const sidebarHtml = `
    <aside class="sidebar no-print" id="sidebar">
      <div class="sidebar-header">
        <img src="logo.png" alt="SDA Logo">
        <div>
          <h4>KANISA LA SDA</h4>
          <small>Mtaa wa ${user.district}</small>
        </div>
      </div>
      <div class="user-card">
        <strong>${user.name}</strong><br>
        <small>${user.role.toUpperCase()} • ${user.church}</small>
      </div>
      <nav class="sidebar-nav">
        ${roleLinks}
        <a href="msaada.html?tab=manuals" class="nav-item">&#128218; Miongozo & Ngazi za Juu</a>
        <a href="msaada.html" class="nav-item">&#10067; Msaada & Mwongozo</a>
      </nav>
      <div class="sidebar-footer">
        <button class="btn btn-gold" style="width:100%; justify-content:center; margin-bottom:8px;" onclick="toggleDarkMode()">&#127769; Badili Mwanga (Dark/Light)</button>
        <button class="btn btn-red" style="width:100%; justify-content:center;" onclick="logout()">&#128682; Toka (Logout)</button>
      </div>
    </aside>
  `;

  const topbarHtml = `
    <header class="topbar no-print">
      <div style="display:flex; align-items:center; gap:12px;">
        <button class="menu-toggle" onclick="toggleSidebar()">&#9776;</button>
        <div>
          <h2 style="margin:0; font-size:18px; color:var(--sda-teal);">${pageTitle}</h2>
          <small style="color:var(--text-muted);">${pageSub}</small>
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="role-badge">${user.role.toUpperCase()}</span>
      </div>
    </header>
  `;

  const wrapper = document.getElementById('mainWrapper');
  if (wrapper) {
    wrapper.insertAdjacentHTML('beforebegin', sidebarHtml);
    wrapper.insertAdjacentHTML('afterbegin', topbarHtml);
  }

  const currentPage = window.location.pathname.split('/').pop();
  document.querySelectorAll('.nav-item').forEach(link => {
    if (link.getAttribute('href').includes(currentPage) && currentPage !== '') {
      link.classList.add('active');
    }
  });

  loadLiveNavBadges(user);
}
async function loadLiveNavBadges(user) {
  if (!user || !user.token) return;
  try {
    const res = await fetch(`${BASE_DB}/budgets?pageSize=300`, {
      headers: { 'Authorization': 'Bearer ' + user.token }
    });
    if (!res.ok) return;
    const json = await res.json();
    if (!json.documents) return;

    let waitBudgets = 0, waitLetters = 0, inboxCount = 0;
    json.documents.forEach(doc => {
      const f = doc.fields || {};
      const dist = f.district?.stringValue || '';
      const ch = f.church?.stringValue || '';
      const rType = f.recordType?.stringValue || '';

      if (user.role === 'mchungaji' && (user.district === 'ALL' || dist === user.district)) {
        if (f.dept && f.status?.stringValue === 'Inasubiri') waitBudgets++;
        if (rType === 'official_letter' && f.c6?.stringValue === 'Inasubiri Mchungaji') waitLetters++;
      } else if (user.role === 'karani' && ch === user.church) {
        if (rType === 'official_letter' && f.c2?.stringValue.toLowerCase() === ch.toLowerCase() && f.c6?.stringValue === 'Imepitishwa') inboxCount++;
      }
    });

    document.querySelectorAll('.nav-item').forEach(a => {
      const href = a.getAttribute('href') || '';
      if (user.role === 'mchungaji') {
        if (href.includes('view=budgets') && waitBudgets > 0) a.innerHTML += ` <span class="nav-badge">${waitBudgets}</span>`;
        if (href.includes('view=circulars') && waitLetters > 0) a.innerHTML += ` <span class="nav-badge">${waitLetters}</span>`;
      } else if (user.role === 'karani') {
        if (href.includes('karani-ofisi.html') && inboxCount > 0) a.innerHTML += ` <span class="nav-badge">${inboxCount}</span>`;
      }
    });
  } catch (e) {}
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}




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

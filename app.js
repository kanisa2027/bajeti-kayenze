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
  { group: "OFISI ZA KANISA", items: ["01. Mchungaji", "02. Ofisi ya Mzee wa Kanisa", "03. Kiongozi wa Kanisa", "04. Mashemasi", "05. Mashemasi wa Kike", "06. Katibu / Karani wa Kanisa", "07. Mweka Hazina", "08. Mratibu wa Watu Wanaopendezwa"] },
  { group: "IDARA ZA KANISA", items: ["09. Huduma kwa Wenye Mahitaji Maalumu (Possibility Ministries)", "10. Huduma za Watoto", "11. Mawasiliano", "12. Elimu", "13. Huduma za Kaya na Familia", "14. Huduma za Afya na Kiasi", "15. Muziki", "16. Masuala ya Umma na Uhuru wa Dini (PARL)", "17. Huduma za Uchapishaji", "18. Shule ya Sabato", "19. Huduma Binafsi", "20. Maandishi ya Roho ya Unabii", "21. Huduma za Uwakili", "22. Huduma za Wanawake (AWM)", "23. Huduma za Vijana wa Waadventista (AY / PFC / AC)", "24. Huduma za Wanafunzi (PCM / ASSA)", "25. Majengo na Ujenzi"] },
  { group: "HUDUMA NA VYAMA", items: ["26. Huduma kwa Jamii / Chama cha Dorkasi", "27. Shule ya Biblia", "28. Huduma za Wanaume (AMO / Adventist Men)"] },
  { group: "KAMATI NA MIKUTANO", items: ["29. Kamati ya Uteuzi", "30. Bodi ya Kanisa", "31. Kamati ya Fedha", "32. Baraza la Huduma Binafsi", "33. Kamati ya Shule", "34. Chama cha Nyumbani na Shule", "35. Mkutano Mkuu wa Kanisa (Business Meeting)"] }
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
  else if (role === 'karani') window.location.href = "karani.html";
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
  const isClerk = user.role === 'karani' || isIT;

  const sidebarHTML = `
    <aside class="sidebar no-print" id="appSidebar">
      <div class="sidebar-brand">
        <div class="logo-circle"><img src="logo.png" alt="SDA Logo"></div>
        <h2>KANISA LA WAADVENTISTA WASABATO</h2>
        <p>${user.district === 'ALL' ? 'MITAA YOTE (ADMIN)' : user.district}</p>
      </div>
      <ul class="menu-list">
        <li class="menu-item"><a href="dashboard.html" class="menu-btn" style="text-decoration:none;"><span>&#128202; Muhtasari & Uchambuzi</span></a></li>
               <li class="menu-item">
               <a href="msaada.html?tab=manuals" class="nav-item">&#128218; Miongozo & Ngazi za Juu</a>
          <a href="msaada.html" class="menu-btn" style="text-decoration:none;">
            <span>&#10067; Msaada & Mwongozo</span>
          </a>
        </li>

        ${isClerk ? `
        <li class="menu-item">
          <button class="menu-btn" onclick="toggleSubMenu('subKarani')"><span>&#128221; Ofisi ya Karani</span><span>&#9662;</span></button>
          <ul class="submenu open" id="subKarani">
            <li><a href="karani.html">• Bajeti ya Kanisa</a></li>
            <li><a href="karani-ofisi.html">• Washiriki, Vikao & Nyaraka</a></li>
          </ul>
        </li>` : ''}

               ${isPastor ? `
        <li class="menu-item">
          <button class="menu-btn" onclick="toggleSubMenu('subMchungaji')"><span>&#9989; Ofisi ya Mchungaji</span><span>&#9662;</span></button>
          <ul class="submenu open" id="subMchungaji">
            <li><a href="mchungaji.html?view=dash">• Dashboard & Takwimu za Mtaa</a></li>
            <li><a href="mchungaji.html?view=budgets">• Idhini ya Bajeti za Makanisa</a></li>
            <li><a href="mchungaji.html?view=book">• Kitabu cha Bajeti A4 (Kava)</a></li>
            <li><a href="mchungaji.html?view=circulars">• Matangazo & Tuma Mafaili</a></li>
            <li><a href="mchungaji.html?view=pastoral">• Uchungaji, Vikao & Uhamisho</a></li>
          </ul>
        </li>` : ''}

        ${isIT ? `
        <li class="menu-item">
          <button class="menu-btn" onclick="toggleSubMenu('subIT')"><span>&#9881; Utawala (IT Admin)</span><span>&#9662;</span></button>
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
        <button class="hamburger-btn" onclick="toggleSidebarMenu()" title="Ficha / Onyesha Menyu">&#9776;</button>
        <div>
          <strong style="font-size:15px;">${pageTitle}</strong>
          <div style="font-size:11.5px; color:var(--text-muted);">${pageSubtitle}</div>
        </div>
      </div>
      <div class="topbar-right">
        <div id="google_translate_element"></div>
        <button class="icon-btn" onclick="toggleDarkMode()" title="Mchana / Usiku">&#9790;</button>
        <div class="profile-box" onclick="document.getElementById('profDrop').classList.toggle('show')">
          <img src="" id="navAvatarImg" class="avatar" style="display:none;">
          <div id="navAvatarTxt" class="avatar">${user.name.substring(0,2).toUpperCase()}</div>
          <span class="hide-mobile" style="font-size:12.5px; font-weight:600;">${user.name}</span>
          <div class="profile-dropdown" id="profDrop" onclick="event.stopPropagation()">
            <div style="background:rgba(0,85,112,0.08);">
              <strong>${user.name}</strong><br>
              <small style="color:var(--sda-teal); font-weight:bold;">${user.role.toUpperCase()}</small><br>
              <small style="color:var(--text-muted); font-size:11px;">${user.email}</small>
            </div>
            <label style="padding:11px 14px; display:block; font-size:13px; border-bottom:1px solid var(--border-color); cursor:pointer;">
              &#128247; Pakia Picha Yako
              <input type="file" accept="image/*" style="display:none;" onchange="saveNavPhoto(event, '${user.uid}')">
            </label>
            <a onclick="logout()">&#128682; Toka (Logout)</a>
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

async function fetchBudgets(token) {
  const res = await fetch(BASE_DB + "/budgets?pageSize=500", { headers: { 'Authorization': 'Bearer ' + token } });
  const json = await res.json();
  const list = [];
  if (json.documents) {
    json.documents.forEach(doc => {
      const id = doc.name.split('/').pop();
      const f = doc.fields || {};
      list.push({
        id: id,
        district: f.district ? f.district.stringValue : "",
        church: f.church ? f.church.stringValue : "",
        year: f.year ? f.year.stringValue : "2026",
        dept: f.dept ? f.dept.stringValue : "",
        goal: f.goal ? f.goal.stringValue : "",
        need: f.need ? f.need.stringValue : "",
        unit: f.unit ? f.unit.stringValue : "Idadi",
        qty: f.qty ? Number(f.qty.doubleValue || f.qty.integerValue || 1) : 1,
        unitPrice: f.unitPrice ? Number(f.unitPrice.doubleValue || f.unitPrice.integerValue || 0) : 0,
        costDesc: f.costDesc ? f.costDesc.stringValue : "",
        amount: f.amount ? Number(f.amount.doubleValue || f.amount.integerValue || 0) : 0,
        source: f.source ? f.source.stringValue : "Bajeti ya Kanisa",
        supervisor: f.supervisor ? f.supervisor.stringValue : "",
        minuteRef: f.minuteRef ? f.minuteRef.stringValue : "",
        pastorNote: f.pastorNote ? f.pastorNote.stringValue : "",
        status: f.status ? f.status.stringValue : "Rasimu"
      });
    });
  }
  localStorage.setItem('cache_budgets', JSON.stringify(list));
  return list;
}

async function batchWriteBudgets(token, writesArray) {
  if (!writesArray.length) return;
  await fetch(BASE_DB + ":commit", {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes: writesArray })
  });
}
// Sajili Service Worker ili mfumo uwe App ya Simu (PWA)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}



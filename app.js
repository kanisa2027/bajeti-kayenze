// app.js - Ubongo wa Mfumo wa Bajeti wa Kanisa (SDA)
const API_KEY = "AIzaSyAJuGAzt-iO9czObVVs24OfWp3UPYMis6Y";
const PROJECT_ID = "bajeti-ya-kanisa";
const G_COM = String.fromCharCode(103,111,111,103,108,101,97,112,105,115,46,99,111,109);
const AUTH_HOST = "https://identitytoolkit." + G_COM;
const BASE_DB = "https://firestore." + G_COM + "/v1/projects/" + PROJECT_ID + "/databases/(default)/documents";

// Pakia Google Translate
function googleTranslateElementInit() {
  new google.translate.TranslateElement({ pageLanguage: 'sw', includedLanguages: 'sw,en,fr', layout: google.translate.TranslateElement.InlineLayout.SIMPLE }, 'google_translate_element');
}
window.googleTranslateElementInit = googleTranslateElementInit;
const gtS = document.createElement('script');
gtS.src = "https://translate." + String.fromCharCode(103,111,111,103,108,101,46,99,111,109) + "/translate_a/element.js?cb=googleTranslateElementInit";
document.body.appendChild(gtS);

// Orodha Rasmi ya Ofisi, Idara, Huduma & Kamati (Kanuni ya Kanisa 2025)
const SDA_DEPARTMENTS = [
  { group: "OFISI ZA KANISA", items: [
    "01. Mchungaji", "02. Ofisi ya Mzee wa Kanisa", "03. Kiongozi wa Kanisa",
    "04. Mashemasi", "05. Mashemasi wa Kike", "06. Katibu / Karani wa Kanisa",
    "07. Mweka Hazina", "08. Mratibu wa Watu Wanaopendezwa"
  ]},
  { group: "IDARA ZA KANISA", items: [
    "09. Huduma kwa Wenye Mahitaji Maalumu (Possibility Ministries)",
    "10. Huduma za Watoto", "11. Mawasiliano", "12. Elimu",
    "13. Huduma za Kaya na Familia", "14. Huduma za Afya na Kiasi",
    "15. Muziki", "16. Masuala ya Umma na Uhuru wa Dini (PARL)",
    "17. Huduma za Uchapishaji", "18. Shule ya Sabato",
    "19. Huduma Binafsi", "20. Maandishi ya Roho ya Unabii",
    "21. Huduma za Uwakili", "22. Huduma za Wanawake (AWM)",
    "23. Huduma za Vijana wa Waadventista (AY / PFC / AC)",
    "24. Huduma za Wanafunzi (PCM / ASSA)", "25. Majengo na Ujenzi"
  ]},
  { group: "HUDUMA NA VYAMA", items: [
    "26. Huduma kwa Jamii / Chama cha Dorkasi", "27. Shule ya Biblia",
    "28. Huduma za Wanaume (AMO / Adventist Men)"
  ]},
  { group: "KAMATI NA MIKUTANO", items: [
    "29. Kamati ya Uteuzi", "30. Bodi ya Kanisa", "31. Kamati ya Fedha",
    "32. Baraza la Huduma Binafsi", "33. Kamati ya Shule",
    "34. Chama cha Nyumbani na Shule", "35. Mkutano Mkuu wa Kanisa (Business Meeting)"
  ]}
];

function checkAuth(allowedRoles = []) {
  const user = JSON.parse(localStorage.getItem('sda_user'));
  if (!user || !user.token) {
    window.location.href = "index.html";
    return null;
  }
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role) && user.role !== 'it') {
    redirectByRole(user.role);
    return null;
  }
  return user;
}

function redirectByRole(role) {
  if (role === 'it') window.location.href = "it.html";
  else if (role === 'mchungaji') window.location.href = "mchungaji.html";
  else if (role === 'karani') window.location.href = "karani.html";
  else window.location.href = "dashboard.html"; // Mzee wa kanisa, Mhazini, n.k.
}

function logout() {
  localStorage.removeItem('sda_user');
  window.location.href = "index.html";
}

function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
}

async function fetchDistricts(token) {
  const res = await fetch(BASE_DB + "/districts", { headers: { 'Authorization': 'Bearer ' + token } });
  const json = await res.json();
  const data = {};
  if (json.documents) {
    json.documents.forEach(doc => {
      const name = doc.name.split('/').pop();
      const arr = (doc.fields && doc.fields.churches && doc.fields.churches.arrayValue && doc.fields.churches.arrayValue.values) || [];
      data[name] = arr.map(v => v.stringValue);
    });
  }
  return data;
}

async function fetchBudgets(token) {
  const res = await fetch(BASE_DB + "/budgets", { headers: { 'Authorization': 'Bearer ' + token } });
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
        status: f.status ? f.status.stringValue : "Rasimu"
      });
    });
  }
  return list;
}


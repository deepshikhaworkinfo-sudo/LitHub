// Tab switching
const tabButtons = document.querySelectorAll(".tab");
const pages = document.querySelectorAll(".tab-page");
tabButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    tabButtons.forEach(b => b.classList.remove("active"));
    pages.forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(tab).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});
document.querySelectorAll(".nav-card").forEach(card => {
  card.addEventListener("click", () => {
    const btn = document.querySelector(`.tab[data-tab="${card.dataset.jump}"]`);
    if (btn) btn.click();
  });
});
function wireMiniTabs(id) {
  const container = document.getElementById(id);
  if (!container) return;
  container.querySelectorAll(".pill").forEach(pill => {
    pill.addEventListener("click", () => {
      const target = pill.dataset.target;
      container.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
      document.querySelectorAll(".embed-panel").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      const panel = document.getElementById(target);
      if (panel) panel.classList.add("active");
    });
  });
}
wireMiniTabs("ma-playlist-tabs");
wireMiniTabs("de-playlist-tabs");
document.querySelectorAll(".note-card").forEach(card => {
  const key = card.dataset.key;
  const textarea = card.querySelector("textarea");
  if (!key || !textarea) return;
  textarea.value = localStorage.getItem(key) || "";
  textarea.addEventListener("input", () => localStorage.setItem(key, textarea.value));
});
let apps = JSON.parse(localStorage.getItem("phd_apps") || "[]");
const appTable = document.getElementById("app-table");
function renderApps() {
  if (!appTable) return;
  appTable.innerHTML = apps.length ? apps.sort((a,b)=>new Date(a.deadline||0)-new Date(b.deadline||0)).map((app,i)=>`<tr><td>${app.uni}</td><td>${app.country||""}</td><td>${app.sup||""}</td><td>${app.deadline||""}</td><td><span class="badge ${app.status}">${app.status}</span></td><td><button class="small" data-index="${i}">Remove</button></td></tr>`).join("") : '<tr><td colspan="6" style="text-align:center;color:#9e8f7e;padding:10px">No applications yet.</td></tr>';
}
renderApps();
document.getElementById("app-add")?.addEventListener("click", () => {
  const uni = document.getElementById("app-uni").value.trim();
  if (!uni) return;
  apps.push({ uni, country: document.getElementById("app-country").value.trim(), sup: document.getElementById("app-sup").value.trim(), deadline: document.getElementById("app-deadline").value, status: document.getElementById("app-status").value });
  localStorage.setItem("phd_apps", JSON.stringify(apps));
  renderApps();
  ["app-uni","app-country","app-sup","app-deadline"].forEach(id => document.getElementById(id).value = "");
});
appTable?.addEventListener("click", e => {
  const btn = e.target.closest("button.small");
  if (!btn) return;
  apps.splice(Number(btn.dataset.index), 1);
  localStorage.setItem("phd_apps", JSON.stringify(apps));
  renderApps();
});
let deadlines = JSON.parse(localStorage.getItem("dl_v2") || "[]");
const dlList = document.getElementById("dl-list");
function daysLeft(d) { if (!d) return NaN; const t = new Date(); t.setHours(0,0,0,0); return Math.round((new Date(d)-t)/86400000); }
function renderDeadlines() {
  if (!dlList) return;
  if (!deadlines.length) { dlList.innerHTML = '<p style="font-size:12px;color:#9e8f7e">No deadlines yet.</p>'; return; }
  dlList.innerHTML = deadlines.sort((a,b)=>new Date(a.date||0)-new Date(b.date||0)).map((dl,i) => {
    const d = daysLeft(dl.date);
    const cls = isNaN(d)||d>10?"safe":d<=3?"urgent":"soon";
    const lbl = isNaN(d)?"No date":d<0?"Passed":d===0?"TODAY!":d+" days left";
    return `<article class="deadline-card"><button class="small" data-index="${i}">✕</button><div class="deadline-title">${dl.title}</div><div class="deadline-meta">${dl.date||"No date"} · ${dl.type}</div><div class="deadline-status ${cls}">${lbl}</div></article>`;
  }).join("");
}
renderDeadlines();
document.getElementById("dl-add")?.addEventListener("click", () => {
  const title = document.getElementById("dl-title").value.trim();
  if (!title) return;
  deadlines.push({ title, type: document.getElementById("dl-type").value, date: document.getElementById("dl-date").value });
  localStorage.setItem("dl_v2", JSON.stringify(deadlines));
  renderDeadlines();
  document.getElementById("dl-title").value = "";
});
dlList?.addEventListener("click", e => {
  const btn = e.target.closest("button.small");
  if (!btn) return;
  deadlines.splice(Number(btn.dataset.index), 1);
  localStorage.setItem("dl_v2", JSON.stringify(deadlines));
  renderDeadlines();
});
const quizzes = {
  theory:[{q:"Who coined 'différance'?",options:["Barthes","Foucault","Derrida","Kristeva"],a:2},{q:"'Death of the Author' was written by:",options:["Derrida","Barthes","Foucault","Genette"],a:1},{q:"'Habitus' belongs to:",options:["Althusser","Gramsci","Bourdieu","Williams"],a:2},{q:"'Can the Subaltern Speak?' by:",options:["Bhabha","Said","Spivak","Fanon"],a:2},{q:"Althusser's ISAs reproduce:",options:["Military power","Legal codes","Ideology","Economics"],a:2}],
  postcolonial:[{q:"'Orientalism' published in:",options:["1965","1971","1978","1985"],a:2},{q:"'Location of Culture' by:",options:["Said","Fanon","Bhabha","Spivak"],a:2},{q:"'Mimicry' means:",options:["Exact copy","Colonial imitation","Hybridity","Fieldwork"],a:1},{q:"'Things Fall Apart' set in:",options:["Kenya","Ghana","Nigeria","Trinidad"],a:2},{q:"Fanon's 'Wretched of the Earth' originally in:",options:["English","French","Arabic","Spanish"],a:1}],
  british:[{q:"'Paradise Lost' by:",options:["Donne","Milton","Spenser","Marvell"],a:1},{q:"'To be or not to be' from:",options:["Macbeth","Lear","Hamlet","Othello"],a:2},{q:"'Lyrical Ballads' (1798) launched:",options:["Neoclassicism","Romanticism","Modernism","Realism"],a:1},{q:"'The Waste Land' published:",options:["1912","1917","1922","1930"],a:2},{q:"'Mrs Dalloway' uses:",options:["Epistolary","Stream of consciousness","Omniscient","Diary"],a:1}],
  cultural:[{q:"Hall's decoding positions:",options:["2","3","4","5"],a:1},{q:"CCCS founded by:",options:["Hall","Williams","Hoggart","Hebdige"],a:2},{q:"Gramsci's hegemony:",options:["Military","Cultural/ideological","Economic","Legal"],a:1},{q:"'Culture Industry' by:",options:["Benjamin","Adorno & Horkheimer","Marcuse","Habermas"],a:1},{q:"Williams' 'Keywords' explores:",options:["Narrative","Metre","Culture vocabulary","Economics"],a:2}]
};
const quizBox = document.getElementById("quiz-box");
let cur="theory",qi=0,qs=0;
function renderQ() {
  if (!quizBox) return;
  const list = quizzes[cur];
  if (qi >= list.length) { const pct=Math.round(qs/list.length*100); quizBox.innerHTML=`<div class="q-meta">Quiz finished</div><div class="q-text">You scored <strong>${qs}/${list.length}</strong> (${pct}%)</div><p style="font-size:12px;color:#9e8f7e;margin:8px 0 14px">${pct>=80?"Excellent!":pct>=60?"Good work — revise what you missed.":"Keep practising!"}</p><div class="q-actions"><button class="primary" id="qa">Take Again</button></div>`; document.getElementById("qa").onclick=()=>{qi=0;qs=0;renderQ();}; return; }
  const q = list[qi];
  quizBox.innerHTML = `<div class="q-meta">Question ${qi+1} of ${list.length}</div><div class="q-text">${q.q}</div><div class="q-options">${q.options.map((o,i)=>`<label class="q-option"><input type="radio" name="qo" value="${i}"><span>${o}</span></label>`).join("")}</div><div class="q-actions"><button class="small" id="qr">↺ Restart</button><button class="primary" id="qn">Next →</button></div>`;
  document.getElementById("qn").onclick=()=>{ const s=document.querySelector("input[name='qo']:checked"); if(!s){alert("Pick an answer!");return;} if(+s.value===q.a)qs++; qi++; renderQ(); };
  document.getElementById("qr").onclick=()=>{qi=0;qs=0;renderQ();};
}
document.querySelectorAll("#quiz-tabs .pill").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#quiz-tabs .pill").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    cur=btn.dataset.quiz; qi=0; qs=0; renderQ();
  });
});
renderQ();
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'nextrole.v1';

const TEMPLATES = [
  { id: 'classic', name: 'Classic', desc: 'Traditional and safest' },
  { id: 'modern', name: 'Modern', desc: 'Teal accent bars' },
  { id: 'minimal', name: 'Minimal', desc: 'Light and airy' },
  { id: 'executive', name: 'Executive', desc: 'Serif, centered' },
  { id: 'compact', name: 'Compact', desc: 'Fits more content' },
  { id: 'bold', name: 'Bold', desc: 'Shaded name banner' }
];

// field = [key, label, placeholder, type]  type: 'area' | 'full' | undefined
const LISTS = {
  experience: { one: 'Job', ai: 'experience', fields: [['title', 'Job title'], ['company', 'Company'], ['place', 'Location'], ['start', 'Start date', 'Jan 2022'], ['end', 'End date', 'Present'], ['intro', 'One-line overview (optional)', '', 'full'], ['desc', 'What did you do? One point per line', 'Handled 40+ customer calls daily', 'area']] },
  education: { one: 'Education', fields: [['degree', 'Degree or course'], ['school', 'School or university'], ['place', 'Location'], ['start', 'Start year'], ['end', 'End year'], ['desc', 'GPA, coursework, honors (optional)', '', 'area']] },
  projects: { one: 'Project', ai: 'project', fields: [['name', 'Project name'], ['link', 'Link (optional)'], ['stack', 'Tools used', '', 'full'], ['desc', 'What does it do? One point per line', '', 'area']] },
  certs: { one: 'Certificate', fields: [['name', 'Certificate or training'], ['issuer', 'Provider'], ['end', 'Date or duration'], ['desc', 'Details (optional)', '', 'area']] },
  references: { one: 'Reference', fields: [['name', 'Full name'], ['role', 'Position and company'], ['phone', 'Phone'], ['email', 'Email']] }
};

// Guided questions for the AI writer
const AIQ = {
  summary: { t: 'Professional summary', need: 2, q: [['role', 'Job you are applying for', 'e.g. Customer support executive'], ['years', 'Your experience level', 'e.g. 2 years, or fresher'], ['skills', 'Top skills and tools', 'e.g. CRM, Excel, communication'], ['win', 'Best achievement (optional)', 'e.g. handled 150 calls in one day']] },
  experience: { t: 'Job responsibilities', need: 1, q: [['notes', 'What did you do in this job? Rough notes are fine', 'e.g. answered merchant calls, tracked lost parcels in Excel', 'area'], ['result', 'Numbers or results (optional)', 'e.g. 156 calls in one day']] },
  project: { t: 'Project details', need: 1, q: [['notes', 'What does the project do?', 'e.g. weather app that shows a 5-day forecast by city', 'area'], ['tools', 'Tools used (optional)', 'e.g. React, weather API']] },
  achievements: { t: 'Achievements', need: 1, q: [['notes', 'What are you proud of? Rough notes are fine', 'e.g. best employee of the month, trained 6 batches', 'area']] }
};

const fresh = () => ({ tpl: 'classic', photo: '', data: {}, lists: { experience: [{}], education: [{}], projects: [], certs: [], references: [] } });
let state = fresh();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.lists) state = Object.assign(state, s); } catch (_) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} };

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const csv = s => String(s || '').split(/[,\n]/).map(x => x.trim()).filter(Boolean);
const bullets = s => { const l = lines(s); return l.length ? `<ul>${l.map(x => `<li>${esc(x.replace(/^[-•*]\s*/, ''))}</li>`).join('')}</ul>` : ''; };
const sec = (t, b) => b ? `<section><h2>${t}</h2>${b}</section>` : '';
const filled = o => Object.values(o).some(v => String(v || '').trim());

// Builds resume HTML from any state-shaped object (also used for template previews)
function build(st) {
  const d = st.data, L = st.lists;
  const j = (...a) => a.filter(Boolean).join(', ');
  const dts = o => [o.start, o.end].filter(Boolean).join(' – ');
  const row = (t, dt, sub, intro, desc) => `<div class="item"><div class="row"><h3>${esc(t)}</h3>${dt ? `<span class="dt">${esc(dt)}</span>` : ''}</div>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}${intro ? `<p>${esc(intro)}</p>` : ''}${bullets(desc)}</div>`;
  const list = (n, f) => (L[n] || []).filter(filled).map(f).join('');
  const contact = [d.email, d.phone, d.location, d.linkedin, d.github, d.website].filter(Boolean);
  const head = `<header${d.photoSide === 'right' ? ' class="pr"' : ''}>${st.photo ? `<img class="ph" src="${esc(st.photo)}" alt="Profile photo">` : ''}<div class="hd"><h1>${esc(d.fullName) || 'Your Name'}</h1>${d.jobTitle ? `<p class="role">${esc(d.jobTitle)}</p>` : ''}${d.headline ? `<p class="hl">${esc(d.headline)}</p>` : ''}${contact.length ? `<p class="contact">${contact.map(c => `<span>${esc(c)}</span>`).join('')}</p>` : ''}</div></header>`;
  const skills = lines(d.skills).map(l => { const m = l.match(/^([^:]{2,45}):\s*(.+)$/); return m ? `<p><b>${esc(m[1])}:</b> ${esc(m[2])}</p>` : `<p>${csv(l).map(esc).join(', ')}</p>`; }).join('');
  const langs = csv(d.languages);
  return head
    + sec('Professional Summary', lines(d.summary).length ? `<p>${esc(lines(d.summary).join(' '))}</p>` : '')
    + sec('Skills', skills)
    + sec('Work Experience', list('experience', o => row(o.title || o.company, dts(o), o.title ? j(o.company, o.place) : o.place, o.intro, o.desc)))
    + sec('Projects', list('projects', o => row(o.name, o.link, o.stack && 'Tech: ' + o.stack, '', o.desc)))
    + sec('Education', list('education', o => row(o.degree || o.school, dts(o), o.degree ? j(o.school, o.place) : o.place, '', o.desc)))
    + sec('Certifications and Training', list('certs', o => row(o.name, o.end, o.issuer, '', o.desc)))
    + sec('Achievements', bullets(d.achievements))
    + sec('Languages', langs.length ? `<p>${langs.map(esc).join(', ')}</p>` : '')
    + sec(esc(d.extraTitle || 'Additional Information'), bullets(d.extra))
    + sec('References', list('references', o => `<div class="item"><h3>${esc(o.name)}</h3>${o.role ? `<p class="sub">${esc(o.role)}</p>` : ''}<p>${[o.phone, o.email].filter(Boolean).map(esc).join(' | ')}</p></div>`));
}

function fit() {
  const w = $('#pvWrap'), r = $('#resume');
  if (!w.clientWidth) return;
  const s = Math.min(1, w.clientWidth / 794);
  r.style.transform = `scale(${s})`;
  w.style.height = r.offsetHeight * s + 'px';
}
function fitThumbs() {
  $$('.thumb').forEach(t => {
    const w = t.clientWidth; if (!w) return;
    t.firstElementChild.style.transform = `scale(${w / 794})`;
    t.style.height = w * 1.32 + 'px';
  });
}
function render() {
  const r = $('#resume');
  r.className = 'resume t-' + state.tpl;
  r.innerHTML = build(state);
  fit();
}
let raf;
const queue = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { save(); render(); }); };

function setStep(n) {
  document.body.dataset.step = n;
  $$('#steps li').forEach(li => li.classList.toggle('on', +li.dataset.s <= n));
  $('#tplSwitch').value = state.tpl;
  render();
  if (n === 1) fitThumbs();
  window.scrollTo({ top: 0 });
}

function renderTemplates() {
  const demo = build(window.SAMPLE);
  const demoState = window.SAMPLE;
  $('#tplGrid').innerHTML = TEMPLATES.map(t => `<button type="button" class="tpl" data-id="${t.id}"><div class="thumb" aria-hidden="true"><article class="resume t-${t.id}">${demo}</article></div><strong>${t.name}</strong><small>${t.desc}</small></button>`).join('');
  $('#tplSwitch').innerHTML = TEMPLATES.map(t => `<option value="${t.id}">${t.name} template</option>`).join('');
  return demoState;
}

function renderList(name) {
  const cfg = LISTS[name];
  $(`[data-box="${name}"]`).innerHTML = state.lists[name].map((it, i) => {
    const fields = cfg.fields.map(([k, l, ph, t]) => {
      const a = `data-list="${name}" data-i="${i}" data-k="${k}"`;
      const inner = t === 'area' ? `<textarea rows="4" ${a} placeholder="${esc(ph)}">${esc(it[k])}</textarea>` : `<input ${a} value="${esc(it[k])}" placeholder="${esc(ph)}">`;
      const ai = t === 'area' && cfg.ai ? `<button type="button" class="ai-btn full" data-ai="${cfg.ai}" data-list="${name}" data-i="${i}">✨ Write with AI</button>` : '';
      return `<label class="${t ? 'full' : ''}">${l}${inner}</label>${ai}`;
    }).join('');
    return `<fieldset class="entry"><legend>${cfg.one} ${i + 1}</legend><button type="button" class="rm" data-rm="${name}" data-i="${i}" aria-label="Remove ${cfg.one} ${i + 1}">✕</button><div class="grid">${fields}</div></fieldset>`;
  }).join('');
}

function photoUI() {
  const t = $('#photoThumb');
  t.hidden = $('#photoRm').hidden = !state.photo;
  t.src = state.photo || '';
}
function fillForm() {
  $$('#cvForm [name]').forEach(el => { el.value = state.data[el.name] || (el.tagName === 'SELECT' ? el.options[0].value : ''); });
  Object.keys(LISTS).forEach(renderList);
  photoUI();
}

/* ---------- AI writer ---------- */
const dlg = $('#aiDlg'), body = $('#aiBody');
let cur = null;
const letters = s => (String(s).match(/\p{L}/gu) || []).length;

function openAI(btn) {
  const kind = btn.dataset.ai, cfg = AIQ[kind];
  const el = btn.dataset.target
    ? $(`#cvForm [name="${btn.dataset.target}"]`)
    : $(`textarea[data-list="${btn.dataset.list}"][data-i="${btn.dataset.i}"][data-k="desc"]`);
  const o = btn.dataset.list ? state.lists[btn.dataset.list][+btn.dataset.i] : {};
  const ctx = kind === 'experience' ? { 'Job title': o.title, 'Company': o.company } : kind === 'project' ? { 'Project name': o.name, 'Tools used': o.stack } : kind === 'summary' ? { 'Current job title': state.data.jobTitle } : {};
  Object.keys(ctx).forEach(k => { if (!ctx[k]) delete ctx[k]; });
  cur = { kind, el, ctx };
  body.innerHTML = `<h3>${cfg.t}</h3><p class="hint">Answer in simple words. AI will turn your facts into professional resume writing. Do not enter ID numbers or other private data. Always read the result before using it.</p>`
    + cfg.q.map(([k, l, ph, t]) => `<label>${l}${t === 'area' ? `<textarea id="ai_${k}" rows="3" placeholder="${esc(ph)}"></textarea>` : `<input id="ai_${k}" placeholder="${esc(ph)}">`}</label>`).join('')
    + (el.value.trim() ? `<label>Your current text (AI will polish it)<textarea id="aiDraft" rows="4">${esc(el.value)}</textarea></label>` : '')
    + `<p class="err" id="aiErr" role="alert"></p><div id="aiOutBox" hidden><label>Result (you can edit it)<textarea id="aiOut" rows="7"></textarea></label><button type="button" class="btn" id="aiUse">Use this text</button></div>`
    + `<div class="dlg-bar"><button type="button" class="link" id="aiClose">Close</button><button type="button" class="btn" id="aiGo">Write it for me</button></div>`;
  dlg.showModal();
}

async function runAI() {
  const cfg = AIQ[cur.kind], err = $('#aiErr'), go = $('#aiGo');
  const answers = { ...cur.ctx };
  cfg.q.forEach(([k, l]) => { const v = $('#ai_' + k).value.trim(); if (v) answers[l] = v; });
  const draft = ($('#aiDraft') || { value: '' }).value.trim();
  // Validity checks before spending an AI call
  const missing = cfg.q.slice(0, cfg.need).find(([k]) => letters($('#ai_' + k).value) < 3);
  if (missing && letters(draft) < 20) { err.textContent = `Please fill in: ${missing[1].replace(/\(.*\)/, '').trim()}.`; return; }
  if (letters(Object.values(answers).join('') + draft) < 15) { err.textContent = 'Add a little more detail so the AI can write something accurate.'; return; }
  err.textContent = ''; go.disabled = true; go.textContent = 'Writing...';
  try {
    const r = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: cur.kind, answers, draft }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'AI is not available right now.');
    $('#aiOut').value = j.text; $('#aiOutBox').hidden = false;
    go.textContent = 'Try again';
    $('#aiOut').scrollIntoView({ block: 'nearest' });
  } catch (e) {
    err.textContent = e instanceof TypeError ? 'Could not reach the AI service. AI works after you deploy the app (see README).' : e.message;
    go.textContent = 'Write it for me';
  } finally { go.disabled = false; }
}

body.addEventListener('click', e => {
  const id = e.target.id;
  if (id === 'aiClose') dlg.close();
  if (id === 'aiGo') runAI();
  if (id === 'aiUse') {
    cur.el.value = $('#aiOut').value.trim();
    cur.el.dispatchEvent(new Event('input', { bubbles: true }));
    dlg.close();
  }
});
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

/* ---------- events ---------- */
$('#tplGrid').addEventListener('click', e => {
  const b = e.target.closest('.tpl'); if (!b) return;
  state.tpl = b.dataset.id; save(); setStep(2);
});
$('#tplSwitch').addEventListener('change', e => { state.tpl = e.target.value; save(); render(); });
$('#cvForm').addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.list) state.lists[el.dataset.list][+el.dataset.i][el.dataset.k] = el.value;
  else if (el.name) state.data[el.name] = el.value;
  else return;
  queue();
});
$('#cvForm').addEventListener('click', e => {
  const add = e.target.closest('[data-add]'), rm = e.target.closest('[data-rm]'), go = e.target.closest('[data-go]'), ai = e.target.closest('.ai-btn');
  if (add) { state.lists[add.dataset.add].push({}); renderList(add.dataset.add); save(); }
  if (rm) { state.lists[rm.dataset.rm].splice(+rm.dataset.i, 1); renderList(rm.dataset.rm); queue(); }
  if (go) setStep(+go.dataset.go);
  if (ai) openAI(ai);
});
$('#cvForm').addEventListener('submit', e => { e.preventDefault(); setStep(3); });
$('#loadSample').addEventListener('click', () => {
  if (Object.values(state.data).some(Boolean) && !confirm('Replace what you typed with the sample CV?')) return;
  const t = state.tpl; state = JSON.parse(JSON.stringify(window.SAMPLE)); state.tpl = t;
  save(); fillForm(); render();
});
$('#photo').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'), s = Math.min(img.width, img.height), n = 260;
    c.width = c.height = n;
    c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, n, n);
    state.photo = c.toDataURL('image/jpeg', .85);
    URL.revokeObjectURL(img.src); photoUI(); queue();
  };
  img.src = URL.createObjectURL(f);
  e.target.value = '';
});
$('#photoRm').addEventListener('click', () => { state.photo = ''; photoUI(); queue(); });
$('#clear').addEventListener('click', () => {
  if (!confirm('Clear everything you typed?')) return;
  const t = state.tpl; state = fresh(); state.tpl = t; save(); fillForm(); render();
});
$('#back').addEventListener('click', () => setStep(2));
$('#print').addEventListener('click', () => window.print());
window.addEventListener('resize', () => { fit(); fitThumbs(); });

renderTemplates();
fillForm();
setStep(1);
})();

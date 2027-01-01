// The data search dialog of the Smart Data Loader, imported on first use (openDataSearch() in ixmaps-loader_70.html).
// The search itself is in search/pipeline.js; see search/SPEC.md. Uses the loader's globals: callAIText, providerLabel,
// loadSampleUrl and its column rules LAT_NAMES, LON_NAMES, GEO_NAMES.
import { searchData } from './search/pipeline.js';

const CSS = `
  #search-modal { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: none; align-items: center; justify-content: center; z-index: 30000; }
  #search-modal.active { display: flex; }
  #search-box { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); width: 680px; max-width: 92vw; max-height: 84vh; display: flex; flex-direction: column; box-shadow: 0 20px 60px rgba(0,0,0,0.5); color: var(--text); font-family: var(--sans); font-size: 13px; }
  #search-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--border); }
  #search-head h3 { margin: 0; font-size: 14px; }
  #search-form { display: flex; gap: 8px; padding: 12px 16px 6px; }
  #search-question { flex: 1; min-width: 0; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: var(--radius); padding: 8px 10px; font: inherit; }
  #search-question:focus { outline: none; border-color: var(--accent); }
  #search-note, #search-status { padding: 0 16px 8px; color: var(--muted); font-size: 11.5px; }
  #search-status { color: var(--text); }
  #search-results { overflow-y: auto; padding: 0 16px 14px; }
  .search-card { background: var(--bg); border: 1px solid var(--border); border-radius: var(--radius); padding: 10px 12px; margin-top: 8px; }
  .search-card h4 { margin: 0 0 3px; font-size: 13px; }
  .search-card .meta { color: var(--muted); font-size: 11.5px; overflow-wrap: anywhere; }
  .search-card .why { margin: 5px 0; }
  .search-card .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 7px; flex-wrap: wrap; }
  .search-card a, #search-results a { color: var(--accent); }
  .search-badge { border: 1px solid var(--border); border-radius: 10px; padding: 2px 8px; font-size: 11px; }
  .search-badge.yes { border-color: var(--accent); color: var(--accent); }
`;

// catalogue and AI texts only ever enter the page as text
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(c => c != null && c !== ''));
  return node;
}

let ui = null, running = null;

function build() {
  document.head.append(el('style', { textContent: CSS }));
  const question = el('input', { id: 'search-question', type: 'text', autocomplete: 'off', placeholder: 'es. incidenti stradali a Palermo' });
  question.setAttribute('aria-label', 'Che dati cerchi?');
  const go = el('button', { id: 'search-go', type: 'submit', className: 'btn btn-primary', textContent: 'Cerca' });
  const form = el('form', { id: 'search-form' }, question, go);
  const note = el('div', { id: 'search-note' });
  const status = el('div', { id: 'search-status' });
  status.setAttribute('role', 'status');
  const results = el('div', { id: 'search-results' });
  const close = el('button', { type: 'button', className: 'btn btn-ghost', textContent: '✕', title: 'Chiudi', onclick: closeSearch });
  const box = el('div', { id: 'search-box' }, el('div', { id: 'search-head' }, el('h3', { textContent: '🔎 Cerca dati aperti' }), close), form, note, status, results);
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Cerca dati aperti');
  const modal = el('div', { id: 'search-modal' }, box);
  modal.addEventListener('keydown', e => { if (e.key === 'Escape') closeSearch(); });
  form.addEventListener('submit', e => { e.preventDefault(); if (running) cancel(); else run(question.value.trim()); });
  document.body.append(modal);
  ui = { modal, question, go, note, status, results };
}

const aiReady = () => document.getElementById('ai-provider').value !== 'none' && !!document.getElementById('ai-key-input').value.trim();

function showNote() {
  ui.note.textContent = aiReady()
    ? `La domanda e i titoli trovati vanno a ${window.providerLabel()} (fino a 4 richieste AI); i termini di ricerca vanno ai cataloghi pubblici.`
    : 'Senza chiave AI cerco le parole così come sono. Per una ricerca guidata dall\'AI configura il pulsante ✦ AI. I termini di ricerca vanno ai cataloghi pubblici.';
}

function cancel() { if (running) running.abort(); }
export function closeSearch() { cancel(); if (ui) ui.modal.classList.remove('active'); }

const POSITION = {
  yes: ['yes', '📍 con coordinate'], unknown: ['', 'posizione da verificare'],
  projected: ['', 'coordinate non in gradi: non mappabile'], no: ['', 'senza coordinate riconosciute: solo tabella'],
};

function card(r) {
  const { item, file, test, why } = r;
  const [cls, label] = POSITION[test.position];
  const count = test.records == null ? '' : (test.truncated ? 'oltre ' : '') + test.records.toLocaleString('it-IT') + ' record';
  const meta = [item.org, item.catalog, item.modified && 'aggiornato ' + new Date(item.modified).toLocaleDateString('it-IT'),
    item.license || 'licenza non indicata'].filter(Boolean).join(' · ');
  const load = el('button', { type: 'button', className: 'btn btn-primary', textContent: 'Carica' });
  load.addEventListener('click', () => { closeSearch(); window.loadSampleUrl(file.url, test.type); });
  return el('div', { className: 'search-card' },
    el('h4', { textContent: item.title }),
    el('div', { className: 'meta', textContent: meta }),
    why && el('div', { className: 'why', textContent: why }),
    el('div', { className: 'meta', textContent: [test.type.toUpperCase(), file.name, count].filter(Boolean).join(' · ') }),
    el('div', { className: 'row' },
      el('span', { className: 'search-badge ' + cls, textContent: label }),
      el('span', {}, item.url ? el('a', { href: item.url, target: '_blank', rel: 'noopener noreferrer', textContent: 'Pagina del dataset' }) : '', ' ', load)));
}

function show(out) {
  const mappable = out.results.filter(r => r.test.position === 'yes').length;
  const lines = [out.results.length
    ? `${out.results.length} ${out.results.length === 1 ? 'file si apre' : 'file si aprono'}, ${mappable} con coordinate.`
    : 'Nessun file utilizzabile trovato.'];
  if (out.failed.length) lines.push('Non hanno risposto: ' + out.failed.join(', ') + '.');
  if (out.aiError) lines.push('AI non riuscita (' + out.aiError + '): ho ordinato i risultati per parole.');
  ui.status.textContent = lines.join(' ');
  ui.results.replaceChildren(...out.results.map(card));
  if (out.results.length) return;
  // say what was tried, and leave the way to the dataset pages open
  const tried = el('div', { className: 'search-card' },
    el('div', { className: 'meta', textContent: 'Cercato: ' + (out.searches.map(s => `${s.query} (${s.catalog})`).join(', ') || 'nessuna parola utile nella domanda') +
      `. Dataset trovati: ${out.seen}.` }));
  out.rejected.slice(0, 8).forEach(r => tried.append(el('div', { className: 'row' },
    r.item.url ? el('a', { href: r.item.url, target: '_blank', rel: 'noopener noreferrer', textContent: r.item.title }) : r.item.title,
    el('span', { className: 'meta', textContent: r.test.reason }))));
  ui.results.append(tried);
}

async function run(question) {
  if (!question) { ui.question.focus(); return; }
  const mine = running = new AbortController();
  ui.go.textContent = 'Annulla';
  ui.results.replaceChildren();
  ui.status.textContent = '';
  showNote();
  try {
    const out = await searchData(question, {
      ask: aiReady() ? (prompt, system, max) => window.callAIText(prompt, system, max) : null,
      rules: { lat: window.LAT_NAMES, lon: window.LON_NAMES, geo: window.GEO_NAMES },
      onProgress: text => { if (running === mine) ui.status.textContent = text; },
      signal: mine.signal,
    });
    if (running === mine) show(out);
  } catch (e) {
    if (running === mine) ui.status.textContent = e.name === 'AbortError' ? 'Ricerca annullata.' : 'Ricerca non riuscita: ' + e.message;
  } finally {
    if (running === mine) { running = null; ui.go.textContent = 'Cerca'; }
  }
}

export function openSearch(question = '') {
  if (!ui) build();
  cancel();
  running = null;
  ui.go.textContent = 'Cerca';
  ui.modal.classList.add('active');
  showNote();
  ui.question.value = question || ui.question.value;
  ui.question.focus();
  if (question) run(question);
}

// js/ui/panel.js — Maabara
// Shared panel rendering helpers used by every lab.
// Depends on: nothing (pure DOM manipulation).
//
// Public API (plain globals):
//   renderEquations(hits, targetEl)
//   renderObsList(observations, listEl)
//   showPanel(el) / hidePanel(el)

// ── Equations ─────────────────────────────────────────────────────────────
// Each hit that has an `equation` field gets one .eq-block.
// If the hit has an `ionic` field a Full/Ionic toggle button appears.
// targetEl defaults to #eq-list when omitted.

function renderEquations(hits, targetEl) {
  const el = targetEl || document.getElementById('eq-list');
  if (!el) return;
  el.innerHTML = '';

  const withEq = hits.filter(r => r && r.equation);
  if (!withEq.length) { el.style.display = 'none'; return; }

  withEq.forEach(r => {
    const block = document.createElement('div');
    block.className = 'eq-block';

    if (r.word) {
      const w = document.createElement('p');
      w.className = 'eq-word';
      w.innerHTML = r.word;   // safe — authored strings only
      block.appendChild(w);
    }

    const sym = document.createElement('p');
    sym.className = 'eq-symbol';
    sym.innerHTML = r.equation;
    block.appendChild(sym);

    if (r.ionic) {
      const btn = document.createElement('button');
      btn.className   = 'eq-toggle';
      btn.textContent = 'Show ionic';
      let showIonic   = false;
      btn.addEventListener('click', () => {
        showIonic       = !showIonic;
        sym.innerHTML   = showIonic ? r.ionic    : r.equation;
        btn.textContent = showIonic ? 'Show full' : 'Show ionic';
      });
      block.appendChild(btn);
    }

    el.appendChild(block);
  });

  el.style.display = '';
}

// ── Observation list ──────────────────────────────────────────────────────
// Clears listEl and fills it with <li> per observation string.

function renderObsList(observations, listEl) {
  if (!listEl) return;
  listEl.innerHTML = '';
  (observations || []).forEach(obs => {
    const li = document.createElement('li');
    li.textContent = obs;
    listEl.appendChild(li);
  });
  listEl.style.display = observations && observations.length ? '' : 'none';
}

// ── Helpers ───────────────────────────────────────────────────────────────
function showPanel(el) { if (el) el.style.display = ''; }
function hidePanel(el) { if (el) el.style.display = 'none'; }

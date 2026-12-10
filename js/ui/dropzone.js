// js/ui/dropzone.js — Maabara
// Shared drag-and-drop helpers used by every lab.
// Wraps both the HTML5 mouse drag API and touch events.
//
// Public API (plain globals):
//   makeDraggable(el, dataId)        — makes el draggable, sets transfer data
//   makeDropZone(el, onDrop)         — makes el a drop zone, calls onDrop(dataId)
//   makeTouchDraggable(el, dataId, dropZoneEl, onDrop)
//       — adds touchstart/touchend so touch works like drag on phones

// ── Mouse drag ────────────────────────────────────────────────────────────

function makeDraggable(el, dataId) {
  el.draggable = true;
  el.addEventListener('dragstart', e => {
    e.dataTransfer.setData('text/plain', dataId);
    el.classList.add('dragging');
  });
  el.addEventListener('dragend', () => el.classList.remove('dragging'));
}

function makeDropZone(el, onDrop) {
  el.addEventListener('dragover', e => {
    e.preventDefault();
    el.classList.add('drag-over');
  });
  el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
  el.addEventListener('drop', e => {
    e.preventDefault();
    el.classList.remove('drag-over');
    const id = e.dataTransfer.getData('text/plain');
    if (id) onDrop(id);
  });
}

// ── Touch drag ────────────────────────────────────────────────────────────
// Touch events don't use dataTransfer; we store the dragged id in a closure.

function makeTouchDraggable(el, dataId, dropZoneEl, onDrop) {
  let active = false;

  el.addEventListener('touchstart', () => {
    active = true;
    el.classList.add('dragging');
  }, { passive: true });

  el.addEventListener('touchend', e => {
    el.classList.remove('dragging');
    if (!active) return;
    active = false;
    const touch = e.changedTouches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    if (target && dropZoneEl.contains(target)) onDrop(dataId);
  }, { passive: true });
}

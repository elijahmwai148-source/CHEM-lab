// js/ui/mobile.js — Mobile-specific interaction layer
// Handles: responsive detection, tap-to-add modal, bottom nav,
//          quantity selection, tap-based interactions for mobile

// ═══════════════════════════════════════════════════════════════════════════
// MOBILE DETECTION
// ═══════════════════════════════════════════════════════════════════════════

const isMobile = () => window.innerWidth < 768;
let currentMode = 'lab'; // lab, flame-tests, separation, qual, elec, free-bench

// ═══════════════════════════════════════════════════════════════════════════
// BOTTOM NAVIGATION (MOBILE ONLY)
// ═══════════════════════════════════════════════════════════════════════════

function initMobileNav() {
  if (!isMobile()) return;

  // Create bottom nav if it doesn't exist
  if (!document.querySelector('.mobile-nav')) {
    const nav = document.createElement('nav');
    nav.className = 'mobile-nav';
    nav.innerHTML = `
      <button class="mobile-nav-btn active" data-mode="lab" aria-label="Lab">🧪 Lab</button>
      <button class="mobile-nav-btn" data-mode="free-bench" aria-label="Free Bench">🛠️ Bench</button>
      <button class="mobile-nav-btn" data-mode="quiz" aria-label="Quiz">❓ Quiz</button>
    `;
    document.body.appendChild(nav);

    nav.querySelectorAll('.mobile-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        nav.querySelectorAll('.mobile-nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        switchMobileMode(mode);
      });
    });
  }
}

function switchMobileMode(mode) {
  currentMode = mode;
  // This integrates with the existing NAV system
  // Dispatch to the existing mode switcher or directly manipulate panels
  const btn = document.querySelector(`.mode-btn[data-mode="${mode}"]`);
  if (btn) {
    btn.click(); // Use existing mode switcher
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// QUANTITY SELECTION MODAL
// ═══════════════════════════════════════════════════════════════════════════

function createQuantityModal() {
  if (document.querySelector('.quantity-modal')) return;

  const modal = document.createElement('div');
  modal.className = 'quantity-modal';
  modal.innerHTML = `
    <div class="quantity-modal-content">
      <h3 id="quantity-chem-name"></h3>
      <p>Select amount:</p>
      <div class="quantity-buttons">
        <button class="quantity-btn" data-amount="small">Small</button>
        <button class="quantity-btn" data-amount="medium">Medium</button>
        <button class="quantity-btn" data-amount="large">Large</button>
        <button class="quantity-btn cancel" onclick="closeQuantityModal()">Cancel</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelectorAll('.quantity-btn:not(.cancel)').forEach(btn => {
    btn.addEventListener('click', () => {
      const amount = btn.dataset.amount;
      closeQuantityModal();
      addChemicalToBeaker(currentSelectedChemical, amount);
    });
  });
}

let currentSelectedChemical = null;

function openQuantityModal(chemicalId) {
  if (!isMobile()) return;

  currentSelectedChemical = chemicalId;
  const chem = window.CHEMICALS ? window.CHEMICALS.find(c => c.id === chemicalId) : null;
  if (!chem) return;

  const modal = document.querySelector('.quantity-modal') || createQuantityModal();
  document.getElementById('quantity-chem-name').textContent = chem.name;

  // Hide "Large" button for litmus
  const largeBtn = modal.querySelector('[data-amount="large"]');
  if (chem.id === 'litmus') {
    largeBtn.style.display = 'none';
  } else {
    largeBtn.style.display = 'block';
  }

  modal.classList.add('active');
}

window.closeQuantityModal = function() {
  const modal = document.querySelector('.quantity-modal');
  if (modal) {
    modal.classList.remove('active');
  }
  currentSelectedChemical = null;
};

// ═══════════════════════════════════════════════════════════════════════════
// MOBILE TAP-TO-ADD FOR CHEMICALS
// ═══════════════════════════════════════════════════════════════════════════

function setupMobileChemicalTaps() {
  if (!isMobile()) return;

  document.addEventListener('click', (e) => {
    const bottle = e.target.closest('.bottle');
    if (bottle && currentMode === 'lab') {
      const chemId = bottle.dataset.id;
      if (chemId) {
        openQuantityModal(chemId);
      }
    }
  });
}

function addChemicalToBeaker(chemId, amount) {
  // Integrate with existing beaker system in script.js
  if (window.addChemical) {
    window.addChemical(chemId);
  } else if (window.beakerContents && !window.beakerContents.includes(chemId)) {
    window.beakerContents.push(chemId);
    if (window.renderContents) window.renderContents();
    if (window.evaluateBeaker) window.evaluateBeaker();
  }
  updateReactionDisplay();
}

// ═══════════════════════════════════════════════════════════════════════════
// MOBILE FREE BENCH: TAP-TO-PLACE
// ═══════════════════════════════════════════════════════════════════════════

let selectedPiece = null;
let placedPieces = [];

function setupMobileFreeBenchTaps() {
  if (!isMobile()) return;

  // Listen for piece selection from the tray
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.nxb-piece-btn');
    if (btn && currentMode === 'free-bench') {
      selectFreeBenchPiece(btn.dataset.piece);
    }

    // Listen for spot clicks to place pieces
    const spot = e.target.closest('.nxb-spot');
    if (spot && selectedPiece && currentMode === 'free-bench') {
      placeFreeBenchPiece(spot);
    }
  });
}

function selectFreeBenchPiece(pieceId) {
  selectedPiece = pieceId;
  document.querySelectorAll('.nxb-piece-btn').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.piece === pieceId);
  });

  // Highlight available spots
  document.querySelectorAll('.nxb-spot').forEach(spot => {
    spot.classList.add('available');
  });
}

function placeFreeBenchPiece(spot) {
  if (!selectedPiece) return;

  placedPieces.push({
    piece: selectedPiece,
    spotId: spot.dataset.spotId,
  });

  // Update UI to show placed piece
  spot.classList.remove('available');
  spot.textContent = selectedPiece;

  selectedPiece = null;
  document.querySelectorAll('.nxb-piece-btn').forEach(btn => {
    btn.classList.remove('selected');
  });

  document.querySelectorAll('.nxb-spot').forEach(s => {
    s.classList.remove('available');
  });
}

function undoFreeBenchPlacement() {
  if (placedPieces.length === 0) return;

  const last = placedPieces.pop();
  const spot = document.querySelector(`[data-spot-id="${last.spotId}"]`);
  if (spot) {
    spot.textContent = '';
    spot.classList.remove('available');
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// BEAKER ACTION BUTTONS (MOBILE)
// ═══════════════════════════════════════════════════════════════════════════

function addBeakerActionsForMobile() {
  if (!isMobile()) return;

  const beakerArea = document.getElementById('beaker-area');
  if (!beakerArea) return;

  // Create action buttons container
  let actionsContainer = beakerArea.querySelector('.beaker-actions');
  if (!actionsContainer) {
    actionsContainer = document.createElement('div');
    actionsContainer.className = 'beaker-actions';
    actionsContainer.style.display = 'none';

    const litmusBtn = document.createElement('button');
    litmusBtn.className = 'beaker-action-btn';
    litmusBtn.textContent = 'Test with litmus';
    litmusBtn.addEventListener('click', () => {
      const beakerContents = window.beakerContents || [];
      if (!beakerContents.includes('litmus')) {
        beakerContents.push('litmus');
        if (window.renderContents) window.renderContents();
        if (window.evaluateBeaker) window.evaluateBeaker();
      }
    });

    const emptyBtn = document.createElement('button');
    emptyBtn.className = 'beaker-action-btn';
    emptyBtn.textContent = 'Empty beaker';
    emptyBtn.addEventListener('click', () => {
      if (window.beakerContents) window.beakerContents.length = 0;
      if (window.renderContents) window.renderContents();
      resetReactionDisplay();
      if (window.resetBtn) window.resetBtn.click(); // trigger existing reset
    });

    actionsContainer.appendChild(litmusBtn);
    actionsContainer.appendChild(emptyBtn);
    beakerArea.appendChild(actionsContainer);
  }

  // Show/hide based on whether beaker has contents
  const beakerContents = window.beakerContents || [];
  const shouldShow = beakerContents.length > 0;
  actionsContainer.style.display = shouldShow ? 'flex' : 'none';
}

function runReactionEngine() {
  // This should integrate with existing engine
  if (window.evaluateBeaker) {
    window.evaluateBeaker();
  }
}

function renderBeakerContents() {
  // This integrates with existing renderContents
  if (window.renderContents) {
    window.renderContents();
  }
}

function updateReactionDisplay() {
  // Update the reaction display area
  addBeakerActionsForMobile();
}

function resetReactionDisplay() {
  const obsListEl = document.getElementById('obs-list');
  const reactionName = document.getElementById('reaction-name');
  const eqList = document.getElementById('eq-list');
  const placeholder = document.querySelector('.reaction-placeholder');

  if (obsListEl) obsListEl.innerHTML = '';
  if (reactionName) reactionName.style.display = 'none';
  if (eqList) eqList.innerHTML = '';
  if (placeholder) placeholder.style.display = '';

  const actionsContainer = document.querySelector('.beaker-actions');
  if (actionsContainer) actionsContainer.style.display = 'none';
}

// ═══════════════════════════════════════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════════════════════════════════════

function initMobileUI() {
  if (!isMobile()) return;

  createQuantityModal();
  initMobileNav();
  setupMobileChemicalTaps();
  setupMobileFreeBenchTaps();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMobileUI);
} else {
  initMobileUI();
}

// Re-initialize on window resize if crossing breakpoint
let wasSmall = isMobile();
window.addEventListener('resize', () => {
  const isSmall = isMobile();
  if (isSmall !== wasSmall) {
    wasSmall = isSmall;
    if (isSmall) {
      initMobileUI();
    }
  }
});

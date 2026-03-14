// ── Helpers ──────────────────────────────────────────────
function normalizeDomain(raw) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0];
}

// ── DOM refs ─────────────────────────────────────────────
const toggle       = document.getElementById('focusToggle');
const toggleLabel  = document.getElementById('toggleLabel');
const mainContent  = document.getElementById('mainContent');
const offMessage   = document.getElementById('offMessage');
const statusBanner = document.getElementById('statusBanner');
const statusText   = document.getElementById('statusText');
const siteInput    = document.getElementById('siteInput');
const addBtn       = document.getElementById('addBtn');
const siteList     = document.getElementById('siteList');
const blockedCount = document.getElementById('blockedCount');
const blockHits    = document.getElementById('blockHits');

// ── State ────────────────────────────────────────────────
let state = {
  focusActive: false,
  blocklist: [],
  hitsToday: 0,
};

// ── Load from storage ─────────────────────────────────────
chrome.storage.local.get(['focusActive', 'blocklist', 'hitsToday'], (data) => {
  state.focusActive = data.focusActive || false;
  state.blocklist   = data.blocklist   || [];
  state.hitsToday   = data.hitsToday   || 0;
  render();
});

// ── Render ────────────────────────────────────────────────
function render() {
  // Toggle
  toggle.checked = state.focusActive;
  toggleLabel.textContent = state.focusActive ? 'ON' : 'OFF';

  // Show/hide main content based on focus state
  if (state.focusActive) {
    mainContent.classList.remove('hidden');
    mainContent.style.display = '';
    offMessage.style.display = 'none';
  } else {
    mainContent.classList.add('hidden');
    mainContent.style.display = 'none';
    offMessage.style.display = '';
    return; // No need to render the rest
  }

  // Banner
  statusBanner.className = 'status-banner active';
  statusText.textContent = `🔒 Focus mode active — ${state.blocklist.length} site(s) blocked.`;

  // Stats
  blockedCount.textContent = state.blocklist.length;
  blockHits.textContent    = state.hitsToday;

  // Site list
  if (state.blocklist.length === 0) {
    siteList.innerHTML = `<div class="empty-state">No sites blocked yet.<br/>Add some above to get started.</div>`;
    return;
  }

  siteList.innerHTML = '';
  state.blocklist.forEach((site, i) => {
    const item = document.createElement('div');
    item.className = 'site-item';
    item.innerHTML = `
      <span class="site-name">🚫 ${site}</span>
      <button class="remove-btn" data-index="${i}" title="Remove">×</button>
    `;
    siteList.appendChild(item);
  });
}

// ── Save state ────────────────────────────────────────────
function save() {
  chrome.storage.local.set({
    focusActive: state.focusActive,
    blocklist:   state.blocklist,
    hitsToday:   state.hitsToday,
  });
  // Notify content scripts
  chrome.runtime.sendMessage({ type: 'STATE_UPDATED', state });
}

// ── Events ────────────────────────────────────────────────
toggle.addEventListener('change', () => {
  state.focusActive = toggle.checked;
  save();
  render();
});

addBtn.addEventListener('click', addSite);
siteInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addSite();
});

function addSite() {
  const domain = normalizeDomain(siteInput.value);
  if (!domain || state.blocklist.includes(domain)) {
    siteInput.style.borderColor = 'var(--red)';
    setTimeout(() => siteInput.style.borderColor = '', 800);
    return;
  }
  state.blocklist.push(domain);
  siteInput.value = '';
  save();
  render();
}

siteList.addEventListener('click', (e) => {
  if (e.target.classList.contains('remove-btn')) {
    const idx = parseInt(e.target.dataset.index);
    state.blocklist.splice(idx, 1);
    save();
    render();
  }
});
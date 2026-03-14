// content.js — runs on every page at document_start

const QUOTES = [
  "The secret of getting ahead is getting started.",
  "Focus is the art of knowing what to ignore.",
  "You don't need more time. You need more focus.",
  "Deep work is the superpower of the 21st century.",
  "Concentrate all your thoughts upon the work at hand.",
  "It's not always that we need to do more, but that we need to focus on less.",
  "Where focus goes, energy flows.",
  "The successful warrior is the average person with laser-like focus.",
];

function getDomain() {
  return location.hostname.replace(/^www\./, '');
}

function isBlocked(blocklist, domain) {
  return blocklist.some(
    (b) => domain === b || domain.endsWith('.' + b)
  );
}

function injectBlockPage() {
  const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  const domain = getDomain();

  document.documentElement.innerHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8"/>
      <title>Blocked by Focus Guard</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500&display=swap" rel="stylesheet">
      <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          min-height: 100vh;
          background: #0f0f12;
          color: #f0f0f5;
          font-family: 'DM Sans', sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 40px 24px;
          overflow: hidden;
          position: relative;
        }

        /* Ambient glow bg */
        body::before {
          content: '';
          position: fixed;
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(124,108,252,0.12) 0%, transparent 70%);
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
        }

        .shield {
          font-size: 64px;
          margin-bottom: 24px;
          animation: pulse 2.5s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 0px rgba(124,108,252,0)); }
          50% { transform: scale(1.06); filter: drop-shadow(0 0 16px rgba(124,108,252,0.5)); }
        }

        h1 {
          font-family: 'Syne', sans-serif;
          font-size: clamp(28px, 5vw, 48px);
          font-weight: 800;
          letter-spacing: -1px;
          margin-bottom: 8px;
        }

        .domain-tag {
          display: inline-block;
          background: rgba(252, 108, 108, 0.12);
          border: 1px solid rgba(252, 108, 108, 0.3);
          color: #fc6c6c;
          font-size: 14px;
          font-weight: 500;
          padding: 4px 14px;
          border-radius: 999px;
          margin-bottom: 36px;
        }

        .quote-card {
          max-width: 480px;
          background: #1a1a22;
          border: 1px solid #2a2a38;
          border-radius: 16px;
          padding: 28px 32px;
          margin-bottom: 36px;
          position: relative;
        }

        .quote-mark {
          font-family: 'Syne', sans-serif;
          font-size: 72px;
          color: #7c6cfc;
          opacity: 0.25;
          line-height: 0.6;
          position: absolute;
          top: 20px; left: 20px;
        }

        .quote-text {
          font-size: 16px;
          line-height: 1.65;
          color: #c0c0e0;
          font-style: italic;
          position: relative;
          z-index: 1;
        }

        /* Timer */
        .timer-section {
          margin-bottom: 32px;
        }

        .timer-label {
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #7070a0;
          margin-bottom: 8px;
        }

        .timer {
          font-family: 'Syne', sans-serif;
          font-size: 42px;
          font-weight: 800;
          color: #7c6cfc;
          letter-spacing: -1px;
          text-shadow: 0 0 20px rgba(124,108,252,0.4);
        }

        .btn {
          display: inline-block;
          padding: 12px 28px;
          border-radius: 10px;
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          border: none;
          text-decoration: none;
          transition: opacity 0.2s, transform 0.15s;
        }

        .btn:hover { opacity: 0.85; transform: translateY(-1px); }
        .btn:active { transform: translateY(0); }

        .btn-back {
          background: #7c6cfc;
          color: #fff;
          box-shadow: 0 0 20px rgba(124,108,252,0.3);
        }

        .btn-back { margin-right: 10px; }

        .btn-snooze {
          background: transparent;
          color: #7070a0;
          border: 1px solid #2a2a38;
        }

        .btn-snooze:hover { color: #f0f0f5; border-color: #7070a0; }
      </style>
    </head>
    <body>
      <div class="shield">🛡️</div>
      <h1>Stay Focused.</h1>
      <div class="domain-tag">🚫 ${domain}</div>

      <div class="quote-card">
        <div class="quote-mark">"</div>
        <p class="quote-text">${quote}</p>
      </div>

      <div class="timer-section">
        <div class="timer-label">You've been focused for</div>
        <div class="timer" id="focusTimer">00:00</div>
      </div>

      <div>
        <button class="btn btn-back" id="backBtn">← Go Back</button>
        <button class="btn btn-snooze" id="snoozeBtn">Snooze 5 min</button>
      </div>
    </body>
    </html>
  `;

  // ── Run timer & snooze logic directly (innerHTML doesn't execute <script> tags) ──

  // Focus timer
  const startKey = 'fg_session_start';
  if (!sessionStorage.getItem(startKey)) {
    sessionStorage.setItem(startKey, Date.now().toString());
  }
  const sessionStart = parseInt(sessionStorage.getItem(startKey));

  function updateTimer() {
    const el = document.getElementById('focusTimer');
    if (!el) return;
    const elapsed = Math.floor((Date.now() - sessionStart) / 1000);
    const m = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const s = String(elapsed % 60).padStart(2, '0');
    el.textContent = m + ':' + s;
  }
  updateTimer();
  setInterval(updateTimer, 1000);

  // Go Back button — try going back, fall back to new tab / home page
  const backBtn = document.getElementById('backBtn');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      const currentUrl = location.href;
      history.back();
      // If still on the same page after 300ms, there was no history to go back to
      setTimeout(() => {
        if (location.href === currentUrl) {
          // Ask background script to navigate this tab to a new tab page
          chrome.runtime.sendMessage({ type: 'GO_HOME' });
        }
      }, 300);
    });
  }

  // Snooze button — set a sessionStorage flag and reload
  const snoozeBtn = document.getElementById('snoozeBtn');
  if (snoozeBtn) {
    snoozeBtn.addEventListener('click', () => {
      const snoozeUntil = Date.now() + 5 * 60 * 1000;
      sessionStorage.setItem('fg_snooze_' + domain, snoozeUntil.toString());
      location.reload();
    });
  }
}

// ── Main logic ────────────────────────────────────────────
chrome.storage.local.get(['focusActive', 'blocklist', 'hitsToday'], (data) => {
  if (!data.focusActive) return;

  const domain = getDomain();
  const blocklist = data.blocklist || [];

  // Check snooze
  const snoozeUntil = sessionStorage.getItem('fg_snooze_' + domain);
  if (snoozeUntil && Date.now() < parseInt(snoozeUntil)) return;

  if (isBlocked(blocklist, domain)) {
    // Track hit
    const hits = (data.hitsToday || 0) + 1;
    chrome.storage.local.set({ hitsToday: hits });
    // Inject block page
    injectBlockPage();
  }
});

// Listen for state updates from popup
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'STATE_UPDATED') {
    const { focusActive, blocklist } = msg.state;
    if (!focusActive) return;
    const domain = getDomain();
    if (isBlocked(blocklist, domain)) {
      injectBlockPage();
    }
  }
});
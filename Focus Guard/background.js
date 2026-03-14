// background.js — service worker
 
// Reset daily hit counter at midnight
function scheduleMidnightReset() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const msUntilMidnight = midnight - now;
 
  setTimeout(() => {
    chrome.storage.local.set({ hitsToday: 0 });
    scheduleMidnightReset(); // reschedule for next day
  }, msUntilMidnight);
}
 
scheduleMidnightReset();
 
// Listen for messages from content scripts / popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_STATE') {
    chrome.storage.local.get(['focusActive', 'blocklist', 'hitsToday'], sendResponse);
    return true; // async
  }

  // Navigate tab to home / new tab page (content scripts can't access chrome:// URLs)
  if (msg.type === 'GO_HOME' && sender.tab) {
    chrome.tabs.update(sender.tab.id, { url: 'chrome://newtab' });
  }
});
 
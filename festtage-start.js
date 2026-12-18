import {showGreeting} from './festtage.js';

async function start() {
  // Leave the actual selection and cutoff to the server. Allow time for cleanup.
  if (Date.now() > Date.parse('2027-02-01T00:00:00+01:00') ||
      typeof HTMLDialogElement === 'undefined' || location.hash) return;
  if (document.visibilityState !== 'visible') {
    document.addEventListener('visibilitychange', start, {once: true});
    return;
  }

  const busy = () => document.querySelector('dialog[open], body.menu-open') || location.hash;
  if (busy()) return;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch('./api/festtage', {
      method: 'POST', credentials: 'omit', cache: 'no-store',
      headers: {'X-Schnittkaue': 'festtage'}, signal: controller.signal
    });
    if (response.status !== 200 || !response.headers.get('Content-Type')?.includes('application/json')) return;
    const {phase} = await response.json();
    if (['christmas', 'eve', 'january'].includes(phase) && !busy() && !document.hidden) {
      showGreeting(phase);
    }
  } catch {
    // Offline, timeout or static preview without a Pages Function.
  } finally {
    clearTimeout(timer);
  }
}

start();

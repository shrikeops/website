// Tells our own visit recorder that a page was opened, and how it was read.
import { measure } from './engagement.js';

const HOST = 'shrikeops.ca';
let stop;

function view(arrival) {
  stop?.();
  const id = crypto.randomUUID();
  const send = (type, data) => navigator.sendBeacon(`https://stat.${HOST}/`, JSON.stringify({
    v: 1,
    type,
    id,
    ts: Date.now(),
    host: location.hostname,
    path: location.pathname,
    query: location.search,
    ref: document.referrer,
    title: document.title,
    data,
  }));
  send('pageview', {
    arrival,
    screen: `${screen.width}x${screen.height}`,
    viewport: `${innerWidth}x${innerHeight}`,
    dpr: devicePixelRatio,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    lang: navigator.language,
    langs: navigator.languages,
    webdriver: navigator.webdriver,
    visibility: document.visibilityState,
  });
  stop = measure(document.querySelector('main'), (data) => send('engagement', data));
}

if (location.hostname === HOST && navigator.sendBeacon) {
  // A page the browser prepared ahead of time counts once the reader opens it, and one it brings
  // back from memory is a new view.
  if (document.prerendering) {
    document.addEventListener('prerenderingchange', () => view('prerender'), { once: true });
  } else {
    view(performance.getEntriesByType('navigation')[0]?.type ?? null);
  }
  addEventListener('pageshow', (event) => { if (event.persisted) view('bfcache'); });
}

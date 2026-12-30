/* başlat */
size();dilSec(OPT.dil);if('serviceWorker'in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>setTimeout(()=>r.active&&r.active.postMessage('muzik'),6000)).catch(()=>{});requestAnimationFrame(loop);if(AUTO){window.TEST=async()=>{S=yeniS();await oyna();return'tamam'}}else acilis();

/* başlat */
size();ayarYaz();if('serviceWorker'in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});requestAnimationFrame(loop);if(AUTO){window.TEST=async()=>{S=yeniS();await oyna();return'tamam'}}else acilis();

// Android app only (Capacitor, 6 Dec 2026): the system back gesture/button closes the open panel (journal, gallery, battle log,
// options); with nothing open it sends the game to the background instead of quitting, so a fight is never lost to a stray swipe.
// In a browser window.Capacitor is absent and this does nothing.
(()=>{const C=window.Capacitor,A=C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.App;if(!A)return;
  const shown=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
  A.addListener('backButton',()=>{const c=[...document.querySelectorAll('.jclose,#logClose,#volClose,button[aria-label=Close]')].filter(shown);
    if(c.length)c[c.length-1].click();else A.minimizeApp()})})();

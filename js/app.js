/* Boot */
(function () {
  'use strict';
  function start() {
    try { SQ.boot(); } catch (e) {
      console.error(e);
      const l = document.getElementById('loading'); if (l) l.textContent = 'Could not start the publication: ' + e.message;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

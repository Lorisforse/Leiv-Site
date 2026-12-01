/* Runs before the first paint. In a file, not in the page, because the Content-Security-Policy accepts only this
   site's scripts. 1-2: the kit's hero entrance and moments guard. 3: the loader, on the first visit of a session only,
   never with reduced motion (sito.js takes it away). */
(function () {
  var r = document.documentElement;
  r.classList.add('m-enter');
  setTimeout(function () { r.classList.add('m-enter-done'); }, 700);
  r.classList.add('mo-js');
  setTimeout(function () { r.classList.add('mo-safe'); }, 2500);
  try {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !sessionStorage.getItem('leiv-visto')) {
      sessionStorage.setItem('leiv-visto', '1');
      r.classList.add('has-loader');
      setTimeout(function () { r.classList.add('loader-out'); }, 1400); // never longer, whatever happens
    }
  } catch (e) { /* storage blocked: no loader */ }
})();

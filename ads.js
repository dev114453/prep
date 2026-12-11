/* Google AdSense Auto ads. Not loaded for visitors who bought a full version on this device,
   or who opened a page with ?noads=1. */
(function () {
  try {
    if (/[?&]noads=1/.test(location.search)) return;
    var ls = window.localStorage;
    for (var i = 0; i < ls.length; i++) {
      var k = ls.key(i);
      if (k && k.indexOf('unlock-') === 0 && ls.getItem(k) === '1') return;
    }
  } catch (e) {}
  var s = document.createElement('script');
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3765992392752275';
  document.head.appendChild(s);
})();

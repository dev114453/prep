/* Start21 Prep — Mega-Menu Navigation + Light/Dark Theme Switcher */
(function () {
  // Apply saved theme immediately
  try {
    var saved = localStorage.getItem('s21-theme');
    if (saved === 'dark' || saved === 'light') document.documentElement.setAttribute('data-theme', saved);
  } catch (e) {}

  var hdr = document.querySelector('header.top');
  var nav = hdr && hdr.querySelector('nav');
  var inner = hdr && hdr.querySelector('.in');
  if (!hdr || !nav || !inner) return;

  var CATS = [
    {
      title: 'Radio & Maritime',
      items: [
        ['Canadian Amateur Radio', '/canada-ham/'],
        ['US Ham Technician', '/practice/ham-technician-practice-test.html'],
        ['US Ham General', '/practice/ham-general-practice-test.html'],
        ['US Ham Extra', '/practice/ham-extra-practice-test.html'],
        ['FCC GROL', '/practice/fcc-grol-practice-test.html'],
        ['GMDSS Radio', '/gmdss/'],
        ['USCG Captain (OUPV)', '/captain/']
      ]
    },
    {
      title: 'Driving, Aviation & Trades',
      items: [
        ['CDL Practice Tests', '/cdl/'],
        ['FAA Part 107 Drone', '/part107/'],
        ['FAA Private Pilot', '/faa-private-pilot-test/'],
        ['EPA 608 Refrigerant', '/epa608/'],
        ['PTCB Pharmacy Tech', '/ptce/'],
        ['Pesticide Applicator', '/pesticide/'],
        ['ATI TEAS Nursing', '/teas-practice-test/']
      ]
    },
    {
      title: 'Citizenship, Finance & Tech',
      items: [
        ['Einbürgerungstest (DE)', '/einbuergerungstest/'],
        ['Life in the UK', '/life-in-the-uk/'],
        ['US Citizenship', '/us-citizenship-test/'],
        ['Australian Citizenship', '/australian-citizenship-test/'],
        ['FINRA SIE Exam', '/sie-practice-test/'],
        ['Android System Design', '/android-system-design/'],
        ['All Study Guides', '/guides/']
      ]
    }
  ];

  var path = location.pathname;
  var isActive = function (href) {
    return path === href || (href.length > 1 && path.indexOf(href) === 0);
  };

  function isDarkNow() {
    var attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark') return true;
    if (attr === 'light') return false;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  nav.innerHTML =
    '<button type="button" class="nav-trigger" id="s21-exams-btn" aria-expanded="false" aria-controls="s21-exams-pop">' +
      '<span>Exams</span>' +
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>' +
    '</button>' +
    '<a class="nav-direct" href="/canada-ham/"' + (isActive('/canada-ham/') ? ' aria-current="page"' : '') + '>Ham Radio</a>' +
    '<a class="nav-direct" href="/cdl/"' + (isActive('/cdl/') ? ' aria-current="page"' : '') + '>CDL</a>' +
    '<a class="nav-direct" href="/einbuergerungstest/"' + (isActive('/einbuergerungstest/') ? ' aria-current="page"' : '') + '>Citizenship</a>' +
    '<a class="nav-direct" href="/guides/"' + (isActive('/guides/') ? ' aria-current="page"' : '') + '>Guides</a>' +
    '<button type="button" class="theme-btn" id="s21-theme-btn" title="Toggle dark mode" aria-label="Toggle dark mode"></button>';

  var pop = document.createElement('div');
  pop.className = 'nav-pop';
  pop.id = 's21-exams-pop';
  pop.innerHTML =
    '<input type="search" class="nav-pop-search" id="s21-nav-q" placeholder="Search 21 exams & study guides…" autocomplete="off">' +
    '<div class="nav-pop-grid">' +
      CATS.map(function (c) {
        return '<div class="nav-pop-cat"><h4>' + c.title + '</h4>' +
          c.items.map(function (it) {
            return '<a href="' + it[1] + '"' + (isActive(it[1]) ? ' aria-current="page"' : '') + '>' + it[0] + '</a>';
          }).join('') +
        '</div>';
      }).join('') +
    '</div>';
  inner.appendChild(pop);
  hdr.classList.add('is-enhanced');

  var btn = document.getElementById('s21-exams-btn');
  var themeBtn = document.getElementById('s21-theme-btn');
  var search = document.getElementById('s21-nav-q');
  var links = Array.prototype.slice.call(pop.querySelectorAll('a'));

  function syncThemeIcon() {
    var dark = isDarkNow();
    themeBtn.innerHTML = dark
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  }
  syncThemeIcon();

  themeBtn.addEventListener('click', function () {
    var next = isDarkNow() ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('s21-theme', next); } catch (e) {}
    syncThemeIcon();
  });

  function setOpen(open) {
    pop.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && search) setTimeout(function () { search.focus(); }, 20);
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    setOpen(!pop.classList.contains('open'));
  });

  document.addEventListener('click', function (e) {
    if (pop.classList.contains('open') && !pop.contains(e.target) && !btn.contains(e.target)) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && pop.classList.contains('open')) setOpen(false);
  });

  if (search) {
    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      links.forEach(function (a) {
        a.classList.toggle('is-hidden', !!q && a.textContent.toLowerCase().indexOf(q) === -1);
      });
    });
  }
})();

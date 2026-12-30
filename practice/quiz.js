/* Practice test engine v2 (CDL, citizenship, captain, GMDSS, Canada). Runs fully in the browser. */
(function () {
  function quizResultApp(id) {
    const IOS_RADIO = 'https://apps.apple.com/us/app/ham-radio-captain-exam-prep/id6836484774';
    const apps = {
      grol: ['GROL', 'grol', 'hub_fcc-grol-exam', IOS_RADIO],
      part107: ['FAA Part 107', 'dronepilot', 'part107', null],
      epa608: ['EPA 608', 'trades', 'epa608', null],
      canada: ['Canadian ham radio', 'canham', 'canada', 'https://apps.apple.com/ca/app/ham-radio-captain-exam-prep/id6836484774'],
      tech: ['US ham Technician', 'hamtech', 'hub_ham-technician-exam', IOS_RADIO],
      general: ['US ham General', 'hamgeneral', 'hub_ham-general-exam', IOS_RADIO],
      extra: ['US ham Extra', 'hamextra', 'hub_ham-extra-exam', IOS_RADIO],
      gmdss: ['GMDSS', 'gmdss', 'gmdss', IOS_RADIO],
      cdl: ['CDL', 'cdl', 'cdl', null],
      captain: ['captain', 'radiomarine', 'captain', IOS_RADIO]
    };
    if (!Object.prototype.hasOwnProperty.call(apps, id)) return null;
    const [exam, app, campaign, iosUrl] = apps[id];
    return { exam, packageId: 'com.developer1021.' + app, campaign, iosUrl };
  }

  const cfg = window.QUIZ; const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app'); if (!app || !cfg) return;
  const LALL = {
    en: { trust: 'Secure checkout by Gumroad (card or Google Pay). 14-day refund, no questions asked.', help: 'Problem paying or unlocking? Write to us', helpSub: 'Help with ', helpBody: 'Tell us what happened (for example the step where it stopped). If you paid, add the email you used.', resFail: 'Practise until you pass', resPass: 'Make it three passes in a row', inc1: 'Unlimited practice tests, not just one a day', inc2: 'Every topic, so you can drill your weak spots', inc3: 'The explanation for every question you miss', inc4: p => `One-time ${p}. No subscription, no account.`, moreExp: n => `${n} more explanations are in the full version.`,
      qof: (a, b) => `Question ${a} of ${b}`, score: (r, w) => `${r} correct · ${w} wrong`, why: 'Why:', back: 'Back', next: 'Next', finish: 'Finish',
      passmark: (p, n) => `Pass mark: ${p} of ${n} (${Math.round(p / n * 100)}%).`, pass: 'Pass', fail: 'Not yet', of: 'of',
      passed: 'You would have passed this practice test. Aim for 90% or more three times in a row before the real one.',
      failed: p => `You need ${p} correct to pass. Review the questions below and try again.`, topicDone: 'Topic practice finished.',
      best: b => ` Your best on this device: ${b}%.`, again: 'New practice test', review: 'Review', correct: 'Correct:', yours: 'Your answer:', none: 'Not answered',
      start: 'Start practice test', topic: 'Or practise one topic', desc: (n, p) => `${n} questions, ${p} correct to pass.`, tr: 'Show English', trOff: 'Hide English',
      err: 'Could not load the questions. Please reload the page.', fig: 'Picture for this question', menu: 'All tests',
      wallT: t => `You have used today's free test: ${t}`, wallTopic: 'This topic is part of the full version', wallAll: 'Unlock the full version',
      wallP: p => `Unlimited practice tests and every topic for a one-time ${p}. No subscription.`, buy: p => `Unlock for ${p}`, have: 'Already paid? Unlock here',
      keyPh: 'Email you paid with (or licence key)', verify: 'Unlock', bad: 'We could not find a purchase for that. Check the spelling, or paste the licence key from your receipt email.',
      waiting: 'Waiting for your payment. This page unlocks by itself when it is done.', paid: 'Payment received. The full version is unlocked on this device. Thank you!', neterr: 'Could not check the key. Check your connection and try again.',
      temporary: 'Unlocked on this page. After reloading, restore access with your purchase email.', done: 'Unlocked. Thank you!', tomorrow: 'Your free test comes back tomorrow.', freeNote: 'Free: one full test per day and the first topic of each test.', fullT: 'Get the full version' },
    de: { trust: 'Sichere Zahlung über Gumroad (Karte oder Google Pay). 14 Tage Geld zurück, ohne Angabe von Gründen.', help: 'Probleme beim Bezahlen oder Freischalten? Schreiben Sie uns', helpSub: 'Hilfe zu ', helpBody: 'Was ist passiert (zum Beispiel bei welchem Schritt es hängen blieb)? Wenn Sie bezahlt haben, nennen Sie bitte die E-Mail-Adresse, mit der Sie bezahlt haben.', resFail: 'Üben, bis Sie bestehen', resPass: 'Bleiben Sie sicher über der Bestehensgrenze', inc1: 'Unbegrenzt viele Tests, nicht nur einer pro Tag', inc2: 'Alle Themen, damit Sie gezielt Schwächen üben', inc3: 'Die Erklärung zu jeder falsch beantworteten Frage', inc4: p => `Einmalig ${p}. Kein Abo, kein Konto.`, moreExp: n => `${n} weitere Erklärungen gibt es in der Vollversion.`,
      qof: (a, b) => `Frage ${a} von ${b}`, score: (r, w) => `${r} richtig · ${w} falsch`, why: 'Erklärung:', back: 'Zurück', next: 'Weiter', finish: 'Auswerten',
      passmark: (p, n) => `Bestanden ab ${p} von ${n} richtigen Antworten.`, pass: 'Bestanden', fail: 'Noch nicht bestanden', of: 'von',
      passed: 'Mit diesem Ergebnis hätten Sie den Test bestanden. Üben Sie weiter, bis Sie sicher über 90 % liegen.',
      failed: p => `Sie brauchen ${p} richtige Antworten. Sehen Sie sich die Fragen unten an und versuchen Sie es noch einmal.`, topicDone: 'Thema abgeschlossen.',
      best: b => ` Ihr bestes Ergebnis auf diesem Gerät: ${b} %.`, again: 'Neuer Test', review: 'Falsch beantwortet', correct: 'Richtig:', yours: 'Ihre Antwort:', none: 'Nicht beantwortet',
      start: 'Test starten', topic: 'Oder ein Thema üben', desc: (n, p) => `${n} Fragen, bestanden ab ${p} richtigen Antworten.`, tr: 'Englisch anzeigen', trOff: 'Englisch ausblenden',
      err: 'Die Fragen konnten nicht geladen werden. Bitte laden Sie die Seite neu.', fig: 'Bild zur Frage', menu: 'Alle Tests',
      wallT: t => `Der kostenlose Test für heute ist verbraucht: ${t}`, wallTopic: 'Dieses Thema gehört zur Vollversion', wallAll: 'Vollversion freischalten',
      wallP: p => `Unbegrenzt viele Tests und alle Themen für einmalig ${p}. Kein Abo.`, buy: p => `Für ${p} freischalten`, have: 'Schon bezahlt? Hier freischalten',
      keyPh: 'E-Mail-Adresse vom Kauf (oder Lizenzschlüssel)', verify: 'Freischalten', bad: 'Dazu wurde kein Kauf gefunden. Prüfen Sie die Schreibweise oder fügen Sie den Lizenzschlüssel aus der Kaufbestätigung ein.',
      waiting: 'Wir warten auf Ihre Zahlung. Diese Seite wird danach automatisch freigeschaltet.', paid: 'Zahlung erhalten. Die Vollversion ist auf diesem Gerät freigeschaltet. Vielen Dank!', neterr: 'Der Schlüssel konnte nicht geprüft werden. Bitte prüfen Sie Ihre Verbindung.',
      temporary: 'Auf dieser Seite freigeschaltet. Nach dem Neuladen mit der beim Kauf verwendeten E-Mail-Adresse wiederherstellen.', done: 'Freigeschaltet. Vielen Dank!', tomorrow: 'Morgen ist wieder ein Test kostenlos.', freeNote: 'Kostenlos: ein kompletter Test pro Tag und das erste Thema.', fullT: 'Vollversion freischalten' },
    tr: { trust: 'Gumroad ile güvenli ödeme (kart veya Google Pay). 14 gün içinde koşulsuz iade.', help: 'Ödeme veya kilit açma sorunu mu var? Bize yazın', helpSub: 'Yardım: ', helpBody: 'Ne olduğunu yazın (örneğin hangi adımda takıldı). Ödeme yaptıysanız kullandığınız e-posta adresini ekleyin.', resFail: 'Geçene kadar çalışın', resPass: 'Başarınızı koruyun', inc1: 'Sınırsız deneme sınavı, günde bir değil', inc2: 'Tüm konular: zayıf yerlerinizi çalışın', inc3: 'Yanlış yaptığınız her sorunun açıklaması', inc4: p => `Tek seferlik ${p}. Abonelik yok, hesap yok.`, moreExp: n => `${n} açıklama daha tam sürümde.`,
      qof: (a, b) => `Soru ${a} / ${b}`, score: (r, w) => `${r} doğru · ${w} yanlış`, why: 'Açıklama:', back: 'Geri', next: 'İleri', finish: 'Bitir',
      passmark: (p, n) => `Geçmek için ${n} sorudan ${p} doğru gerekir.`, pass: 'Geçtiniz', fail: 'Henüz olmadı', of: '/',
      passed: 'Bu sonuçla testi geçerdiniz. %90 ve üzerini rahatça alana kadar çalışmaya devam edin.',
      failed: p => `Geçmek için ${p} doğru cevap gerekir. Aşağıdaki sorulara bakın ve tekrar deneyin.`, topicDone: 'Konu tamamlandı.',
      best: b => ` Bu cihazdaki en iyi sonucunuz: %${b}.`, again: 'Yeni test', review: 'Yanlış cevaplar', correct: 'Doğru:', yours: 'Sizin cevabınız:', none: 'Cevaplanmadı',
      start: 'Testi başlat', topic: 'Ya da tek bir konu çalışın', desc: (n, p) => `${n} soru, geçmek için ${p} doğru.`, tr: 'Türkçeyi göster', trOff: 'Türkçeyi gizle',
      err: 'Sorular yüklenemedi. Lütfen sayfayı yenileyin.', fig: 'Soruya ait resim', menu: 'Tüm testler',
      wallT: t => `Bugünkü ücretsiz test kullanıldı: ${t}`, wallTopic: 'Bu konu tam sürüme dahildir', wallAll: 'Tam sürümün kilidini aç',
      wallP: p => `Sınırsız test ve tüm konular, tek seferlik ${p}. Abonelik yok.`, buy: p => `${p} karşılığında aç`, have: 'Ödeme yaptınız mı? Buradan açın',
      keyPh: 'Ödemede kullandığınız e-posta (veya lisans anahtarı)', verify: 'Kilidi aç', bad: 'Bu bilgiyle bir satın alma bulunamadı. Yazımı kontrol edin veya makbuz e-postasındaki lisans anahtarını yapıştırın.',
      waiting: 'Ödemeniz bekleniyor. Tamamlandığında bu sayfa kendiliğinden açılır.', paid: 'Ödeme alındı. Tam sürüm bu cihazda açıldı. Teşekkürler!', neterr: 'Kontrol edilemedi. Bağlantınızı kontrol edip tekrar deneyin.',
      temporary: 'Bu sayfada kilit açıldı. Yeniledikten sonra satın alma sırasında kullandığınız e-posta adresiyle erişimi geri yükleyin.', done: 'Kilit açıldı. Teşekkürler!', tomorrow: 'Ücretsiz testiniz yarın yenilenir.', freeNote: 'Ücretsiz: günde bir tam test ve her testin ilk konusu.', fullT: 'Tam sürümü alın' },
    ar: { trust: 'دفع آمن عبر Gumroad (بطاقة أو Google Pay). استرداد خلال 14 يومًا دون سؤال.', help: 'مشكلة في الدفع أو فتح النسخة؟ راسلنا', helpSub: 'مساعدة: ', helpBody: 'أخبرنا بما حدث (مثل الخطوة التي توقف عندها). إذا دفعت، فاذكر البريد الإلكتروني الذي استخدمته.', resFail: 'تدرّب حتى تنجح', resPass: 'حافظ على مستوى نجاحك', inc1: 'اختبارات تدريبية غير محدودة، وليس اختبارًا واحدًا يوميًا', inc2: 'كل المواضيع لتتدرّب على نقاط ضعفك', inc3: 'شرح لكل سؤال تخطئ فيه', inc4: p => `مرة واحدة ${p}. بلا اشتراك وبلا حساب.`, moreExp: n => `${n} شروح إضافية في النسخة الكاملة.`,
      qof: (a, b) => `السؤال ${a} من ${b}`, score: (r, w) => `${r} صحيحة · ${w} خاطئة`, why: 'الشرح:', back: 'السابق', next: 'التالي', finish: 'إنهاء',
      passmark: (p, n) => `للنجاح تحتاج إلى ${p} إجابة صحيحة من ${n}.`, pass: 'ناجح', fail: 'لم تنجح بعد', of: 'من',
      passed: 'بهذه النتيجة كنت ستنجح في الاختبار. واصل التدرّب حتى تتجاوز 90٪ بثبات.',
      failed: p => `تحتاج إلى ${p} إجابة صحيحة للنجاح. راجع الأسئلة أدناه وحاول مرة أخرى.`, topicDone: 'انتهى تدريب الموضوع.',
      best: b => ` أفضل نتيجة لك على هذا الجهاز: ${b}٪.`, again: 'اختبار جديد', review: 'الإجابات الخاطئة', correct: 'الصحيح:', yours: 'إجابتك:', none: 'لم تتم الإجابة',
      start: 'ابدأ الاختبار', topic: 'أو تدرّب على موضوع واحد', desc: (n, p) => `${n} سؤالًا، وللنجاح ${p} إجابة صحيحة.`, tr: 'إظهار العربية', trOff: 'إخفاء العربية',
      err: 'تعذّر تحميل الأسئلة. يرجى إعادة تحميل الصفحة.', fig: 'صورة السؤال', menu: 'كل الاختبارات',
      wallT: t => `لقد استخدمت الاختبار المجاني لليوم: ${t}`, wallTopic: 'هذا الموضوع ضمن النسخة الكاملة', wallAll: 'افتح النسخة الكاملة',
      wallP: p => `اختبارات غير محدودة وجميع المواضيع مقابل ${p} تُدفع مرة واحدة. بدون اشتراك.`, buy: p => `افتح مقابل ${p}`, have: 'دفعت بالفعل؟ افتح من هنا',
      keyPh: 'البريد الإلكتروني الذي دفعت به (أو مفتاح الترخيص)', verify: 'فتح', bad: 'لم نعثر على عملية شراء بهذه البيانات. تحقق من الكتابة أو الصق مفتاح الترخيص من رسالة الإيصال.',
      waiting: 'بانتظار إتمام الدفع. ستُفتح هذه الصفحة تلقائيًا عند اكتماله.', paid: 'تم استلام الدفع. النسخة الكاملة مفتوحة على هذا الجهاز. شكرًا لك!', neterr: 'تعذّر التحقق. تأكد من اتصالك وحاول مرة أخرى.',
      temporary: 'تم فتح هذه الصفحة. بعد إعادة التحميل، استعد الوصول باستخدام البريد الإلكتروني الذي اشتريت به.', done: 'تم الفتح. شكرًا لك!', tomorrow: 'اختبارك المجاني يتجدد غدًا.', freeNote: 'مجانًا: اختبار كامل واحد يوميًا والموضوع الأول من كل اختبار.', fullT: 'احصل على النسخة الكاملة' }
  };
  const L = Object.assign({}, LALL.en, LALL[cfg.lang || 'en']);
  let pool = null, qs = [], i = 0, answers = [], mode = 'exam', part = null, showTr = !!cfg.tr;
  // Storage can be blocked or full. Keep only checkout state in this page
  // when writes fail, never an extra copy of the licence or quiz history.
  const temporary = new Map();
  const store = {
    get(k) {
      if (temporary.has(k)) return temporary.get(k);
      try { return localStorage.getItem(k); } catch (e) { return null; }
    },
    set(k, v) {
      try { localStorage.setItem(k, v); temporary.delete(k); }
      catch (e) {
        if (pay && (k === 'buy-token' || k === 'pending-' + pay.sku || k === 'unlock-' + pay.sku)) temporary.set(k, v);
      }
    }
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const AB = 'ABCD';
  const pay = cfg.pay || null;
  // Ad measurement, CDL pages only: the Google Ads tag loads only for visitors who arrived from one of our Google ads, so a paid unlock can be matched to the ad.
  const ADS = cfg.id === 'cdl' && pay && !navigator.globalPrivacyControl ? { id: 'AW-18519132098', buy: 'AW-18519132098/PuOQCO_o18AdEMKPzv5E' } : null;
  let adOn = false;
  if (ADS) { try { if (/[?&](gclid|gbraid|wbraid)=/.test(location.search)) localStorage.setItem('from-ad', '1'); adOn = localStorage.getItem('from-ad') === '1'; } catch (e) {} }
  if (adOn) { window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function () { window.dataLayer.push(arguments); }; window.gtag('js', new Date()); window.gtag('config', ADS.id); const g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS.id; document.head.appendChild(g); }
  const T = (n, d) => { try { window.s21 && window.s21(n, d || {}); } catch (e) {} };
  async function sold(key) {
    T('purchase', { sku: pay.sku });
    if (!adOn) return;
    try {
      // Keep a stable deduplication ID without forwarding a reusable license.
      const bytes = new TextEncoder().encode(pay.sku + '/' + (key || token()));
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const id = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
      window.gtag('event', 'conversion', {
        send_to: ADS.buy, value: parseFloat(String(pay.price).replace(/[^0-9.]/g, '')) || 0,
        currency: 'USD', transaction_id: id
      });
    } catch (e) { /* Optional conversion tracking must not affect the unlock. */ }
  }
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const unlocked = () => !!pay && store.get('unlock-' + pay.sku) === '1';
  const usedKey = p => 'used-' + cfg.id + '-' + p.id;
  const token = () => { let t = store.get('buy-token'); if (!t) { const a = new Uint8Array(16); crypto.getRandomValues(a); t = [...a].map(b => b.toString(16).padStart(2, '0')).join(''); store.set('buy-token', t); } return t; };
  const buyLink = () => `<a class="btn buygo" href="${pay.url}?wanted=true&t=${token()}" target="_blank" rel="noopener">${L.buy(pay.price)}</a>`;
  const SUPPORT = 'hello@start21.online';
  const helpLink = () => { const sub = L.helpSub + (document.title.split(':')[0] || cfg.id).slice(0, 60); const body = L.helpBody + '\n\n(' + location.pathname + (pay ? ' · ' + pay.sku : '') + ')';
    return `<p class="small help">${L.help}: <a href="mailto:${SUPPORT}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}" onclick="window.s21&&window.s21('help_click')">${SUPPORT}</a></p>`; };
  const trust = () => `<p class="small trust">${L.trust}</p>`;
  const grant = k => { store.set('unlock-' + pay.sku, '1'); if (k) store.set('key-' + pay.sku, k); store.set('pending-' + pay.sku, ''); };
  // Refresh the current screen without scoring a completed exam a second time.
  function showUnlock(message = L.paid) {
    clearInterval(poll); poll = null;
    if (app.querySelector('#again')) showResults();
    else if (!app.querySelector('.opts')) menu();
    const ok = document.createElement('div');
    ok.className = 'result pass'; ok.setAttribute('role', 'status');
    ok.textContent = temporary.has('unlock-' + pay.sku) ? L.temporary : message; app.prepend(ok);
  }
  window.addEventListener('storage', e => {
    if (pool && pay && e.key === 'unlock-' + pay.sku && unlocked()) showUnlock();
  });
  let poll = null;
  function watch(note) {            // after the buyer opens the checkout: ask the unlock service until the sale shows up
    if (!pay || !pay.api || unlocked() || poll) return;
    const until = +(store.get('pending-' + pay.sku) || 0); if (Date.now() > until) return;
    if (note) { const w = document.createElement('p'); w.className = 'small wait'; w.textContent = L.waiting; const c = app.querySelector('.buy, .wall'); c && !c.querySelector('.wait') && c.appendChild(w); }
    let checking = false;
    poll = setInterval(() => {
      if (Date.now() > until) { clearInterval(poll); poll = null; return; }
      if (document.hidden || checking) return;
      if (unlocked()) { clearInterval(poll); poll = null; return; }
      checking = true;
      fetch(pay.api + '/status?t=' + token() + '&sku=' + pay.sku).then(r => r.json()).then(d => {
        if (!d.unlocked || unlocked()) return;
        clearInterval(poll);
        poll = null;
        grant(d.key);
        sold(d.key);
        showUnlock();
      }).catch(() => {}).finally(() => { checking = false; });
    }, 4000);
  }
  app.addEventListener('click', e => { if (e.target.closest && e.target.closest('a.buygo')) { store.set('pending-' + pay.sku, String(Date.now() + 2 * 3600 * 1000)); setTimeout(() => watch(true), 300); } });

  function wall(p, kind) {
    T('wall_view', { exam: cfg.id, kind: kind });
    app.innerHTML = `<div class="card wall"><h3>${kind === 'topic' ? L.wallTopic : kind === 'all' ? L.wallAll : L.wallT(esc(p.title))}</h3>
      ${pay ? `<p>${L.wallP(pay.price)}</p><p>${buyLink()}</p><details><summary>${L.have}</summary><p><input id="key" placeholder="${L.keyPh}" autocomplete="email" autocapitalize="off" spellcheck="false"> <button id="vk">${L.verify}</button></p><p id="km" class="small"></p></details>${trust()}${helpLink()}` : ''}
      ${kind === 'day' ? `<p class="small">${L.tomorrow}</p>` : ''}</div><div class="cta">${cfg.cta}</div><div class="nav"><button class="sec" id="menu">${L.menu}</button></div>`;
    $('#menu', app).onclick = menu;
    if (pay) $('#vk', app).onclick = () => {
      const k = $('#key', app).value.trim(), m = $('#km', app); if (!k) return; m.textContent = '…';
      const done = key => { grant(key); m.textContent = L.done; setTimeout(() => showUnlock(L.done), 900); };
      if (k.includes('@') && pay.api) {
        fetch(pay.api + '/restore', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: k, sku: pay.sku }) })
          .then(r => { if (!r.ok) throw new Error('Restore unavailable'); return r.json(); })
          .then(d => { d.unlocked ? done(d.key) : (m.textContent = L.bad); }).catch(() => { m.textContent = L.neterr; });
        return;
      }
      fetch('https://api.gumroad.com/v2/licenses/verify', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'product_id=' + encodeURIComponent(pay.product_id) + '&license_key=' + encodeURIComponent(k) + '&increment_uses_count=false' })
        .then(r => r.json()).then(d => { (d.success && d.purchase && !d.purchase.refunded && !d.purchase.chargebacked) ? done(k) : (m.textContent = L.bad); })
        .catch(() => { m.textContent = L.neterr; });
    };
    watch(true);
    window.scrollTo({ top: app.offsetTop - 12 });
  }

  function draw(p) {
    let out = [];
    p.picks.forEach(pk => {
      const all = pool.questions.filter(q => pk.sec ? q.s === pk.sec : q.id.startsWith(pk.pre));
      if (pk.group) { const g = {}; all.forEach(q => (g[q.g] = g[q.g] || []).push(q)); Object.keys(g).forEach(k => out.push(g[k][Math.floor(Math.random() * g[k].length)])); }
      else out = out.concat(shuffle(all.slice()).slice(0, pk.n));
    });
    return p.keepOrder ? out : shuffle(out);
  }
  const [resume, retry, practiceScore] = ({
    en: ['Resume', 'Retry missed questions', 'Practice score'],
    de: ['Fortsetzen', 'Falsche Antworten wiederholen', 'Übungsergebnis'],
    tr: ['Devam et', 'Yanlış yaptığın soruları tekrar çöz', 'Alıştırma puanı'],
    ar: ['متابعة', 'أعد محاولة الأسئلة التي أخطأت فيها', 'نتيجة التدريب']
  })[['en', 'de', 'tr', 'ar'].includes(cfg.lang) ? cfg.lang : 'en'];
  const progressKey = p => 'progress-' + cfg.id + '-' + p.id;
  const identity = q => JSON.stringify([q.id, q.q, q.a, q.c, q.img]);
  let attemptDay;
  function progress(p) {
    try {
      const saved = JSON.parse(store.get(progressKey(p)));
      if (!saved || saved.day !== today() || !Array.isArray(saved.items) ||
          !Array.isArray(saved.answers) || saved.items.length !== p.n || saved.items.length !== saved.answers.length ||
          !Number.isInteger(saved.i) || saved.i < 0 || saved.i >= saved.items.length ||
          !saved.answers.some(a => a >= 0)) return null;
      const bank = new Map(pool.questions.map(q => [q.id, q]));
      const questions = saved.items.map(([id, signature]) => {
        const q = bank.get(id);
        return q && identity(q) === signature ? q : null;
      });
      if (!questions.every((q, k) => q && Number.isInteger(saved.answers[k]) &&
          saved.answers[k] >= -1 && saved.answers[k] < q.a.length)) return null;
      return { questions, answers: saved.answers, index: saved.i };
    } catch (_) { return null; }
  }
  function start(pid, topic) {
    const want = cfg.parts.find(p => p.id === pid);
    const saved = !topic && progress(want);
    if (saved) {
      part = want; mode = 'exam'; attemptDay = today();
      qs = saved.questions; answers = saved.answers; i = saved.index;
      T('quiz_resume', { exam: cfg.id, part: part.id });
      render(); window.scrollTo({ top: app.offsetTop - 12 }); return;
    }
    attemptDay = null;
    if (pay && !unlocked()) {
      if (!topic && store.get(usedKey(want)) === today()) return wall(want, 'day');
      if (topic && (want.topics || []).indexOf(topic) > 0) return wall(want, 'topic');
    }
    part = want; mode = topic ? 'topic' : 'exam'; T('quiz_start', { exam: cfg.id, part: want.id, mode: mode });
    qs = topic ? shuffle(pool.questions.filter(q => q.s === topic)) : draw(part);
    if (!qs.length) { app.innerHTML = `<p>${L.err}</p>${helpLink()}`; return; }
    i = 0; answers = new Array(qs.length).fill(-1); render(); window.scrollTo({ top: app.offsetTop - 12 });
  }
  function render() {
    const q = qs[i], a = answers[i];
    const done = answers.filter(x => x >= 0).length, right = answers.filter((x, k) => x === qs[k].c).length;
    if (mode === 'exam' && done && attemptDay === today()) {
      store.set(progressKey(part), JSON.stringify({
        day: attemptDay, items: qs.map(q => [q.id, identity(q)]), answers, i
      }));
    }
    const tr = showTr && q.qe;
    app.innerHTML = `<div class="bar"><span>${L.qof(i + 1, qs.length)}</span><span>${L.score(right, done - right)}</span></div>
      <div class="prog"><i style="width:${(done / qs.length) * 100}%"></i></div>
      <h3 class="q" dir="auto">${esc(q.q)}</h3>${tr ? `<p class="tr" dir="auto">${esc(q.qe)}</p>` : ''}
      ${q.img ? `<img class="fig" src="${cfg.imgBase}${esc(q.img)}" alt="${L.fig}" loading="lazy">${q.cr ? `<p class="small">${esc(q.cr)}</p>` : ''}` : ''}
      <ol class="opts">${q.a.map((t, k) => `<li dir="ltr"><button dir="auto" data-k="${k}" class="${a < 0 ? '' : k === q.c ? 'ok' : k === a ? 'bad' : 'dim'}" ${a >= 0 ? 'disabled' : ''}><b>${AB[k]}</b> ${esc(t)}${tr && q.ae ? `<span class="tr"> · ${esc(q.ae[k])}</span>` : ''}</button></li>`).join('')}</ol>
      ${a >= 0 && q.x ? `<p class="exp" dir="ltr"><b>${L.why}</b> ${esc(q.x)}${tr && q.xe ? `<span class="tr"><br>${esc(q.xe)}</span>` : ''}</p>` : ''}
      <div class="nav"><button class="sec" id="prev" ${i ? '' : 'disabled'}>${L.back}</button>
      ${q.qe ? `<button class="sec" id="trb">${showTr ? L.trOff : L.tr}</button>` : ''}
      ${i < qs.length - 1 ? `<button id="next" ${a < 0 ? 'class="sec"' : ''}>${L.next}</button>` : `<button id="finish">${L.finish}</button>`}</div>
      ${mode === 'exam' ? `<p class="small">${L.passmark(part.pass, part.n)}</p>` : ''}`;
    app.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
      answers[i] = +b.dataset.k;
      if (mode === 'exam' && !attemptDay) {
        attemptDay = today();
        if (!unlocked()) store.set(usedKey(part), attemptDay);
      }
      render();
    });
    $('#prev', app).onclick = () => { i--; render(); };
    $('#trb', app) && ($('#trb', app).onclick = () => { showTr = !showTr; render(); });
    $('#next', app) && ($('#next', app).onclick = () => { i++; render(); });
    $('#finish', app) && ($('#finish', app).onclick = () => showResults(true));
  }
  function showResults(completed = false) {
    const right = answers.filter((x, k) => x === qs[k].c).length, n = qs.length, pct = Math.round(right / n * 100);
    const need = mode === 'exam' && n === part.n ? part.pass : Math.ceil(n * part.pass / part.n), pass = right >= need;
    const key = 'best-' + cfg.id + '-' + part.id; const best = Math.max(+(store.get(key) || 0), mode === 'exam' ? pct : 0);
    if (completed) {
      if (mode === 'exam') {
        store.set(key, best);
        if (attemptDay === today()) store.set(progressKey(part), '');
      }
      if (mode === 'review') T('quiz_retry_complete', { exam: cfg.id, part: part.id, score: pct });
      else T('quiz_complete', { exam: cfg.id, part: part.id, mode: mode, score: pct, pass: pass });
    }
    const wrong = qs.map((q, k) => ({ q, a: answers[k] })).filter(x => x.a !== x.q.c);
    const locked = !!pay && !unlocked(), hidden = locked ? Math.max(0, wrong.filter(x => x.q.x).length - 3) : 0;
    const resultApp = completed && !locked && (cfg.lang || 'en') === 'en' ? quizResultApp(cfg.id) : null;
    let appCard = '';
    if (resultApp) {
      const { exam, packageId, campaign, iosUrl } = resultApp;
      const referrer = encodeURIComponent(`utm_source=web&utm_medium=practice&utm_campaign=${campaign}&utm_content=quiz_result`);
      const url = `https://play.google.com/store/apps/details?id=${packageId}&referrer=${referrer}`;
      const plat = iosUrl ? 'Android &amp; iPhone' : 'Android';
      const copy = pass
        ? `Passed. Keep it up offline: all ${exam} questions, timed mock exams and explanations in our free ${plat} app.`
        : `Not there yet. Practise the full ${exam} question bank with explanations in our free ${plat} app.`;
      const iosBtn = iosUrl ? ` <a class="btn btn-sec" id="result-app-ios" href="${esc(iosUrl)}" target="_blank" rel="noopener">iPhone · App Store</a>` : '';
      appCard = `<div class="cta"><h3 style="margin:0 0 6px">Practise offline on ${plat}</h3><p class="small" style="margin:0">${copy}</p><div class="cta-actions"><a class="btn" id="result-app" href="${esc(url)}" target="_blank" rel="noopener">Android · Google Play</a>${iosBtn}</div></div>`;
    }
    const missed = wrong.filter(x => x.a >= 0).map(x => x.q);
    let shown = 0; const expOk = x => !locked || (x.q.x && ++shown <= 3);
    app.innerHTML = `<div class="result ${pass ? 'pass' : 'fail'}"><h3>${mode === 'review' ? practiceScore : pass ? L.pass : L.fail}: ${right} ${L.of} ${n} (${pct}%)</h3>
      <p>${mode === 'exam' ? (pass ? L.passed : L.failed(need)) : mode === 'review' ? '' : L.topicDone}${best && mode === 'exam' ? L.best(best) : ''}</p></div>
      ${missed.length ? `<p><button id="retry">${retry} (${missed.length})</button></p>` : ''}
      ${locked && mode !== 'review' ? `<div class="card buy"><h3>${pass ? L.resPass : L.resFail}</h3><ul><li>${L.inc1}</li><li>${L.inc2}</li><li>${L.inc3}</li></ul><p>${L.inc4(pay.price)}</p><p style="margin:0">${buyLink()}</p>${trust()}</div>` : ''}
      ${appCard}
      ${!appCard || !cfg.cta.includes('play.google.com/store/apps/details?id=') ? `<div class="cta">${cfg.cta}</div>` : ''}
      <div class="nav"><button id="again">${L.again}</button>${cfg.parts.length > 1 ? `<button class="sec" id="menu">${L.menu}</button>` : ''}</div>
      ${wrong.length ? `<h3>${L.review} (${wrong.length})</h3>` + wrong.map(x => `<div class="rev"><p>${esc(x.q.q)}</p><p class="okt">${L.correct} ${AB[x.q.c]}. ${esc(x.q.a[x.q.c])}</p>${x.q.x && expOk(x) ? `<p class="exp">${esc(x.q.x)}</p>` : ''}${x.a >= 0 ? `<p class="badt">${L.yours} ${AB[x.a]}. ${esc(x.q.a[x.a])}</p>` : `<p class="badt">${L.none}</p>`}</div>`).join('') + (hidden ? `<div class="card buy"><p>${L.moreExp(hidden)}</p><p style="margin:0">${buyLink()}</p></div>` : '') : ''}`;
    if (resultApp) {
      const event = { exam: cfg.id, pass, src: 'quiz_result' };
      $('#result-app', app).onclick = () => T('app_cta_click', event);
      T('app_cta_view', event);
    }
    if (missed.length) $('#retry', app).onclick = () => {
      mode = 'review'; qs = shuffle(missed); answers = qs.map(() => -1); i = 0;
      T('quiz_retry_start', { exam: cfg.id, part: part.id, count: qs.length });
      render(); window.scrollTo({ top: app.offsetTop - 12 });
    };
    $('#again', app).onclick = () => start(part.id);
    $('#menu', app) && ($('#menu', app).onclick = menu);
    window.scrollTo({ top: app.offsetTop - 12 });
  }
  function menu() {
    const cards = '<div class="exam-grid">' + cfg.parts.map(p => {
      const saved = progress(p);
      const tops = (p.topics || []).map(id => pool.sections.find(s => s.id === id)).filter(Boolean);
      const pctPass = Math.round(p.pass / p.n * 100);
      return `<div class="card"><span class="exam-meta">${p.n} questions · ${pctPass}% to pass</span><h3>${esc(p.title)}</h3><p class="small">${L.desc(p.n, p.pass)}${p.note ? ' ' + esc(p.note) : ''}</p><div style="margin-top:auto;padding-top:10px"><button data-start="${p.id}">${saved ? resume + " (" + saved.answers.filter(a => a >= 0).length + "/" + saved.questions.length + ")" : L.start} →</button></div>
      ${tops.length ? `<details><summary>${L.topic} (${tops.length})</summary><ul class="topics">${tops.map((s, k) => `<li><a href="#" data-part="${p.id}" data-topic="${s.id}">${k > 0 && !unlocked() ? '🔒 ' : ''}${esc(s.title)}</a></li>`).join('')}</ul></details>` : ''}</div>`;
    }).join('') + '</div>';
    const buyBanner = pay && !unlocked() ? `<div class="card buy"><div class="buy-banner"><div class="buy-copy"><h3>${L.fullT}</h3><p>${L.wallP(pay.price)}</p></div><div class="buy-actions">${buyLink()}<a href="#" id="ul2" class="small" style="font-weight:600">${L.have}</a></div></div>${trust()}</div>` : '';
    app.innerHTML = cards + buyBanner + (unlocked() || !pay ? '' : `<p class="small">${L.freeNote}${pay ? ` <a href="#" id="ul">${L.wallAll}</a>` : ''}</p>${helpLink()}`);
    ['#ul', '#ul2'].forEach(id => { $(id, app) && ($(id, app).onclick = e => { e.preventDefault(); wall(cfg.parts[0], 'all'); }); });
    watch(true);
    app.querySelectorAll('[data-start]').forEach(b => b.onclick = () => start(b.dataset.start));
    app.querySelectorAll('[data-topic]').forEach(a => a.onclick = e => { e.preventDefault(); start(a.dataset.part, a.dataset.topic); });
  }
  fetch(cfg.data).then(r => r.json()).then(d => { pool = d; menu(); }).catch(e => { try { console.error('quiz load failed', e); } catch (_) {} app.innerHTML = `<p>${L.err}</p>${helpLink()}`; });
})();

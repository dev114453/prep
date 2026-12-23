const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const idle = () => new Promise(setImmediate);
const questions = [1, 2, 3, 4].map(n => ({id: 'a' + n, q: 'Question ' + n, a: ['right', 'wrong'], c: 0, x: 'Reason ' + n}));
async function open(file, shared = new Map()) {
  let html = '', click, poll, status, restore, submittedToken;
  const controls = new Map(), events = [];
  const get = selector => controls.get(selector);
  const app = {
    get innerHTML() { return html; },
    set innerHTML(value) {
      controls.clear(); html = value;
      for (const m of value.matchAll(/id="([^"]+)"/g)) controls.set('#' + m[1], {});
      for (const m of value.matchAll(/data-(start|k)="([^"]+)"/g)) controls.set(m[1] + m[2], {dataset: {[m[1]]: m[2]}});
    },
    querySelector(s) { return s === '.opts' ? html.includes('class="opts"') : get(s); },
    querySelectorAll(s) {
      const prefix = {'[data-start]': 'start', '.opts button': 'k'}[s];
      return prefix ? [...controls].filter(([key]) => key.startsWith(prefix)).map(([, control]) => control) : [];
    },
    addEventListener(_, fn) { click = fn; },
    prepend(node) { this.notice = node.textContent; },
  };
  const window = {QUIZ: {id: 'fixture', cta: '', data: '/bank',
    parts: [{id: 'a', title: 'Fixture', n: 4, pass: 3, picks: [{pre: 'a', n: 4}]}],
    pay: {api: 'https://fixture.test', sku: 'demo', url: 'https://fixture.test/buy', price: '$1'}},
    s21(name) { events.push(name); }, addEventListener() {}, scrollTo() {}};
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), {
    window, document: {querySelector(s) { return s === '#app' ? app : get(s); }, createElement: () => ({setAttribute() {}}), title: 'Fixture'},
    console, location: {pathname: '/fixture', search: ''}, crypto: globalThis.crypto,
    localStorage: {getItem: k => shared.get(k), setItem: (k,v) => shared.set(k, String(v))},
    setTimeout: fn => setImmediate(fn), setInterval(fn) { poll = fn; return 1; }, clearInterval() {},
    async fetch(url) {
      if (url === '/bank') return Response.json({questions});
      const u = new URL(url);
      if (u.pathname === '/status') { submittedToken = u.searchParams.get('t'); return status; }
      if (u.pathname === '/restore') return restore;
      throw new Error('No external traffic expected');
    },
  });
  await idle();
  return {app, get, events, start: () => get('starta').onclick(), buy: () => click({target: {closest: () => true}}),
    async pollWith(response) { status = response; assert.equal(typeof poll, 'function', 'Checkout must schedule a status check'); poll(); await idle(); return submittedToken; },
    async restoreWith(response) {
      restore = response; get('#key').value = 'test@example.test';
      get('#vk').onclick(); await idle();
    }};
}
(async () => {
  const file = require('node:path').join(__dirname, '../practice/quiz.js');
  const returning = await open(file);
  returning.get('#ul2').onclick({preventDefault() {}});
  await returning.restoreWith(Response.json({unlocked: false}, {status: 503}));
  assert.match(returning.get('#km').textContent, /try again/);
  let respond;
  const pending = returning.restoreWith(new Promise(resolve => { respond = resolve; }));
  returning.get('#menu').onclick();
  returning.start();
  returning.get('k1').onclick();
  respond(Response.json({unlocked: true, key: 'synthetic'}));
  await pending;
  await idle();
  assert.ok(returning.get('#next'), 'A delayed restore must preserve the answered question');
  assert.equal(returning.app.notice, 'Unlocked. Thank you!');
  assert.equal(returning.events.includes('purchase'), false);
  for (let i = 1; i < 4; i++) {
    returning.get('#next').onclick();
    returning.get('k1').onclick();
  }
  returning.get('#finish').onclick();
  assert.equal(returning.app.innerHTML.match(/class="exp"/g)?.length, 4);
  assert.doesNotMatch(returning.app.innerHTML, /buygo/);
  assert.equal(returning.events.filter(e => e === 'quiz_complete').length, 1);

  const denied = () => { throw new Error('Storage disabled'); };
  for (const storage of [{ get: denied, set: denied }, { get: () => null, set: denied }]) {
    const quiz = await open(file, storage);
    quiz.start();
    for (let i = 0; i < 4; i++) {
      quiz.get('k1').onclick();
      quiz.get(i === 3 ? '#finish' : '#next').onclick();
    }
    const explanations = () => (quiz.app.innerHTML.match(/class="exp"/g) || []).length;
    assert.equal(explanations(), 3);
    const checkout = new URL(quiz.app.innerHTML.match(/href="(https:\/\/fixture.test\/buy[^"]+)"/)[1]);
    quiz.buy(); await idle();
    assert.equal(await quiz.pollWith(Response.json({unlocked: false}, {status: 503})), checkout.searchParams.get('t'));
    assert.equal(explanations(), 3);
    await quiz.pollWith(Response.json({unlocked: true, key: 'synthetic'}));
    assert.equal(explanations(), 4);
    assert.match(quiz.app.notice, /After reloading/);
    assert.equal(quiz.events.filter(e => e === 'purchase').length, 1);

    const buyer = await open(file, storage);
    buyer.get('#ul2').onclick({preventDefault() {}});
    await buyer.restoreWith(Response.json({unlocked: false}));
    assert.ok(buyer.get('#vk'));
    await buyer.restoreWith(Response.json({unlocked: true, key: 'synthetic'}));
    await idle();
    assert.match(buyer.app.notice, /After reloading/);
    assert.doesNotMatch(buyer.app.innerHTML, /buygo/);
    assert.equal(buyer.events.includes('purchase'), false);
    buyer.start();
    assert.ok(buyer.get('k0'));
  }
  console.log('Blocked storage and write quota checkout and restore passed');
})().catch(e => { console.error(e); process.exitCode = 1; });

// Smoke test: serve dist/ with the production CSP, mock Supabase, drive the real UI in headless Chrome.
//   npm install --no-save puppeteer-core && npm run build && node test/smoke.mjs "$PWD/dist"
// Set CHROME=/path/to/chrome if it is not at /usr/bin/google-chrome. SHOTS=dir saves screenshots.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
const dist = path.resolve(process.argv[2] || 'dist');
const shots = process.env.SHOTS;
const CSP = fs.readFileSync(path.join(dist, '_headers'), 'utf8').match(/Content-Security-Policy: (.*)/)[1];
const types = { '.html': 'text/html; charset=UTF-8', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  const f = path.join(dist, p);
  if (!f.startsWith(dist) || !fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'content-security-policy': CSP });
  res.end(fs.readFileSync(f));
}).listen(4173);
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const uid = '11111111-2222-4333-8444-555555555555', relative = '99999999-8888-4777-8666-555555555555';
const now = Math.floor(Date.now() / 1000);
const jwt = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: uid, exp: now + 3600, role: 'authenticated', email: 'test@example.com' }) + '.sig';
const user = { id: uid, aud: 'authenticated', role: 'authenticated', email: 'test@example.com', identities: [{ id: uid }], app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() };
const session = { access_token: jwt, token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, refresh_token: 'r1', user };
const P = (id, name, sex, extra = {}) => ({ id, name, sex, birth: '', pic: '', parents: [], partners: [], sibs: [], avatar: sex === 'M' ? 4 : 5, ...extra });
const treeId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
const people = [P('p1', 'Test Me', 'M', { parents: ['p2', 'p3'], birth: '1990-01-01' }), P('p2', 'Test Father', 'M', { partners: ['p3'] }), P('p3', 'Test Mother', 'F', { birth: '1962-' + String(new Date().getMonth() + 1).padStart(2, '0') + '-15', village: 'Guntur', house: 'Kota' }), P('p4', 'Test Sister', 'F', { parents: ['p2', 'p3'], sibs: ['p1'], birth: '1995-01-01' })];
const row = { id: treeId, title: 'TEST TREE', body: { me: 'p1', people }, owner_id: uid, editors: [], viewers: [], revision: 3 };
const calls = [];
let signupBehaviour = 'session', rpcInstalled = true, hasTrees = true;
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--headless=new'] });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 900 });
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/favicon|status of (400|404|422)/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('dialog', d => d.accept());
await page.setRequestInterception(true);
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
page.on('request', req => {
  const u = new URL(req.url());
  if (!u.hostname.endsWith('supabase.co')) return req.continue();
  if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: cors });
  calls.push(req.method() + ' ' + u.pathname);
  const json = (status, body) => req.respond({ status, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const body = (() => { try { return JSON.parse(req.postData() || '{}'); } catch { return {}; } })();
  if (u.pathname === '/auth/v1/token') return body.password === 'wrong-password' ? json(400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' }) : json(200, session);
  if (u.pathname === '/auth/v1/signup') {
    if (signupBehaviour === 'exists-error') return json(422, { code: 422, error_code: 'user_already_exists', msg: 'User already registered' });
    if (signupBehaviour === 'obfuscated') return json(200, { ...user, identities: [] });
    return json(200, session);
  }
  if (u.pathname === '/auth/v1/logout') return req.respond({ status: 204, headers: cors });
  if (u.pathname === '/auth/v1/user') return json(200, user);
  if (u.pathname === '/rest/v1/rpc/tree_access_list' || u.pathname === '/rest/v1/rpc/tree_share_by_email') {
    if (!rpcInstalled) return json(404, { code: 'PGRST202', message: 'Could not find the function public.' + u.pathname.split('/').pop() + ' in the schema cache' });
    if (u.pathname.endsWith('tree_access_list')) return json(200, [...row.editors.map(id => ({ user_id: id, email: 'aunt@example.com', role: 'editor' })), ...row.viewers.map(id => ({ user_id: id, email: 'aunt@example.com', role: 'viewer' }))]);
    if (body.p_email === 'nobody@example.com') return json(200, 'no_account');
    if (body.p_email === 'test@example.com') return json(200, 'self');
    row.editors = row.editors.filter(x => x !== relative); row.viewers = row.viewers.filter(x => x !== relative);
    (body.p_role === 'editor' ? row.editors : row.viewers).push(relative); row.revision++;
    return json(200, 'ok');
  }
  if (u.pathname === '/rest/v1/family_trees') {
    if (req.method() === 'PATCH') { Object.assign(row, body); return json(200, [{ id: row.id, revision: row.revision, owner_id: row.owner_id, editors: row.editors, viewers: row.viewers }]); }
    const select = u.searchParams.get('select');
    if (select === 'id,title') return json(200, hasTrees ? [{ id: treeId, title: 'TEST TREE' }] : []);
    const one = select === '*' ? row : { id: row.id, revision: row.revision, owner_id: row.owner_id, editors: row.editors, viewers: row.viewers };
    return json(200, (req.headers()['accept'] || '').includes('vnd.pgrst.object') ? one : [one]);
  }
  return json(404, { message: 'unmocked ' + u.pathname });
});
const out = {};
const wait = ms => new Promise(r => setTimeout(r, ms));
const txt = sel => page.$eval(sel, el => el.textContent.trim());
const vis = sel => page.$eval(sel, el => !!(el.offsetWidth || el.offsetHeight));
const shot = async name => { if (shots) await page.screenshot({ path: path.join(shots, name + '.png') }); };
const openMenu = async () => { if (!(await page.$eval('#accountMenu', d => d.open))) await page.click('#accountMenu summary'); await wait(100); };

// ---- signed out: welcome page ----
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
out.welcome = { login: await vis('#loginForm'), sampleButton: await vis('#sampleBtn'), gettingStarted: await vis('#intro'), steps: await page.$$eval('#intro h3', h => h.map(x => x.textContent)), appHidden: !(await vis('#account')) };
await shot('1-welcome');
// ---- sample tree ----
await page.click('#sampleBtn'); await wait(400);
out.sample = { banner: await vis('#sampleBar'), title: await txt('#titleText'), cards: (await page.$$('#tree .person')).length, accountMenuHidden: !(await vis('#accountMenu')), addHidden: !(await vis('#add')), shareHidden: !(await vis('#team')) };
await page.click('#tree .person'); await wait(200);
out.sample.dialogReadOnly = await page.$eval('#personName', i => i.disabled) && !(await vis('#saveBtn'));
out.sample.relationText = (await txt('#trail')).slice(0, 60);
await page.click('#cancel'); await shot('2-sample');
await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('#exitSample')]);
// ---- sign-in errors ----
await page.type('#mail', 'test@example.com'); await page.type('#pw', 'wrong-password');
await page.click('#loginForm button.primary'); await wait(600);
out.wrongPasswordMsg = await txt('#loginMsg');
signupBehaviour = 'exists-error';
await page.$eval('#pw', el => el.value = ''); await page.type('#pw', 'correct-horse-battery');
await page.click('#register'); await wait(600);
out.existsErrorMsg = await txt('#loginMsg');
signupBehaviour = 'obfuscated';
await page.type('#pw', 'correct-horse-battery'); await page.click('#register'); await wait(600);
out.obfuscatedMsg = await txt('#loginMsg');
// ---- create account, land in the app ----
signupBehaviour = 'session';
await page.type('#pw', 'correct-horse-battery');
await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('#register')]);
await wait(600);
out.app = { visible: await vis('#account'), title: await txt('#titleText'), stats: await txt('#stats'), cards: (await page.$$('#tree .person')).length, monogram: await txt('#monogram'), shareButton: await vis('#team'), menuClosed: !(await page.$eval('#accountMenu', d => d.open)), introHidden: !(await vis('#intro')) };
await openMenu();
out.menu = { who: await txt('#who'), items: await page.$$eval('#session button', b => b.filter(x => x.offsetWidth).map(x => x.textContent)), accountId: await page.$eval('#myID', i => i.value) };
await shot('3-account-menu');
await page.click('main'); await wait(100);
out.menu.closesOnOutsideClick = !(await page.$eval('#accountMenu', d => d.open));
// ---- list view, member dialog ----
await page.click('#members'); await page.type('#query', 'sister'); await wait(300);
out.listSearch = await page.$$eval('#list .person', els => els.map(e => e.querySelector('b').textContent));
await page.click('#graph'); await wait(200);
await page.click('#tree .person'); await wait(300);
out.memberDialog = { open: await page.$eval('#modal', d => d.open), heading: await txt('#heading'), editable: !(await page.$eval('#personName', i => i.disabled)) };
out.memberDialog.fields = [await page.$eval('#houseName', i => i.value), await page.$eval('#village', i => i.value)];
await page.click('#cancel');
// ---- birthdays line, search by village, relation finder ----
out.moments = await txt('#moments');
await page.click('#members'); await page.$eval('#query', el => el.value = ''); await page.type('#query', 'guntur'); await wait(300);
out.villageSearch = await page.$$eval('#list .person', els => els.map(e => e.querySelector('b').textContent));
await page.click('#graph'); await wait(200);
await page.click('#relateBtn'); await wait(200);
await page.select('#relateA', 'p4'); await page.select('#relateB', 'p2'); await wait(200);
out.relate = await page.$$eval('#relateOut > *', els => els.map(e => e.textContent));
await page.click('#relate form button');
// ---- edit a profile: village is saved ----
await page.click('#tree .person.me'); await wait(300);
await page.type('#village', 'Vijayawada'); await page.click('#saveBtn'); await wait(700);
out.savedVillage = row.body.people.find(p => p.id === 'p1').village;
// ---- sharing by email ----
await page.click('#team'); await wait(400);
out.share = { whatsapp: decodeURIComponent(await page.$eval('#waInvite', a => a.href)).slice(0, 62), open: await page.$eval('#access', d => d.open), emailField: await vis('#shareEmail'), idFieldHidden: !(await vis('#editorID')) };
await page.type('#shareEmail', 'nobody@example.com'); await page.click('#grant'); await wait(400);
out.share.noAccountMsg = await txt('#shareMsg');
await page.$eval('#shareEmail', el => el.value = ''); await page.type('#shareEmail', 'aunt@example.com');
await page.select('#permission', 'editors'); await page.click('#grant'); await wait(600);
out.share.okMsg = await txt('#shareMsg');
out.share.list = await page.$$eval('#editors button', b => b.map(x => x.textContent));
await shot('4-share');
await page.click('#editors button'); await wait(600);
out.share.listAfterRemove = await page.$$eval('#editors button', b => b.map(x => x.textContent));
await page.click('#closeAccess');
// ---- sign out from the menu ----
await openMenu();
await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('#logout')]);
out.afterSignOut = { welcome: await vis('#loginForm'), appHidden: !(await vis('#account')) };
// ---- sign in; database functions not installed -> account-ID fallback ----
rpcInstalled = false;
await page.type('#mail', 'test@example.com'); await page.type('#pw', 'correct-horse-battery');
await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('#loginForm button.primary')]);
await wait(500);
await page.click('#team'); await wait(400);
out.shareFallback = { idField: await vis('#editorID'), emailHidden: !(await vis('#shareEmail')) };
await page.type('#editorID', relative); await page.click('#grant'); await wait(500);
out.shareFallback.msg = await txt('#shareMsg');
out.shareFallback.list = await page.$$eval('#editors button', b => b.map(x => x.textContent));
await page.click('#closeAccess');
// ---- signed in with no trees: getting-started steps show ----
hasTrees = false;
await page.reload({ waitUntil: 'networkidle0' }); await wait(400);
out.noTrees = { title: await txt('#titleText'), gettingStarted: await vis('#intro'), createButton: await vis('#newTree') };
await shot('5-no-trees');
// ---- phone-sized welcome page ----
await openMenu();
await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('#logout')]);
await page.setViewport({ width: 390, height: 844 }); await page.reload({ waitUntil: 'networkidle0' });
out.phone = { sampleButton: await vis('#sampleBtn'), login: await vis('#loginForm'), noSidewaysScroll: await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth) };
await shot('6-phone-welcome');
out.errors = errors;
out.calls = [...new Set(calls)];
console.log(JSON.stringify(out, null, 1));
await browser.close(); server.close();

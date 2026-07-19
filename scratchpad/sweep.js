// Screenshots every top-level screen in both languages and reports page
// errors and horizontal overflow.
//
//   node scratchpad/sweep.js
//
// Needs `npx expo start --web --port 8081` running.

const { execFileSync } = require('node:child_process');
const { mkdirSync } = require('node:fs');

const ROUTES = [
  ['', 'home'],
  ['orders', 'orders'],
  ['notifications', 'alerts'],
  ['profile', 'profile'],
  ['new-order', 'new-order'],
  ['addresses', 'addresses'],
  ['settings', 'settings'],
  ['change-password', 'change-password'],
  ['page/privacy', 'privacy'],
  ['(auth)/email', 'login'],
  ['(auth)/signup-email', 'signup-email'],
  ['(auth)/signup', 'signup'],
  ['(auth)/forgot', 'forgot'],
  ['(auth)/reset', 'reset'],
  ['(auth)/code', 'code'],
];

mkdirSync('scratchpad/shots', { recursive: true });

let failures = 0;
for (const [route, name] of ROUTES) {
  for (const lang of ['ur', 'en']) {
    const out = `scratchpad/shots/${name}-${lang}.png`;
    let parsed;
    try {
      const raw = execFileSync(
        process.execPath,
        ['scratchpad/shoot.js', route, out, lang],
        { encoding: 'utf8' },
      );
      parsed = JSON.parse(raw);
    } catch (e) {
      console.log(`FAIL  ${name}-${lang}  (shoot crashed)`);
      console.log(String(e.stdout || e.message).slice(0, 400));
      failures++;
      continue;
    }
    // React key/prop warnings are noise here; only real exceptions matter.
    const errors = parsed.errors.filter((m) => !/Warning:|DevTools|source map/i.test(m));
    const bad = errors.length > 0 || parsed.overflow;
    if (bad) failures++;
    console.log(
      `${bad ? 'FAIL ' : 'ok   '} ${name}-${lang}` +
        (parsed.overflow ? '  [h-overflow]' : '') +
        (errors.length ? `  ${errors.length} error(s): ${errors[0].slice(0, 160)}` : ''),
    );
  }
}

console.log(`\n${failures === 0 ? 'ALL PASS' : failures + ' FAILURE(S)'}`);
process.exit(failures === 0 ? 0 : 1);

// Accounts, profiles, and progress sync for BrightPath.
const BP = { user: null, config: { google_enabled: false }, ready: false, offline: false };
window.BP = BP;

let authMessage = '';
let profileMessage = '';

const AUTH_ERRORS = {
  google_not_configured: 'Google sign-in is not set up yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on the server, then try again.',
  google_denied: 'Google sign-in was cancelled.',
  google_failed: 'Google sign-in did not finish. Please try again.',
  state_mismatch: 'Sign-in expired. Please try again.',
  test_disabled: 'The test profile is turned off on this server.'
};

function authAvatar(user, extra = '') {
  const name = (user && (user.name || user.email)) || 'Student';
  const cls = ('avatar ' + extra).trim();
  if (user && user.picture) {
    return `<span class="${cls}"><img src="${escapeHTML(user.picture)}" alt="" referrerpolicy="no-referrer"></span>`;
  }
  return `<span class="${cls}">${escapeHTML(name.trim().charAt(0).toUpperCase() || 'S')}</span>`;
}

function googleIcon() {
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.2-.1-2.4-.4-3.5z"/></svg>`;
}

function authPage() {
  const googleReady = BP.config.google_enabled;
  const offlineNote = BP.offline
    ? '<p class="auth-error" role="alert">Cannot reach the BrightPath server. Start it with <code>python3 server.py</code> and open <code>http://127.0.0.1:5050</code>.</p>'
    : '';
  const setupNote = !googleReady && !BP.offline
    ? '<p class="auth-hint">Google sign-in is not configured yet. Add <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> to <code>.env</code> to turn it on.</p>'
    : '';
  const errorNote = authMessage ? `<p class="auth-error" role="alert">${escapeHTML(authMessage)}</p>` : '';
  return `<div class="auth-stage"><div class="auth-wrap">
    <section class="auth-copy">
      <div class="auth-brand"><span class="brand-mark">☀</span><span>BrightPath</span></div>
      <h1>Math practice that feels like a win.</h1>
      <p class="auth-lead">Grade 4 STAAR practice, Sunshine Math worksheets, instant feedback, and a clear path for every learner — all in one calm place.</p>
      <ul class="auth-features">
        <li><span>✦</span><div><strong>Real practice tests</strong><small>STAAR and worksheet questions with instant grading.</small></div></li>
        <li><span>◷</span><div><strong>Focused practice</strong><small>Gentle timers, question maps, and saved drafts.</small></div></li>
        <li><span>◉</span><div><strong>Progress that follows you</strong><small>Topic insights saved to your account on any device.</small></div></li>
      </ul>
      <p class="auth-note">Built for students, parents, and teachers.</p>
    </section>
    <section class="auth-panel">
      <div class="eyebrow">WELCOME</div>
      <h2>Sign in to BrightPath</h2>
      <p class="auth-sub">Save your progress and pick up right where you left off.</p>
      <button class="google-btn" data-action="google-signin">${googleIcon()} Continue with Google</button>
      ${offlineNote}${setupNote}${errorNote}
      <div class="auth-divider"><span>or</span></div>
      <button class="auth-guest" data-action="guest-signin">Continue as guest</button>
      ${BP.config.test_login_enabled ? `<div class="auth-test"><div class="auth-test-head"><span class="auth-test-badge">TEST MODE</span> Gmail sign-in bypassed</div><button class="auth-test-btn" data-action="test-signin">Continue with test profile</button><p class="auth-test-note">Signs in as <strong>test.student@brightpath.app</strong> with demo progress.</p></div>` : ''}
      <p class="auth-fine">Guest progress stays in this browser. Sign in later to sync it.</p>
    </section>
  </div></div>`;
}

function profilePage() {
  const u = BP.user;
  const count = history.length;
  const avg = count ? Math.round(history.reduce((n, a) => n + a.score / a.total, 0) / count * 100) : null;
  const answered = history.flatMap(a => a.results).length;
  const since = new Date(u.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const rows = history.slice().reverse().map(a => `<div class="history-row"><div><strong>${escapeHTML(a.title)}</strong><small>${new Date(a.date).toLocaleDateString()} · ${a.score}/${a.total} correct</small></div><button class="text-button" data-action="review" data-attempt="${escapeHTML(a.id)}">Review →</button></div>`).join('');
  const kindLabel = u.is_test ? 'Test profile · Gmail bypassed' : u.is_guest ? 'Guest account on this browser' : escapeHTML(u.email || '');
  return shell(`<div class="profile-head"><div class="profile-id">${authAvatar(u, 'avatar-xl')}<div><div class="eyebrow">YOUR PROFILE</div><h1>${escapeHTML(u.name)}</h1><p class="muted">${kindLabel}${u.is_test ? ' · ' + escapeHTML(u.email || '') : ''} · Joined ${since}</p></div></div></div>
  <div class="profile-grid">
    <section class="panel"><div class="eyebrow">YOUR STATS</div><h2>Learning snapshot</h2><div class="mini-stats profile-stats"><div><strong>${count}</strong><span>tests completed</span></div><div><strong>${avg === null ? '—' : avg + '%'}</strong><span>average score</span></div><div><strong>${answered}</strong><span>questions answered</span></div></div></section>
    <section class="panel"><div class="eyebrow">ACCOUNT</div><h2>Your details</h2>
      <label class="profile-field">Display name<input data-profile-name value="${escapeHTML(u.name || '')}" maxlength="60" autocomplete="name"></label>
      <p class="muted">${u.is_test ? 'Test profile with two demo attempts. Rename it, take a test, or sign out to try another account.' : u.is_guest ? 'Sign in with Google to keep your progress on every device.' : 'This name shows on your home screen and progress page.'}</p>
      <div class="profile-actions"><button class="button primary" data-action="save-profile">Save name</button>${u.is_guest ? '<button class="button outline" data-action="google-signin">Sign in with Google</button>' : ''}<button class="button outline danger" data-action="logout">Sign out</button></div>
      <p class="profile-msg" role="status">${escapeHTML(profileMessage)}</p>
    </section>
  </div>
  <section class="panel profile-history"><div class="panel-heading"><div><div class="eyebrow">YOUR HISTORY</div><h2>Completed tests</h2></div><button class="text-button" data-action="progress">View progress ↗</button></div>${rows || '<div class="empty-small">No completed tests yet. Pick one to get started!</div>'}</section>`, 'profile');
}

// A thin sync layer: local storage stays the fast cache, the server is the source of truth.
async function pushAttempt(attempt) {
  if (!BP.user || !attempt) return;
  try {
    await fetch('/api/attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(attempt)
    });
  } catch (_) { /* offline: keep local copy */ }
}

async function pullAttempts() {
  try {
    const res = await fetch('/api/attempts', { cache: 'no-store' });
    if (!res.ok) return;
    const server = await res.json();
    const map = new Map(server.map(a => [a.id, a]));
    const localOnly = [];
    for (const attempt of history) {
      if (!map.has(attempt.id)) { map.set(attempt.id, attempt); localOnly.push(attempt); }
    }
    const merged = Array.from(map.values()).sort((x, y) => new Date(x.date || 0) - new Date(y.date || 0));
    history = merged;
    localStorage.setItem(KEY, JSON.stringify(merged));
    for (const attempt of localOnly) await pushAttempt(attempt);
  } catch (_) { /* keep local history */ }
}

// Wrap the page shell to add the signed-in profile chip and account area.
const baseShellWithAuth = shell;
shell = function (content, active = 'home') {
  let html = baseShellWithAuth(content, active);
  if (!BP.user) return html;
  const name = BP.user.name || BP.user.email || 'Student';
  html = html.replace(/<div class="profile">[\s\S]*?<\/div>/, `<button class="profile profile-button" data-action="profile" aria-label="Open your profile">${authAvatar(BP.user)}<span>${escapeHTML(name)}</span></button>`);
  html = html.replace('</nav>', `<button class="nav ${active === 'profile' ? 'active' : ''}" data-action="profile"><span>◉</span> My profile</button></nav>`);
  const account = `<div class="side-account">${authAvatar(BP.user)}<div><strong>${escapeHTML(name)}</strong><small>${BP.user.is_test ? 'Test profile' : BP.user.is_guest ? 'Guest account' : escapeHTML(BP.user.email || 'Your account')}</small></div><button class="side-account-btn" data-action="profile" aria-label="Open profile">→</button></div>`;
  html = html.replace('<div class="side-bottom">', account + '<div class="side-bottom">');
  html = html.replace('Answers saved on this device', 'Draft saved on this device').replace('Saved on this device', 'Draft saved on this device');
  return html;
};

// Wrap render to gate on sign-in and add the profile screen.
const baseRenderWithAuth = render;
render = function () {
  if (!BP.ready) return;
  if (!BP.user) {
    root.innerHTML = authPage();
    window.scrollTo(0, 0);
    return;
  }
  if (screen === 'profile') {
    root.innerHTML = profilePage();
    window.scrollTo(0, 0);
    return;
  }
  baseRenderWithAuth();
  if (screen === 'results' && reviewAttempt && !['profile'].includes(screen)) {
    pushAttempt(reviewAttempt);
  }
};

// Capture-phase clicks for account actions (before the app's own handler).
root.addEventListener('click', async e => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'google-signin') {
    e.preventDefault(); e.stopImmediatePropagation();
    if (!BP.config.google_enabled) { authMessage = AUTH_ERRORS.google_not_configured; render(); return; }
    window.location.href = '/auth/google';
    return;
  }
  if (action === 'test-signin') {
    e.preventDefault(); e.stopImmediatePropagation();
    window.location.href = '/auth/test';
    return;
  }
  if (action === 'guest-signin') {
    e.preventDefault(); e.stopImmediatePropagation();
    el.disabled = true;
    el.textContent = 'Creating your space…';
    try {
      const res = await fetch('/api/guest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      if (res.ok) {
        BP.user = (await res.json()).user;
        authMessage = '';
        await pullAttempts();
        screen = 'home';
        render();
        return;
      }
    } catch (_) { /* fall through */ }
    el.disabled = false;
    el.textContent = 'Continue as guest';
    authMessage = 'Could not start a guest session. Please try again.';
    render();
    return;
  }
  if (action === 'logout') {
    e.preventDefault(); e.stopImmediatePropagation();
    try { await fetch('/api/logout', { method: 'POST' }); } catch (_) {}
    BP.user = null; authMessage = ''; profileMessage = '';
    history = []; localStorage.removeItem(KEY);
    screen = 'home'; test = null;
    render();
    return;
  }
  if (action === 'profile') {
    e.preventDefault(); e.stopImmediatePropagation();
    profileMessage = '';
    screen = 'profile';
    render();
    return;
  }
  if (action === 'save-profile') {
    e.preventDefault(); e.stopImmediatePropagation();
    const input = root.querySelector('[data-profile-name]');
    const name = (input ? input.value : '').trim();
    if (!name) { profileMessage = 'Please enter a name.'; render(); const field = root.querySelector('[data-profile-name]'); if (field) field.focus(); return; }
    try {
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      if (res.ok) {
        BP.user = (await res.json()).user;
        profileMessage = 'Saved.';
        render();
        return;
      }
    } catch (_) { /* fall through */ }
    profileMessage = 'Could not save your name. Please try again.';
    render();
    return;
  }
}, true);

// Boot: check session and restore account progress.
(async function boot() {
  root.innerHTML = `<div class="auth-stage"><div class="boot-splash"><span class="brand-mark">☀</span><p>Loading BrightPath…</p></div></div>`;
  const params = new URLSearchParams(window.location.search);
  const errorCode = params.get('auth_error');
  if (errorCode) {
    authMessage = AUTH_ERRORS[errorCode] || AUTH_ERRORS.google_failed;
    window.history.replaceState({}, '', window.location.pathname);
  }
  try {
    const [meRes, cfgRes] = await Promise.all([
      fetch('/api/me', { cache: 'no-store' }),
      fetch('/api/config', { cache: 'no-store' })
    ]);
    if (cfgRes.ok) BP.config = await cfgRes.json();
    if (meRes.ok) {
      const data = await meRes.json();
      BP.user = data.user;
      await pullAttempts();
    }
  } catch (_) {
    BP.offline = true;
  }
  BP.ready = true;
  render();
})();

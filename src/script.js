/*************************************************
 * NETFLIX CLONE
 * Vanilla JavaScript Only
 *************************************************/
/* =================================================
   1. LIGHT / DARK MODE TOGGLE
   ================================================= */

const themeBtn = document.getElementById('themeToggle');

function applyTheme(theme) {
  if (theme === 'light') {
    document.body.classList.add('light');
    if (themeBtn) {
      themeBtn.textContent = '☀️';
      themeBtn.setAttribute('aria-pressed', 'true');
      themeBtn.classList.add('is-light');
    }
  } else {
    document.body.classList.remove('light');
    if (themeBtn) {
      themeBtn.textContent = '🌙';
      themeBtn.setAttribute('aria-pressed', 'false');
      themeBtn.classList.remove('is-light');
    }
  }
}

// Load saved theme
applyTheme(localStorage.getItem('theme') || 'dark');

// Toggle theme
if (themeBtn) {
  themeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const newTheme = document.body.classList.contains('light') ? 'dark' : 'light';
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
    try { showTempMessage(newTheme === 'light' ? 'Switched to light theme' : 'Switched to dark theme'); } catch (err) { /* ignore */ }
  });
}


/* =================================================
   2. FAQ ACCORDION (click + keyboard)
   ================================================= */

document.querySelectorAll('.FAQ__title').forEach((title) => {
  title.setAttribute('tabindex', '0');
  title.addEventListener('click', () => {
    const content = title.nextElementSibling;
    const icon = title.querySelector('i');

    if (icon) {
      // toggle between plus/minus (use fal classes)
      if (icon.classList.contains('fa-plus')) {
        icon.classList.remove('fa-plus');
        icon.classList.add('fa-minus');
      } else {
        icon.classList.remove('fa-minus');
        icon.classList.add('fa-plus');
      }
    }

    if (content.style.maxHeight) {
      content.style.maxHeight = null;
    } else {
      content.style.maxHeight = content.scrollHeight + 'px';
    }
  });

  title.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      title.click();
    }
  });
});


/* =================================================
   3. TRANSIENT MESSAGES & VISIT COUNT (localStorage)
   ================================================= */

function showTempMessage(text) {
  const box = document.createElement('div');
  box.className = 'nc-temp-message';
  box.textContent = text;
  document.body.appendChild(box);
  setTimeout(() => (box.style.opacity = '0'), 2400);
  setTimeout(() => box.remove(), 3000);
}

function updateVisitCount() {
  try {
    const key = 'nc_visit_count';
    let count = parseInt(localStorage.getItem(key) || '0', 10);
    count = isNaN(count) ? 1 : count + 1;
    localStorage.setItem(key, String(count));
    if (count === 1) showTempMessage('Welcome! This is your first visit.');
  } catch (err) {
    // ignore
  }
}


/* =================================================
   4. SIGN IN MODAL (uses CSS classes from styles.css)
   ================================================= */

// create modal on load
function createAuthModal() {
  if (document.getElementById('authModal')) return;

  const overlay = document.createElement('div');
  overlay.className = 'nc-modal-overlay';
  overlay.id = 'authModal';

  const modal = document.createElement('div');
  modal.className = 'nc-modal';

  modal.innerHTML = `
    <div class="nc-modal-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <h3 id="formTitle">Login</h3>
      <button class="nc-close" aria-label="Close">✕</button>
    </div>
    <form class="nc-signin-form">
      <label>Email</label>
      <input id="loginEmail" name="email" type="email" required placeholder="Email address" />
      <p id="emailError" style="color:#ffb3b3;font-size:13px;margin:6px 0 0 0;"></p>

      <label>Password</label>
      <input id="loginPassword" name="password" type="password" required placeholder="Password" />
      <p id="passwordError" style="color:#ffb3b3;font-size:13px;margin:6px 0 0 0;"></p>

      <div class="nc-actions">
        <button type="button" class="nc-btn secondary nc-cancel">Cancel</button>
        <button type="submit" id="loginSubmit" class="nc-btn primary nc-submit">Sign in</button>
      </div>
      <p id="toggleForm" style="margin-top:10px;cursor:pointer;color:#b3b3b3;text-align:left;">New user? <span style="color:#e50914;">Sign up</span></p>
    </form>
  `;

  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  // close handlers with cleanup
  const cleanup = () => {
    if (overlay && overlay.parentNode) overlay.remove();
    document.removeEventListener('keydown', escHandler);
  };

  overlay.addEventListener('click', (e) => { if (e.target === overlay) cleanup(); });
  modal.querySelector('.nc-close').addEventListener('click', () => cleanup());
  modal.querySelector('.nc-cancel').addEventListener('click', () => cleanup());

  // ESC closes (single handler, removed on cleanup)
  function escHandler(e) { if (e.key === 'Escape') cleanup(); }
  document.addEventListener('keydown', escHandler);

  // form submit handler
  modal.querySelector('.nc-signin-form').addEventListener('submit', function (e) {
    e.preventDefault();
    const emailEl = document.getElementById('loginEmail');
    const passEl = document.getElementById('loginPassword');
    const email = emailEl.value.trim();
    const pass = passEl.value.trim();
    const emailErr = document.getElementById('emailError');
    const passErr = document.getElementById('passwordError');
    emailErr.textContent = '';
    passErr.textContent = '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { emailErr.textContent = 'Enter a valid email.'; return; }
    if (pass.length < 6) { passErr.textContent = 'Minimum 6 characters.'; return; }

    localStorage.setItem('userEmail', email);
    overlay.remove();
    showTempMessage('Signed in (demo) — email saved locally');
    const title = document.querySelector('.hero__title'); if (title) title.textContent = `Welcome, ${email}`;
  });

  // toggle login/signup label
  modal.querySelector('#toggleForm').addEventListener('click', function () {
    const formTitle = document.getElementById('formTitle');
    formTitle.textContent = formTitle.textContent === 'Login' ? 'Sign Up' : 'Login';
  });
}

// hook sign-in button
const signInBtn = document.getElementById('signInBtn');
if (signInBtn) signInBtn.addEventListener('click', (e) => { e.preventDefault(); createAuthModal(); });


/* =================================================
   5. GET STARTED EMAIL VALIDATION (inline errors)
   ================================================= */

function showInlineError(container, message) {
  let err = container.querySelector('.nc-input-error');
  if (!err) { err = document.createElement('div'); err.className = 'nc-input-error'; container.appendChild(err); }
  err.textContent = message;
}

function clearInlineError(container) {
  const err = container.querySelector('.nc-input-error'); if (err) err.remove();
}

function validateAndSaveEmail(input) {
  if (!input) return false;
  const container = input.closest('.email__form__container') || input.parentElement;
  clearInlineError(container);
  const value = input.value.trim();
  if (!value) { showInlineError(container, 'Email is required.'); return false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) { showInlineError(container, 'Please enter a valid email address.'); return false; }
  localStorage.setItem('ctaEmail', value);
  showTempMessage('Thanks — check your email (demo).');
  return true;
}

const getStartedHero = document.getElementById('getStartedHero');
const getStartedFAQ = document.getElementById('getStartedFAQ');
const heroEmail = document.querySelector('.hero .email__input');
const faqEmail = document.getElementById('faqEmail');

if (getStartedHero && heroEmail) getStartedHero.addEventListener('click', (e) => { e.preventDefault(); validateAndSaveEmail(heroEmail); });
if (getStartedFAQ && faqEmail) getStartedFAQ.addEventListener('click', (e) => { e.preventDefault(); validateAndSaveEmail(faqEmail); });


/* =================================================
   6. LANGUAGE SWITCH (preserve existing behavior)
   ================================================= */

document.querySelectorAll('.languagesSelect').forEach((select) => {
  select.addEventListener('change', () => {
    if (select.value === 'hindi') {
      const sub = document.querySelector('.hero__subtitle'); if (sub) sub.textContent = 'कभी भी देखें, कभी भी रद्द करें।';
      localStorage.setItem('lang', 'hindi');
    } else {
      const sub = document.querySelector('.hero__subtitle'); if (sub) sub.textContent = 'Watch anywhere and cancel anytime.';
      localStorage.setItem('lang', 'english');
    }
    // sync other selects
    document.querySelectorAll('.languagesSelect').forEach(s => { if (s !== select) s.value = select.value; });
  });
});

// Restore language selection and text
const savedLang = localStorage.getItem('lang') || 'english';
document.querySelectorAll('.languagesSelect').forEach(s => { s.value = savedLang; });
if (savedLang === 'hindi') {
  const sub = document.querySelector('.hero__subtitle'); if (sub) sub.textContent = 'कभी भी देखें, कभी भी रद्द करें।';
}


/* =================================================
   7. INIT
   ================================================= */

document.addEventListener('DOMContentLoaded', () => {
  updateVisitCount();
  // create feedback button
  createFeedbackButton();
  // carousel/watchlist removed per user request
});

/** Feedback UI **/
function createFeedbackButton() {
  if (document.querySelector('.nc-feedback-btn')) return;
  const btn = document.createElement('button');
  btn.className = 'nc-feedback-btn';
  btn.type = 'button';
  btn.title = 'Send feedback';
  btn.textContent = 'Feedback';
  btn.addEventListener('click', (e) => { e.preventDefault(); createFeedbackModal(); });
  document.body.appendChild(btn);
}

function createFeedbackModal() {
  if (document.querySelector('.nc-feedback-modal')) return;
  const overlay = document.createElement('div');
  overlay.className = 'nc-modal-overlay nc-feedback-modal';

  const modal = document.createElement('div');
  modal.className = 'nc-modal';
  modal.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <h3>Feedback</h3>
      <button class="nc-close">✕</button>
    </div>
    <form class="nc-signin-form">
      <label>Your email (optional)</label>
      <input name="fbemail" type="email" placeholder="you@example.com" />
      <label>Your feedback</label>
      <textarea name="fbmessage" placeholder="Tell us what you think" required></textarea>
      <div class="nc-actions">
        <button type="button" class="nc-btn secondary nc-cancel">Cancel</button>
        <button type="submit" class="nc-btn primary nc-submit">Send</button>
      </div>
    </form>
  `;

  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  // cleanup pattern like auth modal
  const cleanupFB = () => {
    if (overlay && overlay.parentNode) overlay.remove();
    document.removeEventListener('keydown', escFB);
  };

  overlay.addEventListener('click', (e) => { if (e.target === overlay) cleanupFB(); });
  modal.querySelector('.nc-close').addEventListener('click', () => cleanupFB());
  modal.querySelector('.nc-cancel').addEventListener('click', () => cleanupFB());

  function escFB(e) { if (e.key === 'Escape') cleanupFB(); }
  document.addEventListener('keydown', escFB);

  modal.querySelector('.nc-signin-form').addEventListener('submit', function (e) {
    e.preventDefault();
    const email = this.fbemail.value.trim();
    const msg = this.fbmessage.value.trim();
    if (!msg) { showTempMessage('Please enter your feedback.'); return; }
    try {
      const arr = JSON.parse(localStorage.getItem('nc_feedbacks') || '[]');
      arr.push({ email: email || null, message: msg, ts: Date.now() });
      localStorage.setItem('nc_feedbacks', JSON.stringify(arr));
    } catch (err) {
      // ignore
    }
    overlay.remove();
    showTempMessage('Thanks for your feedback!');
  });
}

/* =================================================
   9. LOCAL DATA, RENDER ROWS & CATALOG, SEARCH + PLAYBACK
   ================================================= */

// Local dataset to avoid fetch/CORS issues when opening the file directly
const MOVIES = [
  { id: 'm1', title: 'Stranger Things', genre: 'Sci-Fi', year: 2016, poster: 'https://picsum.photos/id/1011/400/600', trailer: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', synopsis: 'Mysterious events in a small town.' },
  { id: 'm2', title: 'Breaking Bad', genre: 'Drama', year: 2008, poster: 'https://picsum.photos/id/1005/400/600', trailer: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', synopsis: 'A chemistry teacher turned meth producer.' },
  { id: 'm3', title: 'The Queen\'s Gambit', genre: 'Drama', year: 2020, poster: 'https://picsum.photos/id/1003/400/600', trailer: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', synopsis: 'Chess prodigy rises through ranks.' },
  { id: 'm4', title: 'Narcos', genre: 'Crime', year: 2015, poster: 'https://picsum.photos/id/1025/400/600', trailer: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', synopsis: 'The story of drug cartels.' },
  { id: 'm5', title: 'Dark', genre: 'Sci-Fi', year: 2017, poster: 'https://picsum.photos/id/1018/400/600', trailer: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', synopsis: 'Time travel mysteries unfold.' },
  { id: 'm6', title: 'Money Heist', genre: 'Crime', year: 2017, poster: 'https://picsum.photos/id/1016/400/600', trailer: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', synopsis: 'A group attempts a grand heist.' },
  { id: 'm7', title: 'Ozark', genre: 'Crime', year: 2017, poster: 'https://picsum.photos/id/1021/400/600', trailer: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', synopsis: 'Money laundering in the Ozarks.' },
  { id: 'm8', title: 'The Crown', genre: 'Drama', year: 2016, poster: 'https://picsum.photos/id/1022/400/600', trailer: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', synopsis: 'A dramatic look at the royal family.' },
  { id: 'm9', title: 'Black Mirror', genre: 'Sci-Fi', year: 2011, poster: 'https://picsum.photos/id/1020/400/600', trailer: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', synopsis: 'Tech dystopia anthology.' },
  { id: 'm10', title: 'The Witcher', genre: 'Fantasy', year: 2019, poster: 'https://picsum.photos/id/1001/400/600', trailer: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', synopsis: 'Monster hunter navigates politics.' }
];

function initContent() {
  renderRows();
  renderCatalog(MOVIES);
  populateGenres();
  setupCatalogSearch();
}

// Render horizontal rows grouped by genre
function renderRows() {
  const container = document.getElementById('contentRows');
  if (!container) return;
  container.innerHTML = '';
  const grouped = MOVIES.reduce((acc, m) => { (acc[m.genre] = acc[m.genre] || []).push(m); return acc; }, {});
  Object.keys(grouped).forEach(genre => {
    const row = document.createElement('section'); row.className = 'content-row';
    const title = document.createElement('h4'); title.className = 'row__title'; title.textContent = genre;
    const trackWrap = document.createElement('div'); trackWrap.className = 'row__track-wrap';
    const left = document.createElement('button'); left.className = 'row__arrow row__arrow--left'; left.setAttribute('aria-label','Scroll left'); left.textContent = '‹';
    const right = document.createElement('button'); right.className = 'row__arrow row__arrow--right'; right.setAttribute('aria-label','Scroll right'); right.textContent = '›';
    const inner = document.createElement('div'); inner.className = 'row__inner';

    grouped[genre].forEach(m => {
      const card = document.createElement('div'); card.className = 'row-card'; card.tabIndex = 0;
      const img = document.createElement('img');
      img.alt = m.title;
      img.loading = 'lazy';
      // resolve poster path relative to page
      try { img.src = new URL(m.poster, location.href).href; } catch (err) { img.src = m.poster; }
      const caption = document.createElement('div'); caption.className = 'caption'; caption.textContent = m.title;
      // fallback placeholder
      img.addEventListener('error', function () { this.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600"><rect width="100%" height="100%" fill="#222"/><text x="50%" y="50%" font-family="Arial" font-size="20" fill="#fff" text-anchor="middle">No Image</text></svg>'; });
      card.appendChild(img);
      card.appendChild(caption);
      card.addEventListener('click', () => openVideoModal(m));
      card.addEventListener('mouseenter', () => card.classList.add('is-hover'));
      card.addEventListener('mouseleave', () => card.classList.remove('is-hover'));
      inner.appendChild(card);
    });

    // arrow handlers
    left.addEventListener('click', () => inner.scrollBy({ left: -inner.clientWidth * 0.7, behavior: 'smooth' }));
    right.addEventListener('click', () => inner.scrollBy({ left: inner.clientWidth * 0.7, behavior: 'smooth' }));

    // keyboard nav for row
    inner.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') inner.scrollBy({ left: 200, behavior: 'smooth' });
      if (e.key === 'ArrowLeft') inner.scrollBy({ left: -200, behavior: 'smooth' });
    });

    trackWrap.appendChild(left); trackWrap.appendChild(inner); trackWrap.appendChild(right);
    row.appendChild(title); row.appendChild(trackWrap); container.appendChild(row);
  });
}

// Render catalog grid
function renderCatalog(list) {
  const grid = document.getElementById('catalogGrid'); if (!grid) return; grid.innerHTML = '';
  list.forEach(m => {
    const card = document.createElement('article'); card.className = 'catalog__card';
    const img = document.createElement('img'); img.alt = m.title; img.loading = 'lazy';
    try { img.src = new URL(m.poster, location.href).href; } catch (err) { img.src = m.poster; }
    img.addEventListener('error', function () { this.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600"><rect width="100%" height="100%" fill="#111"/><text x="50%" y="50%" font-family="Arial" font-size="20" fill="#fff" text-anchor="middle">No Image</text></svg>'; });
    const meta = document.createElement('div'); meta.className = 'meta';
    meta.innerHTML = `<div class="title">${m.title} <span style="opacity:0.6;font-weight:400;margin-left:6px;">(${m.year})</span></div><div class="actions"><button class="play-btn">Play</button></div>`;
    const btn = meta.querySelector('.play-btn'); btn.addEventListener('click', () => openVideoModal(m));
    card.appendChild(img); card.appendChild(meta); grid.appendChild(card);
  });
}

function populateGenres() {
  const sel = document.getElementById('catalogGenre'); if (!sel) return; const genres = Array.from(new Set(MOVIES.map(m => m.genre))).sort();
  genres.forEach(g => { const opt = document.createElement('option'); opt.value = g; opt.textContent = g; sel.appendChild(opt); });
}

function setupCatalogSearch() {
  const input = document.getElementById('catalogSearch'); const sel = document.getElementById('catalogGenre');
  function filter() {
    const q = input.value.trim().toLowerCase(); const genre = sel.value;
    const filtered = MOVIES.filter(m => (genre === 'all' || m.genre === genre) && (m.title.toLowerCase().includes(q) || m.synopsis.toLowerCase().includes(q)));
    renderCatalog(filtered);
    // hide recommendations when searching
    document.getElementById('recommendations').setAttribute('aria-hidden', filtered.length === 0);
  }
  if (input) input.addEventListener('input', filter);
  if (sel) sel.addEventListener('change', filter);
}

// Playback modal
function openVideoModal(movie) {
  // close any existing
  const existing = document.querySelector('.video-modal'); if (existing && existing.parentNode) existing.parentNode.remove();
  const overlay = document.createElement('div'); overlay.className = 'nc-modal-overlay video-modal';
  const modal = document.createElement('div'); modal.className = 'nc-modal video-modal';
  modal.innerHTML = `<div class="video-wrap"><video controls autoplay muted playsinline><source src="${movie.trailer}" type="video/mp4"></video></div><div class="video-meta"><h4 style="margin:0">${movie.title} <small style="opacity:0.7">(${movie.year})</small></h4><p style="margin:8px 0 0 0;color:#ccc">${movie.synopsis}</p></div>`;
  overlay.appendChild(modal); document.body.appendChild(overlay);
  function cleanup() { if (overlay && overlay.parentNode) overlay.remove(); document.removeEventListener('keydown', esc); }
  overlay.addEventListener('click', (e) => { if (e.target === overlay) cleanup(); });
  function esc(e) { if (e.key === 'Escape') cleanup(); }
  document.addEventListener('keydown', esc);
  // show recommendations for this genre
  showRecommendations(movie.genre, movie.id);
}

function showRecommendations(genre, excludeId) {
  const recSec = document.getElementById('recommendations'); const recRow = document.getElementById('recommendationsRow');
  if (!recSec || !recRow) return;
  const list = MOVIES.filter(m => m.genre === genre && m.id !== excludeId).slice(0,4);
  recRow.innerHTML = '';
  if (!list.length) { recSec.setAttribute('aria-hidden','true'); return; }
  recSec.removeAttribute('aria-hidden');
  list.forEach(m => {
    const c = document.createElement('div'); c.className = 'row-card'; c.innerHTML = `<img src="${m.poster}" alt="${m.title}" loading="lazy" /><div class="caption">${m.title}</div>`;
    c.addEventListener('click', () => openVideoModal(m)); recRow.appendChild(c);
  });
}

// initialize content when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  try { initContent(); } catch (err) { /* ignore so earlier init stays robust */ }
});

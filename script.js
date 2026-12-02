(() => {
  const doc = document.documentElement;
  doc.classList.add('js');

  /* ---------- Year ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Nav: scrolled state ---------- */
  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Nav: mobile menu ---------- */
  const toggle = document.querySelector('.nav__toggle');
  const links = document.getElementById('nav-links');

  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    links.classList.toggle('is-open', open);
    nav.classList.toggle('menu-open', open);
  };

  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------- Active section in nav ---------- */
  const navAnchors = [...document.querySelectorAll('.nav__links a[href^="#"]:not(.btn)')];
  // Watch every top-level section so the highlight clears on sections without a nav link
  const sections = [...document.querySelectorAll('main > section')];
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target.id ? '#' + entry.target.id : null;
        navAnchors.forEach((a) => {
          if (a.getAttribute('href') === target) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Reveal on scroll (stagger within groups) ---------- */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');

  // Stagger siblings that share a parent: 60ms apart
  const groups = new Map();
  reveals.forEach((el) => {
    const i = groups.get(el.parentElement) || 0;
    el.style.setProperty('--d', `${Math.min(i, 6) * 60}ms`);
    groups.set(el.parentElement, i + 1);
  });

  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Forms ----------
     These forms validate in the browser and show a success message.
     To actually receive submissions, point them at a form service
     (e.g. Formspree, Netlify Forms, or your GoHighLevel form webhook)
     by replacing fakeSubmit() with a real fetch().
  -------------------------------------------------------------- */
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  const fakeSubmit = () => new Promise((r) => setTimeout(r, 700));

  const setError = (input, msg) => {
    const err = document.getElementById(input.getAttribute('aria-describedby'));
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err && err.classList.contains('field__err')) err.textContent = msg || '';
  };

  const withLoading = async (btn, fn) => {
    const label = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = 'Sending…';
    try { await fn(); } finally { btn.disabled = false; btn.innerHTML = label; }
  };

  // Contact form
  const contact = document.getElementById('contact-form');
  if (contact) {
    const name = contact.querySelector('#c-name');
    const email = contact.querySelector('#c-email');
    const msg = document.getElementById('contact-msg');

    name.addEventListener('blur', () => setError(name, name.value.trim() ? '' : 'Please enter your name.'));
    email.addEventListener('blur', () => setError(email, emailOk(email.value) ? '' : 'Enter an email like name@business.com.'));
    [name, email].forEach((el) => el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true') setError(el, '');
    }));

    contact.addEventListener('submit', async (e) => {
      e.preventDefault();
      msg.className = 'form-msg';
      msg.textContent = '';
      const nameErr = name.value.trim() ? '' : 'Please enter your name.';
      const emailErr = emailOk(email.value) ? '' : 'Enter an email like name@business.com.';
      setError(name, nameErr);
      setError(email, emailErr);
      if (nameErr || emailErr) {
        (nameErr ? name : email).focus();
        return;
      }
      await withLoading(contact.querySelector('button[type="submit"]'), fakeSubmit);
      contact.reset();
      msg.classList.add('is-success');
      msg.textContent = "Thanks! Your message is in. I'll reply within one business day.";
    });
  }

  // Waitlist form
  const waitlist = document.getElementById('waitlist-form');
  if (waitlist) {
    const email = waitlist.querySelector('#waitlist-email');
    const msg = document.getElementById('waitlist-msg');
    waitlist.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!emailOk(email.value)) {
        email.setAttribute('aria-invalid', 'true');
        msg.className = 'form-msg is-error';
        msg.textContent = 'Enter an email like name@business.com.';
        email.focus();
        return;
      }
      email.setAttribute('aria-invalid', 'false');
      await withLoading(waitlist.querySelector('button'), fakeSubmit);
      waitlist.reset();
      msg.className = 'form-msg is-success';
      msg.textContent = "You're on the list. You'll hear first when AI automation launches.";
    });
  }
})();

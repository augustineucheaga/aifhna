/* Africa Institute site behaviour: menu, scroll effects, filters, forms, donate picker */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header shadow on scroll */
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobile menu */
  var menu = document.getElementById('mobile-menu');
  var toggle = document.querySelector('.menu-toggle');
  var closeBtn = document.querySelector('.menu-close');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    (open ? closeBtn : toggle) && (open ? closeBtn : toggle).focus();
  }
  if (toggle) toggle.addEventListener('click', function () { setMenu(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu && menu.classList.contains('open')) setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1080 && menu && menu.classList.contains('open')) setMenu(false); });
  if (menu) menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* Reveal on scroll */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) {
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--d', Math.min(sib, 5) * 0.08 + 's');
      io.observe(el);
    });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  /* Count-up stats */
  var counters = document.querySelectorAll('[data-count]');
  function runCount(el) {
    var end = parseInt(el.getAttribute('data-count'), 10), suffix = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = end + suffix; return; }
    var start = null, dur = 1400;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } }); }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  } else { counters.forEach(runCount); }

  /* Category filters (projects, insights, resources) */
  document.querySelectorAll('[data-filter-group]').forEach(function (group) {
    var scope = document.querySelector(group.getAttribute('data-filter-group'));
    if (!scope) return;
    var empty = scope.parentElement.querySelector('.empty');
    group.querySelectorAll('button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        group.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        var cat = btn.getAttribute('data-cat'), shown = 0;
        scope.querySelectorAll('[data-cat]').forEach(function (it) {
          var ok = cat === 'all' || it.getAttribute('data-cat') === cat;
          it.hidden = !ok; if (ok) shown++;
        });
        if (empty) empty.classList.toggle('show', shown === 0);
      });
    });
  });

  /* Forms (front-end only: no server is connected yet) */
  function validate(form) {
    var ok = true;
    form.querySelectorAll('[required]').forEach(function (f) {
      var err = f.closest('.field') && f.closest('.field').querySelector('.error');
      var bad = !f.value.trim() || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value));
      f.setAttribute('aria-invalid', String(bad));
      if (err) err.textContent = bad ? (f.type === 'email' ? 'Enter a valid email address.' : 'This field is required.') : '';
      if (bad) ok = false;
    });
    return ok;
  }
  var contact = document.getElementById('contact-form');
  if (contact) contact.addEventListener('submit', function (e) {
    e.preventDefault();
    var status = contact.querySelector('.form-status');
    if (!validate(contact)) { status.className = 'form-status err'; status.textContent = 'Please fix the highlighted fields.'; return; }
    var d = new FormData(contact);
    var body = 'Name: ' + d.get('name') + '\nEmail: ' + d.get('email') + '\n\n' + d.get('message');
    window.location.href = 'mailto:' + contact.getAttribute('data-to') + '?subject=' + encodeURIComponent(d.get('subject')) + '&body=' + encodeURIComponent(body);
    status.className = 'form-status'; status.textContent = 'Opening your email app to send the message…';
  });
  document.querySelectorAll('.newsletter-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.parentElement.querySelector('.form-status');
      if (!validate(form)) { status.className = 'form-status err'; status.textContent = 'Please complete both fields.'; return; }
      status.className = 'form-status'; status.textContent = 'Thank you for subscribing.'; form.reset();
    });
  });

  /* Donate picker */
  var donate = document.getElementById('donate-box');
  if (donate) {
    function pick(groupSel, btn) {
      donate.querySelectorAll(groupSel + ' button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
    }
    donate.querySelectorAll('.toggle button').forEach(function (b) { b.addEventListener('click', function () { pick('.toggle', b); }); });
    var custom = donate.querySelector('.custom-amount');
    donate.querySelectorAll('.amounts button').forEach(function (b) {
      b.addEventListener('click', function () { pick('.amounts', b); custom.hidden = b.getAttribute('data-amount') !== 'other'; if (!custom.hidden) custom.querySelector('input').focus(); });
    });
    donate.querySelector('.donate-go').addEventListener('click', function () {
      var amt = donate.querySelector('.amounts [aria-pressed="true"]');
      var s = donate.querySelector('.form-status');
      s.className = 'form-status';
      s.textContent = 'Online payment is not connected yet. Please contact us to complete your gift' + (amt ? '.' : ' and choose an amount first.');
    });
  }

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
})();

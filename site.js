// RelevantCarbon — in-page navigation, mobile menu, enquiry preselection and email draft.
(() => {
  const root = document.documentElement;
  const header = document.querySelector('header');
  const menu = document.querySelector('.mobile-menu');
  const form = document.getElementById('enquiry');
  const topic = document.getElementById('topic');
  const draft = document.getElementById('draft');
  const RECIPIENT = 'info@relevantcarbon.co.tz';

  // ---- Mobile menu: close after a choice or on Escape ----
  if (menu) {
    menu.addEventListener('click', event => { if (event.target.closest('a')) menu.open = false; });
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); }
    });
  }

  // ---- Where to land for a section ----
  // Pinned scenes reveal their content part-way through; land where the heading is visible.
  function targetTop(el) {
    const headerHeight = header.offsetHeight;
    if (el.id === 'enquiry') {
      // The form tilts in, so measure a steady container: the whole contact block on wide screens,
      // the form's own column on phones where it sits below the address.
      const col = el.closest('.form-col');
      const grid = el.closest('.contact-grid');
      const stacked = col && grid && col.offsetTop - grid.offsetTop > 40;
      el = (stacked ? col : grid) || el;
    }
    const top = el.getBoundingClientRect().top + scrollY;
    const at = parseFloat(el.dataset.anchorAt || '0');
    if (el.matches('[data-scene]') && root.hasAttribute('data-story') && at > 0) {
      const travel = el.offsetHeight - (root.clientHeight - headerHeight);
      return top - headerHeight + Math.max(0, travel) * at;
    }
    return top - headerHeight - 16;
  }

  function go(id, {smooth = true, focus = true} = {}) {
    const el = id === 'top' ? document.getElementById('top') : document.getElementById(id);
    if (!el) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({top: id === 'top' ? 0 : Math.max(0, targetTop(el)), behavior: smooth && !reduce ? 'smooth' : 'auto'});
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
    if (focus) {
      const heading = id === 'enquiry' ? null : el.querySelector('h1, h2');
      const target = heading || el;
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({preventScroll: true});
    }
  }

  // ---- Preselect an enquiry topic ----
  function choose(value) {
    if (!topic || !value) return;
    const match = [...topic.options].find(o => o.value === value);
    if (match) topic.value = value;
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const id = link.getAttribute('href').slice(1);
    if (!id) return;
    if (link.dataset.topic) choose(link.dataset.topic);
    if (id !== 'top' && !document.getElementById(id)) return;
    event.preventDefault();
    if (menu) menu.open = false;
    go(id);
    if (id === 'enquiry') {
      const name = document.getElementById('name');
      setTimeout(() => name && name.focus({preventScroll: true}), 650);
    }
  });

  // Arriving with a #hash
  addEventListener('load', () => {
    const id = location.hash.slice(1);
    if (id && document.getElementById(id)) requestAnimationFrame(() => go(id, {smooth: false, focus: false}));
  });

  // ---- Services explorer tabs ----
  document.querySelectorAll('[data-tabs]').forEach(box => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const select = tab => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', e => {
        const k = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[e.key];
        if (!k) return;
        e.preventDefault();
        const next = tabs[(i + k + tabs.length) % tabs.length];
        select(next); next.focus();
      });
    });
  });

  // ---- Email draft ----
  if (!form) return;
  const error = form.querySelector('.form-error');
  const field = name => form.elements[name].value.trim();

  function buildDraft() {
    const subject = `Website enquiry: ${field('topic')}`;
    const body = [
      'Hello RelevantCarbon,',
      '',
      `Enquiry topic: ${field('topic')}`,
      `Name: ${field('name')}`,
      `Organisation: ${field('organisation')}`,
      `Work email: ${field('email')}`,
      '',
      'What I would like to discuss:',
      field('message'),
      '',
      'Regards,',
      field('name')
    ].join('\r\n');
    const href = `mailto:${RECIPIENT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return {subject, body, href};
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const missing = ['name', 'organisation', 'email', 'message'].filter(n => !field(n));
    const emailOk = form.elements.email.checkValidity();
    form.classList.add('checked');
    if (missing.length || !emailOk) {
      const labels = {name: 'your name', organisation: 'your organisation', email: 'your work email', message: 'what you would like to discuss'};
      error.textContent = missing.length
        ? `Please add ${missing.map(n => labels[n]).join(', ')}.`
        : 'Please check your work email address.';
      error.hidden = false;
      form.elements[missing[0] || 'email'].focus();
      return;
    }
    error.hidden = true;
    const {subject, body, href} = buildDraft();
    draft.querySelector('.draft-subject').textContent = subject;
    draft.querySelector('.draft-body').textContent = body.replace(/\r\n/g, '\n');
    draft.querySelector('#draft-link').href = href;
    draft.hidden = false;
    try { window.location.href = href; } catch (e) {}
  });

  draft.querySelector('#draft-copy').addEventListener('click', async () => {
    const text = `To: ${RECIPIENT}\nSubject: ${draft.querySelector('.draft-subject').textContent}\n\n${draft.querySelector('.draft-body').textContent}`;
    const button = draft.querySelector('#draft-copy');
    try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; }
    catch (e) { button.textContent = 'Select the text above to copy'; }
  });
})();

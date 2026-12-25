/* Portfolio script: reads data/portfolio.json and builds the page from it. */
'use strict';

const $ = (selector) => document.querySelector(selector);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Create one HTML element. Text is added safely (never as raw HTML). */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child !== undefined && child !== null && child !== false) node.append(child);
  }
  return node;
}

const chips = (items) => el('ul', { class: 'chips' }, items.map((i) => el('li', {}, i)));
const has = (list) => Array.isArray(list) && list.length > 0;

/* Fill a section, or hide it (and its menu link) when there is no data. */
function fill(id, available, title, ...content) {
  const section = document.getElementById(id);
  if (!available) {
    section.hidden = true;
    const link = $(`.menu a[href="#${id}"]`);
    if (link) link.parentElement.hidden = true;
    return;
  }
  section.append(...(title ? [el('h2', {}, title)] : []), ...content.filter(Boolean));
}

const ICONS = {
  GitHub: 'M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.300.7-4-1.600-4-1.600-.600-1.400-1.300-1.800-1.300-1.800-1.100-.700.1-.700.1-.700 1.200.1 1.800 1.200 1.800 1.200 1.100 1.800 2.800 1.300 3.500 1 .1-.800.400-1.300.800-1.600-2.700-.300-5.500-1.300-5.500-5.900 0-1.300.500-2.400 1.200-3.200-.1-.300-.5-1.500.1-3.200 0 0 1-.300 3.300 1.200a11.500 11.500 0 0 1 6 0c2.300-1.500 3.300-1.200 3.300-1.200.600 1.700.2 2.900.1 3.200.800.800 1.200 1.900 1.200 3.200 0 4.600-2.800 5.600-5.500 5.900.400.400.800 1.100.8 2.200v3.300c0 .3.200.7.800.6A12 12 0 0 0 12 .5z',
  LinkedIn: 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-1.9 3.7-1.9 4 0 4.7 2.6 4.7 6V21h-4v-5.1c0-1.2 0-2.8-1.700-2.800s-2 1.300-2 2.700V21H9.5z',
  Email: 'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.8L20 7.5V7l-8 5.3L4 7v.5z'
};

function socialLink(name, href) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', ICONS[name]);
  svg.append(path);
  const external = !href.startsWith('mailto:');
  return el('a', { class: 'social', href, 'aria-label': name, title: name,
    target: external && '_blank', rel: external && 'noopener noreferrer' }, svg);
}

const resumeButton = (id, cls) =>
  el('a', { class: cls, href: id.resume, download: id.resumeDownloadName }, 'Download Résumé');

/* ---------- Sections ---------- */

function renderHero(data) {
  const { identity: id, contact: c, highlights } = data;
  const role = el('span', { class: 'role', 'aria-hidden': 'true' }, id.roles[0]);

  fill('home', true, '',
    el('div', { class: 'hero-main' },
      el('img', { class: 'photo', src: id.photo, alt: id.photoAlt, width: 800, height: 1000 }),
      el('div', {},
        el('span', { class: 'badge' }, id.badge),
        el('h1', {}, id.name),
        el('p', { class: 'headline' }, id.headline),
        el('p', { class: 'roles-label' }, id.rolesLabel),
        role,
        el('span', { class: 'skip' }, id.roles.join(', ')),
        el('p', { class: 'intro' }, id.intro),
        el('div', { class: 'actions' },
          el('a', { class: 'btn primary', href: '#projects' }, 'View Projects'),
          resumeButton(id, 'btn'),
          el('div', { class: 'socials' },
            socialLink('GitHub', c.github),
            socialLink('LinkedIn', c.linkedin),
            socialLink('Email', `mailto:${c.email}`))))),
    has(highlights) && el('ul', { class: 'highlights' }, highlights.map((h) => el('li', {}, h))));

  // Rotate the roles. With reduced motion, show all of them as still text.
  if (reducedMotion) {
    role.textContent = id.roles.join(' · ');
    return;
  }
  let index = 0;
  setInterval(() => {
    role.classList.add('out');
    setTimeout(() => {
      index = (index + 1) % id.roles.length;
      role.textContent = id.roles[index];
      role.classList.remove('out');
    }, 350);
  }, 2600);
}

function renderProjects(projects) {
  if (!has(projects)) return fill('projects', false);

  const order = ['ML', 'DL', 'NLP', 'Computer Vision'];
  const tags = [...new Set(projects.flatMap((p) => p.tags))]
    .sort((a, b) => order.indexOf(a) - order.indexOf(b));
  let activeTag = 'All';

  const search = el('input', { type: 'search', class: 'search', placeholder: 'Search projects', 'aria-label': 'Search projects' });
  const filters = el('div', { class: 'filters', role: 'group', 'aria-label': 'Filter projects' },
    ['All', ...tags].map((t) => el('button', { type: 'button', class: 'filter', 'aria-pressed': String(t === 'All') }, t)));
  const count = el('p', { class: 'status muted', role: 'status' });

  const cards = projects.map((p) => {
    const details = el('button', { type: 'button', class: 'btn primary small' }, 'View Details');
    details.addEventListener('click', () => openModal(p));
    const card = el('article', { class: 'card project' },
      p.image && el('figure', {},
        el('img', { src: p.image, alt: '', width: 640, height: 360, loading: 'lazy' }),
        el('figcaption', {}, 'Illustration, not a screenshot')),
      el('span', { class: 'domain' }, p.domain),
      el('h3', {}, p.title),
      el('p', {}, el('strong', {}, 'Problem: '), p.problem),
      el('p', { class: 'muted' }, el('strong', {}, 'Solution: '), p.solution),
      chips(p.stack),
      el('div', { class: 'links' }, details, projectLinks(p)));
    const text = [p.title, p.domain, p.problem, p.solution, ...p.stack, ...p.features].join(' ').toLowerCase();
    return { card, text, tags: p.tags };
  });

  function apply() {
    const query = search.value.trim().toLowerCase();
    let shown = 0;
    for (const item of cards) {
      const match = (activeTag === 'All' || item.tags.includes(activeTag)) && item.text.includes(query);
      item.card.hidden = !match;
      if (match) shown++;
    }
    count.textContent = shown ? `Showing ${shown} of ${cards.length} projects` : 'No projects match your search.';
  }

  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    activeTag = button.textContent;
    filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    apply();
  });
  search.addEventListener('input', apply);

  fill('projects', true, 'Featured Projects',
    el('div', { class: 'tools' }, filters, search),
    count,
    el('div', { class: 'grid three' }, cards.map((c) => c.card)));
  apply();
}

/* GitHub / Live Demo buttons appear only when a real URL is filled in the JSON. */
function projectLinks(p) {
  const links = p.links || {};
  return [['GitHub', links.github], ['Live Demo', links.demo]]
    .filter(([, url]) => url)
    .map(([label, url]) => el('a', { class: 'btn small', href: url, target: '_blank', rel: 'noopener noreferrer' }, label));
}

function openModal(p) {
  const modal = $('#modal');
  const opener = document.activeElement;
  const close = el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Close details' }, '✕');
  close.addEventListener('click', () => modal.close());
  const block = (title, body) => body && [el('h3', {}, title), body];

  modal.replaceChildren(...[
    el('div', { class: 'modal-head' }, el('h2', { id: 'modalTitle' }, p.title), close),
    el('p', { class: 'muted' }, p.domain),
    block('Problem', el('p', {}, p.problem)),
    block('Solution', el('p', {}, p.solution)),
    block('Features', el('ul', {}, p.features.map((f) => el('li', {}, f)))),
    block('Technology stack', chips(p.stack)),
    block('Evaluation', el('p', {}, p.evaluation)),
    block('My contribution', p.contribution && el('p', {}, p.contribution)),
    block('Limitations', p.limitations && el('p', {}, p.limitations))
  ].flat().filter(Boolean));

  // showModal() keeps keyboard focus inside the window and closes on Escape.
  modal.onclose = () => opener.focus();
  modal.showModal();
  modal.scrollTop = 0;
  close.focus();
}

function renderAbout(about) {
  if (!about) return fill('about', false);
  fill('about', true, 'About Me',
    el('div', { class: 'grid two' },
      el('div', {}, about.paragraphs.map((t) => el('p', {}, t)), chips(about.interests)),
      el('div', { class: 'about-side' },
        el('article', { class: 'card' }, el('h3', {}, about.approachTitle), el('p', {}, about.approach)),
        el('article', { class: 'card' }, el('h3', {}, about.goalTitle), el('p', {}, about.goal)))));
}

function renderSkills(skills) {
  fill('skills', has(skills), 'Skills',
    el('div', { class: 'grid three' }, (skills || []).map((s) =>
      el('article', { class: 'card' }, el('h3', {}, s.category), chips(s.items)))));
}

function renderInternships(list) {
  fill('internships', has(list), 'Internships',
    el('div', { class: 'timeline' }, (list || []).map((i) =>
      el('article', { class: 'card' },
        el('p', { class: 'date' }, i.duration),
        el('h3', {}, i.role),
        el('p', { class: 'muted' }, i.organization),
        el('ul', {}, i.points.map((t) => el('li', {}, t)))))));
}

function renderTraining(list) {
  fill('training', has(list), 'Training and Learning Journey',
    el('div', { class: 'grid' }, (list || []).map((t) =>
      el('article', { class: 'card training' },
        el('p', { class: 'date' }, t.category),
        el('h3', {}, t.provider),
        el('p', {}, t.program),
        el('p', { class: 'muted' }, t.note)))));
}

function renderEducation(list) {
  fill('education', has(list), 'Education',
    el('div', { class: 'grid three' }, (list || []).map((e) =>
      el('article', { class: 'card' },
        el('p', { class: 'date' }, e.year),
        el('h3', {}, e.degree),
        el('p', { class: 'muted' }, e.institution),
        el('p', {}, el('strong', {}, e.score))))));
}

function renderAchievements(certs, awards) {
  const box = (title, items) => has(items) &&
    el('article', { class: 'card' }, el('h3', {}, title), el('ul', {}, items.map((t) => el('li', {}, t))));
  fill('achievements', has(certs) || has(awards), 'Certifications and Achievements',
    el('div', { class: 'grid two' }, box('Certifications', certs), box('Achievements', awards)));
}

function renderContact(data) {
  const { contact: c, identity: id } = data;
  const status = el('p', { class: 'status', role: 'status' });
  const field = (label, name, type) => el('label', {}, label,
    type === 'textarea'
      ? el('textarea', { name, rows: 5, required: true })
      : el('input', { name, type, required: true, autocomplete: name === 'name' || name === 'email' ? name : 'off' }));

  const form = el('form', { class: 'card' },
    field('Name', 'name', 'text'),
    field('Email', 'email', 'email'),
    field('Subject', 'subject', 'text'),
    field('Message', 'message', 'textarea'),
    el('button', { type: 'submit', class: 'btn primary' }, c.formspreeEndpoint ? 'Send Message' : 'Open in Email App'),
    status);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const values = new FormData(form);

    if (!c.formspreeEndpoint) {
      const body = `${values.get('message')}\n\nFrom: ${values.get('name')} (${values.get('email')})`;
      window.location.href = `mailto:${c.email}?subject=${encodeURIComponent(values.get('subject'))}&body=${encodeURIComponent(body)}`;
      status.textContent = `Your message is not sent yet. Press Send in your email app. If nothing opened, email ${c.email}.`;
      return;
    }

    status.textContent = 'Sending…';
    try {
      const response = await fetch(c.formspreeEndpoint, { method: 'POST', body: values, headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(response.status);
      form.reset();
      status.textContent = 'Thank you. Your message was sent.';
    } catch {
      status.textContent = `The message could not be sent. Please email ${c.email}.`;
    }
  });

  const link = (href, text) => el('a', { href, target: href.startsWith('http') && '_blank', rel: 'noopener noreferrer' }, text);
  fill('contact', true, 'Contact',
    el('div', { class: 'grid two' },
      el('div', {},
        el('p', {}, c.text),
        el('ul', { class: 'contact-list' },
          el('li', {}, el('strong', {}, 'Email: '), link(`mailto:${c.email}`, c.email)),
          c.phone && el('li', {}, el('strong', {}, 'Phone: '), link(`tel:+91${c.phone}`, c.phone)),
          el('li', {}, el('strong', {}, 'GitHub: '), link(c.github, c.github.replace('https://', ''))),
          el('li', {}, el('strong', {}, 'LinkedIn: '), link(c.linkedin, 'Hima Harshitha Janjanam')),
          el('li', {}, el('strong', {}, 'Location: '), id.location)),
        resumeButton(id, 'btn')),
      form));
}

function renderFooter(data) {
  const { identity: id, contact: c } = data;
  const updated = new Date(`${data.lastUpdated}T00:00:00`)
    .toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#footer').append(
    el('p', {}, `© ${new Date().getFullYear()} ${id.name}`),
    el('p', {},
      el('a', { href: c.github, target: '_blank', rel: 'noopener noreferrer' }, 'GitHub'),
      el('a', { href: c.linkedin, target: '_blank', rel: 'noopener noreferrer' }, 'LinkedIn'),
      el('a', { href: `mailto:${c.email}` }, 'Email')),
    el('p', { class: 'muted' }, `Last updated: ${updated}`));
}

/* Public repositories from GitHub. If anything fails, nothing is shown. */
async function renderRepos(github) {
  if (!github || !github.showRepositories) return;
  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(github.username)}/repos?sort=updated&per_page=30`);
    if (!response.ok) return;
    const repos = (await response.json()).filter((r) => !r.fork && !r.private).slice(0, github.maxRepositories);
    if (!repos.length) return;
    $('#projects').append(el('div', { class: 'repos' },
      el('h3', {}, 'Public repositories on GitHub'),
      el('div', { class: 'grid three' }, repos.map((r) =>
        el('article', { class: 'card' },
          el('a', { href: r.html_url, target: '_blank', rel: 'noopener noreferrer' }, r.name),
          r.description && el('p', { class: 'muted' }, r.description),
          r.language && el('p', { class: 'date' }, r.language))))));
  } catch { /* offline or rate limited: keep the section hidden */ }
}

/* ---------- Page behaviour (works even if the JSON fails) ---------- */

function setupTheme() {
  const button = $('#themeBtn');
  const root = document.documentElement;
  const label = () => {
    const dark = root.dataset.theme === 'dark';
    button.textContent = dark ? '☀' : '☾';
    button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  };
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch { /* storage blocked */ }
    label();
  });
  label();
}

function setupMenu() {
  const button = $('#menuBtn');
  const menu = $('#menu');
  const set = (open) => {
    menu.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  button.addEventListener('click', () => set(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); button.focus(); }
  });
}

function setupScroll() {
  const toTop = $('#toTop');
  const links = [...document.querySelectorAll('.menu a')];
  const sections = links.map((a) => $(a.getAttribute('href'))).filter((s) => !s.hidden);

  function update() {
    toTop.hidden = window.scrollY < 500;
    let current = sections[0];
    for (const s of sections) if (s.getBoundingClientRect().top <= 120) current = s;
    // At the very bottom, highlight the last section.
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1];
    links.forEach((a) => {
      const active = a.getAttribute('href') === `#${current.id}`;
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));
  update();

  if (reducedMotion || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.05 });
  document.querySelectorAll('.section').forEach((s) => { s.classList.add('reveal'); observer.observe(s); });
}

async function init() {
  setupTheme();
  setupMenu();
  try {
    const response = await fetch('data/portfolio.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    renderHero(data);
    renderProjects(data.projects);
    renderAbout(data.about);
    renderSkills(data.skills);
    renderInternships(data.internships);
    renderTraining(data.training);
    renderEducation(data.education);
    renderAchievements(data.certifications, data.achievements);
    renderContact(data);
    renderFooter(data);
    setupScroll();
    renderRepos(data.github);

    // If the address has #section, jump there now that the content exists.
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch (error) {
    console.error(error);
    document.querySelectorAll('[data-section]').forEach((s) => { s.hidden = true; });
    const box = $('#loadError');
    box.hidden = false;
    box.append('Sorry, the portfolio content could not be loaded. Please refresh the page, or ',
      el('a', { href: 'assets/resume.pdf' }, 'open the résumé'), '.');
  }
}

init();

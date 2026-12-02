'use strict';
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('#nav-links');
function closeMenu() { menuButton.setAttribute('aria-expanded', 'false'); navLinks.classList.remove('is-open'); }
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navLinks.classList.toggle('is-open', open);
});
navLinks.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') { closeMenu(); menuButton.focus(); }
});
document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const papers = [...document.querySelectorAll('.paper-card')];
const searchInput = document.querySelector('#paper-search');
let activeFilter = 'all';
function applyPaperFilters() {
  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  let count = 0;
  papers.forEach(paper => {
    const matchesFilter = activeFilter === 'all' || paper.dataset.year === activeFilter || (activeFilter === 'first' && paper.dataset.first === 'true');
    const matchesQuery = !query || paper.textContent.toLowerCase().includes(query);
    const show = matchesFilter && matchesQuery;
    paper.hidden = !show;
    if (show) count++;
  });
  document.querySelector('#paper-count').textContent = `${count} PAPER${count === 1 ? '' : 'S'}`;
}
filterButtons.forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  filterButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  applyPaperFilters();
}));
if (searchInput) searchInput.addEventListener('input', applyPaperFilters);

// Scroll reveal: content is visible by default; JS adds the hidden state only when it can animate it.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-reveal');
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.paper-card, .timeline-item, .service-grid article, .section-heading, .stats > div')
    .forEach((el, i) => { el.classList.add('reveal'); el.style.transitionDelay = `${(i % 4) * 60}ms`; revealObserver.observe(el); });
}
const tabs = [...document.querySelectorAll('[data-topic]')];
function selectTopic(index) {
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
    document.querySelector(`#research-panel-${i}`).hidden = i !== index;
  });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTopic(index));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); selectTopic(next); tabs[next].focus(); }
  });
});
const navObserver = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    navLinks.querySelectorAll('a').forEach(link => {
      const current = link.hash === `#${entry.target.id}`;
      link.classList.toggle('active', current);
      if (current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
}, { rootMargin: '-15% 0px -65% 0px' });
document.querySelectorAll('main section[id]').forEach(section => navObserver.observe(section));

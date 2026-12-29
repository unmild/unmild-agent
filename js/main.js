(() => {
  'use strict';

  const compactLayout = window.matchMedia('(max-width: 850px)');
  const ordinaryClick = (event) => event.button === 0 && !event.altKey &&
    !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.defaultPrevented;

  const header = document.querySelector('.site-header');
  const menu = document.querySelector('.menu-toggle');
  const navigation = document.getElementById('site-navigation');

  if (header && menu && navigation) {
    function setMenu(open) {
      navigation.classList.toggle('is-open', open);
      menu.setAttribute('aria-expanded', String(open));
    }
    const menuIsOpen = () => menu.getAttribute('aria-expanded') === 'true';

    menu.addEventListener('click', () => setMenu(!menuIsOpen()));
    header.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !menuIsOpen()) return;
      event.preventDefault();
      setMenu(false);
      menu.focus();
    });
    header.addEventListener('focusout', (event) => {
      if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
    });
    document.addEventListener('click', (event) => {
      if (!header.contains(event.target) && menuIsOpen()) setMenu(false);
    });
    navigation.addEventListener('click', (event) => {
      if (!ordinaryClick(event) || !event.target.closest('a') || !menuIsOpen()) return;
      setMenu(false);
    });
    compactLayout.addEventListener('change', () => setMenu(false));
    header.classList.add('menu-ready');
    menu.hidden = false;
  }

  const explorer = document.querySelector('[data-explorer]');
  const rail = explorer?.querySelector('[data-rail]');

  if (rail) {
    const tabs = Array.from(rail.querySelectorAll('.feature-tab'));
    const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));

    if (tabs.length && panels.every((panel) => panel && explorer.contains(panel))) {
      function activate(index) {
        tabs.forEach((tab, position) => {
          const selected = position === index;
          tab.setAttribute('aria-selected', String(selected));
          tab.tabIndex = selected ? 0 : -1;
          panels[position].hidden = !selected;
        });
      }
      const panelFromHash = () => panels.findIndex((panel) => '#' + panel.id === location.hash);
      function setOrientation() {
        rail.setAttribute('aria-orientation', compactLayout.matches ? 'horizontal' : 'vertical');
      }

      tabs.forEach((tab, index) => {
        const panel = panels[index];
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', panel.id);
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
        panel.tabIndex = 0;
        tab.addEventListener('click', (event) => {
          if (!ordinaryClick(event)) return;
          event.preventDefault();
          activate(index);
        });
        tab.addEventListener('keydown', (event) => {
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          const next = compactLayout.matches ? 'ArrowRight' : 'ArrowDown';
          const previous = compactLayout.matches ? 'ArrowLeft' : 'ArrowUp';
          let target = index;
          if (event.key === next) target = (index + 1) % tabs.length;
          else if (event.key === previous) target = (index + tabs.length - 1) % tabs.length;
          else if (event.key === 'Home') target = 0;
          else if (event.key === 'End') target = tabs.length - 1;
          else if (event.key !== ' ' && event.key !== 'Enter') return;
          event.preventDefault();
          activate(target);
          tabs[target].focus();
        });
      });

      rail.setAttribute('role', 'tablist');
      setOrientation();
      compactLayout.addEventListener('change', setOrientation);
      activate(Math.max(panelFromHash(), 0));
      explorer.classList.add('interactive');

      window.addEventListener('hashchange', () => {
        const index = panelFromHash();
        if (index < 0) return;
        const wasHidden = panels[index].hidden;
        activate(index);
        if (wasHidden) panels[index].scrollIntoView({ block: 'start' });
      });
    }
  }

})();

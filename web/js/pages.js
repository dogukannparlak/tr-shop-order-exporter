// Yerel dosya kullanımında da çalışan adresler. Geçişler yüklenen siparişleri bellekte tutar.
(function (SD) {
  const { h, t } = SD;
  const routes = [
    { id: 'summary', label: 'summary' },
    { id: 'chart', label: 'chartPage', navLabel: 'chartNav' },
    { id: 'breakdowns', label: 'breakdownsPage' },
    { id: 'items', label: 'products' },
  ];

  SD.pages = function (nav, onNavigate, menuNavigation) {
    const makeLink = route => h('a', { href: '#' + route.id, 'data-text': route.navLabel || route.label }, t(route.navLabel || route.label));
    const entries = routes.map(route => ({
      ...route,
      panel: document.getElementById(route.id),
      link: makeLink(route),
      menuLink: makeLink(route),
    }));
    nav.replaceChildren(...entries.map(route => route.link));
    menuNavigation.replaceChildren(...entries.map(route => route.menuLink));
    let active = entries[0];

    function updateTitle() {
      document.title = `${t(active.label)} · ${t('brand')}`;
      entries.forEach(route => route.panel.setAttribute('aria-label', t(route.label)));
    }

    function sync(moveFocus = false) {
      active = entries.find(route => '#' + route.id === location.hash) || entries[0];
      for (const route of entries) {
        const current = route === active;
        route.panel.hidden = !current;
        route.link.setAttribute('aria-current', current ? 'page' : 'false');
        route.menuLink.setAttribute('aria-current', current ? 'page' : 'false');
      }
      updateTitle();
      onNavigate(active.id);
      if (moveFocus && active.panel.getClientRects().length) active.panel.focus();
    }

    window.addEventListener('hashchange', () => sync(true));
    return { sync, updateTitle };
  };
})(window.SD);

(() => {
  const config = Object.freeze({
    preferenceKey: 'tr-shop-preferences',
    defaults: { language: 'tr', theme: 'system' },
    languages: { tr: 'tr-TR', en: 'en-US' },
    themes: ['light', 'dark'],
    storeIds: ['hepsiburada', 'trendyol', 'trendyol-milla', 'amazon', 'temu'],
    index: 'index.html',
    options: 'options.html',
  });

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(config.preferenceKey)) || {}; } catch {}
  const preferences = {
    language: Object.hasOwn(config.languages, saved.language) ? saved.language : config.defaults.language,
    theme: config.themes.includes(saved.theme) ? saved.theme : config.defaults.theme,
  };
  const listeners = new Set();
  const locale = () => config.languages[preferences.language];
  const t = (key, values = {}) => {
    const messages = window.ShopMessages;
    const text = messages?.[preferences.language]?.[key] ?? messages?.tr?.[key] ?? key;
    return text.replace(/\{(\w+)\}/g, (slot, name) => values[name] ?? slot);
  };
  const isExtension = location.protocol === 'chrome-extension:';
  const localFile = path => new URL(path, location.href).href;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const currentTheme = () => preferences.theme === 'system'
    ? (systemTheme.matches ? 'dark' : 'light')
    : preferences.theme;

  function apply() {
    document.documentElement.lang = preferences.language;
    document.documentElement.dataset.theme = preferences.theme;
  }

  function set(key, value) {
    if (!(key === 'language' ? Object.hasOwn(config.languages, value) : key === 'theme' && config.themes.includes(value))) return;
    if (preferences[key] === value) return;
    preferences[key] = value;
    try { localStorage.setItem(config.preferenceKey, JSON.stringify(preferences)); } catch {}
    apply();
    listeners.forEach(fn => fn(key));
  }

  function translate() {
    document.querySelectorAll('[data-text]').forEach(el => { el.textContent = t(el.dataset.text); });
    document.querySelectorAll('[data-label]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.label)); });
  }

  const icons = {
    light: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5 19 19 M5 19l1.5-1.5 M17.5 6.5 19 5',
    dark: 'M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z',
  };

  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const path = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', icons[name]);
    svg.append(path);
    return svg;
  }

  function control(className = '') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = ['shell-button', className].filter(Boolean).join(' ');
    return button;
  }

  function mountMenu(page) {
    const button = control('shell-menu-button');
    for (let i = 0; i < 3; i++) {
      const line = document.createElement('span');
      line.setAttribute('aria-hidden', 'true');
      button.append(line);
    }
    const panel = document.createElement('nav');
    panel.id = 'shell-menu';
    panel.className = 'shell-menu view-nav';
    panel.dataset.label = 'navLabel';
    const menuNavigation = document.createElement('div');
    menuNavigation.className = 'shell-menu-pages';
    menuNavigation.hidden = true;
    const shortcut = isExtension ? document.createElement('a') : null;
    if (shortcut) {
      const fromSettings = page === 'settings';
      shortcut.className = 'shell-menu-shortcut';
      shortcut.href = localFile(fromSettings ? config.index : config.options);
      shortcut.dataset.text = fromSettings ? 'dashboard' : 'settings';
    }
    const sites = document.createElement('div');
    sites.className = 'shell-menu-sites';
    const { siteLink, socialLinks } = window.ShopLinks;
    sites.append(...['mainSite', 'aboutSite', 'portfolioProjects', 'contactSite', 'allLinks', 'sourceCode'].map(siteLink));
    const socials = socialLinks(['instagram', 'github', 'x']);
    socials.className = 'shell-menu-social';
    panel.append(...[menuNavigation, shortcut, sites, socials].filter(Boolean));
    button.setAttribute('aria-controls', panel.id);
    let open = false;
    function update() {
      const label = t(open ? 'closeMenu' : 'openMenu');
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-expanded', String(open));
      button.title = label;
      panel.hidden = !open;
    }
    function toggle(next) {
      open = next;
      update();
    }
    button.addEventListener('click', () => {
      toggle(!open);
      if (open) {
        const route = menuNavigation.firstElementChild;
        const firstLink = route?.getClientRects().length ? route : shortcut || sites.firstElementChild;
        firstLink?.focus();
      }
    });
    document.addEventListener('click', event => {
      if (!open) return;
      const link = event.target.closest('a');
      if (link && panel.contains(link)) {
        toggle(false);
        if (link.target === '_blank' || link.hash === location.hash) button.focus();
      } else if (!panel.contains(event.target) && !button.contains(event.target)) {
        toggle(false);
      }
    });
    document.addEventListener('keydown', event => {
      if (open && event.key === 'Escape' && button.getClientRects().length) {
        toggle(false);
        button.focus();
      }
    });
    window.addEventListener('hashchange', () => { if (open) toggle(false); });
    return { button, panel, menuNavigation, update };
  }

  function mount(page, navigation) {
    const header = document.querySelector('[data-shell-header]');
    const title = document.createElement('h1');
    title.dataset.text = page === 'dashboard' ? 'brand' : page === 'settings' ? 'settings' : 'launcherTitle';
    const controls = document.createElement('div');
    controls.className = 'preferences';
    const language = control();
    const theme = control();
    const menu = (navigation || page === 'settings') ? mountMenu(page) : null;
    const nextLanguage = () => preferences.language === 'tr' ? 'en' : 'tr';
    const nextTheme = () => currentTheme() === 'dark' ? 'light' : 'dark';
    language.addEventListener('click', () => set('language', nextLanguage()));
    theme.addEventListener('click', () => set('theme', nextTheme()));
    controls.append(...[language, theme, menu?.button].filter(Boolean));
    header.replaceChildren(...[title, navigation, controls, menu?.panel].filter(Boolean));
    const updateTheme = () => {
      const current = currentTheme();
      theme.title = t('switchTheme', { current: t(current), next: t(nextTheme()) });
      theme.setAttribute('aria-label', theme.title);
      theme.replaceChildren(icon(current));
    };
    const update = () => {
      document.title = t(page === 'dashboard' ? 'brand' : page === 'settings' ? 'settings' : 'launcherTitle');
      language.textContent = nextLanguage().toUpperCase();
      language.title = t('switchLanguage');
      language.setAttribute('aria-label', language.title);
      updateTheme();
      menu?.update();
      translate();
    };
    update();
    listeners.add(update);
    systemTheme.addEventListener('change', () => {
      if (preferences.theme === 'system') updateTheme();
    });
    return menu;
  }

  apply();
  window.ShopUI = { config, t, locale, set, mount, localFile, onChange: fn => listeners.add(fn), isExtension };
})();

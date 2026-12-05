(() => {
  const footer = document.querySelector('[data-shell-footer]');
  if (!footer) return;

  const { config, isExtension } = window.ShopUI;
  const { siteLink, socialLinks } = window.ShopLinks;
  const page = footer.dataset.shellFooter;

  const content = document.createElement('div');
  content.className = 'footer-content';
  const brand = document.createElement('div');
  brand.className = 'footer-brand';
  const author = 'Doğukan Parlak';
  const name = document.createElement('strong');
  name.textContent = author;
  const role = document.createElement('p');
  role.dataset.text = 'footerRole';
  brand.append(name, role);

  const navigation = document.createElement('nav');
  navigation.className = 'footer-links';
  navigation.dataset.label = 'footerNav';
  navigation.append(...['aboutSite', 'portfolioProjects', 'resumeSite', 'contactSite', 'downloadCv', 'allLinks'].map(siteLink));
  if (isExtension && page !== 'launcher') {
    const link = document.createElement('a');
    link.href = page === 'settings' ? config.index : config.options;
    link.dataset.text = page === 'settings' ? 'dashboard' : 'settings';
    navigation.append(link);
  }

  const socials = socialLinks(['instagram', 'github', 'x', 'linkedin', 'youtube', 'email']);
  socials.className = 'footer-social';
  content.append(brand, navigation, socials);

  const bottom = document.createElement('div');
  bottom.className = 'footer-bottom';
  const copyright = document.createElement('small');
  copyright.textContent = `© ${new Date().getFullYear()} ${author}`;
  const top = document.createElement('button');
  top.type = 'button';
  top.className = 'footer-top';
  top.dataset.label = 'scrollTop';
  top.addEventListener('click', () => {
    const heading = document.querySelector('[data-shell-header] h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  bottom.append(copyright, top);
  footer.replaceChildren(content, bottom);
})();

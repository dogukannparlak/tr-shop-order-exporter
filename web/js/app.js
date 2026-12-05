// Yerel ve uzantıya paketlenmiş panel aynı yükleme akışını kullanır.
(function (SD, ui) {
  const { h, t } = SD;
  const $ = id => document.getElementById(id);
  const createViews = () => Object.fromEntries(
    ['filters', 'summary', 'chart', 'breakdowns', 'items'].map(key => [
      key, SD.views[key]($(key), key === 'items' ? $('product-search') : undefined),
    ]),
  );
  let views;
  let activePage;
  let current = [[], []];
  let messages = [];
  let folderMessage = ['emptyPrivacy'];
  let saved = false;
  let reconnect = false;
  let busy = false;
  let demoActive = false;

  function renderStatus() {
    const [key, values] = folderMessage;
    $('folder-status').textContent = t(key, typeof values === 'function' ? values() : values);
    $('reconnect').hidden = !reconnect;
    $('reload').hidden = !saved || reconnect;
    $('pick-folder').classList.toggle('primary', $('dashboard').hidden && !reconnect);
    $('report').replaceChildren(...messages.map(({ type, key, values, skipped }) =>
      h('li', { class: type }, t(key, values), skipped ? ' · ' + t('skippedRows', { count: SD.fmtInt(skipped) }) : '')));
    $('diagnostics').hidden = !messages.length && !$('sources').childElementCount;
  }

  function report(lines) {
    messages = lines;
    renderStatus();
    if (messages.some(line => line.type === 'err')) $('diagnostics').open = true;
  }

  function setFolder(key, values) {
    folderMessage = [key, values];
    renderStatus();
  }

  function renderScope(filtered, stores) {
    const { state, sources, label } = SD.data;
    const selectedStores = state.stores.size ? stores.filter(store => state.stores.has(store)) : stores;
    const files = selectedStores.flatMap(store => [...sources[store].files.values()]
      .filter(file => file.enabled).map(file => file.name));
    const dates = filtered.map(item => item.date).filter(Boolean).sort();
    const first = dates[0];
    const last = dates.at(-1);
    const range = first ? first === last ? SD.fmtDate(first) : SD.fmtDate(first) + ' – ' + SD.fmtDate(last)
      : state.year === 'all' ? t('noDate') : state.year;
    const tag = (key, value, title = value) => h('li', { class: 'scope-tag', title },
      h('span', { class: 'muted' }, t(key)), h('strong', {}, value));
    const visibleFiles = files.slice(0, 2).join(', ');
    $('active-scope').replaceChildren(
      tag('date', range),
      tag('store', state.stores.size ? selectedStores.map(label).join(', ') || '—' : t('allStores')),
      tag('scopeFiles', (visibleFiles + (files.length > 2 ? ' ' + t('moreFiles', { n: SD.fmtInt(files.length - 2) }) : '')) || '—', files.join(', ')),
    );
  }

  function onData(filtered, all) {
    current = [filtered, all];
    const stores = SD.data.STORE_ORDER.filter(store => SD.data.sources[store]);
    const has = stores.length > 0;
    $('dashboard').hidden = !has;
    $('view-nav').hidden = !has;
    menuNavigation.hidden = !has;
    $('empty').hidden = has;
    $('onboarding').hidden = has;
    $('entry').classList.toggle('entry-compact', has);
    $('sources').replaceChildren(...stores.map(store => {
      const source = SD.data.sources[store];
      const activeFiles = [...source.files.values()].filter(file => file.enabled).map(file => file.name);
      return h('span', { class: `tag store-${store}`, title: activeFiles.join(', ') },
        t('sourceCount', { store: SD.data.label(store), count: SD.fmtInt(source.orders.length) }));
    }));
    $('clear-all').hidden = !stores.length;
    renderStatus();
    if (has) {
      renderScope(filtered, stores);
      views.filters(...current);
      renderPage();
    }
  }

  function renderPage() {
    $('product-search').hidden = activePage !== 'items';
    if (!$('dashboard').hidden) views[activePage](...current);
  }

  async function exclusive(fn) {
    if (busy) return;
    busy = true;
    const controls = ['pick-folder', 'reconnect', 'reload', 'upload', 'clear-all', 'demo'].map($);
    controls.forEach(button => { button.disabled = true; });
    try { await fn(); }
    catch (error) {
      if (error.name !== 'AbortError') report([{ type: 'err', key: 'folderError', values: { error: error.message } }]);
    } finally {
      busy = false;
      controls.forEach(button => { button.disabled = false; });
    }
  }

  async function importFiles(files, replace = false) {
    const fromDemo = demoActive;
    const lines = await SD.data.addFiles(files, { replace: replace || fromDemo });
    report(lines);
    const loaded = lines.some(line => line.key === 'importedFile');
    if (loaded && fromDemo) {
      demoActive = false;
      SD.data.set({ stores: new Set(), year: 'all', includeBad: true });
    }
    return loaded;
  }

  async function load(files) {
    if (!files.length) return;
    await exclusive(async () => {
      if (await importFiles(files)) setFolder('filesLoaded', () => ({
        count: SD.fmtInt(Object.values(SD.data.sources).reduce((total, source) => total + source.files.size, 0)),
      }));
    });
  }

  async function loadFolder(result) {
    if (!result) return;
    reconnect = false;
    if (!result.files.length) {
      setFolder('folderEmpty', { name: result.name });
      return;
    }
    setFolder('folderLoading');
    if (!await importFiles(result.files, true)) {
      setFolder(demoActive ? 'demoSource' : 'folderImportFailed', { name: result.name });
      return;
    }
    const at = new Date();
    const display = () => ({
      name: result.name,
      count: SD.fmtInt(result.files.length),
      time: at.toLocaleTimeString(ui.locale(), { hour: '2-digit', minute: '2-digit' }),
    });
    folderMessage = ['folderRead', display];
    renderStatus();
  }

  async function fromSaved() {
    const result = await SD.folder.fromSaved();
    if (!result) return;
    saved = true;
    reconnect = !!result.needsPermission;
    if (reconnect) { setFolder('folderSaved', { name: result.name }); return; }
    await loadFolder(result);
  }

  async function start() {
    const url = new URL(location.href);
    const token = ui.isExtension ? url.searchParams.get('import') : null;
    if (token) {
      const selection = await SD.folder.takeImport(token);
      url.searchParams.delete('import');
      history.replaceState(null, '', url.href);
      if (selection) {
        saved = selection.remembered;
        await loadFolder(selection);
      } else {
        setFolder('transferMissing');
      }
    } else {
      await fromSaved();
    }
  }

  const { menuNavigation } = ui.mount('dashboard', $('view-nav'));
  views = createViews();
  const pages = SD.pages($('view-nav'), id => {
    activePage = id;
    renderPage();
  }, menuNavigation);
  pages.sync();
  SD.data.onChange(onData);
  ui.onChange(key => {
    if (key === 'language') {
      views = createViews();
      SD.data.set({});
    }
    pages.updateTitle();
    renderStatus();
  });
  renderStatus();

  $('upload').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', event => {
    load([...event.target.files]);
    event.target.value = '';
  });
  $('clear-all').addEventListener('click', () => {
    demoActive = false;
    SD.data.clearAll();
    SD.data.set({ stores: new Set(), year: 'all', includeBad: true });
    setFolder('emptyPrivacy');
    report([]);
  });
  $('demo').addEventListener('click', () => exclusive(async () => {
    const lines = await SD.data.addFiles(SD.demoFiles(), { replace: true });
    demoActive = lines.some(line => line.key === 'importedFile');
    if (demoActive) setFolder('demoSource');
    report(lines);
  }));
  $('pick-folder').addEventListener('click', () => exclusive(async () => {
    const result = await SD.folder.pick();
    if (!result) return;
    saved = !!result.remembered;
    await loadFolder(result);
  }));
  $('reconnect').addEventListener('click', () => exclusive(async () => {
    const result = await SD.folder.reconnect();
    if (result) await loadFolder(result);
    else setFolder('folderAccess');
  }));
  $('reload').addEventListener('click', () => exclusive(fromSaved));

  let depth = 0;
  const areFiles = event => event.dataTransfer?.types.includes('Files');
  window.addEventListener('dragenter', event => {
    if (!areFiles(event)) return;
    event.preventDefault();
    depth++;
    document.body.classList.add('dragging');
  });
  window.addEventListener('dragleave', () => {
    if (--depth <= 0) { depth = 0; document.body.classList.remove('dragging'); }
  });
  window.addEventListener('dragover', event => { if (areFiles(event)) event.preventDefault(); });
  window.addEventListener('drop', event => {
    if (!areFiles(event)) return;
    event.preventDefault();
    depth = 0;
    document.body.classList.remove('dragging');
    load([...event.dataTransfer.files].filter(file => /\.json$/i.test(file.name)));
  });
  document.addEventListener('error', event => {
    if (event.target.tagName === 'IMG') event.target.classList.add('broken');
  }, true);
  exclusive(start);
})(window.SD, window.ShopUI);

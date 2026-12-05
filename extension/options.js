(() => {
  const ui = window.ShopUI;
  const { folder } = window.SD;
  const status = document.getElementById('options-status');
  const choose = document.getElementById('pick-and-open');
  const forget = document.getElementById('forget');
  let message = ['noFolder'];

  function show(key, values) {
    message = [key, values];
    status.textContent = ui.t(key, values);
  }

  async function showSaved(empty = 'noFolder') {
    const name = await folder.savedName();
    forget.hidden = !name;
    if (name) show('folderSaved', { name });
    else show(empty);
  }

  ui.mount('settings');
  ui.onChange(() => show(...message));
  showSaved();

  choose.addEventListener('click', async () => {
    choose.disabled = true;
    try {
      const selected = await folder.pick();
      if (!selected) return;
      forget.hidden = !selected.remembered && !await folder.savedName();
      if (!selected.files.length) { show('folderEmpty', { name: selected.name }); return; }
      const token = await folder.stageImport(selected);
      const url = new URL(ui.localFile(ui.config.index));
      url.searchParams.set('import', token);
      location.assign(url.href);
    } catch (error) {
      if (error.name !== 'AbortError') show('folderError', { error: error.message });
    } finally {
      choose.disabled = false;
    }
  });

  forget.addEventListener('click', async () => {
    try {
      await folder.forget();
      await showSaved('forgotFolder');
    } catch (error) {
      show('folderError', { error: error.message });
    }
  });
})();

export function selectRange(site, markup, css) {
  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent = css;
  root.innerHTML = markup;
  root.prepend(style);

  const dialog = root.querySelector('dialog');
  dialog.dataset.site = site.id;
  root.getElementById('range-title').textContent = `${site.name}: hangi siparişler indirilsin?`;
  const form = root.getElementById('range-form');
  const start = root.getElementById('start');
  const modes = [...form.querySelectorAll('[data-mode]')];
  const summary = root.getElementById('summary');
  const dateFields = root.getElementById('date-fields');
  const countField = root.getElementById('count-field');
  const from = root.getElementById('from');
  const to = root.getElementById('to');
  const last = root.getElementById('last');
  const dateFormat = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  let mode = 'all';

  function readRange() {
    const range = { months: null, from: null, to: null, last: null };
    if (mode === 'custom') {
      range.from = from.value || null;
      range.to = to.value || null;
      if (range.from && range.to && range.from > range.to) {
        [range.from, range.to] = [range.to, range.from];
      }
    } else if (mode === 'last') {
      range.last = last.valueAsNumber;
    } else if (mode !== 'all') {
      range.months = Number(mode);
    }
    return range;
  }

  function describeRange(range) {
    if (mode === 'all') return { text: 'Hesaptaki tüm siparişler indirilecek.' };
    if (mode === 'last') {
      return Number.isSafeInteger(range.last) && range.last > 0
        ? { text: `En yeni ${range.last} sipariş indirilecek.` }
        : { error: 'En az 1 sipariş seç.' };
    }
    if (mode === 'custom') {
      if (!range.from) return { error: 'Başlangıç tarihini seç.' };
      const today = new Date().toLocaleDateString('sv-SE');
      if (!range.to && range.from > today) return { error: 'Başlangıç tarihi bugünden sonra olamaz.' };
      const formatInput = value => dateFormat.format(new Date(`${value}T00:00:00`));
      return { text: `${formatInput(range.from)} – ${range.to ? formatInput(range.to) : 'bugün'} arası siparişler indirilecek.` };
    }
    const first = new Date();
    first.setMonth(first.getMonth() - range.months);
    return { text: `${dateFormat.format(first)} – bugün arası siparişler indirilecek.` };
  }

  function refreshRange() {
    const { text, error } = describeRange(readRange());
    dateFields.hidden = mode !== 'custom';
    countField.hidden = mode !== 'last';
    summary.textContent = error || text;
    start.disabled = Boolean(error);
  }

  for (const button of modes) {
    button.onclick = () => {
      mode = button.dataset.mode;
      for (const option of modes) option.setAttribute('aria-pressed', String(option === button));
      refreshRange();
    };
  }
  form.oninput = refreshRange;
  root.querySelector('.close').onclick = () => dialog.close();
  refreshRange();

  return new Promise(resolve => {
    dialog.addEventListener('close', () => {
      host.remove();
      resolve(null);
    }, { once: true });
    form.onsubmit = event => {
      event.preventDefault();
      const range = readRange();
      if (describeRange(range).error) return;
      resolve(range);
      dialog.close();
    };

    document.body.append(host);
    try {
      dialog.showModal();
    } catch (error) {
      host.remove();
      throw error;
    }
  });
}

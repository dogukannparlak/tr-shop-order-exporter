// Aylık toplam ve mağaza payları aynı ölçekte yığılır.
(function (SD) {
  const { h, t } = SD;
  const NS = 'http://www.w3.org/2000/svg';
  const resizeWatchers = new WeakMap();
  const s = (tag, attrs = {}) => {
    const el = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    return el;
  };
  const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

  function months(items, hideEmpty) {
    const grouped = new Map();
    for (const item of items) {
      const key = item.date?.slice(0, 7);
      if (!key || !/^\d{4}-(0[1-9]|1[0-2])$/.test(key)) continue;
      if (!grouped.has(key)) grouped.set(key, new Map());
      if (!SD.data.spent(item)) continue;
      const stores = grouped.get(key);
      if (!stores.has(item.store)) stores.set(item.store, { store: item.store, tl: 0, usd: 0, missing: 0, count: 0, orders: new Set() });
      const row = stores.get(item.store);
      row.tl += item.total;
      row.usd += item.usd ?? 0;
      row.missing += Number(item.usd == null);
      row.count++;
      row.orders.add(String(item.orderNo));
    }
    if (!grouped.size) return [];
    const keys = [...grouped.keys()].sort();
    const monthData = k => {
      const stores = grouped.get(k);
      const rows = SD.data.STORE_ORDER.flatMap(id => stores?.has(id) ? [stores.get(id)] : []);
      return { k, rows, tl: sum(rows, 'tl'), usd: sum(rows, 'usd'), count: sum(rows, 'count'), missing: sum(rows, 'missing') };
    };
    if (hideEmpty) return keys.map(monthData);
    const end = keys.at(-1);
    const out = [];
    let [year, month] = keys[0].split('-').map(Number);
    for (;;) {
      const k = `${year}-${String(month).padStart(2, '0')}`;
      out.push(monthData(k));
      if (k === end) return out;
      if (++month > 12) { month = 1; year++; }
    }
  }

  SD.views.chart = function (root) {
    let unit = 'tl', last = [], period, selected;
    const toggle = h('div', { class: 'chart-currency', role: 'group', 'aria-label': t('chartCurrency') },
      ['tl', 'usd'].map(u => h('button', {
        type: 'button', 'data-u': u, onclick: () => { unit = u; draw(last); },
      }, u === 'tl' ? 'TL' : t('usd'))));
    const hideEmpty = h('input', { type: 'checkbox', onchange: () => draw(last) });
    const monthFilter = h('label', { class: 'chart-month-filter' }, hideEmpty, t('chartHideEmptyMonths'));
    const legend = h('ul', { class: 'chart-legend' });
    const box = h('div', { id: 'month-chart', class: 'chart', tabindex: 0, 'aria-label': t('monthlyChart') });
    const note = h('p', { class: 'muted small chart-note' });
    const total = h('strong', { class: 'chart-total-value' });
    const selectedLabel = h('span', { class: 'muted small' });
    const selectedAmount = h('strong', { class: 'chart-selected-value' });
    const selectedMetric = h('div', { class: 'chart-metric chart-selected', hidden: true }, selectedLabel, selectedAmount);
    const metrics = h('div', { class: 'chart-metrics' },
      h('div', { class: 'chart-metric' }, h('span', { class: 'muted small' }, t('chartOverall')), total), selectedMetric);
    const details = h('aside', {
      id: 'month-breakdown', class: 'month-breakdown', 'aria-labelledby': 'month-heading',
      'aria-live': 'polite', tabindex: -1, hidden: true,
    });
    const arrow = (direction, label, character) => h('button', {
      class: 'chart-icon-button', type: 'button', 'aria-label': t(label), 'aria-controls': 'month-chart',
      onclick: () => {
        box.scrollLeft += direction * Math.max(28, box.clientWidth * .8);
        updateArrows();
      },
    }, h('span', { 'aria-hidden': 'true' }, character));
    const back = arrow(-1, 'chartEarlierMonths', '‹');
    const next = arrow(1, 'chartLaterMonths', '›');
    const nav = h('div', { class: 'chart-navigation', hidden: true }, back, next);
    const layout = h('div', { class: 'chart-layout' },
      h('div', { class: 'chart-main' }, legend, box, note), details);
    root.replaceChildren(h('div', { class: 'card-head chart-header' }, h('h2', {}, t('monthly')),
      h('div', { class: 'chart-actions' }, toggle, nav, monthFilter)), metrics, layout);

    function updateArrows() {
      const max = box.scrollWidth - box.clientWidth;
      nav.hidden = max <= 1;
      back.disabled = box.scrollLeft <= 1;
      next.disabled = box.scrollLeft >= max - 1;
    }
    box.addEventListener('scroll', updateArrows);
    resizeWatchers.get(root)?.disconnect();
    if (typeof ResizeObserver === 'function') {
      const watcher = new ResizeObserver(updateArrows);
      watcher.observe(box);
      resizeWatchers.set(root, watcher);
    }

    function format(row) {
      if (unit === 'tl') return SD.fmtTL(row.tl);
      if (row.count && row.missing === row.count) return '—';
      return (row.missing ? '≈ ' : '') + SD.fmtUSD(row.usd);
    }

    const dot = store => h('span', { class: `chart-dot store-${store}`, 'aria-hidden': 'true' });

    function showDetails(month, dismiss) {
      layout.classList.toggle('has-detail', Boolean(month));
      selectedMetric.hidden = !month;
      details.hidden = !month;
      if (!month) {
        details.replaceChildren();
        selectedLabel.textContent = selectedAmount.textContent = '';
        return;
      }
      selectedLabel.textContent = SD.fmtDate(month.k);
      selectedAmount.textContent = format(month);
      const orderCount = month.rows.reduce((total, row) => total + row.orders.size, 0);
      const counts = (orders, count) => t('chartRowCounts', { orders: SD.fmtInt(orders), count: SD.fmtInt(count) });
      const row = store => h('div', { class: 'month-row' },
        h('div', { class: 'month-row-label' }, dot(store.store),
          h('div', {}, h('strong', {}, SD.data.label(store.store)), h('div', { class: 'muted small' },
            counts(store.orders.size, store.count)))),
        h('strong', { class: 'month-amount' }, format(store)));
      const rows = [h('div', { class: 'month-header' },
        h('h3', { id: 'month-heading' }, SD.fmtDate(month.k)),
        h('button', { class: 'chart-icon-button', type: 'button', 'aria-label': t('close'), onclick: dismiss },
          h('span', { 'aria-hidden': 'true' }, '×'))),
        h('p', { class: 'muted small month-count' }, counts(orderCount, month.count)),
        ...month.rows.map(row)];
      if (unit === 'usd' && month.missing) {
        rows.push(h('p', { class: 'muted small' }, t('missingRates', { n: SD.fmtInt(month.missing) })));
      }
      details.replaceChildren(...rows);
    }

    function draw(items) {
      last = items;
      for (const button of toggle.children) button.setAttribute('aria-pressed', String(button.dataset.u === unit));
      const data = months(items, hideEmpty.checked);
      const spending = items.filter(SD.data.spent);
      total.textContent = spending.length ? format({
        tl: sum(spending, 'total'), usd: spending.reduce((n, item) => n + (item.usd ?? 0), 0),
        count: spending.length, missing: spending.filter(item => item.usd == null).length,
      }) : '—';
      const storeIds = new Set(data.flatMap(month => month.rows.map(row => row.store)));
      legend.replaceChildren(...SD.data.STORE_ORDER.filter(store => storeIds.has(store))
        .map(store => h('li', {}, dot(store), SD.data.label(store))));
      if (!data.length) {
        box.replaceChildren(h('p', { class: 'muted' }, t('noChart')));
        note.textContent = '';
        period = selected = undefined;
        showDetails();
        updateArrows();
        return;
      }
      const bounds = `${data[0].k}:${data.at(-1).k}:${data.length}`;
      const previousScroll = box.scrollLeft;
      const columns = new Map();
      const month = data.find(d => d.k === selected);
      selected = month?.k;

      function dismiss() {
        const previous = columns.get(selected);
        previous?.setAttribute('aria-pressed', 'false');
        selected = undefined;
        showDetails();
        updateArrows();
        previous?.focus();
      }
      showDetails(month, dismiss);

      const bw = Math.min(64, Math.max(28, Math.floor((box.clientWidth - 32) / data.length)));
      const H = 310, P = { l: 12, r: 16, t: 10, b: 96 };
      const W = P.l + P.r + data.length * bw;
      const axisY = H - P.b;
      const max = Math.max(0, ...data.map(month => month.rows.reduce((n, row) => n + Math.max(0, row[unit]), 0)));
      const min = Math.min(0, ...data.map(month => month.rows.reduce((n, row) => n + Math.min(0, row[unit]), 0)));
      const scale = (axisY - P.t) / (max - min || 1);
      const baseline = axisY + min * scale;
      const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'bars', role: 'group', 'aria-label': t('monthlyChart') });
      svg.append(s('line', { x1: P.l, x2: W - P.r, y1: baseline, y2: baseline, class: 'axis-rule' }));
      function activate(d, moveFocus = false) {
        selected = d.k;
        for (const [key, column] of columns) column.setAttribute('aria-pressed', String(key === selected));
        showDetails(d, dismiss);
        columns.get(selected)?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
        updateArrows();
        if (moveFocus) details.focus({ preventScroll: true });
      }

      data.forEach((d, i) => {
        const x = P.l + i * bw + bw / 2;
        const column = s('g', {
          class: 'month-column', role: 'button', tabindex: 0, 'aria-controls': 'month-breakdown',
          'aria-label': `${SD.fmtDate(d.k)} · ${t('chartTotal')} ${format(d)}`,
          'aria-pressed': String(selected === d.k),
        });
        column.addEventListener('click', () => activate(d));
        column.addEventListener('keydown', event => {
          if (!['Enter', ' '].includes(event.key)) return;
          event.preventDefault();
          activate(d, true);
        });
        columns.set(d.k, column);
        const title = s('title');
        title.textContent = `${SD.fmtDate(d.k)} · ${format(d)} · ${t('itemCount', { n: SD.fmtInt(d.count) })}`;
        column.append(title, s('rect', {
          x: x - bw * .46, y: P.t, width: bw * .92, height: H - P.t - 22, rx: 4,
          class: 'month-hit', 'aria-hidden': 'true',
        }));

        let positive = baseline, negative = baseline;
        for (const row of d.rows) {
          const height = Math.abs(row[unit]) * scale;
          if (!height) continue;
          const down = row[unit] < 0;
          const top = down ? negative : positive - height;
          column.append(s('rect', {
            x: x - bw * .33, y: top, width: bw * .66, height, class: `month-segment store-${row.store}`,
            'aria-hidden': 'true',
          }));
          if (down) negative += height;
          else positive = top;
        }
        const labelY = axisY + 10;
        const label = s('text', {
          x, y: labelY, 'text-anchor': 'end', class: 'axis axis-month',
          transform: `rotate(-70 ${x} ${labelY})`, 'aria-hidden': 'true',
        });
        label.textContent = SD.fmtMonthName(d.k);
        column.append(label);
        svg.append(column);
        if (i === 0 || d.k.slice(0, 4) !== data[i - 1].k.slice(0, 4)) {
          const year = s('text', { x: x - bw / 2, y: H - 8, class: 'axis axis-year', 'aria-hidden': 'true' });
          year.textContent = d.k.slice(0, 4);
          svg.append(year);
        }
      });
      const comparable = data.filter(d => d.count && (unit === 'tl' || d.missing < d.count));
      const peak = comparable.reduce((best, d) => !best || d[unit] > best[unit] ? d : best, null);
      box.replaceChildren(svg);
      note.textContent = peak
        ? t('peakMonth', { month: SD.fmtDate(peak.k), amount: format(peak) }) + ' · ' + t('chartPickMonth')
        : t('chartPickMonth');
      const selectedIndex = data.findIndex(d => d.k === selected);
      box.scrollLeft = period === bounds ? previousScroll
        : selectedIndex < 0 ? box.scrollWidth : P.l + (selectedIndex + .5) * bw - box.clientWidth / 2;
      period = bounds;
      updateArrows();
    }

    return draw;
  };
})(window.SD);

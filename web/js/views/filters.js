// Genel filtreler: mağaza çipleri, yıl, iade/iptal görünürlüğü. Tüm görünümleri etkiler.
(function (SD) {
  const { h, t } = SD;

  SD.views.filters = function (root) {
    return (_, all) => {
      const st = SD.data.state;
      const counts = {};
      for (const it of all) counts[it.store] = (counts[it.store] || 0) + 1;
      const years = [...new Set(all.map(i => i.year))].sort().reverse();

      const menu = h('fieldset', { id: 'store-files', class: 'file-group', hidden: true });
      let openButton;
      function closeFiles() {
        openButton?.setAttribute('aria-expanded', 'false');
        openButton = null;
        menu.hidden = true;
      }
      root.onkeydown = event => {
        if (event.key !== 'Escape' || !openButton) return;
        event.preventDefault();
        const button = openButton;
        closeFiles();
        button.focus();
      };
      root.onfocusout = event => {
        if (event.relatedTarget && !root.contains(event.relatedTarget)) closeFiles();
      };

      const chips = SD.data.STORE_ORDER.filter(s => SD.data.sources[s]).map(s => {
        const chip = h('button', {
          type: 'button', class: `chip store-${s}${st.stores.has(s) ? ' on' : ''}`,
          'data-store': s, 'aria-pressed': String(st.stores.has(s)),
          onclick: () => {
            const selected = new Set(st.stores);
            selected.has(s) ? selected.delete(s) : selected.add(s);
            SD.data.set({ stores: selected });
            root.querySelector(`[data-store="${s}"]`)?.focus();
          },
        },
          SD.data.label(s), h('span', { class: 'chip-n' }, SD.fmtInt(counts[s] || 0)));
        const files = SD.data.sources[s].files;
        if (!st.stores.has(s) || files.size < 2) return chip;
        const arrow = h('button', {
          type: 'button', class: 'file-arrow', 'data-file-arrow': s,
          'aria-expanded': 'false', 'aria-controls': 'store-files', 'aria-label': t('storeFiles', { store: SD.data.label(s) }),
          onclick: () => {
            const wasOpen = openButton === arrow;
            closeFiles();
            if (wasOpen) return;
            openButton = arrow;
            arrow.setAttribute('aria-expanded', 'true');
            menu.replaceChildren(h('legend', {}, t('storeFiles', { store: SD.data.label(s) })),
              ...[...files.values()].map(file => h('label', { class: 'file-choice' }, h('input', {
                type: 'checkbox', checked: file.enabled, onchange: event => {
                  closeFiles();
                  SD.data.selectFile(s, file.name, event.target.checked);
                  root.querySelector(`[data-file-arrow="${s}"]`)?.focus();
                },
              }), h('span', {}, file.name))));
            menu.hidden = false;
            menu.querySelector('input')?.focus();
          },
        }, h('span', { 'aria-hidden': 'true' }, '›'));
        return h('div', { class: 'store-chip-group' }, chip, arrow);
      });

      const year = h('select', {
        class: 'tb-select', 'aria-label': t('year'),
        onchange: e => { SD.data.set({ year: e.target.value }); root.querySelector('select')?.focus(); },
      }, h('option', { value: 'all' }, t('allOf', { label: t('year') })), years.map(y => h('option', { value: y, selected: y === st.year }, y)));

      const bad = h('label', { class: 'toggle' },
        h('input', { type: 'checkbox', checked: st.includeBad, onchange: e => {
          SD.data.set({ includeBad: e.target.checked });
          root.querySelector('.toggle input')?.focus();
        } }), t('showReturns'));
      const reset = st.stores.size || st.year !== 'all' || !st.includeBad
        ? h('button', { class: 'tb-btn', type: 'button', onclick: () => {
          SD.data.set({ year: 'all', stores: new Set(), includeBad: true });
          root.querySelector('select')?.focus();
        } }, t('clearFilters'))
        : null;

      root.replaceChildren(
        h('div', { class: 'chips' }, chips,
          st.stores.size ? h('button', { type: 'button', class: 'tb-btn', onclick: () => {
            SD.data.set({ stores: new Set() });
            root.querySelector('[data-store]')?.focus();
          } }, t('allStores')) : null),
        menu, h('div', { class: 'filter-row' }, year, bad, reset));
    };
  };
})(window.SD);

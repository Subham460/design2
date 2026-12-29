/* record.js — client-side search and filters for the weekly stock list and price list.
 * Works on top of fully server-rendered tables: without JS every row is still visible.
 */
(function () {
  'use strict';

  function normalise(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function fill(template, vars) {
    return String(template).replace(/\{(\w+)\}/g, function (match, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match;
    });
  }

  /* ---------------- Weekly stock ---------------- */
  var stockRoot = document.querySelector('[data-stock-root]');
  if (stockRoot) {
    var stockRows = Array.prototype.slice.call(stockRoot.querySelectorAll('[data-stock-row]'));
    var stockSearch = stockRoot.querySelector('[data-stock-search]');
    var stockTools = stockRoot.querySelector('[data-stock-tools]');
    var stockCount = stockRoot.querySelector('[data-stock-count]');
    var stockTableWrap = stockRoot.querySelector('.table-scroll');
    var stockEmpty = stockRoot.querySelector('[data-stock-empty]');
    var stockChips = Array.prototype.slice.call(stockRoot.querySelectorAll('[data-stock-status]'));
    var stockClears = Array.prototype.slice.call(stockRoot.querySelectorAll('[data-stock-clear]'));
    var stockClearTop = stockRoot.querySelector('.toolbar__meta [data-stock-clear]');
    var totalStock = stockRows.length;
    var emptyStockTemplate = stockEmpty ? stockEmpty.getAttribute('data-empty-template') || '' : '';
    stockRows.forEach(function (row) {
      row.setAttribute('data-search', normalise(row.getAttribute('data-search') || row.textContent));
    });
    var stockState = { status: 'all', query: '' };

    var applyStock = function () {
      var tokens = normalise(stockState.query).split(' ').filter(Boolean);
      var shown = 0;
      stockRows.forEach(function (row) {
        var haystack = row.getAttribute('data-search') || '';
        var matchesStatus = stockState.status === 'all' || row.getAttribute('data-status') === stockState.status;
        var matchesQuery = tokens.every(function (token) {
          return haystack.indexOf(token) !== -1;
        });
        var visible = matchesStatus && matchesQuery;
        row.hidden = !visible;
        if (visible) shown += 1;
      });
      var isFiltered = stockState.status !== 'all' || tokens.length > 0;
      if (stockCount) {
        stockCount.textContent = fill(stockCount.getAttribute('data-count-template') || '{shown} of {total}', {
          shown: shown,
          total: totalStock,
        });
      }
      if (stockEmpty) {
        stockEmpty.hidden = shown !== 0;
        var body = stockEmpty.querySelector('[data-empty-body]');
        if (body && emptyStockTemplate) body.textContent = fill(emptyStockTemplate, { total: totalStock });
      }
      if (stockTableWrap) stockTableWrap.hidden = shown === 0;
      if (stockClearTop) stockClearTop.hidden = !isFiltered;
      stockClears.forEach(function (btn) {
        if (btn !== stockClearTop) btn.hidden = shown !== 0;
      });
      stockChips.forEach(function (chip) {
        var active = chip.getAttribute('data-stock-status') === stockState.status;
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    };

    if (stockTools) stockTools.hidden = false;

    stockChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        stockState.status = chip.getAttribute('data-stock-status') || 'all';
        applyStock();
      });
    });

    if (stockSearch) {
      stockSearch.addEventListener('input', function () {
        stockState.query = stockSearch.value;
        applyStock();
      });
      stockSearch.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && stockSearch.value) {
          stockSearch.value = '';
          stockState.query = '';
          applyStock();
        }
      });
    }

    stockClears.forEach(function (btn) {
      btn.addEventListener('click', function () {
        stockState.status = 'all';
        stockState.query = '';
        if (stockSearch) stockSearch.value = '';
        applyStock();
        if (stockSearch) stockSearch.focus();
      });
    });

    applyStock();
  }

  /* ---------------- Hospital price list ---------------- */
  var priceRoot = document.querySelector('[data-price-root]');
  if (priceRoot) {
    var priceRows = Array.prototype.slice.call(priceRoot.querySelectorAll('[data-price-row]'));
    var priceSearch = priceRoot.querySelector('[data-price-search]');
    var priceTools = priceRoot.querySelector('[data-price-tools]');
    var priceCount = priceRoot.querySelector('[data-price-count]');
    var priceEmpty = priceRoot.querySelector('[data-price-empty]');
    var priceClears = Array.prototype.slice.call(priceRoot.querySelectorAll('[data-price-clear]'));
    var priceClearTop = priceRoot.querySelector('.toolbar__meta [data-price-clear]');
    var priceTableWrap = priceRoot.querySelector('.table-scroll');
    var priceHint = priceRoot.querySelector('[data-price-hint]');
    var totalPrices = priceRows.length;
    var priceState = { query: '' };
    priceRows.forEach(function (row) {
      row.setAttribute('data-search', normalise(row.getAttribute('data-search') || row.textContent));
    });

    var updatePriceHint = function () {
      if (!priceHint || !priceTableWrap) return;
      var scrollable = priceTableWrap.scrollWidth - priceTableWrap.clientWidth > 2;
      priceHint.hidden = !scrollable;
    };

    var applyPrice = function () {
      var tokens = normalise(priceState.query).split(' ').filter(Boolean);
      var shown = 0;
      priceRows.forEach(function (row) {
        var haystack = row.getAttribute('data-search') || '';
        var visible = tokens.every(function (token) {
          return haystack.indexOf(token) !== -1;
        });
        row.hidden = !visible;
        if (visible) shown += 1;
      });
      var isFiltered = tokens.length > 0;
      if (priceCount) {
        priceCount.textContent = fill(priceCount.getAttribute('data-count-template') || '{shown} of {total}', {
          shown: shown,
          total: totalPrices,
        });
      }
      if (priceEmpty) {
        priceEmpty.hidden = shown !== 0;
        var body = priceEmpty.querySelector('[data-empty-body]');
        if (body) {
          var emptyTemplate = priceEmpty.getAttribute('data-empty-template') || '';
          body.textContent = fill(emptyTemplate, { total: totalPrices });
        }
      }
      if (priceTableWrap) priceTableWrap.hidden = shown === 0;
      if (priceClearTop) priceClearTop.hidden = !isFiltered;
      priceClears.forEach(function (btn) {
        if (btn !== priceClearTop) btn.hidden = shown !== 0;
      });
      updatePriceHint();
    };

    if (priceTools) priceTools.hidden = false;

    if (priceSearch) {
      priceSearch.addEventListener('input', function () {
        priceState.query = priceSearch.value;
        applyPrice();
      });
      priceSearch.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && priceSearch.value) {
          priceSearch.value = '';
          priceState.query = '';
          applyPrice();
        }
      });
    }

    priceClears.forEach(function (btn) {
      btn.addEventListener('click', function () {
        priceState.query = '';
        if (priceSearch) priceSearch.value = '';
        applyPrice();
        if (priceSearch) priceSearch.focus();
      });
    });

    window.addEventListener('resize', updatePriceHint);
    applyPrice();
  }
})();

/*! 적금·예금 만기 실수령액 계산기 */
(function () {
  'use strict';
  const S = window.SC;
  if (!S) return;
  const { fmt } = S;
  const $ = (id) => document.getElementById(id);

  const TAX = { normal: 0.154, none: 0, prefer: 0.095 };

  /** 세전 이자 */
  function interestOf(kind, principal, rate, months, compound) {
    const i = rate / 12;
    if (months <= 0 || rate <= 0 || principal <= 0) return 0;
    if (kind === 'deposit') {
      return compound === 'monthly'
        ? principal * (Math.pow(1 + i, months) - 1)
        : principal * rate * months / 12;
    }
    // 적금: 매달 같은 금액 납입
    if (compound === 'monthly') {
      let sum = 0;
      for (let k = 1; k <= months; k++) sum += principal * (Math.pow(1 + i, k) - 1);
      return sum;
    }
    return principal * (rate / 12) * (months * (months + 1) / 2);
  }

  function render() {
    const kind = $('kind').value;
    const compound = $('compound').value;
    const principal = S.parseMan($('principal').value) * S.MAN;
    const rate = S.parseMan($('rate').value) / 100;
    const months = Math.max(0, Math.round(S.parseMan($('months').value)));

    const taxKey = $('tax').value;
    $('customTaxField').hidden = taxKey !== 'other';
    const taxRate = taxKey === 'other'
      ? Math.max(0, S.parseMan($('customTax').value) / 100)
      : TAX[taxKey];

    $('principalLabel').textContent = kind === 'deposit' ? '예치 금액' : '월 납입액';

    const totalPrincipal = kind === 'deposit' ? principal : principal * months;
    const interest = interestOf(kind, principal, rate, months, compound);
    const tax = S.floorUnit(interest * taxRate, 10);
    const after = Math.max(0, interest - tax);
    const maturity = totalPrincipal + after;

    S.text('maturity', fmt.wonPlain(maturity));
    S.text('principalOut', fmt.won(totalPrincipal));
    S.text('interestAfter', fmt.won(after));
    S.text('interestBefore', fmt.won(interest));
    S.text('taxAmount', '-' + fmt.wonPlain(tax) + '원');
    S.text('netYield', totalPrincipal > 0 ? fmt.pct(after / totalPrincipal, 2) : '0%');
    S.text('monthlyInterest', months > 0 ? fmt.won(after / months) : '0원');

    S.text('dPrincipal', fmt.won(totalPrincipal) + (kind === 'saving' ? ' (' + fmt.won(principal) + ' × ' + months + '개월)' : ''));
    S.text('dMethod', kind === 'deposit'
      ? (compound === 'monthly' ? '예금 · 월복리' : '예금 · 단리')
      : (compound === 'monthly' ? '적금 · 월복리' : '적금 · 단리'));
    S.text('dInterest', fmt.won(interest));
    S.text('dTaxRate', fmt.pct(taxRate, 2));
    S.text('dAfter', fmt.won(after));

    /* 세 방식 비교 */
    const rows = [
      { key: 'normal', tax: TAX.normal, taxEl: 'taxNormal', matEl: 'matNormal', rowEl: 'rowNormal' },
      { key: 'none', tax: TAX.none, taxEl: 'taxNone', matEl: 'matNone', rowEl: 'rowNone' },
      { key: 'prefer', tax: TAX.prefer, taxEl: 'taxPrefer', matEl: 'matPrefer', rowEl: 'rowPrefer' },
    ];
    rows.forEach(function (r) {
      const t = S.floorUnit(interest * r.tax, 10);
      S.text(r.taxEl, fmt.wonPlain(t));
      S.text(r.matEl, fmt.wonPlain(totalPrincipal + interest - t));
      const tr = $(r.rowEl);
      if (tr) tr.className = (taxKey === r.key) ? 'is-top' : '';
    });

    /* 같은 금리로 다른 상품이면 */
    let compare = '-';
    if (interest > 0 && months > 0) {
      if (kind === 'saving') {
        const dep = interestOf('deposit', totalPrincipal, rate, months, compound);
        compare = '예금 ' + fmt.wonPlain(dep) + ' (적금의 ' + (interest > 0 ? fmt.num(dep / interest, 1) : '0') + '배)';
      } else {
        const monthly = months > 0 ? totalPrincipal / months : 0;
        const sav = interestOf('saving', monthly, rate, months, compound);
        compare = '같은 돈을 매달 나눠 넣는 적금이면 ' + fmt.wonPlain(sav);
      }
    }
    S.text('dCompare', compare);
  }

  const form = $('savingsForm');
  if (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); render(); });
    ['kind', 'compound', 'principal', 'rate', 'months', 'tax', 'customTax'].forEach(function (id) {
      S.on($(id), 'input change', render);
    });
    render();
  }
})();

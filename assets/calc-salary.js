/*! 2026 연봉 실수령액 계산기 */
(function () {
  'use strict';
  const S = window.SC;
  if (!S) return;
  const { fmt } = S;
  const $ = (id) => document.getElementById(id);

  function render() {
    const annual = S.parseMan($('annual').value) * S.MAN;
    const dependents = Number($('dependents').value || 0);
    const meal = $('meal').checked;

    const r = S.payroll({ annual: annual, dependents: dependents, meal: meal });

    const monthlyPay = annual / 12;
    const insM = r.ins.total;
    const taxM = r.monthlyIncomeTax + r.monthlyLocalTax;
    const dedM = insM + taxM;
    const netM = Math.max(0, monthlyPay - dedM);
    const netY = Math.max(0, annual - (r.annualIns.total + r.decidedTax + r.localTax));

    S.text('takeHome', fmt.wonPlain(netM));
    S.text('grossMonthly', fmt.won(monthlyPay));
    S.text('takeHomeYear', fmt.won(netY));
    S.text('insMonthly', fmt.won(insM));
    S.text('taxMonthly', fmt.won(taxM));
    S.text('deductionMonthly', fmt.won(dedM));
    S.text('deductionRate', monthlyPay > 0 ? fmt.pct(dedM / monthlyPay, 1) : '0%');

    /* 공제 내역 표 */
    S.text('pPension', fmt.wonPlain(r.ins.pension));
    S.text('aPension', fmt.wonPlain(r.annualIns.pension));
    S.text('pHealth', fmt.wonPlain(r.ins.health));
    S.text('aHealth', fmt.wonPlain(r.annualIns.health));
    S.text('pLtc', fmt.wonPlain(r.ins.ltc));
    S.text('aLtc', fmt.wonPlain(r.annualIns.ltc));
    S.text('pEmp', fmt.wonPlain(r.ins.employment));
    S.text('aEmp', fmt.wonPlain(r.annualIns.employment));
    S.text('pIncome', fmt.wonPlain(r.monthlyIncomeTax));
    S.text('aIncome', fmt.wonPlain(r.decidedTax));
    S.text('pLocal', fmt.wonPlain(r.monthlyLocalTax));
    S.text('aLocal', fmt.wonPlain(r.localTax));
    S.text('pTotal', fmt.wonPlain(dedM));
    S.text('aTotal', fmt.wonPlain(r.annualIns.total + r.annualTax));
    S.text('pNet', fmt.wonPlain(netM));
    S.text('aNet', fmt.wonPlain(netY));

    /* 계산 과정 */
    S.text('cGross', fmt.won(r.totalGross));
    S.text('cEid', fmt.won(r.eid));
    S.text('cLabor', fmt.won(r.laborIncome));
    S.text('cBasic', fmt.won(r.basicDeduction));
    S.text('cPensionDed', fmt.won(r.annualIns.pension));
    S.text('cInsDed', fmt.won(r.annualIns.health + r.annualIns.ltc + r.annualIns.employment));
    S.text('cBase', fmt.won(r.taxBase));
    S.text('cRate', fmt.pct(r.bracket.rate) + ' (누진공제 ' + fmt.won(r.bracket.quick) + ')');
    S.text('cCalc', fmt.won(r.calculatedTax));
    S.text('cEarnedCredit', '-' + fmt.won(r.creditEarned).replace('원', ''));
    S.text('cStdCredit', '-' + fmt.won(r.standardCredit).replace('원', ''));
    S.text('cDecided', fmt.won(r.decidedTax));
    S.text('cLocal', fmt.won(r.localTax));
  }

  function buildTable() {
    const tbody = $('salaryTable') && $('salaryTable').querySelector('tbody');
    if (!tbody) return;
    const list = [2000, 3000, 4000, 5000, 6000, 8000, 10000];
    const rows = list.map(function (man) {
      const annual = man * S.MAN;
      const r = S.payroll({ annual: annual, dependents: 0, meal: true });
      const monthlyPay = annual / 12;
      const taxM = r.monthlyIncomeTax + r.monthlyLocalTax;
      const netM = monthlyPay - r.ins.total - taxM;
      return '<tr><td>' + fmt.num(man, 0) + '만원</td>' +
        '<td class="num">' + fmt.wonPlain(r.ins.total) + '</td>' +
        '<td class="num">' + fmt.wonPlain(taxM) + '</td>' +
        '<td class="num"><b>' + fmt.wonPlain(netM) + '</b></td></tr>';
    });
    tbody.innerHTML = rows.join('');
  }

  const form = $('salaryForm');
  if (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); render(); });
    ['annual', 'dependents', 'meal'].forEach(function (id) {
      S.on($(id), 'input change', render);
    });
    render();
  }
  buildTable();
})();

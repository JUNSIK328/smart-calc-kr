/*! 월세 세액공제 vs 현금영수증 소득공제 비교 계산기 (2026년 귀속) */
(function () {
  'use strict';
  const S = window.SC;
  if (!S) return;
  const { fmt } = S;
  const $ = (id) => document.getElementById(id);

  const RENT_LIMIT = 10000000; // 세액공제 대상 월세 한도 (연)

  function render() {
    const gross = S.parseMan($('gross').value) * S.MAN;
    const rentMonthly = S.parseMan($('rent').value) * S.MAN;
    const rentYear = rentMonthly * 12;
    const cardSpend = S.parseMan($('card').value) * S.MAN;
    const isOwner = $('owner').value === 'yes';
    const moveIn = $('moveIn').checked;
    const houseOk = $('houseOk').checked;

    /* ---------- A. 월세 세액공제 ---------- */
    const rate = gross <= 55000000 ? 0.17 : gross <= 80000000 ? 0.15 : 0;
    const creditBase = Math.min(rentYear, RENT_LIMIT);
    const unmet = [];
    if (!isOwner) unmet.push('무주택 세대주 아님');
    if (!moveIn) unmet.push('전입신고 주소 불일치');
    if (!houseOk) unmet.push('주택 규모·기준시가 초과');
    if (rate === 0) unmet.push('총급여 8,000만원 초과');
    const eligible = unmet.length === 0 && rentYear > 0;
    const creditRaw = eligible ? creditBase * rate : 0;

    const baseTax = S.payroll({ annual: gross, totalGrossMode: true });
    const withCredit = S.payroll({ annual: gross, totalGrossMode: true, extraTaxCredit: creditRaw });
    const creditSaving = Math.max(0,
      (baseTax.decidedTax + baseTax.localTax) - (withCredit.decidedTax + withCredit.localTax));

    /* ---------- B. 현금영수증(신용카드 등) 소득공제 ---------- */
    const threshold = gross * 0.25;
    const cardLimit = gross <= 70000000 ? 3000000 : 2500000;
    const otherCardDed = cardSpend > threshold
      ? Math.min(cardLimit, (cardSpend - threshold) * 0.15) // 카드 사용액은 신용카드(15%)로 가정
      : 0;
    const rentAbove = cardSpend >= threshold
      ? rentYear
      : Math.max(0, rentYear - (threshold - cardSpend));
    const withRentDed = Math.min(cardLimit, otherCardDed + rentAbove * 0.30);
    const incomeDed = Math.max(0, withRentDed - otherCardDed);

    const withDed = S.payroll({ annual: gross, totalGrossMode: true, extraIncomeDeduction: incomeDed });
    const cashSaving = Math.max(0,
      (baseTax.decidedTax + baseTax.localTax) - (withDed.decidedTax + withDed.localTax));

    const cashDedBase = rentAbove;

    /* ---------- 화면 반영 ---------- */
    S.text('creditSaving', fmt.won(creditSaving));
    S.text('cashSaving', fmt.won(cashSaving));
    S.text('tRate', eligible ? fmt.pct(rate, 0) : (rate > 0 ? fmt.pct(rate, 0) + ' (요건 미충족)' : '해당 없음'));
    S.text('tBase', eligible ? fmt.won(creditBase) : '—');
    S.text('tBaseCash', fmt.won(cashDedBase));
    S.text('tCredit', fmt.won(creditRaw));
    S.text('tDeduction', fmt.won(incomeDed));
    S.text('tSaving', fmt.won(creditSaving));
    S.text('tSavingCash', fmt.won(cashSaving));

    S.text('dRentYear', fmt.won(rentYear));
    S.text('dCreditBase', eligible ? fmt.won(creditBase) : '—');
    S.text('dEligible', eligible ? '충족' : '미충족 — ' + unmet.join(', '));
    S.text('dThreshold', fmt.won(threshold));
    S.text('dRentAbove', fmt.won(rentAbove));
    S.text('dLimit', fmt.won(cardLimit) + (gross <= 70000000 ? ' (총급여 7,000만원 이하)' : ' (총급여 7,000만원 초과)'));
    S.text('dMarginal', fmt.pct(S.bracketOf(baseTax.taxBase).rate, 0) + ' 구간 (과세표준 ' + fmt.won(baseTax.taxBase) + ')');

    /* 유리한 쪽 */
    let title, desc;
    if (rentYear <= 0) {
      title = '월세를 입력해 주세요';
      desc = '월세를 0원보다 크게 넣으면 두 공제를 비교합니다.';
    } else if (!eligible) {
      title = '세액공제 요건 미충족 → 현금영수증 소득공제';
      desc = unmet.join(', ') + '. 월세 세액공제는 받을 수 없으니 홈택스에서 월세 현금영수증을 신청하세요. 예상 절세액 ' + fmt.won(cashSaving) + '.';
    } else if (creditSaving >= cashSaving) {
      title = '월세 세액공제가 ' + fmt.won(creditSaving - cashSaving) + ' 더 유리합니다';
      desc = '세액공제 ' + fmt.won(creditSaving) + ' vs 현금영수증 ' + fmt.won(cashSaving) + '. 같은 월세로 둘 다 받을 수는 없으니 세액공제를 선택하세요.';
    } else {
      title = '현금영수증 소득공제가 ' + fmt.won(cashSaving - creditSaving) + ' 더 유리합니다';
      desc = '세액공제 ' + fmt.won(creditSaving) + ' vs 현금영수증 ' + fmt.won(cashSaving) + '.';
    }
    S.text('winnerTitle', title);
    S.text('winnerDesc', desc);

    S.paintBars([
      { label: '월세 세액공제', value: creditSaving, display: fmt.won(creditSaving) },
      { label: '현금영수증 소득공제', value: cashSaving, display: fmt.won(cashSaving) },
    ], $('bars'));

    /* 현금영수증이 0원인 이유 안내 */
    const note = $('cashNote');
    if (note) {
      if (cashSaving <= 0 && rentYear > 0) {
        note.hidden = false;
        note.textContent = '현금영수증 소득공제는 카드·현금영수증 사용액이 총급여의 25%(' + fmt.won(threshold) +
          ')를 넘어야 생깁니다. 그래서 지금 조건에서는 0원입니다. 위의 “월세를 뺀 카드·현금영수증 사용액”을 실제 금액으로 넣으면 달라집니다.';
      } else {
        note.hidden = true;
        note.textContent = '';
      }
    }
  }

  const form = $('rentForm');
  if (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); render(); });
    ['gross', 'rent', 'card', 'owner', 'moveIn', 'houseOk'].forEach(function (id) {
      S.on($(id), 'input change', render);
    });
    render();
  }
})();

/*! 전세 vs 월세(반전세) 주거비 비교 계산기 */
(function () {
  'use strict';
  const S = window.SC;
  if (!S) return;
  const { fmt } = S;
  const $ = (id) => document.getElementById(id);
  const num = (id) => S.parseMan($(id).value);

  function render() {
    const depA = num('depositA') * S.MAN;
    const loanA = Math.min(num('loanA') * S.MAN, depA);
    const rateA = num('rateA') / 100;
    const adminA = num('adminA') * S.MAN;

    const depB = num('depositB') * S.MAN;
    const rentB = num('rentB') * S.MAN;
    const loanB = Math.min(num('loanB') * S.MAN, depB);
    const rateB = num('rateB') / 100;
    const adminB = num('adminB') * S.MAN;

    const depRate = num('depRate') / 100;
    const years = Math.max(0.5, num('years') || 2);
    const creditYear = num('rentCredit') * S.MAN;
    const creditMonth = creditYear / 12;

    /* 월 비용 구성 */
    const loanCostA = loanA * rateA / 12;
    const depCostA = Math.max(0, depA - loanA) * depRate / 12;
    const totalA = loanCostA + depCostA + adminA;

    const loanCostB = loanB * rateB / 12;
    const depCostB = Math.max(0, depB - loanB) * depRate / 12;
    const totalB = loanCostB + depCostB + rentB + adminB - creditMonth;

    const diff = totalA - totalB; // 양수면 월세가 저렴
    const absDiff = Math.abs(diff);

    /* 화면 반영 */
    S.text('costA', fmt.won(totalA));
    S.text('costB', fmt.won(totalB));
    S.text('diffMonth', fmt.won(absDiff));
    S.text('diffTotal', fmt.won(absDiff * 12 * years));

    S.text('rowLoanA', fmt.wonPlain(loanCostA));
    S.text('rowLoanB', fmt.wonPlain(loanCostB));
    S.text('rowDepA', fmt.wonPlain(depCostA));
    S.text('rowDepB', fmt.wonPlain(depCostB));
    S.text('rowRentB', fmt.wonPlain(rentB));
    S.text('rowAdminA', fmt.wonPlain(adminA));
    S.text('rowAdminB', fmt.wonPlain(adminB));
    S.text('rowCreditB', creditMonth > 0 ? '−' + fmt.wonPlain(creditMonth) : '0');
    S.text('rowTotalA', fmt.wonPlain(totalA));
    S.text('rowTotalB', fmt.wonPlain(totalB));
    S.text('diffYear', fmt.won(absDiff * 12));
    S.text('myCashA', fmt.won(depA - loanA));
    S.text('myCashB', fmt.won(depB - loanB));

    if (totalA > 0 || totalB > 0) {
      if (Math.abs(diff) < 1000) {
        S.text('verdictTitle', '두 조건의 주거비가 거의 같습니다');
        S.text('verdictDesc', '대출금리·관리비·세액공제를 넣어 보며 차이를 확인하세요.');
      } else if (diff > 0) {
        S.text('verdictTitle', '월세가 월 ' + fmt.won(absDiff) + ' 저렴합니다');
        S.text('verdictDesc', years + '년 기준 ' + fmt.won(absDiff * 12 * years) + ' 차이입니다. 다만 전세는 목돈 ' +
          fmt.won(depA - loanA) + '이 묶이고, 월세는 목돈 ' + fmt.won(depB - loanB) + '만 필요합니다.');
      } else {
        S.text('verdictTitle', '전세가 월 ' + fmt.won(absDiff) + ' 저렴합니다');
        S.text('verdictDesc', years + '년 기준 ' + fmt.won(absDiff * 12 * years) + ' 차이입니다. 목돈 ' +
          fmt.won(depA - loanA) + '이 묶이는 대신, 매달 그만큼 덜 나가는 셈입니다.');
      }
    } else {
      S.text('verdictTitle', '조건을 입력해 주세요');
      S.text('verdictDesc', '보증금·월세·관리비를 넣으면 두 조건의 월 실질 주거비를 비교합니다.');
    }

    /* 전월세 전환율 */
    const gap = depA - depB;
    if (gap > 0 && rentB > 0) {
      const conv = (rentB * 12) / gap * 100;
      S.text('convRate', S.fmt.num(conv, 2) + '%');
    } else {
      S.text('convRate', '계산 불가 (전세보증금이 월세보증금보다 커야 합니다)');
    }

    /* 손익분기 월세 */
    const breakEven = totalA - (loanCostB + depCostB + adminB - creditMonth);
    S.text('breakEven', breakEven > 0 ? fmt.won(breakEven) : '계산 불가');

    S.paintBars([
      { label: '전세', value: totalA, display: fmt.won(totalA) + ' / 월' },
      { label: '월세', value: totalB, display: fmt.won(totalB) + ' / 월' },
    ], $('bars'));
  }

  const form = $('housingForm');
  if (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); render(); });
    ['depositA', 'loanA', 'rateA', 'adminA', 'depositB', 'rentB', 'loanB', 'rateB', 'adminB', 'depRate', 'years', 'rentCredit']
      .forEach(function (id) { S.on($(id), 'input change', render); });
    render();
  }
})();

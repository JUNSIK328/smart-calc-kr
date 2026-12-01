/*!
 * 스마트 계산기 — 공통 스크립트
 * 2026년 귀속 기준 (최종 확인 2026-12-01)
 * 모든 계산은 브라우저 안에서만 이루어지며 입력값은 어디로도 전송되지 않습니다.
 */
(function () {
  'use strict';

  const MAN = 10000;
  const nf = new Intl.NumberFormat('ko-KR');
  const nf1 = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 });
  const nf2 = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 });

  /* ---------------- 숫자·표시 도우미 ---------------- */
  const fmt = {
    won: (n) => nf.format(Math.round(n || 0)) + '원',
    wonPlain: (n) => nf.format(Math.round(n || 0)),
    man: (n) => nf.format(Math.round((n || 0) / MAN)) + '만원',
    num: (n, d) => (d === 1 ? nf1 : d === 2 ? nf2 : nf).format(n || 0),
    pct: (n, d) => (d === 1 ? nf1 : nf2).format((n || 0) * 100) + '%',
    eok: function (n) {
      const v = n || 0;
      if (v >= 100000000) return nf2.format(v / 100000000) + '억원';
      if (v >= MAN) return nf.format(Math.round(v / MAN)) + '만원';
      return nf.format(Math.round(v)) + '원';
    },
  };

  function floorUnit(n, unit) {
    if (!isFinite(n)) return 0;
    return Math.floor(n / unit) * unit;
  }

  /** "5,000" / "5000.5" / "" → 숫자(만원 단위 그대로) */
  function parseMan(raw) {
    if (raw === null || raw === undefined) return 0;
    const s = String(raw).replace(/[,\s원₩]/g, '').trim();
    if (!s) return 0;
    const v = Number(s);
    return isFinite(v) ? v : 0;
  }

  /* ---------------- 테마 ---------------- */
  function initTheme() {
    const root = document.documentElement;
    let saved = null;
    try { saved = localStorage.getItem('sc-theme'); } catch (e) {}
    if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);

    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      function sync() {
        const isDark = root.getAttribute('data-theme') === 'dark' ||
          (!root.getAttribute('data-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
        btn.textContent = isDark ? '☀' : '☾';
        btn.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
      }
      sync();
      btn.addEventListener('click', function () {
        const isDark = root.getAttribute('data-theme') === 'dark' ||
          (!root.getAttribute('data-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
        const next = isDark ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('sc-theme', next); } catch (e) {}
        sync();
      });
    });
  }

  /* ---------------- 현재 메뉴 표시 ---------------- */
  function initNav() {
    let path = location.pathname.replace(/index\.html$/, '');
    if (!path.endsWith('/')) path += '/';
    document.querySelectorAll('.nav a').forEach(function (a) {
      const href = a.getAttribute('href');
      if (!href) return;
      const abs = new URL(href, location.href).pathname.replace(/index\.html$/, '');
      const norm = abs.endsWith('/') ? abs : abs + '/';
      if (norm === path) a.setAttribute('aria-current', 'page');
    });
  }

  /* ---------------- 입력 도우미 ---------------- */
  /** 만원 단위 입력에 "= 3,000,000원" 힌트를 붙인다 */
  function initUnitHints() {
    document.querySelectorAll('input[data-unit="man"]').forEach(function (el) {
      const hint = el.closest('.field') && el.closest('.field').querySelector('.unit-hint');
      if (!hint) return;
      function update() {
        const v = parseMan(el.value);
        hint.textContent = v ? '= ' + fmt.won(v * MAN) : '';
      }
      el.addEventListener('input', update);
      update();
    });
  }

  /** 프리셋 칩: data-fill="5000" data-target="#annual" */
  function initChips() {
    document.querySelectorAll('.chip[data-target]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = document.querySelector(btn.getAttribute('data-target'));
        if (!target) return;
        target.value = btn.getAttribute('data-fill');
        target.dispatchEvent(new Event('input', { bubbles: true }));
        target.dispatchEvent(new Event('change', { bubbles: true }));
        target.focus({ preventScroll: true });
      });
    });
  }

  function on(el, events, fn) {
    if (!el) return;
    events.split(' ').forEach(function (ev) { el.addEventListener(ev, fn); });
  }

  function text(id, value) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.textContent = value;
  }

  function html(id, value) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.innerHTML = value;
  }

  /** 결과 복사 버튼 */
  function initCopy() {
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const src = document.getElementById(btn.getAttribute('data-copy'));
        if (!src) return;
        const txt = src.innerText.replace(/\n{2,}/g, '\n').trim();
        const done = function () {
          const old = btn.textContent;
          btn.textContent = '복사됨';
          setTimeout(function () { btn.textContent = old; }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(done, function () {});
        } else {
          const ta = document.createElement('textarea');
          ta.value = txt; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (e) {}
          document.body.removeChild(ta);
        }
      });
    });
  }

  /* =====================================================================
   * 2026년 근로소득 세금 엔진
   * 근거: 소득세법 제47조(근로소득공제), 제51조(인적공제), 제51조의3(연금보험료공제),
   *       제52조(특별소득공제: 건강·장기요양·고용보험료), 제55조(세율),
   *       제59조(근로소득세액공제), 제59조의4 제9항(표준세액공제 13만원)
   * 4대보험: 국민연금법 부칙(2026년 4.75%), 국민건강보험법 시행령(7.19%),
   *          노인장기요양보험법(0.9448%), 고용보험(실업급여 1.8% 중 근로자 0.9%)
   * ===================================================================== */
  const RATE = {
    pension: 0.0475,
    pensionMin: 410000,
    pensionMax: 6590000,
    health: 0.03595,
    ltcOfHealth: 0.9448 / 7.19,
    employment: 0.009,
    standardCredit: 130000,
    mealFreeMonthly: 200000,
  };

  const BRACKETS = [
    { upTo: 14000000, rate: 0.06, quick: 0 },
    { upTo: 50000000, rate: 0.15, quick: 1260000 },
    { upTo: 88000000, rate: 0.24, quick: 5760000 },
    { upTo: 150000000, rate: 0.35, quick: 15440000 },
    { upTo: 300000000, rate: 0.38, quick: 19940000 },
    { upTo: 500000000, rate: 0.40, quick: 25940000 },
    { upTo: 1000000000, rate: 0.42, quick: 35940000 },
    { upTo: Infinity, rate: 0.45, quick: 65940000 },
  ];

  /** 월 과세급여 → 4대보험 근로자 부담 (10원 미만 절사) */
  function insurance(monthlyTaxable) {
    const m = Math.max(0, monthlyTaxable);
    const rawPensionBase = Math.min(RATE.pensionMax, Math.max(RATE.pensionMin, m));
    const pensionBase = floorUnit(rawPensionBase, 1000); // 기준소득월액 천원 미만 절사
    const pension = floorUnit(pensionBase * RATE.pension, 10);
    const health = floorUnit(m * RATE.health, 10);
    const ltc = floorUnit(health * RATE.ltcOfHealth, 10);
    const employment = floorUnit(m * RATE.employment, 10);
    return {
      pensionBase: pensionBase,
      pension: pension,
      health: health,
      ltc: ltc,
      employment: employment,
      total: pension + health + ltc + employment,
    };
  }

  /** 총급여 → 근로소득공제 (한도 2,000만원) */
  function earnedIncomeDeduction(gross) {
    let d;
    if (gross <= 5000000) d = gross * 0.7;
    else if (gross <= 15000000) d = 3500000 + (gross - 5000000) * 0.4;
    else if (gross <= 45000000) d = 7500000 + (gross - 15000000) * 0.15;
    else if (gross <= 100000000) d = 12000000 + (gross - 45000000) * 0.05;
    else d = 14750000 + (gross - 100000000) * 0.02;
    return Math.min(d, 20000000);
  }

  /** 산출세액 → 근로소득세액공제 (총급여별 한도) */
  function earnedTaxCredit(calculatedTax, gross) {
    const raw = calculatedTax <= 1300000
      ? calculatedTax * 0.55
      : 715000 + (calculatedTax - 1300000) * 0.3;
    let limit;
    if (gross <= 33000000) limit = 740000;
    else if (gross <= 70000000) limit = Math.max(660000, 740000 - (gross - 33000000) * 0.008);
    else if (gross <= 120000000) limit = Math.max(500000, 660000 - (gross - 70000000) * 0.5);
    else limit = Math.max(200000, 500000 - (gross - 120000000) * 0.5);
    return Math.min(raw, limit);
  }

  function bracketOf(taxBase) {
    for (let i = 0; i < BRACKETS.length; i++) {
      if (taxBase <= BRACKETS[i].upTo) return BRACKETS[i];
    }
    return BRACKETS[BRACKETS.length - 1];
  }

  /**
   * 연봉(세전) 또는 총급여 → 세금·4대보험 상세
   * @param {object} o
   *  - annual: 세전 연간 금액(원). meal=true면 이 금액에 식대가 포함된 것으로 본다.
   *  - totalGrossMode: true면 annual을 이미 '총급여'(비과세 제외)로 본다.
   *  - dependents: 본인 외 부양가족 수(기본공제 1인당 150만원)
   *  - meal: 식대 월 20만원 비과세 적용 여부
   *  - extraIncomeDeduction: 추가 소득공제(원)
   *  - extraTaxCredit: 추가 세액공제(원)
   */
  function payroll(o) {
    const opt = o || {};
    const annual = Math.max(0, opt.annual || 0);
    const mealAnnual = opt.totalGrossMode ? 0 : (opt.meal ? RATE.mealFreeMonthly * 12 : 0);
    const totalGross = Math.max(0, annual - mealAnnual); // 총급여
    const monthlyGross = totalGross / 12;
    const ins = insurance(monthlyGross);
    const annualIns = {
      pension: ins.pension * 12,
      health: ins.health * 12,
      ltc: ins.ltc * 12,
      employment: ins.employment * 12,
      total: ins.total * 12,
    };

    const eid = earnedIncomeDeduction(totalGross);
    const laborIncome = Math.max(0, totalGross - eid);
    const dependents = Math.max(0, Math.round(opt.dependents || 0));
    const basicDeduction = 1500000 * (1 + dependents);
    const extraIncomeDeduction = Math.max(0, opt.extraIncomeDeduction || 0);

    let taxBase = laborIncome - basicDeduction - annualIns.pension - (annualIns.health + annualIns.ltc + annualIns.employment) - extraIncomeDeduction;
    taxBase = Math.max(0, taxBase);

    const br = bracketOf(taxBase);
    const calculatedTax = floorUnit(taxBase * br.rate - br.quick, 10);
    const creditEarned = earnedTaxCredit(calculatedTax, totalGross);
    const extraTaxCredit = Math.max(0, opt.extraTaxCredit || 0);
    const credits = creditEarned + RATE.standardCredit + extraTaxCredit;
    const decidedTax = Math.max(0, calculatedTax - credits);
    const localTax = floorUnit(decidedTax * 0.1, 10);

    const monthlyIncomeTax = Math.round(decidedTax / 12);
    const monthlyLocalTax = Math.round(localTax / 12);
    const monthlyTakeHome = monthlyGross - ins.total - monthlyIncomeTax - monthlyLocalTax;

    return {
      annual: annual,
      mealAnnual: mealAnnual,
      totalGross: totalGross,
      monthlyGross: monthlyGross,
      ins: ins,
      annualIns: annualIns,
      eid: eid,
      laborIncome: laborIncome,
      dependents: dependents,
      basicDeduction: basicDeduction,
      extraIncomeDeduction: extraIncomeDeduction,
      taxBase: taxBase,
      bracket: br,
      calculatedTax: calculatedTax,
      creditEarned: creditEarned,
      standardCredit: RATE.standardCredit,
      extraTaxCredit: extraTaxCredit,
      decidedTax: decidedTax,
      localTax: localTax,
      monthlyIncomeTax: monthlyIncomeTax,
      monthlyLocalTax: monthlyLocalTax,
      monthlyTakeHome: monthlyTakeHome,
      monthlyDeduction: ins.total + monthlyIncomeTax + monthlyLocalTax,
      annualTakeHome: totalGross + mealAnnual - (annualIns.total + decidedTax + localTax),
      annualTax: decidedTax + localTax,
    };
  }

  /* 막대 그래프 (비교용) */
  function paintBars(rows, container) {
    if (!container) return;
    const max = Math.max.apply(null, rows.map(function (r) { return r.value || 0; }).concat([1]));
    container.innerHTML = rows.map(function (r, i) {
      const w = (r.value || 0) > 0 ? Math.max(2, Math.round(((r.value || 0) / max) * 100)) : 0;
      return '<div class="bar-row">' +
        '<div class="bar-head"><span>' + r.label + '</span><b>' + r.display + '</b></div>' +
        '<div class="bar-track"><div class="bar-fill' + (i === 1 ? ' alt' : '') + '" style="width:' + w + '%"></div></div>' +
        '</div>';
    }).join('');
  }

  window.SC = {
    MAN: MAN, fmt: fmt, floorUnit: floorUnit, parseMan: parseMan,
    insurance: insurance, payroll: payroll, bracketOf: bracketOf, RATE: RATE,
    on: on, text: text, html: html, paintBars: paintBars,
  };

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initNav();
    initUnitHints();
    initChips();
    initCopy();
  });
})();

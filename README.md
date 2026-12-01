# 스마트 계산기 (smart-calc-kr)

직장인·자취생 필수 무료 계산기 4종. 순수 HTML/CSS/JS 정적 사이트라 빌드 도구가 필요 없고,
GitHub Pages에 그대로 올리면 됩니다(서버비 0원).

| 페이지 | 주소(배포 후) | 내용 |
| --- | --- | --- |
| 연봉 실수령액 | `/salary/` | 2026년 4대보험·근로소득세·지방소득세, 식대 20만원 비과세, 부양가족 수 |
| 월세 세액공제 | `/rent-credit/` | 세액공제 17%·15% vs 현금영수증 소득공제 30% 비교 |
| 전세 vs 월세 | `/jeonse-vs-monthly/` | 대출이자·보증금 기회비용·관리비 포함 월 실질 주거비 |
| 적금·예금 | `/savings/` | 단리·월복리, 이자소득세 15.4%, 비과세·세금우대 비교 |

## 배포 (3단계)

1. GitHub에서 **새 저장소**(Public)를 하나 만든다. 예: `smart-calc-kr`
2. 이 폴더를 그대로 push 한다.
   ```bash
   git init -b main
   git add -A
   git commit -m "스마트 계산기 4종"
   git remote add origin https://github.com/<아이디>/smart-calc-kr.git
   git push -u origin main
   ```
3. **Settings → Pages → Source: Deploy from a branch → main / (root)** 로 저장.
   몇 분 뒤 `https://<아이디>.github.io/smart-calc-kr/` 에서 열립니다.

배포 주소가 정해지면 아래를 한 번 실행해 canonical·OG·sitemap 주소를 맞춰 주세요.
```bash
./tools/set-site-url.sh https://<아이디>.github.io/smart-calc-kr
```

## 구조

```
index.html              허브
salary/ rent-credit/ jeonse-vs-monthly/ savings/   계산기 4개
assets/style.css        공통 UI (다크/라이트 자동 + 토글)
assets/app.js           공통 유틸 + 2026년 세금·4대보험 엔진
assets/calc-*.js        계산기별 로직
sitemap.xml robots.txt .nojekyll
tools/set-site-url.sh   배포 주소 일괄 치환
tools/make-images.py    OG 이미지·아이콘 재생성
```

## 요율·세법을 갱신할 때

- 4대보험 요율·상한: `assets/app.js`의 `RATE` 객체
- 세율·누진공제: `assets/app.js`의 `BRACKETS`
- 근로소득공제·근로소득세액공제: `assets/app.js`의 `earnedIncomeDeduction`, `earnedTaxCredit`
- 월세 공제율·한도: `assets/calc-rent.js`의 `rate` 계산부와 `RENT_LIMIT`
- 페이지의 기준일 표기(`2026-12-01`)와 `sitemap.xml`의 `lastmod`도 함께 바꾼다.

## 광고 넣기

각 페이지의 `<aside class="ad-slot">` 안에 애드센스 광고 단위 코드를 붙여넣으면 됩니다.
지금은 슬롯이 비어 있어 화면에 아무것도 그려지지 않습니다(자리만 비워 둔 상태).
애드센스 승인 전에는 `ads.txt`가 필요 없고, 승인 뒤 저장소 루트에 추가하면 됩니다.

## 주의

계산 결과는 입력값과 공개된 요율로 만든 참고값입니다. 실제 급여명세서·연말정산·금융상품 약관과
차이가 날 수 있으며 세무·금융·법률 자문이 아닙니다. 모든 계산은 브라우저에서만 이루어지고
입력값은 어디로도 전송되지 않습니다.

#!/usr/bin/env bash
# 배포 주소를 넣으면 canonical·OG·sitemap·robots의 __SITE_URL__ 자리표시자를 한 번에 바꿉니다.
# 사용 예:
#   ./tools/set-site-url.sh https://junsik328.github.io/smart-calc-kr
set -euo pipefail

if [ "$#" -ne 1 ]; then
  echo "사용법: ./tools/set-site-url.sh https://아이디.github.io/저장소이름"
  echo "       (저장소 루트로 배포하면 https://아이디.github.io/저장소이름, 사용자 페이지면 https://아이디.github.io)"
  exit 1
fi

URL="${1%/}"
case "$URL" in
  https://*) ;;
  *) echo "https:// 로 시작하는 주소를 넣어 주세요."; exit 1 ;;
esac

cd "$(dirname "$0")/.."

files=$(grep -rl 'https://__SITE_URL__' . --include='*.html' --include='*.xml' --include='*.txt' || true)
if [ -z "$files" ]; then
  echo "이미 모두 바뀐 것 같습니다. 현재 index.html의 canonical:"
  grep -m1 'rel="canonical"' index.html || true
  exit 0
fi

echo "$files" | while IFS= read -r f; do
  sed -i "s|https://__SITE_URL__|${URL}|g" "$f"
  echo "  · $f"
done

echo "완료. 확인:"
grep -m1 'rel="canonical"' index.html
grep -m1 '<loc>' sitemap.xml

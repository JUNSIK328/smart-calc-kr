#!/usr/bin/env python3
"""OG 이미지(1200x630)와 애플 터치 아이콘(180x180)을 만든다.
필요: pillow, Noto Sans CJK KR 폰트
실행: python3 tools/make-images.py
"""
from PIL import Image, ImageDraw, ImageFont
import os

FONT = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf"
FONT_B = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf"
if not os.path.exists(FONT_B):
    FONT_B = FONT

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def make_og(path):
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), (13, 18, 30))
    d = ImageDraw.Draw(img)
    top, bottom = (14, 20, 34), (24, 36, 74)
    for y in range(H):
        d.line([(0, y), (W, y)], fill=lerp(top, bottom, y / H))

    # 장식 원
    d.ellipse([880, -180, 1420, 360], fill=(38, 62, 130))
    d.ellipse([-260, 520, 160, 940], fill=(22, 33, 62))

    f_brand = ImageFont.truetype(FONT_B, 44)
    f_title = ImageFont.truetype(FONT_B, 76)
    f_sub = ImageFont.truetype(FONT, 34)
    f_chip = ImageFont.truetype(FONT, 27)
    f_small = ImageFont.truetype(FONT, 24)

    # 브랜드 마크
    d.rounded_rectangle([80, 74, 138, 132], radius=18, fill=(79, 116, 255))
    d.line([(94, 92), (124, 92)], fill="white", width=5)
    d.line([(94, 106), (112, 106)], fill="white", width=5)
    d.line([(94, 120), (104, 120)], fill="white", width=5)
    d.text((156, 84), "스마트 계산기", font=f_brand, fill=(255, 255, 255))

    d.text((80, 196), "월급·월세·저축,", font=f_title, fill=(255, 255, 255))
    d.text((80, 288), "숫자로 바로.", font=f_title, fill=(140, 170, 255))
    d.text((84, 400), "2026년 4대보험·세법 기준 · 회원가입 없이 무료", font=f_sub, fill=(176, 188, 210))

    chips = ["연봉 실수령액", "월세 세액공제", "전세 vs 월세", "적금·예금"]
    x = 84
    for c in chips:
        w = d.textlength(c, font=f_chip) + 40
        d.rounded_rectangle([x, 470, x + w, 522], radius=26, fill=(30, 44, 82))
        d.text((x + 20, 480), c, font=f_chip, fill=(206, 218, 240))
        x += w + 14

    d.text((84, 556), "smart-calc", font=f_small, fill=(110, 128, 160))
    img.save(path, "PNG", optimize=True)


def make_icon(path, size=180):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # 그라데이션 배경 (모서리 둥글게)
    grad = Image.new("RGB", (size, size), (47, 92, 246))
    gd = ImageDraw.Draw(grad)
    for y in range(size):
        gd.line([(0, y), (size, y)], fill=lerp((47, 92, 246), (109, 139, 255), y / size))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.25), fill=255)
    img.paste(grad, (0, 0), mask)

    s = size / 64
    d.line([(18 * s, 20 * s), (46 * s, 20 * s)], fill="white", width=int(4.5 * s))
    d.line([(18 * s, 32 * s), (31 * s, 32 * s)], fill="white", width=int(4.5 * s))
    d.line([(18 * s, 44 * s), (26 * s, 44 * s)], fill="white", width=int(4.5 * s))
    d.ellipse([35.5 * s, 33.5 * s, 50.5 * s, 48.5 * s], outline="white", width=int(4.5 * s))
    img.save(path, "PNG", optimize=True)


if __name__ == "__main__":
    make_og(os.path.join(HERE, "assets", "og.png"))
    make_icon(os.path.join(HERE, "assets", "icon-180.png"), 180)
    print("done:", os.path.join(HERE, "assets", "og.png"), os.path.join(HERE, "assets", "icon-180.png"))

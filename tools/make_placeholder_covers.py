#!/usr/bin/env python3
"""为尚无 PDF 的册生成朴素占位封面（不冒充课本封面），保证离线打包不因缺图失败。

下载到对应 PDF 后运行 tools/render_covers.py --force 即可用真封面覆盖。
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SIZES = (('hi', 1000, 80), ('lo', 480, 72), ('mid', 720, 82))
COLORS = {'物理': '#2f7bb5', '化学': '#6a58b0', '生物': '#3f8f5a', '地理': '#2f8f7a',
          '数学': '#1f93b8', '英语': '#c9822c'}


def font(size):
    for p in ('C:/Windows/Fonts/msyh.ttc', 'C:/Windows/Fonts/simhei.ttf'):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    books = json.loads((ROOT / 'src/content/books.json').read_text(encoding='utf-8'))
    made = []
    for bid, book in books.items():
        out = ROOT / 'public' / 'books' / bid
        if (out / 'hi' / '000.jpg').exists():
            continue
        title = book['title']
        subject = title.split(' ')[0]
        accent = COLORS.get(subject, '#7a6a4a')
        for sub, height, quality in SIZES:
            w = round(height * 0.707)
            im = Image.new('RGB', (w, height), '#f6f2e8')
            d = ImageDraw.Draw(im)
            d.rectangle([0, 0, w, round(height * 0.14)], fill=accent)
            d.rectangle([round(w * 0.08), round(height * 0.22), round(w * 0.92), round(height * 0.78)],
                        outline=accent, width=max(2, round(height * 0.004)))
            parts = title.split(' ')
            f1 = font(round(height * 0.075))
            f2 = font(round(height * 0.045))
            d.text((w / 2, height * 0.42), parts[0], fill=accent, font=f1, anchor='mm')
            sub_title = ' '.join(parts[1:]) if len(parts) > 1 else ''
            d.text((w / 2, height * 0.53), sub_title, fill='#3b444c', font=f2, anchor='mm')
            d.text((w / 2, height * 0.68), '人教版 · 封面待补', fill='#8a8578', font=f2, anchor='mm')
            folder = out / sub
            folder.mkdir(parents=True, exist_ok=True)
            im.save(folder / '000.jpg', quality=quality)
        made.append(bid)
    print(f'生成占位封面 {len(made)} 册: {", ".join(made)}')


if __name__ == '__main__':
    main()

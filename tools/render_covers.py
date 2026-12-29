#!/usr/bin/env python3
"""只渲染每册教材的第 0 页（封面）到 public/books/<id>/{hi,lo,mid}/000.jpg。

供离线单文件打包与书桌使用：离线包只内置封面，不内置整本书页；
书页图仍由 tools/render_pages.py 按需渲染。缺 PDF 的册会跳过并列出。
"""
import json
import sys
from pathlib import Path

import fitz

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pdf_paths import pdf_path

ROOT = Path(__file__).resolve().parent.parent
SIZES = (('hi', 1000, 80), ('lo', 480, 72), ('mid', 720, 82))


def main():
    force = '--force' in sys.argv
    books = json.loads((ROOT / 'src/content/books.json').read_text(encoding='utf-8'))
    ok, missing = [], []
    for bid in books:
        try:
            src = Path(pdf_path(bid))
        except Exception:
            missing.append((bid, 'not in pdf_paths'))
            continue
        if not src.is_file():
            missing.append((bid, 'PDF missing'))
            continue
        out = ROOT / 'public' / 'books' / bid
        with fitz.open(src) as doc:
            page = doc[0]
            for sub, height, quality in SIZES:
                d = out / sub
                d.mkdir(parents=True, exist_ok=True)
                target = d / '000.jpg'
                if not force and target.exists() and target.stat().st_size:
                    continue
                zoom = height / page.rect.height
                pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False)
                pix.save(target, jpg_quality=quality)
        ok.append(bid)
    print(f'封面已就绪 {len(ok)} / {len(books)} 册')
    for bid, why in missing:
        print(f'  跳过 {bid}: {why}')


if __name__ == '__main__':
    main()

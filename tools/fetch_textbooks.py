#!/usr/bin/env python3
"""从国家中小学智慧教育平台下载项目支持的 55 册人教版教材 PDF 到本机（仅个人学习使用）。

PDF 版权归人民教育出版社所有，平台页脚注明“仅供个人学习使用，未经授权不得另做他用”。
本脚本只把文件下载到本机 pdf/<科目>/人教版/（或 LIVEBOOK_PDF_DIR 指定的目录），
这些路径已被 .gitignore 排除，请勿把 PDF 或渲染出的书页图上传到 GitHub 等公开仓库。

用法（下载本身只用 Python 标准库，无需 pip 安装依赖）：
  python tools/fetch_textbooks.py --list                 # 列出 55 册与本机状态
  python tools/fetch_textbooks.py                        # 下载全部 55 册（已下载且字节数一致的自动跳过）
  python tools/fetch_textbooks.py wuli-hs1 huaxue-9s     # 只下载指定 book_id
  python tools/fetch_textbooks.py --subject 物理          # 按学科下载（物理/化学/地理/数学/英语）
  python tools/fetch_textbooks.py --render               # 下载后本地渲染书页贴图（需 pip install pymupdf）

关于平台登录凭据（Token）：
  部分教材的 PDF 对象在 CDN 私有桶上，未登录直接请求会返回 401/403。此时需要你自己账号的
  access_token + mac_key（按官方网页 UC SDK 规则生成 X-ND-AUTH 请求头）：
  1. 浏览器打开 https://basic.smartedu.cn/ 并登录，按 F12 打开“控制台（Console）”；
  2. 粘贴运行下面这段代码（只读取当前浏览器本地登录信息并在控制台打印）：
     (function(){const k=Object.keys(localStorage).find(x=>/^ND_UC_AUTH-[^&]+&[^&]+&token$/.test(x));if(!k)return console.error('请先登录');const d=JSON.parse(JSON.parse(localStorage.getItem(k)).value);console.log(JSON.stringify({access_token:d.access_token,mac_key:d.mac_key,diff:d.diff}));})();
  3. 用下面任一方式传给脚本（Token 只放内存，或存到系统用户目录 ~/.livebook_smartedu_token.json，
     绝不会写进项目目录）：
       python tools/fetch_textbooks.py --login              # 交互式粘贴 JSON（可选 --save-token 存到用户目录）
       python tools/fetch_textbooks.py --token-file a.json  # 从 JSON 文件读取（a.json 请放在仓库目录之外）
       环境变量 LIVEBOOK_SMARTEDU_TOKEN_JSON='{"access_token":...}' 也可直接使用。
  注意：登录凭据等同于你的账号凭证，请勿截图公开、请勿放进仓库目录或提交到 Git。
"""
import argparse
import base64
import concurrent.futures
import hashlib
import hmac
import json
import math
import os
import random
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from pdf_paths import BOOK_FILES, LIB  # noqa: E402

# book_id -> (平台资源 id, 期望 PDF 页数, 期望字节数)
# 页数与 README 教材表一致；字节数已与平台详情接口 ti_items 中的 source PDF ti_size 核对。
TEXTBOOKS = {
    "wuli-8s": ("e5618f17-c06e-4c4c-944e-0ee8ced25391", 170, 19970967),
    "wuli-8x": ("aec6de38-33d2-417a-bbdb-e39154a046a9", 131, 13733800),
    "wuli-9": ("ed5f6a59-0cc5-47e9-adc3-0033711700ea", 218, 26794457),
    "wuli-hs1": ("708256b6-6f06-4d14-89c7-4df16dfe3b81", 134, 12944482),
    "wuli-hs2": ("55baa3cc-156f-4358-8e28-bfa21a864450", 114, 12699093),
    "wuli-hs3": ("dcd8cc6b-5380-4008-a2d0-a061f24d34dd", 143, 14530590),
    "wuli-hsx1": ("346c3c04-1663-472c-849e-ff876dcf293f", 130, 11644106),
    "wuli-hsx2": ("2ee7d7fa-1920-4d37-a179-91d5fd59b8c1", 122, 12047352),
    "wuli-hsx3": ("2109c25c-2e52-4da3-8ab3-18cbe632ec11", 143, 13401617),
    "huaxue-9s": ("8c419b19-b3a9-4dbf-a8b4-546b7d337528", 199, 22372171),
    "huaxue-9x": ("1998204c-f017-4f49-9000-0ba0b93d2a4d", 127, 13874922),
    "huaxue-hs1": ("5cd19072-e40d-4a73-8580-7b7ada5d4005", 139, 14050385),
    "huaxue-hs2": ("07f7d663-a867-4eb6-ad39-03b55dbd4a65", 139, 12793174),
    "huaxue-hsx1": ("3502fe81-b23e-4f68-aa3d-7921e7932ec9", 139, 12241298),
    "huaxue-hsx2": ("b82cefe7-d631-4bde-baf9-352ca033cba4", 115, 18413188),
    "huaxue-hsx3": ("c561d8ee-7c06-4cb1-9a4d-e34036f02d53", 163, 22093382),
    "dili-7s": ("4d045a6b-46f3-42de-9c91-89bc443cbeff", 129, 20778461),
    "dili-7x": ("8bc3c0a8-5f4b-4d80-8427-e5d35a8669ac", 0, 52510706),
    "dili-8s": ("4e916d49-8495-4606-9a97-672ba6489eb8", 133, 79042897),
    "dili-8x": ("f02521c3-69db-4125-ab18-16e2232863ea", 118, 70688400),
    "dili-bx1": ("e2c5fb9c-9a73-4f1a-8fb5-10b1299c7f5c", 134, 25019190),
    "dili-bx2": ("8452d2cf-1a23-4656-84b9-26616cbd2eff", 134, 45273354),
    "dili-xb1": ("373d48bd-c1b4-4edd-b148-628713692ba3", 106, 26572152),
    "dili-xb2": ("db7e6c9c-44b3-4818-96c6-ce81dabb3cc7", 102, 30791105),
    "dili-xb3": ("f07377f5-2ced-4d59-a59d-fe3b37800ead", 126, 38774899),
    "shuxue-7s": ("540ac93d-67fc-4353-9e49-1ef20d02b5a4", 202, 19315640),
    "shuxue-8s": ("81264e9e-22bc-4289-8389-13b40433b5ba", 182, 16124406),
    "shuxue-8x": ("e91a6f80-2a9a-4452-a47e-b9ec164156ff", 206, 18713833),
    "shuxue-9s": ("937a48c1-de81-4cc6-91b2-617cd859de4b", 186, 17284611),
    "shuxue-7x": ("81d65033-4cb1-4cf0-ae27-8c367c537c30", 202, 28191405),
    "shuxue-9x": ("ab188631-292c-455e-8082-e09a0ab4001c", 0, 10269933),
    "shuxue-hs1": ("6e764703-6e5e-4ea3-9462-34652c2678ef", 270, 26138616),
    "shuxue-hs2": ("d296fc79-8d47-4b18-862c-6df49adc2ce0", 282, 27692063),
    "shuxue-hsx1": ("d0fd2c1f-6b4f-43f0-8229-de0a53b197df", 154, 16337580),
    "shuxue-hsx2": ("99c1fb5b-d1e0-4238-90b9-a573ab84bf08", 114, 13170114),
    "shuxue-hsx3": ("ffaba6c3-497d-47b0-b91a-784f43625507", 154, 19658839),

    "shengwu-7s": ("405270eb-9f00-4bba-b0f6-da863340625f", 146, 24752133),
    "shengwu-7x": ("75de4cf4-9cd3-4e70-8844-cb40ad7c318e", 143, 29414454),
    "shengwu-8s": ("5a29010d-b2f0-4bf0-9e05-e311168cd929", 130, 28093055),
    "shengwu-8x": ("f4e7eb1c-2a75-4bc5-8fb9-404a108e1b84", 106, 23769900),
    "shengwu-hs1": ("9d522562-b529-446c-9b5b-084812beee6e", 146, 20917108),
    "shengwu-hs2": ("f89f0368-11c8-4a21-a767-a9102c9ce872", 138, 23332265),
    "shengwu-hsx1": ("ec6ab12c-0b06-43a5-bf62-ee90b619f607", 123, 15993295),
    "shengwu-hsx2": ("825baab7-f0ea-4a90-9b4a-513f338e2484", 126, 22895437),
    "shengwu-hsx3": ("d12ff6b6-b6cd-444a-9749-4642aa350482", 130, 19976770),
    "yingyu-7s": ("a795a3b3-7150-e3ff-5eb8-d76684e53e3a", 138, 11928952),
    "yingyu-7x": ("f7a7eb5e-12dc-4c96-a4b8-219ca3bcee19", 130, 10027213),
    "yingyu-8s": ("453025ca-58bd-442e-8543-5ef5222d50c6", 150, 22550362),
    "yingyu-8x": ("467816b8-e76c-43fc-afc7-91638f97dba8", 154, 18531088),
    "yingyu-9s": ("7055a895-2dbd-8b3d-4988-6c357fe5dae1", 142, 22859697),
    "yingyu-hs1": ("8e62f140-1990-411e-8831-59a69bb53c1d", 138, 29051530),
    "yingyu-hs2": ("144425f4-87a0-4a3a-82b7-ea7be112856c", 126, 25780388),
    "yingyu-hs3": ("bf54b36f-4c75-4c91-8b9c-53ce15e4f903", 130, 28618503),
    "yingyu-hsx1": ("ec1adf40-7bf0-48a4-9902-89162f59277d", 130, 27428031),
    "yingyu-hsx2": ("0d537335-d02c-4774-85e2-7554c86fea7e", 134, 22824212),
    "yingyu-hsx3": ("671e59b0-608f-49c6-8f23-e076decf27e2", 130, 31230350),
    "yingyu-hsx4": ("5f0829b2-fc05-479b-a51e-47f871598eba", 130, 26738725),
}

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
NONCE_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
DETAIL_URL = "https://s-file-1.ykt.cbern.com.cn/zxx/ndrv2/resources/tch_material/details/{}.json"
TOKEN_CACHE = Path.home() / ".livebook_smartedu_token.json"

_print_lock = __import__("threading").Lock()


def log(msg):
    with _print_lock:
        print(msg, flush=True)


def pdf_target(book_id):
    subject, edition, name = BOOK_FILES[book_id]
    return LIB / subject / edition / f"{name}.pdf"


def label_of(book_id):
    subject, _, name = BOOK_FILES[book_id]
    return f"{subject} {name}"


def http_url(u):
    """把含中文/空格的原始 URL 转成 HTTP 请求可用的编码 URL；鉴权签名仍用原始 URL。"""
    p = urllib.parse.urlsplit(u)
    return urllib.parse.urlunsplit((p.scheme, p.netloc, urllib.parse.quote(p.path), p.query, p.fragment))


def build_nd_auth(raw_url, access_token, mac_key, diff=0, nonce=None, method="GET"):
    """按官网 UC SDK 规则生成 X-ND-AUTH：对未编码 path 做 HMAC-SHA256(mac_key)。"""
    p = urllib.parse.urlsplit(raw_url)
    relative = urllib.parse.unquote(p.path) + (f"?{p.query}" if p.query else "")
    if nonce is None:
        ts = int(time.time() * 1000) + int(diff or 0)
        suffix = "".join(NONCE_ALPHABET[math.ceil(35 * random.random())] for _ in range(8))
        nonce = f"{ts}:{suffix}"
    text = f"{nonce}\n{method.upper()}\n{relative}\n{p.hostname or ''}\n"
    mac = base64.b64encode(hmac.new(mac_key.encode("utf-8"), text.encode("utf-8"), hashlib.sha256).digest()).decode("ascii")
    return f'MAC id="{access_token}",nonce="{nonce}",mac="{mac}"'


def parse_credentials(raw):
    text = raw.strip()
    data = json.loads(text)
    if isinstance(data, str):
        data = json.loads(data)
    if isinstance(data, dict) and isinstance(data.get("value"), str):
        data = json.loads(data["value"])
    if not isinstance(data, dict):
        raise ValueError("登录凭据必须是 JSON 对象")
    at, mk = data.get("access_token"), data.get("mac_key")
    if not at or not mk:
        raise ValueError("登录凭据必须同时包含非空的 access_token 和 mac_key")
    diff = int(data.get("diff") or 0)
    return {"access_token": at.strip(), "mac_key": mk.strip(), "diff": diff}


def load_credentials(args):
    if args.no_auth:
        return None
    raw = None
    if args.token_file:
        raw = Path(args.token_file).read_text(encoding="utf-8-sig")
    elif os.environ.get("LIVEBOOK_SMARTEDU_TOKEN_JSON"):
        raw = os.environ["LIVEBOOK_SMARTEDU_TOKEN_JSON"]
    elif args.login or args.token_stdin:
        print("请粘贴登录凭据 JSON（含 access_token、mac_key、diff），粘贴后按回车：", flush=True)
        raw = sys.stdin.readline()
    elif TOKEN_CACHE.is_file():
        try:
            return parse_credentials(TOKEN_CACHE.read_text(encoding="utf-8"))
        except Exception:
            pass
    if raw:
        cred = parse_credentials(raw)
        if args.save_token:
            TOKEN_CACHE.write_text(json.dumps(cred, ensure_ascii=False, indent=2), encoding="utf-8")
            try:
                os.chmod(TOKEN_CACHE, 0o600)
            except OSError:
                pass
            print(f"凭据已保存到 {TOKEN_CACHE}（位于用户目录，不在项目仓库内）")
        return cred
    return None


def fetch_source_urls(rid):
    """从公开详情 JSON 解析 PDF 的公开地址与私有地址。"""
    req = urllib.request.Request(DETAIL_URL.format(rid), headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        d = json.loads(r.read().decode("utf-8"))
    ti = next((x for x in d.get("ti_items", []) if x.get("ti_format") == "pdf"), None)
    if not ti:
        raise RuntimeError("详情接口中未找到 PDF 文件项")
    raw_list = []
    if ti.get("ti_storage"):
        raw_list.append(ti["ti_storage"].replace("cs_path:${ref-path}", "https://r1-ndr-private.ykt.cbern.com.cn"))
    raw_list += [u for u in (ti.get("ti_storages") or []) if u]
    priv = next((u for u in raw_list if "-ndr-private." in u), None) or raw_list[0].replace("-ndr.", "-ndr-private.")
    pubs = [u.replace("-ndr-private.", "-ndr.") for u in raw_list]
    return pubs, priv


def request_headers(url_enc, raw_for_sign, cred, auth_url=None):
    h = {"User-Agent": UA, "Origin": "https://basic.smartedu.cn", "Referer": "https://basic.smartedu.cn/"}
    if cred:
        h["Authorization"] = f"Bearer {cred['access_token']}"
        h["X-ND-AUTH"] = build_nd_auth(auth_url or raw_for_sign, cred["access_token"], cred["mac_key"], cred["diff"])
    return h


def stream_download(url_enc, raw_sign, cred, part_path, expected_size, timeout=60):
    req = urllib.request.Request(url_enc, headers=request_headers(url_enc, raw_sign, cred))
    total = 0
    with urllib.request.urlopen(req, timeout=timeout) as r, open(part_path, "wb") as f:
        head = r.read(4)
        if head != b"%PDF":
            raise RuntimeError(f"返回内容不是 PDF（前 4 字节 {head!r}）")
        f.write(head)
        total += 4
        while True:
            chunk = r.read(256 * 1024)
            if not chunk:
                break
            f.write(chunk)
            total += len(chunk)
    if expected_size and total != expected_size:
        raise RuntimeError(f"下载字节数不符：{total} != 预期 {expected_size}")
    return total


def process_one(book_id, cred, force=False):
    rid, pages, size = TEXTBOOKS[book_id]
    target = pdf_target(book_id)
    label = f"{book_id}（{label_of(book_id)}）"
    if target.is_file() and target.stat().st_size == size and not force:
        return book_id, "skip", f"{label} 已存在且大小一致，跳过"
    if target.exists() and target.stat().st_size != size and not force:
        return book_id, "conflict", (
            f"{label} 本机已有文件但字节数不符（{target.stat().st_size} != {size}），可能版本不同；"
            f"确认替换请加 --force：{target}"
        )

    pubs, priv = fetch_source_urls(rid)
    attempts = []
    if cred:
        attempts.append(("登录鉴权(私有CDN)", priv, cred))
    for u in pubs[:2]:
        attempts.append(("免登录公开CDN", u, None))
    if cred:
        # 公开地址也尝试带鉴权兜底
        attempts.append(("登录鉴权兜底", pubs[0], cred))

    last_err = None
    target.parent.mkdir(parents=True, exist_ok=True)
    part_path = target.with_suffix(target.suffix + ".part")
    for tag, raw_u, use_cred in attempts:
        url_enc = http_url(raw_u)
        for retry in range(2):
            try:
                # 私有 CDN 签名必须按原始私有 URL；公开 CDN 不带鉴权
                stream_download(url_enc, raw_u, use_cred, part_path, size)
                os.replace(part_path, target)
                return book_id, "ok", f"{label} 下载完成（{size / 1048576:.1f} MB，{pages} 页，{tag}）-> {target}"
            except urllib.error.HTTPError as e:
                last_err = f"{tag} HTTP {e.code}"
                try:
                    e.close()
                except Exception:
                    pass
                if e.code in (401, 403):
                    break  # 鉴权问题重试无意义，直接换下一种地址
            except Exception as e:
                last_err = f"{tag} {type(e).__name__}: {e}"
            if retry == 0:
                time.sleep(1.5)

    if part_path.exists():
        try:
            part_path.unlink()
        except OSError:
            pass
    hint = ""
    if not cred and ("401" in str(last_err) or "403" in str(last_err)):
        hint = "（该册 PDF 需登录后下载，请加 --login 粘贴 Token JSON 后重跑本命令）"
    return book_id, "fail", f"{label} 下载失败：{last_err}{hint}"


def select_books(args):
    ids = list(TEXTBOOKS.keys())
    chosen = set(ids)
    if args.subject:
        bad = [s for s in args.subject if s not in ("物理", "化学", "地理", "数学", "英语")]
        if bad:
            raise SystemExit(f"未知学科：{', '.join(bad)}（可选：物理、化学、地理、数学、英语）")
        chosen = {b for b in ids if BOOK_FILES[b][0] in set(args.subject)}
    for item in args.books:
        if item in TEXTBOOKS:
            chosen.add(item)
        elif item in ("物理", "化学", "地理", "数学", "英语"):
            chosen |= {b for b in ids if BOOK_FILES[b][0] == item}
        else:
            raise SystemExit(f"未知教材 id 或学科：{item}（用 --list 查看全部 40 个 id）")
    if args.books and not args.subject:
        # 位置参数给定时只取位置参数指定的册/学科，而不是并集
        chosen = set()
        for item in args.books:
            if item in TEXTBOOKS:
                chosen.add(item)
            else:
                chosen |= {b for b in ids if BOOK_FILES[b][0] == item}
    return [b for b in ids if b in chosen]


def main():
    ap = argparse.ArgumentParser(description="从国家中小学智慧教育平台下载 55 册人教版教材 PDF 到本机（仅供个人学习）")
    ap.add_argument("books", nargs="*", help="book_id（如 wuli-hs1）或学科名（如 物理）；不填默认全部 55 册")
    ap.add_argument("--subject", action="append", help="按学科筛选下载（可重复）")
    ap.add_argument("--list", action="store_true", help="列出全部 33 册与本机下载状态后退出")
    ap.add_argument("--jobs", type=int, default=3, help="并发下载数，默认 3")
    ap.add_argument("--force", action="store_true", help="忽略已有同名 PDF 强制重新下载")
    ap.add_argument("--render", action="store_true", help="下载完成后调用 tools/render_pages.py 渲染书页贴图（需 pymupdf）")
    ap.add_argument("--login", action="store_true", help="交互式粘贴登录凭据 JSON 后下载需鉴权的教材")
    ap.add_argument("--token-stdin", action="store_true", help="从标准输入第一行读取 Token JSON（用于管道）")
    ap.add_argument("--token-file", help="从 JSON 文件读取登录凭据（access_token/mac_key/diff）")
    ap.add_argument("--save-token", action="store_true", help="将凭据保存到用户目录 ~/.livebook_smartedu_token.json 方便复用")
    ap.add_argument("--no-auth", action="store_true", help="忽略已保存/环境变量中的凭据，只用免登录方式")
    args = ap.parse_args()

    if args.list:
        for b in TEXTBOOKS:
            t = pdf_target(b)
            _, pages, size = TEXTBOOKS[b]
            if t.is_file() and t.stat().st_size == size:
                st = "已下载"
            elif t.exists():
                st = "大小不符"
            else:
                st = "未下载"
            print(f"{b:<14} {label_of(b):<20} {pages:>4} 页  {size/1048576:>5.1f} MB  [{st}]")
        print(f"\n保存目录：{LIB}（仅本机使用，版权归人民教育出版社，请勿上传公开仓库）")
        return

    ids = select_books(args)
    cred = load_credentials(args)
    if not cred:
        print("未提供登录凭据：将先尝试免登录公开 CDN 下载；遇 401/403 的册会跳过并提示如何加 --login。")
    print(f"准备处理 {len(ids)} 册，保存到：{LIB}")
    print("提示：教材 PDF 版权归出版社，页脚注明“仅供个人学习使用，未经授权不得另做他用”，请勿上传 GitHub。")

    results = {"ok": [], "skip": [], "fail": [], "conflict": []}
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, args.jobs)) as ex:
        futs = {ex.submit(process_one, b, cred, args.force): b for b in ids}
        for fut in concurrent.futures.as_completed(futs):
            try:
                bid, status, msg = fut.result()
            except Exception as e:
                bid, status, msg = futs[fut], "fail", f"{futs[fut]} 异常：{e}"
            log(f"[{status.upper()}] {msg}")
            results[status].append(bid)

    print(f"\n汇总：新下载 {len(results['ok'])}，跳过 {len(results['skip'])}，"
          f"版本冲突 {len(results['conflict'])}，失败 {len(results['fail'])}。")

    if args.render:
        render_ids = [b for b in ids if pdf_target(b).is_file()]
        if render_ids:
            try:
                import fitz  # noqa: F401
            except ImportError:
                sys.exit("渲染书页贴图需要 PyMuPDF：请先运行 pip install pymupdf，再执行 python tools/render_pages.py")
            print("开始本地渲染书页贴图（public/books/<id>/，不会上传）…")
            rc = subprocess.call([sys.executable, str(ROOT / "tools" / "render_pages.py"), *render_ids], cwd=ROOT)
            if rc != 0:
                sys.exit(rc)

    if results["fail"] or results["conflict"]:
        sys.exit(1)


if __name__ == "__main__":
    main()

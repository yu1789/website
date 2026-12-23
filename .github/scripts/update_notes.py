"""note の記事一覧を取得して index.html の旅行記を書き換える（標準ライブラリだけで動く）。

取得に失敗したときや件数が合わないときは、index.html を変えずにエラーで終わる。
"""
import html
import json
import pathlib
import time
import urllib.request

USER = "miiillmillmill"
API = f"https://note.com/api/v2/creators/{USER}/contents?kind=note&page={{}}"
START, END = "<!-- notes:start -->", "<!-- notes:end -->"
INDEX = pathlib.Path(__file__).resolve().parents[2] / "index.html"


def get(url):
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=20) as res:
                return json.load(res)["data"]
        except Exception:
            if attempt == 2:
                raise
            time.sleep(5)


def fetch_notes():
    notes, total = {}, 0
    for page in range(1, 101):
        data = get(API.format(page))
        total = data["totalCount"]
        for n in data["contents"]:
            notes[n["key"]] = n  # 固定記事が 2 回出ても 1 件にまとめる
        if data["isLastPage"]:
            break
    if not notes or len(notes) != total:
        raise SystemExit(f"記事数が合いません: 取得 {len(notes)} / 全 {total}")
    return sorted(notes.values(), key=lambda n: n["publishAt"], reverse=True)


def render(n):
    url = n["noteUrl"]
    if not url.startswith(f"https://note.com/{USER}/"):
        raise SystemExit(f"想定外の URL: {url}")
    image = (n.get("eyecatch") or "").split("?")[0]
    if image.startswith("https://assets.st-note.com/"):
        src = html.escape(f"{image}?fit=bounds&quality=80&width=480")
        thumb = f'<img src="{src}" alt="" loading="lazy" decoding="async">'
    else:
        thumb = ""
    title = html.escape(" ".join(n["name"].split()))
    day = n["publishAt"][:10]
    return (
        f'    <li><a href="{html.escape(url)}"><span class="thumb">{thumb}</span>'
        f'<span class="note-text"><span class="note-title">{title}</span>'
        f'<time datetime="{day}">{day.replace("-", ".")} 公開</time></span></a></li>'
    )


def main():
    notes = fetch_notes()
    with INDEX.open(encoding="utf-8", newline="") as f:
        page = f.read()
    if page.count(START) != 1 or page.count(END) != 1:
        raise SystemExit("index.html に notes:start / notes:end の目印がありません")
    nl = "\r\n" if "\r\n" in page else "\n"
    head, rest = page.split(START)
    tail = rest.split(END)[1]
    body = nl.join(["", *map(render, notes), "    "])
    with INDEX.open("w", encoding="utf-8", newline="") as f:
        f.write(head + START + body + END + tail)
    print(f"{len(notes)} 件")


if __name__ == "__main__":
    main()

"""Kiểm tra dữ liệu: chạy `python3 scripts/kiem-tra.py` từ thư mục gốc của repo."""
import json, sys
from pathlib import Path
root = Path(__file__).resolve().parent.parent
err = []
people = {p["ten"] for p in json.loads((root/"data/nhan-vat.json").read_text("utf-8"))}
idx = json.loads((root/"data/index.json").read_text("utf-8"))
ids, total = set(), 0
for slug in idx["chu_de"]:
    f = root/"data/chu-de"/f"{slug}.json"
    t = json.loads(f.read_text("utf-8"))
    if t.get("slug") != slug: err.append(f"{f.name}: slug khác tên file")
    for q in t["cau_noi"]:
        total += 1
        for k in ("id", "tac_gia", "cau", "nguon"):
            if not q.get(k): err.append(f"{f.name}: thiếu '{k}' ở {q.get('id')}")
        if q.get("id") in ids: err.append(f"{f.name}: trùng id {q['id']}")
        ids.add(q.get("id"))
        if q.get("tac_gia") not in people: err.append(f"{f.name}: '{q.get('tac_gia')}' chưa có trong nhan-vat.json")
gn = json.loads((root/"data/gan-nham.json").read_text("utf-8"))
for m in gn:
    for k in ("id", "cau", "thuong_gan_cho", "su_that"):
        if not m.get(k): err.append(f"gan-nham.json: thiếu '{k}' ở {m.get('id')}")
if err:
    print("\n".join(err)); sys.exit(1)
print(f"Ổn: {total} câu nói, {len(people)} nhân vật, {len(gn)} câu gán nhầm.")

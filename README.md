# Lời vĩ nhân

Tuyển tập câu nói, bài học và lời khuyên của các vĩ nhân ở mọi lĩnh vực (triết học, khoa học, lãnh đạo, văn chương, nghệ thuật, kinh doanh, thể thao…), chia theo chủ đề và luôn kèm nguồn gốc.

Trang web: https://trungnd6.github.io/vi-nhan/

## Nguyên tắc

- Chỉ đưa vào câu có nguồn rõ ràng: tác phẩm, bài phát biểu, thư từ, phỏng vấn, kèm năm nếu biết.
- Câu nổi tiếng nhưng bị gán nhầm thì đưa vào mục **Câu hay bị gán nhầm**, ghi rõ nguồn gốc thật.
- Nguyên văn chỉ trích ngắn, không chép dài từ sách.
- Ảnh nhân vật chỉ dùng ảnh được phép dùng lại (phạm vi công cộng hoặc giấy phép Creative Commons), ghi công trong `CREDITS.md`.

## Cấu trúc thư mục

```
index.html              Trang chính
assets/style.css        Giao diện
assets/app.js           Tìm kiếm, lọc, hiển thị
data/index.json         Danh sách các chủ đề (thứ tự hiển thị)
data/chu-de/*.json      Mỗi chủ đề một file, chứa các câu nói
data/nhan-vat.json      Thông tin nhân vật (lĩnh vực, quốc gia, năm sinh mất, ảnh)
data/gan-nham.json      Các câu hay bị gán nhầm
scripts/kiem-tra.py     Kiểm tra dữ liệu trước khi đẩy lên
```

## Thêm một câu nói mới

1. Mở file chủ đề trong `data/chu-de/`, ví dụ `hoc-tap.json`.
2. Thêm một mục vào danh sách `cau_noi`:

```json
{
  "id": "hoc-tap-020",
  "tac_gia": "Khổng Tử",
  "cau": "Bản dịch tiếng Việt của câu nói.",
  "nguyen_van": "Nguyên văn (không bắt buộc, giữ ngắn).",
  "nguon": "Tác phẩm, bài phát biểu, thư hay phỏng vấn, kèm ngày nếu có",
  "nam": "1958",
  "ghi_chu": "Không bắt buộc: bối cảnh, lưu ý về nguồn.",
  "giai_thich": "Không bắt buộc: một câu giải thích dễ hiểu."
}
```

3. `id` phải không trùng, theo dạng `<chủ đề>-<số thứ tự 3 chữ số>`.
4. `tac_gia` phải trùng đúng tên trong `data/nhan-vat.json`. Nếu là người mới, thêm họ vào đó trước:

```json
{ "ten": "Tên nhân vật", "slug": "ten-nhan-vat", "linh_vuc": "Khoa học", "quoc_gia": "Việt Nam", "nam": "1900–1980", "mo_ta": "Mô tả ngắn" }
```

   Các lĩnh vực đang dùng: Triết học, tư tưởng · Khoa học · Lãnh đạo, chính trị, quân sự · Văn chương, nghệ thuật · Kinh doanh, phát minh · Thể thao, võ thuật · Tôn giáo, tâm lý, xã hội.

5. Chạy kiểm tra: `python3 scripts/kiem-tra.py`

## Thêm một chủ đề mới

Tạo file `data/chu-de/<ten-chu-de>.json` với các trường `slug`, `ten`, `mo_ta`, `cau_noi`, rồi thêm `slug` đó vào `data/index.json`.

## Xem thử trên máy

Trình duyệt không cho trang đọc file JSON khi mở trực tiếp, nên cần một máy chủ nhỏ:

```
python3 -m http.server 8000
```

Rồi mở http://localhost:8000

## Đưa lên mạng

Trang chạy bằng GitHub Pages, lấy trực tiếp từ nhánh `main`, không cần bước build. Mỗi lần đẩy lên `main`, trang tự cập nhật sau khoảng một phút.

Sau khi sửa `assets/app.js`, `assets/style.css` hoặc dữ liệu, tăng số `?v=` trong `index.html` để trình duyệt của người xem tải bản mới thay vì bản cũ đã lưu.

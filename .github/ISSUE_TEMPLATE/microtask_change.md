---
name: Micro-task / UI Change Request
about: Đề xuất thay đổi hoặc mở ngành mới tuân thủ .AGENTS/MICROTASK_STANDARD.md
title: "[ISS-XX] <Mô tả ngắn gọn thay đổi>"
labels: enhancement
---

## 1. Mục tiêu thay đổi
- Mô tả ngắn gọn vấn đề cần giải quyết và giá trị cho người dùng:

## 2. Khai báo Ngân sách Dữ liệu Tầng 2 (Per-Task Whitelist)
> Bắt buộc điền trước khi code theo `.AGENTS/MICROTASK_STANDARD.md`

- **Động từ ma sát & Biến cố AI:** `[1 thao tác cốt lõi của nghề] + [1 mồi nhử sai lầm của AI Co-pilot]`
- **Dữ liệu Sơ cấp (Mặt tiền được phép hiện):** `[Chỉ liệt kê dữ liệu phục vụ trực tiếp quyết định + 1 nút nộp]`
- **Dữ liệu Thứ cấp (Ẩn trong Popover/Drawer):** `[Bối cảnh sự cố + Sổ tay tối đa 3 quy tắc bình dân]`

## 3. Kiểm tra 4 Luật Tầng 1 & Ranh giới Cắt bỏ
- [ ] **Có dùng mới hiện:** Không đưa số liệu/badge trang trí không phục vụ quyết định lên mặt tiền.
- [ ] **Tách Sơ cấp & Thứ cấp:** Sổ tay quy tắc & hướng dẫn ẩn sau Popover/Drawer.
- [ ] **Cấm khối phụ tự phát minh:** Không thêm hộp Mẹo, Ghi chú thừa hay Thống kê lặp lại.
- [ ] **Một tâm điểm hành động:** Rõ 1 vùng thao tác chính và 1 nút nộp bài duy nhất.
- [ ] **Cắt bỏ cứng:** Không XP/Level/Badge, không 3D/nhân vật cầu kỳ, không cài thư viện animation ngoài, giữ đúng kỷ luật màu `#ffffff / #fa9000 / #c31833`.

## 4. Acceptance Criteria & Kiểm định (DoD)
- [ ] `npm run type-check` (0 lỗi)
- [ ] `npm test` (100% PASS, giữ nguyên bất biến `IT-BLIND-01`)
- [ ] `npm run build && npx wrangler deploy --dry-run` (PASS)
- [ ] Đã kiểm tra giao diện trên Cloudflare PR Preview (`1280×800` & mobile `390×844`)

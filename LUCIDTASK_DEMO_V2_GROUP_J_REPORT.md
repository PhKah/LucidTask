# LucidTask Demo V2 · Nhóm J

Ngày 31/12/2026. Nhánh `feat/duc-career-demo-v2`, nền `2af2f4bac42c43febc9e2a4234970d6a28133dd9`. Working tree sạch trước khi sửa.

| Mục | Trước | Sau |
|---|---|---|
| J1 | Bàn trống vẫn được nhận xét bảo quản đúng | Báo chưa có hàng để đánh giá bảo quản và thiệt hại. Bài dở hoặc quá tải vẫn không có điểm. Khi QA chưa mở sơ đồ, tiêu chí hiện có ghi chưa kiểm tra |
| J2 | Đề chỉ yêu cầu giảm thiệt hại | Đề và hướng dẫn nêu mục tiêu giảm tổng chi phí, bảo quản và giao đúng hạn khả thi. Sổ tay nêu phí xe, phí kho, hàng hỏng và phạt trễ. Dự toán chỉ gồm hai khoản sau. Kết quả giải thích tổng chi phí |
| J3 | Gửi tay chấp nhận 10 chữ số | Hai nhiệm vụ dùng cùng phép kiểm sau trim, ít nhất 10 điểm mã Unicode và ít nhất một chữ cái. Hết giờ vẫn tự nộp. Phần kết quả ghi nhận lời giải trình thiếu hoặc chưa hoàn thành |
| J4 | Bước 5 chỉ có mô tả | Hộp hướng dẫn có ví dụ tĩnh Lô #A · 5 tấn, dấu trừ và dấu nhân cạnh lời giải thích. Tiếp tục tới bước 6 được |
| J5 | Số triệu có thể dùng dấu chấm thập phân, mục 3 hiện trước mục 1 | Dùng định dạng vi-VN, tối đa sáu chữ số thập phân ở đơn vị triệu. Các mục hiện theo thứ tự bảo quản, chi phí, tải trọng, tham khảo |
| J6 | Ưu tiên demo máy tính | Kiểm tra mobile cơ bản 360 × 640. Hoãn thu gọn Blind Matching và cải tiến mobile chuyên sâu |
| J7 | Báo cáo I liệt kê hai tệp | Đã đối chiếu cấu hình src/engine/** và ba khóa trong coverage-final.json, bổ sung ScoringEngine.ts. Giữ số liệu lịch sử |

## Hồi quy

188/188 bài trong 20 tệp đạt khi chạy coverage, gồm 187 bài nền và một bài kiểm tra bàn trống cùng thứ tự bốn tiêu chí. Bài kiểm tra giải trình trước đây nhận chuỗi số đã đổi sang kiểm tra từ chối chuỗi số, emoji, dấu câu và nhận giải trình bằng chữ. TypeScript, production build và git diff --check đạt. Coverage engine đạt 99,02% câu lệnh, 97,65% nhánh, 100% hàm và 98,82% dòng.

| Logistics (triệu đồng) | Thiệt hại | Tổng | Điểm |
|---|---:|---:|---:|
| Trễ 2 tấn bơ | 72 | 106,5 | 100 |
| Trễ 3 tấn | 108 | 144 | 87 |
| Trễ 4 tấn | 144 | 181,5 | 79 |
| Trễ 5 tấn | 180 | 219 | 73 |
| Tham khảo | 160 | 191,5 | 76 |
| 2 tấn trái cây trong kho | 160 | 194,5 | 76 |
| Đánh đổi | 236 | 269 | 69 |
| 2 tấn bơ ngoài bãi | 400 | 431,5 | 61 |
| Sai nghiêm trọng | 596 | 629 | 54 |
| Cả 42 tấn ngoài bãi | 5.920 | 5.920 | 1 |

Bộ hồi quy bao gồm thiếu hàng, quá tải, sai nhiệt độ, dự toán, điểm nửa, hoán vị Van, làm lại sau bài hợp lệ, hết giờ, F5, hồ sơ một và hai nhiệm vụ, Blind Matching, gia đình và phiên mới. Các mốc QA của bộ chấm vẫn là 100/80 khi đúng hết và chặn/duyệt, 38 khi chặn với một nguyên nhân đúng, 20 nếu thêm năm báo nhầm, 10/0 khi không tìm ra lỗi và chặn/duyệt. Thiếu quyết định khi hết giờ là bài không hợp lệ. Đối chiếu diff engine cho thấy chỉ thay nhận xét, định dạng và thứ tự đánh giá. Giữ thuật toán, công thức điểm và tiền, dữ liệu lưu phiên và các hành vi A–I ngoài thay đổi chủ đích. Không chạy lại phép duyệt 6.999.579 cấu hình.

## Chrome trên production build cục bộ

Tại 1280 × 720, 1366 × 768, 1920 × 1080 và 360 × 640 đều đi từ trang đầu đến kết quả của cả hai nhiệm vụ. Logistics ngoài bãi đạt 1, QA chặn không bằng chứng đạt 10. Trên cả hai màn hình nộp, nút bị khóa với rỗng, ngắn, chỉ số, chỉ dấu hoặc chỉ emoji, mở với tiếng Việt không dấu và đoạn dài có dấu. Kết quả hiển thị 5.920 triệu. Kiểm tra thứ tự bằng assertion của bộ đánh giá và đường render danh sách trong MissionDebrief.

Đã đi qua minh họa bước 5 và nút hoàn tất ở cả bốn kích thước. Trên ba desktop, tâm nút hướng dẫn, AI và đồng hồ cùng tọa độ dọc. Nút AI giữ vị trí từ trước đến sau khi dùng hết ba gợi ý. Không thấy tràn ngang ở màn kết quả. Kiểm tra qua DOM và thao tác Chrome headless, chưa thẩm định ảnh chụp từng màn hình bằng mắt hay thử thiết bị vật lý. Các luồng sau trang kết quả được kiểm bằng integration test.

## Tệp và Git

11 tệp đã theo dõi được chỉnh sửa và một báo cáo mới. Tất cả ở working tree, index trống. Không commit, push hay triển khai.

- LUCIDTASK_DEMO_V2_GROUP_I_REPORT.md
- src/components/missions/ExplanationTip.tsx
- src/components/missions/LogisticsDispatchBoard.tsx
- src/components/missions/LogisticsGuide.tsx
- src/components/missions/MissionBriefing.tsx
- src/components/missions/MissionDebrief.tsx
- src/components/missions/QaDataWorkbench.tsx
- src/engine/MissionEvaluators.ts
- src/registry/logistics_coldchain/scenario.ts
- tests/integration/logisticsUx.test.tsx
- tests/unit/groupI.test.ts
- LUCIDTASK_DEMO_V2_GROUP_J_REPORT.md

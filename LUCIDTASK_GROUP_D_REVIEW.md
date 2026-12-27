# LucidTask – Rà soát nhóm D

Nhánh `fix/duc-ui-ux`, mốc `7b7a19f`. Trước khi sửa, thư mục làm việc sạch và nhánh trùng origin sau khi fetch. Không thay đổi PR #6.

## Đối chiếu

| Mục | Trước và nguyên nhân | Sau |
|---|---|---|
| D1 | Số âm bị đổi thành giá trị trống, điều kiện chốt bỏ qua lỗi. | Một hàm kiểm tra nội dung gõ hoặc dán. Cho phép trống, 0 và số dương dùng dấu phẩy hoặc chấm thập phân. Kiểm tra số đồng sau khi làm tròn nằm trong miền số nguyên an toàn. Báo lỗi cạnh ô và khóa chốt thủ công. Hết giờ vẫn nộp một lần, bỏ dự toán sai và giải thích trên báo cáo. |
| D2 | Tên Đặt lại khiến người dùng tưởng xóa cả bài. | Xóa phân bổ có nhãn và chú thích rõ. Giữ dự toán, giải trình và thời gian. Không đổi xử lý AI. |
| D3 | Các màn hình dùng chung vị trí cuộn. | Đưa về đầu trước khi vẽ màn hình mới, trước khi hướng dẫn định vị. Không chạy lại khi nhập liệu hay hủy rời bài. |
| D4 | Phần trên và tiêu chí 4 cùng hiển thị đoạn so sánh dài. | Phần trên dùng kết luận ngắn từ số liệu thực, tiêu chí 4 giữ chi tiết. Không sửa compareDispatch. |
| D5 | Một số nhãn dùng thuật ngữ nội bộ. | Đổi tiêu đề, mô tả báo cáo, thống kê bình chọn, nhãn giảm thiệt hại và đánh giá đề xuất AI. Giữ H4 trong mã nội bộ. |
| D6 | Tải xe viết gộp, chân trang ghi v2.0 và Telemetry Bus. | Nêu riêng xe 20ft tối đa 15 tấn, mỗi Van 5 tấn. Dùng chân trang trung tính không ghi phiên bản. Giao diện chính vẫn v2.1. |

## Tệp thay đổi

| Đường dẫn | Mục đích |
|---|---|
| src/App.tsx | Cuộn khi đổi màn hình |
| src/components/IndustrySelector.tsx | Nhãn bình chọn |
| src/components/ParentAlignmentKit.tsx | Câu hỏi gia đình và chân trang |
| src/components/missions/LogisticsDispatchBoard.tsx | Kiểm tra dự toán, thông báo lỗi và nút xóa |
| src/components/missions/MissionDebrief.tsx | Nhận xét AI ngắn, nhãn và lý do bỏ dự toán |
| src/engine/MissionEvaluators.ts | Cung cấp số tấn tham chiếu, chuyển cờ lỗi và sửa hai nhãn |
| src/types/mission.ts | Cờ dự toán sai khi hết giờ |
| tests/integration/logisticsFlow.test.tsx | Bảy tình huống AI cùng các kiểm tra báo cáo, nhãn |
| tests/integration/logisticsUx.test.tsx | Dự toán, hết giờ, xóa phân bổ, cuộn |
| tests/integration/qaDataFlow.test.tsx | Báo cáo phụ huynh QA |
| tests/unit/sanity.test.tsx | Nhãn thống kê trong luồng bình chọn |
| LUCIDTASK_GROUP_D_REVIEW.md | Báo cáo mới |

## Kiểm thử và tự rà soát

- npm.cmd run test:coverage đạt 73/73 trong 11 tệp, gồm 52 kiểm thử đơn vị và 21 tích hợp. Không lỗi hoặc bỏ qua. Trong ba tệp engine được đo, độ phủ dòng 95,47%, nhánh 94,6%, hàm 100%.
- npm.cmd run type-check, npm.cmd run build và git diff --check đạt. Git có cảnh báo LF sang CRLF ở logisticsUx.test.tsx.
- Không thấy hồi quy A và B trong các ca đã chạy về bài lỗi, cảnh báo, sổ tay, hướng dẫn, đồng hồ, chốt, giải thích kết quả, hủy rời bài, ghép ngành và báo cáo. Các kiểm tra cũ được cập nhật theo nhãn mới và siết kiểm tra đoạn AI chỉ xuất hiện một lần.
- Không đổi công thức hay trọng số 50/35/15. Kết quả theo thứ tự thiệt hại, vận hành, tổng chi phí (triệu đồng) và điểm vẫn là tối ưu 72 / 34,5 / 106,5 / 100, AI 160 / 31,5 / 191,5 / 76, hỏng 1 tấn A 286 / 33 / 319 / 66 và phương án hỏng 4 tấn 696 / 33 / 729 / 53.
- Nhóm C giữ nguyên, gồm AI tự phân bổ, phân loại hành vi, telemetry, Big Five, RIASEC, Holland, tổng hợp hồ sơ, độ tin cậy và Blind Matching. Không xử lý chênh lệch điểm khi đổi hai Van.
- Chrome headless trên bản build tại 1366 × 768, 390 × 844 và 360 × 800. Đã xem ảnh vùng nhập khi dự toán âm. Sửa lỗi cảnh báo ép ô giải trình trên laptop và kiểm tra lại ảnh. Không phát hiện tràn ngang toàn trang ở các màn hình đã đo. Sau sửa dự toán, vị trí cuộn vẫn là 1308 px. Khi chuyển sang kết quả, hồ sơ, báo cáo và trang chủ đều về 0.
- Chế độ in Logistics có chiều rộng nội dung bằng khung 779 px, xuất PDF A4 được 3 trang. Chưa kiểm tra bằng mắt từng chỗ ngắt trang, bản in QA, máy in thật, Safari hay điện thoại thật. Dán được mô phỏng bằng sự kiện nhập. Không gửi báo cáo ra ngoài.

## Kiểm tra thủ công trước khi push

- [ ] Gõ và dán số âm, chữ, số rất lớn, 0, số thập phân và xóa trắng. Thử hết giờ khi còn lỗi.
- [ ] Xóa phân bổ thủ công và AI, kiểm tra đồng hồ, dự toán và giải trình.
- [ ] Cuộn xuống cuối trang rồi thử lại, về trang chủ, mở hồ sơ và báo cáo. Thử mở lại hướng dẫn và hủy rời bài.
- [ ] Đối chiếu nhận xét AI với tiêu chí 4, kiểm tra bình chọn và nhãn mới.
- [ ] Thử bàn phím điện thoại và xem trước ngắt trang A4 của cả Logistics và QA.

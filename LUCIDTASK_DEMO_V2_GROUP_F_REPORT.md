# LucidTask Demo V2 — Báo cáo nhóm F

## Tóm tắt và hiện trạng

Nhánh `feat/duc-career-demo-v2`, commit nền `7792115`, ban đầu sạch. Trước khi sửa, 112/112 test đạt. Ba vấn đề nhóm ghi nhận khi dùng bản online được xử lý trên bản cục bộ. Không triển khai lên website.

| Vấn đề | Nguyên nhân và trạng thái trước | Sau khi sửa |
|---|---|---|
| F1 · Địa chỉ trống | Nhãn riêng ở bảng chỉ nói đến SĐT, dù luật xử lý cả địa chỉ | Nhãn **LỖI SĐT HOẶC ĐỊA CHỈ** dùng chung từ scenario, giữ ID `MISSING_OR_CORRUPT_FIELD`. Menu nằm ngoài vùng cuộn ngang, có thể đổi hoặc gỡ thẻ. Sổ tay, giới thiệu, tooltip và kết quả cùng giải thích hai trường hợp. |
| F2 · Bỏ qua sơ đồ | Đã có cờ mở Tab 2 nhưng nút gửi chỉ kiểm tra quyết định và giải trình | Hiển thị điều kiện còn thiếu và nút mở nhanh. Xóa thẻ giữ quyết định, nội dung giải trình và trạng thái mở bảng. |
| F3 · F5 về 0/2 | Kết quả chỉ nằm trong React | Tải lại về trang chủ, khôi phục tiến độ và nút xem hồ sơ. Có xác nhận trước khi xóa phiên. |

## Nộp QA và hết giờ

Tab đơn hàng hiện khi bắt đầu nên được tính là đã mở. Cần mở sơ đồ ít nhất một lần trong lượt hiện tại, chọn quyết định và nhập ít nhất 10 ký tự sau khi bỏ khoảng trắng hai đầu. Không cần gắn thẻ, đạt điểm tối thiểu hay ở lại đủ lâu. Quay về bảng đơn vẫn gửi được. Thử lại đặt lại trạng thái xem.

Đồng hồ tính theo thời điểm bắt đầu. Khi hết giờ, hệ thống lấy bài hiện tại, bỏ qua điều kiện gửi tay và chặn lần gửi thứ hai. Chưa quyết định thì không có điểm chính thức. Đã quyết định thì chấm như cũ. Nếu chưa mở sơ đồ, kết quả có cảnh báo và hồ sơ ghi thiếu bằng chứng, không suy luận năng lực kiểm tra luồng từ phần chưa mở. Việc mở tab không chứng minh đã đọc hiểu.

## Lưu và khôi phục

- `src/storage/careerSessionStorage.ts` quản lý `sessionStorage` với khóa `lucidtask.careerSession.v1` và `schemaVersion = 1`. Mỗi nhiệm vụ có tối đa một bản ghi hợp lệ. Điểm 0 được giữ, bài lỗi không ghi đè. Lượt hợp lệ mới thay thế lượt cũ và đặt lại lựa chọn chương trình.
- Lưu mã nhiệm vụ, điểm đối chiếu, cờ xem AI và phản hồi theo hoạt động. Câu bỏ qua không có trong bản ghi. Logistics lưu ma trận phân bổ, dự toán và cờ dự toán lỗi khi hết giờ. QA lưu thẻ đơn, thẻ bước, quyết định và cờ mở sơ đồ. Lưu mã chương trình đã chọn và mã đã mở danh tính.
- Không lưu giải trình tự do, lịch sử thao tác, telemetry, bản nháp, dữ liệu trường, hồ sơ tổng hợp, điểm trung bình hay danh sách xếp hạng. Chỉ ghi khi nộp hợp lệ, cập nhật hoặc bỏ phản hồi, chọn hoặc mở danh tính.
- React đọc khi khởi tạo, không ghi đè bằng phiên rỗng. Kiểm tra phiên bản, mã theo registry, cấu trúc bằng chứng và miền giá trị. Chạy lại bộ chấm, đối chiếu điểm rồi dựng hồ sơ và xếp hạng. Bỏ bản ghi lỗi riêng lẻ, lọc phản hồi sai và chỉ giữ lựa chọn trong danh sách hợp lệ. Chỉ mở danh tính khi mã đã mở khớp mã đã chọn. Không phát lại sự kiện nộp.
- JSON lỗi hoặc không đọc được thì bắt đầu trống. Nếu ghi thất bại, ứng dụng vẫn dùng bộ nhớ, cảnh báo và thử bỏ bản lưu cũ để tránh hiện nhầm dữ liệu. Nếu xóa bị chặn, không thể bảo đảm dữ liệu cũ đã biến mất sau F5.
- **Về trang chủ** giữ kết quả. F5 trong bài có cảnh báo rời trang tùy trình duyệt, bỏ lượt dở và giữ các lượt đã hoàn thành. **Bắt đầu phiên mới** cho phép hủy. Xác nhận xóa hồ sơ, phản hồi, lựa chọn, kết quả và telemetry, đưa về 0/2 và đặt lại hướng dẫn Logistics. Chỉ xóa khóa phiên và cờ hướng dẫn `lucidtask.logistics.guide.v1`, giữ bình chọn và dữ liệu khác.

## Kết quả kiểm thử

### Hồi quy tự động

Logistics giữ tỷ trọng 50/35/15. Các giá trị tiền dưới đây tính bằng triệu đồng.

| Phương án | Thiệt hại | Vận hành | Tổng | Điểm |
|---|---:|---:|---:|---:|
| Tối ưu | 72 | 34,5 | 106,5 | 100 |
| AI | 160 | 31,5 | 191,5 | 76 |
| Đánh đổi | 286 | 33 | 319 | 66 |
| Sai nghiêm trọng | 696 | 33 | 729 | 53 |

Tối ưu giảm 88 triệu thiệt hại và 85 triệu tổng chi phí so với AI. Bộ test kiểm tra sáu hoán vị Van, tải trọng, nhiệt độ, dự toán, hướng dẫn, sổ tay, AI, xóa phân bổ, hết giờ và thử lại.

QA giữ tỷ trọng 45/35/10/10. Không gắn thẻ và chặn được 10, duyệt được 0. Chẩn đoán đúng bước 5 và chặn được 38. Tìm đủ rồi chặn được 100, duyệt sai được 80. Gắn hàng loạt theo mẫu được 33. Đạt 25.920 tổ hợp công thức. Test giao diện gắn đủ 8 lỗi đơn, gồm DH-1106 và DH-1113, vẫn phải mở sơ đồ. Kiểm tra gửi sau hết giờ không chấm lần hai bằng đồng hồ giả lập.

Hướng nghiệp đã chạy lại 12 hồ sơ mô phỏng, hai thứ tự nhiệm vụ, thay đổi năng lực và sở thích, phản hồi thiếu hoặc không thích, làm lại và bài lỗi. Giữ 7 câu hỏi, 10 chương trình và cách xếp hạng hiện có.

Test lưu phiên kiểm tra khởi tạo trống, StrictMode, 0 điểm, lưu một phần, bỏ phản hồi, thay thế lượt hợp lệ, giữ bản cũ khi bài lỗi, lựa chọn sai, JSON hỏng, sai phiên bản, mã, điểm, thẻ và phân bổ lỗi. Mô phỏng chặn truy cập và đầy bộ nhớ. Kiểm tra xóa đúng khóa, xóa sự kiện và giữ dữ liệu khác. Các lỗi storage được mô phỏng bằng test, chưa thử ép đầy ổ đĩa thực.

### Chrome qua Playwright

Bản production chạy cục bộ, dùng viewport mô phỏng. Thao tác trực tiếp trên DH-1113, chọn nhãn, kiểm tra khóa gửi, mở nhanh sơ đồ, nộp và tải lại trang. Kiểm tra kích thước phần tử, thao tác bấm và xem ảnh menu 360 và 1366 px. Không thấy tràn ngang toàn trang, cắt nhãn, nút bị che, màn hình trắng hoặc lỗi console của ứng dụng trong lần chạy cuối. Bảng đơn trên màn hình nhỏ vẫn cuộn ngang nội bộ.

| Kích thước | Kết quả trực tiếp |
|---|---|
| 360×800, 1366×768 | Logistics 1/2, tải lại khi QA dở vẫn 1/2, hoàn thành cả hai còn 2/2. Nội dung hồ sơ và danh sách ghép nối trùng trước và sau F5. Chọn chương trình, F5, mở danh tính, F5, vào báo cáo phụ huynh. Nội dung báo cáo trùng sau F5. Tab độc lập mở cùng địa chỉ bắt đầu trống. |
| 390×844, 768×1024, 1920×1080 | Gắn rồi xóa thẻ, duyệt không phát hiện lỗi, F5 khôi phục QA 0/100 với tiến độ 1/2. |
| Cả năm | Hủy giữ kết quả, xác nhận phiên mới rồi F5 trở về 0/2. |

Trên hai kích thước chạy đủ luồng, hướng dẫn Logistics xuất hiện lại. Khi theo dõi khóa phiên trên bản production, mỗi lần tải lại có một lần đọc và không ghi trong lúc nhập QA. Đã sửa lỗi hộp thoại chặn nhấp chuột sau khi hủy và chạy lại thành công.

### Kiểm tra kỹ thuật

- `npm.cmd run test` và `npm.cmd run test:coverage` cùng đạt 135/135, 15 bộ, tăng 23 test. `npm.cmd run type-check`, `npm.cmd run build` và `git diff --check` đạt. Git cảnh báo chuyển LF sang CRLF theo cấu hình máy.
- Giữ cấu hình coverage chỉ đo engine. Dòng 98,76% → 98,76% (321/325), câu lệnh 98,91% → 98,91%, nhánh 96,73% → 96,77%, hàm 100% → 100%. Module lưu phiên và React nằm ngoài các tỷ lệ này, có test riêng.

## File thay đổi

- Sửa `src/App.tsx`, `src/components/missions/{LogisticsGuide,MissionBriefing,MissionDebrief,QaDataWorkbench}.tsx`.
- Sửa `src/engine/{MissionEvaluators,ScoringEngine}.ts`, `src/registry/index.ts`, `src/registry/qa_data_cleaning/scenario.ts`, `src/types/mission.ts`.
- Sửa `tests/setup.ts`, `tests/integration/logisticsUx.test.tsx`.
- Thêm `src/storage/careerSessionStorage.ts`, `tests/unit/careerSessionStorage.test.ts`, `tests/integration/groupF.test.tsx` và `LUCIDTASK_DEMO_V2_GROUP_F_REPORT.md`.

## Giới hạn và kiểm tra nhanh cho Khánh

Chưa xác minh thiết bị vật lý, trình duyệt khác hoặc bản online mới. Tab nhân bản có thể nhận bản sao ban đầu, trình duyệt có thể phục hồi phiên sau khi đóng. Không đồng bộ giữa thiết bị. Dữ liệu có thể bị sửa tại máy, kiểm tra tính nhất quán không bảo đảm chống giả mạo. Không khôi phục lượt đang chơi hoặc mở lại đúng màn hình cũ.

**Kiểm tra trong 5–10 phút**

1. Chạy `npm.cmd run dev`. Làm Logistics, chọn một sở thích và F5. Xem hồ sơ 1/2.
2. Mở QA, chọn địa chỉ trống DH-1113 và gắn nhãn mới. Chọn chặn, nhập ít nhất 10 ký tự. Kiểm tra chưa gửi được.
3. Mở nhanh sơ đồ, quay lại bảng đơn, kiểm tra thẻ và gửi. F5 kiểm tra 2/2.
4. Xem hồ sơ, chọn chương trình, F5 kiểm tra còn ẩn. Mở danh tính, F5 rồi mở báo cáo phụ huynh.
5. Về trang chủ, hủy tạo phiên mới, kiểm tra vẫn 2/2. Xác nhận phiên mới, F5 kiểm tra 0/2 và mở lại hướng dẫn Logistics.

**Đánh giá** — Sẵn sàng để nhóm rà soát trước khi push. Thay đổi vẫn ở working tree, chưa stage, commit, push, cập nhật PR hay deploy.

---

## F4 · Hướng dẫn QA cho người mới

Học sinh lần đầu cần biết cách thao tác ngay tại bảng làm việc. Hướng dẫn tự mở khi vào QA lần đầu, có thể bỏ qua, quay lại từng bước hoặc mở lại từ nút **Hướng dẫn**.

| Bước | Học sinh thực hiện |
|---|---|
| 1. Đọc quy tắc | Mở Sổ tay khi cần đối chiếu. |
| 2. Kiểm tra đơn | So sánh ngày, liên hệ, số lượng và thành tiền. Vuốt ngang trên màn hình nhỏ. |
| 3. Gắn và gỡ thẻ | Chạm ô, chọn loại lỗi, chạm lại để đổi hoặc gỡ. Ví dụ tĩnh DH-XXXX dùng bốn nhãn F1 từ scenario, không tác động đơn thật. |
| 4. Kiểm tra thanh toán | Đọc sơ đồ, chọn bước nghi ngờ và nguyên nhân. Cần tự mở cả hai bảng khi làm bài. |
| 5. Quyết định | Cân nhắc cho phép hay hoãn mở bán. Tự kiểm chứng nếu tham khảo AI. |
| 6. Gửi báo cáo | Mở đủ hai bảng, chọn quyết định, giải thích ít nhất 10 ký tự. Có thể gửi dù không phát hiện lỗi. |

### Hoạt động và tương thích

- Logistics và QA dùng chung `MissionGuide` với hộp thoại chặn thao tác nền, viền cam, tự cuộn, tiến độ 1/6–6/6 và điều hướng bàn phím. Logistics giữ cách đặt hộp cũ. Với QA, hộp nằm sát phía trên hoặc dưới vùng cần quan sát và chỉ làm sáng phần vừa màn hình nếu bảng lớn. Bước 6 bao gồm ô giải trình và nút gửi. Khi đóng, trả focus về nút hướng dẫn.
- Cả hai nhiệm vụ bắt đầu tính thời gian khi hoàn tất, bỏ qua hoặc nhấn Escape ở lần đầu. Xem lại vẫn chạy theo mốc ban đầu. Hết giờ đóng hộp và xử lý một lần theo F2. Mở lại có thể đóng menu chọn thẻ chưa xác nhận.
- Bước 4 chỉ thay đổi bảng hiển thị qua `visibleTab`. Không gọi hàm chuyển tab thật, không tạo sự kiện chuyển bảng, điểm hay lựa chọn. Đóng hướng dẫn trả về tab đang làm. Nếu chưa tự mở sơ đồ, nút gửi vẫn khóa.
- QA dùng khóa `lucidtask.qa.guide.v1` trong sessionStorage, độc lập với cờ Logistics trong localStorage và bản ghi F3. Chỉ ghi khi đóng hướng dẫn đầu tiên. Nếu storage bị chặn, cờ trong bộ nhớ có hiệu lực đến khi tải lại. Sau khi đã xem QA, có thể bắt đầu phiên mới ngay cả khi chưa nộp bài. Hủy giữ nguyên dữ liệu. Xác nhận đặt lại cả hai hướng dẫn và hồ sơ F3.

### Kiểm thử sau F4

**Tự động.** Từ 135 lên 142 test, đạt 142/142 trong 16 bộ ở cả `npm.cmd run test` và `npm.cmd run test:coverage`. Bảy test mới kiểm tra tiến lùi, bỏ qua, Escape, đồng hồ giả lập, hết giờ khi xem lại, không nộp trùng, giữ thẻ đơn và nguyên nhân trên sơ đồ, quyết định, AI, giải trình, tab, hủy và xác nhận phiên mới, storage bị chặn. Các test nghiệp vụ cũ bắt đầu với cờ đã xem. Type-check, build và kiểm tra diff đạt. Coverage engine giữ 98,76% dòng, 98,91% câu lệnh, 96,77% nhánh và 100% hàm. UI và storage ngoài phạm vi đo.

**Hồi quy.** Giữ nguyên các mốc tài chính và điểm QA ở phần F1–F3. Đã chạy lại 6 hoán vị Van, 190 tổ hợp cá hồi, 25.920 tổ hợp QA, QA 0 điểm, 12 hồ sơ, ghép chương trình, thử lại và khôi phục phiên. Không sửa công thức, thuật toán xếp hạng hay dữ liệu đào tạo trong F4.

**Chrome, bản production cục bộ.** Đã chạy trọn luồng phiên mới → 6 bước → kiểm tra giờ và khóa gửi → tự mở sơ đồ → gắn thẻ → nộp → phản hồi → hồ sơ → F5 còn 1/2 → phiên mới hiện lại hướng dẫn tại 360×800, 390×844, 768×1024, 1366×768 và 1920×1080. Đã thử tải lại trước và sau khi đóng hướng dẫn, đổi kích thước, Tab, Enter, Space và Escape. Đo vị trí hộp, vùng sáng, cuộn và kích thước nội dung. Không thấy hộp che vùng sáng, cắt nút hay lỗi console ứng dụng. Đã xem ảnh từng bước tại 360 và 1366 px. Ảnh tạm ở `%TEMP%\lucidE360steps.png` và `%TEMP%\lucidE1366steps.png`.

Trên 360 và 1366 px còn chạy đủ hướng dẫn Logistics, hoàn thành Logistics rồi QA, F5 ở 1/2 và 2/2, chọn chương trình, mở danh tính, xem báo cáo phụ huynh và xóa phiên về 0/2. Hết giờ và chặn storage được kiểm tra bằng test mô phỏng. Chưa thử thiết bị vật lý, trình duyệt khác hoặc học sinh thật. Mục tiêu đọc 30–45 giây chưa được đo. Các giới hạn phiên F3 vẫn áp dụng.

### Phạm vi file và kiểm tra nhanh

**Riêng F4** sửa `src/App.tsx`, `src/components/missions/{LogisticsGuide,QaDataWorkbench}.tsx`, `src/storage/careerSessionStorage.ts`, `tests/integration/{groupF,logisticsUx,qaDataFlow}.test.tsx` và báo cáo này. Thêm `src/components/missions/MissionGuide.tsx`, `tests/integration/qaGuide.test.tsx`.

**Tích lũy F1–F4** gồm 16 file đã liệt kê tại mục File thay đổi phía trên, cộng `tests/integration/qaDataFlow.test.tsx` và hai file mới của F4. Tổng cộng 13 file đã theo dõi có thay đổi và 6 file mới.

**Khánh kiểm tra trong 5–10 phút**

1. Chạy `npm.cmd run dev`, bắt đầu phiên mới nếu có dữ liệu. Vào QA và chờ vài giây ở bước 1. Đồng hồ vẫn 10:00.
2. Xem đủ sáu bước. Thử quay lại, xem ví dụ DH-XXXX và bản xem trước sơ đồ. Hoàn tất, kiểm tra đồng hồ chạy và Tab 2 vẫn báo chưa mở.
3. Chọn quyết định, nhập lý do đủ dài. Kiểm tra nút gửi bị khóa. Mở sơ đồ, chọn một nguyên nhân, mở lại hướng dẫn và nhấn Escape. Kiểm tra tab, lý do, quyết định và thời gian.
4. Nộp, chọn sở thích, xem hồ sơ và F5. Kiểm tra tiến độ, vào lại QA để xác nhận hướng dẫn không tự bật.
5. Về trang chủ, thử hủy rồi xác nhận phiên mới. Vào QA kiểm tra hướng dẫn trở lại từ bước 1.

**Sẵn sàng để nhóm review trước khi push.** Các thay đổi F1–F4 vẫn ở working tree của `feat/duc-career-demo-v2`, chưa stage, commit, push hay deploy.

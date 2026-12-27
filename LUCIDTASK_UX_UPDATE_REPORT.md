# LucidTask – Kiểm tra và cải thiện trải nghiệm Logistics

## Phiên bản và mục tiêu

Nhánh `fix/duc-ui-ux`, mốc so sánh `82c1b10` trùng nhánh cùng tên trên origin khi bắt đầu. Mốc origin/main khi kiểm tra là `0505f65`. Thay đổi nằm trong thư mục làm việc, chưa đưa vào staging. Không sửa báo cáo cũ, không cập nhật PR hay triển khai.

Mục tiêu là giúp học sinh hiểu cách xếp hàng, nhận ra sai sót và đọc được hậu quả của từng quyết định. Chỉ bài hợp lệ mới được ghi nhận vào hồ sơ. Điểm nghiệp vụ và điểm hồ sơ có mục đích khác nhau.

## Đối chiếu từng yêu cầu

| Mục | Trước và nguyên nhân | Sau và cách khắc phục |
|---|---|---|
| A1 | Luồng nộp dùng chung tiếp tục tạo hồ sơ khi điểm nghiệp vụ là null. | Tách lần thử lỗi, hiển thị lý do và nút thử lại. Dừng trước bước ghi nhận, tính hồ sơ và xếp hạng. |
| A2 | Thẻ bãi kiểm tra nhiệt độ nhưng thiếu giới hạn thời gian. | So thời gian chờ với giới hạn của lô đang có ở bãi. Cảnh báo vàng riêng cho B, tự mất khi dỡ hết. |
| A3 | Nút bị khóa nhưng chưa nói rõ điều kiện thiếu. | Cạnh nút hiện số tấn còn lại từng lô và số ký tự giải trình sau khi bỏ khoảng trắng ở hai đầu. Cần đủ hàng và ít nhất 10 ký tự. Dự toán tùy chọn. |
| A4 | Mô tả cũ chỉ sang hai cột và bảng thống kê thụ động. | Chỉ đến thẻ hàng, sổ tay, cảnh báo tại điểm xếp và khu vực chốt lệnh. |
| A5 | Dễ nhầm thời gian chờ với số giờ trễ. | Sổ tay có mục bãi không lạnh, không thu phí kho. Chờ 13 giờ vượt giới hạn B là 12 giờ. Chuyến 03:30 giao 06:00, A còn tốt trễ 12 giờ so với hạn 18:00. |
| A6 | Nhận xét dựa vào ưu tiên giảm số tấn hỏng nên có thể khen khi chi phí tăng. | Phần phản hồi đối chiếu số tấn hỏng, giao đúng hạn và tổng chi phí. Khi có cả lợi và bất lợi, nêu sự đánh đổi cùng chênh lệch. Giữ phân loại hành vi gốc. |
| A7 | Tiêu đề gọi toàn bộ phần thiệt hại giảm là tiền tiết kiệm. | Tách giảm thiệt hại, thay đổi vận hành và tiết kiệm ròng. Tính theo dữ liệu thực tế, thể hiện tăng, giảm hoặc không đổi. |
| A8 | Nút đổi nhiệm vụ chưa nêu đích đến và có thể làm mất bài. | Ghi rõ Về trang chủ, xác nhận khi đang làm, cho phép hủy. Giữ kết quả hợp lệ trong phiên và yêu cầu trình duyệt cảnh báo khi rời trang đang làm. |
| B1 | Người mới chưa biết thao tác và vị trí công cụ. | Hướng dẫn sáu bước có vùng nổi bật, tự cuộn và tính lại vị trí khi đổi kích thước. |
| B2 | Tính thời gian từ lúc dựng bảng sẽ tính cả thời gian học. | Lấy mốc khi đóng hướng dẫn đầu tiên. Mở lại dùng mốc cũ, khóa nộp lặp. |
| B3 | Kết quả thiếu quá trình suy luận. | Thêm lời giải mặc định thu gọn sau khi nộp Logistics. Dùng sức chứa và dữ liệu phương án chuẩn, tính ví dụ ngoài bãi qua cùng hàm kiểm toán. |
| B4 | Thiếu liên hệ với công việc. | Thêm bài học ngắn về giữ chất lượng và cân nhắc tiền phạt, không kết luận mức phù hợp nghề. |
| B5 | Các hàng điều khiển dài, tên xe bị rút gọn và nút dỡ nhỏ. | Cho xuống dòng, tăng vùng thao tác, giữ tiêu đề sổ tay Logistics khi cuộn. Kiểm tra năm kích thước. |

## Hướng dẫn và trạng thái nhiệm vụ

Lần đầu vào bảng, học sinh xem lần lượt lô hàng, sổ tay, số tấn, vị trí phân bổ, cách bớt hoặc dỡ hàng và cách chốt. Có chỉ báo bước, Tiếp tục, Quay lại, Bỏ qua, Hoàn tất và Escape. Khi chưa xếp gì, bước điều chỉnh chỉ vào thẻ xe vì chưa có nút dỡ thật. Khi đã xếp, hướng dẫn chỉ vào hàng đã phân bổ. Không tự xếp hàng, gọi AI hay tạo thao tác mẫu.

Chỉ lưu cờ `lucidtask.logistics.guide.v1` trong localStorage. Nếu bị chặn, cờ trong bộ nhớ chỉ có hiệu lực đến khi tải lại. Mở lại hướng dẫn giữ bài làm và không dừng đồng hồ. Khi hết giờ, dùng dữ liệu mới nhất để nộp một lần.

Cảnh báo tại thẻ giúp người chơi tự quyết định. Hàng hỏng hoặc trễ vẫn có thể là bài hợp lệ. Nếu điểm bằng null, số liệu chỉ tạm tính, không xác nhận dự toán khớp chuẩn, không mở hồ sơ hay ghép ngành từ lần lỗi. Kết quả hợp lệ trước đó được giữ trong bộ nhớ. Thử lại tạo bài mới.

Trang chủ là điểm chọn nhiệm vụ. Giới thiệu có đường về danh sách. Từ bảng đang làm, nút về trang chủ cần xác nhận. Từ kết quả có thể thử lại hoặc đi tiếp nếu hợp lệ. Hồ sơ và ghép ngành cùng một bước, báo cáo phụ huynh có nút về ghép ngành. Các bước dùng trạng thái React, không thêm lịch sử trình duyệt. Back có thể rời website. Trình duyệt quyết định có hiển thị cảnh báo trước khi rời trang hay không. Tải lại có thể mất dữ liệu phiên.

## Tính toán được giữ nguyên

- Vận hành bằng phí xe sử dụng cộng phí kho theo khối lượng. Thiệt hại bằng giá trị hàng hỏng cộng phạt trễ. Tổng chi phí bằng vận hành cộng thiệt hại.
- A, B, C hỏng lần lượt mất 250, 80, 120 triệu đồng/tấn. A còn tốt trễ chịu 3 triệu đồng/tấn/giờ. Không phạt trễ lần nữa trên hàng đã hỏng. Không đổi nhiệt độ, sức chứa, thời hạn hoặc quy tắc đối chiếu dự toán.
- Điểm nghiệp vụ giữ 50% hiệu quả tài chính, 35% bảo toàn, 15% giao đúng hạn, cùng giới hạn và cách làm tròn hiện có. Không đổi bộ tính hồ sơ, hành vi AI, sự kiện đánh giá AI hay thuật toán ghép ngành.

### Kết quả chạy bốn phương án

Tiền tính bằng triệu đồng. Điểm ở cột cuối là điểm nghiệp vụ trên 100.

| Phương án | Thiệt hại | Vận hành | Tổng | Điểm |
|---|---:|---:|---:|---:|
| Tối ưu, trễ 2 tấn A | 72 | 34,5 | 106,5 | 100 |
| Giữ AI, hỏng 2 tấn B | 160 | 31,5 | 191,5 | 76 |
| Hỏng 1 tấn A, trễ 1 tấn A | 286 | 33 | 319 | 66 |
| Hỏng 2 tấn A và 2 tấn B, trễ 1 tấn A | 696 | 33 | 729 | 53 |

So với AI, phương án tối ưu giảm 88 triệu thiệt hại, tăng 3 triệu vận hành, tiết kiệm 85 triệu tổng cộng. Phương án 286 triệu giảm 1 tấn hỏng nhưng tổng chi phí tăng 127,5 triệu. Chiều ngược lại được thử bằng đảo hai bộ số liệu trong hàm so sánh.

## Kiểm thử thực tế

| Kiểm tra | Kết quả |
|---|---|
| Trước sửa, npm.cmd test | 59/59 đạt, 10 tệp |
| Sau sửa, npm.cmd run test:coverage | 68/68 đạt trong 11 tệp, gồm 52 unit và 16 integration. 0 lỗi, 0 bỏ qua |
| Phạm vi coverage theo cấu hình | MissionEvaluators, ScoringEngine, TelemetryBus. Câu lệnh và dòng 95,47%, nhánh 94,59%, hàm 100%. Không đại diện cho toàn bộ giao diện |
| npm.cmd run type-check và npm.cmd run build | Đạt, Vite xử lý 2.168 mô-đun |
| git diff --check | Đạt. Git cảnh báo chuyển LF sang CRLF ở logisticsPerformance.test.ts |
| Kiểm tra biên riêng bằng Node | Xe 20ft 15/16 tấn, Van 5/6 tấn, kho 15/16 tấn. Đúng tải có điểm, vượt 1 tấn trả null trong cả ba cặp |

Bài mới kiểm tra thiếu hàng khi hết giờ, quá tải với dự toán 0, thử lại sau QA hoặc Logistics, không gọi hàm tạo hồ sơ và ghép ngành cho bài lỗi. Có kiểm tra hủy rời bài, kéo thả, nhấp chọn, AI, dỡ, đặt lại, C trên cả bốn xe, B trong kho, cảnh báo đồng thời, giải trình trống, khoảng trắng, 9 và 10 ký tự, bỏ trống dự toán. Kiểm tra hướng dẫn lần đầu, xem lại, lui bước, Escape, lưu trữ bị chặn, hết giờ và lời giải đóng mở. Bộ cũ chạy lại các luồng QA, ghép ngành, mở danh tính và báo cáo phụ huynh.

Lần chạy trung gian có lỗi nhập React không dùng và một bài mới dùng hết lô C trước khi thử các xe Van. Đã bỏ import thừa và đặt mỗi lần xếp 1 tấn trong bài thử. Bài cũ về tiêu đề được cập nhật để kiểm tra riêng 88 và 85 triệu. Luồng tích hợp cũ đặt cờ đã xem để tiếp tục thử trực tiếp trên bảng.

### Đối chiếu hồ sơ với 82c1b10

Nạp mã TypeScript từ Git và thư mục làm việc trong Node, chạy bốn phương án trên cùng phương án AI đổi Van 1 và 2. Mỗi phương án thử có và không gọi AI, ở mức một và hai nhiệm vụ. Cùng giải trình, dự toán trống, 120 giây, 3 lần sửa, 0 lần nhấp hoảng, không bác bỏ rõ ràng. Cả 20/20 tổ hợp trùng về điểm thành phần, điểm tổng hợp, Big Five, RIASEC kèm mã Holland, độ tin cậy, phân loại AI và danh sách ghép ngành. Khi có gọi AI, giữ nguyên đạt 64 điểm hồ sơ, đổi hai Van đạt 95 ở cả hai phiên bản. Hai phương án cùng 76 điểm nghiệp vụ.

### Giao diện

Chrome headless chạy bản production cục bộ. Đo chiều rộng trang và giới hạn hộp hướng dẫn khi thay đổi khung nhìn. Thử trang chủ, giới thiệu, sáu bước, bảng, sổ tay, Van nhận 10/5 tấn C với hai cảnh báo, AI và cảnh báo thời gian, nhập giải trình, chốt, xem kết quả và mở lời giải.

| Khung nhìn | Tràn ngang toàn trang | Hộp hướng dẫn vượt khung |
|---|---|---|
| 1920 × 1080 | Không phát hiện | Không |
| 1366 × 768 | Không phát hiện | Không |
| 768 × 1024 | Không phát hiện | Không |
| 390 × 844 | Không phát hiện | Không |
| 360 × 800 | Không phát hiện | Không |

Đây là phép đo DOM và thao tác lập trình. Chưa thử thiết bị cảm ứng thật, Safari, bàn phím ảo hoặc kiểm tra bằng mắt từng dòng chữ. Chưa xác minh Back thật trên từng trình duyệt. Không thể suy từ chiều rộng trang rằng mọi chi tiết đều không bị che.

## Tệp thay đổi

Các đường dẫn thành phần bên dưới tính từ `src/components/` khi không ghi thư mục gốc.

| Tệp | Mục đích |
|---|---|
| src/App.tsx | Tách lần lỗi, giữ kết quả và xác nhận rời bài |
| AppShell.tsx | Nhãn về trang chủ |
| CountdownTimer.tsx | Mốc thời gian tùy chọn cho Logistics |
| missions/LogisticsDispatchBoard.tsx | Hướng dẫn, sổ tay, điều kiện chốt, bảo vệ nộp một lần |
| missions/LogisticsGuide.tsx (mới) | Hộp hướng dẫn và cờ đã xem |
| missions/MissionBriefing.tsx | Chỉ dẫn đúng bố cục |
| missions/MissionDebrief.tsx | Thông báo lỗi, lời giải và bài học |
| missions/RulebookPopover.tsx | Tùy chọn đặt giữa và giữ tiêu đề cho Logistics |
| missions/TruckSlotCard.tsx | Cảnh báo thời gian, vùng thao tác và đích hướng dẫn |
| src/engine/MissionEvaluators.ts | So sánh nghiệp vụ, tiêu đề tài chính và dữ liệu lời giải |
| src/registry/index.ts | Mô tả thao tác |
| src/registry/logistics_coldchain/scenario.ts | Làm rõ lô A trễ 12 giờ |
| tests/integration/logisticsFlow.test.tsx | Mô phỏng người đã xem hướng dẫn |
| tests/integration/logisticsUx.test.tsx (mới) | Tám ca tích hợp mới |
| tests/unit/logisticsEvaluator.test.ts | Kiểm tra tiêu đề tài chính |
| tests/unit/logisticsPerformance.test.ts | Kiểm tra đánh đổi và các số liệu lời giải |
| LUCIDTASK_UX_UPDATE_REPORT.md (mới) | Báo cáo này |

## Phạm vi để trưởng nhóm quyết định

Sau khi rà soát thay đổi, nhóm C vẫn để nguyên. Các nội dung cần trao đổi gồm cơ chế AI tự phân bổ hay chỉ khuyên, cách nhận diện chấp nhận và bác bỏ, chênh 31 điểm do đổi Van, Big Five, RIASEC, ánh xạ và trọng số hồ sơ, độ tin cậy 60% và 100%, tổng hợp nhiều nhiệm vụ, Blind Matching, mở rộng nghề và nhiệm vụ. Nhận xét nghiệp vụ có thể khác nhãn hành vi nội bộ. Không dùng lời giải để kết luận học sinh hợp nghề.

## Danh sách kiểm tra thủ công

- [ ] Mở trong phiên mới, đi hết sáu bước, quay lại, bỏ qua và thử Escape. Kiểm tra đồng hồ bắt đầu sau lần đầu.
- [ ] Xếp hàng, nhập số và giải trình, mở lại hướng dẫn và sổ tay. Kiểm tra thời gian tiếp tục và dữ liệu còn nguyên.
- [ ] Chạm từng thẻ trên điện thoại, thử kéo thả trên máy tính. Đưa B ra bãi rồi dỡ hết. Thêm C và thử quá tải để xem nhiều cảnh báo.
- [ ] Kiểm tra bàn phím ảo, cuộn sổ tay, nút đóng, chữ và vùng chốt ở hai chiều màn hình.
- [ ] Thử giải trình trắng, 9 và 10 ký tự. Nộp quá tải và để hết giờ khi thiếu hàng. Xác minh không có đường sang hồ sơ từ bài lỗi.
- [ ] Hoàn thành QA trước, thử Logistics lỗi rồi hợp lệ. Thử lại theo thứ tự ngược và kiểm tra độ tin cậy.
- [ ] So bốn dòng kết quả, thử đổi Van, mở và thu gọn lời giải. Kiểm tra QA không có lời giải Logistics.
- [ ] Thử hủy và xác nhận về trang chủ, Back và tải lại trên trình duyệt thật với bài thử. Kiểm tra ghép ngành, mở danh tính, báo cáo phụ huynh và đường quay về.

## 1. Tổng quan

PR đưa điểm điều phối Logistics về ba kết quả đo được là chi phí, bảo quản và giao đúng hạn. Học sinh có thể kiểm tra từng khoản tiền và nguyên nhân hỏng hàng. Điểm nhiệm vụ được tách khỏi điểm hồ sơ hướng nghiệp. Trang chủ và giao diện nhiệm vụ cũng được chỉnh để dễ đọc hơn.

Nhánh `fix/duc-ui-ux` → `main`. Mốc so sánh khi review là `origin/main` tại `0505f65`. Phạm vi gồm commit `0b00973` và phần cập nhật tiếp theo. Loại thay đổi gồm tính năng, sửa lỗi, kiểm thử và tài liệu.

## 2. Phạm vi thay đổi so với main

- Cập nhật phông chữ, cỡ chữ, độ tương phản và cách hiển thị số ở khung ứng dụng, trang chọn nhiệm vụ, đồng hồ, giới thiệu, bảng thao tác, sổ tay, kết quả, hồ sơ, đối sánh và báo cáo gia đình.
- Điều chỉnh dữ liệu kịch bản, hướng dẫn tải trọng, quy tắc nhiệt độ và tổn thất Logistics. Dùng chung kiểm tra nhiệt độ giữa thẻ tài nguyên và bộ chấm.
- Bổ sung kiểm toán từng lô và vị trí, kiểm tra dữ liệu, chi phí gộp, trạng thái bảo quản, giao hàng, đánh giá AI và trường `performance`. Khi hết giờ, gửi phân bổ mới nhất.
- Cập nhật điều kiện nhận diện phương án tối ưu trong `ScoringEngine`, dữ liệu kiểm thử và các nhận xét liên quan. Giữ thuật toán đối sánh chương trình.
- Bổ sung kiểm thử nghiệp vụ, hồi quy và hai báo cáo. [Báo cáo phân tích](https://github.com/PhKah/LucidTask/blob/fix/duc-ui-ux/LOGISTICS_FORMULA_REVIEW.md) mô tả phiên bản trung gian. [Báo cáo cập nhật](https://github.com/PhKah/LucidTask/blob/fix/duc-ui-ux/LOGISTICS_FORMULA_UPDATE_REPORT.md) giải thích công thức cuối, các giả định và vị trí cần đọc. Số dòng trong mỗi báo cáo ứng với thời điểm lập báo cáo.

## 3. Lý do

Ở bản cũ, một số nhận xét gắn phương án mẫu với kết quả thực tế của người chơi. Phần hậu quả có thể bỏ sót lô khi nhiều loại hàng cùng hỏng. Điểm từng chịu tác động mạnh bởi việc giữ hay sửa AI. Trong phiên bản trung gian, phương án gây thiệt hại 696 triệu vẫn nhận 94 điểm hồ sơ. Điểm nghiệp vụ mới của phương án này là 53.

## 4. Nghiệp vụ và điểm Logistics

| Nội dung | main | Nhánh đề xuất |
|---|---|---|
| Cá hồi A | Giá trị khai báo 300 triệu/tấn. Kho và bãi đều bị tính trễ | 0 đến +4°C. Lưu kho ở 0°C chịu phạt 3 triệu/tấn/giờ × 12 giờ. Ngoài bãi hỏng 250 triệu/tấn, không cộng phạt trễ |
| Trái cây B | Cận dưới +4°C, nhãn chưa diễn đạt đủ dải | +2 đến +8°C. Hỏng 80 triệu/tấn khi lưu kho HP hoặc chờ 13 giờ vượt hạn 12 giờ |
| Thủy sản C | Cận dưới −22°C. Chưa tính hỏng trên xe chiều | −18°C trở xuống. Hỏng 120 triệu/tấn trên xe chiều hoặc ngoài bãi. Lưu kho đúng nhiệt và giao sáng hôm sau vẫn trong hạn |
| Phương án | Có thể nhận điểm dù thiếu hoặc quá tải | Sai dữ liệu, thiếu, thừa, quá tải xe hoặc kho đều không có điểm chính thức. Vẫn hiện kiểm toán tạm tính |
| Điểm hiển thị | Dùng chung điểm hồ sơ 50/35/15 | Điểm điều phối riêng, không cộng trừ trực tiếp vì AI, giải trình, dự toán hay thao tác nhanh |

Vận hành gồm 6 triệu cho xe 20ft và 3,5 triệu mỗi Van thực sự chạy, cộng 1,5 triệu mỗi tấn lưu kho. Thiệt hại gồm tiền hỏng và phạt trễ cho phần còn tốt. Tổng chi phí bằng vận hành cộng thiệt hại. Dự toán đối chiếu với thiệt hại, phân biệt nhập 0 và bỏ trống.

- F = 100 × tổng chi phí tối ưu / tổng chi phí thực tế.
- B = 100 × số tấn còn tốt / 42.
- G = 100 × số tấn đạt yêu cầu giao đúng hạn / 40.
- Điểm = làm tròn cuối cùng của 0,50 × F + 0,35 × B + 0,15 × G. Giới hạn từng tỷ lệ 0–100. Có hàng hỏng luôn không đạt bảo quản.

Xe chiều chở tối đa 30t trong 32t A và B. Lô C có 10t giao sáng vẫn đúng hạn. Vì vậy trần là 40t. Lưu kho 2t A cùng 10t C đạt cận dưới 72 triệu thiệt hại, vận hành 34,5 triệu. G đạt 100 tương ứng 40/42t thực tế, khoảng 95,24%.

| Tình huống | Thiệt hại | Vận hành | Tổng chi phí | Hỏng | Đúng hạn | Điểm |
|---|---:|---:|---:|---:|---:|---:|
| Tối ưu | 72 | 34,5 | 106,5 | 0t | 40t | 100 |
| Giữ AI | 160 | 31,5 | 191,5 | 2t | 40t | 76 |
| Sửa AI khiến 2t cá hồi hỏng, 1t trễ và 2t trái cây hỏng | 696 | 33 | 729 | 4t | 37t | 53 |

Đơn vị tiền trong bảng là triệu đồng. So sánh AI ưu tiên hợp lệ, tiếp theo ít tấn hỏng hơn, cuối cùng mới so điểm chưa làm tròn. Giữ nguyên, cải thiện, không cải thiện, làm tệ hơn và tự làm có nhận xét riêng.

## 5. UI/UX

- Be Vietnam Pro qua Google Fonts, chuẩn hóa cỡ chữ nhỏ và dùng số có độ rộng đều ở các vị trí cần đối chiếu.
- Gỡ dòng tên và tỷ trọng RIASEC cùng biểu tượng khỏi hai thẻ Logistics và QA. Dữ liệu trong registry vẫn tồn tại.
- Thẻ lô chỉ giữ thông tin nhanh. Sổ tay hiện có trình bày theo lô, đóng mở không mất tiến độ. Hiện đồng thời cảnh báo nhiệt độ và tải trọng khi cần.
- Trang kết quả tách tải trọng với bảo quản, tiền hỏng với phạt trễ, dự toán với chi phí vận hành, tỷ lệ giao thực tế với điểm theo trần khả thi.

## 6. Ảnh hưởng ngoài Logistics

Bảng QA thay đổi trình bày chữ. Luồng QA dùng chung trang kết quả nhưng tiếp tục đọc điểm và tiêu chí hiện tại của QA. Không sửa bộ chấm QA, dữ liệu chương trình hoặc thuật toán Blind Matching.

**Cần phân biệt hai mốc hồi quy.** So với main, nhánh đã có các thay đổi được thống nhất trước khi tách điểm, gồm mức trừ theo số tấn hỏng, điểm nền ổn định cảm xúc, đối chiếu dự toán, nhận diện giữ AI và điều kiện `isOptimal` cho điểm logic. Chúng có thể thay đổi kết quả hồ sơ so với main. Riêng bước thêm F/B/G giữ nguyên kết quả hồ sơ của phiên bản trung gian. `scores.composite` vẫn phục vụ hồ sơ và telemetry. `performance.score` chỉ dùng cho nghiệp vụ Logistics.

## 7. Kiểm tra thực tế trước khi tạo PR

| Kiểm tra | Kết quả |
|---|---|
| TypeScript, production build | Đạt với Node 24.22.0 và Vite 5.4.21 trên máy |
| Unit và integration | 59/59 đạt, 10/10 tệp, gồm Logistics, QA, Blind Matching, scoring, telemetry và sanity |
| Vitest với coverage V8 | 59/59 đạt lần chạy riêng. Phạm vi ba tệp engine được thu thập đạt 95,29% dòng và câu lệnh, 94,54% nhánh, 100% hàm. Không suy rộng ra toàn bộ giao diện |
| Kiểm tra trực tiếp bộ chấm | Ba trường hợp bảng trên khớp. Ma trận rỗng không có điểm. Bộ test có 190 cách chia nguyên tấn A, các vị trí B/C, dữ liệu lỗi, quá tải, hết giờ, dự toán và tính đơn điệu |
| Hồi quy hồ sơ | Chạy lại 776 lượt. Dấu kiểm kết quả Big Five, RIASEC, logic, composite và xếp hạng khớp mốc trước tách điểm trong báo cáo cập nhật |
| Trang chủ | Render React ra HTML có hai nhiệm vụ, không còn hai nhãn RIASEC. Kiểm thử tích hợp giữ luồng ẩn danh và mở khóa |
| Git | Đã kiểm tra diff và khoảng trắng so với main |

## 8. Chất lượng mã và phát hiện khi review

Không phát hiện lỗi nghiêm trọng chặn push trong phạm vi kiểm tra. Điểm mạnh là dùng chung hàm kiểm toán cho người chơi và hai phương án chuẩn, có kiểm thử đối chiếu tiền với giao diện và có trường riêng cho hiệu suất. Phần tính điểm trong `MissionEvaluators.ts` vẫn dài, tồn tại hai bộ tiêu chí song song. Khi chỉnh tiếp, cần tránh đọc nhầm tiêu chí hồ sơ trên trang kết quả.

## 9. Rủi ro và giới hạn

- Kịch bản giả định kho dùng được cả 0°C và −18°C với sức chứa chung. Không tính phí riêng chuyến sáng. Các đơn giá và quy tắc hỏng là dữ liệu mô phỏng. Khi đổi tải, lịch hoặc phí cần kiểm chứng lại phương án tham chiếu và nhãn cố định.
- Trái cây quá hạn ngoài bãi là tình huống ẩn của AI, chỉ được tính lúc kiểm toán. Trên bảng không có cảnh báo nhiệt độ cho lỗi quá hạn này.
- Phương án không hợp lệ vẫn có thể đi tiếp sang hồ sơ theo cơ chế cũ. Chấm giải trình theo độ dài và từ khóa vẫn thuộc hồ sơ cũ. Việc sửa AI có thể được ưu tiên vì ít tấn hỏng hơn dù tổng chi phí tăng.
- Phông chữ phụ thuộc tải từ mạng. Lần review này kiểm tra HTML và integration, chưa kiểm tra lại trực quan trên tablet, bản in A4, thiết bị thật, độ trễ telemetry và thời gian tải. Chưa xác nhận độ bao phủ UI, lint riêng hay đồng bộ đầy đủ với specs. CI cài mới từ lockfile có thể khác môi trường cục bộ.

## 10. Đề nghị Khánh tập trung review

1. Xác nhận cách ưu tiên bảo toàn hàng trước điểm khi so với AI và cách phân biệt 40/42t với G = 100.
2. Kiểm tra việc giữ điểm hồ sơ cho phương án không hợp lệ, cách ghi telemetry và hai nhãn điểm để tránh hiểu sai.
3. Đối chiếu thẻ trang chủ, sổ tay, bảng kiểm toán, màn hình nhỏ và in A4. Xem kết quả CI trên môi trường cài mới.

## 11. Mức độ sẵn sàng

Đủ điều kiện gửi review theo các kiểm tra bắt buộc ở máy cục bộ. Đề nghị chờ CI và quyết định của trưởng nhóm về các mục trên trước khi merge.

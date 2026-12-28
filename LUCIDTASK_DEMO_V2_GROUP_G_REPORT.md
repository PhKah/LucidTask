# LucidTask Demo V2 — Báo cáo nhóm G

## Kết luận cho Đức và Khánh

Đã triển khai G1–G3 trên `feat/duc-career-demo-v2`, nền `779211559d4f34d3dcb7e459f8acc98cfb1f5975`. Trước khi sửa đã chạy 142 test, sao lưu và so sánh từng byte của 13 file sửa và 6 file mới tại `%TEMP%\Lucid-preG-Ycszez`, kèm bản diff. Giữ nguyên báo cáo C, E, F. Khi quy tắc hiển thị hướng dẫn trong báo cáo F khác với G2, áp dụng G2.

| Phạm vi | Trước G | Sau G |
|---|---|---|
| G1 · Hỗ trợ | Một lời khuyên cố định, có thể gợi ý phương án hoặc quyết định | Ba mức tích lũy. Học sinh tự xếp hàng, đánh dấu và quyết định. |
| G2 · Hướng dẫn | Cờ đã xem lưu theo thiết bị hoặc tab có thể ẩn hướng dẫn với học sinh tiếp theo | Mỗi lượt tự mở từ bước 1. Chỉ lần tự mở đầu lượt chưa tính giờ. |
| G3 · Phản hồi | Hệ thống từng dựa vào việc xem AI để quyết định có so sánh bài hay không | Mọi bài Logistics đều được đối chiếu theo cùng tiêu chí. Hiển thị riêng số lượt gợi ý. |

## G1 · Nội dung và cách dùng

AI Co-pilot dùng câu biên soạn sẵn. Không có AI tạo sinh, API, khóa truy cập, dịch vụ tính phí hoặc phân tích bài theo thời gian thực. Các mức lần lượt là định hướng, phân tích và hướng dẫn cụ thể.

### Logistics

1. Hãy so sánh tổng khối lượng hàng hóa với tổng sức chứa của các xe chiều nay. Bạn cần xử lý lượng hàng còn lại như thế nào?
2. Hãy phân biệt hàng có thể giao trễ mà vẫn bảo quản được với hàng sẽ hỏng nếu phải chờ quá lâu.
3. Sau khi dành chỗ bảo quản cho thủy sản đông sâu, hãy tính lượng hàng không thể chở chiều nay. Với 2 tấn cần cân nhắc, thử so sánh tiền phạt khi lưu kho 2 tấn cá hồi với thiệt hại khi để 2 tấn trái cây ngoài bãi.

Căn cứ là 42 tấn hàng, 30 tấn sức chở chiều nay và 10 tấn thủy sản đông sâu cần bảo quản. Hai tấn là phần đánh đổi trong tình huống so sánh. Giao diện không suy đoán số tấn người chơi còn chưa xếp.

### QA

1. Hãy kiểm tra cả dữ liệu đơn hàng và quy trình thanh toán trước khi đưa ra quyết định mở bán.
2. Kiểm tra ngày tháng, thông tin liên hệ, đơn giá và thành tiền. Đối chiếu từng bước thanh toán với quy tắc nghiệp vụ.
3. Thử tìm ngày không tồn tại, số điện thoại thiếu chữ số, đơn giá âm hoặc thành tiền khác số lượng nhân đơn giá. Sau đó, kiểm tra điều kiện để xác nhận giao dịch thành công.

Gợi ý dựa trên 15 đơn và 7 bước thanh toán, không nêu mã đơn, vị trí lỗi, tổng số lỗi hay quyết định đúng. Xem gợi ý và xem trước sơ đồ ở bước 4 đều không thay cho việc chủ động mở Tab 2.

### Trạng thái và dữ liệu F3

- Hai bảng dùng chung `useHints`. Mỗi lượt có số đếm và trạng thái mở riêng. Bấm AI Co-pilot khi đang mở để thêm một mục. Sau 3/3 không phát thêm sự kiện hay mục mới. Đóng rồi mở lại chỉ hiện các mục đã dùng. Danh sách cuộn riêng, cao tối đa 30% chiều cao màn hình. Xóa thẻ hoặc phân bổ thu gọn gợi ý và giữ số lượt.
- Khi nộp, `hintCount` đi cùng bài làm và kết quả. Chỉ bài hợp lệ được lưu vào `lucidtask.careerSession.v1`, gồm cả QA 0 điểm. Không lưu nháp. Phản hồi sở thích, lựa chọn chương trình và mở danh tính tiếp tục dùng phiên F3.
- Trường mới là tùy chọn. Nếu thiếu, sai kiểu, ngoài 0–3, không nguyên hoặc mâu thuẫn với cờ xem trợ lý, giữ kết quả hợp lệ và ghi “Chưa có dữ liệu về số gợi ý đã dùng.” Không suy ra 0 từ phiên cũ. Hồ sơ được dựng lại sau khi tải trang. Xác nhận phiên mới xóa dữ liệu phiên, hủy thì giữ nguyên.

## G2 · Hướng dẫn và thời gian

Mỗi lần bảng nhiệm vụ được tạo, hướng dẫn bắt đầu từ bước 1/6. Không đọc hoặc ghi hai khóa hướng dẫn cũ để quyết định hiển thị. Khi xác nhận phiên mới vẫn dọn đúng hai cờ cũ nếu có. Không xóa toàn bộ storage.

Hoàn tất, bỏ qua hoặc Escape đặt mốc bắt đầu duy nhất. Xem lại không đổi mốc. Khi hết giờ, bảng lấy bài mới nhất và chặn gửi lặp. Chưa quyết định QA thì không có điểm chính thức. Gửi tay vẫn cần mở cả hai bảng, chọn quyết định và nhập ít nhất 10 ký tự hợp lệ. Hướng dẫn giữ minh họa DH-XXXX và không phát sinh thao tác nghiệp vụ.

## G3 · Phương án tham khảo và kết quả

Bỏ lời khuyên chọn phương án cũ và lời khuyên duyệt mở bán. Giữ ma trận mẫu cũ để so sánh và bộ dữ liệu kiểm thử QA. Đổi giới thiệu trên danh sách nhiệm vụ, nhận xét, tiêu chí đối chiếu và nội dung hồ sơ dùng chung với báo cáo phụ huynh, bản sao chép và bản in. Không suy luận tính cách hoặc năng lực từ việc dùng trợ lý. Kết quả tương đương, tốt hơn, có đánh đổi, kém hơn hoặc chưa đủ điều kiện phụ thuộc bài làm. Không còn phân loại SELF chỉ vì chưa mở trợ lý.

| Logistics, triệu đồng | Thiệt hại | Vận hành | Tổng | Điểm |
|---|---:|---:|---:|---:|
| Tối ưu | 72 | 34,5 | 106,5 | 100 |
| Tham khảo | 160 | 31,5 | 191,5 | 76 |
| Đánh đổi | 286 | 33 | 319 | 66 |
| Sai nghiêm trọng | 696 | 33 | 729 | 53 |

Thiệt hại gồm hỏng hàng và phạt giao trễ. Tổng cộng thêm vận hành. Bài tối ưu giảm 160 − 72 = 88 triệu thiệt hại, tăng 3 triệu vận hành nên tiết kiệm 85 triệu. Câu hiển thị lấy chênh lệch từ sổ chi phí của hai phương án.

> Bạn đã giảm 88 triệu đồng thiệt hại và tiết kiệm tổng cộng 85 triệu đồng sau khi tính chi phí vận hành so với phương án tham khảo.

Giữ nguyên Logistics 50/35/15, tải trọng, nhiệt độ, thời hạn, phí và phạt. QA vẫn tính 45/35/10/10, giữ mức phạt báo nhầm. Không thay đổi Big Five, RIASEC, 7 câu hỏi, 10 chương trình, đồng hạng, tổng hợp nhiều nhiệm vụ hay thuật toán Blind Matching.

## Kiểm thử và lỗi đã xử lý

| Kiểm tra | Trước G | Sau G |
|---|---:|---:|
| Test | 142/142, 16 bộ | 154/154, 18 bộ |
| Coverage dòng engine | 98,76% (321/325) | 98,77% (322/326) |
| Câu lệnh | 98,91% | 98,91% |
| Nhánh | 96,77% (360/372) | 96,72% (354/366) |
| Hàm | 100% | 100% |

`npm.cmd run test` và `npm.cmd run test:coverage` đều đạt. `npm.cmd run type-check`, `npm.cmd run build` và `git diff --check` đạt. Không có script lint. Cấu hình coverage chỉ đo engine, không đo React và storage. Thêm hàm mô tả số gợi ý, bỏ các nhánh nhận xét riêng theo cờ AI. Số dòng chưa phủ vẫn là 4 và số nhánh chưa phủ vẫn là 12, mẫu số thay đổi.

**Tự động.** So sánh các mức 0, 1, 2, 3 cho cả bốn phương án Logistics và QA 0, 10, 38, 80, 100 điểm. Các chỉ số nghiệp vụ, hậu quả, hồ sơ sau khi tách dòng số lượt và toàn bộ danh sách xếp hạng đều trùng. Mỗi trường hợp được lưu và đọc lại. Kiểm tra thêm phiên cũ, đếm khi bấm liên tục, thu gọn, hết giờ lúc mở gợi ý, thử lại, 6 hoán vị Van, 190 tổ hợp cá hồi, 25.920 tổ hợp QA, mẫu đánh dấu hàng loạt 33 điểm, 12 hồ sơ và bài sai không ghi đè bài hợp lệ.

**Điều chỉnh test cũ.** Các test luồng Logistics, QA và F nay bấm Bỏ qua khi bắt đầu hoặc thử lại. Test hướng dẫn kiểm tra hiển thị lại kể cả khi đã có cờ cũ hoặc storage bị chặn. Lần chạy chuyển đổi đầu có một test Logistics hết giờ chờ mãi vì chưa đóng hướng dẫn. Đã thêm thao tác bỏ qua trước khi tăng thời gian giả lập và giữ kiểm tra nộp một lần. Cập nhật câu chữ, tên nút, thông báo 88/85 và kiểm tra cùng kết quả đối chiếu thay cho SELF. Bài cũ thiếu số lượt phải hiển thị chưa có dữ liệu.

**Trực tiếp trên Chrome qua Playwright, bản production cục bộ.**

| Kích thước | Số gợi ý ở kết quả Logistics / QA | Kết quả |
|---|---|---|
| 360×800 và 1366×768 | 3 / 3 | Hoàn tất cả hai, F5 ở 1/2 và 2/2, khôi phục hai số đếm, lựa chọn, danh tính, báo cáo, hủy rồi xác nhận phiên mới và F5 về 0/2. |
| 390×844 | 0 / 2 | Khôi phục 2/2 và QA 0 điểm. |
| 768×1024 | 1 / 1 | Khôi phục 2/2 và QA 0 điểm. |
| 1920×1080 | 2 / 0 | Khôi phục 2/2 và QA 0 điểm. |

Trên cả năm kích thước đã mở đủ ba gợi ý ở cả hai nhiệm vụ, cuộn, đóng, mở lại, dùng bàn phím, sổ tay và hướng dẫn. Kiểm tra hình học phần tử, thao tác bấm và xem ảnh mẫu. Không thấy tràn ngang trang, nút bị che hoặc lỗi console ứng dụng trong các luồng đã chạy. Trên 360 và 1366 px còn thử về trang chủ, hai khóa cũ và Chrome reload với `ignoreCache` cho cả hai nhiệm vụ. Kiểm tra hết giờ dùng đồng hồ giả lập trong test.

**Bản in và giới hạn.** Đã xem báo cáo trên màn hình và xuất PDF từ hai kích thước. Mỗi PDF có 2 trang, MediaBox khoảng 595 × 842 điểm A4. Tệp tạm `%TEMP%\lucidG360.pdf` và `%TEMP%\lucidG1366.pdf`. MiKTeX chưa hoàn tất thiết lập nên chưa kiểm tra trực quan từng trang PDF hoặc in giấy. Chưa thử điện thoại vật lý, trình duyệt khác hoặc người dùng thật. Không có kết luận kiểm định khoa học. Khi storage bị chặn, không bảo đảm khôi phục sau F5.

## Danh sách file

Đối chiếu với bản sao trước G và Git. Cả 28 dòng là phạm vi tích lũy F + G. Cột G đánh dấu 23 file được sửa hoặc thêm riêng trong lượt G, gồm cả báo cáo này.

| File | G | Trạng thái so với commit nền |
|---|---|---|
| `LUCIDTASK_DEMO_V2_GROUP_F_REPORT.md` | Chỉ F | Mới |
| `LUCIDTASK_DEMO_V2_GROUP_G_REPORT.md` | Có | Mới |
| `src/App.tsx` | Có | Sửa |
| `src/components/missions/LogisticsDispatchBoard.tsx` | Có | Sửa |
| `src/components/missions/LogisticsGuide.tsx` | Có | Sửa |
| `src/components/missions/MissionBriefing.tsx` | Chỉ F | Sửa |
| `src/components/missions/MissionDebrief.tsx` | Có | Sửa |
| `src/components/missions/MissionGuide.tsx` | Chỉ F | Mới |
| `src/components/missions/QaDataWorkbench.tsx` | Có | Sửa |
| `src/components/missions/useHints.tsx` | Có | Mới |
| `src/engine/MissionEvaluators.ts` | Có | Sửa |
| `src/engine/ScoringEngine.ts` | Có | Sửa |
| `src/registry/index.ts` | Có | Sửa |
| `src/registry/logistics_coldchain/scenario.ts` | Có | Sửa |
| `src/registry/qa_data_cleaning/scenario.ts` | Có | Sửa |
| `src/storage/careerSessionStorage.ts` | Có | Mới |
| `src/types/mission.ts` | Có | Sửa |
| `tests/integration/groupF.test.tsx` | Có | Mới |
| `tests/integration/groupG.test.tsx` | Có | Mới |
| `tests/integration/logisticsFlow.test.tsx` | Có | Sửa |
| `tests/integration/logisticsUx.test.tsx` | Có | Sửa |
| `tests/integration/qaDataFlow.test.tsx` | Có | Sửa |
| `tests/integration/qaGuide.test.tsx` | Có | Mới |
| `tests/setup.ts` | Chỉ F | Sửa |
| `tests/unit/careerSessionStorage.test.ts` | Chỉ F | Mới |
| `tests/unit/groupG.test.ts` | Có | Mới |
| `tests/unit/logisticsEvaluator.test.ts` | Có | Sửa |
| `tests/unit/logisticsPerformance.test.ts` | Có | Sửa |

## Đức và Khánh kiểm tra trước khi push

1. Chạy `npm.cmd run dev`. Mở Logistics, chờ ở bước 1 rồi bỏ qua. Kiểm tra đồng hồ bắt đầu và trợ lý hiện 0/3.
2. Xếp một lô, mở một gợi ý, đóng và mở lại. Kiểm tra vẫn 1/3 và hàng còn nguyên. Mở đến 3/3. Xem lại hướng dẫn rồi nhấn Escape, kiểm tra giờ vẫn giảm.
3. Nộp phương án, xem số lượt và đối chiếu chi phí. F5 kiểm tra 1/2. Thử lại để xác nhận bước 1 và 0/3.
4. Vào QA, xem đủ hướng dẫn, dùng gợi ý, chọn quyết định và nhập lý do. Kiểm tra chưa gửi được trước khi tự mở sơ đồ. Mở sơ đồ rồi nộp.
5. Phản hồi sở thích, chọn chương trình, mở danh tính, F5 và xem báo cáo. Đối chiếu số lượt từng nhiệm vụ và xem trước bản in.
6. Về trang chủ, thử hủy rồi xác nhận phiên mới. Kiểm tra 0/2 và hướng dẫn mỗi lượt.

**Đánh giá** — Sẵn sàng để nhóm kiểm tra trước khi quyết định commit và push. Chưa stage, commit, push, làm PR hay triển khai.

## G4 · Thanh công cụ gọn và ổn định trên desktop

### Lỗi ban đầu và hạn chế của lần sửa đầu

Khi đóng gợi ý ở 3/3, nhãn “Mở lại” làm nút rộng hơn. Trước G4, dù đã bật tabular-nums, Be Vietnam Pro trong Chrome vẫn cho vùng đồng hồ rộng 104,25 → 104,81 → 104,22 px ở 09:55 → 09:54 → 09:53. Ngay sát ngưỡng flex-wrap, thay đổi nhỏ này đẩy cả nhóm xuống hàng. QA ở 1146 px đã nhảy 60 → 92 → 60 px. Logistics ở 1536 px nhảy 62 → 92 px khi đổi 10:00 → 09:59.

Bản sửa đầu giữ chỗ 216 px cho AI và 152 px cho đồng hồ. Ở 1366 px hai nhóm Logistics cần khoảng 629 + 790 px, vượt chiều rộng thanh 1326 px trước cả khi tính lề. Vì vậy nhóm nút luôn xuống hàng, để trống bên phải. Bản điều chỉnh khôi phục một hàng khi đủ chỗ.

### Cách sửa

- Bên trái là thông tin tuyến hoặc nhiệm vụ và lịch. Bên phải lần lượt là Hướng dẫn, Sổ tay, AI, nút xóa và đồng hồ. Đưa AI và Xóa thẻ QA từ hàng tab lên thanh chính. Thời hạn 20:00 vẫn hiện cùng lịch, bỏ phần lặp trong tiêu đề. Logistics cũng hiển thị lịch xe trên mobile.
- Nhóm thông tin được phép co và xuống dòng trước khi phải tách hai nhóm. Nhóm nút có thể tự xuống hàng trên màn hình hẹp. Thu gọn khoảng cách và đệm, giữ cỡ chữ, màu và phông hiện có. Không dùng overflow hidden để che nội dung.
- AI rộng 148 px, cao 38 px tại zoom 100%. Khi đóng dùng nhãn “AI 3/3 · Mở lại”, tên truy cập và tooltip phân biệt nhận mới, mở lại và đã dùng hết. Đồng hồ rộng 112 px, cao 36 px, vùng số 56 px với tabular-nums. Trong phút cuối, nhãn GIỜ G thay biểu tượng đồng hồ trong cùng khung. Giữ nguyên cách tính thời gian và số gợi ý.

### Phép đo thực tế

Đã chạy bản production cục bộ bằng Playwright và Chrome headless, nạp Be Vietnam Pro từ các tệp Google Fonts đã lưu tạm và chờ phông tải xong. Dùng đồng hồ giả lập. Đo khung thanh, đồng hồ, từng nút và tọa độ đầu nội dung bên dưới bằng getBoundingClientRect, làm tròn 0,1 px.

| Viewport, zoom 100% | Chiều cao Logistics | Chiều cao QA |
|---|---:|---:|
| 360 × 800 | 190 | 212 |
| 390 × 844 | 190 | 212 |
| 768 × 1024 | 88 | 88 |
| 1024 × 768 | 64 | 82 |
| 1280 × 720 | 58 | 58 |
| 1366 × 768 | 58 | 58 |
| 1440 × 900 | 58 | 58 |
| 1920 × 1080 | 58 | 58 |

- Ở 1366 px, Logistics giảm từ 92 xuống 58 px, đầu bảng hàng từ y = 169 lên 135. QA từ 60 xuống 58 px và có đủ năm điều khiển bên phải. Tọa độ x của Hướng dẫn / Sổ tay / AI / Xóa / Đồng hồ lần lượt là 717 / 805 / 953 / 1105 / 1224 cho Logistics và 742 / 833 / 981 / 1135 / 1224 cho QA, làm tròn đến px. Khi đóng gợi ý, cả hai bảng bắt đầu ở y = 135.
- **Ngưỡng một hàng đo được** là 1273 px cho Logistics và 1199 px cho QA. Ở 1272 và 1198 px tương ứng, lịch chuyển xuống dưới tiêu đề, thanh cao 64 px, các nút vẫn thẳng hàng. Kiểm tra thêm 21 chiều rộng sát các ngưỡng của mỗi nhiệm vụ. Đây là kết quả theo môi trường đo, không phải breakpoint cố định.
- Với mỗi nhiệm vụ, đã kiểm tra 0/3, từng lần thêm, đóng và mở lại đến 3/3, bấm lặp ở 3/3, sổ tay, xem lại hướng dẫn, thử lại và tải lại trang. Không phát hiện đổi hàng, chồng nút, tràn ngang hoặc thay đổi vị trí do đếm giờ. Bảng bên dưới chỉ dịch chuyển theo chủ đích khi mở và đóng gợi ý.
- Đã đo 10:00 → 09:59, 09:55 → 09:54 → 09:53, 09:10 → 09:09, 01:01 → 01:00 → 00:59 và từng giây từ 00:10 đến 00:01. Ở 00:00 ứng dụng chuyển sang kết quả, thanh không còn để đo. Lượt mới trở lại 10:00 và 0/3.
- Đã thử zoom thật 80%, 90%, 100%, 110%, 125% trên Chrome desktop trong hồ sơ tạm, đối chiếu devicePixelRatio và chiều rộng cửa sổ. Cả hai nhiệm vụ giữ một hàng ở cửa sổ desktop rộng 1920 px, không thay đổi theo giây tại cùng mức zoom.
- Đã xem trực tiếp ảnh trước và sau tại 1366 px, gồm 0/3, mở 3/3, đóng 3/3 và ảnh 360 px của cả hai nhiệm vụ. Ảnh nằm ngoài repo tại `%TEMP%\Lucid-preG4-f5TzjV`.

### Hồi quy và giới hạn

156/156 bài đạt trong 18 bộ, gồm đủ 154 bài trước G4 và hai bài G4. Đã cập nhật kỳ vọng kích thước và kiểm tra tên truy cập khi mở lại. Lượt đầu báo timeout khi dừng worker sau khi các bài đã đạt. Chạy lại riêng `npm.cmd run test -- --maxWorkers=3` và `npm.cmd run test:coverage -- --maxWorkers=3` đều trả mã 0. Coverage engine giữ 98,77% dòng (322/326), 98,91% câu lệnh, 96,72% nhánh, 100% hàm. Type-check, build và git diff --check đạt. jsdom kiểm tra lớp CSS và hành vi, Chrome đo bố cục.

Bộ hồi quy giữ đủ hướng dẫn đầu lượt, ba gợi ý tích lũy, khôi phục hồ sơ F3, điều kiện gửi QA, sáu hoán vị Van, tổng chi phí 106,5 / 191,5 / 319 / 729 triệu và điểm 100 / 76 / 66 / 53. Không sửa công thức, ghép chương trình hoặc báo cáo phụ huynh. Chưa kiểm tra thiết bị vật lý, Firefox, Safari hoặc phông thay thế.

### File và kiểm tra trước khi push

G4 thay đổi `src/components/CountdownTimer.tsx`, `src/components/missions/{LogisticsDispatchBoard,QaDataWorkbench,RulebookPopover,useHints}.tsx`, `tests/integration/groupG.test.tsx` và báo cáo này. So với danh sách 28 file G1–G3 ở trên, thêm CountdownTimer và RulebookPopover. Tổng F1–F4 và G1–G4 gồm 20 file sửa, 10 file mới. Đã sao lưu 29 file trước lần điều chỉnh tại `%TEMP%\Lucid-compact-JCnMc5`.

Đức và Khánh có thể mở từng nhiệm vụ ở 1366 px, bỏ qua hướng dẫn, dùng đủ ba gợi ý, đóng và theo dõi mép bảng qua 09:55–09:53. Sau đó mở lại, đóng vài lần, thử sát ngưỡng trên và kiểm tra GIỜ G. Sẵn sàng để nhóm review. Chưa stage, commit, push hoặc deploy.

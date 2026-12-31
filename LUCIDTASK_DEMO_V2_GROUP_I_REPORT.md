# LucidTask Demo V2 · Báo cáo nhóm I

**Ngày kiểm tra 30/12/2026 · Dành cho Đức và Khánh**

## 1. Phạm vi và mốc đối chiếu

Ưu tiên Logistics, sau đó đồng bộ nhận xét QA, hồ sơ, ghép chương trình, báo cáo gia đình và thao tác trên màn hình nhỏ. Ba câu hỏi cần trả lời riêng là phương án đạt kết quả gì, học sinh đã làm được việc gì trong ca, và em thích việc gì. Một lần làm bài không kết luận năng lực lâu dài.

- Workspace `C:\Users\DUC\it3180\aims\LucidTask-demo-v2`, remote [PhKah/LucidTask](https://github.com/PhKah/LucidTask).
- Nhánh `feat/duc-career-demo-v2`, nền nhóm H `07346d73bad871930e2b0665ffb7ca085880b2b4`. Ban đầu sạch, đúng nhánh và HEAD dự kiến. Đã tạo bản sao `git archive` bên ngoài repo tại `%TEMP%\lucidI-17eee251-e434-4a1c-bd56-b9de4663df7a\base.zip`.
- Không tìm thấy AGENTS.md trong cây dự án. Đối chiếu báo cáo C, E, F, G, H, hai tài liệu công thức Logistics và mã nguồn liên quan. Không chỉnh tài liệu lịch sử.
- Baseline trước sửa trên Windows, Node 24.22.0. Vitest thường và có đo độ phủ đều **159/159 trong 18 tệp**. TypeScript và production build đạt. Coverage dòng 98,77% (322/326), câu lệnh 98,91% (366/370), nhánh 96,73% (355/367), hàm 100% (84/84).

## 2. Bảng thay đổi I1–I19

| Mục | Trước và nguyên nhân | Sau và cách kiểm tra | Trạng thái |
|---|---|---|---|
| I1 | Hồ sơ gán tải trọng tốt cố định, dùng tên câu hỏi làm tên năng lực. Chỉ cần còn một ít hàng tốt là nhận mức một phần | Xét riêng xe, chi phí, bảo quản, đúng hạn. Tách dự toán, tên kỹ năng và câu hỏi. Xem mục 3 | Đạt |
| I2 | Có điểm bằng chứng là được khen quyết định, bỏ qua báo nhầm | Chặn có lý do đúng nhưng báo nhầm bước chỉ được mức một phần. Giữ điểm QA | Đạt |
| I3 | Tìm sở thích qua các quan sát đã có, nhánh mặc định suy ra không thích | Đọc câu trả lời theo ID. Thiếu thực hành có hướng dẫn riêng, dùng chung cho bản in và sao chép | Đạt |
| I4 | Bỏ qua và không thích đều có ưu tiên 0 | Bốn nhóm sở thích, xét bằng chứng trong nhóm, ghi đồng hạng | Đạt |
| I5 | Hướng dẫn yêu cầu đúng ô trong khi bộ chấm nhận mã đơn và loại lỗi | Sửa đề, hướng dẫn, bảng, sổ tay, kết quả. Chọn ô chỉ để mở thẻ của đơn | Đạt |
| I6 | Cột sản phẩm và số lượng mượn khóa của khách và thành tiền | Một ánh xạ cho 10 cột và bộ chọn. Không tự chọn hay tô gợi ý dễ nhầm với thẻ đã gắn | Đạt |
| I7 | Chuyển thẻ từ đơn gốc sang đơn sau, phụ thuộc thẻ còn lại | Đối soát một lỗi mỗi cặp, giữ thẻ theo dòng thật, tính riêng thẻ dư sai | Đạt |
| I8 | Đếm cả đúng một phần vào số lỗ hổng tìm được | Ghi số vị trí, nguyên nhân, bỏ sót và báo nhầm riêng. Đúng vị trí vẫn được nửa phần | Đạt |
| I9 | Phép tính phần trăm số thực làm hụt nửa điểm | Quy đồng, làm tròn một lần, kiểm lại đúng điểm cũ khi phục hồi. Xem mục 4 | Đạt |
| I10 | Sổ tay thiếu quy tắc luồng | Bổ sung giá trị thanh toán, điều kiện xác nhận, thu và hoàn tiền. Không chỉ số bước lỗi | Đạt |
| I11 | Thông báo theo số thẻ nhưng ghi giờ cố định | Bỏ 19:53, 19:56 và 19:58. Tách bối cảnh 19:45–20:00 khỏi 10 phút làm bài, ghi rõ hậu quả mô phỏng | Đạt |
| I12 | Chuỗi liền không có điểm ngắt kéo rộng kết quả | Cho phép ngắt từ ở bất kỳ ký tự nào trong hai đoạn giải trình, giữ nguyên nội dung | Đạt |
| I13 | Ô chỉ bắt sự kiện chuột, cuộn mất mã | Nút thật trong ô, một điểm Tab, mũi tên, Enter, Space, Escape, trả focus, mã đơn cố định | Đạt |
| I14 | Đủ 10 ký tự kể cả chỉ có số | Giữ kiểm tra sau trim, thêm hướng dẫn và lời nhắc nhẹ cho toàn chữ số hoặc một ký tự lặp. Không chấm chất lượng văn bản | Đạt |
| I15 | HTML trỏ tới vite.svg không tồn tại | SVG chữ L theo màu nền và điểm nhấn hiện có, đóng gói trong dist | Đạt |
| I16 | Nhãn bình chọn có thể hiểu là số người dùng toàn nền tảng | Ghi lượt bấm trên thiết bị này, một người có thể bấm nhiều lần, giữ localStorage | Đạt |
| I17 | Đối chiếu dự toán với thiệt hại tạm tính của bài dở hoặc quá tải | Chặn đối chiếu từ bộ tính, báo số đã phân bổ và còn thiếu. Dự toán hợp lệ quy về đồng | Đạt |
| I18 | Kết quả chưa phân biệt gửi tay với nộp khi hết giờ | Truyền cờ hết giờ từ cả hai bàn làm việc. Báo thiếu, chưa xong hoặc đã có giải trình | Đạt |
| I19 | Thẻ chỉ ghi dải thiết bị, dễ nhầm với nhiệt độ đang dùng | Ghi thêm đang vận hành +4°C trên xe, −18°C ở kho. Bãi không làm lạnh | Đạt |

## 3. Bằng chứng, năng lực và phản hồi

### Quy tắc phân mức trong MVP

Những mốc dưới đây là **quy ước thiết kế phục vụ phản hồi trong một ca, chưa kiểm định với học sinh thật**. Chúng không chia lại điểm nhiệm vụ. Bài không hợp lệ không sinh quan sát, không tăng tiến độ và không ghi đè kết quả hợp lệ trước đó.

| Năng lực | Làm tốt trong ca này | Đã thể hiện một phần | Cần luyện thêm | Chưa đủ dữ liệu đánh giá |
|---|---|---|---|---|
| Xếp hàng theo tải trọng | Đủ 30 tấn trên xe đúng tải | Từ 5 đến dưới 30 tấn | Có chở nhưng dưới 5 tấn | Không dùng xe chiều |
| Lựa chọn phương án tiết kiệm chi phí | Phương án tối ưu 106,5 triệu | Tổng cao hơn tối ưu nhưng không quá 191,5 triệu tham khảo | Cao hơn tham khảo | Không đánh giá bài không hợp lệ |
| Bảo quản hàng hóa | Không hỏng | Hỏng trên 0 và dưới 10 tấn | Hỏng từ 10 tấn | Không đánh giá bài không hợp lệ |
| Điều phối giao hàng đúng hạn | 40 tấn tốt đúng hạn | Thiếu trên 0 đến 5 tấn so với 40 | Thiếu trên 5 tấn | Không đánh giá bài không hợp lệ |
| Tìm bất thường trong bảng đơn hàng | Điểm dữ liệu 100 | Lớn hơn 0, dưới 100 | 0 | Bảng hiện ngay khi bắt đầu, giữ quy tắc E |
| Tìm nguyên nhân lỗi thanh toán | Điểm luồng 100 | Lớn hơn 0, dưới 100 | 0 khi đã mở | Chưa mở sơ đồ |
| Cân nhắc rủi ro trước khi mở bán | Chặn, đúng ít nhất một nguyên nhân nghiêm trọng và không báo nhầm bước nào | Chặn nhưng chưa có nguyên nhân đúng hoặc có báo nhầm bước | Duyệt khi còn lỗi nghiêm trọng | Chưa quyết định thì bài không hợp lệ |

**Vì sao chọn các mốc Logistics**

- Bơ và trái cây có 32 tấn có thể đi chiều nay, nhiều hơn 30 tấn chỗ xe. Tính tổng trên các xe thực dùng, số xe có hàng, số xe đầy tải và chỗ trống sau kiểm tra từng giới hạn. 5 tấn là một chuyến Van nhỏ nhất. Không thưởng riêng cho số xe, không tính kho và bãi, không phạt lỗi lạnh lần nữa vào tải trọng. Hoán đổi Van giữ nguyên hồ sơ.
- So chi phí toàn phương án với tối ưu và tham khảo. Dự toán chỉ so với **thiệt hại** của chính phương án đó. Đúng dự toán có thể đi cùng phương án đắt. Bỏ trống hoặc nhập sai không thay đổi điểm, không chứng minh khả năng tính đúng. Nhận xét riêng ghi sai lệch bằng đồng và gợi ý kiểm tra.
- 10 tấn là cỡ lô nhỏ nhất. Mất lượng tương đương cả một lô là mốc cần luyện thêm. Báo loại hàng, lượng hỏng và điều kiện cụ thể từ kiểm toán từng vị trí. Không kết luận học sinh tự tìm ra nguyên nhân.
- So hàng tốt đúng giờ với 40 tấn khả thi. Thiếu tối đa một chuyến Van là mức một phần. Ví dụ, bảo toàn đủ nhưng trễ 3 tấn vẫn có 39 tấn đúng hạn. Làm hỏng 2 tấn trái cây có thể đạt 40 tấn đúng hạn nhưng bảo quản chỉ ở mức một phần.

**QA và đơn trùng**

Giữ điểm dữ liệu và luồng bằng tỷ lệ phát hiện có trọng số trừ tỷ lệ báo nhầm, nhân 100, làm tròn và giới hạn 0–100. Đúng loại hoặc nguyên nhân được 1, chỉ đúng vị trí được 0,5. Mẫu số lỗi và mẫu số sạch tương ứng là 8 và 7 cho dữ liệu, 2 và 5 cho luồng. Điểm QA = làm tròn (0,45 × dữ liệu + 0,35 × quy trình + 10 nếu chặn + 10 nếu chặn có nguyên nhân nghiêm trọng đúng). Báo nhầm quy trình ảnh hưởng điểm luồng như cũ. Chất lượng quyết định được mô tả riêng.

Hai cặp DH-1105/1110 và DH-1112/1114 có hai dòng nhưng mỗi cặp chỉ có một lỗi. Gắn trùng ở một trong hai hoặc cả hai đều nhận một lần. Nếu có thẻ trùng và một thẻ khác, giữ một đúng và một báo nhầm. Nếu chỉ có một thẻ sai, tính một lệch loại. Nếu cả hai sai, tính một lệch loại và một báo nhầm. Không gắn thì bỏ sót một. Gỡ thẻ chỉ thay đổi dòng được gỡ. Ví dụ, chặn, không gắn bước nào, chọn đúng ngày sai DH-1102, gắn trùng DH-1105 và sai ngày DH-1110. Trước đây 1 đúng, 1 lệch, 1 báo nhầm, dữ liệu 4 và tổng 12. Hiện tại 2 đúng, 0 lệch, 1 báo nhầm, dữ liệu 11 và tổng 15.

### Hồ sơ, thẻ và báo cáo phụ huynh

- Tên kỹ năng tách khỏi lời câu hỏi. Giữ ID và liên hệ RIASEC. Chỉ dùng phản hồi Thích cho các liên hệ đã có. Không kết luận Big Five, mã Holland, tỷ lệ tương thích hay độ tin cậy.
- So theo thứ tự Thích → Bình thường → Chưa phản hồi → Không thích. Trong từng nhóm, bằng chứng tốt rồi một phần được ưu tiên. Cần luyện thêm và chưa đủ dữ liệu đều không cộng ưu tiên. ID chỉ sắp ổn định các thẻ đồng hạng. Vẫn có 5 hoặc 10 chương trình, tên trường ẩn đến khi chọn và mở khóa.
- Thích nhưng chưa làm vẫn có phản hồi và gợi ý thử lại. Không vào nhóm vừa thích vừa làm tốt hoặc nhóm luyện thêm. Đọc câu trả lời theo từng câu, chỉ nhắc tới việc không thích khi có lựa chọn thực. Bản xem, bản in và sao chép dùng cùng dữ kiện, hướng dẫn gia đình và lý do của chương trình đã chọn.
- Sau F5 dựng lại từ dữ kiện đã nộp. Giữ tiến độ, lựa chọn và trạng thái mở danh tính theo nhóm F. Không lưu bản nháp hay văn bản giải trình riêng tư.

## 4. Tài chính và sửa làm tròn

Đơn vị dưới đây là triệu đồng trừ khi ghi rõ. Xe 20ft 15 tấn đến 17:30, ba Van 5 tấn đến 18:00 đều giao A đúng hạn. Xe chạy ở +4°C, kho 15 tấn chạy ở −18°C. A 18 tấn có hai chế độ riêng +2 đến +4°C và −25 đến −10°C. B 14 tấn chỉ chờ bãi tối đa 12 giờ, C 10 tấn cần −18°C trở xuống. Bãi không làm lạnh. Chờ 14:30 đến 03:30 là 13 giờ. Hạn A 18:00 đến khi giao 06:00 sáng mai là trễ 12 giờ.

- Hỏng = 200 × tấn A hỏng + 80 × tấn B hỏng + 120 × tấn C hỏng. Phạt = 3 × 12 × tấn A còn tốt giao trễ. Thiệt hại = hỏng + phạt. Một phần hàng chỉ bị tính hỏng một lần, không phạt trễ trên phần đó.
- Vận hành = 6 nếu dùng xe 20ft + 3,5 × số Van dùng + 1,5 × số tấn kho. Xe không có hàng và bãi đều miễn phí. Tổng = thiệt hại + vận hành.
- Với T là tổng chi phí **bằng đồng**, G là tấn còn tốt, D là tấn tốt đúng hạn, điểm trước làm tròn = 50 × min(106.500.000, T)/T + 35 × G/42 + 15 × min(D, 40)/40. Điểm thành phần hiển thị có thể rút gọn, không lấy số đã rút gọn để cộng.
- Quy đồng mẫu M = T × 42 × 40. Tử N = 50 × min(106.500.000, T) × 42 × 40 + 35 × G × T × 40 + 15 × min(D, 40) × T × 42. Kết quả = phần nguyên của (2N + M)/(2M). Đúng nửa làm tròn lên, không thêm epsilon. Với tấn nguyên của giao diện, ngay cả cận trên thô T ≤ 5.920.000.000 + 18 × 36.000.000 + 39.000.000 đồng cũng cho 201 × M dưới 2^53. Các tích, tổng là số nguyên biểu diễn chính xác. Khoảng phân số khác mốc nguyên ít nhất 1/(2M), lớn hơn sai số làm tròn máy ở thang điểm này.
- Bản ghi mới có `scoringVersion: 2`. Nếu điểm cũ khác, chỉ xét bản chưa có trường phiên bản và đã qua kiểm tra dữ kiện. Logistics phải tái hiện đúng phép tính cũ và mới cao hơn đúng 1, không chấp nhận mọi sai lệch ±1. QA phải tái hiện được điểm từ quy tắc cặp cũ. Dùng điểm mới dựng lại hồ sơ, lưu theo phiên bản mới ở lần ghi tiếp theo. Dữ liệu lỗi chỉ ảnh hưởng nhiệm vụ đó.

### Kết quả trước và sau

Ký hiệu T = tốt, P = một phần, L = luyện thêm, ? = chưa đủ dữ liệu. Cột bốn mức theo thứ tự **xe / chi phí / bảo quản / đúng hạn**.

| Trường hợp | Trước | Sau |
|---|---|---|
| 42 tấn ngoài bãi | 1 điểm, tải trọng tốt | 1 điểm, ? / L / L / L, không có xe nào được dùng |
| 1 tấn C lên Van, 41 tấn ngoài bãi | 1 điểm, tải trọng tốt | 1 điểm, L / L / L / L, còn chỗ 29 tấn |
| Tối ưu, dự toán 5.920 thay vì 72 | 100, khen so sánh chi phí dù lệch 5.848 | 100, công nhận chọn phương án rẻ nhất, tách lệch 5.848.000.000 đồng và hướng dẫn kiểm tra |
| Tối ưu, dự toán trống | 100, tiêu chí so sánh chi phí tốt | 100, chỉ đánh giá lựa chọn, chưa có dự toán để đối chiếu |
| Trễ 2 tấn bơ | 100, T / T / T / T | 100, T / T / T / T, 30 tấn trên xe, 40 đúng hạn |
| Trễ 3 tấn bơ | 87, T / P / T / P | 87, P / P / T / P, 29 tấn trên xe, 39 đúng hạn |
| Trễ 4 tấn bơ | 79, T / P / T / P | 79, P / P / T / P, 28 tấn trên xe, 38 đúng hạn |
| Trễ 5 tấn bơ | 73, T / L / T / P | 73, P / L / T / P, 27 tấn trên xe, 37 đúng hạn |
| QA chặn, đúng 1 nguyên nhân, 5 báo nhầm, không phát hiện lỗi đơn | 20 điểm, quyết định tốt | 20 điểm, một phần. Nêu đúng 1/2 và 5 báo nhầm |
| Chỉ thích tìm nguyên nhân thanh toán, chưa mở sơ đồ | Có thể khuyên tôn trọng việc con không thích | Giữ Thích, thiếu dữ liệu và mời thử lại |
| Chỉ không thích một hoạt động | Có thể đồng hạng hoặc vượt hoạt động chưa phản hồi | Xếp sau mọi hoạt động chưa phản hồi, vẫn có thẻ |

### Các nhóm nửa điểm đã đối chiếu

| Điểm toán học | Trước | Sau | Số cấu hình |
|---:|---:|---:|---:|
| 9,5 | 9 | 10 | 27 |
| 22,5 | 22 | 23 | 19 |
| 26,5 | 26 | 27 | 27 |
| 27,5 | 27 | 28 | 9 |
| 30,5 | 30 | 31 | 44 |
| 45,5 | 45 | 46 | 3 |
| Tổng | | | **129** |

Mẫu A tổng 2.662,5 và mẫu B tổng 2.556 lần lượt được 27 và 31. Giữ số tấn không đổi và tăng chi phí 1 đồng cho kết quả 26 và 30, giảm 1 đồng cho 27 và 31. Các phép thử ±1 đồng kiểm riêng hàm tính, không đổi đơn giá trong đề.

## 5. Dự toán, giải trình và hết giờ

- Nhập theo triệu đồng, nhận dấu phẩy hoặc chấm. Làm tròn theo chữ số thập phân thứ bảy để quy về đồng. 72,0000004 → 72.000.000đ và có ghi làm tròn. 72,0000005 → 72.000.001đ. Số 0 khác bỏ trống. Số âm, chữ và số không thể quy đổi an toàn bị chặn khi gửi tay. Khi hết giờ bỏ dự toán không hợp lệ theo quy tắc cũ.
- Thiếu hàng, quá tải xe hoặc kho đều không có điểm. Chỉ hiển thị khoản tạm tính và thiếu bao nhiêu tấn. Ví dụ 5/42 còn thiếu 37, không gọi 72 triệu là cao hơn thực tế. Thử lại không hợp lệ vẫn giữ bài hợp lệ lần trước qua F5.
- Gửi tay cần ít nhất 10 ký tự sau khi bỏ khoảng trắng hai đầu. Lời nhắc khi chỉ có số hoặc lặp một ký tự không khóa gửi và không chấm văn phong. Giải trình dài có thể xuống dòng. Hết giờ tự nộp, phân biệt chưa viết, đang viết dưới 10 ký tự và đã có giải trình. Không suy luận năng lực lập luận từ độ dài.
- Logistics hợp lệ vẫn chấm dù thiếu lời giải thích. QA gửi tay cần mở cả hai bảng và có quyết định. Hết giờ đã có quyết định thì chấm, chưa mở sơ đồ thì chưa đủ quan sát luồng. Thiếu quyết định là không đạt yêu cầu nộp và không có điểm. Điểm 0 hợp lệ vẫn lưu.

## 6. Số liệu kiểm thử Logistics

| Phương án | Thiệt hại | Vận hành | Tổng | Điểm |
|---|---:|---:|---:|---:|
| Trễ 2 tấn A | 72 | 34,5 | 106,5 | 100 |
| Trễ 3 tấn A | 108 | 36 | 144 | 87 |
| Trễ 4 tấn A | 144 | 37,5 | 181,5 | 79 |
| Trễ 5 tấn A | 180 | 39 | 219 | 73 |
| 2 tấn B ngoài bãi | 160 | 31,5 | 191,5 | 76 |
| 2 tấn B trong kho | 160 | 34,5 | 194,5 | 76 |
| Hỏng 1 B, trễ 1 A | 116 | 33 | 149 | 85 |
| Hỏng 1 A, trễ 1 A | 236 | 33 | 269 | 69 |
| 2 A ngoài bãi | 400 | 31,5 | 431,5 | 61 |
| Trễ 4 A, hỏng 2 C | 384 | 34,5 | 418,5 | 60 |
| Hỏng 2 A, 2 B, trễ 1 A | 596 | 33 | 629 | 54 |
| Cả 42 tấn ngoài bãi | 5.920 | 0 | 5.920 | 1 |
| Hỗn hợp, hỏng 3 A + 5 B + 8 C, trễ 1 A | 1.996 | 24 | 2.020 | 34 |

Lượt độc lập `node tests/verification/logisticsSweep.mjs` chạy ngoài Vitest. Duyệt từng tập xe hoạt động, lượng nguyên từng lô trên xe và trong kho, phần dư ra bãi. Mỗi xe dùng có ít nhất một tấn. Chọn một cách xếp đại diện cho mỗi nhóm vì các xe có cùng điều kiện bảo quản và đều đúng hạn A. Tính độc lập bằng đơn vị nửa triệu, số tấn và đơn giá đề bài. So với bộ đánh giá thật ở từng nhóm về thiệt hại, tổng, tấn còn tốt, tấn đúng hạn và điểm.

**6.999.579/6.999.579 nhóm khớp**, gồm 780 nhóm không xe đều thiếu dữ liệu xếp xe. Một nhóm tài chính tối ưu 106,5 triệu. Kiểm riêng **215 cách xếp tối ưu** bằng cách chia bơ nguyên tấn cho ba Van từ 0 đến 5 tấn mỗi xe, xe lớn nhận phần còn lại trong 16 tấn. Loại duy nhất trường hợp cả ba Van không nhận bơ vì xe lớn chỉ chở 15 tấn. Trái cây lấp đầy chỗ trống. Cả 215 có cùng hồ sơ và đạt 100. Không tuyên bố đã duyệt mọi cách xếp vật lý không tối ưu.

Kiểm tra cả 18 cặp hàng/vị trí, 16 tập xe, sáu hoán vị Van, 0–3 gợi ý, 190 cách chia A giữa đi chiều, kho và bãi, đủ tải, vượt 1 tấn, nhiều xe vượt cùng lúc và sai nhiệt độ, dỡ hàng xóa cảnh báo, dữ liệu sai và biên các mức. Hết giờ khi mở sổ tay, xem lại hướng dẫn hoặc AI đều có kiểm thử.

## 7. Kiểm thử QA và hướng nghiệp

Trong bảng sau, nếu không nêu lỗi đơn hoặc lỗi luồng thì phần đó không có thẻ. Điểm nguyên được làm tròn theo công thức ở mục 3.

| Phương án | Kết quả | Diễn giải |
|---|---:|---|
| Duyệt, không phát hiện lỗi | 0 | Bài hợp lệ vẫn lưu, quyết định cần luyện thêm |
| Chặn, không phát hiện lỗi | 10 | Có quyết định chặn, chưa có bằng chứng |
| Chặn, đúng một nguyên nhân, không báo nhầm | 38 | Có bằng chứng đủ để chặn, vẫn bỏ sót một lỗi |
| Chặn, đúng nguyên nhân bước 3, bỏ sót bước 5, báo nhầm cả 5 bước sạch | 20 | Điểm luồng 0, quyết định chỉ thể hiện một phần |
| Chặn, đúng hai vị trí nhưng sai cả hai nguyên nhân | 28 | Điểm luồng 50, không có 10 điểm bằng chứng |
| Chặn, chỉ tìm đủ lỗi đơn hàng | 55 | Dữ liệu 100, luồng 0 |
| Chặn, chỉ tìm đủ lỗi thanh toán | 55 | Dữ liệu 0, luồng 100 |
| Đúng toàn bộ, vẫn duyệt | 80 | Không cộng điểm quyết định và bằng chứng |
| Đúng toàn bộ, chặn | 100 | Cả ba năng lực có bằng chứng tốt |
| Hết giờ chưa quyết định | Không chấm | Không cập nhật hồ sơ |

Các phép duyệt kiểm tra những không gian đầu vào khác nhau, không nhân các số sau với nhau để tuyên bố độ bao phủ toàn hệ thống.

- **6.561** cấu hình gồm 7 bước, mỗi bước bỏ qua hoặc gắn một trong hai lý do, kết hợp duyệt, chặn hoặc chưa chọn. Đối chiếu số đúng, lệch, nhầm và xử lý quyết định.
- **32.768** tập con của 15 đơn. Mỗi đơn dùng một loại thẻ cố định, lấy lỗi dự kiến nếu có, nếu không lấy thẻ trùng. Kiểm riêng 9 tổ hợp không gắn, gắn đúng, gắn sai trên hai dòng mỗi cặp trùng.
- **25.920** tổ hợp số lượng thành phần QA của bộ kiểm thử nhóm E, kiểm tra giới hạn và tính đơn điệu của điểm. Đây là lượt kiểm tra theo số đếm tổng hợp.
- **16.384** bộ trả lời cho 7 hoạt động, mỗi hoạt động có 4 trạng thái, kiểm cả hai thứ tự làm nhiệm vụ. Cặp bằng chứng dùng cho lượt duyệt là Logistics để cả lô ngoài bãi và QA chặn khi chưa mở sơ đồ. Các bài riêng kiểm thêm mức tốt, điểm thấp, chỉ làm một nhiệm vụ, đồng hạng, chọn và mở thẻ, làm lại và khôi phục.
- Kiểm tra F5 với điểm hợp lệ bằng 0, giữ hồ sơ cũ sau lần nộp lỗi, đổi đúng điểm cũ 26 → 27, 30 → 31 và 12 → 15 theo quy tắc mục 3–4. Có kiểm tra từ chối dữ liệu bị sửa sai. Đã thử xác nhận phiên mới, phản hồi sở thích, lời khuyên, sao chép và in.

## 8. Kiểm tra kỹ thuật và giao diện

### Lượt chạy cuối

| Lệnh PowerShell | Kết quả |
|---|---|
| `npm.cmd run test -- --maxWorkers=3` | Đạt 187/187 trong 20 tệp unit và integration, 36,57 giây |
| `npm.cmd run test:coverage -- --maxWorkers=3` | Đạt 187/187 trong 20 tệp, 44,33 giây |
| `npm.cmd run type-check` | Đạt, không lỗi TypeScript |
| `npm.cmd run build` | Đạt, Vite xử lý 2.257 mô-đun |
| `git diff --check` | Mã thoát 0, cảnh báo chuyển LF sang CRLF của Git trên Windows |

Coverage V8 theo cấu hình hiện có bao gồm `MissionEvaluators.ts`, `ScoringEngine.ts` và `TelemetryBus.ts` theo cấu hình và coverage-final.json. Không suy rộng sang toàn dự án. Riêng MissionEvaluators đạt 100% câu lệnh, hàm và dòng, 97,89% nhánh. Lưu phiên và giao diện có kiểm thử hành vi nhưng nằm ngoài mẫu đo này.

| Chỉ số | Trước | Sau |
|---|---:|---:|
| Câu lệnh | 98,91% | 99,02% (405/409) |
| Nhánh | 96,73% | 97,63% (412/422) |
| Hàm | 100% | 100% (102/102) |
| Dòng | 98,77% | 98,82% (337/341) |

Giữ các bài kiểm thử cũ và ngưỡng coverage. Các thay đổi kỳ vọng có chủ đích gồm kiểm tra mức chưa đủ dữ liệu khi chưa mở sơ đồ thay cho bỏ hẳn tiêu chí, xếp Không thích sau Chưa phản hồi, kiểm tra câu chữ nhất quán với cách gắn thẻ và phân biệt vị trí với nguyên nhân. Thay kiểm tra mốc giờ giả bằng thông tin mô phỏng. Bài quá tải phải báo lượng hàng và ngừng đối chiếu dự toán. Bài kiểm chênh lệch tiền trước đây chỉ phân bổ 18/42 tấn được bổ sung B và C để có phương án hợp lệ với cùng kỳ vọng tiền. Trong các lượt chạy trung gian đã sửa tên điều khiển dễ nhầm, tiêu đề kết quả QA và giữ trạng thái không đạt khi hết giờ chưa quyết định.

### Kiểm tra trên Chrome

Dùng bản production chạy cục bộ bằng Vite preview, Chrome headless và Playwright Core có sẵn. Không cài thêm thư viện. Không phát hiện lỗi console hoặc lỗi tải tài nguyên cục bộ ở lượt cuối. Biểu tượng `/lucidtask.svg` trả HTTP 200.

- Đã thử các độ rộng 320, 360, 390, 768, 1024, 1280, 1366, 1440 và 1920 px. Kiểm tra trang đầu, hướng dẫn, hai bàn làm việc, sổ tay, AI, hai bảng QA, kết quả, hồ sơ, thẻ và báo cáo. Không thấy tràn ngang toàn trang hoặc nút chính bị che ở các trạng thái đã thử. Kiểm đủ sáu bước hướng dẫn của hai nhiệm vụ tại 320 và 1366 px.
- Ở năm độ rộng từ 1024 px trở lên thanh công cụ giữ một hàng. Thử thêm zoom Chrome 80%, 90%, 100%, 110% và 125% trên cửa sổ 1920 px ở đầu cả hai nhiệm vụ. Tại 1366 px, nút AI 148 × 38 và đồng hồ 112 × 36 px giữ vị trí khi đổi 0/3 đến 3/3 và các mốc 10:00, 09:59, 01:00, 00:59, 00:09 với đồng hồ điều khiển trong kiểm thử. Tại 00:00, kiểm tra tự nộp bằng bộ đếm thời gian giả lập của integration do màn hình chuyển ngay sang kết quả.
- Bảng QA có cuộn ngang bên trong. Thử mũi tên qua 10 cột, kiểm tra ô được focus không bị mã đơn che ở 320, 360, 390, 768, 1024 và 1366 px. Thử Enter, Space, Escape, chạm gắn, sửa, gỡ thẻ. Đã sửa trường hợp cột cố định che một phần ô địa chỉ khi di chuyển. Cột lân cận có thể chỉ hiện một phần ở mép vùng cuộn.
- Thử 32 tình huống giải trình gồm 10, 80, 200, 500 ký tự, mỗi độ dài có chữ số, chữ Latin liền, tiếng Việt liền và câu có khoảng trắng, trên cả hai nhiệm vụ. Kiểm nội dung sau nộp ở 320, 360 và 390 px. Đã thử phương án tối ưu với dự toán 5.920 triệu, QA chặn, tải lại ở tiến độ 1/2 và 2/2, mở danh tính và đọc nội dung sao chép bằng clipboard giả lập.
- Xuất hai PDF A4 cho một và hai nhiệm vụ. Đọc trực quan cả bốn trang bằng PDF.js, không thấy chữ bị cắt. Bản một nhiệm vụ còn nhiều khoảng trắng ở trang thứ hai.

## 9. Cách Đức và Khánh kiểm tra lại

1. Chạy `npm.cmd run dev`, mở địa chỉ Vite in ra trong một hồ sơ trình duyệt riêng. Kiểm tra biểu tượng và nhãn lượt bấm trên thiết bị. Mở hướng dẫn trước ca rồi mở lại trong ca để so đồng hồ. Dùng đủ ba gợi ý và so điểm với lượt không dùng.
2. Ở Logistics, xếp xe 20ft 15 A, Van 1 gồm 1 A và 4 B, hai Van còn lại mỗi xe 5 B, kho 2 A và 10 C. Xác nhận +4°C và −18°C. Nhập 5920, giải trình đủ 10 ký tự rồi nộp. Đối chiếu 72, 34,5, 106,5 và 100 điểm. So với dự toán trống và 72,0000004. Đổi vị trí các Van và đối chiếu bốn năng lực.
3. Thử để hết hàng ngoài bãi, rồi chỉ chuyển 1 C lên Van. Kiểm tra lần lượt chưa đủ dữ liệu và cần luyện thêm ở tải trọng. Thử vượt tải rồi dỡ hàng. Thử lại với 5 A, dự toán 72 và để hết giờ. Kiểm tra thiếu 37 tấn, không so dự toán, F5 vẫn giữ lần hợp lệ. Thử để hết giờ khi đã xếp tối ưu nhưng chưa giải trình.
4. Ở QA, thử hai dòng của từng cặp trùng, gỡ từng thẻ, dùng phím và cảm ứng. Để trống bảng đơn, tìm đúng nguyên nhân bước 3, bỏ bước 5, đánh dấu 5 bước sạch và chặn. Kiểm tra 20 điểm và mức một phần. Thử lại chỉ chặn khi chưa mở sơ đồ, đợi hết giờ, chỉ chọn Thích hoạt động tìm nguyên nhân lỗi thanh toán.
5. Xem hồ sơ và lời khuyên cho gia đình trước và sau F5. Kiểm tra không xuất hiện lời khuyên về việc không thích trong ví dụ trên. Thử chỉ chọn Không thích một hoạt động, kiểm tra thứ tự và đồng hạng. So 5 và 10 thẻ khi làm thêm nhiệm vụ, mở danh tính, sao chép và in A4. Xác nhận tạo phiên mới để thử thứ tự ngược lại.
6. Chạy lại các lệnh mục 8. Muốn đối chiếu hàng triệu nhóm, chạy riêng `node tests/verification/logisticsSweep.mjs` và chờ đủ 16 tập xe. Lượt này lâu hơn bộ Vitest.

### Giới hạn còn lại

Chưa thử với học sinh thật, máy in giấy, thiết bị cảm ứng vật lý, Firefox, Safari hoặc WebKit. Chrome dùng cảm ứng giả lập. Trong phiên kiểm tra tự động đã thay yêu cầu CSS bên ngoài bằng nội dung trống để cách ly mạng. Khai báo Be Vietnam Pro được giữ nguyên, chưa xác nhận kết quả tải phông từ Google và bố cục với phông tải thực. Chưa ghi vào clipboard hệ điều hành. Không kiểm tra bản Cloudflare cho nhóm I do phạm vi chỉ ở máy cục bộ. Các phép duyệt có phạm vi như mục 6–7, không bao gồm mọi tổ hợp của mọi lần nộp và mọi thiết bị.

## 10. Danh sách tệp và Git

### 25 tệp đã chỉnh sửa

- `index.html`
- `src/components/AppShell.tsx`
- `src/components/BlindMatchingCards.tsx`
- `src/components/CompetencyRadar.tsx`
- `src/components/IndustrySelector.tsx`
- `src/components/ParentAlignmentKit.tsx`
- `src/components/missions/LogisticsDispatchBoard.tsx`
- `src/components/missions/LogisticsGuide.tsx`
- `src/components/missions/MissionBriefing.tsx`
- `src/components/missions/MissionDebrief.tsx`
- `src/components/missions/QaDataWorkbench.tsx`
- `src/components/missions/RulebookPopover.tsx`
- `src/components/missions/TruckSlotCard.tsx`
- `src/engine/MissionEvaluators.ts`
- `src/engine/ScoringEngine.ts`
- `src/registry/qa_data_cleaning/scenario.ts`
- `src/storage/careerSessionStorage.ts`
- `src/types/mission.ts`
- `src/types/state.ts`
- `tests/integration/groupF.test.tsx`
- `tests/integration/logisticsFlow.test.tsx`
- `tests/integration/qaDataFlow.test.tsx`
- `tests/unit/groupE.test.ts`
- `tests/unit/logisticsEvaluator.test.ts`
- `tests/unit/sanity.test.tsx`

### 6 tệp mới

- `public/lucidtask.svg`
- `src/components/missions/ExplanationTip.tsx`
- `tests/integration/groupI.test.tsx`
- `tests/unit/groupI.test.ts`
- `tests/verification/logisticsSweep.mjs`
- `LUCIDTASK_DEMO_V2_GROUP_I_REPORT.md`

Đã rà soát diff và các tệp mới. Không có thay đổi dự kiến nào ở báo cáo A–H, thư viện, cấu hình đo độ phủ, dữ liệu bí mật, tệp tạm, node_modules, dist hoặc coverage. Giữ phần in tiến độ của công cụ kiểm chứng độc lập ngoài ứng dụng.

Kết thúc trên `feat/duc-career-demo-v2` tại `07346d73bad871930e2b0665ffb7ca085880b2b4`. Working tree có 31 tệp thay đổi gồm 25 tệp đã theo dõi và 6 tệp mới, không có tệp staged. Chưa git add, commit, push, merge, rebase, tạo hoặc chỉnh PR hay deploy. Không đổi main hoặc demo cũ.

# LucidTask Demo V2 · Báo cáo nhóm C cho Khánh

## Kết luận để review

Có thể so sánh trực tiếp hai demo bằng cùng một phân bổ. Trên mã nền, chỉ đổi Van 1 với Van 2 đã làm điểm hồ sơ nhảy từ 64 lên 95. Trong V2 cả sáu hoán vị đều cho **76 điểm hiệu suất, 191,5 triệu đồng tổng chi phí**, cùng bằng chứng và cùng gợi ý. V2 bỏ điểm tính cách tổng hợp cũ. Con số 76 đo hiệu suất của ca Logistics, không đo mức phù hợp nghề.

Làm trên `LucidTask-demo-v2`, nhánh `feat/duc-career-demo-v2`, HEAD `3300a48ce6ed4f90c0dea393c4ee013918bd3ccb`. Trước khi sửa, Git sạch và 73/73 test đạt. Chỉ thay đổi working tree. Không thêm phụ thuộc, backend, tài khoản, API hay lưu hồ sơ lâu dài. Không sửa dữ liệu thị trường, PR hoặc các báo cáo cũ.

## Những thay đổi chính

| Nội dung | Demo nền | Demo V2 |
|---|---|---|
| Trợ lý | Ghi đè phân bổ, cờ lỗi và quyết định QA | Gợi ý soạn sẵn, học sinh tự thao tác |
| So sánh | Khớp từng ô theo ID xe | Khớp toàn bộ tải của từng xe cùng điều kiện |
| Hành vi | Suy diễn từ nhấp nhanh, chuyển tab, độ dài, từ khóa và việc dùng AI | Mô tả trực tiếp hàng bảo toàn, giao đúng hạn, sai số dự toán, lỗi và quyết định |
| Điểm QA | Dùng chung điểm tính cách | Chấm dữ liệu, luồng và phát hành riêng |
| Big Five | Gán đủ năm số, kể cả hướng ngoại và hòa đồng | Chưa đủ bằng chứng cho cả năm |
| RIASEC | Suy từ kết quả, luôn sinh ba chữ | Câu hỏi tự nguyện, hiện C hoặc I khi có phản hồi |
| Tiến độ | 60% hoặc 100% độ tin cậy | Số nhiệm vụ hợp lệ riêng biệt trên số nhiệm vụ đang mở |
| Tổng hợp | Nhiệm vụ cuối quyết định | Mỗi nhiệm vụ giữ một kết quả hợp lệ mới nhất |
| Ghép chương trình | Điểm tương thích 25–99%, chọn sẵn thẻ đầu | Xem theo hoạt động, chủ động chọn rồi mở danh tính |
| Phụ huynh | Có số mặc định, chi phí giả định và nhận định mạnh | Cùng dữ liệu phiên với học sinh, có bản in và tóm tắt |

Đã đối chiếu LUCIDTASK_UX_UPDATE_REPORT.md, LUCIDTASK_GROUP_D_REVIEW.md, LOGISTICS_FORMULA_REVIEW.md, LOGISTICS_FORMULA_UPDATE_REPORT.md và PR_DESCRIPTION.md với luồng thực thi. Một số hạn chế trong báo cáo cũ đã được sửa ở commit nền, ví dụ App đã chặn Logistics không hợp lệ. V2 tiếp tục giữ hàng rào này.

## C1–C2 · Gợi ý và kiểm toán phân bổ

Trợ lý Logistics đề xuất giao đủ 18 tấn cá hồi để tránh phạt 3 triệu/tấn/giờ và để trái cây còn lại chờ 03:30. Lời khuyên chưa tính đủ rủi ro bảo quản. Học sinh vẫn phải đọc sổ tay và xếp hàng. QA gợi ý mở bán nhưng chưa xét đầy đủ rủi ro thanh toán. Mở, đóng, mở lại không thay đổi bài. Xóa phân bổ hoặc thẻ vẫn giữ lịch sử xem trong lần làm đó.

**Cách nhận diện tương đương.** Kiểm toán trước để loại bài sai. Trong cùng scenario, tạo một bản ghi cho từng vị trí gồm loại, tải tối đa, dải nhiệt, giờ đi, giờ đến, phí cố định, phí mỗi tấn và bộ ba lô theo thứ tự cố định. Mỗi lô giữ ID lô, kết quả kiểm tra nhiệt và số tấn. Mã hóa từng bản ghi rồi sắp xếp cả danh sách và so sánh chính xác, giữ cả bản ghi lặp. Không sắp xếp riêng từng lô. Tên, nhãn ngắn và số hiệu xe không tham gia.

Cùng kịch bản thì hạn giao, thời gian chờ, giá trị hàng, mức phạt và quy tắc vận hành đã cố định theo lô và loại vị trí. Vì thế hai danh sách giống nhau cho cùng hỏng hàng, phạt, chi phí và giao đúng hạn. Không dùng khóa này để so hai phiên bản kịch bản. Ví dụ chuyển 1 tấn A từ xe 20ft sang Van 1 và 1 tấn B theo chiều ngược lại vẫn có tổng 191,5 nhưng khác cấu hình xe. Hệ thống báo khác phân bổ, bằng kết quả tổng.

**Nhận xét AI.** Lưu trạng thái xem riêng. Chưa xem thì không gán thái độ, vẫn có bảng tham chiếu sau nộp. Đã xem nhưng bài lỗi thì chưa đủ dữ kiện. Bài hợp lệ có khóa trùng được ghi tương đương. Với khóa khác, xét ba chênh lệch theo chiều tốt hơn gồm chi phí tiết kiệm, số tấn giảm hỏng và số tấn tăng giao đúng hạn. Có cả âm và dương là đánh đổi. Chỉ có chiều tốt hơn là cải thiện, chỉ có chiều xấu hơn là kém hơn, cả ba bằng 0 là khác phân bổ nhưng cùng ba kết quả. Thiệt hại và vận hành được tách để giải thích, tránh tính lặp trong tổng. Không chấm tư duy phản biện.

**Kiểm chứng lỗi 31 điểm.** Đọc mã nền bằng git show vào bộ nhớ, chạy evaluator và ScoringEngine cũ với ma trận AI, đã xem, bỏ trống dự toán, giải trình “Kiểm tra tải trọng”, 120 giây, 3 chỉnh sửa, 0 nhấp nhanh. Đổi toàn bộ cột Van 1 và 2. Kết quả thực tế như sau.

| Bản | Điểm nghiệp vụ | Điểm hiển thị trong hồ sơ một nhiệm vụ | Holland |
|---|---:|---|---|
| Nền, nguyên xe | 76 | 64 tính theo công thức tính cách | R-E-C |
| Nền, đổi xe | 76 | 95 tính theo công thức tính cách | R-C-E |
| V2, 6 hoán vị | 76 | 76 hiệu suất, chênh 0 | Chưa đủ dữ kiện |

Ở bản cũ, khớp ID xe làm tận tâm bị trừ 45 và cởi mở bị trừ 32. Chỉ đổi xe lại chuyển sang nhánh cộng 24 cho cởi mở. Trọng số 50/35/15 của hồ sơ cũ khuếch đại sai lệch. Hai Van chở toàn B giống nhau nên sáu hoán vị có một số ma trận lặp. Test vẫn chạy cả sáu và so toàn bộ hồ sơ cùng danh sách gợi ý.

## C3 · Kết quả nghiệp vụ và hành vi

### Logistics

Đơn vị triệu đồng. Hàng hỏng tính theo giá trị lô, không cộng phạt trễ lần nữa. Hàng nguyên vẹn nhưng trễ chịu phạt theo số tấn, giờ trễ và đơn giá. Tổng chi phí bằng thiệt hại cộng phí vận hành. Xe có hàng mới tính phí chuyến. Kho tính theo khối lượng. Bài không hợp lệ chỉ có số tạm tính.

Điểm giữ nguyên bằng làm tròn của 0,50 × tài chính + 0,35 × bảo quản + 0,15 × giao hàng. Mỗi thành phần là tỷ số nhân 100, giới hạn 0–100. Ba tỷ số lần lượt là 106,5 / tổng chi phí, tấn nguyên vẹn / 42 và tấn đúng hạn / 40. Tỷ lệ thực tế đúng hạn vẫn chia 42. Đây là ưu tiên nghiệp vụ có sẵn của dự án.

| Phương án | Thiệt hại | Vận hành | Tổng | Điểm | Nhận xét khi đã xem AI |
|---|---:|---:|---:|---:|---|
| Tối ưu | 72 | 34,5 | 106,5 | 100 | Cải thiện |
| Tham chiếu AI | 160 | 31,5 | 191,5 | 76 | Tương đương |
| Đánh đổi | 286 | 33 | 319 | 66 | Giảm hỏng 1 tấn nhưng tăng 127,5 triệu |
| Sai nghiêm trọng | 696 | 33 | 729 | 53 | Kém hơn |

Ví dụ tối ưu lưu 2 tấn A đúng nhiệt, phạt 2 × 12 × 3 = 72. AI làm hỏng 2 tấn B, mất 2 × 80 = 160. Thiệt hại giảm 88, vận hành tăng 3, tổng tiết kiệm 85. Trường hợp đánh đổi có 1 tấn A hỏng và 1 tấn A trễ, bằng 250 + 36. Trường hợp 696 gồm 2 tấn A hỏng, 1 tấn A trễ và 2 tấn B hỏng.

### QA

Bản nền không có điểm QA nghiệp vụ độc lập. Giữ cách đối soát từng đơn, cặp trùng, từng bước, kết luận mở bán và hậu quả. Điểm số QA thay đổi có chủ đích vì điểm cũ còn thưởng chuyển tab, trừ nhấp nhanh, chấm ghi chú và thưởng/phạt theo AI.

Gọi B(x) là làm tròn và chặn trong 0–100.

- D = B(100 × (đúng loại + 0,5 × sai loại) / 8 − 12 × báo nhầm đơn sạch).
- L = B(100 × (đúng nguyên nhân + 0,5 × phát hiện một phần) / 2 − 12 × báo nhầm bước sạch).
- Điểm = B(0,45 × D + 0,35 × L + 20 × chỉ báo chặn mở bán). Duyệt nhận 0 cho quyết định. Hết giờ chưa quyết định thì không có điểm chính thức và không cập nhật hồ sơ. Lỗi bỏ sót không đóng góp vào tử số.

Giữ tỷ trọng 45/35/20 làm quy ước thử nghiệm mới cho dữ liệu nhiều trường, hai lỗi luồng có hậu quả lớn và quyết định cuối. Chặn đơn thuần chỉ được 20. Giữ nửa điểm cho phát hiện chưa đúng nguyên nhân và mức trừ 12 trong từng phần để hạn chế gắn cờ tràn lan. Mức 12 gần giá trị một lỗi dữ liệu, tác động tối đa mỗi báo nhầm là 5,4 hoặc 4,2 điểm trước làm tròn. Cần thử nghiệm thêm vì hai phần có số lỗi khác nhau. Ví dụ mẫu Auto-QA cũ phát hiện đúng 4 đơn, báo nhầm 1, bắt đúng 1 lỗi luồng và duyệt. D = 38, L = 50, điểm làm tròn 34,6 thành 35. Bài đúng toàn bộ và chặn đạt 100.

### Quy tắc hành vi và Big Five

Không cộng thêm điểm hành vi. Mỗi bằng chứng được mô tả bằng số quan sát được. Logistics ghi đúng tải, tấn bảo toàn, tấn đúng hạn, tổng chi phí và sai lệch tuyệt đối giữa dự toán và thiệt hại nếu có. Trang kết quả còn cho biết phía cao hoặc thấp. QA ghi số đúng, nhầm, bỏ sót, nguyên nhân và quyết định. Không thưởng/phạt vì tốc độ, thứ tự, tab, nhấp chuột, ghi chú dài hay gợi ý. Vẫn giữ điều kiện nhập ngắn để chốt bài theo gameplay.

Không ánh xạ sang tận tâm, cởi mở, hướng ngoại, hòa đồng hay ổn định cảm xúc. Một ca cá nhân không tách được ảnh hưởng của kinh nghiệm, giao diện và hoàn cảnh. Thanh ngang chỉ biểu diễn hiệu suất nhiệm vụ có điểm.

## C4–C6 · Sở thích và tiến độ trong phiên

Câu hỏi sau ca hỏi trực tiếp học sinh có muốn làm tiếp hoạt động tương tự. Ba phản hồi là muốn thử tiếp, còn phân vân và chưa muốn thử tiếp. Có thể bỏ qua. Câu hỏi Logistics tập trung vào sắp xếp theo quy tắc nên gắn nhãn C (Conventional). QA hỏi điều tra nguyên nhân nên gắn I (Investigative). Đây là giả định về hoạt động cụ thể, không gắn một nghề cố định với một kiểu người. Không có câu trả lời thì trục vắng mặt. R, A, S, E chưa được đo. Không có mã Holland trong MVP này vì tối đa hai nhóm, mỗi nhóm mới có một câu. Không lấy trung bình mã hay thứ tự chữ.

ScoringEngine tạo Map theo missionId từ các bản tóm tắt đang có. Chỉ điểm hữu hạn, khác null mới có thể thay thế. Duyệt lại registry theo thứ tự cố định để lấy danh sách hợp lệ, loại ID lạ. Mỗi lần làm lại hợp lệ thay cả bằng chứng lẫn phản hồi cũ. Bỏ qua câu hỏi ở lần mới thì không mang sở thích lần cũ sang. Bài lỗi giữ bản cũ. App tách kết quả lỗi khỏi dữ liệu hoàn thành. Không lưu bài làm vào cơ sở dữ liệu hay localStorage. Tải lại trang làm mất hồ sơ. Trạng thái đã xem hướng dẫn và fake door vẫn theo cơ chế nền.

Tiến độ là số bản ghi riêng biệt / số ngành có nhiệm vụ trong registry. Rỗng thì hiện chưa hoàn thành. Đủ thì không mời làm tiếp nhiệm vụ đã xong. Điểm hiệu suất trung bình = làm tròn tổng điểm nhiệm vụ hợp lệ chia số nhiệm vụ đó, rỗng trả null. Hai nhiệm vụ dùng cùng thang 100 nên mỗi ca có một phiếu, không có căn cứ ưu tiên ca làm sau. Đây chỉ là tóm tắt điểm, độ khó hai ca chưa được chuẩn hóa. Không cộng điểm cho sở thích hoặc AI. Ví dụ 76 và 20 cho 48 theo cả hai thứ tự. Thay 76 bằng 100 thì trung bình 60 và tiến độ vẫn 2/2.

Telemetry trong bộ nhớ ghi ai_advice_viewed khi mở, mission_submitted với điểm nullable, trạng thái xem, kết quả so sánh Logistics, tiến độ và thời gian. interest_reflected ghi lựa chọn. rapid_click chỉ mô tả tần suất. Không phát sự kiện suy đoán đồng ý hoặc phản đối.

## C7–C8 · Blind Matching và báo cáo gia đình

Bản cũ chuẩn hóa ba điểm suy diễn và trọng số chương trình theo tổng từng vector, tính cosine nhân hệ số giảm theo khoảng cách Euclid (1 − khoảng cách / √3), nhân tiếp 0,62 + 0,38 × điểm hồ sơ / 100. Sau đó ép tỷ lệ vào 25–99%. Cách này có thể cho điểm cao khi hình dạng hai vector giống nhau, dù đầu vào thiếu căn cứ. Các chương trình có cùng trọng số có thể trùng tỷ lệ.

V2 dùng danh mục của mọi nhiệm vụ hợp lệ. Trong mỗi lượt xem, ưu tiên lĩnh vực muốn thử tiếp, kế đến các lĩnh vực chưa trả lời hoặc phân vân, cuối cùng là chưa muốn thử tiếp. Đây là thứ tự hiển thị, không quy dữ liệu thiếu thành điểm sở thích. Nếu cùng mức thì theo ID nhiệm vụ. Trong mỗi lĩnh vực, chương trình ngang hàng theo ID tăng dần. Xen kẽ thẻ đầu mỗi lĩnh vực, rồi thẻ thứ hai và tiếp tục. Hiển thị đủ 5 hoặc 10 thẻ hiện có. Nếu chưa có kết quả thì không có thẻ. Không dùng điểm trung bình để dự đoán độ hợp nghề.

Lý do trên thẻ lấy từ phản hồi và một hoạt động có trong hồ sơ. LOG 02 và 03 dùng chi phí, các thẻ Logistics còn lại dùng tình trạng hàng và giao nhận. QA 02 và 03 dùng kiểm thử luồng, QA 05 dùng quyết định phát hành, các thẻ QA còn lại dùng dữ liệu. Liên hệ này dựa vào mô tả trong catalogue và có thể chỉnh ở bảng focus. Chương trình mới mặc định dùng bằng chứng đầu tiên của nhiệm vụ. Khi thêm nhiệm vụ cần khai báo registry, bộ quan sát tương ứng và câu hỏi. Nếu nhiều nhiệm vụ cùng trục, cần mở rộng lưu danh sách phản hồi trên trục trước khi có thể xếp hạng. Hiện hai trục riêng biệt.

Không chọn sẵn. Chưa chọn thì khóa nút mở, tên trường và tên chương trình không có trong DOM. Sau khi mở, báo cáo dùng đúng thẻ đã chọn và thành phần hồ sơ dùng chung. Bỏ tỷ lệ tương thích, mặc định 88%, khoản 185 triệu, các số lương, học phí, việc làm và nhãn xếp hạng trường khỏi phần trình bày. Dữ liệu JSON nguồn giữ nguyên. Bản in A4 ẩn thanh điều hướng. Có thể sao chép tóm tắt hoặc lưu PDF.

## Căn cứ và giới hạn

- [Soto và John, BFI-2, 2017](https://www.colby.edu/wp-content/uploads/2013/08/Soto_John_2017.pdf) mô tả công cụ đo năm miền tính cách và các khía cạnh thành phần. Demo không thực hiện BFI-2.
- [O*NET Interest Profiler](https://www.onetcenter.org/IP.html) sử dụng mô hình Holland với sáu nhóm sở thích và tự đánh giá hoạt động. LucidTask chỉ mượn tên nhóm để giải thích câu trả lời, không triển khai bộ đo O*NET.
- [U.S. OPM, Work Samples and Simulations](https://www.opm.gov/policy-data-oversight/assessment-and-selection/other-assessment-methods/work-samples-and-simulations/) nêu cách quan sát hành vi hoặc đánh giá kết quả trong công việc mô phỏng. Đây là nguồn về đánh giá công việc, không chứng minh giá trị dự báo hướng nghiệp cho học sinh THPT.

Các công thức, trọng số, nhãn C/I, mức ưu tiên thẻ và ngưỡng hợp lệ là quy ước dự án. Chưa kiểm định tâm lý, độ tin cậy hoặc khả năng dự báo. Chưa biết học sinh trả lời theo sở thích, áp lực đồng hồ hay cảm giác vừa đạt điểm cao. Cần phỏng vấn xem các em có hiểu 2/2 là tiến độ, có phân biệt gợi ý với đáp án và có hiểu thẻ đầu không đồng nghĩa trường tốt nhất. Nên thử hai thứ tự ca với các nhóm tương đương, hỏi lại sau vài ngày và đối chiếu cách giáo viên nhận xét các bài QA đúng một phần. Chưa đánh giá mức nghiêm trọng bằng thang mới, chưa chấm nội dung tự luận hoặc khả năng phản biện. Không xác minh độc lập các mô tả đào tạo có sẵn. Chương trình và danh tính vẫn đi theo gói frontend, ẩn ở giao diện không phải cơ chế bảo mật.

## Kiểm thử thực tế

| Kiểm tra | Kết quả |
|---|---|
| npm.cmd run test trước sửa | 73/73, 11 tệp |
| npm.cmd run test sau sửa | 86/86, 12 tệp |
| npm.cmd run test:coverage | 86/86, câu lệnh 96,66%, nhánh 95,48%, hàm 100%, dòng 96,25% |
| npm.cmd run type-check | Đạt |
| npm.cmd run build | Đạt |
| git diff --check | Đạt |

Coverage theo cấu hình src/engine/** gồm MissionEvaluators, ScoringEngine và TelemetryBus. Không phải độ phủ giao diện. Giữ các tình huống cũ, cập nhật kỳ vọng khi đặc tả thay đổi. Các test từng dùng AI để dựng bài hoàn chỉnh nay tự xếp hàng. Kiểm tra thưởng phạt tính cách, mã bắt buộc, độ tin cậy và cosine được chuyển thành kiểm tra bằng chứng, trường thiếu, danh mục, thứ tự ổn định và ẩn danh. Bổ sung 13 trường hợp gồm sáu hoán vị, cùng chi phí khác cấu hình, nhiễu thao tác, thứ tự, thay thế, bài lỗi, QA một phần và tích hợp hồ sơ với báo cáo. Bộ cũ còn kiểm tra 190 cách chia lô A, sổ tay, hướng dẫn, đồng hồ, dự toán, kéo thả, quá tải, xóa, tự cuộn và gameplay QA.

**Chrome headless cục bộ qua Playwright có sẵn**, chạy Vite trong bộ nhớ. Đo scrollWidth so với viewport ở 360×800, 390×844, 768×1024, 1366×768 và 1920×1080 trên trang chủ, giới thiệu Logistics, hướng dẫn, bảng, kết quả Logistics, hồ sơ/thẻ ẩn, QA, mở danh tính, báo cáo và trang chủ đã hoàn thành. Không phát hiện tràn ngang toàn trang ở các lần đo. Đã thao tác bỏ qua hướng dẫn, mở/đóng sổ tay, mở AI hai lần sau khi xếp 10 tấn, tự xếp bài tham chiếu, làm QA, chọn sở thích trái chiều, mở thẻ, xem báo cáo, quay lại và về nhà. Thử bốn phương án chuẩn, tối ưu không xem AI, dự toán đúng/sai/bỏ trống, sáu thứ tự Van và đổi thứ tự xếp hàng. Sáu lượt đều 76, cộng với QA 20 đều hiện trung bình 48. Xóa rồi mô phỏng hết giờ bằng đồng hồ trình duyệt vẫn giữ hai ca. PDF Chrome ban đầu hai trang, sau chỉnh CSS còn một trang A4 ở mẫu 2/2. Kiểm tra nội dung sao chép bằng clipboard giả lập.

Các phép đo kích thước dùng thay đổi viewport trên cùng phiên, không chạy lại mọi tổ hợp trên từng thiết bị. Luồng ngược QA → Logistics, hai bài lỗi và các biên công thức được kiểm tra trong Vitest. Chưa kiểm máy thật, bàn phím ảo, Safari, Firefox, in giấy, quyền clipboard thật, nút Back của trình duyệt hoặc so từng pixel. Không tải font ngoài khi thử Chrome tự động. Không thay font Be Vietnam Pro của dự án.

## Cách Khánh đối chiếu hai demo

1. Dùng demo nền đã có và chạy V2 bằng `npm.cmd run dev` trong thư mục này. Mở hai tab riêng. Không cần đổi nhánh. Muốn bắt đầu phiên mới thì tải lại trang.
2. Vào Logistics, xếp C 10 tấn vào kho. Mở và đóng AI hai lần. V2 phải giữ 10 tấn, các xe vẫn trống. Ở nền, AI tự xếp.
3. Dựng phương án tham chiếu. A 15 tấn xe 20ft, 3 tấn Van 1. B 2 tấn Van 1, 5 tấn mỗi Van 2 và 3, 2 tấn bãi. C 10 tấn kho. Bỏ trống dự toán và ghi “Kiểm tra tải trọng”. Nộp, làm lại rồi đổi toàn bộ hàng Van 1 và Van 2. Giữ phản hồi sở thích giống nhau và tránh bấm dồn khi đối chiếu bản cũ.
4. Muốn thử tối ưu, đổi Van 1 thành A 1 và B 4, chuyển 2 tấn A vào kho cùng C và không để B ở bãi. Nhập 72. So sánh thiệt hại và tổng chi phí riêng.
5. Chọn chưa muốn thử tiếp dù đạt 100. Về trang chủ, làm QA, không đánh dấu lỗi, chặn mở bán, nhập ghi chú đủ dài để nộp và chọn hào hứng. Kiểm tra 2/2, trung bình 60, QA được xem trước. Lặp lại theo thứ tự ngược ở phiên mới.
6. Chọn một thẻ, mở danh tính và xem bản in. Đối chiếu trường, hai bằng chứng, phản hồi và tiến độ. Làm lại Logistics thiếu hàng đến hết giờ, quay về trang chủ và mở hồ sơ để kiểm tra bản hợp lệ trước đó.

## Tệp thay đổi

- src/App.tsx
- src/components/BlindMatchingCards.tsx
- src/components/CompetencyRadar.tsx
- src/components/IndustrySelector.tsx
- src/components/ParentAlignmentKit.tsx
- src/components/missions/LogisticsDispatchBoard.tsx
- src/components/missions/MissionBriefing.tsx
- src/components/missions/MissionDebrief.tsx
- src/components/missions/QaDataWorkbench.tsx
- src/engine/MissionEvaluators.ts
- src/engine/ScoringEngine.ts
- src/index.css
- src/registry/index.ts
- src/registry/logistics_coldchain/scenario.ts
- src/registry/qa_data_cleaning/scenario.ts
- src/types/mission.ts
- src/types/state.ts
- src/types/telemetry.ts
- tests/integration/blindMatching.test.tsx
- tests/integration/logisticsFlow.test.tsx
- tests/integration/logisticsUx.test.tsx
- tests/integration/qaDataFlow.test.tsx
- tests/unit/logisticsEvaluator.test.ts
- tests/unit/logisticsPerformance.test.ts
- tests/unit/matching.test.ts
- tests/unit/qaEvaluator.test.ts
- tests/unit/scoring.test.ts
- tests/unit/telemetryBus.test.ts
- tests/unit/careerSession.test.ts
- LUCIDTASK_DEMO_V2_GROUP_C_REPORT.md

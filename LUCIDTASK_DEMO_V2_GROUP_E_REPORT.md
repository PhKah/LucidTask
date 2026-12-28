# LucidTask Demo V2 · Báo cáo E1–E6 dành cho Khánh

## 1. Tóm tắt điều hành

**Đề xuất cho nhóm dùng thử nội bộ.** Cùng đạt 100 Logistics, người thích so chi phí thấy LOG 03 trước, người thích xếp hàng thấy LOG 01 trước. Hai bài QA cùng 55 điểm và cùng thích cả hai hoạt động có gợi ý khác nhau khi một bạn tìm đúng dữ liệu, bạn kia tìm đúng lỗi thanh toán. Không phải học sinh nào cũng được gán chương trình ưu tiên.

- Chặn mở bán khi chưa phát hiện gì được 10 thay vì 20. Tìm đủ nhưng vẫn mở bán được 80, kèm cảnh báo quyết định trái với bằng chứng. Đánh dấu mọi đối tượng dù biết đáp án của các lỗi thật chỉ đạt 33 trong mẫu thử có lợi cho người chơi.
- Điểm mỗi nhiệm vụ đứng riêng. Mỗi nhận xét đi cùng dữ kiện và bước thử tiếp theo. Phản hồi từng hoạt động có thể bỏ qua. Không chấm Big Five, không sinh mã Holland hoặc tỷ lệ hợp nghề.
- 112/112 bài kiểm thử đạt. Độ phủ dòng mã phần xử lý tăng từ 96,25% lên 98,76%. Bốn mốc Logistics và sáu hoán vị Van giữ nguyên. Đã chạy bản dựng sản xuất cục bộ trên Chrome. Chưa triển khai lên mạng.
- Cần Khánh xem kỹ lựa chọn một hoạt động chính cho mỗi chương trình, quy tắc điểm QA khi báo nhầm và khả năng hiểu thẻ đồng hạng. Đây là quy ước thử nghiệm, chưa được kiểm định trên học sinh.

## 2. Phiên bản xuất phát và phạm vi

Thư mục LucidTask-demo-v2, nhánh feat/duc-career-demo-v2, HEAD 3300a48ce6ed4f90c0dea393c4ee013918bd3ccb. Đã kiểm tra trạng thái, nhánh, lịch sử, thống kê khác biệt, rà luồng xử lý và đối chiếu sáu báo cáo gồm báo cáo C, D, cập nhật UX, hai báo cáo công thức Logistics và PR_DESCRIPTION.md. Lúc bắt đầu có 28 tệp sửa và hai tệp chưa được Git theo dõi. Chạy lại bản C trước khi sửa đạt 86/86.

Đã sao lưu src, tests và báo cáo C tại `C:/Users/DUC/AppData/Local/Temp/LucidTask-C-c323e2da-ce66-4eea-82bf-04bd2efdb69b`, ngoài kho mã. Đã so nội dung các tệp nguồn và kiểm thử với bản sao trước khi sửa. Đây là thư mục tạm, Windows có thể dọn về sau. Không sao chép tệp môi trường, thư viện hoặc sản phẩm dựng. Không thay đổi nhánh, lịch sử, vùng chờ, PR, kho cũ hay báo cáo cũ.

## 3. So sánh ba phiên bản

| Vấn đề | Gốc 3300a48 | V2 nhóm C | V2 nhóm E |
|---|---|---|---|
| Trợ lý và xe | Có thể xếp hộ, đổi Van làm lệch hồ sơ 31 điểm | Chỉ gợi ý, so theo cấu hình tải | Giữ C |
| QA | Trộn điểm hành vi và nghiệp vụ | Trừ 12 cho mỗi báo nhầm, chặn đúng được 20 | Trừ theo tỷ lệ báo nhầm, tách quyết định và căn cứ |
| Năng lực | Suy tính cách từ thao tác | Chủ yếu là thống kê | Mức mô tả theo từng hoạt động có bằng chứng |
| Sở thích | Suy từ điểm và sinh mã | Một câu chung mỗi nhiệm vụ | Bốn câu Logistics, ba câu QA, tự chọn |
| Hồ sơ | Nhiệm vụ cuối, độ tin cậy 60/100% | Mỗi ca một kết quả, hiển thị trung bình | Giữ kết quả hợp lệ mới nhất, hiển thị riêng từng ca |
| Gợi ý | Cosine, phạt khoảng cách, hệ số sẵn sàng, ép 25–99% | Ưu tiên lĩnh vực rồi xen kẽ theo ID | Ưu tiên sở thích hoạt động, sau đó bằng chứng liên quan, cho phép đồng hạng |
| Gia đình | Có số giả định | Dùng chung hồ sơ, gợi ý chung | Hành động theo từng ca, thẻ đã chọn, sao chép và in |

Hạn chế chính của C là điểm trung bình che khác biệt giữa hai nhiệm vụ, sở thích chung không phân biệt hoạt động trong cùng ngành và thứ tự danh mục chủ yếu do ID.

## 4. E1 · Chấm QA

### Quy tắc nghiệp vụ

15 đơn có 8 lỗi mục tiêu, 7 dòng còn lại không mang lỗi mục tiêu. Với hai cặp 05/10 và 12/14, gắn đúng nhãn trùng ở bản đầu thay bản sau vẫn được ghi nhận. Gắn đúng cả hai chỉ tính một lỗi và miễn báo nhầm cho bản đầu. Bảy bước thanh toán có hai lỗi, năm bước sạch. Cờ cuối cùng được lưu theo mã đơn hoặc bước, không cộng số lần thao tác.

Gọi B là làm tròn đến số nguyên gần nhất và chặn trong 0–100. Với mỗi phần, x là số đúng hoàn toàn, p là số đúng vị trí nhưng sai loại hoặc nguyên nhân, f là số báo nhầm, n là số lỗi mục tiêu, m là số đối tượng sạch.

- C cũ dùng B(100 × (x + 0,5p) / n − 12f). Tổng là B(0,45D + 0,35L + 20 nếu chặn đúng).
- E dùng **B(100 × ((x + 0,5p) / n − f / max(1,m)))**. Nếu n bằng 0 thì hàm trả 0. D dùng n=8, m=7. L dùng n=2, m=5. Bỏ sót bằng n − x − p. Số dòng được miễn nhầm khi nhận diện trùng không thay đổi mẫu số.
- **QA = B(0,45D + 0,35L + quyết định + bằng chứng)**. Mỗi khoản cuối bằng 0 hoặc 10. Chưa chốt khi hết giờ trả null, không ghi nhận tiến độ. Bảng vẫn giải thích phần đã làm.
- Đáp án và danh sách bước nghiêm trọng nằm trong kịch bản. Ca này cần chặn. Bước 3 có thể tạo số tiền âm, bước 5 trừ ví trước khi kiểm kho và thiếu hoàn tiền. Cần chọn đúng nguyên nhân ít nhất một trong hai và quyết định đúng mới có 10 điểm bằng chứng. Chỉ đánh dấu vị trí chưa đủ. Nếu kịch bản sau này cho phép mở, nhánh dự phòng yêu cầu không có bước nghiêm trọng và cả hai phần đạt 100. Nhánh này chưa được xác nhận bằng kịch bản mới. Nội dung hậu quả và giao diện vẫn viết riêng cho ca hiện tại.

### Vì sao chọn cách này

Giữ 45/35/20 theo yêu cầu để ưu tiên rà dữ liệu, tiếp theo là kiểm thử quy trình và quyết định. Chia 10/10 để phân biệt chọn đúng với việc bảo vệ lựa chọn bằng lỗi thực tế. Phần phát hiện chấm vị trí và nguyên nhân, phần bằng chứng chấm tính nhất quán giữa chẩn đoán và quyết định. Chúng có liên hệ, không phải hai phép đo tâm lý độc lập. Nửa điểm giữ cách ghi nhận phát hiện một phần của C.

| Phương án | Nhận xét |
|---|---|
| Trừ cố định 12 | Một bước sạch bị báo sai mất 12 dù chỉ có năm bước sạch. Đánh dấu toàn bộ với các lỗi thật đúng cho D=40, L=40 và tổng 52 nếu chặn |
| Trừ theo số lỗi thật | Một báo nhầm luồng mất 50 điểm phần luồng, quá nhạy khi chỉ có hai lỗi |
| F1 | Cân bằng tỷ lệ tìm đủ với tỷ lệ báo đúng. Với tất cả lỗi thật đúng và báo thêm 5 đơn, 5 bước, F1 lần lượt là 16/21 và 4/9. Dễ còn điểm khá nếu đánh dấu cả bảng. Điểm một phần cũng cần quy ước mới |
| Trừ theo tỷ lệ đối tượng sạch | Chọn cách này. Mỗi đơn nhầm mất khoảng 14,29 điểm D, một bước nhầm mất 20 điểm L trước làm tròn. Giải thích được bằng số đối tượng thực tế |

Đây là cách thiết kế của nhóm. Giới hạn còn lại là phần đã về 0 không giảm tiếp. Gắn cả hai bản trùng đúng không bị phạt nên trường hợp đánh dấu tất cả vẫn còn 29 điểm D. Không áp trần riêng cho quyết định sai.

### Ví dụ tính điểm

| Bài làm | D mới | L mới | Quyết định + căn cứ | C | E |
|---|---:|---:|---:|---:|---:|
| Trống, chặn | 0 | 0 | 10+0 | 20 | 10 |
| Trống, duyệt | 0 | 0 | 0+0 | 0 | 0 |
| Đủ và chặn | 100 | 100 | 10+10 | 100 | 100 |
| Đủ và duyệt | 100 | 100 | 0+0 | 80 | 80 |
| Chỉ đúng dữ liệu, chặn | 100 | 0 | 10+0 | 65 | 55 |
| Chỉ đúng luồng, chặn | 0 | 100 | 10+10 | 55 | 55 |
| Một bước đúng nguyên nhân, chặn | 0 | 50 | 10+10 | 38 | 38 |
| Một bước đúng vị trí, sai nguyên nhân, chặn | 0 | 25 | 10+0 | 29 | 19 |
| Đủ, thêm một báo nhầm đơn, chặn | 86 | 100 | 10+10 | 95 | 94 |
| Đủ, thêm một báo nhầm luồng, chặn | 100 | 80 | 10+10 | 96 | 93 |
| Mẫu Auto-QA cũ, 4 đúng, 1 nhầm, 1 bước đúng, duyệt | 36 | 50 | 0+0 | 35 | 34 |
| Đánh dấu hết, đúng nguyên nhân thật, chặn, được miễn hai bản đầu | 29 | 0 | 10+10 | 52 | 33 |

Cột C là phép tính theo công thức lưu trong bản sao. Điểm 80 khi duyệt sai cho thấy học sinh đã nhận diện được lỗi. Thẻ quyết định vẫn ghi cần luyện, cảnh báo nguy cơ khách mất tiền.

## 5. E2–E3 · Bằng chứng và câu hỏi sở thích

Câu dẫn là “Bạn cảm thấy thế nào về từng việc vừa làm?”. Mỗi dòng dưới đây là một mục độc lập. Các lựa chọn Thích, Bình thường, Không thích và Bỏ qua. Có thể sửa hoặc bỏ qua toàn bộ ngay trên màn hình kết quả, sau khi đồng hồ nhiệm vụ dừng. Thay đổi chỉ cập nhật phản hồi và gợi ý. Không chấm ghi chú, tốc độ, số lần nhấp, số lần đổi tab hay mở trợ lý.

| Hoạt động hỏi | Bằng chứng và mức làm tốt | Một phần / cần luyện | Liên hệ |
|---|---|---|---|
| So sánh chi phí giữa các phương án | Phương án tối ưu theo bộ kiểm toán | Chưa tối ưu nhưng chi phí không vượt mốc AI / cao hơn mốc | I |
| Xếp hàng theo tải trọng | Đủ số tấn, không quá tải | Chỉ hồ sơ hợp lệ mới có mục này, không phân biệt sâu hơn | C |
| Tìm nguyên nhân hàng có thể bị hỏng | Bảo toàn toàn bộ | Còn một phần nguyên vẹn / không còn hàng nguyên vẹn | I |
| Điều phối chuyến khi lịch giao thay đổi | Đúng hạn 40 tấn, mức tối đa của ca | Có giao đúng hạn nhưng dưới tối đa / không có | Giữ riêng |
| Tìm bất thường trong bảng đơn hàng | D=100 | 0<D<100 / D=0 | I |
| Tìm nguyên nhân lỗi thanh toán | L=100 | 0<L<100 / L=0 | I |
| Cân nhắc rủi ro trước khi mở bán | Đúng và có căn cứ | Đúng nhưng thiếu căn cứ / duyệt sai | Giữ riêng |

Các mức mô tả chỉ nói về kết quả trong ca. Bảo toàn hàng không chứng minh học sinh đã tự tìm được nguyên nhân. Dự toán có nhập được đối chiếu bằng sai số tuyệt đối với thiệt hại. Không nhập thì báo thiếu dữ liệu. Không tạo thêm điểm phản biện, không thưởng vì phương án khác AI. Không đặt câu hỏi kiểm tra sau khi đã hiện đáp án.

**RIASEC.** Chỉ gom tên các hoạt động được chọn Thích theo C (sắp xếp có quy tắc) và I (phân tích, điều tra). Không cộng điểm, xếp trục hay suy từ số câu. Các phản hồi còn lại vẫn hiện ở từng hoạt động. Thiếu câu trả lời là vắng khóa, Bình thường là giá trị riêng. Không quy quyết định thành E hay thao tác trên web thành R. Hai ca chưa đủ để xếp ba chữ Holland hoặc đo Big Five. Mục tiêu phản hồi 20–30 giây chưa đo với người thật.

## 6. E4 · Ghép chương trình theo hoạt động

**Cách lựa chọn.** Phép cộng 60% sở thích và 40% năng lực cần quy đổi cả phản hồi trung tính lẫn mức thể hiện thành điểm. Ví dụ nếu Thích là 1, Bình thường là 0,5 và năng lực là 0 hoặc 1 thì Thích nhưng mới bắt đầu được 0,6, thấp hơn Bình thường nhưng đã làm tốt được 0,7. Để tránh đảo ưu tiên đó, E so từng tiêu chí theo thứ tự. Không có trọng số ghép để kiểm tra độ nhạy. Thay tỷ trọng QA không tự làm đổi gợi ý vì bộ ghép không đọc tổng điểm.

1. Lấy tất cả chương trình thuộc các nhiệm vụ đã có kết quả hợp lệ. Không có kết quả thì chưa mở hồ sơ. Nếu cung cấp danh mục mà không có quan sát hay phản hồi, hàm ghép trả thẻ tham khảo trung lập.
2. Mỗi chương trình có một trường activity gắn với trọng tâm có trong danh mục. Không cộng thưởng theo số nhãn. Sở thích lấy đúng hoạt động. Thích đứng trước, rồi Bình thường, tiếp đến nhóm tham khảo gồm chưa phản hồi hoặc Không thích. Hai trường hợp cuối có lời giải thích riêng nhưng cùng mức ưu tiên để việc bỏ qua câu bất lợi không tăng hạng. Đây là thứ tự, không phải quy đổi thiếu dữ liệu thành điểm sở thích.
3. Trong cùng mức, xét làm tốt, một phần, cần luyện, cuối cùng là thiếu bằng chứng. Không có bằng chứng vẫn có thể đứng trước nếu học sinh thích. Thiếu nhãn chương trình thì chỉ tham khảo. Khi mọi phản hồi là Không thích không có thẻ ưu tiên. Nếu không trả lời, chỉ sắp xếp tham khảo theo bằng chứng.
4. Cùng hai tiêu chí thì đồng hạng, ID tăng dần chỉ giữ thứ tự ổn định. Ví dụ 1, 1, 3. Giao diện hiển thị nhóm thay vì số hạng hoặc phần trăm. Không dùng học phí, danh tiếng, lương, trường, điểm tính cách, trung bình hay nhiệm vụ cuối.
5. Học sinh xem nội dung học và dự án trước. Phải chọn thẻ để mở tên. Không chọn sẵn. Có thể quay lại và đổi chương trình. Báo cáo dùng đúng thẻ đã chọn. Ẩn danh chỉ ở giao diện, dữ liệu tĩnh vẫn có trong gói ứng dụng.

| Mã rút gọn | Trọng tâm chọn | Căn cứ trong chương trình hiện có |
|---|---|---|
| LOG 01 | Xếp hàng | Tối ưu tải trọng đội xe, điều độ xe cứu trợ |
| LOG 02 | Điều phối chuyến | Điều khoản trễ SLA và điều phối lô xuất khẩu |
| LOG 03 | Chi phí | Mô phỏng tối thiểu hóa lưu kho và phạt trễ |
| LOG 04 | Bảo quản | An toàn hàng lạnh, nhiệt độ container |
| LOG 05 | Điều phối chuyến | Ứng phó gián đoạn cảng, liên hệ gián tiếp cần kiểm chứng |
| QA 01 | Dữ liệu | Làm sạch và khai phá bất thường |
| QA 02 | Nguyên nhân lỗi | Phân tích luồng và kiểm thử thanh toán |
| QA 03 | Nguyên nhân lỗi | Kiểm thử đặt hàng, giảm giá, ví điện tử |
| QA 04 | Dữ liệu | Làm sạch bảng tính, kiểm tra dữ liệu |
| QA 05 | Quyết định | Quản trị rủi ro số và kiểm định sản phẩm |

Chỉ thêm nhãn liên hệ vào JSON, không sửa mô tả hay số liệu thị trường. Chọn một trọng tâm có thể bỏ qua phần khác của cùng chương trình. Ví dụ LOG 01 cũng có tối ưu chi phí. Cần để nhóm chuyên môn kiểm tra bảng này trước khi mở rộng.

## 7. Đối chiếu 12 hồ sơ giả lập

Dữ liệu chạy từ tests/unit/groupE.test.ts, không phải kết quả khảo sát. Đã chạy lại bộ xếp C từ bản sao với phản hồi chung tương ứng (Thích, Không thích hoặc bỏ qua) của từng lĩnh vực. Cột C là thẻ đầu. Cột E ghi toàn bộ nhóm đầu đồng hạng hoặc trạng thái trung lập. Mã L và Q lần lượt là LOG và QA. Trong các ca chọn một mục, những mục không nêu còn thiếu phản hồi. Ca một lĩnh vực chưa có dữ kiện về lĩnh vực kia. Mọi ca đều thiếu căn cứ tâm lý.

| Ca | C | E | Dữ kiện giải thích |
|---|---|---|---|
| 1. Giỏi, thích chi phí | L01 | L03 | Tổng 106,5, thấp hơn mốc AI 85 triệu |
| 2. Giỏi, thích tổ chức | L01 | L01 | Đủ 42 tấn và đúng tải |
| 3. Logistics giỏi nhưng không thích cả bốn việc | L01 | 5 thẻ tham khảo đồng hạng | Điểm 100, ghi nhận thế mạnh và tôn trọng lựa chọn |
| 4. Thích chi phí nhưng chưa tốt | L01 | L03 | Tổng 729, cao hơn mốc 537,5. Thử bảng so chi phí |
| 5. Thích phân tích dữ liệu QA | Q01 | Q01, Q04 | Đúng 8/8, không báo nhầm |
| 6. Thích tìm nguyên nhân | Q01 | Q02, Q03 | Đúng nguyên nhân 2/2, không báo nhầm |
| 7. QA giỏi nhưng không thích cả ba việc | Q01 | 5 thẻ tham khảo đồng hạng | 100 điểm không ép tiếp tục |
| 8. QA chưa tốt nhưng thích điều tra | Q01 | Q02, Q03 | Chặn đúng, bỏ sót 2 bước. Thử vẽ đường đi của tiền |
| 9. Giỏi cả hai, thích bảo quản, không thích QA | L01 | L04 | 42/42 tấn nguyên vẹn, chưa trả lời ba việc Logistics khác |
| 10. Giỏi cả hai, thích quyết định, không thích Logistics | Q01 | Q05 | Chặn và chỉ ra đúng nguyên nhân, thiếu hai phản hồi QA khác |
| 11. Giỏi cả hai, bỏ qua hết | L01 | 10 thẻ tham khảo đồng hạng | Có bằng chứng làm tốt, không có phản hồi |
| 12. Giỏi cả hai, không thích cả hai | L01 | 10 thẻ tham khảo đồng hạng | Có phản hồi từ chối, không chọn thay học sinh |

**Kiểm tra độ ổn định.** Hai ca QA cùng 55 và cùng thích dữ liệu lẫn luồng đổi nhóm đầu từ Q01/Q04 sang Q02/Q03 khi đổi thế mạnh. Đổi thứ tự nhiệm vụ, thứ tự danh mục hoặc thay ID khi giữ nguyên đặc điểm không đổi mức gợi ý. Thay Không thích bằng bỏ qua không tăng hạng. Đổi từ Thích sang Bình thường chuyển nhóm như dự kiến. Khi sở thích chỉ có một mục, năng lực thấp thay đổi lời khuyên nhưng không loại mục đó.

## 8. E5–E6 · Hồ sơ và báo cáo gia đình

Mỗi lần nộp hợp lệ thay một bản ghi theo missionId. Làm lại hợp lệ bắt đầu với phản hồi trống của lần mới. Bài lỗi giữ kết quả và phản hồi cũ. Duyệt theo thứ tự registry để có kết quả ổn định. Tiến độ tính theo số nhiệm vụ riêng biệt đã hoàn thành trên số nhiệm vụ mở. Sau 2/2 không mời làm ca còn lại. Trung bình vẫn tồn tại nội bộ để đối chiếu kiểm thử nhưng không hiển thị hoặc dùng ghép chương trình. Ví dụ Logistics 76 và QA 10 có hai thanh riêng. Không dùng 43 làm kết luận chung.

Học sinh xem nhóm vừa thích vừa làm tốt và nhóm muốn luyện thêm, sau đó từng bằng chứng và việc có thể thử. Phụ huynh dùng chính các thẻ này. Mỗi ca chọn một bước gia đình có thể hỗ trợ. Ưu tiên việc thích còn cần luyện, rồi việc thích đã làm tốt, rồi phản hồi bình thường. Nếu chưa trả lời thì hỏi con, nếu chỉ từ chối thì tôn trọng lựa chọn. Ví dụ thích điều tra nhưng chưa tìm ra lỗi thì cùng vẽ luồng tiền. Bản sao chép dùng dữ liệu phiên và chương trình đã chọn. In A4 tránh tách giữa một thẻ nhiệm vụ và ẩn giấy màu, nút điều hướng. Không lưu hồ sơ sau tải lại trang.

## 9. Kiểm thử và tự rà soát

| Kiểm tra | Trước E | Sau E |
|---|---:|---:|
| npm.cmd run test | 86/86, 12 tệp | 112/112, 13 tệp |
| npm.cmd run test:coverage | 86 đạt | 112 đạt |
| Câu lệnh | 96,66% | 98,91% |
| Nhánh | 95,48% | 96,73% |
| Hàm | 100% | 100% |
| Dòng | 96,25% (283/294) | 98,76% (321/325) |

Cùng cấu hình src/engine/**. Không diễn giải độ phủ thành độ chính xác hướng nghiệp. npm.cmd run type-check, npm.cmd run build và git diff --check đạt. Đã kiểm tra git status, git diff --stat và tệp chưa theo dõi riêng. Không thay cấu hình kiểm thử. Các test cũ giữ luồng, cập nhật kỳ vọng đúng các chỗ thay đặc tả về công thức QA, nhiều câu phản hồi, dữ liệu RIASEC, đồng hạng và điểm hiển thị. Thêm kiểm tra bỏ qua sau khi chọn, không hiện trung bình, nhãn thiếu, đổi thứ tự, phản hồi trái chiều và hồ sơ không có bằng chứng.

**Biên QA.** Duyệt 360 tổ hợp dữ liệu (45 cặp đúng/một phần × 8 mức báo nhầm), 36 tổ hợp luồng (6 × 6) và hai quyết định, tổng 25.920. Bỏ sót là phần còn lại. Kiểm tra không giảm khi thêm lỗi đúng hoặc đổi một phần thành đúng, không tăng khi thêm báo nhầm, tổng hữu hạn trong 0–100. Kiểm tra riêng cặp trùng và đánh dấu hàng loạt trên dữ liệu thật. Đây là duyệt số lượng cấp công thức, không phải mọi cách bấm trên bảng.

### Hồi quy A–D

| Logistics, triệu đồng | Thiệt hại | Vận hành | Tổng | Điểm |
|---|---:|---:|---:|---:|
| Tối ưu | 72 | 34,5 | 106,5 | 100 |
| Tham chiếu AI | 160 | 31,5 | 191,5 | 76 |
| Đánh đổi | 286 | 33 | 319 | 66 |
| Sai nghiêm trọng | 696 | 33 | 729 | 53 |

Giảm 88 triệu thiệt hại và tiết kiệm 85 triệu tổng chi phí ở phương án tối ưu. Không sửa công thức Logistics 50/35/15. Sáu thứ tự 123, 132, 213, 231, 312, 321 trong test careerSession đều trả 76 và 191,5, cùng hồ sơ, sở thích, nhận xét và danh sách. Có hai Van cùng tải nên một số ma trận lặp. Phân bổ khác cấu hình nhưng cùng tiền vẫn phân biệt được. Test cũ kiểm tra 190 tổ hợp cá hồi, nhiệt độ, tải, thiếu hàng, không phạt trùng, dự toán, hướng dẫn, sổ tay, đồng hồ, tự cuộn, xóa và thử lại. Trợ lý chỉ gợi ý. Không thấy hồi quy trong phạm vi đã chạy.

### Trình duyệt và in

- Chrome headless qua Playwright có sẵn, dùng vite preview của bản dựng sản xuất cục bộ. Hai luồng từ chọn Logistics, hướng dẫn, sổ tay, mở và đóng AI sau khi xếp hàng, chốt, phản hồi, chọn thẻ thứ hai, mở danh tính, báo cáo, quay về, làm QA rồi xem hồ sơ 2/2 ở 360×800 và 1366×768.
- Đổi viewport thêm 390×844, 768×1024 và 1920×1080 trên cùng phiên. Đo tràn trang, phần tử vượt mép phải hoặc bị cắt bởi vùng ẩn trên các màn hình. Kiểm tra tâm nút sau cuộn ở kết quả Logistics, hồ sơ, danh sách và báo cáo. Không ghi nhận lỗi ở các phép đo này. Đã dùng Space, Tab và Enter sửa phản hồi tại 360, quan sát vị trí cuộn và xem ảnh chụp biểu mẫu, hồ sơ, thẻ gợi ý. Không đồng nghĩa mọi phím và vị trí đều đã kiểm tra.
- Đã thử một nhiệm vụ bỏ qua tất cả, một nhiệm vụ có phản hồi và hai nhiệm vụ với nhiều nhận xét. Nút in gọi window.print qua hàm kiểm thử, PDF được xuất thật bằng Chrome. Đã kiểm nội dung sao chép qua clipboard giả lập. Phát hiện giấy màu trên bản in đầu và sửa CSS. Rà ảnh PDF sau sửa thấy thẻ không bị cắt. Mẫu 1/2 không phản hồi ở desktop dài một trang, mẫu 1/2 có phản hồi ở mobile dài hai trang, mẫu 2/2 dài hai trang. Không ép mọi mẫu về một trang.
- Thứ tự ngược, làm lại, hết giờ và hoán vị đầy đủ được kiểm tra ở Vitest. Chưa chạy lại mọi tổ hợp bằng trình duyệt. Không thử thiết bị vật lý, Safari, Firefox, Back hệ điều hành, bàn phím ảo, máy in, hộp thoại in hay quyền clipboard thật. Chrome thử nghiệm chặn yêu cầu HTTPS ngoài nên chưa xác minh tải font từ mạng. Giữ nguyên khai báo Be Vietnam Pro.

### Rà soát sau triển khai

Chọn chặn theo phỏng đoán vẫn được 10 điểm do đặc tả. Gắn nhiều cờ có thể tìm đúng một nguyên nhân do may mắn. Vì vậy không suy luận phản biện và không kết luận hiểu nghề chỉ từ điểm. Kiểm soát tải là điều kiện hợp lệ, mọi hồ sơ Logistics hiện đều đạt mục này. Chọn một trọng tâm tránh ưu ái chương trình nhiều nhãn nhưng giảm độ chi tiết. ID có thể ảnh hưởng thẻ nào được nhìn thấy trước trong nhóm đồng hạng. Nếu không có phản hồi, thứ tự chỉ là tham khảo. Không có dữ liệu hợp lệ thì chưa có hồ sơ để mở, hàm xử lý danh mục trung lập vẫn hỗ trợ đầu vào trống. Danh tính được ẩn trước khi chọn. Không thay dữ liệu thị trường, không thêm thư viện hoặc dịch vụ.

## 10. Nguồn đã đối chiếu và nội dung cần kiểm chứng

- [O*NET Interest Profiler](https://www.onetcenter.org/IP.html) mô tả tự đánh giá hoạt động nghề nghiệp và cấu trúc Holland RIASEC. Demo không thực hiện trắc nghiệm O*NET.
- [Soto và John, BFI-2](https://www.colby.edu/wp-content/uploads/2013/08/Soto_John_2017.pdf) phát triển công cụ nhiều khía cạnh trong năm miền tính cách. Hai ca không đủ để thay thế công cụ này.
- [U.S. OPM, mẫu công việc và mô phỏng](https://www.opm.gov/policy-data-oversight/assessment-and-selection/other-assessment-methods/work-samples-and-simulations/) nêu việc quan sát hành vi và đo kết quả công việc. Đây là tài liệu đánh giá trong tuyển dụng, không chứng minh khả năng dự báo cho học sinh.
- [ISTQB Foundation Level](https://istqb.org/certifications/certified-tester-foundation-level/) có nội dung quản lý rủi ro và khiếm khuyết. Không quy định cách chấm 45/35/20 của LucidTask.
- [Tài liệu F1 của scikit-learn](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html) dùng để đối chiếu cách cân bằng phát hiện và độ chính xác, kể cả trường hợp mẫu số bằng 0. Không cài thư viện này.

Các nguồn trên hỗ trợ nguyên tắc. Tên hoạt động, bảng ánh xạ, điểm một phần, đơn vị phạt, chia 10/10 và thứ tự gợi ý do dự án lựa chọn. Cần thử với học sinh xem câu hỏi có gọn trong 20–30 giây, các em có phân biệt Bình thường với Bỏ qua và có hiểu “làm tốt” chỉ trong một ca. Nên nhờ giáo viên rà các ví dụ QA, sinh viên chuyên ngành đối chiếu chương trình và phụ huynh đọc thử bản in. Chưa có khảo sát, chưa xác minh độc lập mô tả trường.

## 11. Khánh so sánh trong 10–15 phút

1. Phút 0–2, mở bản C có sẵn và bản E bằng npm.cmd run dev trong thư mục V2. Nếu cần chạy riêng C, dùng một bản sao tạm ngoài kho với cấu hình dự án và src từ bản sao lưu trước E. Không ghi đè V2. Tải lại trang khi muốn bắt đầu phiên mới.
2. Phút 2–5, QA không gắn cờ, chặn và nhập ghi chú đủ điều kiện. C được 20, E được 10. Làm lại, chẩn đoán đúng bước 5 rồi chặn. E được 38 nếu chỉ đánh dấu bước này. Đổi sang duyệt để xem hậu quả và 18 điểm.
3. Phút 5–8, làm Logistics. Kho nhận 10 C và 2 A, xe 20ft nhận 15 A, Van 1 nhận 1 A và 4 B, hai Van còn lại mỗi xe 5 B. AI không được thay hàng. Nhập 72 và chốt. Chọn Thích so chi phí, kiểm tra thẻ có dự án chi phí kho và phạt trễ.
4. Phút 8–11, làm lại cùng bài nhưng chỉ thích xếp hàng. Điểm vẫn 100, LOG 01 thay LOG 03 trong nhóm theo sở thích. Kiểm tra 2/2, chọn thẻ khác thẻ đầu và mở tên. Thử lại thiếu hàng khi còn thời gian để đối chiếu cảnh báo.
5. Phút 11–15, mở báo cáo, so hai điểm, gợi ý luyện tập, sao chép và xem A4. Quay lại chọn thẻ khác. Kiểm tra không có điểm trung bình hoặc dự đoán hợp nghề.

**Mức sẵn sàng** — đủ để nhóm review bản xem trước nội bộ sau khi duyệt thay đổi. Chưa nên dùng để tư vấn tuyển sinh độc lập. Chưa tạo bản triển khai hay cập nhật PR.

## 12. Phụ lục tệp

### Riêng E · sửa so với bản sao C (23)

- src/components/BlindMatchingCards.tsx
- src/components/CompetencyRadar.tsx
- src/components/ParentAlignmentKit.tsx
- src/components/missions/MissionDebrief.tsx
- src/engine/MissionEvaluators.ts
- src/engine/ScoringEngine.ts
- src/index.css
- src/registry/index.ts
- src/registry/logistics_coldchain/programs.json
- src/registry/qa_data_cleaning/programs.json
- src/registry/qa_data_cleaning/scenario.ts
- src/types/mission.ts
- src/types/program.ts
- src/types/state.ts
- src/types/telemetry.ts
- tests/integration/blindMatching.test.tsx
- tests/integration/logisticsFlow.test.tsx
- tests/integration/logisticsUx.test.tsx
- tests/integration/qaDataFlow.test.tsx
- tests/unit/matching.test.ts
- tests/unit/qaEvaluator.test.ts
- tests/unit/scoring.test.ts
- tests/unit/careerSession.test.ts

### Riêng E · mới (2)

- tests/unit/groupE.test.ts
- LUCIDTASK_DEMO_V2_GROUP_E_REPORT.md

### Cộng dồn C và E · sửa so với HEAD (31)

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
- src/registry/logistics_coldchain/programs.json
- src/registry/logistics_coldchain/scenario.ts
- src/registry/qa_data_cleaning/programs.json
- src/registry/qa_data_cleaning/scenario.ts
- src/types/mission.ts
- src/types/program.ts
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

### Cộng dồn C và E · chưa theo dõi (4)

- LUCIDTASK_DEMO_V2_GROUP_C_REPORT.md
- tests/unit/careerSession.test.ts
- tests/unit/groupE.test.ts
- LUCIDTASK_DEMO_V2_GROUP_E_REPORT.md

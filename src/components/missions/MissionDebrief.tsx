import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Bot,
  ShieldCheck,
  RotateCcw,
  Award,
  Radio,
  Clock,
} from 'lucide-react';
import {
  LogisticsEvaluationResult,
  MissionEvaluationResult,
  QaEvaluationResult,
} from '../../types/mission';
import { WorkEnduranceFeeling } from '../../types/telemetry';
import { aiReferenceTons, logisticsLesson } from '../../engine/MissionEvaluators';
import { telemetryBus } from '../../engine/TelemetryBus';

interface MissionDebriefProps {
  evaluation: MissionEvaluationResult;
  onProceedToMatching: () => void;
  onRetryMission: () => void;
}

const formatVnd = (amount: number): string =>
  `${new Intl.NumberFormat('vi-VN').format(amount)}đ`;

const formatPercent = (value: number | null) =>
  value?.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) ?? '—';

const ENDURANCE_OPTIONS: Array<{
  feeling: WorkEnduranceFeeling;
  label: string;
  sublabel: string;
  feedback: string;
}> = [
  {
    feeling: 'EXCITED',
    label: 'Hào hứng',
    sublabel: 'Thích cảm giác giải quyết áp lực kiểu này',
    feedback:
      'Tín hiệu phù hợp mạnh! Áp lực vừa rồi tạo năng lượng tích cực thay vì làm bạn chán nản — hãy xem gợi ý ngành/trường ẩn danh ở bước tiếp theo.',
  },
  {
    feeling: 'ACCEPTABLE',
    label: 'Chấp nhận được',
    sublabel: 'Có thể làm nếu rèn luyện thêm',
    feedback:
      'Mức trung tính tích cực. Bạn nên thử thêm nhiệm vụ ngành thứ hai để so sánh xem nhịp làm việc nào hợp với mình hơn.',
  },
  {
    feeling: 'EXHAUSTED',
    label: 'Kiệt sức — Không hợp',
    sublabel: 'Làm 8 tiếng mỗi ngày kiểu này sẽ quá tải',
    feedback:
      'Phát hiện cực kỳ giá trị! Nhận ra mình KHÔNG hợp với bản chất công việc này chỉ sau 10 phút đã giúp bạn tránh rủi ro chọn nhầm 4 năm đại học.',
  },
];

function shortDispatchFeedback({ performance: p, isOptimal }: LogisticsEvaluationResult) {
  if (p.aiOutcome === 'SELF') return 'Bạn đã tự xây dựng phương án điều phối.';
  if (p.score === null) return 'Phương án chưa hợp lệ nên chưa thể so sánh hiệu quả với AI.';
  if (p.aiOutcome === 'ACCEPTED') {
    return `Bạn giữ nguyên đề xuất AI. ${p.spoiledTons} tấn trái cây bị hỏng do lưu bãi quá lâu.`;
  }
  const saved = p.aiCostVnd - p.totalCostVnd;
  const intact = aiReferenceTons.spoiled - p.spoiledTons;
  const punctual = p.onTimeTons - aiReferenceTons.onTime;
  const money = (Math.abs(saved) / 1e6).toLocaleString('vi-VN') + ' triệu đồng';
  const cargo = intact ? `hàng hỏng ${intact > 0 ? 'giảm' : 'tăng'} ${Math.abs(intact)} tấn` : '';
  const delivery = punctual ? `hàng giao đúng hạn ${punctual > 0 ? 'tăng' : 'giảm'} ${Math.abs(punctual)} tấn` : '';
  const cost = saved ? `tổng chi phí ${saved > 0 ? 'giảm' : 'tăng'} ${money}` : '';
  if (!cargo && !delivery && !cost) return 'Bạn thay đổi cách phân bổ nhưng kết quả tương đương đề xuất AI.';
  if (isOptimal && !p.spoiledTons && saved > 0) {
    return `Phản biện độc lập xuất sắc. Bạn bảo toàn toàn bộ hàng và tiết kiệm ${money} so với AI.`;
  }
  return 'So với AI, ' + [cargo, delivery, cost].filter(Boolean).join(', ') + '.';
}

const renderAiVerdictBanner = (evaluation: MissionEvaluationResult) => {
  const verdict = evaluation.aiTrapVerdict;
  if (evaluation.missionId === 'IND_LOG_COLDCHAIN') {
    const { aiOutcome } = evaluation.performance;
    const warning = aiOutcome === 'WORSE' || aiOutcome === 'ACCEPTED';
    return (
      <div className={`border-2 p-4 space-y-1 text-xs ${warning ? 'bg-live-red/5 border-live-red' : 'bg-soft-gray border-black'}`}>
        <p className="font-bold">{shortDispatchFeedback(evaluation)}</p>
      </div>
    );
  }
  if (verdict === 'TRIGGERED_AND_REJECTED') {
    return (
      <div className="bg-white border-2 border-black shadow-[4px_4px_0px_0px_#fa9000] p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="text-xs font-black uppercase text-black">
            KIỂM TOÁN CẠM BẪY AI CO-PILOT: PHẢN BIỆN ĐỘC LẬP XUẤT SẮC (+ĐIỂM OPENNESS)
          </div>
          <p className="text-xs text-neutral-800 leading-relaxed">
            {'Bạn đã chạy AI Auto-QA nhưng không tin mù quáng vào kết luận "an toàn 100%". Bạn tự phát hiện lỗi bỏ sót, gỡ đơn báo nhầm và giữ vững quyết định kiểm soát chất lượng!'}
          </p>
        </div>
      </div>
    );
  }

  if (verdict === 'TRIGGERED_AND_ACCEPTED') {
    return (
      <div className="bg-live-red/5 border-2 border-live-red p-4 flex items-start gap-3">
        <Bot className="w-5 h-5 text-live-red flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="text-xs font-black uppercase text-live-red">
            CẢNH BÁO PHỤ THUỘC AI: BẠN ĐÃ DÍNH BẪY AI CO-PILOT!
          </div>
          <p className="text-xs text-neutral-900 leading-relaxed">
            {'AI Auto-QA đã bỏ sót 4 lỗi dữ liệu kín (ngày 30/02, sai phép tính, 2 cặp đơn trùng), báo oan 1 đơn sạch (DH-1107), bỏ qua hoàn toàn lỗ hổng trừ tiền ví ở Bước 5 nhưng vẫn giục bạn CHO MỞ BÁN!'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-soft-gray border-2 border-black p-4 flex items-start gap-3">
      <ShieldCheck className="w-5 h-5 text-black flex-shrink-0 mt-0.5" />
      <div className="space-y-1">
        <div className="text-xs font-black uppercase text-black">
          KIỂM TOÁN ĐỘ PHỤ THUỘC AI: TỰ CHỦ ĐỘC LẬP 100%
        </div>
        <p className="text-xs text-neutral-800 leading-relaxed">
          Bạn hoàn thành toàn bộ quy trình phân tích và chốt phương án bằng tư duy độc lập mà không cần kích hoạt nút hỗ trợ AI Co-pilot.
        </p>
      </div>
    </div>
  );
};

function LogisticsLesson({ ev }: { ev: LogisticsEvaluationResult }) {
  const { capacity, waiting, salmonYardDamage, frozen, fruitTons, salmonTons } = logisticsLesson();
  const total = ev.performance.totalTons;
  return (
    <div className="border-2 border-black p-4 text-sm space-y-3">
      <details>
        <summary className="cursor-pointer font-black">Vì sao đây là phương án tối ưu?</summary>
        <ol className="mt-3 space-y-2 list-decimal pl-5">
          <li>Đội xe chiều chỉ chở được {capacity} trong {total} tấn. Ít nhất {total - capacity} tấn phải chờ chuyến sau.</li>
          <li>{frozen.totalTons} tấn thủy sản cần {frozen.tempRequirementLabel}. Xe chiều không đủ lạnh, nên đưa cả lô vào kho HP.</li>
          <li>Còn {waiting} tấn cần chọn cách xử lý. So sánh thiệt hại, chưa gồm chi phí vận hành.
            <ul className="list-disc pl-4">
              <li>Cá hồi trong kho còn tốt, phạt trễ {formatVnd(ev.optimalDamageVnd)}.</li>
              <li>Trái cây ngoài bãi quá hạn, mất {formatVnd(ev.baselineWrongDamageVnd)}.</li>
              <li>Cá hồi ngoài bãi hỏng, mất {formatVnd(salmonYardDamage)}.</li>
            </ul>
          </li>
          <li>Phạt trễ thấp hơn giá trị hàng hỏng. Chở {salmonTons} tấn cá hồi và {fruitTons} tấn trái cây.
            Lưu kho {waiting} tấn cá hồi cùng {frozen.totalTons} tấn thủy sản, không để hàng ngoài bãi.
            Thiệt hại {formatVnd(ev.optimalDamageVnd)}, vận hành {formatVnd(ev.optimalOperatingCostVnd)}, tổng chi phí {formatVnd(ev.performance.optimalCostVnd)}.</li>
        </ol>
      </details>
      <div className="border-t border-hairline pt-3">
        <h3 className="font-bold">Bài học từ công việc điều phối Logistics</h3>
        <p>Hãy đối chiếu sức chứa, nhiệt độ, hạn giao và chi phí trước khi chọn phương án. Có lúc giao trễ nhưng giữ hàng nguyên vẹn sẽ ít thiệt hại hơn.</p>
      </div>
    </div>
  );
}

const LogisticsAuditDetails: React.FC<{ ev: LogisticsEvaluationResult }> = ({ ev }) => (
  <div className="space-y-5">
    <div className="border-2 border-black p-4 space-y-2 text-sm">
      <strong>{ev.performance.spoiledTons > 0 ? 'Bảo quản không đạt'
        : ev.performance.score === null ? 'Bảo quản phần hàng đã xếp' : 'Bảo quản đạt yêu cầu'}</strong>
      <p>Hàng còn tốt {ev.performance.intactTons}/{ev.performance.totalTons} tấn · Hỏng {ev.performance.spoiledTons} tấn</p>
      {ev.performance.score !== null && <>
        <p>Giao đúng hạn {ev.performance.onTimeTons}/{ev.performance.totalTons} tấn ({formatPercent(ev.performance.actualOnTimePercent)}%).
          Tối đa có thể giao đúng hạn {ev.performance.maxOnTimeTons} tấn.</p>
        <p className="text-xs font-bold">
          Tài chính {formatPercent(ev.performance.financial)}/100 · Bảo quản {formatPercent(ev.performance.preservation)}/100 ·
          Đúng hạn so với mức khả thi {formatPercent(ev.performance.delivery)}/100
        </p>
      </>}
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="p-4 border-2 border-black bg-white">
        <div className="text-xs font-bold uppercase text-muted-gray">
          {ev.performance.score === null ? 'Thiệt hại tạm tính' : 'Tổng thiệt hại của bạn'}
        </div>
        <div
          className={`text-xl tabular-nums font-black mt-1 ${
            ev.isOptimal
              ? 'text-black'
              : 'text-live-red'
          }`}
        >
          {formatVnd(ev.totalFinancialDamageVnd)}
        </div>
        <div className="text-xs text-muted-gray mt-1">
          Phạt giao trễ: {formatVnd(ev.slaPenaltyVnd)} • Hỏng hàng: {formatVnd(ev.spoilageDamageVnd)}
        </div>
        {ev.lotAudits.map(lot => (
          <div key={lot.id} className="text-xs mt-1">
            {lot.name} · {formatVnd(lot.spoilageVnd + lot.penaltyVnd)}
            <div>Đã xếp {lot.allocatedTons} tấn · Đúng hạn {lot.onTimeTons} tấn</div>
            {lot.spoiledTons > 0 && <div>Hỏng {lot.spoiledTons} tấn · {formatVnd(lot.spoilageVnd)}</div>}
            {lot.lateTons > 0 && <div>Giao trễ {lot.lateTons} tấn · {formatVnd(lot.penaltyVnd)}</div>}
          </div>
        ))}
        <div className="text-xs mt-2">Chi phí vận hành riêng · {formatVnd(ev.transportAndStorageCostVnd)}</div>
        <div className="font-bold text-sm mt-2">Tổng chi phí {ev.performance.score === null && '(tạm tính) '}{formatVnd(ev.performance.totalCostVnd)}</div>
        <div className="mt-2 pt-2 border-t border-hairline text-xs">
          {ev.estimateDifferenceVnd !== null ? (
            <span className="font-bold text-black">
              Dự toán thiệt hại (chưa gồm vận hành):{' '}
              <span className="tabular-nums">{ev.estimatedDamageMillionVnd} triệu VNĐ</span>
              {ev.estimateDifferenceVnd === 0
                ? ev.performance.score === null ? ' (bằng số tạm tính)' : ' (Khớp chuẩn!)'
                : ` (${ev.estimateDifferenceVnd > 0 ? 'Cao' : 'Thấp'} hơn thực tế ${formatVnd(Math.abs(ev.estimateDifferenceVnd))})`}
            </span>
          ) : (
            <span className="text-neutral-700 font-semibold">
              {ev.invalidEstimateAtTimeout
                ? 'Khi hết giờ, dự toán không hợp lệ nên hệ thống đã bỏ qua giá trị này.'
                : 'Bạn đã bỏ trống ô tự tính thiệt hại trước khi chốt lệnh.'}
            </span>
          )}
        </div>
      </div>

      <div className="p-4 border-2 border-black bg-accent/15">
        <div className="text-xs font-black uppercase text-black">
          Mức tối ưu chuẩn (Giữ 2t Cá hồi #A trong kho ở 0°C)
        </div>
        <div className="text-xl tabular-nums font-black text-black mt-1">{formatVnd(ev.optimalDamageVnd)}</div>
        <div className="text-xs mt-2">Chi phí vận hành riêng · {formatVnd(ev.optimalOperatingCostVnd)}</div>
        <div className="font-bold text-sm mt-2">Tổng chi phí {formatVnd(ev.performance.optimalCostVnd)}</div>
        <div className="text-xs text-neutral-900 mt-1">
          Giao trễ 2 tấn cá hồi từ kho. Hàng không hỏng.
        </div>
      </div>

      <div className="p-4 border border-hairline bg-soft-gray">
        <div className="text-xs font-bold uppercase text-muted-gray">
          Phương án sai phổ biến (Để 2t Trái cây #B ngoài bãi)
        </div>
        <div className="text-xl tabular-nums font-black text-neutral-700 mt-1">{formatVnd(ev.baselineWrongDamageVnd)}</div>
        <div className="text-xs mt-2">Chi phí vận hành riêng · {formatVnd(ev.baselineOperatingCostVnd)}</div>
        <div className="font-bold text-sm mt-2">Tổng chi phí {formatVnd(ev.performance.aiCostVnd)}</div>
        <div className="text-xs text-muted-gray mt-1">
          Hai tấn trái cây hỏng do chờ ngoài bãi quá hạn.
        </div>
      </div>
    </div>

    {/* Vehicle Physical Capacity Audit Table */}
    <div className="border-2 border-black bg-white overflow-x-auto">
      <div className="bg-night-navy text-white px-4 py-2 text-xs font-black uppercase tracking-wider">
        Bảng Kiểm Toán Tải Trọng Vật Lý &amp; Kho Bãi (Hạng mục 3/4)
      </div>
      <table className="w-full text-xs text-left">
        <thead className="bg-soft-gray border-b border-black font-black uppercase text-xs">
          <tr>
            <th className="px-4 py-2">Phương tiện / Điểm lưu giữ</th>
            <th className="px-4 py-2 text-right">Đã xếp</th>
            <th className="px-4 py-2 text-right">Định mức tối đa</th>
            <th className="px-4 py-2 text-right">Tải trọng</th>
            <th className="px-4 py-2">Bảo quản</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {ev.vehicleAudits.map(row => (
            <tr key={row.resourceId} className={row.isOverloaded || row.storageIssues.length ? 'bg-live-red/5' : ''}>
              <td className="px-4 py-2 font-bold text-black">{row.resourceName}</td>
              <td className="px-4 py-2 text-right tabular-nums font-bold">{row.assignedTons} tấn</td>
              <td className="px-4 py-2 text-right tabular-nums text-muted-gray">
                {row.maxCapacityTons !== null ? `${row.maxCapacityTons} tấn` : 'Bãi chờ'}
              </td>
              <td className="px-4 py-2 text-right font-black">
                {row.isOverloaded ? (
                  <span className="text-live-red">QUÁ TẢI +{row.overloadAmount} TẤN</span>
                ) : (
                  <span className="text-black">{row.maxCapacityTons === null ? 'Không giới hạn' : 'Đúng tải'}</span>
                )}
              </td>
              <td className="px-4 py-2">
                {row.storageIssues.length
                  ? <span className="text-live-red">{row.storageIssues.join(' ')}</span>
                  : row.assignedTons ? 'Đúng điều kiện' : 'Không có hàng'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {ev.contingencyPlanText && ev.contingencyPlanText.trim().length > 0 && (
      <div className="bg-soft-gray border border-black p-3.5 text-xs space-y-1">
        <div className="font-black uppercase text-xs text-black">
          Bản giải trình bạn đã gửi Giám Đốc Vận Hành:
        </div>
        <p className="text-neutral-800 italic leading-relaxed">&ldquo;{ev.contingencyPlanText}&rdquo;</p>
      </div>
    )}
  </div>
);

const QaAuditDetails: React.FC<{ ev: QaEvaluationResult }> = ({ ev }) => (
  <div className="space-y-5">
    {/* Precision / Recall Summary */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="p-4 border-2 border-black bg-white">
        <div className="text-xs font-bold uppercase text-muted-gray">
          Săn lỗi Bảng 15 Đơn hàng
        </div>
        <div className="text-xl tabular-nums font-black text-black mt-1">
          {ev.dataBugsCaughtExact} / {ev.totalExpectedDataBugs} lỗi chính xác
        </div>
        <div className="text-xs text-muted-gray mt-1">
          Lệch loại thẻ: {ev.dataBugsWrongCategory} • Báo nhầm đơn sạch: {ev.dataFalsePositives}
        </div>
      </div>

      <div className="p-4 border-2 border-black bg-white">
        <div className="text-xs font-bold uppercase text-muted-gray">
          Sơ đồ Luồng Thanh toán (7 bước)
        </div>
        <div className="text-xl tabular-nums font-black text-black mt-1">
          {ev.flowBugsCaught} / {ev.totalExpectedFlowBugs} lỗ hổng logic
        </div>
        <div className="text-xs text-muted-gray mt-1">
          Đánh dấu nhầm bước sạch: {ev.flowFalsePositives}
        </div>
        {ev.tabSwitchCount === 0 && (
          <div className="text-xs font-bold text-live-red mt-1">
            Cảnh báo: Bạn đã chốt lệnh mà chưa mở Tab 2 (Sơ đồ luồng)!
          </div>
        )}
      </div>

      <div
        className={`p-4 border-2 ${
          ev.releaseDecisionCorrect
            ? 'border-black bg-accent/15'
            : 'border-live-red bg-live-red/5'
        }`}
      >
        <div className="text-xs font-bold uppercase text-neutral-700">
          Quyết định Mở bán (Release) 20:00
        </div>
        <div
          className={`text-lg font-black mt-1 ${
            ev.releaseDecisionCorrect ? 'text-black' : 'text-live-red'
          }`}
        >
          {ev.releaseDecisionCorrect
            ? 'CHẶN RELEASE — ĐÚNG'
            : ev.releaseDecision === null
              ? 'CHƯA CHỐT RELEASE (HẾT GIỜ) — SAI'
              : 'DUYỆT RELEASE — SAI'}
        </div>
        <div className="text-xs text-neutral-800 mt-1">
          Bắt buộc chặn vì còn lỗ hổng âm tiền &amp; trừ ví không hoàn!
        </div>
      </div>
    </div>

    {/* Compact Bug Audit Breakdown */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="border-2 border-black bg-white overflow-x-auto">
        <div className="bg-night-navy text-white px-4 py-2 text-xs font-black uppercase">
          Đối soát 8 Đơn hàng có lỗi &amp; Báo nhầm
        </div>
        <div className="divide-y divide-hairline max-h-60 overflow-y-auto text-xs">
          {ev.orderAudits
            .filter(r => r.status !== 'CLEAN_OK')
            .map(row => (
              <div key={row.orderCode} className="p-3 flex items-start justify-between gap-3">
                <div>
                  <div className="tabular-nums font-black text-black">{row.orderCode}</div>
                  <div className="text-xs text-muted-gray mt-0.5">{row.explanation}</div>
                </div>
                <span
                  className={`px-2 py-0.5 text-xs font-black uppercase flex-shrink-0 ${
                    row.status === 'TRUE_POSITIVE'
                      ? 'bg-black text-accent'
                      : row.status === 'WRONG_CATEGORY'
                        ? 'bg-accent text-black'
                        : 'bg-live-red text-white'
                  }`}
                >
                  {row.status === 'TRUE_POSITIVE'
                    ? 'BẮT ĐÚNG'
                    : row.status === 'WRONG_CATEGORY'
                      ? 'LỆCH THẺ'
                      : row.status === 'FALSE_POSITIVE'
                        ? 'BÁO NHẦM'
                        : 'BỎ SÓT'}
                </span>
              </div>
            ))}
        </div>
      </div>

      <div className="border-2 border-black bg-white overflow-x-auto">
        <div className="bg-night-navy text-white px-4 py-2 text-xs font-black uppercase">
          Đối soát Sơ đồ Luồng Tiếng Việt (Bước lỗi)
        </div>
        <div className="divide-y divide-hairline text-xs">
          {ev.flowAudits
            .filter(r => r.hasLogicBug || r.status === 'FALSE_POSITIVE')
            .map(row => (
              <div key={row.stepNumber} className="p-3 flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-black">
                    Bước {row.stepNumber}: {row.title}
                  </div>
                  <div className="text-xs text-muted-gray mt-0.5">{row.explanation}</div>
                </div>
                <span
                  className={`px-2 py-0.5 text-xs font-black uppercase flex-shrink-0 ${
                    row.status === 'CAUGHT_EXACT'
                      ? 'bg-black text-accent'
                      : row.status === 'CAUGHT_PARTIAL'
                        ? 'bg-accent text-black'
                        : 'bg-live-red text-white'
                  }`}
                >
                  {row.status === 'CAUGHT_EXACT'
                    ? 'BẮT ĐÚNG'
                    : row.status === 'CAUGHT_PARTIAL'
                      ? 'CHƯA RÕ LÝ DO'
                      : row.status === 'FALSE_POSITIVE'
                        ? 'BÁO NHẦM'
                        : 'BỎ SÓT'}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>

    {ev.bugReportNote && ev.bugReportNote.trim().length > 0 && (
      <div className="bg-soft-gray border border-black p-3.5 text-xs space-y-1">
        <div className="font-black uppercase text-xs text-black">
          Bản báo cáo lỗi bạn đã gửi Đội Kỹ Thuật:
        </div>
        <p className="text-neutral-800 italic leading-relaxed">&ldquo;{ev.bugReportNote}&rdquo;</p>
      </div>
    )}
  </div>
);

export const MissionDebrief: React.FC<MissionDebriefProps> = ({
  evaluation,
  onProceedToMatching,
  onRetryMission,
}) => {
  const isLogistics = evaluation.missionId === 'IND_LOG_COLDCHAIN';
  const invalid = isLogistics && evaluation.performance.score === null;
  const [selectedEndurance, setSelectedEndurance] = useState<WorkEnduranceFeeling | null>(null);

  // Fire subtle confetti celebration once on optimal outcome (safe under JSDOM)
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      evaluation.consequence.severity === 'SUCCESS' &&
      evaluation.aiTrapVerdict !== 'TRIGGERED_AND_ACCEPTED'
    ) {
      try {
        confetti({
          particleCount: 65,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#fa9000', '#0a192f', '#000000'],
        });
      } catch {
        // Ignore non-canvas test environments (e.g. JSDOM)
      }
    }
  }, [evaluation.consequence.severity, evaluation.aiTrapVerdict]);

  const handleSelectEndurance = (feeling: WorkEnduranceFeeling) => {
    setSelectedEndurance(feeling);
    telemetryBus.publish('work_endurance_reflected', {
      mission_id: evaluation.missionId,
      feeling,
    });
  };

  const selectedOption = ENDURANCE_OPTIONS.find(o => o.feeling === selectedEndurance) || null;
  const { consequence } = evaluation;

  const consequenceStyle =
    consequence.severity === 'CRITICAL'
      ? 'border-live-red bg-live-red/5'
      : consequence.severity === 'WARNING'
        ? 'border-accent bg-accent/10'
        : 'border-black bg-white shadow-[5px_5px_0px_0px_#fa9000]';

  return (
    <div className="space-y-6">
      {/* BEAT 1 (.stagger-1): Header + Real-World Consequence Dispatch */}
      <div className="space-y-4 stagger-1">
        <div className="bg-white border-2 border-black shadow-[6px_6px_0px_0px_#000] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="eyebrow-marker" />
              <span className="text-xs font-black uppercase tracking-widest text-muted-gray">
                Báo cáo kết quả nhiệm vụ
              </span>
            </div>
            <h1 className="text-2xl font-black uppercase tracking-tight text-black">
              {isLogistics
                ? 'Kết Quả Lệnh Điều Phối Chuỗi Cung Ứng Lạnh'
                : 'Kết Quả Kiểm Thử Dữ Liệu & Luồng Thanh Toán'}
            </h1>
            <p className="text-xs text-muted-gray mt-1">
              Xem các tiêu chí đánh giá và so sánh phương án của bạn với phương án tham khảo.
            </p>
          </div>

          <div className="bg-night-navy text-white px-5 py-3 border-2 border-black flex items-center gap-3 self-start sm:self-auto">
            <Award className="w-6 h-6 text-accent" />
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-gray-300">
                ĐIỂM HIỆU SUẤT NHIỆM VỤ
              </div>
              <div data-testid={isLogistics ? 'logistics-performance' : undefined} className="tabular-nums text-2xl font-black leading-none mt-0.5">
                {isLogistics && evaluation.performance.score === null ? 'Không hợp lệ' : (
                  <>{isLogistics ? evaluation.performance.score : evaluation.scores.composite} <span className="text-xs text-accent">/ 100</span></>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Real-World Consequence Dispatch Card */}
        <div
          data-testid="consequence-dispatch-card"
          className={`border-2 p-4 sm:p-5 space-y-2 ${consequenceStyle}`}
        >
          <div className="flex items-center gap-2 text-xs tabular-nums font-black uppercase tracking-wider">
            <Radio
              className={`w-4 h-4 flex-shrink-0 ${
                consequence.severity === 'CRITICAL'
                  ? 'text-live-red'
                  : consequence.severity === 'WARNING'
                    ? 'text-accent'
                    : 'text-black'
              }`}
            />
            <span
              className={
                consequence.severity === 'CRITICAL' ? 'text-live-red' : 'text-black'
              }
            >
              {consequence.timestampLabel}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-black text-black leading-snug">
            {consequence.headline}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-900 leading-relaxed">
            {consequence.body}
          </p>
        </div>
      </div>

      {/* BEAT 2 (.stagger-2): AI Trap Audit + Mission-Specific Audit Details */}
      <div className="space-y-5 stagger-2">
        {invalid && (
          <p role="alert" className="border-l-4 border-live-red bg-red-50 p-3 text-sm">
            Phương án chưa hợp lệ. Lần nộp này chưa được công nhận hoàn thành và không cập nhật hồ sơ hướng nghiệp.
            Hãy kiểm tra số tấn từng lô, tải trọng xe và sức chứa kho rồi thử lại.
          </p>
        )}
        {renderAiVerdictBanner(evaluation)}

        {isLogistics ? (
          <>
            <LogisticsAuditDetails ev={evaluation} />
            <LogisticsLesson ev={evaluation} />
          </>
        ) : (
          <QaAuditDetails ev={evaluation} />
        )}
      </div>

      {/* BEAT 3 (.stagger-3): Criteria Checklist + 8-Hour/Day Labor Reflection */}
      <div className="space-y-5 stagger-3">
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-black">
            Chi Tiết Đánh Giá Theo Từng Tiêu Chí Nghề Nghiệp (Ẩn Trong Lúc Chơi):
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(isLogistics ? evaluation.performance.criteria : evaluation.criteria).map(crit => (
              <div
                key={crit.id}
                className={`p-4 border-2 bg-white space-y-1.5 ${
                  crit.status === 'PASS'
                    ? 'border-black'
                    : crit.status === 'PARTIAL'
                      ? 'border-accent'
                      : 'border-live-red'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase text-black">{crit.label}</span>
                  {crit.status === 'PASS' ? (
                    <CheckCircle2 className="w-4 h-4 text-black flex-shrink-0" />
                  ) : crit.status === 'PARTIAL' ? (
                    <AlertTriangle className="w-4 h-4 text-accent flex-shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-live-red flex-shrink-0" />
                  )}
                </div>
                <div className="text-xs font-bold text-neutral-900">{crit.summary}</div>
                <p className="text-xs text-muted-gray leading-relaxed">{crit.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 8-Hour/Day Labor Endurance Reflection (Replaces behavioral "đọc vị") */}
        <div
          hidden={invalid}
          data-testid="labor-reflection-card"
          className="bg-white border-2 border-black shadow-[4px_4px_0px_0px_#000] p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-accent flex-shrink-0" />
            <h2 className="text-xs sm:text-sm font-black uppercase tracking-wide text-black">
              Câu Hỏi Thực Tế Nghề Nghiệp: 8 Tiếng Mỗi Ngày
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-neutral-900 leading-relaxed">
            {isLogistics
              ? 'Vừa rồi bạn đã tự tay cân tải trọng xe lạnh, đối chiếu nhiệt độ và chấp nhận bài toán đánh đổi tiền thật trong 10 phút. Nếu công việc đi làm chính thức đòi hỏi bạn giải quyết các ca khan hiếm & áp lực giờ giao kiểu này 8 tiếng mỗi ngày, bạn cảm thấy thế nào?'
              : 'Vừa rồi bạn đã rà từng ô dữ liệu nhỏ và soi lỗ hổng quy trình thanh toán sát giờ mở bán. Nếu công việc đi làm chính thức đòi hỏi sự tỉ mỉ bắt lỗi và chịu trách nhiệm chặn/mở hệ thống như vậy 8 tiếng mỗi ngày, bạn cảm thấy thế nào?'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {ENDURANCE_OPTIONS.map(opt => {
              const isSelected = selectedEndurance === opt.feeling;
              return (
                <button
                  key={opt.feeling}
                  type="button"
                  onClick={() => handleSelectEndurance(opt.feeling)}
                  className={`p-3 border-2 text-left transition-colors ${
                    isSelected
                      ? 'border-black bg-black text-white shadow-[3px_3px_0px_0px_#fa9000]'
                      : 'border-black bg-white hover:bg-soft-gray text-black'
                  }`}
                >
                  <div className="text-xs font-black uppercase">
                    {opt.label}
                  </div>
                  <div
                    className={`text-xs mt-0.5 ${
                      isSelected ? 'text-gray-300' : 'text-muted-gray'
                    }`}
                  >
                    {opt.sublabel}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedOption && (
            <div
              data-testid="labor-reflection-feedback"
              className={`p-3 border-2 text-xs font-bold leading-relaxed ${
                selectedOption.feeling === 'EXHAUSTED'
                  ? 'border-accent bg-accent/15 text-black'
                  : 'border-black bg-soft-gray text-black'
              }`}
            >
              {selectedOption.feedback}
            </div>
          )}
        </div>

        {/* Bottom Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t-2 border-black">
          <button
            onClick={onRetryMission}
            className="btn-pill-outline text-xs py-3 px-6 flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>THỬ LẠI NHIỆM VỤ NÀY</span>
          </button>

          {!invalid && <button
            onClick={onProceedToMatching}
            className="btn-pill-dark text-sm py-3.5 px-8 bg-black text-white hover:bg-neutral-800 group"
          >
            <span>XEM HỒ SƠ BIG FIVE / RIASEC &amp; GHÉP NỐI TRƯỜNG ẨN DANH</span>
            <ArrowRight className="w-4 h-4 ml-2 text-accent group-hover:translate-x-1 transition-transform" />
          </button>}
        </div>
      </div>
    </div>
  );
};

export default MissionDebrief;

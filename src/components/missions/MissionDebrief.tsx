import { QA_DATA_CLEANING_SCENARIO } from '../../registry/qa_data_cleaning/scenario';
import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Bot,
  RotateCcw,
  Award,
  Radio,

} from 'lucide-react';
import {
  LogisticsEvaluationResult,
  MissionEvaluationResult,
  QaEvaluationResult,
} from '../../types/mission';
import { Answers } from '../../types/state';
import { Activity } from '../../types/program';
import { hintUsage, activities, questions, interestLabels } from '../../engine/ScoringEngine';
import { ActivityInterest } from '../../types/telemetry';
import { logisticsLesson } from '../../engine/MissionEvaluators';
import { telemetryBus } from '../../engine/TelemetryBus';

interface MissionDebriefProps {
  evaluation: MissionEvaluationResult;
  progress?: { completed: number; total: number };
  onReflect?: (answers: Answers) => void;
  onProceedToMatching: () => void;
  onRetryMission: () => void;
}

import { validExplanation } from './ExplanationTip';

const formatVnd = (amount: number): string =>
  `${new Intl.NumberFormat('vi-VN').format(amount)}đ`;

const formatPercent = (value: number | null) =>
  value?.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) ?? '—';

function renderHintUsage(ev: MissionEvaluationResult) {
  return <div className="flex gap-3 border-l-4 border-accent bg-soft-gray p-4 text-sm">
    <Bot className="shrink-0" />
    {hintUsage(ev.hintCount)}
  </div>;
}

function LogisticsLesson({ ev }: { ev: LogisticsEvaluationResult }) {
  const { capacity, waiting, butterYardDamage, frozen, fruitTons, butterTons } = logisticsLesson();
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
              <li>Bơ sữa trong kho ở −18°C còn tốt. Chờ từ 14:30 đến 03:30 là 13 giờ. Hạn giao 18:00 hôm nay, đến 06:00 sáng mai nên trễ 12 giờ. Phạt {waiting} × 12 × 3 triệu đồng = {formatVnd(ev.optimalDamageVnd)}.</li>
              <li>Trái cây chờ 13 giờ ngoài bãi, vượt giới hạn 12 giờ, mất {formatVnd(ev.baselineWrongDamageVnd)}.</li>
              <li>Bơ sữa ngoài bãi hỏng, mất {formatVnd(butterYardDamage)}.</li>
            </ul>
          </li>
          <li>Phạt trễ thấp hơn giá trị hàng hỏng. Chở {butterTons} tấn bơ sữa và {fruitTons} tấn trái cây.
            Lưu kho {waiting} tấn bơ sữa cùng {frozen.totalTons} tấn thủy sản, không để hàng ngoài bãi.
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
          Tổng chi phí gồm vận hành và thiệt hại. Phạt giao trễ: {formatVnd(ev.slaPenaltyVnd)} • Hỏng hàng: {formatVnd(ev.spoilageDamageVnd)}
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
          {ev.performance.score === null ? (
            <p>Đã phân bổ {ev.totalAllocatedTons}/{ev.performance.totalTons} tấn, còn thiếu{' '}
              {Math.max(0, ev.performance.totalTons - ev.totalAllocatedTons)} tấn.
              Chưa đủ dữ liệu hợp lệ để đối chiếu dự toán. Các khoản trên chỉ tạm tính trên phần đã phân bổ.</p>
          ) : ev.estimateDifferenceVnd !== null ? (
            <span className="font-bold text-black">
              Dự toán thiệt hại (làm tròn đến đồng, chưa gồm vận hành):{' '}
              <span className="tabular-nums">{formatVnd(ev.totalFinancialDamageVnd + ev.estimateDifferenceVnd)}</span>
              {ev.estimateDifferenceVnd === 0
                ? ev.roundedEstimate ? ' (Bằng thiệt hại sau khi làm tròn đến đồng)' : ' (Khớp chuẩn!)'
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
          Mức tối ưu chuẩn (Giữ 2t Bơ sữa #A trong kho ở −18°C)
        </div>
        <div className="text-xl tabular-nums font-black text-black mt-1">{formatVnd(ev.optimalDamageVnd)}</div>
        <div className="text-xs mt-2">Chi phí vận hành riêng · {formatVnd(ev.optimalOperatingCostVnd)}</div>
        <div className="font-bold text-sm mt-2">Tổng chi phí {formatVnd(ev.performance.optimalCostVnd)}</div>
        <div className="text-xs text-neutral-900 mt-1">
          Giao trễ 2 tấn bơ sữa từ kho. Hàng không hỏng.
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
                  <span className="text-black">{row.maxCapacityTons === null ? 'Không giới hạn' : row.assignedTons ? 'Đúng tải' : 'Chưa dùng'}</span>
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
        <p className="min-w-0 max-w-full [overflow-wrap:anywhere] whitespace-pre-wrap text-neutral-800 italic leading-relaxed">&ldquo;{ev.contingencyPlanText}&rdquo;</p>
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
          Bỏ sót {ev.totalExpectedDataBugs - ev.dataBugsCaughtExact - ev.dataBugsWrongCategory} · Lệch loại thẻ: {ev.dataBugsWrongCategory} • Thẻ báo nhầm: {ev.dataFalsePositives}
        </div>
      </div>

      <div className="p-4 border-2 border-black bg-white">
        <div className="text-xs font-bold uppercase text-muted-gray">
          Sơ đồ Luồng Thanh toán (7 bước)
        </div>
        <div className="text-xl tabular-nums font-black text-black mt-1">
          Đúng vị trí {ev.flowBugsCaught} / {ev.totalExpectedFlowBugs} bước có lỗi
        </div>
        <div className="text-xs text-muted-gray mt-1">
          Bỏ sót {ev.totalExpectedFlowBugs - ev.flowBugsCaught} · Một phần {ev.flowAudits.filter(row => row.status === 'CAUGHT_PARTIAL').length} · Đúng nguyên nhân {ev.flowAudits.filter(row => row.reasonCorrect).length}/{ev.totalExpectedFlowBugs} · Đánh dấu nhầm bước sạch: {ev.flowFalsePositives}
        </div>
        {ev.flowOpened === false && (
          <div className="text-xs font-bold text-live-red mt-1">
            Bạn chưa mở sơ đồ thanh toán trước khi hết giờ. Kết quả chỉ dựa trên phần bài đã thực hiện.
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
              ? 'CHƯA CHỐT RELEASE (HẾT GIỜ) — CHƯA CÓ ĐIỂM'
              : 'DUYỆT RELEASE — SAI'}
        </div>
        <div className="text-xs text-neutral-800 mt-1">
          Bắt buộc chặn vì còn lỗ hổng âm tiền &amp; trừ ví không hoàn!
        </div>
      </div>
    </div>

    <section className="card-hairline text-sm space-y-2">
      <h3 className="font-bold">Điểm thành phần</h3>
      <p>Dữ liệu {ev.performance.data}/100 (45%) · Quy trình {ev.performance.flow}/100 (35%)</p>
      <p>Quyết định {ev.performance.decision}/10 · Bằng chứng hỗ trợ {ev.performance.support}/10</p>
      <p>Đơn hàng được chấm theo mã đơn và loại lỗi. Mỗi cặp trùng chỉ tính một lần dù chọn một hay cả hai đơn. Phát hiện đúng vị trí nhưng sai loại hoặc nguyên nhân được ghi nhận một phần. Báo nhầm làm giảm điểm của phần tương ứng.</p>
      <h4 className="font-bold">Lỗi thanh toán nghiêm trọng</h4>
      {ev.performance.critical.map(row => <p key={row.stepNumber}>
        Bước {row.stepNumber} · {row.reasonCorrect ? 'Đúng nguyên nhân' : row.userFlagged ? 'Phát hiện một phần' : 'Bỏ sót'} — {row.explanation}
      </p>)}
    </section>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="border-2 border-black bg-white overflow-x-auto">
        <div className="bg-night-navy text-white px-4 py-2 text-xs font-black uppercase">
          Đối soát 8 lỗi đơn hàng &amp; Báo nhầm
        </div>
        <div className="divide-y divide-hairline max-h-60 overflow-y-auto text-xs">
          {ev.orderAudits
            .filter(r => r.status !== 'CLEAN_OK' && (r.status !== 'PAIR_COVERED' || r.userFlagged))
            .map(row => (
              <div key={row.orderCode} className="p-3 flex items-start justify-between gap-3">
                <div>
                  <div className="tabular-nums font-black text-black">{row.orderCode}</div>
                  {row.userFlagged && <p>Thẻ bạn chọn · {QA_DATA_CLEANING_SCENARIO.rules.find(rule => rule.id === row.userFlagged)?.code}</p>}
                  <div className="text-xs text-muted-gray mt-0.5">{row.explanation}</div>
                </div>
                <span
                  className={`px-2 py-0.5 text-xs font-black uppercase flex-shrink-0 ${
                    row.status === 'TRUE_POSITIVE' || row.status === 'PAIR_COVERED'
                      ? 'bg-black text-accent'
                      : row.status === 'WRONG_CATEGORY'
                        ? 'bg-accent text-black'
                        : 'bg-live-red text-white'
                  }`}
                >
                  {row.status === 'PAIR_COVERED' ? 'CÙNG CẶP' : row.status === 'TRUE_POSITIVE'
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
        <p className="min-w-0 max-w-full [overflow-wrap:anywhere] whitespace-pre-wrap text-neutral-800 italic leading-relaxed">&ldquo;{ev.bugReportNote}&rdquo;</p>
      </div>
    )}
  </div>
);

export const MissionDebrief: React.FC<MissionDebriefProps> = ({
  evaluation,
  onProceedToMatching, onReflect, progress,
  onRetryMission,
}) => {
  const isLogistics = evaluation.missionId === 'IND_LOG_COLDCHAIN';
  const invalid = evaluation.performance.score === null;
  const [answers, setAnswers] = useState<Answers>({});

  // Fire subtle confetti celebration once on optimal outcome (safe under JSDOM)
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      evaluation.consequence.severity === 'SUCCESS'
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
  }, [evaluation.consequence.severity]);

  const respond = (activity: Activity, feeling: ActivityInterest | null) => {
    const next = {...answers};
    if (feeling) next[activity] = feeling;
    else delete next[activity];
    setAnswers(next);
    onReflect?.(next);
    telemetryBus.publish('interest_reflected', {mission_id: evaluation.missionId, activity, feeling});
  };

  const { consequence } = evaluation;
  const explanation = (isLogistics ? evaluation.contingencyPlanText : evaluation.bugReportNote)?.trim();
  const mode = !evaluation.timedOut ? 'Nộp thủ công'
    : !explanation ? 'Tự động nộp · Chưa có giải trình khi hết giờ'
    : !validExplanation(explanation) ? 'Tự động nộp · Giải trình chưa hoàn thành khi hết giờ'
    : 'Tự động nộp khi hết giờ · Đã có giải trình';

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
              {mode}
            </p>
          </div>

          <div className="bg-night-navy text-white px-5 py-3 border-2 border-black flex items-center gap-3 self-start sm:self-auto">
            <Award className="w-6 h-6 text-accent" />
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-gray-300">
                ĐIỂM HIỆU SUẤT NHIỆM VỤ
              </div>
              <div data-testid={isLogistics ? 'logistics-performance' : undefined} className="tabular-nums text-2xl font-black leading-none mt-0.5">
                {invalid ? 'Không hợp lệ' : (
                  <>{evaluation.performance.score} <span className="text-xs text-accent">/ 100</span></>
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

      {/* BEAT 2 (.stagger-2): Advice Review + Mission-Specific Audit Details */}
      <div className="space-y-5 stagger-2">
        {progress && <p className="font-bold text-sm" role="status">
          Đã trải nghiệm {progress.completed}/{progress.total} nhiệm vụ. {invalid ? 'Hồ sơ được giữ nguyên.' : 'Hồ sơ đã cập nhật lần nộp hợp lệ mới nhất.'}
        </p>}
        {invalid && (
          <p role="alert" className="border-l-4 border-live-red bg-red-50 p-3 text-sm">
            Phương án chưa hợp lệ. Lần nộp này chưa được công nhận hoàn thành và không cập nhật hồ sơ hướng nghiệp.
            {isLogistics ? 'Hãy kiểm tra số tấn từng lô, tải trọng xe và sức chứa kho rồi thử lại.' : 'Hãy thử lại và chốt quyết định phát hành.'}
          </p>
        )}
        {renderHintUsage(evaluation)}

        {isLogistics ? (
          <>
            <LogisticsAuditDetails ev={evaluation} />
            <LogisticsLesson ev={evaluation} />
          </>
        ) : (
          <QaAuditDetails ev={evaluation} />
        )}
      </div>

      {/* BEAT 3 (.stagger-3): Criteria Checklist + Interest Reflection */}
      <div className="space-y-5 stagger-3">
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-black">
            Chi Tiết Đánh Giá Theo Từng Tiêu Chí Nghề Nghiệp (Ẩn Trong Lúc Chơi):
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {evaluation.performance.criteria.map(crit => (
              <div
                key={crit.id}
                className={`p-4 border-2 bg-white space-y-1.5 ${
                  crit.status === 'PASS'
                    ? 'border-black'
                    : crit.status === 'UNOBSERVED' ? 'border-hairline' : crit.status === 'PARTIAL'
                      ? 'border-accent'
                      : 'border-live-red'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase text-black">{crit.label}</span>
                  {crit.status === 'PASS' ? (
                    <CheckCircle2 className="w-4 h-4 text-black flex-shrink-0" />
                  ) : crit.status === 'UNOBSERVED' ? null : crit.status === 'PARTIAL' ? (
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

        {!invalid && <section data-testid="labor-reflection-card" className="border-2 border-black p-4 space-y-4">
          <h2 className="font-black">Bạn cảm thấy thế nào về từng việc vừa làm?</h2>
          <p className="text-sm">Bạn có thể bỏ qua từng câu hoặc xem hồ sơ ngay. Phản hồi không làm đổi điểm.</p>
          {questions[evaluation.missionId].map(key => (
            <fieldset key={key} className="min-w-0">
              <legend className="font-bold text-sm mb-2">{activities[key].label}</legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                {(['EXCITED','UNSURE','NOT_NOW',null] as const).map(value => {
                  const active = (answers[key] ?? null) === value;
                  return <button key={value ?? 'skip'} type="button" aria-pressed={active}
                    onClick={() => respond(key, value)}
                    className={`text-sm min-h-11 p-2 border border-black focus-visible:outline-4 focus-visible:outline-accent ${active ? 'bg-black text-white' : 'bg-white'}`}>
                    {value ? interestLabels[value] : 'Bỏ qua'}
                  </button>;
                })}
              </div>
            </fieldset>
          ))}
          <p role="status" className="text-sm" data-testid="labor-reflection-feedback">
            Đã ghi nhận {Object.keys(answers).length}/{questions[evaluation.missionId].length} phản hồi trong phiên này.
          </p>
        </section>}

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
            <span>XEM HỒ SƠ TRẢI NGHIỆM &amp; GHÉP NỐI TRƯỜNG ẨN DANH</span>
            <ArrowRight className="w-4 h-4 ml-2 text-accent group-hover:translate-x-1 transition-transform" />
          </button>}
        </div>
      </div>
    </div>
  );
};

export default MissionDebrief;

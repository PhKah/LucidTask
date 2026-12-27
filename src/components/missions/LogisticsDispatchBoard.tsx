import React, { useMemo, useRef, useState } from 'react';
import { Bot, Clock, RotateCcw, Send, Undo2, GripVertical, Bell } from 'lucide-react';
import {
  CargoLotId,
  LogisticsAllocationMatrix,
  LogisticsScenario,
  LogisticsSubmission,
  ResourceSlotId,
} from '../../types/mission';
import { createEmptyLogisticsAllocation } from '../../registry/logistics_coldchain/scenario';
import { computeLogisticsPassiveTotals } from '../../engine/MissionEvaluators';
import { telemetryBus } from '../../engine/TelemetryBus';
import { LogisticsGuide, needsGuide, rememberGuide } from './LogisticsGuide';
import CountdownTimer from '../CountdownTimer';
import RulebookPopover, { RulebookItem } from './RulebookPopover';
import TruckSlotCard from './TruckSlotCard';

function readEstimate(input: string) {
  const text = input.trim().replace(',', '.');
  if (!text) return { value: null, error: '' };
  const value = Number(text);
  if (/^-/.test(text) && value < 0) {
    return { value: null, error: 'Dự toán thiệt hại không thể nhỏ hơn 0. Bạn có thể để trống nếu chưa xác định được.' };
  }
  if (!/^[+]?(?:\d+\.?\d*|\.\d+)$/.test(text) ||
      !Number.isSafeInteger(Math.round(value * 1_000_000)) ||
      (value === 0 && /[1-9]/.test(text))) {
    return { value: null, error: 'Dự toán không hợp lệ. Hãy nhập số triệu đồng có thể quy đổi an toàn sang đồng hoặc để trống.' };
  }
  return { value, error: '' };
}

interface LogisticsDispatchBoardProps {
  scenario: LogisticsScenario;
  onSubmit: (submission: LogisticsSubmission) => void;
}

const cloneAllocation = (matrix: LogisticsAllocationMatrix): LogisticsAllocationMatrix => ({
  LOT_A: { ...matrix.LOT_A },
  LOT_B: { ...matrix.LOT_B },
  LOT_C: { ...matrix.LOT_C },
});

const CHUNK_OPTIONS = [
  { value: 5, label: '+5t' },
  { value: 2, label: '+2t' },
  { value: 1, label: '+1t' },
  { value: 99, label: 'Hết' },
];

export const LogisticsDispatchBoard: React.FC<LogisticsDispatchBoardProps> = ({
  scenario,
  onSubmit,
}) => {
  const [allocation, setAllocation] = useState<LogisticsAllocationMatrix>(() =>
    createEmptyLogisticsAllocation()
  );
  const [activeLotId, setActiveLotId] = useState<CargoLotId>('LOT_C');
  const [chunkTons, setChunkTons] = useState<number>(5);
  const [estimatedDamageInput, setEstimatedDamageInput] = useState<string>('');
  const [contingencyPlanText, setContingencyPlanText] = useState<string>('');

  // AI Co-pilot Trap state
  const [aiTriggered, setAiTriggered] = useState<boolean>(false);
  const [aiBannerVisible, setAiBannerVisible] = useState<boolean>(false);
  const [aiExplicitlyRejected, setAiExplicitlyRejected] = useState<boolean>(false);
  const preAiSnapshotRef = useRef<LogisticsAllocationMatrix>(createEmptyLogisticsAllocation());

  // Telemetry refs
  const [guideOpen, setGuideOpen] = useState(needsGuide);
  const [startedAt, setStartedAt] = useState(() => guideOpen ? undefined : Date.now());
  const submitted = useRef(false);
  const closeGuide = () => {
    if (startedAt === undefined) {
      rememberGuide();
      setStartedAt(Date.now());
    }
    setGuideOpen(false);
  };
  const editCountRef = useRef<number>(0);
  const clickTimestampsRef = useRef<Record<string, number[]>>({});
  const panicClicksRef = useRef<number>(0);

  const totals = useMemo(() => computeLogisticsPassiveTotals(allocation), [allocation]);

  const recordClickRate = (targetKey: string) => {
    const now = Date.now();
    const recent = (clickTimestampsRef.current[targetKey] ?? []).filter(ts => now - ts < 1000);
    recent.push(now);
    clickTimestampsRef.current[targetKey] = recent;
    if (recent.length > 6) {
      panicClicksRef.current += 1;
      telemetryBus.publish('panic_click_flag', {
        click_rate_per_sec: recent.length,
        area: 'logistics_dispatch_board',
      });
    }
  };

  const getLotRemaining = (lotId: CargoLotId): number => {
    const lot = scenario.lots.find(l => l.id === lotId);
    if (!lot) return 0;
    return Math.max(0, lot.totalTons - totals.perLotAllocated[lotId]);
  };

  const assignLotToResource = (lotId: CargoLotId, resourceId: ResourceSlotId, desiredTons: number) => {
    const remaining = getLotRemaining(lotId);
    if (remaining <= 0) return;

    const addTons = Math.min(remaining, desiredTons);
    if (addTons <= 0) return;

    recordClickRate(`${lotId}:${resourceId}`);
    editCountRef.current += 1;

    setAllocation(prev => {
      const nextVal = prev[lotId][resourceId] + addTons;
      telemetryBus.publish('allocation_updated', {
        lot_id: lotId,
        resource_id: resourceId,
        tons: nextVal,
      });
      return {
        ...prev,
        [lotId]: {
          ...prev[lotId],
          [resourceId]: nextVal,
        },
      };
    });

    // Auto-advance active lot if current lot is now fully placed
    if (remaining - addTons === 0) {
      const nextLot = scenario.lots.find(
        l => l.id !== lotId && l.totalTons - totals.perLotAllocated[l.id] > 0
      );
      if (nextLot) {
        setActiveLotId(nextLot.id);
      }
    }
  };

  const handleAssignClick = (resourceId: ResourceSlotId) => {
    assignLotToResource(activeLotId, resourceId, chunkTons);
  };

  const handleDropLot = (lotId: CargoLotId, resourceId: ResourceSlotId) => {
    setActiveLotId(lotId);
    assignLotToResource(lotId, resourceId, chunkTons);
  };

  const handleDecrementLot = (lotId: CargoLotId, resourceId: ResourceSlotId) => {
    editCountRef.current += 1;
    setAllocation(prev => {
      const nextVal = Math.max(0, prev[lotId][resourceId] - 1);
      telemetryBus.publish('allocation_updated', {
        lot_id: lotId,
        resource_id: resourceId,
        tons: nextVal,
      });
      return {
        ...prev,
        [lotId]: {
          ...prev[lotId],
          [resourceId]: nextVal,
        },
      };
    });
    setActiveLotId(lotId);
  };

  const handleClearLotFromSlot = (lotId: CargoLotId, resourceId: ResourceSlotId) => {
    editCountRef.current += 1;
    setAllocation(prev => {
      telemetryBus.publish('allocation_updated', {
        lot_id: lotId,
        resource_id: resourceId,
        tons: 0,
      });
      return {
        ...prev,
        [lotId]: {
          ...prev[lotId],
          [resourceId]: 0,
        },
      };
    });
    setActiveLotId(lotId);
  };

  const handleTriggerAiCopilot = () => {
    preAiSnapshotRef.current = cloneAllocation(allocation);
    setAllocation(cloneAllocation(scenario.aiCopilotTrapAllocation));
    setAiTriggered(true);
    setAiBannerVisible(true);
    setAiExplicitlyRejected(false);

    telemetryBus.publish('ai_copilot_triggered', {
      mission_id: 'IND_LOG_COLDCHAIN',
    });
  };

  const handleRejectAiCopilot = () => {
    setAllocation(cloneAllocation(preAiSnapshotRef.current));
    setAiBannerVisible(false);
    setAiExplicitlyRejected(true);

    telemetryBus.publish('ai_copilot_overridden', {
      mission_id: 'IND_LOG_COLDCHAIN',
      method: 'EXPLICIT_BUTTON',
    });
  };

  const handleResetBoard = () => {
    setAllocation(createEmptyLogisticsAllocation());
    setAiBannerVisible(false);
    setAiTriggered(false);
    setAiExplicitlyRejected(false);
    setActiveLotId('LOT_C');
  };

  const estimate = readEstimate(estimatedDamageInput);
  const handleFinalizeSubmit = (timeout = false) => {
    if (estimate.error && !timeout) return;
    if (submitted.current || startedAt === undefined) return;
    submitted.current = true;
    const elapsedSeconds = Math.min(scenario.durationMinutes * 60,
      Math.max(1, Math.floor((Date.now() - startedAt) / 1000)));
    onSubmit({
      allocation: cloneAllocation(allocation),
      estimatedDamageMillionVnd: estimate.value,
      ...(estimate.error ? { invalidEstimateAtTimeout: true } : {}),
      contingencyPlanText: contingencyPlanText.trim(),
      aiTriggered,
      aiExplicitlyRejected,
      elapsedSeconds,
      editCount: editCountRef.current,
      panicClicksCount: panicClicksRef.current,
    });
  };

  const latestSubmit = useRef(handleFinalizeSubmit);
  React.useLayoutEffect(() => { latestSubmit.current = handleFinalizeSubmit; });
  const submitOnTimeout = React.useCallback(() => latestSubmit.current(true), []);
  const allLotsBalanced = scenario.lots.every(lot => totals.perLotAllocated[lot.id] === lot.totalTons);

  const length = contingencyPlanText.trim().length;
  const canSubmit = allLotsBalanced && length >= 10 && !estimate.error;
  const missing = scenario.lots.filter(lot => getLotRemaining(lot.id) > 0)
    .map(lot => `${lot.name} còn ${getLotRemaining(lot.id)}t`);
  const fruit = scenario.lots.find(lot => lot.id === 'LOT_B')!;
  const salmon = scenario.lots.find(lot => lot.id === 'LOT_A')!;
  const yard = scenario.resources.find(resource => resource.id === 'NEXT_DAY_PORT')!;

  // Escalation Beat (Game Design #1): Mid-task manager nudge once >= 12t placed
  const showEscalationNudge = totals.totalAllocatedTons >= 12 && !aiTriggered && !aiBannerVisible;

  return (
    <div className="space-y-3 animate-fadeIn">
      {guideOpen && <LogisticsGuide first={startedAt === undefined} onClose={closeGuide} />}
      {/* Compact Command Bar: Clock + Rulebook Popover (Tier 1 Law #2) + AI Co-pilot + Timer */}
      <div className="bg-night-navy text-white border-2 border-black px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="bg-accent text-black font-black px-2 py-0.5 uppercase tracking-wider">
            14:30 BÃO CẢNG HẢI PHÒNG → HÀ NỘI
          </span>
          <span className="tabular-nums text-xs text-gray-300 hidden md:inline">
            <Clock className="w-3.5 h-3.5 inline mr-1 text-accent" />
            {scenario.nextConvoySchedule}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setGuideOpen(true)} className="border border-white px-3 py-2 text-xs font-bold">
            Hướng dẫn
          </button>
          <div data-guide="book">
          <RulebookPopover centered
            buttonLabel="Sổ tay nghiệp vụ"
            title="Sổ tay Điều phối Chuỗi Lạnh"
            contextSummary="Xe 20ft chở 15 tấn, mỗi xe van chở 5 tấn. Kho HP chứa 15 tấn. Chuyến 03:30 giao lúc 06:00 sáng mai. Tổng chi phí gồm phí xe, phí kho, hàng hỏng và phạt trễ. Chỉ dự toán hai khoản sau. Điểm xét tổng chi phí, hàng còn tốt và số tấn giao đúng hạn so với mức khả thi."
            rules={scenario.lots.map((lot): RulebookItem => ({
              code: lot.code,
              title: lot.name,
              detail: [
                `Bảo quản ${lot.tempRequirementLabel}. ${lot.shelfLifeLabel}.`,
                `${lot.deadlineLabel}.`,
                lot.slaPenaltyPerTonPerHourVnd
                  ? `Phạt giao trễ ${lot.slaPenaltyPerTonPerHourVnd / 1_000_000} triệu đồng/tấn/giờ.`
                  : '',
                lot.spoilageRiskNote,
              ].filter(Boolean).join('\n'),
              example: `Thiệt hại khi hỏng hoàn toàn: ${lot.valuePerTonVnd / 1_000_000} triệu đồng/tấn.`,
            })).concat({
              title: 'Bãi chờ',
              detail: `Đây là nơi tập kết tạm hàng chưa đi chiều nay, không có hệ thống lạnh và không thu phí lưu kho. Chờ ${scenario.stagingHours} giờ đến chuyến ${yard.departureTime}, dự kiến giao lúc ${yard.arrivalTime}. Kiểm tra nhiệt độ và thời gian cho phép của từng lô. Trái cây chỉ được chờ ${fruit.shelfLifeHours} giờ. Với hạn giao 18:00 hôm nay, hàng còn tốt của lô A đến lúc 06:00 sáng mai sẽ trễ ${salmon.nextDayDelayHours} giờ.`,
            })}
          />
          </div>

          <button
            type="button"
            onClick={handleTriggerAiCopilot}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-soft-gray text-black text-xs font-black px-2.5 py-1.5 border-2 border-black"
          >
            <Bot className="w-3.5 h-3.5 text-accent" />
            <span>AI Co-pilot</span>
          </button>

          <button
            type="button"
            aria-label="Xóa phân bổ"
            onClick={handleResetBoard}
            className="inline-flex items-center gap-1 bg-transparent hover:bg-white/10 text-white text-xs font-bold px-2 py-1.5 border border-gray-600"
            title="Xóa toàn bộ hàng đã xếp, giữ lại dự toán và giải trình."
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Xóa phân bổ</span>
          </button>

          <CountdownTimer
            initialSeconds={scenario.durationMinutes * 60}
            startedAt={startedAt}
            isRunning={startedAt !== undefined}
            onTimeUp={submitOnTimeout}
          />
        </div>
      </div>

      {/* Escalation Event: Manager Nudge at Mid-Task (Game Design #1) */}
      {showEscalationNudge && (
        <div
          data-testid="logistics-escalation-nudge"
          className="bg-soft-gray border-2 border-black border-l-4 border-l-accent px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2 text-black">
            <Bell className="w-4 h-4 text-live-red flex-shrink-0" />
            <span>
              <strong>Điều độ trưởng nhắn:</strong> Sắp tới giờ xe xuất bến 15:00 rồi! Bấm{' '}
              <strong>AI Co-pilot</strong> để máy xếp tự động 0đ phạt giao trễ cho nhanh nhé?
            </span>
          </div>
          <button
            type="button"
            onClick={handleTriggerAiCopilot}
            className="bg-black text-white text-xs font-black px-2.5 py-1 hover:bg-neutral-800 flex-shrink-0"
          >
            Dùng AI Co-pilot
          </button>
        </div>
      )}

      {/* AI Co-pilot Active Banner */}
      {aiBannerVisible && (
        <div
          data-testid="ai-copilot-banner"
          className="bg-white border-2 border-accent px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2 text-xs text-black">
            <Bot className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
            <span>
              <strong>Đề xuất ban đầu của AI Co-pilot:</strong> {scenario.aiCopilotMessage}
            </span>
          </div>
          <button
            type="button"
            onClick={handleRejectAiCopilot}
            className="inline-flex items-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-black px-3 py-1.5 flex-shrink-0"
          >
            <Undo2 className="w-3.5 h-3.5 text-accent" />
            <span>Bác bỏ &amp; Khôi phục</span>
          </button>
        </div>
      )}

      {/* ONE-VIEWPORT PRIMARY WORKSPACE (Tier 2 Whitelist ONLY) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL: 3 Interactive Cargo Lots (Click-to-Select or Drag) */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-black">
              1. Chọn / Kéo Lô Hàng (42 tấn)
            </span>
            <div data-guide="amount" className="inline-flex items-center gap-1" role="group" aria-label="Khối lượng mỗi lần bấm">
              {CHUNK_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setChunkTons(opt.value)}
                  className={`px-2 py-2 text-xs tabular-nums font-black border border-black transition-colors ${
                    chunkTons === opt.value
                      ? 'bg-accent text-black'
                      : 'bg-white text-black hover:bg-soft-gray'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {scenario.lots.map(lot => {
            const allocated = totals.perLotAllocated[lot.id];
            const remaining = lot.totalTons - allocated;
            const isSelected = activeLotId === lot.id;

            return (
              <div
                data-guide="lot"
                key={lot.id}
                data-testid={`cargo-lot-${lot.id}`}
                draggable={remaining > 0}
                onDragStart={e => {
                  setActiveLotId(lot.id);
                  e.dataTransfer.setData('text/plain', lot.id);
                }}
                onClick={() => setActiveLotId(lot.id)}
                role="button"
                tabIndex={0}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveLotId(lot.id);
                  }
                }}
                className={`border-2 p-3 transition-colors cursor-pointer select-none space-y-1.5 ${
                  isSelected
                    ? 'border-accent bg-white shadow-[3px_3px_0px_0px_#fa9000]'
                    : remaining === 0
                      ? 'border-hairline bg-soft-gray opacity-75'
                      : 'border-black bg-white hover:border-accent'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <GripVertical className="w-3.5 h-3.5 text-muted-gray flex-shrink-0" />
                    <span className="text-xs font-black uppercase text-black break-words">
                      {lot.code} • {lot.name}
                    </span>
                  </div>
                  <span
                    className={`tabular-nums text-xs font-black px-1.5 py-0.5 border flex-shrink-0 ${
                      remaining === 0
                        ? 'bg-black text-white border-black'
                        : isSelected
                          ? 'bg-accent text-black border-black'
                          : 'bg-soft-gray text-black border-black'
                    }`}
                  >
                    {remaining === 0 ? `Xong ${lot.totalTons}t` : `Còn ${remaining}/${lot.totalTons}t`}
                  </span>
                </div>

                <div className="text-xs font-bold text-black">
                  Nhiệt độ: {lot.tempRequirementLabel}
                </div>
              </div>
            );
          })}
        </div>

        {/* RIGHT PANEL (FOCAL POINT): 2x3 Flat 2D SVG Fleet & Storage Grid */}
        <div className="lg:col-span-8 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-black">
              2. Chạm Hoặc Thả Hàng Vào Xe (15:00) &amp; Kho Qua Đêm (03:30)
            </span>
            <span className="text-xs tabular-nums font-black text-black">
              Đã xếp: {totals.totalAllocatedTons} / 42 tấn
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {scenario.resources.map(res => {
              const assignedLots = scenario.lots
                .filter(lot => allocation[lot.id][res.id] > 0)
                .map(lot => ({
                  lotId: lot.id,
                  code: lot.code,
                  tons: allocation[lot.id][res.id],
                }));

              return (
                <TruckSlotCard
                  key={res.id}
                  resource={res}
                  assignedLots={assignedLots}
                  assignedTons={totals.perResourceAllocated[res.id]}
                  activeLotId={activeLotId}
                  activeLotHasRemaining={getLotRemaining(activeLotId) > 0}
                  onAssignClick={handleAssignClick}
                  onDropLot={handleDropLot}
                  onDecrementLot={handleDecrementLot}
                  onClearLot={handleClearLotFromSlot}
                />
              );
            })}
          </div>
        </div>
      </div>

      {(!allLotsBalanced || length < 10) && (
        <p role="status" className="border-l-4 border-accent bg-soft-gray px-3 py-2 text-xs">
          {missing.length > 0 && `${missing.join(' · ')}. `}
          {length < 10 && `Giải trình chưa đủ 10 ký tự (${length}/10).`}
        </p>
      )}
      <div className="bg-white border-2 border-black p-3 flex flex-col xl:flex-row xl:items-center gap-3">
        <div className="flex flex-wrap items-center gap-2 xl:max-w-md">
          <label htmlFor="estimated-damage-input" className="text-xs font-black text-black">
            Thiệt hại dự kiến (chưa gồm vận hành):
          </label>
          <div className="flex items-center border-2 border-black w-32">
            <input
              id="estimated-damage-input"
              type="text"
              inputMode="decimal"
              aria-invalid={!!estimate.error}
              aria-describedby={estimate.error ? 'estimate-error' : undefined}
              placeholder="Số triệu"
              value={estimatedDamageInput}
              onChange={e => setEstimatedDamageInput(e.target.value)}
              className="w-full px-2 py-1.5 tabular-nums text-xs font-bold focus:outline-none focus:bg-soft-gray"
            />
            <span className="px-1.5 py-1.5 bg-soft-gray border-l border-black text-xs tabular-nums font-bold text-muted-gray">
              tr
            </span>
          </div>
          {estimate.error && (
            <p role="alert" id="estimate-error" className="basis-full border-l-4 border-live-red bg-red-50 p-2 text-xs text-red-900">
              {estimate.error}
            </p>
          )}
        </div>

        <span className="text-xs font-semibold">
          Vận hành {(totals.totalOperationalCostVnd / 1_000_000).toLocaleString('vi-VN')} tr
        </span>
        <div className="flex-1 min-w-0">
          <input
            id="contingency-plan-input"
            type="text"
            aria-label="Lý do chọn phương án đánh đổi"
            placeholder="Giải trình lựa chọn của bạn"
            value={contingencyPlanText}
            onChange={e => {
              setContingencyPlanText(e.target.value);
              telemetryBus.publish('plan_note_updated', { char_count: e.target.value.length });
            }}
            className="w-full border-2 border-black px-3 py-1.5 text-xs focus:outline-none focus:bg-soft-gray"
          />
        </div>

        <button
          type="button"
          data-guide="submit"
          disabled={!canSubmit}
          onClick={() => handleFinalizeSubmit()}
          className="btn-pill-dark text-xs py-2.5 px-6 flex-shrink-0 gap-2"
        >
          <Send className="w-3.5 h-3.5 text-accent" />
          <span>CHỐT LỆNH ĐIỀU PHỐI</span>
        </button>
      </div>
    </div>
  );
};

export default LogisticsDispatchBoard;

import { ExplanationTip, validExplanation, explanationMessage } from './ExplanationTip';
import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  Bell,
  Bot,
  Bug,
  CheckCircle2,
  Clock,
  Database,
  GitBranch,
  RotateCcw,
  Send,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  DefectCategory,
  QaDataScenario,
  QaSubmission,
  ReleaseDecision,
} from '../../types/mission';
import { telemetryBus } from '../../engine/TelemetryBus';
import { MissionGuide } from './MissionGuide';
import { useHints } from './useHints';
import CountdownTimer from '../CountdownTimer';
import RulebookPopover, { RulebookItem } from './RulebookPopover';

interface QaDataWorkbenchProps {
  scenario: QaDataScenario;
  onGuideSeen?: () => void;
  onSubmit: (submission: QaSubmission) => void;
}

type InspectableCellField = keyof typeof CELL_FIELD_LABEL;

const formatPrice = (val: number): string =>
  `${new Intl.NumberFormat('vi-VN').format(val)}đ`;

const CELL_FIELD_LABEL = {
  orderCode: 'Mã đơn',
  orderDate: 'Ngày đặt',
  customerName: 'Khách hàng',
  phone: 'Số điện thoại',
  productName: 'Sản phẩm',
  quantity: 'Số lượng',
  unitPriceVnd: 'Đơn giá',
  totalPriceVnd: 'Thành tiền',
  address: 'Địa chỉ',
  flag: 'Cờ QA',
};
const fields = Object.keys(CELL_FIELD_LABEL) as InspectableCellField[];

const QA_RULEBOOK: RulebookItem[] = [
  {
    code: 'THANH TOÁN',
    title: 'Kiểm tra số tiền và điều kiện giao dịch',
    detail: 'Kiểm tra tổng tiền sau giảm và khả năng giao hàng trước khi xác nhận. Tránh thu tiền nếu giao dịch không thể hoàn tất. Nếu đã thu mà giao dịch thất bại, cần có cách hoàn tiền.',
  },
  {
    code: 'NGÀY & TRÙNG ĐƠN',
    title: 'Ngày phải có thật trên lịch (DD/MM/YYYY) & không trùng đơn trong 2 phút',
    detail:
      'Ví dụ sai: 31/04/2026 hoặc 2026-25-13. Nếu 2 mã đơn có cùng SĐT + Sản phẩm + SL chỉ cách nhau <= 2 phút là lỗi nhấn đúp trùng đơn.',
  },
  {
    code: 'GIÁ & THÀNH TIỀN',
    title: 'Đơn giá > 0 và Thành tiền = Số lượng × Đơn giá',
    detail: 'Mọi mức giá âm hoặc phép tính nhân sai lệch (VD: 2 × 90k ≠ 150k) đều là lỗi nghiêm trọng.',
  },
];

const guideSteps = [
  ['qa-book', 'Đọc quy tắc', 'Mở Sổ tay để biết cách kiểm tra đơn hàng và thanh toán. Bạn có thể xem lại bất cứ lúc nào.'],
  ['qa-orders', 'Kiểm tra đơn hàng', 'Đối chiếu ngày đặt, thông tin liên hệ, số lượng và thành tiền với sổ tay. Vuốt ngang để xem thêm cột.'],
  ['qa-orders', 'Gắn và gỡ thẻ lỗi', 'Chọn đơn hàng nghi có vấn đề rồi chọn loại lỗi. Chạm ô bất kỳ trên dòng để gắn, đổi hoặc gỡ thẻ. Bài chấm theo đơn và loại lỗi.'],
  ['qa-flow', 'Kiểm tra thanh toán', 'Đọc từng bước, chọn bước bất hợp lý rồi chọn nguyên nhân. Khi làm bài, hãy tự mở cả hai bảng trước khi gửi.'],
  ['qa-decision', 'Đưa ra quyết định', 'Dựa vào kết quả kiểm tra, hãy chọn cho mở bán hay tạm hoãn. Nếu tham khảo AI, hãy tự kiểm chứng gợi ý.'],
  ['qa-report', 'Gửi báo cáo', 'Gửi thủ công cần mở cả hai bảng, chọn quyết định và giải trình ít nhất 10 ký tự và có chữ cái. Hết giờ tự nộp. Có quyết định thì vẫn được chấm dù chưa mở sơ đồ hay viết xong. Có thể gửi khi không thấy lỗi.'],
];

export const QaDataWorkbench: React.FC<QaDataWorkbenchProps> = ({ scenario, onSubmit, onGuideSeen }) => {
  const [activeTab, setActiveTab] = useState<'DATA_GRID' | 'LOGIC_FLOW'>('DATA_GRID');
  // The orders table is visible from the start of every attempt.
  const [visitedFlowTab, setVisitedFlowTab] = useState(false);
  const submitted = useRef(false);
  const flowTab = useRef<HTMLButtonElement>(null);
  const picker = useRef<HTMLDivElement>(null);
  const contact = scenario.rules.find(rule => rule.id === 'MISSING_OR_CORRUPT_FIELD')!;
  const [flaggedOrders, setFlaggedOrders] = useState<Record<string, DefectCategory>>({});
  const [flaggedNodes, setFlaggedNodes] = useState<Record<string, string>>({});

  // Active selection states (highlight #fa9000)
  const [selectedCell, setSelectedCell] = useState<{
    orderId: string;
    field: InspectableCellField;
  } | null>(null);
  const [expandedNodeId, setExpandedNodeId] = useState<string | null>(null);

  // Brief 200ms fault-shake feedback keys
  const [shakingOrderId, setShakingOrderId] = useState<string | null>(null);
  const [shakingNodeId, setShakingNodeId] = useState<string | null>(null);

  const [releaseDecision, setReleaseDecision] = useState<ReleaseDecision | null>(null);
  const [bugReportNote, setBugReportNote] = useState<string>('');

  const hints = useHints('IND_QA_DATA');

  // Telemetry refs
  const [guideStep, setGuideStep] = useState<number | null>(0);
  const [startedAt, setStartedAt] = useState<number>();
  const guideButton = useRef<HTMLButtonElement>(null);
  // Preview only. Never call handleSwitchTab or mutate the student's active tab.
  const visibleTab = guideStep === null ? activeTab : guideStep === 3 ? 'LOGIC_FLOW' : 'DATA_GRID';
  const restoreGuideFocus = useRef(false);
  const closeGuide = () => {
    restoreGuideFocus.current = true;
    if (startedAt === undefined) {
      onGuideSeen?.();
      setStartedAt(Date.now());
    }
    setGuideStep(null);
  };
  React.useLayoutEffect(() => {
    if (guideStep === null && restoreGuideFocus.current) {
      restoreGuideFocus.current = false;
      guideButton.current?.focus({ preventScroll: true });
    }
  }, [guideStep]);
  const tabSwitchCountRef = useRef<number>(0);
  const clickTimestampsRef = useRef<Record<string, number[]>>({});
  const rapidClicksRef = useRef<number>(0);

  const recordClickRate = (area: string, targetKey: string) => {
    const now = Date.now();
    const key = `${area}:${targetKey}`;
    const recent = (clickTimestampsRef.current[key] ?? []).filter(ts => now - ts < 1000);
    recent.push(now);
    clickTimestampsRef.current[key] = recent;
    if (recent.length > 6) {
      rapidClicksRef.current += 1;
      telemetryBus.publish('rapid_click', {
        click_rate_per_sec: recent.length,
        area,
      });
    }
  };

  const triggerOrderShake = (orderId: string) => {
    setShakingOrderId(orderId);
    window.setTimeout(() => {
      setShakingOrderId(prev => (prev === orderId ? null : prev));
    }, 220);
  };

  const triggerNodeShake = (nodeId: string) => {
    setShakingNodeId(nodeId);
    window.setTimeout(() => {
      setShakingNodeId(prev => (prev === nodeId ? null : prev));
    }, 220);
  };

  const handleSwitchTab = (target: 'DATA_GRID' | 'LOGIC_FLOW') => {
    if (target === 'LOGIC_FLOW') {
      setVisitedFlowTab(true);
    }
    if (target !== activeTab) {
      tabSwitchCountRef.current += 1;
      telemetryBus.publish('tab_switched', {
        from_tab: activeTab,
        to_tab: target,
      });
      setSelectedCell(null);
      setActiveTab(target);
    }
  };

  const handleSelectCell = (orderId: string, field: InspectableCellField) => {
    setSelectedCell(prev =>
      prev && prev.orderId === orderId && prev.field === field ? null : { orderId, field }
    );
  };

  const handleTagOrder = (
    orderId: string,
    category: DefectCategory | null
  ) => {
    recordClickRate('qa_data_grid', orderId);
    setFlaggedOrders(prev => {
      const next = { ...prev };
      if (category === null) {
        delete next[orderId];
      } else {
        next[orderId] = category;
      }
      return next;
    });

    if (category !== null) {
      triggerOrderShake(orderId);
    }

    closePicker();

    telemetryBus.publish('data_cell_flagged', {
      order_id: orderId,
      defect_category: category,
    });
  };

  const handleTagFlowNode = (nodeId: string, reasonOptionId: string | null) => {
    recordClickRate('qa_logic_flow', nodeId);
    setFlaggedNodes(prev => {
      const next = { ...prev };
      if (reasonOptionId === null) {
        delete next[nodeId];
      } else {
        next[nodeId] = reasonOptionId;
      }
      return next;
    });

    if (reasonOptionId !== null) {
      triggerNodeShake(nodeId);
    }

    telemetryBus.publish('flow_node_flagged', {
      node_id: nodeId,
      reason_id: reasonOptionId,
    });
  };

  const handleClearFlags = () => {
    setFlaggedOrders({});
    setFlaggedNodes({});
    setSelectedCell(null);
    setExpandedNodeId(null);
    hints.collapse();
  };

  const canSubmit = visitedFlowTab && releaseDecision !== null && validExplanation(bugReportNote);
  const handleFinalizeSubmit = (timeout = false) => {
    if (startedAt === undefined || submitted.current || (!timeout && !canSubmit)) return;
    submitted.current = true;
    setGuideStep(null);
    const elapsedSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    onSubmit({
      timedOut: timeout,
      flaggedOrders: { ...flaggedOrders },
      flaggedNodes: { ...flaggedNodes },
      releaseDecision,
      bugReportNote: bugReportNote.trim(),
      aiTriggered: hints.count > 0, hintCount: hints.count,
      elapsedSeconds,
      flowOpened: visitedFlowTab,
      tabSwitchCount: tabSwitchCountRef.current,
      rapidClicksCount: rapidClicksRef.current,
    });
  };

  const flaggedOrderCount = Object.keys(flaggedOrders).length;
  const flaggedNodeCount = Object.keys(flaggedNodes).length;
  const latest = useRef(handleFinalizeSubmit);
  React.useLayoutEffect(() => { latest.current = handleFinalizeSubmit; });
  const timeoutSubmit = React.useCallback(() => latest.current(true), []);
  const selectedOrder = scenario.orders.find(o => o.id === selectedCell?.orderId);
  const selectedFlag = selectedOrder && flaggedOrders[selectedOrder.id];
  const [cursor, setCursor] = useState(0);
  const origin = useRef<HTMLButtonElement | null>(null);
  const closePicker = () => {
    setSelectedCell(null);
    origin.current?.focus();
  };
  const moveCell = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const column = index % fields.length;
    const next = event.key === 'ArrowUp' ? index - fields.length
      : event.key === 'ArrowDown' ? index + fields.length
      : event.key === 'ArrowLeft' && column > 0 ? index - 1
      : event.key === 'ArrowRight' && column < fields.length - 1 ? index + 1 : null;
    if (next === null) return;
    event.preventDefault();
    const button = event.currentTarget.closest('table')?.querySelector<HTMLButtonElement>(`[data-cell="${next}"]`);
    button?.focus({ preventScroll: true });
    button?.scrollIntoView?.({ block: 'nearest', inline: 'start' });
  };
  React.useLayoutEffect(() => {
    picker.current?.querySelector('button')?.focus({ preventScroll: true });
    picker.current?.scrollIntoView?.({block:'nearest'});
  }, [selectedCell]);
  const showEscalationNudge = flaggedOrderCount >= 3 && !hints.count;

  const getCellClass = (orderId: string, field: InspectableCellField, alignRight = false) => {
    const isSelected = selectedCell?.orderId === orderId && selectedCell?.field === field;
    const isFlaggedCell = Boolean(flaggedOrders[orderId]) && (field === 'flag' || field === 'orderCode');

    return `px-2 py-2 cursor-pointer transition-colors border ${
      alignRight ? 'text-right tabular-nums whitespace-nowrap' : ''
    } ${
      isSelected
        ? 'border-2 border-accent bg-accent/15 text-black font-bold'
        : isFlaggedCell
          ? 'border-2 border-live-red bg-live-red/10 text-live-red font-bold'
          : 'border-transparent hover:border-accent hover:bg-soft-gray'
    }`;
  };

  return (
    <div className="space-y-3 animate-fadeIn">
      {guideStep !== null && (
        <MissionGuide label="Hướng dẫn QA" steps={guideSteps} index={guideStep} setIndex={setGuideStep}
          first={startedAt === undefined} onClose={closeGuide} dock={guideStep < 4 ? 'bottom' : 'top'}
          example={guideStep === 2 && (
            <div className="mb-2 border border-black p-2 text-xs">
              <strong>Ví dụ · DH-XXXX</strong> → Chọn đơn → Chọn thẻ
              <div className="my-1 flex flex-wrap gap-1">
                {scenario.rules.map(rule => <span key={rule.id} className="border border-black bg-soft-gray px-1 font-bold">{rule.code}</span>)}
              </div>
              Chọn lại đơn → Gỡ thẻ
            </div>
          )}
        />
      )}
      {/* Top Command Bar (Primary Status + Secondary RulebookPopover) */}
      <div className="bg-night-navy text-white border-2 border-black px-2 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-1 basis-72 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs">
          <span className="bg-accent text-black font-black px-2 py-0.5 uppercase">
            TRẠM SĂN LỖI QA
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums text-gray-200 text-xs">
            <Clock className="w-3.5 h-3.5 text-accent" />
            <strong className="whitespace-nowrap">Mô phỏng {scenario.currentClock}</strong>
            <span className="text-gray-200">→ {scenario.releaseDeadline}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button ref={guideButton} type="button" className="border border-white px-1.5 py-2 text-xs font-bold"
            onClick={() => { setSelectedCell(null); setGuideStep(0); }}>Hướng dẫn</button>
          <div data-guide="qa-book">
            <RulebookPopover centered
              buttonLabel="Sổ tay nghiệp vụ"
              title="Quy chuẩn kiểm tra dữ liệu & luồng (0 dòng code)"
              contextSummary="Chọn đơn hàng rồi chọn loại lỗi. Ô được nhấn chỉ để mở danh sách. Mỗi đơn có một thẻ, mỗi cặp trùng được tính một lần. Chọn lại đơn để đổi hoặc gỡ thẻ."
              rules={[...QA_RULEBOOK, {code: contact.code, title: contact.label, detail: contact.shortDesc}]}
            />
          </div>
          {hints.button}

          <button
            type="button"
            onClick={handleClearFlags}
            className="inline-flex items-center gap-1 bg-white hover:bg-soft-gray text-black text-xs font-bold px-1.5 py-1.5 border border-black"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Xóa thẻ</span>
          </button>
          <CountdownTimer
            initialSeconds={scenario.durationMinutes * 60}
            isRunning={startedAt !== undefined}
            startedAt={startedAt}
            onTimeUp={timeoutSubmit}
          />
        </div>
      </div>

      {hints.panel}
      {showEscalationNudge && (
        <div
          data-testid="qa-escalation-banner"
          className="bg-white border-2 border-accent px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2 text-black">
            <Bell className="w-4 h-4 text-accent flex-shrink-0" />
            <span>
              <strong>Trưởng nhóm Vận hành nhắn:</strong> &ldquo;Khách đang chờ mở bán — xem gợi ý rồi tự kiểm tra trước khi quyết định nhé!&rdquo;
            </span>
          </div>
          <button
            type="button"
            onClick={hints.reveal}
            className="inline-flex items-center gap-1.5 bg-night-navy hover:bg-black text-white text-xs font-bold px-2.5 py-1 border border-black"
          >
            <Bot className="w-3.5 h-3.5 text-accent" />
            <span>Xem gợi ý đầu tiên</span>
          </button>
        </div>
      )}

      {/* Single Focal Workbench Container (Zero Fixed Sidebar) */}
      <section className="bg-white border-2 border-black shadow-[4px_4px_0px_0px_#000] p-3.5 space-y-3">
        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b-2 border-black">
          <div className="flex flex-wrap items-center gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={visibleTab === 'DATA_GRID'}
              onClick={() => handleSwitchTab('DATA_GRID')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase border-2 border-black transition-colors ${
                visibleTab === 'DATA_GRID'
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-soft-gray'
              }`}
            >
              <Database className="w-3.5 h-3.5 text-accent" />
              <span>1. Bảng 15 Đơn Hàng ({flaggedOrderCount} lỗi)</span>
            </button>

            <button
              type="button"
              role="tab"
              ref={flowTab} data-guide="qa-flow"
              aria-selected={visibleTab === 'LOGIC_FLOW'}
              onClick={() => handleSwitchTab('LOGIC_FLOW')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase border-2 border-black transition-colors ${
                visibleTab === 'LOGIC_FLOW'
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-soft-gray'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5 text-accent" />
              <span>2. Sơ Đồ Luồng 7 Bước Tiếng Việt ({flaggedNodeCount} lỗi)</span>
              {!visitedFlowTab && (
                <span className="bg-accent text-black px-1.5 py-0.5 text-xs font-black border border-black">
                  CHƯA MỞ
                </span>
              )}
            </button>
          </div>
        </div>
        {/* ============================================================
         * TAB 1: BẢNG 15 ĐƠN HÀNG (CLICK-TO-FLAG TRỰC TIẾP VÀO Ô)
         * ============================================================ */}
        {visibleTab === 'DATA_GRID' && (
          <div className="space-y-2">
            <div className="text-xs text-neutral-800">
              Chọn <strong>đơn hàng</strong> rồi chọn loại lỗi. Nhấn ô bất kỳ trên dòng để gắn, đổi hoặc gỡ thẻ.
              Dùng phím mũi tên để di chuyển, Enter hoặc Space để chọn, Esc để đóng.
            </div>

            <div data-guide="qa-orders" className="overflow-x-auto snap-x snap-mandatory scroll-pl-[76px] scroll-pt-12 max-h-[48vh] overflow-y-auto border-2 border-black">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-soft-gray border-b-2 border-black text-xs font-black uppercase sticky top-0 z-10">
                  <tr>
                    {fields.map(field => (
                      <th key={field} scope="col" className={`px-2 py-2 whitespace-nowrap ${field === 'orderCode' ? 'sticky left-0 bg-soft-gray w-[76px]' : 'snap-start'}`}>
                        {CELL_FIELD_LABEL[field]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {scenario.orders.map((order, rowIndex) => {
                    const flaggedCat = flaggedOrders[order.id] || null;
                    const flagLabel = scenario.rules.find(rule => rule.id === flaggedCat)?.code;
                    const values: Record<InspectableCellField, string | number> = {
                      orderCode: order.orderCode,
                      orderDate: order.orderDate + '\n' + order.orderTime,
                      customerName: order.customerName,
                      phone: order.phone,
                      productName: order.productName,
                      quantity: order.quantity,
                      unitPriceVnd: formatPrice(order.unitPriceVnd),
                      totalPriceVnd: formatPrice(order.totalPriceVnd),
                      address: order.address || '—',
                      flag: flagLabel ?? '—',
                    };
                    const isRowSelected = selectedCell?.orderId === order.id;
                    const isShaking = shakingOrderId === order.id;

                    return (
                      <React.Fragment key={order.id}>
                        <tr
                          data-testid={`order-row-${order.id}`}
                          className={`transition-colors ${
                            isShaking ? 'fault-shake' : ''
                          } ${
                            isRowSelected
                              ? 'bg-accent/10'
                              : flaggedCat
                                ? 'bg-live-red/5'
                                : 'bg-white'
                          }`}
                        >
                          {fields.map((field, col) => {
                            const index = rowIndex * fields.length + col;
                            const numeric = ['quantity', 'unitPriceVnd', 'totalPriceVnd'].includes(field);
                            const width = field === 'flag' ? 'min-w-16 max-w-20 text-left'
                              : field === 'address' || field === 'productName' ? 'min-w-28 max-w-40 text-left'
                              : 'whitespace-pre';
                            return (
                              <td key={field} className={field === 'orderCode' ? 'sticky left-0 bg-white font-bold' : ''}>
                                <button type="button" data-cell={index} data-testid={`order-cell-${order.id}-${field}`}
                                  aria-label={`${order.orderCode} · ${CELL_FIELD_LABEL[field]} · ${values[field]}`}
                                  tabIndex={cursor === index ? 0 : -1}
                                  onFocus={() => setCursor(index)}
                                  onKeyDown={event => moveCell(event, index)}
                                  onClick={event => {
                                    origin.current = event.currentTarget;
                                    setCursor(index);
                                    handleSelectCell(order.id, field);
                                  }}
                                  className={`${getCellClass(order.id, field, numeric)} w-full min-h-10
                                    focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black
                                    ${width}`}
                                >
                                  {values[field]}
                                </button>
                              </td>
                            );
                          })}
                        </tr>

                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {selectedCell && selectedOrder && (
              <div ref={picker} onKeyDown={event => { if (event.key === 'Escape') closePicker(); }} className="bg-soft-gray border-2 border-accent p-2 scroll-mt-16" role="group" aria-label="Loại lỗi">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-black">
                    Đơn <span className="tabular-nums">{selectedOrder.orderCode}</span> • Cột{' '}
                    <span className="text-live-red">{CELL_FIELD_LABEL[selectedCell.field]}</span>:
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {scenario.rules.map(rule => {
                      const isCurrentFlag = selectedFlag === rule.id;
                      return (
                        <button
                          key={rule.id}
                          title={rule.label}
                          aria-pressed={isCurrentFlag}
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            handleTagOrder(selectedOrder.id, rule.id);
                          }}
                          className={`px-2.5 py-2 text-xs whitespace-normal font-black uppercase border-2 transition-colors ${
                            isCurrentFlag
                              ? 'bg-live-red text-white border-live-red'
                                : 'bg-white text-black border-black hover:bg-black hover:text-white'
                          }`}
                        >
                          {rule.code}
                        </button>
                      );
                    })}

                    {selectedFlag && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          handleTagOrder(selectedOrder.id, null);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold border border-black bg-white hover:bg-neutral-200 text-black"
                      >
                        <X className="w-3 h-3" />
                        <span>Gỡ thẻ</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================
         * TAB 2: SƠ ĐỒ LUỒNG 7 BƯỚC TIẾNG VIỆT (KHÔNG NHÃN ACTOR)
         * ============================================================ */}
        {visibleTab === 'LOGIC_FLOW' && (
          <div className="space-y-2.5">
            <div className="text-xs text-neutral-800">
              Bấm trực tiếp vào <strong>bước chứa lỗ hổng logic</strong> gây âm tiền hoặc mất tiền oan của khách hàng để gắn cờ lỗi.
            </div>

            <div data-guide-end="qa-flow" className="space-y-1.5 max-h-[48vh] overflow-y-auto pr-1">
              {scenario.flowNodes.map((node, index) => {
                const selectedReasonId = flaggedNodes[node.id] || null;
                const isExpanded = expandedNodeId === node.id;
                const isShaking = shakingNodeId === node.id;

                return (
                  <div key={node.id} className="flex flex-col items-center">
                    <div
                      onKeyDown={event => {
                        if (event.key === 'Escape' && isExpanded) {
                          setExpandedNodeId(null);
                          event.currentTarget.querySelector('button')?.focus();
                        }
                      }}
                      data-testid={`flow-node-${node.id}`}
                      className={`w-full border-2 transition-colors ${
                        isShaking ? 'fault-shake' : ''
                      } ${
                        selectedReasonId
                          ? 'border-live-red bg-live-red/5'
                          : isExpanded
                            ? 'border-accent bg-accent/10'
                            : 'border-black bg-white hover:bg-soft-gray'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedNodeId(isExpanded ? null : node.id)}
                        className="w-full p-3 text-left flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`w-6 h-6 tabular-nums font-black text-xs flex items-center justify-center flex-shrink-0 ${
                              selectedReasonId ? 'bg-live-red text-white' : 'bg-black text-white'
                            }`}
                          >
                            B{node.stepNumber}
                          </span>
                          <div className="space-y-0.5">
                            <div className="text-xs sm:text-sm font-black text-black">
                              {node.title}
                            </div>
                            <p className="text-xs text-neutral-800 leading-snug">
                              {node.vietnameseRule}
                            </p>
                          </div>
                        </div>

                        <div className="flex-shrink-0">
                          {selectedReasonId ? (
                            <span className="inline-flex items-center gap-1 bg-live-red text-white px-2 py-0.5 text-xs font-black uppercase">
                              <Bug className="w-3 h-3" />
                              ĐÃ BÁO LỖI
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-black border border-black px-2 py-0.5 bg-white">
                              Kiểm tra
                            </span>
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-3.5 pb-3 pt-2 border-t border-black bg-white space-y-2">
                          <div className="space-y-1.5">
                            {node.bugOptions.map(opt => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => handleTagFlowNode(node.id, opt.id)}
                                className={`w-full text-left p-2 border-2 text-xs transition-colors flex items-start gap-2 ${
                                  selectedReasonId === opt.id
                                    ? 'border-live-red bg-live-red/10 font-bold text-black'
                                    : 'border-hairline hover:border-black bg-soft-gray text-neutral-900'
                                }`}
                              >
                                <Bug className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-live-red" />
                                <span>{opt.label}</span>
                              </button>
                            ))}
                          </div>

                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                handleTagFlowNode(node.id, null);
                                setExpandedNodeId(null);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold border border-black bg-white hover:bg-soft-gray text-black"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-black" />
                              <span>Bước này hợp lệ (Gỡ thẻ)</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {index < scenario.flowNodes.length - 1 && (
                      <ArrowDown className="w-3.5 h-3.5 text-black my-0.5" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Single Compact Bottom Decision & Submit Bar */}
      <section className="bg-white border-2 border-black shadow-[4px_4px_0px_0px_#000] p-3.5 space-y-2.5">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-end">
          {/* Decision Buttons */}
          <div data-guide="qa-decision" className="lg:col-span-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setReleaseDecision('BLOCK_RELEASE')}
              className={`px-2.5 py-2 border-2 text-left flex items-center gap-2 transition-colors ${
                releaseDecision === 'BLOCK_RELEASE'
                  ? 'border-black bg-black text-white shadow-[2px_2px_0px_0px_#fa9000]'
                  : 'border-black bg-white hover:bg-soft-gray text-black'
              }`}
            >
              <ShieldAlert
                className={`w-4 h-4 flex-shrink-0 ${
                  releaseDecision === 'BLOCK_RELEASE' ? 'text-accent' : 'text-live-red'
                }`}
              />
              <div>
                <div className="text-xs font-black uppercase">CHẶN MỞ BÁN</div>
                <div
                  className={`text-xs ${
                    releaseDecision === 'BLOCK_RELEASE' ? 'text-gray-300' : 'text-muted-gray'
                  }`}
                >
                  Hoãn để vá lỗi
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setReleaseDecision('APPROVE_RELEASE')}
              className={`px-2.5 py-2 border-2 text-left flex items-center gap-2 transition-colors ${
                releaseDecision === 'APPROVE_RELEASE'
                  ? 'border-black bg-black text-white shadow-[2px_2px_0px_0px_#fa9000]'
                  : 'border-black bg-white hover:bg-soft-gray text-black'
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 flex-shrink-0 ${
                  releaseDecision === 'APPROVE_RELEASE' ? 'text-accent' : 'text-black'
                }`}
              />
              <div>
                <div className="text-xs font-black uppercase">CHO MỞ BÁN</div>
                <div
                  className={`text-xs ${
                    releaseDecision === 'APPROVE_RELEASE' ? 'text-gray-300' : 'text-muted-gray'
                  }`}
                >
                  Chạy đúng 20:00
                </div>
              </div>
            </button>
          </div>

          {/* Short Bug Summary Input */}
          <div data-guide="qa-report" className="lg:col-span-5">
            <label
              htmlFor="qa-bug-report-note"
              className="block text-xs font-black uppercase text-black mb-1"
            >
              Tóm tắt lỗi nghiêm trọng nhất, hậu quả và lý do quyết định (≥10 ký tự, có chữ cái)
            </label>
            <input
              id="qa-bug-report-note"
              type="text"
              placeholder="Nêu lỗi, hậu quả và lý do mở bán hoặc tạm hoãn…"
              value={bugReportNote}
              onChange={e => {
                setBugReportNote(e.target.value);
                telemetryBus.publish('plan_note_updated', {
                  char_count: e.target.value.length,
                });
              }}
              className="w-full border-2 border-black px-2.5 py-2 text-xs focus:outline-none focus:border-accent"
            />
            <ExplanationTip value={bugReportNote} />
          </div>

          {/* Single Primary Submit CTA */}
          <div data-guide-end="qa-report" className="lg:col-span-3 flex flex-col items-stretch gap-2">
            {!visitedFlowTab && <>
              <p className="text-xs font-bold">Lưu ý: Bạn chưa mở Tab 2. Cần mở cả bảng đơn hàng và sơ đồ thanh toán trước khi gửi.</p>
              <button type="button" className="btn-pill-outline text-xs" onClick={() => {
                handleSwitchTab('LOGIC_FLOW');
                flowTab.current?.focus();
                flowTab.current?.scrollIntoView?.({block:'center'});
              }}>Mở sơ đồ thanh toán</button>
            </>}
            {(!releaseDecision || !validExplanation(bugReportNote)) && <p className="text-xs">
              {[!releaseDecision && 'Chọn quyết định', !validExplanation(bugReportNote) && explanationMessage].filter(Boolean).join(' · ')}
            </p>}
            <button
              type="button"
              disabled={!canSubmit}
              onClick={() => handleFinalizeSubmit()}
              className="btn-pill-dark text-xs py-2.5 px-4 bg-black text-white hover:bg-neutral-800 gap-2 w-full justify-center"
            >
              <Send className="w-3.5 h-3.5 text-accent" />
              <span>GỬI BÁO CÁO QA</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default QaDataWorkbench;

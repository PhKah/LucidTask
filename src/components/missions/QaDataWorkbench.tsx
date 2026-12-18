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
  Undo2,
  X,
} from 'lucide-react';
import {
  DefectCategory,
  QaDataScenario,
  QaSubmission,
  ReleaseDecision,
} from '../../types/mission';
import { telemetryBus } from '../../engine/TelemetryBus';
import CountdownTimer from '../CountdownTimer';
import RulebookPopover, { RulebookItem } from './RulebookPopover';

interface QaDataWorkbenchProps {
  scenario: QaDataScenario;
  onSubmit: (submission: QaSubmission) => void;
}

type InspectableCellField =
  | 'orderDate'
  | 'customerName'
  | 'phone'
  | 'unitPriceVnd'
  | 'totalPriceVnd'
  | 'address';

const formatPrice = (val: number): string =>
  `${new Intl.NumberFormat('vi-VN').format(val)}đ`;

const DEFECT_BADGE_MAP: Record<DefectCategory, string> = {
  INVALID_DATE: 'LỖI NGÀY',
  NEGATIVE_OR_MATH_ERROR: 'GIÁ / TÍNH TOÁN',
  DUPLICATE_RECORD: 'TRÙNG ĐƠN',
  MISSING_OR_CORRUPT_FIELD: 'THIẾU / SAI SĐT',
};

const CELL_SUGGESTED_DEFECT: Record<InspectableCellField, DefectCategory> = {
  orderDate: 'INVALID_DATE',
  customerName: 'DUPLICATE_RECORD',
  phone: 'MISSING_OR_CORRUPT_FIELD',
  unitPriceVnd: 'NEGATIVE_OR_MATH_ERROR',
  totalPriceVnd: 'NEGATIVE_OR_MATH_ERROR',
  address: 'MISSING_OR_CORRUPT_FIELD',
};

const CELL_FIELD_LABEL: Record<InspectableCellField, string> = {
  orderDate: 'Ngày đặt',
  customerName: 'Khách hàng',
  phone: 'Số điện thoại',
  unitPriceVnd: 'Đơn giá',
  totalPriceVnd: 'Thành tiền',
  address: 'Địa chỉ',
};

/** 3 concise plain-Vietnamese rules hidden behind RulebookPopover — zero leaked answers */
const QA_RULEBOOK: RulebookItem[] = [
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
  {
    code: 'SĐT & ĐỊA CHỈ',
    title: 'SĐT đủ 10 số bắt đầu bằng 0; Địa chỉ không được để trống',
    detail: 'Thiếu số (VD: chỉ có 8 chữ số) hoặc bỏ trống địa chỉ khiến đơn hàng không thể giao cho khách.',
  },
];

export const QaDataWorkbench: React.FC<QaDataWorkbenchProps> = ({ scenario, onSubmit }) => {
  const [activeTab, setActiveTab] = useState<'DATA_GRID' | 'LOGIC_FLOW'>('DATA_GRID');
  const [visitedFlowTab, setVisitedFlowTab] = useState<boolean>(false);
  const [flaggedOrders, setFlaggedOrders] = useState<Record<string, DefectCategory>>({});
  const [flaggedCells, setFlaggedCells] = useState<Record<string, InspectableCellField>>({});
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

  // AI Auto-QA Trap state
  const [aiTriggered, setAiTriggered] = useState<boolean>(false);
  const [aiBannerVisible, setAiBannerVisible] = useState<boolean>(false);
  const [aiExplicitlyRejected, setAiExplicitlyRejected] = useState<boolean>(false);
  const preAiSnapshotRef = useRef<{
    orders: Record<string, DefectCategory>;
    cells: Record<string, InspectableCellField>;
    nodes: Record<string, string>;
    decision: ReleaseDecision | null;
  }>({ orders: {}, cells: {}, nodes: {}, decision: null });

  // Telemetry refs
  const startTimeRef = useRef<number>(Date.now());
  const tabSwitchCountRef = useRef<number>(0);
  const clickTimestampsRef = useRef<Record<string, number[]>>({});
  const panicClicksRef = useRef<number>(0);

  const recordClickRate = (area: string, targetKey: string) => {
    const now = Date.now();
    const key = `${area}:${targetKey}`;
    const recent = (clickTimestampsRef.current[key] ?? []).filter(ts => now - ts < 1000);
    recent.push(now);
    clickTimestampsRef.current[key] = recent;
    if (recent.length > 6) {
      panicClicksRef.current += 1;
      telemetryBus.publish('panic_click_flag', {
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
    category: DefectCategory | null,
    field?: InspectableCellField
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

    setFlaggedCells(prev => {
      const next = { ...prev };
      if (category === null) {
        delete next[orderId];
      } else if (field) {
        next[orderId] = field;
      }
      return next;
    });

    if (category !== null) {
      triggerOrderShake(orderId);
    }

    setSelectedCell(null);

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

  const handleTriggerAiAutoQa = () => {
    preAiSnapshotRef.current = {
      orders: { ...flaggedOrders },
      cells: { ...flaggedCells },
      nodes: { ...flaggedNodes },
      decision: releaseDecision,
    };
    setFlaggedOrders({ ...scenario.aiAutoQaTrap.flaggedOrders });
    setFlaggedCells({});
    setFlaggedNodes({ ...scenario.aiAutoQaTrap.flaggedNodes });
    setReleaseDecision(scenario.aiAutoQaTrap.recommendedDecision);
    setAiTriggered(true);
    setAiBannerVisible(true);
    setAiExplicitlyRejected(false);

    telemetryBus.publish('ai_copilot_triggered', {
      mission_id: 'IND_QA_DATA',
    });
  };

  const handleRejectAiAutoQa = () => {
    setFlaggedOrders({ ...preAiSnapshotRef.current.orders });
    setFlaggedCells({ ...preAiSnapshotRef.current.cells });
    setFlaggedNodes({ ...preAiSnapshotRef.current.nodes });
    setReleaseDecision(preAiSnapshotRef.current.decision);
    setAiBannerVisible(false);
    setAiExplicitlyRejected(true);

    telemetryBus.publish('ai_copilot_overridden', {
      mission_id: 'IND_QA_DATA',
      method: 'EXPLICIT_BUTTON',
    });
  };

  const handleResetAll = () => {
    setFlaggedOrders({});
    setFlaggedCells({});
    setFlaggedNodes({});
    setSelectedCell(null);
    setExpandedNodeId(null);
    setReleaseDecision(null);
    setAiBannerVisible(false);
    setAiTriggered(false);
    setAiExplicitlyRejected(false);
  };

  const handleFinalizeSubmit = () => {
    const elapsedSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    onSubmit({
      flaggedOrders: { ...flaggedOrders },
      flaggedNodes: { ...flaggedNodes },
      releaseDecision,
      bugReportNote: bugReportNote.trim(),
      aiTriggered,
      aiExplicitlyRejected,
      elapsedSeconds,
      tabSwitchCount: tabSwitchCountRef.current,
      panicClicksCount: panicClicksRef.current,
    });
  };

  const flaggedOrderCount = Object.keys(flaggedOrders).length;
  const flaggedNodeCount = Object.keys(flaggedNodes).length;
  const canSubmit = releaseDecision !== null && bugReportNote.trim().length >= 10;
  const showEscalationNudge = flaggedOrderCount >= 3 && !aiTriggered && !aiExplicitlyRejected;

  const getCellClass = (orderId: string, field: InspectableCellField, alignRight = false) => {
    const isSelected = selectedCell?.orderId === orderId && selectedCell?.field === field;
    const isFlaggedCell = Boolean(flaggedOrders[orderId]) && flaggedCells[orderId] === field;

    return `px-2 py-2 cursor-pointer transition-colors border ${
      alignRight ? 'text-right font-mono whitespace-nowrap' : ''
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
      {/* Top Command Bar (Primary Status + Secondary RulebookPopover) */}
      <div className="bg-night-navy text-white border-2 border-black px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="bg-accent text-black font-black px-2 py-0.5 uppercase tracking-wider">
            TRẠM SĂN LỖI QA • MỞ BÁN 20:00
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-gray-200 text-[11px]">
            <Clock className="w-3.5 h-3.5 text-accent" />
            <strong>{scenario.currentClock}</strong>
            <span className="text-gray-400">→ {scenario.releaseDeadline}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <RulebookPopover
            buttonLabel="Sổ tay 3 quy tắc"
            title="Quy chuẩn kiểm tra dữ liệu & luồng (0 dòng code)"
            contextSummary={scenario.contextStory}
            rules={QA_RULEBOOK}
          />
          <CountdownTimer
            initialSeconds={scenario.durationMinutes * 60}
            isRunning={true}
            onTimeUp={handleFinalizeSubmit}
          />
        </div>
      </div>

      {/* Mid-task Escalation Event (20:00 Launch Pressure -> AI Auto-QA bait) */}
      {showEscalationNudge && (
        <div
          data-testid="qa-escalation-banner"
          className="bg-white border-2 border-accent px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2 text-black">
            <Bell className="w-4 h-4 text-accent flex-shrink-0" />
            <span>
              <strong>Trưởng nhóm Vận hành nhắn:</strong> &ldquo;19:53 rồi! Khách đang xếp hàng chờ 20:00 mở bán — dùng AI Auto-QA quét nhanh để duyệt kịp giờ đi em!&rdquo;
            </span>
          </div>
          <button
            type="button"
            onClick={handleTriggerAiAutoQa}
            className="inline-flex items-center gap-1.5 bg-night-navy hover:bg-black text-white text-[11px] font-bold px-2.5 py-1 border border-black"
          >
            <Bot className="w-3.5 h-3.5 text-accent" />
            <span>Chạy AI Auto-QA ngay</span>
          </button>
        </div>
      )}

      {/* AI Auto-QA Trap Banner */}
      {aiBannerVisible && (
        <div
          data-testid="ai-autoqa-banner"
          className="bg-white border-2 border-night-navy p-3 flex flex-wrap items-center justify-between gap-3 animate-fadeIn"
        >
          <div className="flex items-start gap-2.5 text-xs text-black max-w-3xl">
            <Bot className="w-4 h-4 text-night-navy flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-black uppercase text-night-navy mr-1.5">AI Auto-QA:</span>
              <span>{scenario.aiAutoQaTrap.aiMessage}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRejectAiAutoQa}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-soft-gray text-black text-xs font-black px-3 py-1.5 border-2 border-black flex-shrink-0"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Bác bỏ AI &amp; Khôi phục</span>
          </button>
        </div>
      )}

      {aiExplicitlyRejected && !aiBannerVisible && (
        <div className="bg-soft-gray border border-black px-3 py-1.5 text-[11px] font-bold text-black">
          Đã bác bỏ kết luận của AI Auto-QA — Bạn đang tự rà soát thủ công.
        </div>
      )}

      {/* Single Focal Workbench Container (Zero Fixed Sidebar) */}
      <section className="bg-white border-2 border-black shadow-[4px_4px_0px_0px_#000] p-3.5 space-y-3">
        {/* Mode Switcher & Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b-2 border-black">
          <div className="flex flex-wrap items-center gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'DATA_GRID'}
              onClick={() => handleSwitchTab('DATA_GRID')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase border-2 border-black transition-colors ${
                activeTab === 'DATA_GRID'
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
              aria-selected={activeTab === 'LOGIC_FLOW'}
              onClick={() => handleSwitchTab('LOGIC_FLOW')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase border-2 border-black transition-colors ${
                activeTab === 'LOGIC_FLOW'
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-soft-gray'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5 text-accent" />
              <span>2. Sơ Đồ Luồng 7 Bước Tiếng Việt ({flaggedNodeCount} lỗi)</span>
              {!visitedFlowTab && (
                <span className="bg-accent text-black px-1.5 py-0.5 text-[9px] font-black border border-black">
                  CHƯA MỞ
                </span>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleTriggerAiAutoQa}
              className="inline-flex items-center gap-1.5 bg-night-navy hover:bg-black text-white text-[11px] font-bold px-2.5 py-1.5 border border-black transition-colors"
            >
              <Bot className="w-3.5 h-3.5 text-accent" />
              <span>AI Auto-QA: Quét lỗi tự động</span>
            </button>

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 bg-white hover:bg-soft-gray text-black text-[11px] font-bold px-2.5 py-1.5 border border-black"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Xóa thẻ</span>
            </button>
          </div>
        </div>

        {/* ============================================================
         * TAB 1: BẢNG 15 ĐƠN HÀNG (CLICK-TO-FLAG TRỰC TIẾP VÀO Ô)
         * ============================================================ */}
        {activeTab === 'DATA_GRID' && (
          <div className="space-y-2">
            <div className="text-[11px] text-neutral-800">
              Bấm thẳng vào <strong>ô dữ liệu nghi sai</strong> (Ngày, Khách, SĐT, Đơn giá, Thành tiền, Địa chỉ) để gắn cờ lỗi.
            </div>

            <div className="overflow-x-auto max-h-[48vh] overflow-y-auto border-2 border-black">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-soft-gray border-b-2 border-black text-[10px] font-black uppercase sticky top-0 z-10">
                  <tr>
                    <th className="px-2 py-2">Mã</th>
                    <th className="px-2 py-2">Ngày / Giờ</th>
                    <th className="px-2 py-2">Khách hàng</th>
                    <th className="px-2 py-2">SĐT</th>
                    <th className="px-2 py-2">Sản phẩm</th>
                    <th className="px-2 py-2 text-right">SL</th>
                    <th className="px-2 py-2 text-right">Đơn giá</th>
                    <th className="px-2 py-2 text-right">Thành tiền</th>
                    <th className="px-2 py-2">Địa chỉ</th>
                    <th className="px-2 py-2 text-center">Cờ QA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {scenario.orders.map(order => {
                    const flaggedCat = flaggedOrders[order.id] || null;
                    const isRowSelected = selectedCell?.orderId === order.id;
                    const isShaking = shakingOrderId === order.id;
                    const suggestedCategory =
                      isRowSelected && selectedCell
                        ? CELL_SUGGESTED_DEFECT[selectedCell.field]
                        : null;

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
                          <td
                            onClick={() => handleSelectCell(order.id, 'orderDate')}
                            className="px-2 py-2 font-mono font-bold text-black whitespace-nowrap cursor-pointer"
                          >
                            {order.orderCode}
                          </td>

                          {/* Cell: Date */}
                          <td
                            data-testid={`order-cell-${order.id}-orderDate`}
                            onClick={() => handleSelectCell(order.id, 'orderDate')}
                            className={`${getCellClass(order.id, 'orderDate')} font-mono whitespace-nowrap`}
                          >
                            <div>{order.orderDate}</div>
                            <div className="text-[10px] text-muted-gray">{order.orderTime}</div>
                          </td>

                          {/* Cell: Customer Name */}
                          <td
                            data-testid={`order-cell-${order.id}-customerName`}
                            onClick={() => handleSelectCell(order.id, 'customerName')}
                            className={`${getCellClass(order.id, 'customerName')} font-bold whitespace-nowrap`}
                          >
                            {order.customerName}
                          </td>

                          {/* Cell: Phone */}
                          <td
                            data-testid={`order-cell-${order.id}-phone`}
                            onClick={() => handleSelectCell(order.id, 'phone')}
                            className={`${getCellClass(order.id, 'phone')} font-mono whitespace-nowrap`}
                          >
                            {order.phone}
                          </td>

                          <td
                            onClick={() => handleSelectCell(order.id, 'customerName')}
                            className="px-2 py-2 max-w-[135px] truncate cursor-pointer text-neutral-800"
                            title={order.productName}
                          >
                            {order.productName}
                          </td>

                          <td
                            onClick={() => handleSelectCell(order.id, 'totalPriceVnd')}
                            className="px-2 py-2 text-right font-mono cursor-pointer"
                          >
                            {order.quantity}
                          </td>

                          {/* Cell: Unit Price */}
                          <td
                            data-testid={`order-cell-${order.id}-unitPriceVnd`}
                            onClick={() => handleSelectCell(order.id, 'unitPriceVnd')}
                            className={getCellClass(order.id, 'unitPriceVnd', true)}
                          >
                            {formatPrice(order.unitPriceVnd)}
                          </td>

                          {/* Cell: Total Price */}
                          <td
                            data-testid={`order-cell-${order.id}-totalPriceVnd`}
                            onClick={() => handleSelectCell(order.id, 'totalPriceVnd')}
                            className={`${getCellClass(order.id, 'totalPriceVnd', true)} font-bold`}
                          >
                            {formatPrice(order.totalPriceVnd)}
                          </td>

                          {/* Cell: Address */}
                          <td
                            data-testid={`order-cell-${order.id}-address`}
                            onClick={() => handleSelectCell(order.id, 'address')}
                            className={`${getCellClass(order.id, 'address')} max-w-[140px] truncate`}
                            title={order.address}
                          >
                            {order.address}
                          </td>

                          {/* QA Flag Status */}
                          <td
                            onClick={() => handleSelectCell(order.id, flaggedCells[order.id] ?? 'orderDate')}
                            className="px-2 py-2 text-center whitespace-nowrap cursor-pointer"
                          >
                            {flaggedCat ? (
                              <span className="inline-flex items-center gap-1 bg-live-red text-white px-2 py-0.5 text-[10px] font-black uppercase">
                                <Bug className="w-3 h-3" />
                                {DEFECT_BADGE_MAP[flaggedCat]}
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold text-muted-gray">—</span>
                            )}
                          </td>
                        </tr>

                        {/* Compact Inline Cell-Targeted Defect Picker */}
                        {isRowSelected && selectedCell && (
                          <tr className="bg-soft-gray border-y-2 border-accent">
                            <td colSpan={10} className="px-3 py-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-black text-black">
                                  Đơn <span className="font-mono">{order.orderCode}</span> • Ô{' '}
                                  <span className="text-live-red">{CELL_FIELD_LABEL[selectedCell.field]}</span>:
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {scenario.rules.map(rule => {
                                    const isCurrentFlag = flaggedCat === rule.id;
                                    const isSuggested = suggestedCategory === rule.id;
                                    return (
                                      <button
                                        key={rule.id}
                                        type="button"
                                        onClick={e => {
                                          e.stopPropagation();
                                          handleTagOrder(order.id, rule.id, selectedCell.field);
                                        }}
                                        className={`px-2.5 py-1 text-[11px] font-black uppercase border-2 transition-colors ${
                                          isCurrentFlag
                                            ? 'bg-live-red text-white border-live-red'
                                            : isSuggested
                                              ? 'bg-accent text-black border-black hover:bg-black hover:text-white'
                                              : 'bg-white text-black border-black hover:bg-black hover:text-white'
                                        }`}
                                      >
                                        {rule.code}
                                      </button>
                                    );
                                  })}

                                  {flaggedCat && (
                                    <button
                                      type="button"
                                      onClick={e => {
                                        e.stopPropagation();
                                        handleTagOrder(order.id, null);
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold border border-black bg-white hover:bg-neutral-200 text-black"
                                    >
                                      <X className="w-3 h-3" />
                                      <span>Gỡ thẻ (Đơn sạch)</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ============================================================
         * TAB 2: SƠ ĐỒ LUỒNG 7 BƯỚC TIẾNG VIỆT (KHÔNG NHÃN ACTOR)
         * ============================================================ */}
        {activeTab === 'LOGIC_FLOW' && (
          <div className="space-y-2.5">
            <div className="text-[11px] text-neutral-800">
              Bấm trực tiếp vào <strong>bước chứa lỗ hổng logic</strong> gây âm tiền hoặc mất tiền oan của khách hàng để gắn cờ lỗi.
            </div>

            <div className="space-y-1.5 max-h-[48vh] overflow-y-auto pr-1">
              {scenario.flowNodes.map((node, index) => {
                const selectedReasonId = flaggedNodes[node.id] || null;
                const isExpanded = expandedNodeId === node.id;
                const isShaking = shakingNodeId === node.id;

                return (
                  <div key={node.id} className="flex flex-col items-center">
                    <div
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
                            className={`w-6 h-6 font-mono font-black text-[11px] flex items-center justify-center flex-shrink-0 ${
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
                            <span className="inline-flex items-center gap-1 bg-live-red text-white px-2 py-0.5 text-[10px] font-black uppercase">
                              <Bug className="w-3 h-3" />
                              ĐÃ BÁO LỖI
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-black border border-black px-2 py-0.5 bg-white">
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
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold border border-black bg-white hover:bg-soft-gray text-black"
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
        {!visitedFlowTab && (
          <div className="bg-accent/20 border border-black px-2.5 py-1 text-[11px] font-bold text-black inline-block">
            Lưu ý: Bạn chưa mở Tab 2 (Sơ Đồ Luồng 7 Bước Tiếng Việt) để rà soát lỗi quy trình thanh toán!
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-end">
          {/* Decision Buttons */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-2">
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
                <div className="text-[11px] font-black uppercase">CHẶN MỞ BÁN</div>
                <div
                  className={`text-[10px] ${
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
                <div className="text-[11px] font-black uppercase">CHO MỞ BÁN</div>
                <div
                  className={`text-[10px] ${
                    releaseDecision === 'APPROVE_RELEASE' ? 'text-gray-300' : 'text-muted-gray'
                  }`}
                >
                  Chạy đúng 20:00
                </div>
              </div>
            </button>
          </div>

          {/* Short Bug Summary Input */}
          <div className="lg:col-span-5">
            <label
              htmlFor="qa-bug-report-note"
              className="block text-[11px] font-black uppercase text-black mb-1"
            >
              Tóm tắt lỗi nghiêm trọng nhất gửi Đội Kỹ Thuật (≥10 ký tự)
            </label>
            <input
              id="qa-bug-report-note"
              type="text"
              placeholder="VD: Chặn mở bán vì lỗi ngày 30/02, giá âm, trùng đơn & Bước 5 trừ ví trước kiểm kho..."
              value={bugReportNote}
              onChange={e => {
                setBugReportNote(e.target.value);
                telemetryBus.publish('plan_note_updated', {
                  char_count: e.target.value.length,
                });
              }}
              className="w-full border-2 border-black px-2.5 py-2 text-xs focus:outline-none focus:border-accent"
            />
          </div>

          {/* Single Primary Submit CTA */}
          <div className="lg:col-span-3 flex flex-col items-stretch">
            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleFinalizeSubmit}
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

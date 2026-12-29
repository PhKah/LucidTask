import React, { useEffect, useState } from 'react';
import { AlertTriangle, Snowflake, Truck, Package, Minus, X } from 'lucide-react';
import { CargoLotId, ResourceSlotId, TransportResource } from '../../types/mission';
import { LOGISTICS_COLDCHAIN_SCENARIO, violatesTemperature } from '../../registry/logistics_coldchain/scenario';

interface AssignedLotChip {
  lotId: CargoLotId;
  code: string;
  tons: number;
}

interface TruckSlotCardProps {
  resource: TransportResource;
  assignedLots: AssignedLotChip[];
  assignedTons: number;
  activeLotId: CargoLotId | null;
  activeLotHasRemaining: boolean;
  onAssignClick: (resourceId: ResourceSlotId) => void;
  onDropLot: (lotId: CargoLotId, resourceId: ResourceSlotId) => void;
  onDecrementLot: (lotId: CargoLotId, resourceId: ResourceSlotId) => void;
  onClearLot: (lotId: CargoLotId, resourceId: ResourceSlotId) => void;
}

/** Flat 2D minimalist SVG silhouette per slot category (Visual Design #3) */
const SlotIllustrationSvg: React.FC<{
  category: TransportResource['category'];
  is20ft: boolean;
  hasViolation: boolean;
}> = ({ category, is20ft, hasViolation }) => {
  const stroke = hasViolation ? '#c31833' : '#000000';
  const fill = hasViolation ? '#fef2f2' : '#f9f9f9';

  if (category === 'COLD_STORAGE') {
    return (
      <svg viewBox="0 0 64 32" className="w-12 h-6 flex-shrink-0" aria-hidden="true">
        <rect x="4" y="8" width="56" height="20" fill={fill} stroke={stroke} strokeWidth="2" />
        <polygon points="2,8 32,2 62,8" fill={stroke} />
        <line x1="20" y1="12" x2="20" y2="28" stroke={stroke} strokeWidth="1.5" />
        <line x1="44" y1="12" x2="44" y2="28" stroke={stroke} strokeWidth="1.5" />
      </svg>
    );
  }

  if (category === 'NEXT_DAY_STAGING') {
    return (
      <svg viewBox="0 0 64 32" className="w-12 h-6 flex-shrink-0" aria-hidden="true">
        <rect
          x="4"
          y="6"
          width="56"
          height="20"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <rect x="12" y="13" width="14" height="10" fill="#ffffff" stroke={stroke} strokeWidth="1.5" />
        <rect x="30" y="13" width="14" height="10" fill="#ffffff" stroke={stroke} strokeWidth="1.5" />
      </svg>
    );
  }

  // Flat 2D Truck / Van SVG
  return (
    <svg viewBox="0 0 72 32" className="w-14 h-6 flex-shrink-0" aria-hidden="true">
      <rect
        x="2"
        y="4"
        width={is20ft ? '46' : '38'}
        height="19"
        fill={fill}
        stroke={stroke}
        strokeWidth="2"
      />
      <path
        d={is20ft ? 'M48 10 H61 L68 17 V23 H48 Z' : 'M40 10 H54 L61 17 V23 H40 Z'}
        fill="#ffffff"
        stroke={stroke}
        strokeWidth="2"
      />
      <circle cx="15" cy="25" r="4" fill="#ffffff" stroke={stroke} strokeWidth="2" />
      <circle cx={is20ft ? '57' : '50'} cy="25" r="4" fill="#ffffff" stroke={stroke} strokeWidth="2" />
    </svg>
  );
};

export const TruckSlotCard: React.FC<TruckSlotCardProps> = ({
  resource,
  assignedLots,
  assignedTons,
  activeLotId,
  activeLotHasRemaining,
  onAssignClick,
  onDropLot,
  onDecrementLot,
  onClearLot,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const isOverloaded =
    resource.maxCapacityTons !== null && assignedTons > resource.maxCapacityTons;
  const overloadAmount =
    resource.maxCapacityTons !== null ? Math.max(0, assignedTons - resource.maxCapacityTons) : 0;

  const incompatible = LOGISTICS_COLDCHAIN_SCENARIO.lots.filter(lot =>
    assignedLots.some(item => item.lotId === lot.id && item.tons > 0) &&
    violatesTemperature(lot, resource)
  );
  const tempViolationLabel = incompatible.length
    ? 'SAI NHIỆT ĐỘ: ' + incompatible.map(lot =>
        `${lot.name} cần ${lot.tempRequirementLabel}, phần này được tính hỏng!`
      ).join(' ')
    : null;

  const { stagingHours, lots } = LOGISTICS_COLDCHAIN_SCENARIO;
  const timeRisk = resource.category === 'NEXT_DAY_STAGING' && lots.some(lot =>
    lot.shelfLifeHours !== undefined && lot.shelfLifeHours < stagingHours && assignedLots.some(item => item.lotId === lot.id && item.tons > 0)
  );
  const hasViolation = isOverloaded || Boolean(tempViolationLabel);

  // Trigger 200ms shake whenever a violation occurs or worsens
  useEffect(() => {
    if (!hasViolation) return;
    setIsShaking(true);
    const timer = setTimeout(() => setIsShaking(false), 220);
    return () => clearTimeout(timer);
  }, [hasViolation, assignedTons, tempViolationLabel]);

  const fillPercent =
    resource.maxCapacityTons !== null && resource.maxCapacityTons > 0
      ? Math.min(100, Math.round((assignedTons / resource.maxCapacityTons) * 100))
      : 0;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const draggedLot = e.dataTransfer.getData('text/plain') as CargoLotId;
    if (draggedLot === 'LOT_A' || draggedLot === 'LOT_B' || draggedLot === 'LOT_C') {
      onDropLot(draggedLot, resource.id);
    }
  };

  const borderClass = hasViolation
    ? 'border-live-red bg-red-50/40'
    : isDragOver
      ? 'border-accent bg-white ring-2 ring-accent'
      : activeLotId && activeLotHasRemaining
        ? 'border-black bg-white hover:border-accent'
        : 'border-black bg-white';

  return (
    <div
      data-guide="slot"
      data-testid={`truck-slot-${resource.id}`}
      data-violation={hasViolation ? 'true' : 'false'}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => onAssignClick(resource.id)}
      role="button"
      tabIndex={0}
      aria-label={`Xếp hàng vào ${resource.shortLabel}`}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target !== e.currentTarget) return;
          e.preventDefault();
          onAssignClick(resource.id);
        }
      }}
      className={`border-2 p-3 transition-colors cursor-pointer select-none flex flex-col justify-between gap-2 ${borderClass} ${
        isShaking ? 'fault-shake' : ''
      }`}
    >
      {/* Top Header: Flat 2D SVG + Name + Temp Pill */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <SlotIllustrationSvg
            category={resource.category}
            is20ft={resource.id === 'TRUCK_20FT'}
            hasViolation={hasViolation}
          />
          <div className="min-w-0">
            <div className="text-xs font-black uppercase text-black flex items-center gap-1">
              {resource.category === 'COLD_STORAGE' ? (
                <Snowflake className="w-3 h-3 text-black flex-shrink-0" />
              ) : resource.category === 'NEXT_DAY_STAGING' ? (
                <Package className="w-3 h-3 text-black flex-shrink-0" />
              ) : (
                <Truck className="w-3 h-3 text-black flex-shrink-0" />
              )}
              <span>{resource.shortLabel}</span>
            </div>
            <div className="text-xs tabular-nums text-muted-gray">
              {resource.departureTime} • {resource.tempRangeLabel}
              {resource.category !== 'NEXT_DAY_STAGING' && (
                <span className="block font-bold text-black">Đang vận hành {resource.category === 'COLD_STORAGE' ? '−18°C' : '+4°C'}</span>
              )}
              {resource.fixedCostVnd > 0 && ` • ${(resource.fixedCostVnd / 1_000_000).toLocaleString('vi-VN')} tr/xe`}
              {resource.costPerTonVnd > 0 && ` • ${(resource.costPerTonVnd / 1_000_000).toLocaleString('vi-VN')} tr/tấn`}
            </div>
          </div>
        </div>

        {/* Capacity Counter */}
        <span
          data-testid={`slot-tonnage-${resource.id}`}
          className={`tabular-nums text-xs font-black px-1.5 py-0.5 border flex-shrink-0 ${
            hasViolation
              ? 'bg-live-red text-white border-live-red'
              : assignedTons > 0
                ? 'bg-black text-white border-black'
                : 'bg-soft-gray text-black border-hairline'
          }`}
        >
          {resource.maxCapacityTons !== null
            ? `${assignedTons}/${resource.maxCapacityTons}t`
            : `${assignedTons}t`}
        </span>
      </div>

      {/* Smooth Load Bar (Motion #1) for bounded vehicles / cold storage */}
      {resource.maxCapacityTons !== null && (
        <div className="w-full h-2.5 bg-soft-gray border border-black overflow-hidden">
          <div
            className={`h-full bar-fill-smooth ${
              hasViolation
                ? 'bg-live-red'
                : fillPercent === 100
                  ? 'bg-black'
                  : 'bg-accent'
            }`}
            style={{ width: `${fillPercent}%` }}
          />
        </div>
      )}

      {/* Instant Limit / Temperature Violation Banner (Motion #2) */}
      {hasViolation && (
        <div
          role="alert"
          className="flex items-center gap-1.5 bg-live-red text-white px-2 py-1 text-xs font-black uppercase tracking-wide animate-pulse"
        >
          <AlertTriangle className="w-3 h-3 flex-shrink-0" />
          <span>
            {isOverloaded && `QUÁ TẢI +${overloadAmount} TẤN`}
            {isOverloaded && tempViolationLabel && ' • '}
            {tempViolationLabel}
          </span>
        </div>
      )}

      {timeRisk && (
        <div role="alert" className="border-l-4 border-accent bg-amber-100 p-2 text-xs text-amber-950">
          <strong>RỦI RO THỜI GIAN BẢO QUẢN</strong>
          <p>Dự kiến lưu bãi {stagingHours} giờ. Kiểm tra giới hạn của trái cây trong Sổ tay nghiệp vụ.</p>
        </div>
      )}

      {/* Assigned Cargo Chips (Click -1 or X to unload) */}
      <div className="min-h-[28px] flex flex-wrap items-center gap-1.5">
        {assignedLots.length === 0 ? (
          <span className="text-xs text-muted-gray">
            {activeLotId && activeLotHasRemaining
              ? 'Chạm hoặc thả lô hàng vào đây'
              : 'Chưa xếp hàng'}
          </span>
        ) : (
          assignedLots.map(chip => (
            <div
              data-guide="adjust"
              key={chip.lotId}
              onClick={e => e.stopPropagation()}
              className="inline-flex items-center bg-soft-gray border border-black text-xs tabular-nums font-bold text-black"
            >
              <span className="px-1.5 py-0.5">
                {chip.code}: {chip.tons}t
              </span>
              <button
                type="button"
                aria-label={`Bớt 1 tấn ${chip.code} khỏi ${resource.shortLabel}`}
                onClick={() => onDecrementLot(chip.lotId, resource.id)}
                className="px-2 py-2 border-l border-hairline hover:bg-accent hover:text-black"
              >
                <Minus className="w-3 h-3" />
              </button>
              <button
                type="button"
                aria-label={`Dỡ hết ${chip.code} khỏi ${resource.shortLabel}`}
                onClick={() => onClearLot(chip.lotId, resource.id)}
                className="px-2 py-2 border-l border-hairline hover:bg-live-red hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TruckSlotCard;

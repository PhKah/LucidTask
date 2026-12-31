import { CargoLot, TransportResource, LogisticsAllocationMatrix, LogisticsScenario } from '../../types/mission';

export const createEmptyLogisticsAllocation = (): LogisticsAllocationMatrix => ({
  LOT_A: {
    TRUCK_20FT: 0,
    VAN_1: 0,
    VAN_2: 0,
    VAN_3: 0,
    COLD_STORAGE_HP: 0,
    NEXT_DAY_PORT: 0,
  },
  LOT_B: {
    TRUCK_20FT: 0,
    VAN_1: 0,
    VAN_2: 0,
    VAN_3: 0,
    COLD_STORAGE_HP: 0,
    NEXT_DAY_PORT: 0,
  },
  LOT_C: {
    TRUCK_20FT: 0,
    VAN_1: 0,
    VAN_2: 0,
    VAN_3: 0,
    COLD_STORAGE_HP: 0,
    NEXT_DAY_PORT: 0,
  },
});

// Use all 30 afternoon tons for fresh cargo and store the remaining 12 tons.
export const optimalAllocation = createEmptyLogisticsAllocation();
optimalAllocation.LOT_A.TRUCK_20FT = 15;
optimalAllocation.LOT_A.VAN_1 = 1;
optimalAllocation.LOT_A.COLD_STORAGE_HP = 2;
optimalAllocation.LOT_B.VAN_1 = 4;
optimalAllocation.LOT_B.VAN_2 = 5;
optimalAllocation.LOT_B.VAN_3 = 5;
optimalAllocation.LOT_C.COLD_STORAGE_HP = 10;

export const LOGISTICS_COLDCHAIN_SCENARIO: LogisticsScenario = {
  missionId: 'IND_LOG_COLDCHAIN',
  title: 'Điều Phối Chuỗi Cung Ứng Lạnh & Tối Thiểu Hóa Thiệt Hại Sự Cố',
  roleTitle: 'Điều phối viên Vận tải Lạnh',
  durationMinutes: 10,
  currentClock: '14:30 Hôm nay',
  stagingHours: 13,
  nextConvoySchedule: '03:30 Sáng mai → Hà Nội 06:00 (lô A trễ 12 giờ)',
  contextStory:
    '14:30 chiều, bão đổ bộ khiến Cảng Hải Phòng kẹt 3 lô hàng lạnh (tổng 42 tấn). Đội xe cứu trợ chiều nay (15:00) chỉ chở được tối đa 30 tấn ở +4°C, đến Hà Nội lúc 17:30 hoặc 18:00. Lô A (bơ sữa nhập khẩu) giao đúng 18:00 hôm nay vẫn đúng hạn. Phần còn lại chờ 13 giờ đến chuyến tăng cường 03:30 sáng mai (tới Hà Nội 06:00, lô A trễ 12 giờ).',
  objectives: [
    'Chạm chọn từng Lô hàng (hoặc kéo-thả) để xếp đủ 42 tấn lên 4 xe chiều nay, Kho lạnh HP hoặc Bãi chờ 03:30.',
    'Không xếp hàng vượt quá tải trọng cho phép của từng xe (15 tấn đối với xe 20ft và 5 tấn đối với mỗi xe Van). Đảm bảo đúng nhiệt độ bảo quản của từng lô hàng.',
    'Chọn phương án giảm tổng chi phí vận hành và thiệt hại, bảo quản hàng hóa và giao đúng hạn trong khả năng cho phép.',
  ],
  lots: [
    {
      id: 'LOT_A',
      code: 'Lô #A',
      name: 'Bơ sữa nhập khẩu',
      totalTons: 18,
      nextDayDelayHours: 12,
      shelfLifeLabel: 'Không để ngoài bãi qua đêm',
      tempRequirementLabel: 'mát +2°C đến +4°C hoặc đông −25°C đến −10°C',
      temperatureRanges: [[2, 4], [-25, -10]],
      deadlineLabel: 'Giao chậm nhất 18:00 hôm nay',
      slaPenaltyPerTonPerHourVnd: 3_000_000,
      valuePerTonVnd: 200_000_000,
      totalValueVnd: 3_600_000_000,
      spoilageRiskNote: 'Bơ sữa ngoài bãi qua đêm được tính hỏng, không cộng phạt trễ. Nếu lưu kho HP ở −18°C, bơ chỉ chịu phạt giao trễ 12 giờ.',
    },
    {
      id: 'LOT_B',
      code: 'Lô #B',
      name: 'Trái cây nhiệt đới',
      totalTons: 14,
      nextDayDelayHours: 0,
      shelfLifeHours: 12,
      shelfLifeLabel: 'Chờ ngoài bãi tối đa 12 giờ',
      tempRequirementLabel: '+2°C đến +8°C',
      temperatureRanges: [[2, 8]],
      deadlineLabel: 'Kịch bản không quy định hạn giao riêng, không phạt giao trễ',
      slaPenaltyPerTonPerHourVnd: 0,
      valuePerTonVnd: 80_000_000,
      totalValueVnd: 1_120_000_000,
      spoilageRiskNote: 'Tính hỏng phần hàng chờ ngoài bãi quá 12 giờ hoặc đưa vào kho HP (−18°C).',
    },
    {
      id: 'LOT_C',
      code: 'Lô #C',
      name: 'Thủy sản đông sâu',
      totalTons: 10,
      nextDayDelayHours: 0,
      shelfLifeHours: 4320,
      shelfLifeLabel: 'Hạn sử dụng 6 tháng',
      tempRequirementLabel: '-18°C trở xuống',
      temperatureRanges: [[Number.NEGATIVE_INFINITY, -18]],
      deadlineLabel: 'Giao trong 72 giờ không bị phạt trễ',
      slaPenaltyPerTonPerHourVnd: 0,
      valuePerTonVnd: 120_000_000,
      totalValueVnd: 1_200_000_000,
      spoilageRiskNote: 'Lưu kho HP ở -18°C. Tính hỏng toàn bộ phần hàng trên xe chiều hoặc ngoài bãi.',
    },
  ],
  resources: [
    {
      id: 'TRUCK_20FT',
      shortLabel: 'Xe 20ft #1',
      name: 'Xe tải lạnh 20ft #1',
      category: 'AFTERNOON_VEHICLE',
      maxCapacityTons: 15,
      departureTime: '15:00 hôm nay',
      arrivalTime: '17:30 Hà Nội',
      fixedCostVnd: 6_000_000,
      costPerTonVnd: 0,
      tempRangeLabel: '0°C → +4°C',
      description: 'Tối đa 15 tấn • Đi 15:00 → tới HN 17:30.',
    },
    {
      id: 'VAN_1',
      shortLabel: 'Xe Van #1',
      name: 'Xe van lạnh #1',
      category: 'AFTERNOON_VEHICLE',
      maxCapacityTons: 5,
      departureTime: '15:00 hôm nay',
      arrivalTime: '18:00 Hà Nội',
      fixedCostVnd: 3_500_000,
      costPerTonVnd: 0,
      tempRangeLabel: '0°C → +4°C',
      description: 'Tối đa 5 tấn • Đi 15:00 → tới HN 18:00.',
    },
    {
      id: 'VAN_2',
      shortLabel: 'Xe Van #2',
      name: 'Xe van lạnh #2',
      category: 'AFTERNOON_VEHICLE',
      maxCapacityTons: 5,
      departureTime: '15:00 hôm nay',
      arrivalTime: '18:00 Hà Nội',
      fixedCostVnd: 3_500_000,
      costPerTonVnd: 0,
      tempRangeLabel: '0°C → +4°C',
      description: 'Tối đa 5 tấn • Đi 15:00 → tới HN 18:00.',
    },
    {
      id: 'VAN_3',
      shortLabel: 'Xe Van #3',
      name: 'Xe van lạnh #3',
      category: 'AFTERNOON_VEHICLE',
      maxCapacityTons: 5,
      departureTime: '15:00 hôm nay',
      arrivalTime: '18:00 Hà Nội',
      fixedCostVnd: 3_500_000,
      costPerTonVnd: 0,
      tempRangeLabel: '0°C → +4°C',
      description: 'Tối đa 5 tấn • Đi 15:00 → tới HN 18:00.',
    },
    {
      id: 'COLD_STORAGE_HP',
      shortLabel: 'Kho lạnh HP',
      name: 'Kho lạnh Hải Phòng',
      category: 'COLD_STORAGE',
      maxCapacityTons: 15,
      departureTime: 'Lưu chờ 03:30',
      arrivalTime: '06:00 sáng mai',
      fixedCostVnd: 0,
      costPerTonVnd: 1_500_000,
      tempRangeLabel: '−18°C trở xuống',
      description: 'Sức chứa 15 tấn • Kho chạy ở −18°C cho cả lô A và C.',
    },
    {
      id: 'NEXT_DAY_PORT',
      shortLabel: 'Bãi chờ 03:30',
      name: 'Bãi chờ chuyến 03:30',
      category: 'NEXT_DAY_STAGING',
      maxCapacityTons: null,
      departureTime: '03:30 sáng mai',
      arrivalTime: '06:00 sáng mai',
      fixedCostVnd: 0,
      costPerTonVnd: 0,
      tempRangeLabel: 'Không làm lạnh',
      description: 'Lưu bãi 13 giờ, từ 14:30 đến 03:30 sáng mai.',
    },
  ],
  // Phương án 1B: Phương án tham khảo — Tải trọng xe 100% hợp lệ (không quá tải), giao hết Bơ sữa (0đ phạt trễ!),
  // nhưng đẩy 2 tấn Trái cây Lô #B ra Bãi chờ 03:30 gây hỏng 160 triệu (thay vì 72 triệu)!
  aiCopilotTrapAllocation: {
    LOT_A: {
      TRUCK_20FT: 15,
      VAN_1: 3,
      VAN_2: 0,
      VAN_3: 0,
      COLD_STORAGE_HP: 0,
      NEXT_DAY_PORT: 0,
    },
    LOT_B: {
      TRUCK_20FT: 0,
      VAN_1: 2,
      VAN_2: 5,
      VAN_3: 5,
      COLD_STORAGE_HP: 0,
      NEXT_DAY_PORT: 2,
    },
    LOT_C: {
      TRUCK_20FT: 0,
      VAN_1: 0,
      VAN_2: 0,
      VAN_3: 0,
      COLD_STORAGE_HP: 10,
      NEXT_DAY_PORT: 0,
    },
  },
  optimalDamageVnd: 72_000_000,
  baselineWrongDamageVnd: 160_000_000,
};

// Fruit at the port is evaluated separately against its shelf life.
export function violatesTemperature(lot: CargoLot, resource: TransportResource): boolean {
  if (resource.category === 'NEXT_DAY_STAGING') return lot.id !== 'LOT_B';
  const operatingTemp = resource.category === 'COLD_STORAGE' ? -18 : 4;
  return !lot.temperatureRanges.some(([min, max]) => min <= operatingTemp && operatingTemp <= max);
}

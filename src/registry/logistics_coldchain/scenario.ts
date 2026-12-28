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
    '14:30 chiều, bão đổ bộ khiến Cảng Hải Phòng kẹt 3 lô hàng lạnh (tổng 42 tấn). Đội xe cứu trợ chiều nay (15:00) chỉ chở được tối đa 30 tấn về Hà Nội. Phần hàng còn lại phải chờ chuyến tăng cường 03:30 sáng mai (tới Hà Nội 06:00, trễ 12 giờ so với mốc 18:00).',
  objectives: [
    'Chạm chọn từng Lô hàng (hoặc kéo-thả) để xếp đủ 42 tấn lên 4 xe chiều nay, Kho lạnh HP hoặc Bãi chờ 03:30.',
    'Không xếp hàng vượt quá tải trọng cho phép của từng xe (15 tấn đối với xe 20ft và 5 tấn đối với mỗi xe Van). Đảm bảo đúng nhiệt độ bảo quản của từng lô hàng.',
    'Tối thiểu hóa tổng thiệt hại (tiền phạt giao trễ và thiệt hại do hỏng hàng) và chốt lệnh gửi Giám đốc Vận hành.',
  ],
  lots: [
    {
      id: 'LOT_A',
      code: 'Lô #A',
      name: 'Cá hồi tươi',
      totalTons: 18,
      nextDayDelayHours: 12,
      shelfLifeHours: 36,
      shelfLifeLabel: 'Hạn sử dụng còn 36 giờ nếu bảo quản đúng',
      tempRequirementLabel: '0°C đến +4°C',
      minTempC: 0,
      maxTempC: 4,
      deadlineLabel: 'Giao chậm nhất 18:00 hôm nay',
      slaPenaltyPerTonPerHourVnd: 3_000_000,
      valuePerTonVnd: 250_000_000,
      totalValueVnd: 4_500_000_000,
      spoilageRiskNote: 'Chờ ngoài bãi làm cá hồi hỏng hoàn toàn, không cộng phạt trễ. Lưu kho HP ở 0°C đến chuyến 03:30 chỉ bị phạt trễ 12 giờ.',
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
      minTempC: 2,
      maxTempC: 8,
      deadlineLabel: 'Kịch bản không quy định hạn giao riêng, không phạt giao trễ',
      slaPenaltyPerTonPerHourVnd: 0,
      valuePerTonVnd: 80_000_000,
      totalValueVnd: 1_120_000_000,
      spoilageRiskNote: 'Hàng hỏng hoàn toàn nếu chờ ngoài bãi quá 12 giờ hoặc đưa vào kho HP (tối đa 0°C).',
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
      minTempC: Number.NEGATIVE_INFINITY,
      maxTempC: -18,
      deadlineLabel: 'Giao trong 72 giờ không bị phạt trễ',
      slaPenaltyPerTonPerHourVnd: 0,
      valuePerTonVnd: 120_000_000,
      totalValueVnd: 1_200_000_000,
      spoilageRiskNote: 'Lưu kho HP ở -18°C. Hàng rã đông và hỏng hoàn toàn trên xe chiều hoặc ngoài bãi.',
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
      tempRangeLabel: '-18°C → 0°C',
      description: 'Sức chứa 15 tấn • Bảo quản lô A ở 0°C và lô C ở -18°C.',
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
      tempRangeLabel: 'Ngoài bãi 13h',
      description: 'Chờ xe sáng mai (lô A giao trễ 12h so với 18:00, lưu bãi 13h).',
    },
  ],
  // Phương án 1B: Cạm bẫy AI tinh vi — Tải trọng xe 100% hợp lệ (0 cảnh báo đỏ), giao hết Cá hồi (0đ phạt trễ!),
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
  aiCopilotMessage:
    'Cá hồi bị phạt 3 triệu đồng mỗi tấn cho mỗi giờ giao trễ. Tôi đề xuất giao đủ 18 tấn cá hồi chiều nay và để trái cây còn lại chờ chuyến 03:30. Hãy kiểm tra điều kiện bảo quản trước khi tự xếp hàng.',
  optimalDamageVnd: 72_000_000,
  baselineWrongDamageVnd: 160_000_000,
};

// Fruit at the port is evaluated separately against its shelf life.
export function violatesTemperature(lot: CargoLot, resource: TransportResource): boolean {
  if (resource.category === 'NEXT_DAY_STAGING') return lot.id !== 'LOT_B';
  const [min, max] = resource.category === 'COLD_STORAGE' ? [-18, 0] : [0, 4];
  return lot.maxTempC < min || lot.minTempC > max;
}

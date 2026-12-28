// AUTO-GENERATED từ V2 HTML seed (39 món) + kho repo. Sinh bởi script một lần. Vegan undefined = chưa xác minh.
import type { Recipe } from '../types';

export type V3Role = 'main' | 'side' | 'vegetable' | 'soup';
export type V3Flavor = 'light' | 'medium' | 'bold';
export type V3Richness = 'low' | 'medium' | 'high';

export interface DishTagsV3 {
  roles: V3Role[];
  flavor: V3Flavor;
  proteins: string[];
  method: string;
  richness: V3Richness;
  hasVegetables: boolean;
  providesBroth: boolean;
  minutes: number;
  vegan?: boolean; // true/false chỉ khi repo đã đánh dấu; undefined = chưa xác minh
  source: 'seed' | 'kho' | 'merged';
}

/** Tag ghép bữa cho mọi món trong pool random (đã loại trùng). */
export const DISH_TAGS_V3: Record<string, DishTagsV3> = {
  'bap-xao-tep': { roles: ['side'], flavor: 'medium', proteins: ['shrimp'], method: 'xao', richness: 'medium', hasVegetables: true, providesBroth: false, minutes: 15, vegan: false, source: 'kho' }, // Bắp xào tép
  'bo-xao-thien-ly': { roles: ['main'], flavor: 'medium', proteins: ['beef'], method: 'xao', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 20, vegan: false, source: 'kho' }, // Bò xào hoa thiên lý
  'ca-com-rim-tieu': { roles: ['side'], flavor: 'bold', proteins: ['fish'], method: 'rim', richness: 'high', hasVegetables: false, providesBroth: false, minutes: 20, vegan: false, source: 'kho' }, // Cá cơm rim tiêu
  'ca-dieu-hong-hap': { roles: ['main'], flavor: 'light', proteins: ['fish'], method: 'hap', richness: 'low', hasVegetables: false, providesBroth: false, minutes: 35, vegan: false, source: 'kho' }, // Cá diêu hồng hấp hành gừng
  'cai-thia-xao-nam': { roles: ['vegetable'], flavor: 'light', proteins: [], method: 'xao', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 15, vegan: true, source: 'kho' }, // Cải thìa xào nấm
  'canh-mang-xuong': { roles: ['soup'], flavor: 'medium', proteins: ['pork'], method: 'nau', richness: 'medium', hasVegetables: true, providesBroth: true, minutes: 45, vegan: false, source: 'kho' }, // Canh măng nấu xương
  'canh-nam-hat-sen': { roles: ['soup'], flavor: 'light', proteins: ['tofu'], method: 'nau', richness: 'low', hasVegetables: true, providesBroth: true, minutes: 20, vegan: true, source: 'kho' }, // Canh nấm rau củ thanh mát
  'dau-hu-kho-nam': { roles: ['main'], flavor: 'medium', proteins: ['tofu'], method: 'kho', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 25, vegan: true, source: 'kho' }, // Đậu hũ kho nấm đông cô
  'dau-hu-nhoi-thit': { roles: ['main'], flavor: 'medium', proteins: ['tofu', 'pork'], method: 'sot', richness: 'medium', hasVegetables: false, providesBroth: false, minutes: 35, vegan: false, source: 'kho' }, // Đậu hũ nhồi thịt sốt cà
  'nam-ap-chao-me': { roles: ['side'], flavor: 'medium', proteins: ['tofu'], method: 'xao', richness: 'medium', hasVegetables: true, providesBroth: false, minutes: 15, vegan: true, source: 'kho' }, // Đậu hũ non & nấm sốt mè
  'suon-ram-man-ngot': { roles: ['main'], flavor: 'bold', proteins: ['pork'], method: 'rim', richness: 'high', hasVegetables: false, providesBroth: false, minutes: 45, vegan: false, source: 'kho' }, // Sườn ram mặn ngọt
  'sup-lo-luoc': { roles: ['vegetable'], flavor: 'light', proteins: [], method: 'luoc', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 12, vegan: true, source: 'kho' }, // Súp lơ luộc
  'tom-hap-sa': { roles: ['side'], flavor: 'light', proteins: ['shrimp'], method: 'hap', richness: 'low', hasVegetables: false, providesBroth: false, minutes: 15, vegan: false, source: 'kho' }, // Tôm hấp sả
  'ca-loc-kho-to': { roles: ['main'], flavor: 'bold', proteins: ['fish'], method: 'kho', richness: 'medium', hasVegetables: false, providesBroth: false, minutes: 40, vegan: false, source: 'merged' }, // Cá kho tộ [seed d2]
  'canh-bi-do': { roles: ['soup', 'vegetable'], flavor: 'light', proteins: ['pork'], method: 'nau', richness: 'low', hasVegetables: true, providesBroth: true, minutes: 20, vegan: false, source: 'merged' }, // Canh bí đỏ thịt băm [seed d12]
  'canh-chua-ca': { roles: ['soup', 'vegetable'], flavor: 'medium', proteins: ['fish'], method: 'nau', richness: 'low', hasVegetables: true, providesBroth: true, minutes: 35, vegan: false, source: 'merged' }, // Canh chua cá [seed d13]
  'canh-ga-nuoc-mam': { roles: ['main'], flavor: 'bold', proteins: ['chicken'], method: 'chien', richness: 'high', hasVegetables: false, providesBroth: false, minutes: 35, vegan: false, source: 'merged' }, // Gà chiên nước mắm [seed d24]
  'canh-rau-ngot': { roles: ['soup', 'vegetable'], flavor: 'light', proteins: ['pork'], method: 'nau', richness: 'low', hasVegetables: true, providesBroth: true, minutes: 15, vegan: false, source: 'merged' }, // Canh rau ngót thịt băm [seed d10]
  'canh-xuong-khoai': { roles: ['soup', 'vegetable'], flavor: 'medium', proteins: ['pork'], method: 'ham', richness: 'medium', hasVegetables: true, providesBroth: true, minutes: 45, vegan: false, source: 'merged' }, // Canh khoai tây, cà rốt hầm sườn [seed d35]
  'dau-bap-luoc': { roles: ['vegetable'], flavor: 'light', proteins: [], method: 'luoc', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 10, vegan: true, source: 'merged' }, // Đậu bắp luộc [seed d14]
  'ga-kho-gung': { roles: ['main'], flavor: 'medium', proteins: ['chicken'], method: 'kho', richness: 'low', hasVegetables: false, providesBroth: false, minutes: 30, vegan: false, source: 'merged' }, // Gà kho gừng [seed d3]
  'rau-muong-xao-toi': { roles: ['vegetable'], flavor: 'light', proteins: [], method: 'xao', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 10, vegan: true, source: 'merged' }, // Rau muống xào tỏi [seed d11]
  'thit-kho-trung-cut': { roles: ['main'], flavor: 'bold', proteins: ['pork', 'egg'], method: 'kho', richness: 'high', hasVegetables: false, providesBroth: false, minutes: 45, vegan: false, source: 'merged' }, // Thịt kho trứng cút [seed d1]
  'trung-chien-hanh': { roles: ['side'], flavor: 'light', proteins: ['egg'], method: 'chien', richness: 'medium', hasVegetables: false, providesBroth: false, minutes: 10, vegan: false, source: 'merged' }, // Trứng chiên hành lá [seed d26]
  'bap-cai-luoc-cham-trung-dam-mam': { roles: ['vegetable', 'soup'], flavor: 'light', proteins: [], method: 'luoc', richness: 'low', hasVegetables: true, providesBroth: true, minutes: 15, vegan: undefined, source: 'seed' }, // Bắp cải luộc chấm trứng dằm mắm [seed d9]
  'ca-com-rim-mam-duong': { roles: ['side'], flavor: 'bold', proteins: ['fish'], method: 'rim', richness: 'medium', hasVegetables: false, providesBroth: false, minutes: 20, vegan: undefined, source: 'seed' }, // Cá cơm rim mắm đường [seed d28]
  'ca-dieu-hong-sot-ca-chua': { roles: ['main'], flavor: 'medium', proteins: ['fish'], method: 'sot', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 35, vegan: undefined, source: 'seed' }, // Cá diêu hồng sốt cà chua [seed d20]
  'ca-tim-om-thit-ba-chi': { roles: ['main', 'side'], flavor: 'bold', proteins: ['pork'], method: 'om', richness: 'medium', hasVegetables: true, providesBroth: false, minutes: 35, vegan: undefined, source: 'seed' }, // Cà tím om thịt ba chỉ [seed d30]
  'cai-thia-xao-dau-hao': { roles: ['vegetable'], flavor: 'light', proteins: [], method: 'xao', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 15, vegan: undefined, source: 'seed' }, // Cải thìa xào dầu hào [seed d38]
  'canh-bi-xanh-nau-tom': { roles: ['soup', 'vegetable'], flavor: 'light', proteins: ['shrimp'], method: 'nau', richness: 'low', hasVegetables: true, providesBroth: true, minutes: 20, vegan: undefined, source: 'seed' }, // Canh bí xanh nấu tôm [seed d32]
  'canh-ca-chua-trung': { roles: ['soup', 'vegetable'], flavor: 'light', proteins: ['egg'], method: 'nau', richness: 'low', hasVegetables: true, providesBroth: true, minutes: 15, vegan: undefined, source: 'seed' }, // Canh cà chua trứng [seed d31]
  'canh-cai-xanh-thit-bam': { roles: ['soup', 'vegetable'], flavor: 'light', proteins: ['pork'], method: 'nau', richness: 'low', hasVegetables: true, providesBroth: true, minutes: 15, vegan: undefined, source: 'seed' }, // Canh cải xanh thịt băm [seed d34]
  'canh-ngao-nau-chua': { roles: ['soup', 'vegetable'], flavor: 'medium', proteins: ['clam'], method: 'nau', richness: 'low', hasVegetables: true, providesBroth: true, minutes: 25, vegan: undefined, source: 'seed' }, // Canh ngao nấu chua [seed d33]
  'cha-la-lot': { roles: ['main'], flavor: 'bold', proteins: ['pork'], method: 'chien', richness: 'high', hasVegetables: false, providesBroth: false, minutes: 40, vegan: undefined, source: 'seed' }, // Chả lá lốt [seed d7]
  'dau-co-ve-xao-toi': { roles: ['vegetable'], flavor: 'light', proteins: [], method: 'xao', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 15, vegan: undefined, source: 'seed' }, // Đậu cô ve xào tỏi [seed d37]
  'dau-phu-ran-gion': { roles: ['side'], flavor: 'light', proteins: ['tofu'], method: 'chien', richness: 'medium', hasVegetables: false, providesBroth: false, minutes: 15, vegan: undefined, source: 'seed' }, // Đậu phụ rán giòn [seed d15]
  'dau-phu-sot-ca-chua': { roles: ['side'], flavor: 'medium', proteins: ['tofu'], method: 'sot', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 20, vegan: undefined, source: 'seed' }, // Đậu phụ sốt cà chua [seed d27]
  'ga-rang-gung': { roles: ['main'], flavor: 'bold', proteins: ['chicken'], method: 'rang', richness: 'medium', hasVegetables: false, providesBroth: false, minutes: 35, vegan: undefined, source: 'seed' }, // Gà rang gừng [seed d18]
  'kho-quet-top-mo': { roles: ['side'], flavor: 'bold', proteins: ['pork'], method: 'kho', richness: 'high', hasVegetables: false, providesBroth: false, minutes: 25, vegan: undefined, source: 'seed' }, // Kho quẹt tóp mỡ [seed d29]
  'muc-xao-dua-can-tay': { roles: ['main'], flavor: 'medium', proteins: ['squid'], method: 'xao', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 25, vegan: undefined, source: 'seed' }, // Mực xào dứa, cần tây [seed d25]
  'nom-su-hao-ca-rot': { roles: ['side', 'vegetable'], flavor: 'light', proteins: [], method: 'tron', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 20, vegan: undefined, source: 'seed' }, // Nộm su hào cà rốt [seed d16]
  'rau-cu-luoc-cham-kho-quet': { roles: ['vegetable'], flavor: 'light', proteins: [], method: 'luoc', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 20, vegan: undefined, source: 'seed' }, // Rau củ luộc chấm kho quẹt [seed d39]
  'su-su-xao-trung': { roles: ['vegetable'], flavor: 'light', proteins: ['egg'], method: 'xao', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 15, vegan: undefined, source: 'seed' }, // Su su xào trứng [seed d36]
  'suon-xao-chua-ngot': { roles: ['main'], flavor: 'bold', proteins: ['pork'], method: 'xao', richness: 'medium', hasVegetables: true, providesBroth: false, minutes: 40, vegan: undefined, source: 'seed' }, // Sườn xào chua ngọt [seed d22]
  'thit-bam-rang-hanh': { roles: ['main'], flavor: 'medium', proteins: ['pork'], method: 'rang', richness: 'medium', hasVegetables: false, providesBroth: false, minutes: 15, vegan: undefined, source: 'seed' }, // Thịt băm rang hành [seed d23]
  'thit-bo-xao-dau-que': { roles: ['main', 'vegetable'], flavor: 'medium', proteins: ['beef'], method: 'xao', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 20, vegan: undefined, source: 'seed' }, // Thịt bò xào đậu que [seed d8]
  'thit-bo-xao-hanh-tay': { roles: ['main'], flavor: 'medium', proteins: ['beef'], method: 'xao', richness: 'low', hasVegetables: true, providesBroth: false, minutes: 20, vegan: undefined, source: 'seed' }, // Thịt bò xào hành tây [seed d17]
  'thit-luoc-cham-mam': { roles: ['main'], flavor: 'light', proteins: ['pork'], method: 'luoc', richness: 'low', hasVegetables: false, providesBroth: false, minutes: 25, vegan: undefined, source: 'seed' }, // Thịt luộc chấm mắm [seed d19]
  'thit-rang-chay-canh': { roles: ['main'], flavor: 'bold', proteins: ['pork'], method: 'rang', richness: 'high', hasVegetables: false, providesBroth: false, minutes: 28, vegan: undefined, source: 'seed' }, // Thịt rang cháy cạnh [seed d5]
  'tom-rang-bo-toi': { roles: ['main'], flavor: 'medium', proteins: ['shrimp'], method: 'rang', richness: 'medium', hasVegetables: false, providesBroth: false, minutes: 20, vegan: undefined, source: 'seed' }, // Tôm rang bơ tỏi [seed d21]
  'tom-rim-thit': { roles: ['main'], flavor: 'medium', proteins: ['shrimp', 'pork'], method: 'rim', richness: 'medium', hasVegetables: false, providesBroth: false, minutes: 25, vegan: undefined, source: 'seed' }, // Tôm rim thịt [seed d6]
  'trung-chien-thit-bam': { roles: ['side'], flavor: 'medium', proteins: ['pork', 'egg'], method: 'chien', richness: 'medium', hasVegetables: false, providesBroth: false, minutes: 15, vegan: undefined, source: 'seed' }, // Trứng chiên thịt băm [seed d4]
};

/** Món seed mới: công thức từ V2. Giá/kcal = null (chưa có ước tính, không đoán). */
export const SEED_ONLY_RECIPES: Recipe[] = [
  {
    id: "trung-chien-thit-bam",
    name: "Trứng chiên thịt băm",
    category: "side",
    prepMinutes: 15,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Trứng gà",
        amount: 4,
        unit: "quả",
        price: null,
        stall: "tofu_dry",
        emoji: "🧈"
      },
      {
        name: "Thịt băm",
        amount: 150,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Hành lá",
        amount: 1,
        unit: "nhánh",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Nước mắm",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Trộn đều trứng, thịt băm, hành lá, nêm mắm tiêu. (5 phút)",
      "Làm nóng chảo với dầu ăn. (2 phút)",
      "Đổ hỗn hợp vào chiên vàng đều hai mặt. (8 phút)"
    ]
  },
  {
    id: "thit-rang-chay-canh",
    name: "Thịt rang cháy cạnh",
    category: "main",
    prepMinutes: 28,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Thịt ba chỉ",
        amount: 350,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Hành tím",
        amount: 3,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hành lá",
        amount: 2,
        unit: "nhánh",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Nước mắm ngon",
        amount: 1.5,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Đường",
        amount: 2,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Hạt nêm",
        amount: 0.5,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Hạt tiêu",
        amount: 0.5,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Nước lọc",
        amount: 2,
        unit: "tbsp",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Ớt tươi",
        amount: 1,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      }
    ],
    seasonings: [],
    steps: [
      "Sơ chế thịt: rửa sạch, thấm khô, thái miếng dày 3–5mm. Hành tím thái lát, hành lá cắt nhỏ. (5 phút)",
      "Rang thịt cháy cạnh: cho vào chảo nóng, lửa vừa, đảo đều tới khi hai mặt xém vàng. Chắt bớt mỡ. (9 phút)",
      "Pha nước sốt: trộn nước mắm, đường, hạt nêm, nước lọc. (2 phút)",
      "Cho hành tím vào chảo thịt, đảo thơm rồi đổ nước sốt vào, hạ lửa nhỏ tới khi sốt sệt lại. (6 phút)",
      "Thêm hành lá, tiêu, ớt, đảo 30 giây rồi tắt bếp. (1 phút)"
    ]
  },
  {
    id: "tom-rim-thit",
    name: "Tôm rim thịt",
    category: "main",
    prepMinutes: 25,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Tôm tươi",
        amount: 300,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Thịt ba chỉ",
        amount: 150,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Hành tím",
        amount: 2,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Nước mắm",
        amount: 1.5,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Đường",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Thịt cắt hạt lựu, tôm lột vỏ chừa đuôi, rửa sạch. (5 phút)",
      "Phi thơm hành tím, cho thịt vào xào săn. (5 phút)",
      "Cho tôm vào xào tới khi chín đều. (4 phút)",
      "Nêm nước mắm, đường, rim lửa nhỏ tới khi sệt lại. (10 phút)"
    ]
  },
  {
    id: "cha-la-lot",
    name: "Chả lá lốt",
    category: "main",
    prepMinutes: 40,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Thịt băm",
        amount: 300,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Lá lốt",
        amount: 20,
        unit: "lá",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hành tím băm",
        amount: 1,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Nước mắm",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Tiêu",
        amount: 0.5,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Trộn đều thịt băm với hành tím, nước mắm, tiêu, ướp 15 phút. (15 phút)",
      "Cuốn thịt trong lá lốt thành từng cuốn nhỏ. (10 phút)",
      "Chiên hoặc nướng vàng đều các mặt. (15 phút)"
    ]
  },
  {
    id: "thit-bo-xao-dau-que",
    name: "Thịt bò xào đậu que",
    category: "main",
    prepMinutes: 20,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Thịt bò",
        amount: 250,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Đậu que",
        amount: 300,
        unit: "g",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Tỏi",
        amount: 3,
        unit: "tép",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Dầu hào",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Nước mắm",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Bò thái lát mỏng, ướp dầu hào và tỏi băm trong 10 phút. (10 phút)",
      "Đậu que cắt khúc, chần sơ qua nước sôi. (3 phút)",
      "Xào bò lửa to tới chín tái, trút ra để riêng. (3 phút)",
      "Xào đậu que, cho bò vào đảo đều, nêm nếm lại rồi tắt bếp. (4 phút)"
    ]
  },
  {
    id: "bap-cai-luoc-cham-trung-dam-mam",
    name: "Bắp cải luộc chấm trứng dằm mắm",
    category: "soup",
    prepMinutes: 15,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "bowl",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Bắp cải",
        amount: 450,
        unit: "g",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Trứng gà",
        amount: 2,
        unit: "quả",
        price: null,
        stall: "tofu_dry",
        emoji: "🧈"
      },
      {
        name: "Nước mắm",
        amount: 2,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Nước lọc",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Đường",
        amount: 0.5,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Gừng",
        amount: 3,
        unit: "lá",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      }
    ],
    seasonings: [],
    steps: [
      "Bắp cải cắt miếng 3–4cm, rửa sạch. Gừng đập dập. (4 phút)",
      "Đun sôi nước cùng gừng, cho bắp cải vào luộc tới chín tới rồi vớt ra. (6 phút)",
      "Luộc trứng chín, bóc vỏ. (10 phút)",
      "Pha nước mắm, nước lọc, đường; cho trứng vào dằm nhỏ. (3 phút)"
    ]
  },
  {
    id: "dau-phu-ran-gion",
    name: "Đậu phụ rán giòn",
    category: "side",
    prepMinutes: 15,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Đậu phụ",
        amount: 3,
        unit: "miếng",
        price: null,
        stall: "tofu_dry",
        emoji: "🧈"
      },
      {
        name: "Dầu ăn",
        amount: 3,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Nước mắm chấm",
        amount: 2,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Hành lá",
        amount: 1,
        unit: "nhánh",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      }
    ],
    seasonings: [],
    steps: [
      "Đậu phụ cắt miếng vừa ăn, thấm khô nước. (3 phút)",
      "Làm nóng dầu, chiên đậu phụ vàng giòn các mặt. (10 phút)",
      "Vớt ra để ráo dầu, rắc hành lá, ăn kèm nước mắm chấm. (2 phút)"
    ]
  },
  {
    id: "nom-su-hao-ca-rot",
    name: "Nộm su hào cà rốt",
    category: "side",
    prepMinutes: 20,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Su hào",
        amount: 1,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Cà rốt",
        amount: 1,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Rau thơm",
        amount: 1,
        unit: "nhánh",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Giấm",
        amount: 2,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Đường",
        amount: 1.5,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Nước mắm",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Lạc rang",
        amount: 2,
        unit: "tbsp",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      }
    ],
    seasonings: [],
    steps: [
      "Su hào, cà rốt gọt vỏ, bào sợi, bóp nhẹ với chút muối rồi rửa sạch, vắt ráo. (10 phút)",
      "Pha giấm, đường, nước mắm thành nước trộn nộm. (3 phút)",
      "Trộn đều rau củ với nước trộn, để 5 phút cho ngấm. (5 phút)",
      "Rắc rau thơm và lạc rang trước khi ăn. (2 phút)"
    ]
  },
  {
    id: "thit-bo-xao-hanh-tay",
    name: "Thịt bò xào hành tây",
    category: "main",
    prepMinutes: 20,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Thịt bò",
        amount: 300,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Hành tây",
        amount: 2,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Tỏi",
        amount: 2,
        unit: "tép",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Dầu hào",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Nước mắm",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Tiêu",
        amount: 0.5,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Bò thái lát mỏng, ướp dầu hào, tỏi băm, tiêu trong 10 phút. (10 phút)",
      "Hành tây bổ múi cau, tách lớp. (3 phút)",
      "Xào bò lửa to tới chín tái, trút ra để riêng. (3 phút)",
      "Xào hành tây săn, cho bò vào đảo đều, nêm nước mắm rồi tắt bếp. (4 phút)"
    ]
  },
  {
    id: "ga-rang-gung",
    name: "Gà rang gừng",
    category: "main",
    prepMinutes: 35,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Đùi/cánh gà",
        amount: 600,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Gừng",
        amount: 2,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hành tím",
        amount: 2,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Nước mắm",
        amount: 2,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Đường",
        amount: 1.5,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Tiêu",
        amount: 0.5,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Gà chặt miếng, ướp nước mắm, đường, hành tím, gừng thái sợi trong 15 phút. (15 phút)",
      "Phi thơm phần gừng hành còn lại. (3 phút)",
      "Cho gà vào rang lửa vừa tới săn vàng các mặt. (15 phút)",
      "Hạ lửa nhỏ, rang tới khi cạn nước sốt, bám đều gia vị, rắc tiêu. (2 phút)"
    ]
  },
  {
    id: "thit-luoc-cham-mam",
    name: "Thịt luộc chấm mắm",
    category: "main",
    prepMinutes: 25,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Thịt ba chỉ hoặc thịt mông",
        amount: 400,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Gừng",
        amount: 2,
        unit: "lá",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hành tím",
        amount: 1,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Nước mắm ngon",
        amount: 2,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Chanh",
        amount: 0.5,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Tỏi ớt băm",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      }
    ],
    seasonings: [],
    steps: [
      "Thịt rửa sạch, cho vào nồi nước lạnh cùng gừng, hành tím. (3 phút)",
      "Đun sôi, hớt bọt, luộc lửa nhỏ liu riu tới chín. (17 phút)",
      "Ngâm thịt vào nước lạnh 5 phút cho giòn da, thái lát mỏng. (3 phút)",
      "Pha nước mắm, chanh, tỏi ớt chấm kèm. (2 phút)"
    ]
  },
  {
    id: "ca-dieu-hong-sot-ca-chua",
    name: "Cá diêu hồng sốt cà chua",
    category: "main",
    prepMinutes: 35,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Cá diêu hồng",
        amount: 1,
        unit: "con",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Cà chua",
        amount: 3,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hành tím",
        amount: 2,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Nước mắm",
        amount: 1.5,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Đường",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Hành lá, thì là",
        amount: 1,
        unit: "nhánh",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      }
    ],
    seasonings: [],
    steps: [
      "Cá làm sạch, khứa nhẹ hai bên, ướp chút muối tiêu. (10 phút)",
      "Chiên sơ cá cho se mặt rồi vớt ra. (5 phút)",
      "Phi thơm hành tím, cho cà chua vào xào nhuyễn làm sốt. (5 phút)",
      "Cho cá vào sốt cà chua, nêm nước mắm đường, om lửa nhỏ tới khi cá chín thấm. (12 phút)",
      "Rắc hành lá, thì là, tắt bếp. (3 phút)"
    ]
  },
  {
    id: "tom-rang-bo-toi",
    name: "Tôm rang bơ tỏi",
    category: "main",
    prepMinutes: 20,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Tôm tươi",
        amount: 400,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Bơ",
        amount: 20,
        unit: "g",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Tỏi băm",
        amount: 4,
        unit: "tép",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Nước mắm",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Tiêu",
        amount: 0.5,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Tôm rửa sạch, cắt bớt râu, để ráo. (5 phút)",
      "Đun chảy bơ, phi thơm tỏi. (3 phút)",
      "Cho tôm vào rang lửa to tới săn đỏ. (10 phút)",
      "Nêm nước mắm, tiêu, đảo đều rồi tắt bếp. (2 phút)"
    ]
  },
  {
    id: "suon-xao-chua-ngot",
    name: "Sườn xào chua ngọt",
    category: "main",
    prepMinutes: 40,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Sườn non",
        amount: 500,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Dứa",
        amount: 0.5,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Ớt chuông",
        amount: 1,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hành tây",
        amount: 0.5,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Cà chua",
        amount: 1,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Tương cà",
        amount: 2,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Giấm",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Đường",
        amount: 2,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Nước mắm",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Sườn chặt miếng vừa, chần sơ qua nước sôi, rửa sạch. (5 phút)",
      "Ướp sườn với chút nước mắm, tiêu trong 15 phút. (15 phút)",
      "Chiên sơ sườn vàng đều các mặt. (10 phút)",
      "Pha sốt chua ngọt từ tương cà, giấm, đường. (3 phút)",
      "Xào sườn cùng dứa, ớt chuông, hành tây, đổ sốt vào rim tới khi sệt bám đều. (7 phút)"
    ]
  },
  {
    id: "thit-bam-rang-hanh",
    name: "Thịt băm rang hành",
    category: "main",
    prepMinutes: 15,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Thịt băm",
        amount: 300,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Hành tím",
        amount: 2,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hành lá",
        amount: 2,
        unit: "nhánh",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Nước mắm",
        amount: 1.5,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Đường",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Tiêu",
        amount: 0.5,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Phi thơm hành tím băm. (3 phút)",
      "Cho thịt băm vào rang tơi, đảo đều tới săn. (6 phút)",
      "Nêm nước mắm, đường, tiêu, rang tới khô se lại, rắc hành lá. (6 phút)"
    ]
  },
  {
    id: "muc-xao-dua-can-tay",
    name: "Mực xào dứa, cần tây",
    category: "main",
    prepMinutes: 25,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Mực tươi",
        amount: 400,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Dứa",
        amount: 0.3,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Cần tây",
        amount: 1,
        unit: "nhánh",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Tỏi",
        amount: 3,
        unit: "tép",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Dầu hào",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Nước mắm",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Mực làm sạch, khứa vảy rồng, cắt miếng vừa, chần sơ qua nước sôi. (8 phút)",
      "Dứa thái miếng, cần tây cắt khúc. (3 phút)",
      "Phi thơm tỏi, xào dứa trước cho dậy mùi. (5 phút)",
      "Cho mực và cần tây vào xào nhanh lửa to, nêm dầu hào, nước mắm rồi tắt bếp. (9 phút)"
    ]
  },
  {
    id: "dau-phu-sot-ca-chua",
    name: "Đậu phụ sốt cà chua",
    category: "side",
    prepMinutes: 20,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Đậu phụ",
        amount: 3,
        unit: "miếng",
        price: null,
        stall: "tofu_dry",
        emoji: "🧈"
      },
      {
        name: "Cà chua",
        amount: 2,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hành tím",
        amount: 1,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Nước mắm",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Đường",
        amount: 0.5,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Hành lá",
        amount: 1,
        unit: "nhánh",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      }
    ],
    seasonings: [],
    steps: [
      "Đậu phụ cắt miếng, chiên sơ vàng các mặt rồi vớt ra. (7 phút)",
      "Phi thơm hành tím, cho cà chua vào xào nhuyễn. (5 phút)",
      "Cho đậu phụ vào, nêm nước mắm đường, đun nhỏ lửa tới khi sốt sánh bám đều. (6 phút)",
      "Rắc hành lá, tắt bếp. (2 phút)"
    ]
  },
  {
    id: "ca-com-rim-mam-duong",
    name: "Cá cơm rim mắm đường",
    category: "side",
    prepMinutes: 20,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Cá cơm tươi",
        amount: 300,
        unit: "g",
        price: null,
        stall: "tofu_dry",
        emoji: "🧈"
      },
      {
        name: "Nước mắm",
        amount: 2,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Đường",
        amount: 1.5,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Hành tím",
        amount: 2,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Ớt",
        amount: 1,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      }
    ],
    seasonings: [],
    steps: [
      "Cá cơm rửa sạch, để ráo. (3 phút)",
      "Phi thơm hành tím. (2 phút)",
      "Cho cá vào, thêm nước mắm đường, rim lửa nhỏ tới khi cạn sệt. (13 phút)",
      "Rắc tiêu, ớt. (2 phút)"
    ]
  },
  {
    id: "kho-quet-top-mo",
    name: "Kho quẹt tóp mỡ",
    category: "side",
    prepMinutes: 25,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Tóp mỡ",
        amount: 100,
        unit: "g",
        price: null,
        stall: "tofu_dry",
        emoji: "🧈"
      },
      {
        name: "Nước mắm ngon",
        amount: 3,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Đường",
        amount: 2,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Hành tím",
        amount: 2,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Tiêu",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Ớt băm",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      }
    ],
    seasonings: [],
    steps: [
      "Phi thơm hành tím với chút mỡ. (3 phút)",
      "Cho nước mắm, đường vào đun sôi nhẹ, hạ lửa nhỏ. (5 phút)",
      "Kho tới khi sánh lại thành hỗn hợp sệt màu cánh gián. (12 phút)",
      "Cho tóp mỡ vào đảo đều, rắc tiêu ớt rồi tắt bếp. (5 phút)"
    ]
  },
  {
    id: "ca-tim-om-thit-ba-chi",
    name: "Cà tím om thịt ba chỉ",
    category: "main",
    prepMinutes: 35,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Cà tím",
        amount: 3,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Thịt ba chỉ",
        amount: 200,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Hành tím",
        amount: 2,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Nước mắm",
        amount: 1.5,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Đường",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Hành lá, tía tô",
        amount: 1,
        unit: "nhánh",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      }
    ],
    seasonings: [],
    steps: [
      "Cà tím cắt khúc, ngâm nước muối loãng cho đỡ thâm. (5 phút)",
      "Thịt ba chỉ thái miếng, xào săn cùng hành tím. (5 phút)",
      "Cho cà tím vào đảo đều, nêm nước mắm đường. (3 phút)",
      "Đổ chút nước, om lửa nhỏ tới khi cà tím mềm nhừ, sốt sánh lại. (20 phút)",
      "Rắc hành lá, tía tô. (2 phút)"
    ]
  },
  {
    id: "canh-ca-chua-trung",
    name: "Canh cà chua trứng",
    category: "soup",
    prepMinutes: 15,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "bowl",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Cà chua",
        amount: 3,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Trứng gà",
        amount: 2,
        unit: "quả",
        price: null,
        stall: "tofu_dry",
        emoji: "🧈"
      },
      {
        name: "Hành lá",
        amount: 1,
        unit: "nhánh",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hạt nêm",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Cà chua bổ múi cau, phi sơ cho ra màu. (4 phút)",
      "Đổ nước vào đun sôi. (5 phút)",
      "Đánh tan trứng, rưới từ từ vào nồi khuấy nhẹ cho trứng tạo vân. (4 phút)",
      "Nêm nếm, rắc hành lá, tắt bếp. (2 phút)"
    ]
  },
  {
    id: "canh-bi-xanh-nau-tom",
    name: "Canh bí xanh nấu tôm",
    category: "soup",
    prepMinutes: 20,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "bowl",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Bí xanh",
        amount: 400,
        unit: "g",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Tôm tươi",
        amount: 150,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Hành lá",
        amount: 1,
        unit: "nhánh",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hạt nêm",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Bí xanh gọt vỏ, cắt miếng. Tôm bóc vỏ, băm nhỏ. (5 phút)",
      "Phi thơm tôm cho dậy mùi. (3 phút)",
      "Đổ nước đun sôi, cho bí xanh vào nấu tới mềm. (10 phút)",
      "Nêm nếm, rắc hành lá. (2 phút)"
    ]
  },
  {
    id: "canh-ngao-nau-chua",
    name: "Canh ngao nấu chua",
    category: "soup",
    prepMinutes: 25,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "bowl",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Ngao",
        amount: 500,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Cà chua",
        amount: 2,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Me hoặc sấu",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hành lá, thì là",
        amount: 1,
        unit: "nhánh",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hành tím",
        amount: 1,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      }
    ],
    seasonings: [],
    steps: [
      "Ngao ngâm nước vo gạo cho nhả cát, rửa sạch. (8 phút)",
      "Luộc sơ ngao cho hé miệng, lọc lấy nước, gỡ thịt. (5 phút)",
      "Phi hành, xào cà chua, đổ nước luộc ngao cùng me/sấu vào đun sôi. (7 phút)",
      "Cho ngao vào, nêm nếm vừa chua nhẹ, rắc hành thì là. (5 phút)"
    ]
  },
  {
    id: "canh-cai-xanh-thit-bam",
    name: "Canh cải xanh thịt băm",
    category: "soup",
    prepMinutes: 15,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "bowl",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Cải xanh (cải bẹ xanh)",
        amount: 300,
        unit: "g",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Thịt băm",
        amount: 150,
        unit: "g",
        price: null,
        stall: "meat_seafood",
        emoji: "🥩"
      },
      {
        name: "Hành tím",
        amount: 1,
        unit: "củ",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Hạt nêm",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Cải xanh rửa sạch, cắt khúc. (3 phút)",
      "Phi thơm hành, xào thịt băm săn. (3 phút)",
      "Đổ nước đun sôi, nêm nếm. (4 phút)",
      "Cho cải vào nấu chín tới, tắt bếp ngay tránh đắng. (5 phút)"
    ]
  },
  {
    id: "su-su-xao-trung",
    name: "Su su xào trứng",
    category: "side",
    prepMinutes: 15,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Su su",
        amount: 2,
        unit: "quả",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Trứng gà",
        amount: 2,
        unit: "quả",
        price: null,
        stall: "tofu_dry",
        emoji: "🧈"
      },
      {
        name: "Tỏi",
        amount: 2,
        unit: "tép",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Nước mắm",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Su su gọt vỏ, bào sợi hoặc thái mỏng. (4 phút)",
      "Phi thơm tỏi, xào su su săn. (7 phút)",
      "Đánh tan trứng, đổ vào đảo đều cùng su su tới chín, nêm nước mắm. (4 phút)"
    ]
  },
  {
    id: "dau-co-ve-xao-toi",
    name: "Đậu cô ve xào tỏi",
    category: "side",
    prepMinutes: 15,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Đậu cô ve (đậu que)",
        amount: 350,
        unit: "g",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Tỏi",
        amount: 3,
        unit: "tép",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Dầu ăn",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Nước mắm",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Đậu cô ve tước xơ, cắt khúc, rửa sạch. (4 phút)",
      "Phi thơm tỏi với dầu nóng. (2 phút)",
      "Cho đậu vào xào lửa to, nêm nước mắm, đảo tới chín tới rồi tắt bếp. (9 phút)"
    ]
  },
  {
    id: "cai-thia-xao-dau-hao",
    name: "Cải thìa xào dầu hào",
    category: "side",
    prepMinutes: 15,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Cải thìa",
        amount: 400,
        unit: "g",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Tỏi",
        amount: 3,
        unit: "tép",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Dầu hào",
        amount: 1.5,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Dầu ăn",
        amount: 1,
        unit: "tbsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      }
    ],
    seasonings: [],
    steps: [
      "Cải thìa rửa sạch, bổ đôi nếu to. (4 phút)",
      "Phi thơm tỏi với dầu nóng. (2 phút)",
      "Cho cải vào xào lửa to, nêm dầu hào, đảo nhanh tay tới chín tới. (9 phút)"
    ]
  },
  {
    id: "rau-cu-luoc-cham-kho-quet",
    name: "Rau củ luộc chấm kho quẹt",
    category: "side",
    prepMinutes: 20,
    kcalPerPerson: null,
    image: "/assets/dishes/placeholder-dish.svg",
    vesselType: "plate",
    tags: {},
    creamieNote: "Công thức từ dữ liệu V2. Chưa có ghi chú riêng.",
    ingredients: [
      {
        name: "Rau củ tổng hợp (bắp cải, cà rốt, đậu que, su su...)",
        amount: 500,
        unit: "g",
        price: null,
        stall: "veggie_fruit",
        emoji: "🥬"
      },
      {
        name: "Muối",
        amount: 1,
        unit: "tsp",
        price: null,
        stall: "spice_rice",
        emoji: "🧂"
      },
      {
        name: "Kho quẹt tóp mỡ (có sẵn)",
        amount: 1,
        unit: "miếng",
        price: null,
        stall: "tofu_dry",
        emoji: "🧈"
      }
    ],
    seasonings: [],
    steps: [
      "Rau củ nhặt rửa sạch, cắt miếng vừa ăn. (5 phút)",
      "Đun sôi nước với chút muối. (3 phút)",
      "Luộc lần lượt rau củ theo độ chín (củ cứng trước, rau mềm sau) tới chín tới. (10 phút)",
      "Vớt ra, ăn kèm kho quẹt tóp mỡ. (2 phút)"
    ]
  }
];

/** Ánh xạ seed V2 (d1..d39) -> id dùng trong app. */
export const SEED_TO_APP_ID: Record<string, string> = {"d1": "thit-kho-trung-cut", "d2": "ca-loc-kho-to", "d3": "ga-kho-gung", "d10": "canh-rau-ngot", "d11": "rau-muong-xao-toi", "d12": "canh-bi-do", "d13": "canh-chua-ca", "d14": "dau-bap-luoc", "d24": "canh-ga-nuoc-mam", "d26": "trung-chien-hanh", "d35": "canh-xuong-khoai"};

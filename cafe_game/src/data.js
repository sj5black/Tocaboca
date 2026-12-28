// 메뉴, 업그레이드, 가격 등 밸런스 숫자는 전부 여기에 있습니다.
// cook: bake(오븐 타이밍) / pour(눈금까지 따르기) / mix(휘젓기)
// area: 토핑을 올릴 수 있는 타원 [중심x, 중심y, 반지름x, 반지름y]
// kind: 상점에서 나누는 종류
// cost: 예전에 메뉴를 사서 배우던 값. 지금은 모든 메뉴를 처음부터 팔고, 예전 저장의 환불에만 씁니다
export const KINDS = { drink: '음료', cake: '케이크', macaron: '마카롱·쿠키', bread: '빵·구움과자', ice: '빙수·푸딩' };
const GLASS = [60, 66, 19, 32], SLICE = [62, 51, 27, 8], MUG = [58, 45, 23, 7];
export const RECIPES = {
  // 음료
  lemonade: { kind: 'drink', name: '레몬 에이드', price: 3200, cost: 0, ing: ['lemon', 'soda', 'ice'], cook: 'pour', liquid: '#ffe15c', area: GLASS },
  latte: { kind: 'drink', name: '카페라떼', price: 4000, cost: 9000, ing: ['coffee', 'milk', 'sugar'], cook: 'pour', liquid: '#c99468', area: MUG },
  peachtea: { kind: 'drink', name: '복숭아 아이스티', price: 4200, cost: 10000, ing: ['peach', 'tea', 'ice'], cook: 'pour', liquid: '#ffb877', area: GLASS },
  strawlatte: { kind: 'drink', name: '딸기라떼', price: 4500, cost: 12000, ing: ['strawberry', 'milk', 'sugar'], cook: 'pour', liquid: '#ffc9d6', area: GLASS },
  icechoco: { kind: 'drink', name: '아이스 초코', price: 4800, cost: 16000, ing: ['choco', 'milk', 'ice'], cook: 'pour', liquid: '#a06a52', area: [60, 26, 24, 12] },
  matcha: { kind: 'drink', name: '말차라떼', price: 5000, cost: 20000, ing: ['matcha', 'milk', 'ice'], cook: 'pour', liquid: '#a3cf78', area: GLASS },
  hotchoco: { kind: 'drink', name: '마시멜로 핫초코', price: 5200, cost: 22000, ing: ['choco', 'milk', 'marsh'], cook: 'pour', liquid: '#8a5440', area: MUG },
  grapeade: { kind: 'drink', name: '청포도 에이드', price: 5200, cost: 26000, ing: ['grape', 'soda', 'ice'], cook: 'pour', liquid: '#aee36f', area: GLASS },
  bubbletea: { kind: 'drink', name: '버블 밀크티', price: 6000, cost: 34000, ing: ['tea', 'milk', 'pearl'], cook: 'pour', liquid: '#dcae80', area: GLASS },
  mango: { kind: 'drink', name: '망고 스무디', price: 6800, cost: 48000, ing: ['mango', 'milk', 'ice'], cook: 'pour', liquid: '#ffc037', area: [60, 27, 24, 12] },
  melonsoda: { kind: 'drink', name: '멜론 크림소다', price: 8200, cost: 76000, ing: ['melon', 'soda', 'cream'], cook: 'pour', liquid: '#78dc98', area: [57, 32, 18, 14] },
  cloud: { kind: 'drink', name: '구름 소다', price: 8800, cost: 85000, ing: ['cotton', 'soda', 'blueberry'], cook: 'pour', liquid: '#7fd0f5', area: [60, 34, 27, 20] },
  // 케이크
  cupcake: { kind: 'cake', name: '딸기 컵케이크', price: 3500, cost: 0, ing: ['flour', 'egg', 'strawberry'], cook: 'bake', area: [60, 46, 26, 22] },
  strawcake: { kind: 'cake', name: '딸기 조각 케이크', price: 6200, cost: 36000, ing: ['flour', 'cream', 'strawberry'], cook: 'bake', area: SLICE },
  cheesecake: { kind: 'cake', name: '치즈케이크', price: 6800, cost: 46000, ing: ['cheese', 'egg', 'sugar'], cook: 'bake', area: SLICE },
  rollcake: { kind: 'cake', name: '생크림 롤케이크', price: 7000, cost: 50000, ing: ['flour', 'egg', 'cream'], cook: 'bake', area: [72, 48, 30, 12] },
  carrotcake: { kind: 'cake', name: '당근 케이크', price: 7600, cost: 58000, ing: ['carrot', 'flour', 'cheese'], cook: 'bake', area: SLICE },
  tiramisu: { kind: 'cake', name: '티라미수', price: 8600, cost: 80000, ing: ['coffee', 'cheese', 'choco'], cook: 'mix', liquid: '#f3dfbd', area: SLICE },
  redvelvet: { kind: 'cake', name: '레드벨벳 케이크', price: 9200, cost: 92000, ing: ['flour', 'choco', 'cheese'], cook: 'bake', area: SLICE },
  cake: { kind: 'cake', name: '생크림 케이크', price: 11000, cost: 120000, ing: ['flour', 'cream', 'strawberry'], cook: 'bake', area: [60, 46, 33, 11] },
  chococake: { kind: 'cake', name: '초코 케이크', price: 12000, cost: 140000, ing: ['flour', 'choco', 'cream'], cook: 'bake', area: [60, 46, 33, 11] },
  // 마카롱과 쿠키
  cookie: { kind: 'macaron', name: '초코칩 쿠키', price: 2800, cost: 0, ing: ['flour', 'butter', 'choco'], cook: 'bake', area: [60, 58, 29, 28] },
  bearcookie: { kind: 'macaron', name: '곰돌이 쿠키', price: 3600, cost: 8000, ing: ['flour', 'butter', 'sugar'], cook: 'bake', area: [60, 44, 30, 14] },
  macaron: { kind: 'macaron', name: '딸기 마카롱', price: 6500, cost: 42000, ing: ['almond', 'egg', 'strawberry'], cook: 'bake', area: [60, 54, 29, 15] },
  chocomacaron: { kind: 'macaron', name: '초코 마카롱', price: 6800, cost: 45000, ing: ['almond', 'egg', 'choco'], cook: 'bake', area: [60, 54, 29, 15] },
  mintmacaron: { kind: 'macaron', name: '민트초코 마카롱', price: 7000, cost: 49000, ing: ['almond', 'mint', 'choco'], cook: 'bake', area: [60, 54, 29, 15] },
  macarontower: { kind: 'macaron', name: '무지개 마카롱 탑', price: 13500, cost: 170000, ing: ['almond', 'egg', 'cream'], cook: 'bake', area: [60, 50, 28, 34] },
  // 빵과 구움과자
  saltbread: { kind: 'bread', name: '소금빵', price: 3800, cost: 9000, ing: ['flour', 'butter', 'salt'], cook: 'bake', area: [60, 66, 36, 14] },
  donut: { kind: 'bread', name: '딸기 도넛', price: 4000, cost: 11000, ing: ['flour', 'sugar', 'strawberry'], cook: 'bake', area: [60, 41, 28, 10] },
  croissant: { kind: 'bread', name: '크루아상', price: 4400, cost: 14000, ing: ['flour', 'butter', 'milk'], cook: 'bake', area: [60, 56, 36, 12] },
  eggtart: { kind: 'bread', name: '에그타르트', price: 4600, cost: 17000, ing: ['egg', 'milk', 'butter'], cook: 'bake', area: [60, 58, 30, 9] },
  waffle: { kind: 'bread', name: '메이플 와플', price: 5600, cost: 28000, ing: ['flour', 'egg', 'syrup'], cook: 'bake', area: [60, 62, 32, 28] },
  creampuff: { kind: 'bread', name: '슈크림', price: 5800, cost: 32000, ing: ['flour', 'egg', 'cream'], cook: 'bake', area: [60, 53, 30, 13] },
  pancake: { kind: 'bread', name: '폭신 팬케이크', price: 6600, cost: 44000, ing: ['flour', 'milk', 'syrup'], cook: 'bake', area: [60, 51, 32, 9] },
  // 시원한 디저트
  pudding: { kind: 'ice', name: '커스터드 푸딩', price: 4800, cost: 18000, ing: ['egg', 'milk', 'sugar'], cook: 'mix', liquid: '#ffe59a', area: [60, 54, 25, 14] },
  softcone: { kind: 'ice', name: '소프트 아이스크림', price: 5000, cost: 21000, ing: ['milk', 'cream', 'sugar'], cook: 'mix', liquid: '#fff3e0', area: [60, 44, 22, 14] },
  parfait: { kind: 'ice', name: '베리 파르페', price: 7800, cost: 60000, ing: ['cream', 'strawberry', 'blueberry'], cook: 'mix', liquid: '#ffc4d4', area: [60, 30, 27, 17] },
  bingsu: { kind: 'ice', name: '팥빙수', price: 10500, cost: 110000, ing: ['ice', 'redbean', 'milk'], cook: 'mix', liquid: '#e8f7ff', area: [60, 45, 30, 13] },
};
// love: 고양이와 이만큼 친해지면 먹고 싶어하는 간식
export const CAT_RECIPES = {
  tunajelly: { name: '참치 젤리', price: 2500, love: 0, ing: ['tuna', 'ice', 'pumpkin'], cook: 'mix', liquid: '#a9dfee', area: [56, 68, 28, 15] },
  chickencup: { name: '닭고기 컵케이크', price: 2800, love: 0, ing: ['chicken', 'egg', 'pumpkin'], cook: 'bake', area: [60, 50, 24, 13] },
  salmonpaw: { name: '연어 발바닥 푸딩', price: 3200, love: 0, ing: ['salmon', 'pumpkin', 'egg'], cook: 'mix', liquid: '#ffb8a3', area: [60, 72, 25, 16] },
  catmilkice: { name: '고양이 우유 빙수', price: 3800, love: 3, ing: ['catmilk', 'ice', 'pumpkin'], cook: 'mix', liquid: '#f1eaff', area: [60, 40, 28, 9] },
  shrimptart: { name: '새우 타르트', price: 4400, love: 7, ing: ['shrimp', 'egg', 'catmilk'], cook: 'bake', area: [60, 58, 30, 9] },
  tunacake: { name: '참치 생일 케이크', price: 5500, love: 12, ing: ['tuna', 'chicken', 'catmilk'], cook: 'bake', area: [60, 50, 34, 11] },
};
export const RECIPE_MAX = 3;
export const recipeUpCost = (id, lv) => Math.round((RECIPES[id].price * (lv === 1 ? 3.5 : 8)) / 1000) * 1000;
export const recipePrice = (id, lv) => Math.round((RECIPES[id].price * (1 + 0.3 * (lv - 1))) / 100) * 100;

export const UPGRADES = {
  seats: { tab: '가구', name: '테이블 수', desc: '손님을 더 많이 앉혀요', lv: ['5개', '6개', '7개', '8개'], cost: [15000, 38000, 80000] },
  table: { tab: '가구', name: '책상', desc: '디저트 값 +12%씩', lv: ['나무 책상', '하트 식탁보', '대리석 책상', '구름 책상'], cost: [12000, 34000, 75000] },
  chair: { tab: '가구', name: '의자', desc: '손님이 18%씩 더 기다려요', lv: ['나무 의자', '하트 의자', '벨벳 의자', '구름 의자'], cost: [10000, 30000, 68000] },
  wall: { tab: '꾸미기', name: '벽지', desc: '손님이 더 자주 와요', lv: ['민트 벽지', '하트 벽지', '하늘 벽지', '별밤 벽지'], cost: [9000, 24000, 55000] },
  floor: { tab: '꾸미기', name: '바닥', desc: '손님이 더 자주 와요', lv: ['나무 바닥', '체크 바닥', '라벤더 타일', '무지개 바닥'], cost: [9000, 24000, 55000] },
  decor: { tab: '꾸미기', name: '장식', desc: '팁 +5%씩', lv: ['없음', '화분', '꼬마 전구', '네온 간판'], cost: [8000, 22000, 48000] },
  oven: { tab: '주방', name: '오븐', desc: '초록 칸이 넓어져요', lv: ['꼬마 오븐', '따끈 오븐', '반짝 오븐', '마법 오븐'], cost: [10000, 28000, 60000] },
  soda: { tab: '주방', name: '음료 기계', desc: '딱 맞게 따르기 쉬워요', lv: ['주전자', '에이드 기계', '톡톡 기계', '마법 기계'], cost: [10000, 28000, 60000] },
  cushion: { tab: '고양이', name: '고양이 방석', desc: '고양이가 더 자주 와요', lv: ['짚 방석', '햇님 방석', '라벤더 침대', '구름 침대'], cost: [7000, 20000, 45000] },
  tower: { tab: '고양이', name: '캣타워', desc: '고양이 선물 +50%', lv: ['없음', '민트 캣타워'], cost: [32000] },
  tub: { tab: '고양이', name: '목욕 도구', desc: '한 번에 더 넓게 씻겨요', lv: ['작은 스펀지', '큰 스펀지', '거품 왕 스펀지'], cost: [9000, 26000] },
};
export const DAY_SECONDS = 150;
export const PATIENCE = 130; // 손님이 기다려 주는 시간(초)
export const SEATS = [[394, 520], [546, 520], [698, 520], [470, 694], [622, 694], [850, 520], [318, 694], [774, 694]];
export const SEAT_SCALE = 0.78; // 테이블과 손님 크기
export const GREET = ['안녕하세요!', '오늘도 왔어요', '배고파요~', '냄새가 좋아요', '추천 메뉴 주세요', '여기가 그 카페죠?'];
export const REACT = [[90, '세상에, 최고예요!'], [72, '정말 맛있어요!'], [50, '맛있게 먹었어요'], [0, '음… 독특한 맛이네요']];
export const won = (n) => `${Math.round(n).toLocaleString('ko-KR')}원`;

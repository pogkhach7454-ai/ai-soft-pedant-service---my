import { DiagnosticItem, RepairTicket, PartItem, QaChecklistItem } from '../types';

export const INITIAL_DIAGNOSTICS_CATALOG: DiagnosticItem[] = [
  {
    id: 'diag-1',
    deviceType: 'smartphone',
    brand: 'Apple',
    model: 'iPhone 15 Pro',
    symptom: 'Разбит экран, нет изображения, сенсор не реагирует',
    aiDiagnosis: 'Повреждение OLED-матрицы и тачскрина в результате удара. Внутренняя плата цела.',
    confidence: 97,
    estimatedCost: 18500,
    estimatedTimeMinutes: 50,
    requiredParts: ['Дисплейный модуль OLED Original iPhone 15 Pro', 'Проклеивающий влагозащитный контур BP-15P'],
    severity: 'high'
  },
  {
    id: 'diag-2',
    deviceType: 'smartphone',
    brand: 'Samsung',
    model: 'Galaxy S24 Ultra',
    symptom: 'Быстро разряжается, сильно греется при беспроводной зарядке',
    aiDiagnosis: 'Износ Li-ion аккумулятора на 32% или межвитковое замыкание катушки NFC/Qi.',
    confidence: 89,
    estimatedCost: 5400,
    estimatedTimeMinutes: 40,
    requiredParts: ['Аккумулятор Original Samsung S24U (EB-BS928ABY)', 'Комплект заднего клеящего скотча S24U'],
    severity: 'medium'
  },
  {
    id: 'diag-3',
    deviceType: 'laptop',
    brand: 'Apple',
    model: 'MacBook Air M3 13"',
    symptom: 'Не включается после подключения зарядного устройства стороннего производителя',
    aiDiagnosis: 'Пробой входного контроллера USB-PD / CD3217. Требуется пайка микросхемы питания.',
    confidence: 93,
    estimatedCost: 14000,
    estimatedTimeMinutes: 120,
    requiredParts: ['Контроллер питания CD3217B12', 'Термопаста Arctic MX-6'],
    severity: 'critical'
  },
  {
    id: 'diag-4',
    deviceType: 'tablet',
    brand: 'Apple',
    model: 'iPad Pro 11" M2',
    symptom: 'Не работает Face ID, порт Type-C заряжает только в одном положении',
    aiDiagnosis: 'Механическое повреждение контактов порта Type-C и сбой питания проектора точек TrueDepth.',
    confidence: 85,
    estimatedCost: 9200,
    estimatedTimeMinutes: 90,
    requiredParts: ['Шлейф разъема Type-C Original iPad Pro 11', 'Шлейф питания FaceID'],
    severity: 'high'
  }
];

export const INITIAL_REPAIR_TICKETS: RepairTicket[] = [
  {
    id: 'tick-101',
    ticketNumber: 'PED-4091',
    clientName: 'Александр Смирнов',
    device: 'Apple iPhone 15 Pro (128GB, Natural Titanium)',
    symptom: 'Разбит экран, нет изображения',
    status: 'in_progress',
    technician: 'Илья Макаров (Мастер-Педант 1 кат.)',
    estimatedCost: 18500,
    createdAt: '02.08.2026, 11:20',
    pedantScore: undefined
  },
  {
    id: 'tick-102',
    ticketNumber: 'PED-4092',
    clientName: 'Екатерина Власова',
    device: 'MacBook Air M3 13" (16/512GB)',
    symptom: 'Не включается после чужой зарядки',
    status: 'diagnosing',
    technician: 'Дмитрий Ковалев (Ведущий BGA-инженер)',
    estimatedCost: 14000,
    createdAt: '02.08.2026, 12:05',
    pedantScore: undefined
  },
  {
    id: 'tick-103',
    ticketNumber: 'PED-4093',
    clientName: 'Михаил Гончаров',
    device: 'Samsung Galaxy S24 Ultra',
    symptom: 'Быстро разряжается, греется АКБ',
    status: 'qa_check',
    technician: 'Илья Макаров (Мастер-Педант 1 кат.)',
    estimatedCost: 5400,
    createdAt: '02.08.2026, 09:40',
    pedantScore: 92
  },
  {
    id: 'tick-104',
    ticketNumber: 'PED-4094',
    clientName: 'Ольга Кузнецова',
    device: 'Apple iPad Pro 11" M2',
    symptom: 'Замена порта Type-C и чистка динамиков',
    status: 'ready',
    technician: 'Сергей Громов (Инженер СЦ)',
    estimatedCost: 9200,
    createdAt: '01.08.2026, 17:15',
    pedantScore: 100
  }
];

export const INITIAL_PARTS_INVENTORY: PartItem[] = [
  {
    id: 'part-1',
    sku: 'APL-IP15P-OLED-ORG',
    name: 'Дисплейный модуль OLED Original iPhone 15 Pro',
    category: 'Дисплеи / Матрицы',
    price: 15200,
    stockCount: 3,
    minThreshold: 5,
    compatibleModels: ['iPhone 15 Pro']
  },
  {
    id: 'part-2',
    sku: 'SAM-S24U-BAT-ORG',
    name: 'Аккумулятор Original Samsung Galaxy S24 Ultra (5000 mAh)',
    category: 'Аккумуляторы / АКБ',
    price: 3100,
    stockCount: 14,
    minThreshold: 6,
    compatibleModels: ['Samsung Galaxy S24 Ultra']
  },
  {
    id: 'part-3',
    sku: 'IC-CD3217B12-PD',
    name: 'Контроллер питания USB-PD CD3217B12 (Apple M1/M2/M3)',
    category: 'Микросхемы / Питание',
    price: 1850,
    stockCount: 2,
    minThreshold: 4,
    compatibleModels: ['MacBook Air M1/M2/M3', 'MacBook Pro M1/M2/M3']
  },
  {
    id: 'part-4',
    sku: 'APL-IP15P-SEAL-BP',
    name: 'Влагозащитная проклейка BP-15P Original',
    category: 'Расходные материалы / Скотчи',
    price: 450,
    stockCount: 28,
    minThreshold: 10,
    compatibleModels: ['iPhone 15 Pro']
  },
  {
    id: 'part-5',
    sku: 'APL-IPAD11-USBC-FLEX',
    name: 'Шлейф разъема Type-C Original iPad Pro 11 M2',
    category: 'Шлейфы и разъемы',
    price: 2400,
    stockCount: 5,
    minThreshold: 4,
    compatibleModels: ['iPad Pro 11" M1/M2']
  },
  {
    id: 'part-6',
    sku: 'CHEM-B7000-GLUE-50M',
    name: 'Герметик сервисный B7000 прозрачный (50 мл)',
    category: 'Расходные материалы / Химия',
    price: 320,
    stockCount: 19,
    minThreshold: 8,
    compatibleModels: ['Универсально']
  }
];

export const INITIAL_QA_CHECKLIST: QaChecklistItem[] = [
  {
    id: 'qa-1',
    category: 'Дисплей и сенсор',
    label: 'Идеальная цветопередача, отсутствие битых пикселей и пятен',
    passed: true,
    critical: true
  },
  {
    id: 'qa-2',
    category: 'Дисплей и сенсор',
    label: 'Равномерная чувствительность тачскрина по всей сетке 10x10',
    passed: true,
    critical: true
  },
  {
    id: 'qa-3',
    category: 'Акустика',
    label: 'Чистый звук разговорного динамика и микрофона без искажений',
    passed: true,
    critical: false
  },
  {
    id: 'qa-4',
    category: 'Акустика',
    label: 'Полифонический динамик и вибромотор Taptic Engine работают штатно',
    passed: true,
    critical: false
  },
  {
    id: 'qa-5',
    category: 'Биометрия и датчики',
    label: 'Работа сканера Face ID / Touch ID и датчика приближения',
    passed: true,
    critical: true
  },
  {
    id: 'qa-6',
    category: 'Камеры и оптика',
    label: 'Четкий фокус основной и фронтальной камеры, отсутствие пыли под стеклом',
    passed: true,
    critical: false
  },
  {
    id: 'qa-7',
    category: 'Питание и порты',
    label: 'Стабильный ток зарядки Type-C/Lightning в обеих сторонах вилки',
    passed: true,
    critical: true
  },
  {
    id: 'qa-8',
    category: 'Связь',
    label: 'Прием сотовой сети, Wi-Fi 5GHz, Bluetooth и NFC-модуль',
    passed: true,
    critical: false
  },
  {
    id: 'qa-9',
    category: 'Сборка и герметичность',
    label: 'Отсутствие зазоров, следов клея, установлены все винты и прижимные пластины',
    passed: false,
    notes: 'Требуется докрутить правый торцевой винт Pentalobe',
    critical: true
  },
  {
    id: 'qa-10',
    category: 'Финальная эстетика',
    label: 'Удаление следов отпечатков, нанесение гарантийного стикера СЦ "Педант"',
    passed: true,
    critical: false
  }
];

export const INITIAL_ASSISTANT_FAQ = [
  {
    question: 'Не включается iPhone 15 Pro, потребление 0.05А при нажатии кнопки вкл.',
    answer: 'Симптом 0.05А (50 мА) указывает на успешный старт контроллера питания, но зависание на этапе инициализации I2C или чтения Flash/CPU. Рекомендация Педанта:\n1. Проверьте падение напряжения на шине I2C_AP_SCL/SDA (норма ~0.380 В).\n2. Осмотрите под микроскопом аудиокодек и микросхему UWB (часто страдают от влаги).\n3. Проверьте отсутствие КЗ на линиях PP_1V8_S2 и PP_VDD_CPU.'
  },
  {
    question: 'Какое сопротивление должно быть на линии VDD_MAIN у iPhone 15?',
    answer: 'В прямом направлении падение напряжения на диодной прозвонке должно составлять около 0.320–0.360 В (сопротивление > 1.2 кОм в спокойном состоянии). Если значение меньше 0.1 В — ищите пробитый керамический конденсатор тепловизором или фризером.'
  },
  {
    question: 'Как правильно протестировать влагозащиту после замены экрана?',
    answer: 'В регламенте Педант-Контроля: перед выдачей используйте пневматический тестер давления (вакуум 15 кПа в течение 10 секунд). Падение давления не должно превышать 0.5 кПа. Если давление падает быстро, проверьте герметичность лотка SIM-карты и сетку динамика.'
  }
];

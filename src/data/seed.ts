import type { Category, Product, StoreSettings } from '../types';

/**
 * DEMO CATALOGUE — sample data only, not real inventory.
 * Prices, stock and descriptions are placeholders to be replaced from the admin panel.
 */

export const GOVERNORATES = [
  'عمّان', 'إربد', 'الزرقاء', 'البلقاء', 'مادبا', 'جرش',
  'عجلون', 'المفرق', 'الكرك', 'الطفيلة', 'معان', 'العقبة',
];

export const seedCategories: Category[] = [
  { id: 'scented', photo: 'c-scented', name: 'الشموع العطرية', tagline: 'روائح فاخرة لأجواء مميزة', art: { shape: 'jar', wax: '#EFE3D3', accent: '#B9925D', deco: 'lavender' } },
  { id: 'decor', photo: 'c-decor', name: 'الشموع الديكورية', tagline: 'تصاميم أنيقة لكل زاوية', art: { shape: 'bubble', wax: '#F3EBDF', accent: '#B9925D', deco: 'none' } },
  { id: 'natural', photo: 'c-natural', name: 'الشموع الطبيعية', tagline: 'شمع الصويا وشمع العسل', art: { shape: 'pillar', wax: '#F1E6CF', accent: '#8E9A6B', deco: 'leaf' } },
  { id: 'gifts', photo: 'c-gifts', name: 'مجموعات الهدايا', tagline: 'هدايا راقية لكل مناسبة', art: { shape: 'gift', wax: '#EADBC6', accent: '#B9925D', deco: 'none' } },
  { id: 'handmade', photo: 'c-handmade', name: 'الشموع اليدوية', tagline: 'مصبوبة يدويًا بعناية', art: { shape: 'ribbed', wax: '#F5EEE4', accent: '#B9925D', deco: 'rose' } },
  { id: 'accessories', photo: 'c-accessories', name: 'إكسسوارات الشموع', tagline: 'مطفأة، مقص فتيل وصوانٍ', art: { shape: 'snuffer', wax: '#E9D9C5', accent: '#B9925D', deco: 'none' } },
];

export const seedProducts: Product[] = [
  {
    id: 'vanilla', photo: 'p-vanilla', name: 'شمعة الفانيلا', short: 'فانيلا مدغشقر الدافئة مع لمسة كراميل',
    description: 'شمعة دافئة وناعمة تملأ المكان برائحة الفانيلا الكريمية، مثالية لأمسيات القراءة الهادئة. مصبوبة في جرة زجاجية سميكة يمكن إعادة استخدامها بعد الانتهاء.',
    notes: { top: 'كراميل خفيف', heart: 'فانيلا مدغشقر', base: 'مسك ناعم' },
    wax: 'شمع الصويا الطبيعي', size: '220 غ — 8 × 9 سم', burnHours: 45, price: 18, stock: 24,
    categoryId: 'scented', featured: true, art: { shape: 'jar', wax: '#F3E6CF', accent: '#B9925D', deco: 'vanilla' },
  },
  {
    id: 'lavender', photo: 'p-lavender', name: 'شمعة اللافندر', short: 'لافندر بروفانس للاسترخاء وراحة البال',
    description: 'مزيج مهدّئ من اللافندر الفرنسي وأوراق الأوكالبتوس، صُمّم ليرافق لحظات الاسترخاء قبل النوم.',
    notes: { top: 'أوكالبتوس', heart: 'لافندر بروفانس', base: 'خشب الأرز' },
    wax: 'مزيج الصويا وجوز الهند', size: '220 غ — 8 × 9 سم', burnHours: 45, price: 18, compareAt: 22, stock: 16,
    categoryId: 'scented', featured: true, art: { shape: 'jar', wax: '#DCCFE3', accent: '#8C7AA6', deco: 'lavender' },
  },
  {
    id: 'damask-rose', photo: 'p-damask-rose', name: 'شمعة الورد الدمشقي', short: 'ورد دمشقي أصيل بلمسة ليتشي',
    description: 'تحية للوردة الدمشقية العريقة؛ رائحة زهرية راقية متوازنة مع نفحات فاكهية خفيفة.',
    notes: { top: 'ليتشي', heart: 'ورد دمشقي', base: 'عنبر أبيض' },
    wax: 'شمع الصويا الطبيعي', size: '260 غ — 9 × 10 سم', burnHours: 50, price: 21, stock: 12,
    categoryId: 'handmade', featured: true, art: { shape: 'tumbler', wax: '#F0D9D6', accent: '#B5737A', deco: 'rose' },
  },
  {
    id: 'royal-oud', photo: 'p-amber', name: 'شمعة العود الملكي', short: 'عود فاخر مع الزعفران والجلد',
    description: 'رائحة شرقية عميقة تجمع العود والزعفران مع قاعدة جلدية دافئة، في جرة رخامية فاخرة.',
    notes: { top: 'زعفران', heart: 'عود كمبودي', base: 'جلد وباتشولي' },
    wax: 'مزيج شمع جوز الهند', size: '300 غ — 10 × 10 سم', burnHours: 60, price: 32, stock: 6,
    categoryId: 'scented', featured: true, art: { shape: 'marble', wax: '#EDE2D2', accent: '#B9925D', deco: 'wood' },
  },
  {
    id: 'sandalwood', photo: 'p-sandalwood', name: 'شمعة خشب الصندل', short: 'صندل كريمي مع هيل وفانيليا',
    description: 'دفء خشبي ناعم بلمسة هيل عطرية، مناسب لغرف المعيشة والمكاتب المنزلية.',
    notes: { top: 'هيل', heart: 'خشب الصندل', base: 'فانيلا وتونكا' },
    wax: 'شمع الصويا الطبيعي', size: '220 غ — 8 × 9 سم', burnHours: 45, price: 20, stock: 18,
    categoryId: 'natural', featured: true, art: { shape: 'tin', wax: '#EBDDC6', accent: '#8B6A4E', deco: 'wood' },
  },
  {
    id: 'amber', photo: 'p-royal-oud', name: 'شمعة العنبر', short: 'عنبر دافئ وراتنجات ثمينة',
    description: 'عنبر ذهبي غني يلتف حول البنزوين واللبان، لأجواء مسائية فاخرة ودافئة.',
    notes: { top: 'برتقال مر', heart: 'لبان', base: 'عنبر وبنزوين' },
    wax: 'مزيج الصويا وجوز الهند', size: '260 غ — 9 × 10 سم', burnHours: 50, price: 24, stock: 0,
    categoryId: 'scented', featured: true, art: { shape: 'jar', wax: '#EAD2A8', accent: '#A9793E', deco: 'none' },
  },
  {
    id: 'white-musk', photo: 'p-white-musk', name: 'شمعة المسك الأبيض', short: 'مسك أبيض نظيف كنسمة القطن',
    description: 'رائحة نقية ومنعشة تذكّر بالقطن المغسول حديثًا، مثالية لغرف النوم.',
    notes: { top: 'زهر القطن', heart: 'مسك أبيض', base: 'خشب الكشمير' },
    wax: 'شمع الصويا الطبيعي', size: '220 غ — 8 × 9 سم', burnHours: 45, price: 18, stock: 30,
    categoryId: 'natural', featured: true, art: { shape: 'jar', wax: '#F7F3EC', accent: '#B9925D', deco: 'leaf' },
  },
  {
    id: 'bubble', photo: 'p-bubble', name: 'شمعة الفقاعات الديكورية', short: 'تصميم عصري بلمسة جمالية',
    description: 'شمعة مكعبات الفقاعات الشهيرة، قطعة ديكور ناعمة بلون العاجي تضيف لمسة عصرية لأي رف.',
    notes: { top: 'بدون عطر', heart: '—', base: '—' },
    wax: 'شمع الصويا', size: '6 × 6 سم', burnHours: 12, price: 9, compareAt: 12, stock: 40,
    categoryId: 'decor', featured: true, art: { shape: 'bubble', wax: '#F4EDE2', accent: '#B9925D', deco: 'none' },
  },
  {
    id: 'ribbed-pillar', photo: 'c-decor', name: 'شمعة الأعمدة المضلّعة', short: 'عمود مضلّع يدوي الصنع',
    description: 'شمعة عمودية مضلّعة مصبوبة يدويًا، تأتي بلون الشمبانيا الهادئ.',
    notes: { top: 'بدون عطر', heart: '—', base: '—' },
    wax: 'شمع البارافين النباتي', size: '7 × 14 سم', burnHours: 30, price: 11, stock: 22,
    categoryId: 'decor', featured: false, art: { shape: 'ribbed', wax: '#EFE2CE', accent: '#B9925D', deco: 'none' },
  },
  {
    id: 'beeswax', photo: 'c-natural', name: 'شمعة شمع العسل', short: 'شمع عسل نقي برائحة عسلية طبيعية',
    description: 'شمعة عمود من شمع العسل الطبيعي 100%، تحترق ببطء وبلهب ذهبي صافٍ.',
    notes: { top: 'عسل', heart: 'شمع النحل', base: '—' },
    wax: 'شمع العسل الطبيعي', size: '6 × 12 سم', burnHours: 40, price: 15, stock: 10,
    categoryId: 'natural', featured: false, art: { shape: 'pillar', wax: '#E8C987', accent: '#8E9A6B', deco: 'none' },
  },
  {
    id: 'gift-trio', photo: 'c-gifts', name: 'مجموعة هدايا «ليالي شمعات»', short: 'ثلاث شموع مع صندوق فاخر وبطاقة',
    description: 'صندوق هدية أنيق يضم شمعة الفانيلا واللافندر والورد الدمشقي بحجم صغير، مع بطاقة إهداء مكتوبة بخط اليد.',
    notes: { top: 'متنوع', heart: 'متنوع', base: 'متنوع' },
    wax: 'شمع الصويا الطبيعي', size: '3 × 90 غ', burnHours: 60, price: 39, stock: 8,
    categoryId: 'gifts', featured: false, art: { shape: 'gift', wax: '#EADBC6', accent: '#B9925D', deco: 'none' },
  },
  {
    id: 'snuffer-set', photo: 'c-accessories', name: 'طقم المطفأة ومقص الفتيل', short: 'إكسسوارات نحاسية مطلية بالذهب',
    description: 'طقم من مطفأة اللهب ومقص الفتيل وصينية صغيرة، للعناية الصحيحة بشموعك وإطالة عمرها.',
    notes: { top: '—', heart: '—', base: '—' },
    wax: '—', size: 'طول 18 سم', burnHours: 0, price: 16, stock: 14,
    categoryId: 'accessories', featured: false, art: { shape: 'snuffer', wax: '#E9D9C5', accent: '#B9925D', deco: 'none' },
  },
];

export const seedSettings: StoreSettings = {
  storeName: 'شمعات',
  heroTitle: 'دفء وأناقة في كل شمعة',
  heroSubtitle: 'شموع فاخرة بروائح ساحرة وتصاميم راقية، تمنح مساحتك لمسة من الدفء والهدوء والجمال.',
  heroCta: 'تسوّقي الآن',
  announcement: 'توصيل لجميع محافظات المملكة — توصيل مجاني للطلبات فوق 40 د.أ (أسعار تجريبية)',
  deliveryFees: Object.fromEntries(GOVERNORATES.map((g) => [g, g === 'عمّان' ? 2 : g === 'العقبة' ? 4 : 3])),
  freeDeliveryOver: 40,
  whatsapp: '',
};

import { useMemo, useRef, useState } from 'react';
import { copyToClipboard } from '../utils/clipboard';
import MemorizeSection, { type MemorizeCard } from '../components/MemorizeSection';

const CHART_MEMORIZE_CARDS: MemorizeCard[] = [
  { id: 'c1', prompt: '၁ ကျပ်သား (1 Kyat-Thar) သည် ဂရမ်နှင့် အောင်စ ဘယ်လောက်နည်း?', answer: '16.3 g (0.576 oz)', hint: '1 g ≈ 0.061 ကျပ်သား' },
  { id: 'c2', prompt: '၁ ပိဿာ (1 Peik-Thar) သည် kg, lb နှင့် oz ဘယ်လောက်နည်း?', answer: '1.63 kg · 3.6 lb · 57.6 oz', hint: '၁ ပိဿာ = ၁၀၀ ကျပ်သား' },
  { id: 'c3', prompt: '1 kg (၁ ကီလိုဂရမ်) သည် ကျပ်သား ဘယ်လောက်နည်း?', answer: '61.2 ကျပ်သား (2.2 lb)', hint: '1000 ÷ 16.3 ≈ 61.2' },
  { id: 'c4', prompt: '1 lb (၁ ပေါင်) သည် ဂရမ် ဘယ်လောက်နည်း?', answer: '454 g', hint: 'အတိအကျ 453.59 g' },
  { id: 'c5', prompt: '1 oz (၁ အောင်စ) သည် ကျပ်သား ဘယ်လောက်နည်း?', answer: '1.74 ကျပ်သား', hint: '28.3 g ÷ 16.3 g ≈ 1.74' },
  { id: 'c6', prompt: '၁ တင်း (1 Tin) သည် ဘယ်နှစ်ဂါလန်နည်း?', answer: '9 ဂါလန် (9 Gallons)', hint: 'အရည်နှင့် ပမာဏ ဇယား' },
  { id: 'c7', prompt: '၁ ကရေပ (1 Kappe) သည် ဘယ်နှစ်ဂါလန်နည်း?', answer: '6 ဂါလန် (6 Gallons)', hint: '၁ တင်း (၉ ဂါလန်) ၏ ၃ ပုံ ၂ ပုံ' },
  { id: 'c8', prompt: 'လက်ဖက်ရည်ဇွန်း (1 tsp) သည် ဘယ်နှစ် cc / oz နည်း?', answer: '5 cc / 0.17 oz', hint: '3 tsp = 1 tbsp' },
  { id: 'c9', prompt: 'ထမင်းစားဇွန်း (1 tbsp) သည် ဘယ်နှစ် cc / oz နည်း?', answer: '15 cc / 0.5 oz', hint: 'လက်ဖက်ရည်ဇွန်း ၃ ဇွန်းနှင့် ညီမျှသည်' },
  { id: 'c10', prompt: 'ထမင်းစားဇွန်း ၁၆ ဇွန်း (16 tbsp) သည် ဘယ်လောက်နည်း?', answer: '1 ခွက် / 240 cc / 8 oz', hint: '16 × 15 cc = 240 cc' },
];

type CategoryKey = 'weights' | 'liquids' | 'kitchen';

interface UnitInfo {
  mm: string;
  en: string;
  toBase: number;
}

interface CategoryData {
  nameMm: string;
  nameEn: string;
  baseUnit: string;
  units: Record<string, UnitInfo>;
}

const UNIT_CATEGORIES: Record<CategoryKey, CategoryData> = {
  weights: {
    nameMm: 'အလေးချိန်',
    nameEn: 'Weights',
    baseUnit: 'g',
    units: {
      kyatthar: { mm: 'ကျပ်သား', en: 'Kyat-Thar', toBase: 16.3 },
      peikthar: { mm: 'ပိဿာ', en: 'Peik-Thar', toBase: 1630 },
      g: { mm: 'ဂရမ်', en: 'g', toBase: 1 },
      kg: { mm: 'ကီလိုဂရမ်', en: 'kg', toBase: 1000 },
      lb: { mm: 'ပေါင်', en: 'lb', toBase: 454 },
      oz: { mm: 'အောင်စ', en: 'oz', toBase: 28.2986 },
    },
  },
  liquids: {
    nameMm: 'အရည်နှင့် ပမာဏ',
    nameEn: 'Liquids & Volume',
    baseUnit: 'cc',
    units: {
      liter: { mm: 'လီတာ', en: 'L', toBase: 1000 },
      cc: { mm: 'စီစီ / မီလီလီတာ', en: 'cc / ml', toBase: 1 },
      gal: { mm: 'ဂါလန်', en: 'Gallon', toBase: 4546 },
      lb_water: { mm: 'ပေါင် (ရေ)', en: 'lb (water)', toBase: 454.6 },
      tin: { mm: 'တင်း', en: 'Tin', toBase: 40914 },
      kappe: { mm: 'ကရေပ', en: 'Kappe', toBase: 27276 },
    },
  },
  kitchen: {
    nameMm: 'မီးဖိုချောင်သုံး အလေးချိန်',
    nameEn: 'Kitchen Measures',
    baseUnit: 'cc',
    units: {
      tsp: { mm: 'လက်ဖက်ရည်ဇွန်း', en: 'tsp', toBase: 5 },
      tbsp: { mm: 'ထမင်းစားဇွန်း', en: 'tbsp', toBase: 15 },
      cup: { mm: 'ခွက်', en: 'cup', toBase: 240 },
      cc: { mm: 'စီစီ', en: 'cc', toBase: 1 },
      oz: { mm: 'အောင်စ', en: 'oz', toBase: 30 },
    },
  },
};

interface ChartRow {
  id: string;
  cat: CategoryKey;
  from: string;
  to: string;
  val: number;
  keywords: string;
  centered?: boolean;
  leftMm: string;
  leftEn?: string;
  rightMm: string;
  rightEn?: string;
}

const WEIGHT_ROWS: ChartRow[] = [
  { id: 'w1', cat: 'weights', from: 'kyatthar', to: 'g', val: 1, keywords: '၁ ကျပ်သား 1 kyat-thar kyat thar ၁၆.၃ ဂရမ် 16.3 g gram', leftMm: '၁ ကျပ်သား', leftEn: '1 Kyat-Thar', rightMm: '၁၆.၃ ဂရမ်', rightEn: '16.3 g' },
  { id: 'w2', cat: 'weights', from: 'kyatthar', to: 'oz', val: 1, keywords: '၁ ကျပ်သား 1 kyat-thar kyat thar ၀.၅၇၆ အောင်စ 0.576 oz ounce', leftMm: '၁ ကျပ်သား', leftEn: '1 Kyat-Thar', rightMm: '၀.၅၇၆ အောင်စ', rightEn: '0.576 oz' },
  { id: 'w3', cat: 'weights', from: 'peikthar', to: 'oz', val: 1, keywords: '၁ ပိဿာ 1 peik-thar peik thar viss ၅၇.၆ အောင်စ 57.6 oz ounce', leftMm: '၁ ပိဿာ', leftEn: '1 Peik-Thar', rightMm: '၅၇.၆ အောင်စ', rightEn: '57.6 oz' },
  { id: 'w4', cat: 'weights', from: 'peikthar', to: 'lb', val: 1, keywords: '၁ ပိဿာ 1 peik-thar peik thar viss ၃.၆ ပေါင် 3.6 lb pound', leftMm: '၁ ပိဿာ', leftEn: '1 Peik-Thar', rightMm: '၃.၆ ပေါင်', rightEn: '3.6 lb' },
  { id: 'w5', cat: 'weights', from: 'peikthar', to: 'kg', val: 1, keywords: '၁ ပိဿာ 1 peik-thar peik thar viss ၁.၆၃ ကီလိုဂရမ် 1.63 kg kilogram', leftMm: '၁ ပိဿာ', leftEn: '1 Peik-Thar', rightMm: '၁.၆၃ ကီလိုဂရမ်', rightEn: '1.63 kg' },
  { id: 'w6', cat: 'weights', from: 'g', to: 'kyatthar', val: 1, keywords: '၁ ဂရမ် 1 g gram ၀.၀၆၁ ကျပ်သား 0.061 kyat-thar kyat thar', leftMm: '၁ ဂရမ်', leftEn: '1 g', rightMm: '၀.၀၆၁ ကျပ်သား', rightEn: '0.061 Kyat-Thar' },
  { id: 'w7', cat: 'weights', from: 'kg', to: 'lb', val: 1, keywords: '၁ ကီလိုဂရမ် 1 kg kilogram ၂.၂ ပေါင် 2.2 lb pound', leftMm: '၁ ကီလိုဂရမ်', leftEn: '1 kg', rightMm: '၂.၂ ပေါင်', rightEn: '2.2 lb' },
  { id: 'w8', cat: 'weights', from: 'kg', to: 'kyatthar', val: 1, keywords: '၁ ကီလိုဂရမ် 1 kg kilogram ၆၁.၂ ကျပ်သား 61.2 kyat-thar kyat thar', leftMm: '၁ ကီလိုဂရမ်', leftEn: '1 kg', rightMm: '၆၁.၂ ကျပ်သား', rightEn: '61.2 Kyat-Thar' },
  { id: 'w9', cat: 'weights', from: 'lb', to: 'g', val: 1, keywords: '၁ ပေါင် 1 lb pound ၄၅၄ ဂရမ် 454 g gram', leftMm: '၁ ပေါင်', leftEn: '1 lb', rightMm: '၄၅၄ ဂရမ်', rightEn: '454 g' },
  { id: 'w10', cat: 'weights', from: 'oz', to: 'kyatthar', val: 1, keywords: '၁ အောင်စ 1 oz ounce ၁.၇၄ ကျပ်သား 1.74 kyat-thar kyat thar', leftMm: '၁ အောင်စ', leftEn: '1 oz', rightMm: '၁.၇၄ ကျပ်သား', rightEn: '1.74 Kyat-Thar' },
];

const LIQUID_ROWS: ChartRow[] = [
  { id: 'l1', cat: 'liquids', from: 'liter', to: 'cc', val: 1, keywords: '၁ လီတာ 1 l liter litre ၁၀၀၀ စီစီ 1000 cc ml', leftMm: '၁ လီတာ', leftEn: '1 L', rightMm: '၁၀၀၀ စီစီ', rightEn: '1000 cc/ml' },
  { id: 'l2', cat: 'liquids', from: 'gal', to: 'lb_water', val: 1, keywords: '၁ ဂါလန် ရေ 1 gallon water ၁၀ ပေါင် 10 lb water', leftMm: '၁ ဂါလန် (ရေ)', leftEn: '1 Gallon water', rightMm: '၁၀ ပေါင်', rightEn: '10 lb water' },
  { id: 'l3', cat: 'liquids', from: 'tin', to: 'gal', val: 1, keywords: '၁ တင်း 1 tin ၉ ဂါလန် 9 gallons', leftMm: '၁ တင်း', leftEn: '1 Tin', rightMm: '၉ ဂါလန်', rightEn: '9 Gallons' },
  { id: 'l4', cat: 'liquids', from: 'kappe', to: 'gal', val: 1, keywords: '၁ ကရေပ ကရေပ 1 kappe ၆ ဂါလန် 6 gallons', leftMm: '၁ ကရေပ', leftEn: '1 Kappe', rightMm: '၆ ဂါလန်', rightEn: '6 Gallons' },
];

const KITCHEN_ROWS: ChartRow[] = [
  { id: 'k1', cat: 'kitchen', from: 'tsp', to: 'cc', val: 1, keywords: 'လက်ဖက်ရည်ဇွန်း ၁ ဇွန်း teaspoon tsp ၅ စီစီ ၀.၁၇ အောင်စ 5 cc 0.17 oz', leftMm: 'လက်ဖက်ရည်ဇွန်း (၁) ဇွန်း', rightMm: '၅ စီစီ / ၀.၁၇ အောင်စ', rightEn: 'tsp' },
  { id: 'k2', cat: 'kitchen', from: 'tbsp', to: 'cc', val: 1, keywords: 'ထမင်းစားဇွန်း ၁ ဇွန်း tablespoon tbsp ၁၅ စီစီ ၀.၅ အောင်စ 15 cc 0.5 oz', leftMm: 'ထမင်းစားဇွန်း (၁) ဇွန်း', rightMm: '၁၅ စီစီ / ၀.၅ အောင်စ', rightEn: 'tbsp' },
  { id: 'k3', cat: 'kitchen', from: 'tsp', to: 'tbsp', val: 3, keywords: '၃ လက်ဖက်ရည်ဇွန်း ၁ ထမင်းစားဇွန်း 3 tsp 1 tbsp teaspoon tablespoon', centered: true, leftMm: '၃ လက်ဖက်ရည်ဇွန်း', rightMm: '၁ ထမင်းစားဇွန်း', rightEn: '3 tsp = 1 tbsp' },
  { id: 'k4', cat: 'kitchen', from: 'tbsp', to: 'cup', val: 16, keywords: 'ထမင်းစားဇွန်း ၁၆ ဇွန်း 16 tbsp ၁ ခွက် 1 cup ၂၄၀ စီစီ 240 cc ၈ အောင်စ 8 oz', leftMm: 'ထမင်းစားဇွန်း (၁၆) ဇွန်း', rightMm: '၁ ခွက် / ၂၄၀ စီစီ / ၈ အောင်စ', rightEn: '1 cup' },
];

const QUICK_PRESETS = [
  { cat: 'weights' as CategoryKey, from: 'kyatthar', to: 'g', val: 1, label: '၁ ကျပ်သား → g' },
  { cat: 'weights' as CategoryKey, from: 'peikthar', to: 'kg', val: 1, label: '၁ ပိဿာ → kg' },
  { cat: 'weights' as CategoryKey, from: 'peikthar', to: 'lb', val: 1, label: '၁ ပိဿာ → lb' },
  { cat: 'weights' as CategoryKey, from: 'kg', to: 'kyatthar', val: 1, label: '1 kg → ကျပ်သား' },
  { cat: 'liquids' as CategoryKey, from: 'tin', to: 'gal', val: 1, label: '၁ တင်း → ဂါလန်' },
  { cat: 'kitchen' as CategoryKey, from: 'tbsp', to: 'cc', val: 1, label: 'ထမင်းစားဇွန်း (၁) → cc' },
];

const BURMESE_DIGITS = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];

function toBurmeseDigits(numStr: string | number): string {
  return String(numStr).replace(/[0-9]/g, (d) => BURMESE_DIGITS[parseInt(d, 10)]);
}

function formatNumber(val: number): string {
  if (isNaN(val) || !isFinite(val)) return '0';
  const rounded = Math.round(val * 10000) / 10000;
  return String(rounded);
}

export default function WeightsMeasuresChart() {
  const [currentCategory, setCurrentCategory] = useState<CategoryKey>('weights');
  const [fromKey, setFromKey] = useState('kyatthar');
  const [toKey, setToKey] = useState('g');
  const [fromInput, setFromInput] = useState('1');
  const [toInput, setToInput] = useState('16.3');
  const [useBurmeseNumerals, setUseBurmeseNumerals] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastText, setToastText] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const calculatorRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToastText(msg);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2200);
  };

  const catData = UNIT_CATEGORIES[currentCategory];
  const fromUnit = catData.units[fromKey] || Object.values(catData.units)[0];
  const toUnit = catData.units[toKey] || Object.values(catData.units)[1];

  const computeForward = (cat: CategoryKey, fKey: string, tKey: string, valStr: string) => {
    const units = UNIT_CATEGORIES[cat].units;
    const raw = parseFloat(valStr);
    if (isNaN(raw)) {
      setToInput('');
      return;
    }
    const baseVal = raw * units[fKey].toBase;
    const result = baseVal / units[tKey].toBase;
    setToInput(formatNumber(result));
  };

  const handleFromInputChange = (valStr: string) => {
    setFromInput(valStr);
    computeForward(currentCategory, fromKey, toKey, valStr);
  };

  const handleToInputChange = (valStr: string) => {
    setToInput(valStr);
    const units = UNIT_CATEGORIES[currentCategory].units;
    const raw = parseFloat(valStr);
    if (isNaN(raw)) {
      setFromInput('');
      return;
    }
    const baseVal = raw * units[toKey].toBase;
    const result = baseVal / units[fromKey].toBase;
    setFromInput(formatNumber(result));
  };

  const switchCategory = (
    cat: CategoryKey,
    defaultFrom?: string,
    defaultTo?: string,
    defaultVal?: number
  ) => {
    const units = UNIT_CATEGORIES[cat].units;
    const keys = Object.keys(units);
    const nextFrom = defaultFrom && units[defaultFrom] ? defaultFrom : keys[0];
    const nextTo = defaultTo && units[defaultTo] ? defaultTo : keys[2] || keys[1];
    const nextVal = defaultVal !== undefined ? String(defaultVal) : fromInput;

    setCurrentCategory(cat);
    setFromKey(nextFrom);
    setToKey(nextTo);
    setFromInput(nextVal);
    computeForward(cat, nextFrom, nextTo, nextVal);
  };

  const handleSwap = () => {
    const nextFrom = toKey;
    const nextTo = fromKey;
    setFromKey(nextFrom);
    setToKey(nextTo);
    computeForward(currentCategory, nextFrom, nextTo, fromInput);
  };

  const fromNum = parseFloat(fromInput);
  const toNum = parseFloat(toInput);
  const fromDisplayStr = isNaN(fromNum) ? '0' : formatNumber(fromNum);
  const toDisplayStr = isNaN(toNum) ? '0' : formatNumber(toNum);

  const displayNum = (s: string) => (useBurmeseNumerals ? toBurmeseDigits(s) : s);

  const formulaMm = `${displayNum(fromDisplayStr)} ${fromUnit.mm} = ${displayNum(toDisplayStr)} ${toUnit.mm}`;
  const formulaEn = `${fromDisplayStr} ${fromUnit.en} = ${toDisplayStr} ${toUnit.en}`;

  const handleCopyFormula = () => {
    copyToClipboard(`${formulaMm} (${formulaEn})`);
    showToast(`ရလဒ်ကို ကူးယူပြီးပါပြီ: ${formulaMm}`);
  };

  const handleRowClick = (row: ChartRow) => {
    switchCategory(row.cat, row.from, row.to, row.val);
    if (calculatorRef.current) {
      const y = calculatorRef.current.getBoundingClientRect().top + window.scrollY - 68;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
    showToast('တွက်စက်ထဲသို့ ထည့်သွင်းပြီးပါပြီ');
  };

  const query = searchQuery.toLowerCase().trim();
  const filterRows = (rows: ChartRow[]) => {
    if (!query) return rows;
    return rows.filter((row) => {
      const text = `${row.keywords} ${row.leftMm} ${row.leftEn || ''} ${row.rightMm} ${row.rightEn || ''}`.toLowerCase();
      return text.includes(query);
    });
  };

  const filteredWeights = useMemo(() => filterRows(WEIGHT_ROWS), [query]);
  const filteredLiquids = useMemo(() => filterRows(LIQUID_ROWS), [query]);
  const filteredKitchen = useMemo(() => filterRows(KITCHEN_ROWS), [query]);
  const totalVisible = filteredWeights.length + filteredLiquids.length + filteredKitchen.length;

  return (
    <div
      className="min-h-screen bg-paper text-ink no-spinners"
      style={{
        fontFamily: '"Inter", "Noto Sans Myanmar", system-ui, sans-serif',
        fontFeatureSettings: '"cv02", "cv03", "cv04", "cv11"',
      }}
    >
      <div className="max-w-3xl mx-auto px-5 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <header className="pb-6 border-b border-line flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink mm">
              ယူနစ်ပြောင်းဇယား
            </h1>
            <p className="text-sm text-muted mt-1 mm">
              Weights &amp; Measures Conversion — ယူနစ်မာဆယ်နှင့် အပြန်အလှန်တွက်စက်
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted mm">မြန်မာဂဏန်း:</span>
            <button
              type="button"
              role="switch"
              aria-checked={useBurmeseNumerals}
              onClick={() => setUseBurmeseNumerals((prev) => !prev)}
              className="px-2.5 py-1 rounded border border-line bg-surface hover:border-accent text-ink font-medium cursor-pointer"
            >
              {useBurmeseNumerals ? '၁၂၃ (On)' : '123 (Off)'}
            </button>
          </div>
        </header>

        {/* Interactive Bi-Directional Converter */}
        <section
          ref={calculatorRef}
          aria-label="Interactive Unit Converter"
          className="bg-surface border border-line rounded-md p-5 sm:p-6 space-y-5"
        >
          {/* Category Tabs */}
          <div className="border-b border-line flex gap-6 overflow-x-auto no-scrollbar" role="tablist">
            <button
              type="button"
              onClick={() => switchCategory('weights', 'kyatthar', 'g', 1)}
              className={`pb-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors cursor-pointer mm ${
                currentCategory === 'weights'
                  ? 'border-accent text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              အလေးချိန် (Weights)
            </button>
            <button
              type="button"
              onClick={() => switchCategory('liquids', 'liter', 'cc', 1)}
              className={`pb-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors cursor-pointer mm ${
                currentCategory === 'liquids'
                  ? 'border-accent text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              အရည်နှင့် ပမာဏ (Liquids)
            </button>
            <button
              type="button"
              onClick={() => switchCategory('kitchen', 'tsp', 'cc', 1)}
              className={`pb-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors cursor-pointer mm ${
                currentCategory === 'kitchen'
                  ? 'border-accent text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              မီးဖိုချောင်သုံး (Kitchen)
            </button>
          </div>

          {/* Bi-Directional Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-4 items-end">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="wm-input-from" className="text-xs font-medium text-muted uppercase tracking-wider">
                  From
                </label>
                <span className="text-xs text-muted">{toBurmeseDigits(fromDisplayStr)}</span>
              </div>
              <input
                type="number"
                id="wm-input-from"
                value={fromInput}
                onChange={(e) => handleFromInputChange(e.target.value)}
                step="any"
                min="0"
                inputMode="decimal"
                placeholder="0"
                className="w-full tabular text-2xl font-medium text-ink bg-paper border border-line focus:border-accent rounded px-3.5 py-2.5 outline-none"
              />
              <select
                value={fromKey}
                onChange={(e) => {
                  const nextFrom = e.target.value;
                  setFromKey(nextFrom);
                  computeForward(currentCategory, nextFrom, toKey, fromInput);
                }}
                className="w-full text-sm text-ink bg-surface border border-line focus:border-accent rounded px-3 py-2 outline-none cursor-pointer mm"
              >
                {Object.entries(catData.units).map(([key, unit]) => (
                  <option key={key} value={key}>
                    {unit.mm} ({unit.en})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex sm:flex-col items-center justify-center sm:pb-1.5">
              <button
                type="button"
                onClick={handleSwap}
                title="Swap Units"
                className="w-9 h-9 rounded border border-line bg-surface hover:bg-paper text-ink text-base flex items-center justify-center transition-colors cursor-pointer"
              >
                ⇄
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="wm-input-to" className="text-xs font-medium text-muted uppercase tracking-wider">
                  To
                </label>
                <span className="text-xs text-muted">{toBurmeseDigits(toDisplayStr)}</span>
              </div>
              <input
                type="number"
                id="wm-input-to"
                value={toInput}
                onChange={(e) => handleToInputChange(e.target.value)}
                step="any"
                min="0"
                inputMode="decimal"
                placeholder="0"
                className="w-full tabular text-2xl font-semibold text-ink bg-paper border border-line focus:border-accent rounded px-3.5 py-2.5 outline-none"
              />
              <select
                value={toKey}
                onChange={(e) => {
                  const nextTo = e.target.value;
                  setToKey(nextTo);
                  computeForward(currentCategory, fromKey, nextTo, fromInput);
                }}
                className="w-full text-sm text-ink bg-surface border border-line focus:border-accent rounded px-3 py-2 outline-none cursor-pointer mm"
              >
                {Object.entries(catData.units).map(([key, unit]) => (
                  <option key={key} value={key}>
                    {unit.mm} ({unit.en})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Formula Line */}
          <div className="pt-4 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="text-ink font-medium mm">
              {formulaMm} <span className="text-muted font-normal ml-1">({formulaEn})</span>
            </div>
            <button
              type="button"
              onClick={handleCopyFormula}
              className="text-muted hover:text-ink underline underline-offset-4 cursor-pointer self-start sm:self-auto mm"
            >
              ကူးယူရန် (Copy)
            </button>
          </div>

          {/* Quick Presets */}
          <div className="pt-3 border-t border-line flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
            <span className="text-muted/70">Presets:</span>
            {QUICK_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => switchCategory(p.cat, p.from, p.to, p.val)}
                className="hover:text-ink underline underline-offset-4 decoration-line hover:decoration-ink cursor-pointer mm"
              >
                {p.label}
              </button>
            ))}
          </div>
        </section>

        {/* Search Bar */}
        <div>
          <div className="relative">
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ယူနစ်ရှာဖွေရန်... (ဥပမာ - ကျပ်သား, ပိဿာ, Kyat-Thar, Tin, tbsp)"
              className="w-full px-3.5 py-2.5 pr-20 rounded border border-line bg-surface text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-accent"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted hover:text-ink underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          {query.length > 0 && (
            <p className="text-xs text-muted mt-1.5 mm">
              {totalVisible > 0
                ? `ရှာဖွေတွေ့ရှိမှု: ${toBurmeseDigits(totalVisible)} ခု (${totalVisible} matches)`
                : 'ရှာဖွေမှုနှင့် ကိုက်ညီသော ယူနစ် မတွေ့ရှိပါ'}
            </p>
          )}
        </div>

        {/* Reference Tables */}
        <div className="space-y-8">
          {filteredWeights.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between pb-2 mb-2 border-b border-line">
                <h2 className="text-xs font-medium text-muted uppercase tracking-wider mm">
                  အလေးချိန် (Weights)
                </h2>
                <span className="text-xs text-muted mm">နှိပ်၍ တွက်ချက်ပါ</span>
              </div>
              <div className="bg-surface border border-line rounded-md divide-y divide-line">
                {filteredWeights.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => handleRowClick(row)}
                    className="w-full grid grid-cols-[1fr_auto_1fr] items-center px-4 py-2.5 text-left hover:bg-paper transition-colors cursor-pointer"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-sm font-medium text-ink mm">{row.leftMm}</span>
                      <span className="text-xs text-muted">{row.leftEn}</span>
                    </div>
                    <span className="px-3 text-muted text-sm">→</span>
                    <div className="flex flex-wrap items-baseline justify-end gap-x-2 text-right">
                      <span className="text-sm font-medium text-ink mm">{row.rightMm}</span>
                      <span className="text-xs text-muted tabular">{row.rightEn}</span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {filteredLiquids.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between pb-2 mb-2 border-b border-line">
                <h2 className="text-xs font-medium text-muted uppercase tracking-wider mm">
                  အရည်နှင့် ပမာဏ (Liquids &amp; Volume)
                </h2>
                <span className="text-xs text-muted mm">နှိပ်၍ တွက်ချက်ပါ</span>
              </div>
              <div className="bg-surface border border-line rounded-md divide-y divide-line">
                {filteredLiquids.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => handleRowClick(row)}
                    className="w-full grid grid-cols-[1fr_auto_1fr] items-center px-4 py-2.5 text-left hover:bg-paper transition-colors cursor-pointer"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-sm font-medium text-ink mm">{row.leftMm}</span>
                      <span className="text-xs text-muted">{row.leftEn}</span>
                    </div>
                    <span className="px-3 text-muted text-sm">→</span>
                    <div className="flex flex-wrap items-baseline justify-end gap-x-2 text-right">
                      <span className="text-sm font-medium text-ink mm">{row.rightMm}</span>
                      <span className="text-xs text-muted tabular">{row.rightEn}</span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {filteredKitchen.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between pb-2 mb-2 border-b border-line">
                <h2 className="text-xs font-medium text-muted uppercase tracking-wider mm">
                  မီးဖိုချောင်သုံး အလေးချိန် (Kitchen Measures)
                </h2>
                <span className="text-xs text-muted mm">နှိပ်၍ တွက်ချက်ပါ</span>
              </div>
              <div className="bg-surface border border-line rounded-md divide-y divide-line">
                {filteredKitchen.map((row) =>
                  row.centered ? (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => handleRowClick(row)}
                      className="w-full px-4 py-2.5 text-center hover:bg-paper transition-colors cursor-pointer text-sm font-medium text-ink mm"
                    >
                      {row.leftMm} = {row.rightMm}{' '}
                      <span className="text-xs text-muted font-normal">({row.rightEn})</span>
                    </button>
                  ) : (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => handleRowClick(row)}
                      className="w-full grid grid-cols-[1fr_auto_1fr] items-center px-4 py-2.5 text-left hover:bg-paper transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-medium text-ink mm">{row.leftMm}</span>
                      <span className="px-3 text-muted text-sm">→</span>
                      <div className="flex flex-wrap items-baseline justify-end gap-x-2 text-right">
                        <span className="text-sm font-medium text-ink mm">{row.rightMm}</span>
                        {row.rightEn && <span className="text-xs text-muted">({row.rightEn})</span>}
                      </div>
                    </button>
                  )
                )}
              </div>
            </section>
          )}
        </div>

        {/* Interactive Memorize */}
        <MemorizeSection
          storageKey="weights-chart"
          title="ယူနစ်ပြောင်းဇယား လေ့ကျင့်ကျက်မှတ်ရန် (Memorize Chart)"
          cards={CHART_MEMORIZE_CARDS}
        />

        {/* Toast */}
        <div
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-accent text-white px-4 py-2.5 rounded text-xs sm:text-sm pointer-events-none transition-all duration-200 ${
            toastVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          {toastText}
        </div>

        <footer className="pt-6 border-t border-line text-xs text-muted text-center mm">
          မြန်မာရိုးရာ အလေးချိန်နှင့် အတိုင်းအတာ ယူနစ်ပြောင်းလဲမှု ဇယား • Myanmar Weights &amp; Measures Reference
        </footer>
      </div>
    </div>
  );
}

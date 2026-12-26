import { useRef, useState } from 'react';
import { copyToClipboard } from '../utils/clipboard';
import MemorizeSection, { type MemorizeCard } from '../components/MemorizeSection';

const VISUAL_MEMORIZE_CARDS: MemorizeCard[] = [
  { id: 'v1', prompt: '၁ ပိဿာ (1 Viss) သည် ကီလိုဂရမ် ဘယ်လောက်ရှိသနည်း?', answer: '1.6 kg (ဈေးသုံး) / 1.6329 kg (အတိအကျ)', hint: 'ဈေးသုံးတွင် 1,600 g ဖြင့် တွက်လေ့ရှိသည်' },
  { id: 'v2', prompt: '၁ ပိဿာတွင် ကျပ်သား ဘယ်နှစ်ကျပ်သား ရှိသနည်း?', answer: '၁၀၀ ကျပ်သား', hint: '၅၀ ကျပ်သား = ပိဿာဝက် (0.5 Viss)' },
  { id: 'v3', prompt: '၁ ကျပ်သားတွင် ပဲ ဘယ်နှစ်ပဲ ရှိသနည်း?', answer: '၁၆ ပဲ', hint: '၁ ပိဿာ = ၁၀၀ ကျပ်သား = ၁၆၀၀ ပဲ' },
  { id: 'v4', prompt: 'ရေ ၁ Imperial ဂါလန်၏ ခန့်မှန်းအလေးချိန်မှာ?', answer: '≈ 10 lb (4.55 kg)', hint: 'ရေ 1 L = 1 kg ဖြစ်သည်' },
  { id: 'v5', prompt: 'ဂျုံမှုန့် ၁ ခွက် (250 ml) ၏ ခန့်မှန်းအလေးချိန်မှာ?', answer: '≈ 150 g', hint: '၂ ခွက် = 300 g' },
  { id: 'v6', prompt: '၁ ဆွမ်း (1 Handful) သည် ဘယ်နှစ် ml ရှိသနည်း?', answer: '50 ml (၃ ဆွမ်း = 150 ml)', hint: 'လက်တစ်ဆုပ်စာ ပမာဏ' },
  { id: 'v7', prompt: 'ဆန် ၁ တင်းတွင် ပြည်နှင့် နို့ဆီဗူး ဘယ်လောက်ရှိသနည်း?', answer: '၁၆ ပြည် = ၁၂၈ နို့ဆီဗူး', hint: '၁ ပြည် = ၈ နို့ဆီဗူး (16 × 8 = 128)' },
  { id: 'v8', prompt: 'ဆန် ၁ ပြည်တွင် နို့ဆီဗူး ဘယ်နှစ်ဗူး ရှိသနည်း?', answer: '၈ နို့ဆီဗူး', hint: 'နို့ဆီဗူး ၁ ဗူး ≈ 320 ml' },
  { id: 'v9', prompt: 'ဆန်အတိုင်းအတာ ၁ ခွဲ နှင့် ၁ စိတ်သည် ဘယ်နှစ်ပြည်စီနည်း?', answer: '၁ ခွဲ = ၈ ပြည် · ၁ စိတ် = ၄ ပြည်', hint: '၁ တင်း (၁၆ ပြည်) ၏ တစ်ဝက် = ၁ ခွဲ၊ လေးပုံတစ်ပုံ = ၁ စိတ်' },
];

type TabKey = 'weight' | 'volume' | 'kitchen' | 'market' | 'reference';
type WeightUnit = 'viss' | 'kyattha' | 'kg' | 'g' | 'lb' | 'oz';
type VolumeUnit = 'imp_gal' | 'us_gal' | 'l' | 'ml' | 'cup' | 'tbsp' | 'tsp' | 'pyi' | 'nozibu';
type GrainUnit = 'tint' | 'khwal' | 'sate' | 'pyi' | 'nozibu';
type MarketBaseUnit = 'viss' | 'kg';
type MarketQtyUnit = 'kyattha' | 'g' | 'viss' | 'kg';

const MY_DIGITS = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];

const VOLUME_ML: Record<VolumeUnit, number> = {
  imp_gal: 4546.09,
  us_gal: 3785.41,
  l: 1000,
  ml: 1,
  cup: 250,
  tbsp: 15,
  tsp: 5,
  pyi: 2560,
  nozibu: 320,
};

const GRAIN_NOZIBU: Record<GrainUnit, number> = {
  tint: 128,
  khwal: 64,
  sate: 32,
  pyi: 8,
  nozibu: 1,
};

const REF_CARDS = [
  {
    id: 'part1',
    keywords: 'part 1 basic weight kg g lb pound gram',
    title: 'အပိုင်း ၁: အခြေခံ အလေးချိန် (Basic Weights)',
    rows: [
      { left: '1 kg', right: '1,000 g (၁၀၀၀ ဂရမ်)' },
      { left: '1 kg', right: '2.2 lb (၂.၂ ပေါင်)' },
      { left: '1 lb', right: '450 g (ဈေးသုံး) / 453.59 g (အတိအကျ)' },
    ],
  },
  {
    id: 'part2',
    keywords: 'part 2 burmese weight viss kyattha oz lb kg g ပိဿာ ကျပ်သား',
    title: 'အပိုင်း ၂: မြန်မာ့ အလေးချိန်ယူနစ်များ (Burmese Weights)',
    rows: [
      { left: '1 viss (၁ ပိဿာ)', right: '1.6 kg / 1,600 g' },
      { left: '1 viss (၁ ပိဿာ)', right: '57.6 oz / 3.5 lb' },
      { left: '1 kyat-tha (၁ ကျပ်သား)', right: '16.3 g / 0.576 oz' },
      { left: '1 kg', right: '60 – 61.2 ကျပ်သား' },
      { left: '1 g', right: '0.061 ကျပ်သား' },
    ],
  },
  {
    id: 'part3',
    keywords: 'part 3 volume cup spoon litre ml oz tbsp tsp ခွက် ဇွန်း လီတာ',
    title: 'အပိုင်း ၃: ပမာဏနှင့် ခွက်/ဇွန်း တိုင်းတာမှု (Volume)',
    rows: [
      { left: '1 L (၁ လီတာ)', right: '1,000 ml (cc)' },
      { left: '1 cup (၁ ခွက်)', right: '250 ml / 8 oz' },
      { left: '1 tbsp (စားပွဲတင်ဇွန်း)', right: '15 ml' },
      { left: '1 tsp (လက်ဖက်ရည်ဇွန်း)', right: '5 ml' },
    ],
  },
  {
    id: 'part4',
    keywords: 'part 4 special quirky gallon water lb handful flour tsp tbsp cup တင်း ဆွမ်း ဂျုံ',
    title: 'အပိုင်း ၄: သီးသန့်နှင့် ဆန်းဆန်း တိုင်းတာမှုများ (Special)',
    rows: [
      { left: '1 gallon water (ရေ)', right: '10 lb (ပေါင်)' },
      { left: '1 တင်း', right: '9 ဂါလန် (approx.)' },
      { left: 'Handful (၁ ဆွမ်း)', right: '50 ml' },
      { left: '3 handfuls (၃ ဆွမ်း)', right: '150 ml' },
      { left: '1 cup flour (ဂျုံမှုန့်)', right: '150 g' },
      { left: '3 tsp = 1 tbsp', right: '16 tbsp ≈ 1 cup' },
    ],
  },
];

export default function VisualScaleConverter() {
  const [activeTab, setActiveTab] = useState<TabKey>('weight');
  const [isMarketMode, setIsMarketMode] = useState(true);
  const [useBurmeseDigits, setUseBurmeseDigits] = useState(false);

  // Weight state
  const [weightInput, setWeightInput] = useState('1');
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('viss');
  const weightInputRef = useRef<HTMLInputElement | null>(null);

  // Volume state
  const [volumeInput, setVolumeInput] = useState('1');
  const [volumeUnit, setVolumeUnit] = useState<VolumeUnit>('imp_gal');
  const volumeInputRef = useRef<HTMLInputElement | null>(null);

  // Kitchen state
  const [jugMl, setJugMl] = useState(0);
  const [grainInput, setGrainInput] = useState('1');
  const [grainUnit, setGrainUnit] = useState<GrainUnit>('tint');

  // Market Price state
  const [priceBase, setPriceBase] = useState('20000');
  const [priceBaseUnit, setPriceBaseUnit] = useState<MarketBaseUnit>('viss');
  const [priceQty, setPriceQty] = useState('25');
  const [priceQtyUnit, setPriceQtyUnit] = useState<MarketQtyUnit>('kyattha');
  const [sliderKt, setSliderKt] = useState(25);
  const [activePillKt, setActivePillKt] = useState<number | null>(25);

  // Reference state
  const [refSearch, setRefSearch] = useState('');

  // Toast state
  const [toastMsg, setToastMsg] = useState('Copied');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const toDisplayDigits = (str: string | number): string => {
    if (!useBurmeseDigits) return String(str);
    return String(str).replace(/\d/g, (d) => MY_DIGITS[Number(d)]);
  };

  const formatNum = (num: number, decimals = 2): string => {
    if (!isFinite(num)) return toDisplayDigits('0');
    const fixed = Number(num.toFixed(decimals));
    const formatted = fixed.toLocaleString('en-US', { maximumFractionDigits: decimals });
    return toDisplayDigits(formatted);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2000);
  };

  const handleCopy = (text: string) => {
    copyToClipboard(text);
    showToast(`Copied: ${text}`);
  };

  // Weight calculations
  const vissG = isMarketMode ? 1600 : 1632.93;
  const lbG = isMarketMode ? 450 : 453.592;
  const weightFactors: Record<WeightUnit, number> = {
    viss: vissG,
    kyattha: vissG / 100,
    kg: 1000,
    g: 1,
    lb: lbG,
    oz: lbG / 16,
  };

  const rawW = parseFloat(weightInput);
  const safeW = isNaN(rawW) || rawW < 0 ? 0 : rawW;
  const grams = safeW * weightFactors[weightUnit];
  const diffRatio = (grams - 1000) / 1000;
  const scaleAngle = Math.max(-14, Math.min(14, -diffRatio * 12));
  const svgLeftWeight = grams >= 1000 ? `${(grams / 1000).toFixed(1)}k` : `${Math.round(grams)}g`;

  let scaleCaption = '၁ ကီလိုဂရမ်နှင့် အလေးချိန် ညီမျှနီးပါး ဖြစ်ပါသည်။';
  if (grams === 0) scaleCaption = 'ပမာဏ ရိုက်ထည့်၍ နှိုင်းယှဉ်ကြည့်ပါ။';
  else if (grams > 1020) scaleCaption = 'ဤအလေးချိန်သည် ၁ ကီလိုဂရမ်ထက် ပိုလေးပါသည်။';
  else if (grams < 980) scaleCaption = 'ဤအလေးချိန်သည် ၁ ကီလိုဂရမ်ထက် ပေါ့ပါသည်။';

  const totalPe = (grams / weightFactors.kyattha) * 16;
  const wViss = Math.floor(totalPe / 1600);
  const remAfterViss = totalPe - wViss * 1600;
  const wKyattha = Math.floor(remAfterViss / 16);
  const wPe = Math.round(remAfterViss - wKyattha * 16);
  const totalUnitsForBar = Math.max(1, wViss * 100 + wKyattha + wPe / 16);

  const weightMeta: { key: WeightUnit; label: string; dec: number }[] = [
    { key: 'viss', label: 'ပိဿာ (Viss)', dec: 3 },
    { key: 'kyattha', label: 'ကျပ်သား (Kyat-tha)', dec: 2 },
    { key: 'kg', label: 'ကီလိုဂရမ် (kg)', dec: 3 },
    { key: 'g', label: 'ဂရမ် (g)', dec: 1 },
    { key: 'lb', label: 'ပေါင် (lb)', dec: 2 },
    { key: 'oz', label: 'အောင်စ (oz)', dec: 2 },
  ];

  // Volume calculations
  const rawV = parseFloat(volumeInput);
  const safeV = isNaN(rawV) || rawV < 0 ? 0 : rawV;
  const volumeMl = safeV * VOLUME_ML[volumeUnit];
  const waterKg = volumeMl / 1000;
  const waterLb = waterKg * 2.20462;
  const waterViss = waterKg / (isMarketMode ? 1.6 : 1.63293);

  const volumeMeta: { key: VolumeUnit; label: string; dec: number }[] = [
    { key: 'l', label: 'လီတာ (Liter)', dec: 3 },
    { key: 'ml', label: 'မီလီလီတာ (ml)', dec: 0 },
    { key: 'imp_gal', label: 'Imperial ဂါလန် (UK)', dec: 3 },
    { key: 'us_gal', label: 'US ဂါလန် (US)', dec: 3 },
    { key: 'cup', label: 'ခွက် (Cup - 250ml)', dec: 2 },
    { key: 'tbsp', label: 'စားပွဲတင်ဇွန်း (tbsp)', dec: 1 },
    { key: 'tsp', label: 'လက်ဖက်ရည်ဇွန်း (tsp)', dec: 1 },
    { key: 'pyi', label: 'ပြည် (Pyi)', dec: 2 },
    { key: 'nozibu', label: 'နို့ဆီဗူး (Nozibu)', dec: 2 },
  ];

  // Jug calculations
  const clampedJug = Math.min(500, Math.max(0, jugMl));
  const jugH = (clampedJug / 500) * 160;
  const jugY = 196 - jugH;

  // Grain calculations
  const rawG = parseFloat(grainInput);
  const safeG = isNaN(rawG) || rawG < 0 ? 0 : rawG;
  const totalNozibu = safeG * GRAIN_NOZIBU[grainUnit];

  const grainItems: { key: GrainUnit; label: string; dec: number }[] = [
    { key: 'tint', label: 'တင်း (Tin)', dec: 2 },
    { key: 'khwal', label: 'ခွဲ (Khwal)', dec: 2 },
    { key: 'sate', label: 'စိတ် (Sate)', dec: 2 },
    { key: 'pyi', label: 'ပြည် (Pyi)', dec: 1 },
    { key: 'nozibu', label: 'နို့ဆီဗူး', dec: 0 },
  ];

  // Market Price calculations
  const safeBasePrice = Math.max(0, parseFloat(priceBase) || 0);
  const safePriceQty = Math.max(0, parseFloat(priceQty) || 0);
  const pricePerGram = priceBaseUnit === 'viss' ? safeBasePrice / vissG : safeBasePrice / 1000;
  let marketGrams = safePriceQty;
  if (priceQtyUnit === 'kyattha') marketGrams = safePriceQty * (vissG / 100);
  else if (priceQtyUnit === 'viss') marketGrams = safePriceQty * vissG;
  else if (priceQtyUnit === 'kg') marketGrams = safePriceQty * 1000;
  const totalMMK = marketGrams * pricePerGram;

  // Quick scenarios
  const handleScenario = (s: string) => {
    if (s === 'water_gal') {
      setActiveTab('volume');
      setVolumeInput('1');
      setVolumeUnit('imp_gal');
    } else if (s === 'market_half') {
      setActiveTab('weight');
      setWeightInput('50');
      setWeightUnit('kyattha');
    } else if (s === 'cake_lb') {
      setActiveTab('weight');
      setWeightInput('1');
      setWeightUnit('lb');
    } else if (s === 'flour_cup') {
      setActiveTab('kitchen');
      setJugMl(250);
    } else if (s === 'rice_pyi') {
      setActiveTab('kitchen');
      setGrainInput('1');
      setGrainUnit('pyi');
    }
  };

  const refQuery = refSearch.trim().toLowerCase();
  const visibleRefCards = REF_CARDS.filter((card) => {
    if (!refQuery) return true;
    const text =
      `${card.title} ${card.keywords} ${card.rows.map((r) => `${r.left} ${r.right}`).join(' ')}`.toLowerCase();
    return text.includes(refQuery);
  });

  const navTabs: { key: TabKey; label: string }[] = [
    { key: 'weight', label: 'အလေးချိန် (Weight)' },
    { key: 'volume', label: 'အရည်/ခွက် (Volume)' },
    { key: 'kitchen', label: 'မီးဖိုချောင် (Kitchen)' },
    { key: 'market', label: 'ဈေးတွက်စက် (Price)' },
    { key: 'reference', label: 'ဇယား (Reference)' },
  ];

  return (
    <div
      className="min-h-screen bg-paper text-ink no-spinners"
      style={{
        fontFamily: '"Inter", "Noto Sans Myanmar", system-ui, sans-serif',
        fontFeatureSettings: '"cv02", "cv03", "cv04", "cv11"',
      }}
    >
      <div className="max-w-4xl mx-auto px-5 py-8 sm:py-12 space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink mm">
              မြန်မာ ယူနစ်ပြောင်းလဲစက်
            </h1>
            <p className="text-sm text-muted mt-1">
              Myanmar Unit Converter &amp; Visual Scale
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setIsMarketMode((prev) => !prev)}
              className="px-2.5 py-1.5 rounded border border-line bg-surface hover:border-accent text-ink font-medium cursor-pointer mm"
            >
              {isMarketMode ? 'ဈေးသုံး (1.6 kg)' : 'အတိအကျ (1.633 kg)'}
            </button>
            <button
              type="button"
              onClick={() => setUseBurmeseDigits((prev) => !prev)}
              className="px-2.5 py-1.5 rounded border border-line bg-surface hover:border-accent text-ink font-medium cursor-pointer"
            >
              {useBurmeseDigits ? '၁၂၃' : '123'}
            </button>
          </div>
        </header>

        {/* Quick Scenarios */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
          <span className="text-muted/70 mm">အမြန်တွက်ရန်:</span>
          <button type="button" onClick={() => handleScenario('water_gal')} className="hover:text-ink underline underline-offset-4 cursor-pointer mm">
            ရေ ၁ ဂါလန် (10 lb)
          </button>
          <button type="button" onClick={() => handleScenario('market_half')} className="hover:text-ink underline underline-offset-4 cursor-pointer mm">
            ၅၀ ကျပ်သား (800 g)
          </button>
          <button type="button" onClick={() => handleScenario('cake_lb')} className="hover:text-ink underline underline-offset-4 cursor-pointer mm">
            ကိတ်မုန့် ၁ ပေါင် (450 g)
          </button>
          <button type="button" onClick={() => handleScenario('flour_cup')} className="hover:text-ink underline underline-offset-4 cursor-pointer mm">
            ဂျုံ ၁ ခွက် (150 g)
          </button>
          <button type="button" onClick={() => handleScenario('rice_pyi')} className="hover:text-ink underline underline-offset-4 cursor-pointer mm">
            ဆန် ၁ ပြည် (၈ ဗူး)
          </button>
        </div>

        {/* Underline Tab Bar */}
        <nav aria-label="Main Tabs" className="border-b border-line overflow-x-auto no-scrollbar">
          <div className="flex gap-6 min-w-max">
            {navTabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`pb-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors cursor-pointer mm ${
                    active
                      ? 'border-accent text-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* TAB 1: WEIGHT */}
        {activeTab === 'weight' && (
          <section className="space-y-6">
            <div className="bg-surface border border-line rounded-md p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="vs-weight-input" className="block text-xs font-medium text-muted mb-1.5 mm">
                    ပမာဏ (Amount)
                  </label>
                  <div className="relative">
                    <input
                      ref={weightInputRef}
                      type="number"
                      inputMode="decimal"
                      id="vs-weight-input"
                      value={weightInput}
                      onChange={(e) => setWeightInput(e.target.value)}
                      min="0"
                      step="any"
                      placeholder="0"
                      className="w-full text-2xl font-medium tabular text-ink bg-paper border border-line rounded px-3.5 py-2.5 pr-10 focus:border-accent outline-none"
                    />
                    {weightInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setWeightInput('');
                          weightInputRef.current?.focus();
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink text-sm cursor-pointer"
                        title="Clear"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="vs-weight-unit" className="block text-xs font-medium text-muted mb-1.5 mm">
                    မူရင်း ယူနစ် (Unit)
                  </label>
                  <select
                    id="vs-weight-unit"
                    value={weightUnit}
                    onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
                    className="w-full text-sm font-medium text-ink bg-surface border border-line rounded px-3 py-3.5 focus:border-accent outline-none cursor-pointer mm"
                  >
                    <option value="viss">ပိဿာ (Viss)</option>
                    <option value="kyattha">ကျပ်သား (Kyat-tha)</option>
                    <option value="kg">ကီလိုဂရမ် (kg)</option>
                    <option value="g">ဂရမ် (g)</option>
                    <option value="lb">ပေါင် (lb)</option>
                    <option value="oz">အောင်စ (oz)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-line text-xs">
                <span className="text-muted mm">အမြန်ရွေးရန်:</span>
                {['0.25', '0.5', '1', '2', '5', '10'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setWeightInput(val)}
                    className="px-2.5 py-1 rounded border border-line bg-paper hover:border-accent text-ink tabular cursor-pointer"
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Balance Scale & Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 bg-surface border border-line rounded-md p-5 flex flex-col items-center justify-between">
                <div className="w-full flex items-center justify-between mb-1">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-muted">
                    Balance Scale
                  </h3>
                  <span className="text-xs text-muted">vs 1 kg</span>
                </div>

                <svg viewBox="0 0 280 155" className="w-full max-w-[260px] h-auto" aria-label="Animated balance scale">
                  <rect x="85" y="138" width="110" height="8" rx="4" fill="#1F2937"></rect>
                  <rect x="108" y="131" width="64" height="8" rx="2" fill="#374151"></rect>
                  <rect x="136" y="54" width="8" height="80" rx="2" fill="#4B5563"></rect>
                  <circle cx="140" cy="52" r="6" fill="#1F2937"></circle>

                  <g className="scale-beam-group" style={{ transform: `rotate(${scaleAngle}deg)` }}>
                    <rect x="42" y="55" width="196" height="6" rx="3" fill="#1F2937"></rect>
                    <line x1="56" y1="61" x2="36" y2="104" stroke="#6B7280" strokeWidth="1.5"></line>
                    <line x1="56" y1="61" x2="76" y2="104" stroke="#6B7280" strokeWidth="1.5"></line>
                    <path d="M26 104 Q56 120 86 104 Z" fill="#D1D5DB" stroke="#374151" strokeWidth="1.5"></path>
                    <rect x="42" y="84" width="28" height="20" rx="3" fill="#1F2937"></rect>
                    <text x="56" y="97" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="600">
                      {svgLeftWeight}
                    </text>

                    <line x1="224" y1="61" x2="204" y2="104" stroke="#6B7280" strokeWidth="1.5"></line>
                    <line x1="224" y1="61" x2="244" y2="104" stroke="#6B7280" strokeWidth="1.5"></line>
                    <path d="M194 104 Q224 120 254 104 Z" fill="#D1D5DB" stroke="#374151" strokeWidth="1.5"></path>
                    <rect x="210" y="86" width="28" height="18" rx="3" fill="#6B7280"></rect>
                    <text x="224" y="98" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="600">
                      1kg
                    </text>
                  </g>
                </svg>

                <p className="text-xs text-muted text-center mm mt-1">{scaleCaption}</p>
              </div>

              <div className="lg:col-span-7 bg-surface border border-line rounded-md p-5 flex flex-col justify-center space-y-4">
                <div>
                  <h3 className="text-xs font-medium uppercase tracking-wider text-muted mm">
                    မြန်မာ့အလေးချိန် ခွဲခြမ်းပြသချက်
                  </h3>
                  <div className="text-xl font-semibold text-ink mt-1 mm tabular">
                    {toDisplayDigits(wViss)} ပိဿာ · {toDisplayDigits(wKyattha)} ကျပ်သား ·{' '}
                    {toDisplayDigits(wPe)} ပဲ
                  </div>
                </div>

                <div className="w-full h-3 rounded bg-paper border border-line overflow-hidden flex">
                  <div
                    className="h-full bg-accent transition-all duration-300"
                    style={{ width: `${((wViss * 100) / totalUnitsForBar) * 100}%` }}
                  />
                  <div
                    className="h-full bg-slate-400 transition-all duration-300"
                    style={{ width: `${(wKyattha / totalUnitsForBar) * 100}%` }}
                  />
                  <div
                    className="h-full bg-slate-300 transition-all duration-300"
                    style={{ width: `${(wPe / 16 / totalUnitsForBar) * 100}%` }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded bg-paper border border-line text-center">
                    <div className="text-xs text-muted mm">ပိဿာ</div>
                    <div className="text-lg font-semibold text-ink tabular">{toDisplayDigits(wViss)}</div>
                  </div>
                  <div className="p-3 rounded bg-paper border border-line text-center">
                    <div className="text-xs text-muted mm">ကျပ်သား</div>
                    <div className="text-lg font-semibold text-ink tabular">{toDisplayDigits(wKyattha)}</div>
                  </div>
                  <div className="p-3 rounded bg-paper border border-line text-center">
                    <div className="text-xs text-muted mm">ပဲ</div>
                    <div className="text-lg font-semibold text-ink tabular">{toDisplayDigits(wPe)}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Weight Results Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {weightMeta.map((item) => {
                const resultVal = grams / weightFactors[item.key];
                const displayVal = formatNum(resultVal, item.dec);
                const rawCopy = `${resultVal.toFixed(item.dec).replace(/\.?0+$/, '')} ${item.key}`;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleCopy(rawCopy)}
                    className={`text-left rounded-md p-4 border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      item.key === weightUnit
                        ? 'bg-paper border-accent'
                        : 'bg-surface border-line hover:bg-paper'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-muted mm truncate">{item.label}</div>
                      <div className="text-xl font-semibold text-ink tabular truncate mt-0.5">
                        {displayVal}
                      </div>
                    </div>
                    <span className="text-xs text-muted">Copy</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 2: VOLUME */}
        {activeTab === 'volume' && (
          <section className="space-y-6">
            <div className="bg-surface border border-line rounded-md p-5 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="vs-volume-input" className="block text-xs font-medium text-muted mb-1.5 mm">
                    ပမာဏ (Amount)
                  </label>
                  <div className="relative">
                    <input
                      ref={volumeInputRef}
                      type="number"
                      inputMode="decimal"
                      id="vs-volume-input"
                      value={volumeInput}
                      onChange={(e) => setVolumeInput(e.target.value)}
                      min="0"
                      step="any"
                      placeholder="0"
                      className="w-full text-2xl font-medium tabular text-ink bg-paper border border-line rounded px-3.5 py-2.5 pr-10 focus:border-accent outline-none"
                    />
                    {volumeInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setVolumeInput('');
                          volumeInputRef.current?.focus();
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink text-sm cursor-pointer"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="vs-volume-unit" className="block text-xs font-medium text-muted mb-1.5 mm">
                    မူရင်း ယူနစ် (Unit)
                  </label>
                  <select
                    id="vs-volume-unit"
                    value={volumeUnit}
                    onChange={(e) => setVolumeUnit(e.target.value as VolumeUnit)}
                    className="w-full text-sm font-medium text-ink bg-surface border border-line rounded px-3 py-3.5 focus:border-accent outline-none cursor-pointer mm"
                  >
                    <option value="imp_gal">Imperial ဂါလန် (UK Gallon - 4.546 L)</option>
                    <option value="us_gal">US ဂါလန် (US Gallon - 3.785 L)</option>
                    <option value="l">လီတာ (Liter - L)</option>
                    <option value="ml">မီလီလီတာ (ml / cc)</option>
                    <option value="cup">ခွက် (Cup - 250 ml)</option>
                    <option value="tbsp">စားပွဲတင်ဇွန်း (tbsp - 15 ml)</option>
                    <option value="tsp">လက်ဖက်ရည်ဇွန်း (tsp - 5 ml)</option>
                    <option value="pyi">ပြည် (Pyi - 8 နို့ဆီဗူး)</option>
                    <option value="nozibu">နို့ဆီဗူး (Nozibu Tin - ~320 ml)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-surface border border-line rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-muted">
                  Water Weight (1 Imp Gal ≈ 10 lb)
                </div>
                <div className="text-sm text-ink mt-0.5 mm">
                  ရေ ၁ လီတာ = ၁ ကီလိုဂရမ် အချိုးဖြင့် ခန့်မှန်းတွက်ချက်ထားပါသည်။
                </div>
              </div>
              <div className="sm:text-right tabular shrink-0">
                <div className="text-xl font-semibold text-ink">{formatNum(waterLb, 2)} lb</div>
                <div className="text-xs text-muted">
                  {formatNum(waterKg, 2)} kg · {formatNum(waterViss, 2)} Viss
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {volumeMeta.map((item) => {
                const resultVal = volumeMl / VOLUME_ML[item.key];
                const displayVal = formatNum(resultVal, item.dec);
                const rawCopy = `${resultVal.toFixed(item.dec).replace(/\.?0+$/, '')} ${item.key}`;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleCopy(rawCopy)}
                    className="text-left bg-surface border border-line hover:bg-paper rounded-md p-4 transition-colors cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-muted mm truncate">{item.label}</div>
                      <div className="text-xl font-semibold text-ink tabular truncate mt-0.5">
                        {displayVal}
                      </div>
                    </div>
                    <span className="text-xs text-muted">Copy</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3: KITCHEN & GRAIN */}
        {activeTab === 'kitchen' && (
          <section className="space-y-6">
            <div className="bg-surface border border-line rounded-md p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-line">
                <div>
                  <h2 className="text-base font-semibold text-ink mm">
                    ခွက်ချိန်တိုင်းကိရိယာ (Measuring Jug)
                  </h2>
                  <p className="text-xs text-muted mm">
                    ခလုတ်များကို နှိပ်၍ ရေနှင့် ဂျုံမှုန့် အလေးချိန်ကို ကြည့်ရှုပါ။
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setJugMl(0)}
                  className="text-xs text-muted hover:text-ink underline underline-offset-4 cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5 flex justify-center">
                  <svg viewBox="0 0 200 220" className="w-44 sm:w-48 h-auto" aria-label="Interactive Measuring Jug">
                    <defs>
                      <clipPath id="vs-jug-clip">
                        <rect x="44" y="34" width="102" height="162" rx="10"></rect>
                      </clipPath>
                    </defs>
                    <path d="M146 66 H168 A16 16 0 0 1 184 82 V136 A16 16 0 0 1 168 152 H146" fill="none" stroke="#9CA3AF" strokeWidth="8" strokeLinecap="round"></path>
                    <g clipPath="url(#vs-jug-clip)">
                      <rect className="jug-liquid-rect" x="44" y={jugY} width="102" height={jugH} fill="#1F2937" opacity="0.2"></rect>
                    </g>
                    <rect x="44" y="34" width="102" height="162" rx="10" fill="none" stroke="#1F2937" strokeWidth="3"></rect>
                    <path d="M44 40 L30 34 L44 50" fill="#E5E5E0" stroke="#1F2937" strokeWidth="2.5" strokeLinejoin="round"></path>
                    <line x1="44" y1="164" x2="64" y2="164" stroke="#666660" strokeWidth="1.5"></line>
                    <text x="68" y="167" fontSize="9" fill="#666660">100 ml</text>
                    <line x1="44" y1="132" x2="64" y2="132" stroke="#666660" strokeWidth="1.5"></line>
                    <text x="68" y="135" fontSize="9" fill="#666660">200 ml</text>
                    <line x1="44" y1="115" x2="72" y2="115" stroke="#171717" strokeWidth="2"></line>
                    <text x="76" y="118" fontSize="9" fill="#171717" fontWeight="600">1 Cup (250)</text>
                    <line x1="44" y1="99" x2="64" y2="99" stroke="#666660" strokeWidth="1.5"></line>
                    <text x="68" y="102" fontSize="9" fill="#666660">300 ml</text>
                    <line x1="44" y1="67" x2="64" y2="67" stroke="#666660" strokeWidth="1.5"></line>
                    <text x="68" y="70" fontSize="9" fill="#666660">400 ml</text>
                    <line x1="44" y1="36" x2="72" y2="36" stroke="#666660" strokeWidth="1.5"></line>
                    <text x="76" y="47" fontSize="9" fill="#666660">500 ml max</text>
                  </svg>
                </div>

                <div className="md:col-span-7 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button type="button" onClick={() => setJugMl((m) => Math.min(500, m + 5))} className="p-3 rounded border border-line bg-paper hover:border-accent text-center transition-colors cursor-pointer">
                      <div className="text-sm font-semibold text-ink">+1 tsp</div>
                      <div className="text-[11px] text-muted">5 ml</div>
                    </button>
                    <button type="button" onClick={() => setJugMl((m) => Math.min(500, m + 15))} className="p-3 rounded border border-line bg-paper hover:border-accent text-center transition-colors cursor-pointer">
                      <div className="text-sm font-semibold text-ink">+1 tbsp</div>
                      <div className="text-[11px] text-muted">15 ml</div>
                    </button>
                    <button type="button" onClick={() => setJugMl((m) => Math.min(500, m + 50))} className="p-3 rounded border border-line bg-paper hover:border-accent text-center transition-colors cursor-pointer">
                      <div className="text-sm font-semibold text-ink mm">+1 ဆွမ်း</div>
                      <div className="text-[11px] text-muted">50 ml</div>
                    </button>
                    <button type="button" onClick={() => setJugMl((m) => Math.min(500, m + 250))} className="p-3 rounded border border-accent bg-accent text-white text-center transition-colors cursor-pointer">
                      <div className="text-sm font-semibold">+1 Cup</div>
                      <div className="text-[11px] text-white/75">250 ml</div>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="p-3 rounded bg-paper border border-line text-center">
                      <div className="text-[11px] text-muted mm">ပမာဏ (ml)</div>
                      <div className="text-xl font-semibold text-ink tabular">{formatNum(jugMl, 0)}</div>
                    </div>
                    <div className="p-3 rounded bg-paper border border-line text-center">
                      <div className="text-[11px] text-muted mm">ရေ အလေးချိန်</div>
                      <div className="text-xl font-semibold text-ink tabular">{formatNum(jugMl, 0)} g</div>
                    </div>
                    <div className="p-3 rounded bg-paper border border-line text-center">
                      <div className="text-[11px] text-muted mm">ဂျုံမှုန့် (150g/ခွက်)</div>
                      <div className="text-xl font-semibold text-ink tabular">
                        {formatNum(jugMl * 0.6, 0)} g
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted mm">
                    အများဆုံး 500 ml (၂ ခွက်) အထိ ဖြည့်ကြည့်နိုင်ပါသည်။ 3 tsp = 1 tbsp · 16 tbsp ≈ 1 cup (250 ml)
                  </p>
                </div>
              </div>
            </div>

            {/* Traditional Grain Converter */}
            <div className="bg-surface border border-line rounded-md p-5 sm:p-6 space-y-4">
              <div className="pb-3 border-b border-line">
                <h2 className="text-base font-semibold text-ink mm">
                  မြန်မာ့ရိုးရာ ဆန်၊ စပါး အတိုင်းအတာ ပြောင်းလဲစက်
                </h2>
                <p className="text-xs text-muted mm">
                  တင်း · ခွဲ · စိတ် · ပြည် · နို့ဆီဗူး (၁ တင်း = ၁၆ ပြည် = ၁၂၈ နို့ဆီဗူး)
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="vs-grain-input" className="block text-xs font-medium text-muted mb-1.5 mm">
                    ပမာဏ (Amount)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    id="vs-grain-input"
                    value={grainInput}
                    onChange={(e) => setGrainInput(e.target.value)}
                    min="0"
                    step="any"
                    className="w-full text-2xl font-medium tabular text-ink bg-paper border border-line rounded px-3.5 py-2.5 focus:border-accent outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="vs-grain-unit" className="block text-xs font-medium text-muted mb-1.5 mm">
                    ယူနစ် (Grain Unit)
                  </label>
                  <select
                    id="vs-grain-unit"
                    value={grainUnit}
                    onChange={(e) => setGrainUnit(e.target.value as GrainUnit)}
                    className="w-full text-sm font-medium text-ink bg-surface border border-line rounded px-3 py-3.5 focus:border-accent outline-none cursor-pointer mm"
                  >
                    <option value="tint">တင်း (Tin - 16 Pyi)</option>
                    <option value="khwal">ခွဲ (Khwal - 8 Pyi)</option>
                    <option value="sate">စိတ် (Sate - 4 Pyi)</option>
                    <option value="pyi">ပြည် (Pyi - 8 Nozibu)</option>
                    <option value="nozibu">နို့ဆီဗူး (Nozibu Tin)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
                {grainItems.map((it) => (
                  <div key={it.key} className="p-3 rounded bg-paper border border-line text-center">
                    <div className="text-[11px] text-muted mm">{it.label}</div>
                    <div className="text-lg font-semibold text-ink tabular mt-0.5">
                      {formatNum(totalNozibu / GRAIN_NOZIBU[it.key], it.dec)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: MARKET PRICE */}
        {activeTab === 'market' && (
          <section className="bg-surface border border-line rounded-md p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-line">
              <h2 className="text-base font-semibold text-ink mm">
                ဈေးနှုန်းတွက်ချက်စက် (Market Price Calculator)
              </h2>
              <p className="text-xs text-muted mm">
                ၁ ပိဿာ သို့မဟုတ် ၁ ကီလို ဈေးနှုန်းထည့်ပြီး ဝယ်လိုသော ကျပ်သား/ဂရမ် တန်ဖိုးကို တွက်ပါ။
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded bg-paper border border-line space-y-2.5">
                <div className="text-xs font-medium text-muted mm">မူရင်းဈေးနှုန်း (ကျပ် / MMK)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    value={priceBase}
                    onChange={(e) => setPriceBase(e.target.value)}
                    min="0"
                    step="500"
                    className="w-full text-lg font-medium tabular bg-surface border border-line rounded px-3 py-2 focus:border-accent outline-none"
                  />
                  <select
                    value={priceBaseUnit}
                    onChange={(e) => setPriceBaseUnit(e.target.value as MarketBaseUnit)}
                    className="w-full text-sm bg-surface border border-line rounded px-3 py-2 focus:border-accent outline-none cursor-pointer mm"
                  >
                    <option value="viss">၁ ပိဿာ (1 Viss)</option>
                    <option value="kg">၁ ကီလိုဂရမ် (1 kg)</option>
                  </select>
                </div>
              </div>

              <div className="p-4 rounded bg-paper border border-line space-y-2.5">
                <div className="text-xs font-medium text-muted mm">ဝယ်ယူမည့် ပမာဏ</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="number"
                    inputMode="decimal"
                    value={priceQty}
                    onChange={(e) => setPriceQty(e.target.value)}
                    min="0"
                    step="any"
                    className="w-full text-lg font-medium tabular bg-surface border border-line rounded px-3 py-2 focus:border-accent outline-none"
                  />
                  <select
                    value={priceQtyUnit}
                    onChange={(e) => setPriceQtyUnit(e.target.value as MarketQtyUnit)}
                    className="w-full text-sm bg-surface border border-line rounded px-3 py-2 focus:border-accent outline-none cursor-pointer mm"
                  >
                    <option value="kyattha">ကျပ်သား (Kyat-tha)</option>
                    <option value="g">ဂရမ် (g)</option>
                    <option value="viss">ပိဿာ (Viss)</option>
                    <option value="kg">ကီလိုဂရမ် (kg)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-muted mm">
                <span>
                  ကျပ်သား: <strong className="text-ink tabular">{toDisplayDigits(sliderKt)} ကျပ်သား</strong>
                </span>
                <span>၁ ပိဿာ = ၁၀၀ ကျပ်သား</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={sliderKt}
                onChange={(e) => {
                  const kt = Number(e.target.value);
                  setSliderKt(kt);
                  setPriceQty(String(kt));
                  setPriceQtyUnit('kyattha');
                  setActivePillKt(kt);
                }}
                className="w-full portion-slider"
              />

              <div className="flex flex-wrap gap-2">
                {[
                  { kt: 10, label: '၁၀ ကျပ်သား' },
                  { kt: 25, label: '၂၅ ကျပ်သား' },
                  { kt: 50, label: '၅၀ ကျပ်သား' },
                  { kt: 100, label: '၁ ပိဿာ' },
                ].map((pill) => {
                  const active = activePillKt === pill.kt;
                  return (
                    <button
                      key={pill.kt}
                      type="button"
                      onClick={() => {
                        setSliderKt(pill.kt);
                        setPriceQty(String(pill.kt));
                        setPriceQtyUnit('kyattha');
                        setActivePillKt(pill.kt);
                      }}
                      className={`px-3 py-1 rounded border text-xs font-medium transition-colors cursor-pointer mm ${
                        active
                          ? 'bg-accent border-accent text-white'
                          : 'bg-paper border-line text-ink hover:border-accent'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-accent text-white rounded p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs text-white/70 uppercase tracking-wider">Total Cost · ကျသင့်ငွေ</div>
                <div className="text-xs text-white/80 mt-0.5 mm tabular">
                  {formatNum(safePriceQty, 1)} {priceQtyUnit} ≈ {formatNum(marketGrams, 0)} g (
                  {formatNum(marketGrams / (vissG / 100), 1)} ကျပ်သား)
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-semibold tabular">
                {formatNum(totalMMK, 0)} MMK
              </div>
            </div>
          </section>
        )}

        {/* TAB 5: REFERENCE */}
        {activeTab === 'reference' && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-ink mm">
                တိုင်းတာမှု အခြေခံဇယား (၄ ပိုင်း)
              </h2>
              <input
                type="text"
                value={refSearch}
                onChange={(e) => setRefSearch(e.target.value)}
                placeholder="Search (e.g. viss, lb, cup)..."
                className="w-full sm:w-64 px-3 py-1.5 rounded border border-line bg-surface text-xs sm:text-sm focus:border-accent outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleRefCards.map((card) => (
                <article
                  key={card.id}
                  className="bg-surface border border-line rounded-md p-5 space-y-3"
                >
                  <h3 className="text-xs font-medium text-muted uppercase tracking-wider border-b border-line pb-2 mm">
                    {card.title}
                  </h3>
                  <dl className="divide-y divide-line text-sm">
                    {card.rows.map((r, i) => (
                      <div key={i} className="py-2 flex justify-between gap-2">
                        <dt className="font-medium text-ink mm">{r.left}</dt>
                        <dd className="text-muted text-right tabular mm">{r.right}</dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>
          </section>
        )}
        {/* Interactive Memorize */}
        <MemorizeSection
          storageKey="visual-scale"
          title="အလေးချိန်၊ မီးဖိုချောင်နှင့် ဆန်တင်းပြည် လေ့ကျင့်ကျက်မှတ်ရန်"
          cards={VISUAL_MEMORIZE_CARDS}
        />
      </div>

      {/* Toast */}
      <div
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-accent text-white text-xs sm:text-sm px-4 py-2 rounded pointer-events-none transition-all duration-200 ${
          toastVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        {toastMsg}
      </div>
    </div>
  );
}

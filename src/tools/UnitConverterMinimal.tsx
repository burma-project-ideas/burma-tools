import { useMemo, useState } from 'react';
import { copyToClipboard } from '../utils/clipboard';
import MemorizeSection, { type MemorizeCard } from '../components/MemorizeSection';

const CONVERTER_MEMORIZE_CARDS: MemorizeCard[] = [
  { id: 'u1', prompt: '1 kg (၁ ကီလိုဂရမ်) သည် ဂရမ်နှင့် ပေါင် ဘယ်လောက်နည်း?', answer: '1000 g · 2.2 lb (exact 2.205)', hint: 'Part 1: Basic Weights' },
  { id: 'u2', prompt: '1 lb (၁ ပေါင်) သည် ဂရမ် ဘယ်လောက်နည်း?', answer: '450 g (ဈေးသုံး) / 453.6 g (အတိအကျ)', hint: 'မုန့်ဖုတ်ရာတွင် 450 g ဟု အလွယ်မှတ်ကြသည်' },
  { id: 'u3', prompt: '1 viss (၁ ပိသာ) သည် ဘယ်လောက်နည်း?', answer: '1.6 kg / 1600 g (57.6 oz · 3.5 lb)', hint: 'Market standard = 1600 g' },
  { id: 'u4', prompt: '1 L (၁ လီတာ) သည် ဘယ်နှစ် ml (cc) နည်း?', answer: '1000 ml (cc)', hint: '1 ml = 1 cc' },
  { id: 'u5', prompt: '1 cup (၁ ခွက်) သည် ဘယ်နှစ် ml / oz / tbsp နည်း?', answer: '250 ml (8 oz · 16 tbsp)', hint: 'Part 3: Volume & Cup/Spoon' },
  { id: 'u6', prompt: '3 tsp (လက်ဖက်ရည်ဇွန်း ၃ ဇွန်း) သည် ဘယ်လောက်နည်း?', answer: '1 tbsp (15 ml)', hint: '1 tsp = 5 ml' },
  { id: 'u7', prompt: '1 ကပမေ သည် ဘယ်နှစ်ဂါလန်နည်း?', answer: '6 ဂါလန် (6.25 ဂါလန်)', hint: '၁ တင်း = ၉ ဂါလန်' },
  { id: 'u8', prompt: '3 handfuls (လက်သုံးဆုပ်) သည် ဘယ်နှစ် ml နည်း?', answer: '150 ml (1 ဆုပ် = 50 ml)', hint: 'Part 4: Special Measurements' },
];

type CategoryKey = 'weight' | 'volume' | 'traditional' | 'special';
type WeightStandard = 'market' | 'exact';
type RefFilter = 'all' | 'part1' | 'part2' | 'part3' | 'part4';

interface UnitDef {
  id: string;
  name: string;
  short: string;
  factor: number;
}

interface PresetDef {
  label: string;
  val: number;
  from: string;
  to: string;
}

interface CategoryConfig {
  units: UnitDef[];
  defaultFrom: string;
  defaultTo: string;
  presets: PresetDef[];
}

function getCategoryConfig(cat: CategoryKey, weightStandard: WeightStandard): CategoryConfig {
  const vissGrams = weightStandard === 'market' ? 1600 : 1632.9325;
  const kyatthaGrams = vissGrams / 100;

  const map: Record<CategoryKey, CategoryConfig> = {
    weight: {
      units: [
        { id: 'viss', name: 'ပိသာ (Viss)', short: 'ပိသာ', factor: vissGrams },
        { id: 'kyattha', name: 'ကျပ်သား (Kyat-tha)', short: 'ကျပ်သား', factor: kyatthaGrams },
        { id: 'kg', name: 'ကီလိုဂရမ် (kg)', short: 'kg', factor: 1000 },
        { id: 'g', name: 'ဂရမ် (g)', short: 'g', factor: 1 },
        { id: 'lb', name: 'ပေါင် (lb)', short: 'lb', factor: 453.59237 },
        { id: 'oz', name: 'အောင်စ (oz)', short: 'oz', factor: 28.349523 },
      ],
      defaultFrom: 'viss',
      defaultTo: 'kg',
      presets: [
        { label: '1 ပိသာ', val: 1, from: 'viss', to: 'kg' },
        { label: '50 ကျပ်သား', val: 50, from: 'kyattha', to: 'g' },
        { label: '1 kg', val: 1, from: 'kg', to: 'lb' },
        { label: '1 lb', val: 1, from: 'lb', to: 'g' },
      ],
    },
    volume: {
      units: [
        { id: 'l', name: 'လီတာ (Litre)', short: 'L', factor: 1000 },
        { id: 'ml', name: 'မီလီလီတာ (ml / cc)', short: 'ml', factor: 1 },
        { id: 'gal_uk', name: 'ဂါလန် UK (Imperial Gal)', short: 'gal (UK)', factor: 4546.09 },
        { id: 'gal_us', name: 'ဂါလန် US (US Gal)', short: 'gal (US)', factor: 3785.41 },
        { id: 'cup', name: 'ခွက် (Cup - 250 ml)', short: 'cup', factor: 250 },
        { id: 'tbsp', name: 'စားပွဲတင်ဇွန်း (tbsp)', short: 'tbsp', factor: 15 },
        { id: 'tsp', name: 'လက်ဖက်ရည်ဇွန်း (tsp)', short: 'tsp', factor: 5 },
        { id: 'handful', name: 'လက်တစ်ဆုပ် (Handful)', short: 'ဆုပ်', factor: 50 },
      ],
      defaultFrom: 'cup',
      defaultTo: 'ml',
      presets: [
        { label: '1 L', val: 1, from: 'l', to: 'ml' },
        { label: '1 cup', val: 1, from: 'cup', to: 'ml' },
        { label: '1 tbsp', val: 1, from: 'tbsp', to: 'tsp' },
        { label: '3 ဆုပ်', val: 3, from: 'handful', to: 'ml' },
      ],
    },
    traditional: {
      units: [
        { id: 'tin', name: 'တင်း (Tin)', short: 'တင်း', factor: 128 },
        { id: 'pyi', name: 'ပြည် (Pyi)', short: 'ပြည်', factor: 8 },
        { id: 'can', name: 'နို့ဆီဘူး (Milk Can)', short: 'ဘူး', factor: 1 },
        { id: 'gal_trad', name: 'ဂါလန် (9 gal = 1 တင်း)', short: 'ဂါလန်', factor: 128 / 9 },
        { id: 'kapame', name: 'ကပမေ (6.25 gal)', short: 'ကပမေ', factor: (128 / 9) * 6.25 },
      ],
      defaultFrom: 'tin',
      defaultTo: 'gal_trad',
      presets: [
        { label: '1 တင်း', val: 1, from: 'tin', to: 'gal_trad' },
        { label: '1 ပြည်', val: 1, from: 'pyi', to: 'can' },
        { label: '1 ကပမေ', val: 1, from: 'kapame', to: 'gal_trad' },
      ],
    },
    special: {
      units: [
        { id: 'water_gal', name: 'ရေ ဂါလန် (Water Gal)', short: 'gal (ရေ)', factor: 4535.9237 },
        { id: 'water_l', name: 'ရေ လီတာ (Water L)', short: 'L (ရေ)', factor: 1000 },
        { id: 'flour_cup', name: 'ဂျုံမှုန့် ခွက် (Flour Cup)', short: 'cup (ဂျုံ)', factor: 150 },
        { id: 'lb', name: 'ပေါင် (lb)', short: 'lb', factor: 453.59237 },
        { id: 'kg', name: 'ကီလိုဂရမ် (kg)', short: 'kg', factor: 1000 },
        { id: 'g', name: 'ဂရမ် (g)', short: 'g', factor: 1 },
        { id: 'viss', name: 'ပိသာ (Viss)', short: 'ပိသာ', factor: 1600 },
      ],
      defaultFrom: 'water_gal',
      defaultTo: 'lb',
      presets: [
        { label: '1 gal water', val: 1, from: 'water_gal', to: 'lb' },
        { label: '1 cup flour', val: 1, from: 'flour_cup', to: 'g' },
        { label: '2 cups flour', val: 2, from: 'flour_cup', to: 'g' },
      ],
    },
  };

  return map[cat];
}

function formatNum(n: number): string {
  if (!isFinite(n) || isNaN(n) || n === 0) return '0';
  if (Math.abs(n) >= 1000) {
    return Number(n.toFixed(2)).toLocaleString('en-US', { maximumFractionDigits: 2 });
  }
  if (Math.abs(n) >= 1) {
    return Number(n.toFixed(4)).toString();
  }
  return Number(n.toFixed(5)).toString();
}

export default function UnitConverterMinimal() {
  const [currentCategory, setCurrentCategory] = useState<CategoryKey>('weight');
  const [weightStandard, setWeightStandard] = useState<WeightStandard>('market');
  const [inputVal, setInputVal] = useState('1');
  const [fromUnitId, setFromUnitId] = useState('viss');
  const [toUnitId, setToUnitId] = useState('kg');
  const [copiedMain, setCopiedMain] = useState(false);
  const [copiedRowId, setCopiedRowId] = useState<string | null>(null);
  const [refFilter, setRefFilter] = useState<RefFilter>('all');

  const cfg = useMemo(
    () => getCategoryConfig(currentCategory, weightStandard),
    [currentCategory, weightStandard]
  );

  const fromUnit = cfg.units.find((u) => u.id === fromUnitId) || cfg.units[0];
  const toUnit = cfg.units.find((u) => u.id === toUnitId) || cfg.units[1];

  const raw = parseFloat(inputVal);
  const amount = isNaN(raw) ? 0 : raw;
  const baseVal = amount * fromUnit.factor;
  const result = baseVal / toUnit.factor;
  const ratio = fromUnit.factor / toUnit.factor;

  const handleSelectCategory = (cat: CategoryKey) => {
    setCurrentCategory(cat);
    const nextCfg = getCategoryConfig(cat, weightStandard);
    setFromUnitId(nextCfg.defaultFrom);
    setToUnitId(nextCfg.defaultTo);
  };

  const handleSwap = () => {
    setFromUnitId(toUnit.id);
    setToUnitId(fromUnit.id);
  };

  const handleCopyMain = () => {
    copyToClipboard(`${formatNum(result)} ${toUnit.short}`);
    setCopiedMain(true);
    setTimeout(() => setCopiedMain(false), 1200);
  };

  const handleCopyRow = (id: string, text: string) => {
    copyToClipboard(text);
    setCopiedRowId(id);
    setTimeout(() => {
      setCopiedRowId((prev) => (prev === id ? null : prev));
    }, 1200);
  };

  const categories: { key: CategoryKey; label: string }[] = [
    { key: 'weight', label: 'Weight (အလေးချိန်)' },
    { key: 'volume', label: 'Volume (ပမာဏ / ဇွန်းခွက်)' },
    { key: 'traditional', label: 'Burmese Volume (တင်း / ပြည် / ဂါလန်)' },
    { key: 'special', label: 'Special (ရေ / ဂျုံမှုန့်)' },
  ];

  const refFilters: { key: RefFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'part1', label: 'Weight' },
    { key: 'part2', label: 'Burmese' },
    { key: 'part3', label: 'Volume' },
    { key: 'part4', label: 'Special' },
  ];

  return (
    <div
      className="min-h-screen no-spinners"
      style={{
        backgroundColor: '#FAF9F6',
        color: '#171717',
        fontFamily: '"Inter", "Noto Sans Myanmar", system-ui, sans-serif',
        fontFeatureSettings: '"cv02", "cv03", "cv04", "cv11"',
      }}
    >
      <div className="max-w-2xl mx-auto px-5 py-8 sm:py-12">
        {/* 1. Simple Header */}
        <header className="mb-7">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink mm">
            တိုင်းတာမှု ပြောင်းတွက်စက်
          </h1>
          <p className="text-sm text-muted mt-1 mm">
            Unit Converter — ပိသာ၊ ကျပ်သား၊ ကီလို၊ ပေါင်၊ ဂါလန် နှင့် ခွက်/ဇွန်း အချိုးအစားများ
          </p>
        </header>

        {/* 2. Clean Underline Category Tabs */}
        <nav aria-label="Unit categories" className="border-b border-line mb-6 overflow-x-auto no-scrollbar">
          <div className="flex gap-6 min-w-max">
            {categories.map((cat) => {
              const active = currentCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleSelectCategory(cat.key)}
                  className={`pb-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors cursor-pointer mm ${
                    active
                      ? 'border-accent text-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* 3. Flat White Converter Panel */}
        <section aria-label="Converter" className="bg-surface border border-line rounded-md p-5 sm:p-6">
          {/* Minimal Market vs. Exact Viss Toggle (Weight Tab Only) */}
          {currentCategory === 'weight' && (
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-line text-xs">
              <span className="text-muted mm">ပိသာ စံနှုန်း (Viss standard):</span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setWeightStandard('market')}
                  className={`cursor-pointer mm ${
                    weightStandard === 'market'
                      ? 'font-medium text-ink underline underline-offset-4 decoration-1'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  Market (1 ပိသာ = 1.6 kg)
                </button>
                <button
                  type="button"
                  onClick={() => setWeightStandard('exact')}
                  className={`cursor-pointer mm ${
                    weightStandard === 'exact'
                      ? 'font-medium text-ink underline underline-offset-4 decoration-1'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  Exact (1.633 kg)
                </button>
              </div>
            </div>
          )}

          {/* Quiet Note (Special Tab Only) */}
          {currentCategory === 'special' && (
            <div className="pb-4 mb-5 border-b border-line text-xs text-muted mm">
              Water density: 1 Imperial gallon water ≈ 10 lb (4.54 kg). Flour: 1 cup ≈ 150 g.
            </div>
          )}

          {/* From / Swap / To Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-4 items-end">
            {/* FROM */}
            <div className="space-y-2">
              <label
                htmlFor="minimal-input-val"
                className="block text-xs font-medium text-muted uppercase tracking-wider"
              >
                From
              </label>
              <input
                type="number"
                id="minimal-input-val"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                min="0"
                step="any"
                inputMode="decimal"
                placeholder="0"
                className="w-full tabular text-2xl font-medium text-ink bg-paper border border-line focus:border-accent rounded px-3.5 py-2.5 outline-none transition-colors"
              />
              <select
                value={fromUnit.id}
                onChange={(e) => setFromUnitId(e.target.value)}
                className="w-full text-sm text-ink bg-surface border border-line focus:border-accent rounded px-3 py-2 outline-none cursor-pointer mm"
              >
                {cfg.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            {/* SWAP BUTTON */}
            <div className="flex sm:flex-col items-center justify-center sm:pb-1.5">
              <button
                type="button"
                onClick={handleSwap}
                title="Swap units"
                aria-label="Swap units"
                className="w-9 h-9 rounded border border-line bg-surface hover:bg-paper text-ink text-base flex items-center justify-center transition-colors cursor-pointer"
              >
                ⇄
              </button>
            </div>

            {/* TO */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="minimal-to-unit"
                  className="block text-xs font-medium text-muted uppercase tracking-wider"
                >
                  To
                </label>
                <button
                  type="button"
                  onClick={handleCopyMain}
                  className="text-xs text-muted hover:text-ink underline underline-offset-2 cursor-pointer"
                >
                  {copiedMain ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="w-full bg-paper border border-line rounded px-3.5 py-2.5 flex items-baseline justify-between overflow-x-auto">
                <span className="tabular text-2xl font-semibold text-ink">{formatNum(result)}</span>
                <span className="text-xs font-medium text-muted ml-2 shrink-0">{toUnit.short}</span>
              </div>
              <select
                id="minimal-to-unit"
                value={toUnit.id}
                onChange={(e) => setToUnitId(e.target.value)}
                className="w-full text-sm text-ink bg-surface border border-line focus:border-accent rounded px-3 py-2 outline-none cursor-pointer mm"
              >
                {cfg.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quiet Formula Line + Presets */}
          <div className="mt-5 pt-4 border-t border-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
            <div className="text-muted tabular mm">
              1 {fromUnit.short} = {formatNum(ratio)} {toUnit.short}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
              <span className="text-muted/70">Presets:</span>
              {cfg.presets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setInputVal(String(p.val));
                    setFromUnitId(p.from);
                    setToUnitId(p.to);
                  }}
                  className="hover:text-ink underline underline-offset-2 decoration-line hover:decoration-ink cursor-pointer mm"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Equivalent Values Table */}
        <section aria-label="All equivalent values" className="mt-6">
          <div className="flex items-baseline justify-between mb-2">
            <h2 className="text-xs font-medium text-muted uppercase tracking-wider">
              Equivalent Values
            </h2>
            <span className="text-xs text-muted">Click a row to copy</span>
          </div>
          <div className="bg-surface border border-line rounded-md overflow-hidden">
            <div className="divide-y divide-line">
              {cfg.units.map((u) => {
                const valStr = formatNum(baseVal / u.factor);
                const isActive = u.id === toUnit.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleCopyRow(u.id, `${valStr} ${u.short}`)}
                    className={`w-full px-4 py-2.5 flex items-center justify-between text-left transition-colors hover:bg-paper cursor-pointer ${
                      isActive ? 'bg-paper' : 'bg-surface'
                    }`}
                  >
                    <span className={`text-sm ${isActive ? 'font-medium text-ink' : 'text-muted'} mm`}>
                      {u.name}
                    </span>
                    <span className="flex items-center gap-3">
                      {copiedRowId === u.id && (
                        <span className="text-xs text-muted">Copied</span>
                      )}
                      <span
                        className={`tabular text-sm ${
                          isActive ? 'font-semibold text-ink' : 'font-medium text-ink'
                        }`}
                      >
                        {valStr} <span className="text-xs font-normal text-muted">{u.short}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Hairline Divider */}
        <hr className="border-t border-line my-12" />

        {/* 5. Quick Reference Guide */}
        <section id="reference-guide" aria-label="Quick reference guide" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-3">
            <h2 className="text-base font-semibold text-ink mm">Quick Reference Guide</h2>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
              {refFilters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setRefFilter(f.key)}
                  className={`cursor-pointer ${
                    refFilter === f.key
                      ? 'font-medium text-ink underline underline-offset-4'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            {(refFilter === 'all' || refFilter === 'part1') && (
              <div>
                <h3 className="text-xs font-medium text-muted uppercase tracking-wider pb-2 border-b border-line mm">
                  Part 1 — Basic Weights (အခြေခံ အလေးချိန်)
                </h3>
                <dl className="divide-y divide-line text-sm">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 kg (၁ ကီလိုဂရမ်)</dt>
                    <dd className="tabular text-ink font-medium text-right">1000 g</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 kg (၁ ကီလိုဂရမ်)</dt>
                    <dd className="tabular text-ink font-medium text-right">
                      2.2 lb <span className="text-muted font-normal">(exact 2.205)</span>
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 lb (၁ ပေါင်)</dt>
                    <dd className="tabular text-ink font-medium text-right">
                      450 g <span className="text-muted font-normal">(exact 453.6 g)</span>
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {(refFilter === 'all' || refFilter === 'part2') && (
              <div>
                <h3 className="text-xs font-medium text-muted uppercase tracking-wider pb-2 border-b border-line mm">
                  Part 2 — Burmese Weight Units (မြန်မာ အလေးချိန်ယူနစ်များ)
                </h3>
                <dl className="divide-y divide-line text-sm">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 viss (၁ ပိသာ)</dt>
                    <dd className="tabular text-ink font-medium text-right">
                      1.6 kg / 1600 g <span className="text-muted font-normal">(57.6 oz · 3.5 lb)</span>
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 kyat-tha (၁ ကျပ်သား)</dt>
                    <dd className="tabular text-ink font-medium text-right">
                      16.3 g <span className="text-muted font-normal">(0.576 oz)</span>
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 kg (၁ ကီလိုဂရမ်)</dt>
                    <dd className="tabular text-ink font-medium text-right">60–61.2 ကျပ်သား</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 oz (၁ အောင်စ)</dt>
                    <dd className="tabular text-ink font-medium text-right">1.74 ကျပ်သား</dd>
                  </div>
                </dl>
              </div>
            )}

            {(refFilter === 'all' || refFilter === 'part3') && (
              <div>
                <h3 className="text-xs font-medium text-muted uppercase tracking-wider pb-2 border-b border-line mm">
                  Part 3 — Volume &amp; Cup / Spoon (ပမာဏ နှင့် ခွက်/ဇွန်း)
                </h3>
                <dl className="divide-y divide-line text-sm">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 L (၁ လီတာ)</dt>
                    <dd className="tabular text-ink font-medium text-right">1000 ml (cc)</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 cup (၁ ခွက်)</dt>
                    <dd className="tabular text-ink font-medium text-right">
                      250 ml <span className="text-muted font-normal">(8 oz)</span>
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 tbsp (စားပွဲတင်ဇွန်း)</dt>
                    <dd className="tabular text-ink font-medium text-right">15 ml</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 tsp (လက်ဖက်ရည်ဇွန်း)</dt>
                    <dd className="tabular text-ink font-medium text-right">5 ml</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">3 tsp</dt>
                    <dd className="tabular text-ink font-medium text-right">1 tbsp</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">16 tbsp</dt>
                    <dd className="tabular text-ink font-medium text-right">1 cup</dd>
                  </div>
                </dl>
              </div>
            )}

            {(refFilter === 'all' || refFilter === 'part4') && (
              <div>
                <h3 className="text-xs font-medium text-muted uppercase tracking-wider pb-2 border-b border-line mm">
                  Part 4 — Special &amp; Quirky Measurements (သီးသန့် တိုင်းတာမှုများ)
                </h3>
                <dl className="divide-y divide-line text-sm">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 gallon water (ရေ ၁ ဂါလန်)</dt>
                    <dd className="tabular text-ink font-medium text-right">≈ 10 lb</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 တင်း</dt>
                    <dd className="tabular text-ink font-medium text-right">9 ဂါလန်</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 ကပမေ</dt>
                    <dd className="tabular text-ink font-medium text-right">
                      6 ဂါလန် <span className="text-muted font-normal">(6.25 ဂါလန်)</span>
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 handful (လက်တစ်ဆုပ် / ဆွမ်း)</dt>
                    <dd className="tabular text-ink font-medium text-right">50 ml</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">3 handfuls (လက်သုံးဆုပ်)</dt>
                    <dd className="tabular text-ink font-medium text-right">150 ml</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-ink mm">1 cup flour (ဂျုံမှုန့် ၁ ခွက်)</dt>
                    <dd className="tabular text-ink font-medium text-right">≈ 150 g</dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        </section>

        {/* Interactive Memorize */}
        <MemorizeSection
          storageKey="unit-converter"
          title="အတိုင်းအတာများ လေ့ကျင့်ကျက်မှတ်ရန် (Memorize Units)"
          cards={CONVERTER_MEMORIZE_CARDS}
        />

        {/* Minimal Footer */}
        <footer className="mt-14 pt-6 border-t border-line text-xs text-muted flex flex-col sm:flex-row sm:justify-between gap-2">
          <span className="mm">မြန်မာနှင့် နိုင်ငံတကာ အတိုင်းအတာ ပြောင်းလဲတွက်ချက်စက်</span>
          <span className="tabular">Values rounded for everyday clarity</span>
        </footer>
      </div>
    </div>
  );
}

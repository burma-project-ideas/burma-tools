import { useMemo, useRef, useState } from 'react';
import { copyToClipboard } from '../utils/clipboard';
import MemorizeSection, { type MemorizeCard } from '../components/MemorizeSection';

const WOOD_MEMORIZE_CARDS: MemorizeCard[] = [
  { id: 'w1', prompt: 'သစ် ၁ တန်တွင် ကုဗပေ (Cubic Feet) ဘယ်နှစ်ပေရှိသနည်း?', answer: '50 ft³ (၅၀ ကုဗပေ)', hint: 'မြန်မာ့သစ်တန် စံသတ်မှတ်ချက်' },
  { id: 'w2', prompt: '၁ လက်မပတ်လည် (1″ × 1″) သစ် ၁ တန်တွင် ပေရှည် ဘယ်နှစ်ပေရှိသနည်း?', answer: '7,200 ပေ', hint: '50 × 144 = 7,200' },
  { id: 'w3', prompt: 'သစ်တန်တွက်နည်း အတိုကောက်ပုံသေနည်းမှာ အဘယ်နည်း?', answer: '(ပေ × လက်မ × လက်မ) ÷ 7200', hint: '÷ 50 ပြီး ÷ 144 လုပ်ခြင်းနှင့် အတူတူဖြစ်သည်' },
  { id: 'w4', prompt: '3″ × 2″ သစ် ၁ တန်ပြည့်ရန် ပေရှည် ဘယ်နှစ်ပေလိုသနည်း?', answer: '1,200 ပေ', hint: '7200 ÷ (3 × 2) = 7200 ÷ 6 = 1200' },
  { id: 'w5', prompt: '4″ × 2″ သစ် ၁ တန်ပြည့်ရန် ပေရှည် ဘယ်နှစ်ပေလိုသနည်း?', answer: '900 ပေ', hint: '7200 ÷ (4 × 2) = 7200 ÷ 8 = 900' },
  { id: 'w6', prompt: '6″ × 1″ ပျဉ်ချပ် ၁ တန်ပြည့်ရန် ပေရှည် ဘယ်နှစ်ပေလိုသနည်း?', answer: '1,200 ပေ', hint: '7200 ÷ (6 × 1) = 1200' },
  { id: 'w7', prompt: '12″ × 1″ ပျဉ်ချပ် ၁ တန်ပြည့်ရန် ပေရှည် ဘယ်နှစ်ပေလိုသနည်း?', answer: '600 ပေ', hint: '7200 ÷ (12 × 1) = 600' },
  { id: 'w8', prompt: '3″ × 1-1/2″ သစ် ၁ တန်ပြည့်ရန် ပေရှည် ဘယ်နှစ်ပေလိုသနည်း?', answer: '1,600 ပေ', hint: '7200 ÷ (3 × 1.5) = 7200 ÷ 4.5 = 1600' },
  { id: 'w9', prompt: '4″ × 4″ လေးထောင့်တိုင် ၁ တန်ပြည့်ရန် ပေရှည် ဘယ်နှစ်ပေလိုသနည်း?', answer: '450 ပေ', hint: '7200 ÷ (4 × 4) = 7200 ÷ 16 = 450' },
  { id: 'w10', prompt: '6″ × 6″ လေးထောင့်တိုင် ၁ တန်ပြည့်ရန် ပေရှည် ဘယ်နှစ်ပေလိုသနည်း?', answer: '200 ပေ', hint: '7200 ÷ (6 × 6) = 7200 ÷ 36 = 200' },
];

interface StandardSize {
  label: string;
  w: number;
  h: number;
  feet: number;
  exact: string;
  cat: '1inch' | '1.5inch' | '2inch' | 'square' | 'other';
}

interface TallyItem {
  id: number;
  w: number;
  h: number;
  len: number;
  qty: number;
  totalFeet: number;
  tons: number;
  cubicFeet: number;
}

const STANDARD_SIZES: StandardSize[] = [
  { label: '12″ × 1″', w: 12, h: 1, feet: 600, exact: '600′', cat: '1inch' },
  { label: '11″ × 1″', w: 11, h: 1, feet: 655, exact: '655′ (654.55′)', cat: '1inch' },
  { label: '10″ × 1″', w: 10, h: 1, feet: 720, exact: '720′', cat: '1inch' },
  { label: '9″ × 1″', w: 9, h: 1, feet: 800, exact: '800′', cat: '1inch' },
  { label: '8″ × 1″', w: 8, h: 1, feet: 900, exact: '900′', cat: '1inch' },
  { label: '7″ × 1″', w: 7, h: 1, feet: 1029, exact: '1029′ (1028.57′)', cat: '1inch' },
  { label: '6″ × 1″', w: 6, h: 1, feet: 1200, exact: '1200′', cat: '1inch' },
  { label: '5″ × 1″', w: 5, h: 1, feet: 1440, exact: '1440′', cat: '1inch' },
  { label: '4″ × 1″', w: 4, h: 1, feet: 1800, exact: '1800′', cat: '1inch' },
  { label: '3″ × 1″', w: 3, h: 1, feet: 2400, exact: '2400′', cat: '1inch' },
  { label: '2″ × 1″', w: 2, h: 1, feet: 3600, exact: '3600′', cat: '1inch' },
  { label: '1″ × 1″', w: 1, h: 1, feet: 7200, exact: '7200′', cat: 'square' },

  { label: '2″ × 1-1/2″', w: 2, h: 1.5, feet: 2400, exact: '2400′', cat: '1.5inch' },
  { label: '3″ × 1-1/2″', w: 3, h: 1.5, feet: 1600, exact: '1600′', cat: '1.5inch' },
  { label: '4″ × 1-1/2″', w: 4, h: 1.5, feet: 1200, exact: '1200′', cat: '1.5inch' },
  { label: '6″ × 1-1/2″', w: 6, h: 1.5, feet: 800, exact: '800′', cat: '1.5inch' },

  { label: '6″ × 2″', w: 6, h: 2, feet: 600, exact: '600′', cat: '2inch' },
  { label: '5″ × 2″', w: 5, h: 2, feet: 720, exact: '720′', cat: '2inch' },
  { label: '4″ × 2″', w: 4, h: 2, feet: 900, exact: '900′', cat: '2inch' },
  { label: '3″ × 2″', w: 3, h: 2, feet: 1200, exact: '1200′', cat: '2inch' },

  { label: '6″ × 6″', w: 6, h: 6, feet: 200, exact: '200′', cat: 'square' },
  { label: '5″ × 5″', w: 5, h: 5, feet: 288, exact: '288′', cat: 'square' },
  { label: '4″ × 4″', w: 4, h: 4, feet: 450, exact: '450′', cat: 'square' },
  { label: '3″ × 3″', w: 3, h: 3, feet: 800, exact: '800′', cat: 'square' },

  { label: '5″ × 3″', w: 5, h: 3, feet: 480, exact: '480′', cat: 'other' },
];

const QUICK_PRESETS = [
  { w: 3, h: 2, label: '3″ × 2″' },
  { w: 4, h: 2, label: '4″ × 2″' },
  { w: 6, h: 1, label: '6″ × 1″' },
  { w: 12, h: 1, label: '12″ × 1″' },
  { w: 2, h: 1, label: '2″ × 1″' },
  { w: 3, h: 1, label: '3″ × 1″' },
  { w: 3, h: 1.5, label: '3″ × 1½″' },
  { w: 4, h: 4, label: '4″ × 4″' },
  { w: 6, h: 6, label: '6″ × 6″' },
];

function formatNum(num: number, decimals = 2): string {
  if (isNaN(num) || !isFinite(num)) return '0';
  return Number(num).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export default function WoodTonnageCalculator() {
  const [widthInput, setWidthInput] = useState('3');
  const [heightInput, setHeightInput] = useState('2');
  const [lengthInput, setLengthInput] = useState('1500');
  const [qtyInput, setQtyInput] = useState('1');
  const [activePreset, setActivePreset] = useState<string | null>('3″ × 2″');
  const [tallyItems, setTallyItems] = useState<TallyItem[]>([]);
  const [refSearch, setRefSearch] = useState('');
  const [refCategory, setRefCategory] = useState('all');
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const calcSectionRef = useRef<HTMLElement | null>(null);
  const refSectionRef = useRef<HTMLElement | null>(null);
  const guideSectionRef = useRef<HTMLElement | null>(null);

  const showToast = (msg: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    setToastVisible(true);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2400);
  };

  const scrollToSection = (ref: React.RefObject<HTMLElement | null>) => {
    if (ref.current) {
      const y = ref.current.getBoundingClientRect().top + window.scrollY - 68;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  const w = parseFloat(widthInput) || 0;
  const h = parseFloat(heightInput) || 0;
  const len = parseFloat(lengthInput) || 0;
  const qty = parseFloat(qtyInput) || 0;

  const totalFeet = len * qty;
  const rawProduct = totalFeet * w * h;
  const divideBy50 = rawProduct / 50;
  const tons = rawProduct / 7200;
  const cubicFeet = tons * 50;

  const displayTons =
    tons > 0 ? formatNum(tons, tons < 0.01 ? 4 : 3).replace(/\.?0+$/, '') || '0' : '0';

  const qtyText =
    qty > 1
      ? `(${len} ပေ × ${qty} ချောင်း = ${formatNum(totalFeet, 0)} ပေ)`
      : `${formatNum(totalFeet, totalFeet % 1 === 0 ? 0 : 2)} ပေ`;

  const filteredSizes = useMemo(() => {
    const searchTerm = refSearch.toLowerCase().replace(/\s+/g, '');
    return STANDARD_SIZES.filter((item) => {
      const matchesCat = refCategory === 'all' || item.cat === refCategory;
      const normLabel = item.label.toLowerCase().replace(/\s+/g, '').replace(/″/g, '"');
      const normAlt = `${item.w}x${item.h}`;
      const matchesSearch =
        !searchTerm ||
        normLabel.includes(searchTerm) ||
        normAlt.includes(searchTerm) ||
        String(item.feet).includes(searchTerm);
      return matchesCat && matchesSearch;
    });
  }, [refSearch, refCategory]);

  const listTotals = useMemo(() => {
    return tallyItems.reduce(
      (acc, item) => ({
        feet: acc.feet + item.totalFeet,
        tons: acc.tons + item.tons,
        cuft: acc.cuft + item.cubicFeet,
      }),
      { feet: 0, tons: 0, cuft: 0 }
    );
  }, [tallyItems]);

  const handleAddToList = () => {
    if (w <= 0 || h <= 0 || totalFeet <= 0) {
      showToast('ကျေးဇူးပြု၍ အနံ၊ အထူနှင့် ပေရှည်တို့ကို မှန်ကန်စွာ ထည့်သွင်းပါ');
      return;
    }
    setTallyItems((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), w, h, len, qty, totalFeet, tons, cubicFeet },
    ]);
    showToast(`${w}″×${h}″ (${formatNum(tons, 3)} တန်) ကို စာရင်းထဲ ထည့်လိုက်ပါပြီ`);
  };

  const handleRemoveItem = (id: number) => {
    setTallyItems((prev) => prev.filter((item) => item.id !== id));
    showToast('စာရင်းမှ ဖယ်ရှားလိုက်ပါပြီ');
  };

  const handleClearList = () => {
    setTallyItems([]);
    showToast('စာရင်းအားလုံးကို ရှင်းလင်းလိုက်ပါပြီ');
  };

  const handleCopyResult = () => {
    const text = `သစ်အရွယ်အစား: ${w}" x ${h}"\nပေရှည်: ${totalFeet} ပေ\nကုဗပေ: ${formatNum(
      cubicFeet,
      2
    )} ft³\nစုစုပေါင်းတန်: ${formatNum(tons, 4)} တန်`;
    copyToClipboard(text);
    showToast('ကလစ်ဘုတ်သို့ ကူးယူပြီးပါပြီ');
  };

  const handleCopyList = () => {
    if (tallyItems.length === 0) return;
    const lines = ['--- သစ်တန် စာရင်းချုပ် ---'];
    tallyItems.forEach((item, i) => {
      lines.push(
        `${i + 1}. ${item.w}"x${item.h}" - ${item.totalFeet} ပေ = ${formatNum(item.tons, 3)} တန်`
      );
    });
    lines.push('------------------------');
    lines.push(`စုစုပေါင်း ပေရှည်: ${listTotals.feet} ပေ`);
    lines.push(`စုစုပေါင်း သစ်တန်: ${formatNum(listTotals.tons, 3)} တန်`);
    copyToClipboard(lines.join('\n'));
    showToast('ကလစ်ဘုတ်သို့ ကူးယူပြီးပါပြီ');
  };

  const handleResetCalc = () => {
    setWidthInput('');
    setHeightInput('');
    setLengthInput('');
    setQtyInput('1');
    setActivePreset(null);
    showToast('တွက်ချက်စက်ကို ပြန်လည်ရှင်းလင်းပြီးပါပြီ');
  };

  const handleLoadExample = () => {
    setWidthInput('3');
    setHeightInput('2');
    setLengthInput('1500');
    setQtyInput('1');
    setActivePreset('3″ × 2″');
    scrollToSection(calcSectionRef);
    showToast('ဥပမာ (3″ × 2″, 1500 ပေ = 1.25 တန်) ကို ထည့်သွင်းပြီးပါပြီ');
  };

  return (
    <div
      className="min-h-screen bg-paper text-ink no-spinners"
      style={{
        fontFamily: '"Inter", "Noto Sans Myanmar", system-ui, sans-serif',
        fontFeatureSettings: '"cv02", "cv03", "cv04", "cv11"',
      }}
    >
      {/* Toast */}
      <div
        className={`fixed bottom-5 right-5 z-50 transition-all duration-200 pointer-events-none ${
          toastVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <div className="bg-accent text-white px-4 py-2.5 rounded text-xs sm:text-sm mm">
          {toastMsg}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-5 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink mm">
              သစ်တန် တွက်ချက်စက်နှင့် လမ်းညွှန်
            </h1>
            <p className="text-sm text-muted mt-1">
              Myanmar Wood Tonnage Calculator &amp; Standard Dimensions
            </p>
          </div>
          <nav className="flex items-center gap-4 text-xs text-muted">
            <button
              type="button"
              onClick={() => scrollToSection(calcSectionRef)}
              className="hover:text-ink underline underline-offset-4 cursor-pointer mm"
            >
              တွက်ချက်စက်
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(refSectionRef)}
              className="hover:text-ink underline underline-offset-4 cursor-pointer mm"
            >
              ၁ တန် အတိုင်းအတာ
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(guideSectionRef)}
              className="hover:text-ink underline underline-offset-4 cursor-pointer mm"
            >
              တွက်နည်းရှင်းလင်းချက်
            </button>
          </nav>
        </header>

        {/* Key Constants Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-surface border border-line rounded-md p-4">
            <div className="text-xs text-muted mm">သစ် ၁ တန် စံနှုန်း</div>
            <div className="text-base font-semibold text-ink tabular mt-1 mm">
              50 ft³ (၅၀ ကုဗပေ)
            </div>
          </div>
          <div className="bg-surface border border-line rounded-md p-4">
            <div className="text-xs text-muted mm">၁ လက်မ ပတ်လည် (1″ × 1″)</div>
            <div className="text-base font-semibold text-ink tabular mt-1 mm">
              7,200′ (၁ တန်လျှင် ၇၂၀၀ ပေ)
            </div>
          </div>
          <div className="bg-surface border border-line rounded-md p-4">
            <div className="text-xs text-muted mm">အလွယ်ကူဆုံး တွက်နည်း</div>
            <div className="text-base font-semibold text-ink tabular mt-1 mm">
              (ပေ × လက်မ × လက်မ) ÷ 7200
            </div>
          </div>
        </div>

        {/* SECTION 1: Calculator + Tally List */}
        <section ref={calcSectionRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Calculator */}
          <div className="lg:col-span-7 bg-surface border border-line rounded-md p-5 sm:p-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h2 className="text-base font-semibold text-ink mm">သစ်တန် တွက်ချက်စက်</h2>
              <button
                type="button"
                onClick={handleResetCalc}
                className="text-xs text-muted hover:text-ink underline underline-offset-4 cursor-pointer mm"
              >
                ပြန်စမည် (Reset)
              </button>
            </div>

            {/* Quick Presets */}
            <div>
              <div className="text-xs text-muted mb-2 mm">
                အသုံးများသော သစ်ဆိုဒ်များ (လက်မ × လက်မ):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PRESETS.map((p) => {
                  const isActive = activePreset === p.label;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setWidthInput(String(p.w));
                        setHeightInput(String(p.h));
                        setActivePreset(p.label);
                        showToast(`${p.w}″ × ${p.h}″ ဆိုဒ်ကို ရွေးချယ်လိုက်ပါသည်`);
                      }}
                      className={`px-2.5 py-1 rounded text-xs font-medium border tabular transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-accent text-white border-accent'
                          : 'bg-paper text-ink border-line hover:border-accent'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="wood-input-width" className="block text-xs font-medium text-muted mb-1.5 mm">
                  အနံ (လက်မ / inch)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="wood-input-width"
                    step="any"
                    min="0"
                    value={widthInput}
                    onChange={(e) => setWidthInput(e.target.value)}
                    placeholder="3"
                    className="w-full pl-3.5 pr-14 py-2.5 rounded border border-line bg-paper focus:border-accent outline-none text-lg font-medium tabular text-ink"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">
                    လက်မ
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="wood-input-height" className="block text-xs font-medium text-muted mb-1.5 mm">
                  အထူ / အမြင့် (လက်မ / inch)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="wood-input-height"
                    step="any"
                    min="0"
                    value={heightInput}
                    onChange={(e) => setHeightInput(e.target.value)}
                    placeholder="2"
                    className="w-full pl-3.5 pr-14 py-2.5 rounded border border-line bg-paper focus:border-accent outline-none text-lg font-medium tabular text-ink"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">
                    လက်မ
                  </span>
                </div>
                <p className="text-[11px] text-muted mt-1 mm">
                  ၁ လက်မခွဲ (1-1/2″) အတွက် 1.5 ဟုရိုက်ထည့်ပါ
                </p>
              </div>

              <div>
                <label htmlFor="wood-input-length" className="block text-xs font-medium text-muted mb-1.5 mm">
                  အလျား / ပေရှည် (ပေ / ft)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="wood-input-length"
                    step="any"
                    min="0"
                    value={lengthInput}
                    onChange={(e) => setLengthInput(e.target.value)}
                    placeholder="1500"
                    className="w-full pl-3.5 pr-14 py-2.5 rounded border border-line bg-paper focus:border-accent outline-none text-lg font-medium tabular text-ink"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">
                    ပေ
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="wood-input-qty" className="block text-xs font-medium text-muted mb-1.5 mm">
                  အရေအတွက် (ချောင်းရေ)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="wood-input-qty"
                    step="1"
                    min="1"
                    value={qtyInput}
                    onChange={(e) => setQtyInput(e.target.value)}
                    placeholder="1"
                    className="w-full pl-3.5 pr-14 py-2.5 rounded border border-line bg-paper focus:border-accent outline-none text-lg font-medium tabular text-ink"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">
                    ချောင်း
                  </span>
                </div>
              </div>
            </div>

            {/* Live Result */}
            <div className="bg-accent text-white rounded p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-white/15">
                <div>
                  <div className="text-xs text-white/70 mm">စုစုပေါင်း သစ်တန်</div>
                  <div className="text-2xl sm:text-3xl font-semibold tabular mt-0.5">
                    {displayTons} <span className="text-sm font-normal text-white/80">တန်</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-white/70 mm">ကုဗပေ (Cubic Feet)</div>
                  <div className="text-xl font-semibold tabular mt-1">
                    {formatNum(cubicFeet, 2)} <span className="text-xs font-normal text-white/70">ft³</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-white/70 mm">စုစုပေါင်း ပေရှည်</div>
                  <div className="text-xl font-semibold tabular mt-1">
                    {formatNum(totalFeet, totalFeet % 1 === 0 ? 0 : 2)}{' '}
                    <span className="text-xs font-normal text-white/70">ပေ</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1 text-xs text-white/80 tabular font-mono overflow-x-auto">
                <div>
                  {qtyText} × {w}″ × {h}″ = {formatNum(rawProduct, rawProduct % 1 === 0 ? 0 : 2)}
                </div>
                <div>
                  {formatNum(rawProduct, rawProduct % 1 === 0 ? 0 : 2)} ÷ 50 = {formatNum(divideBy50, 2)}{' '}
                  ÷ 144 = {formatNum(tons, 4)} တန် (÷ 7200)
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAddToList}
                className="flex-1 bg-accent hover:bg-ink text-white font-medium py-2.5 px-4 rounded transition-colors cursor-pointer text-sm mm"
              >
                စာရင်းထဲသို့ ပေါင်းထည့်မည်
              </button>
              <button
                type="button"
                onClick={handleCopyResult}
                className="bg-surface hover:bg-paper text-ink font-medium py-2.5 px-4 rounded border border-line transition-colors cursor-pointer text-sm mm"
              >
                အဖြေကူးယူမည်
              </button>
            </div>
          </div>

          {/* Tally List */}
          <div className="lg:col-span-5 bg-surface border border-line rounded-md p-5 flex flex-col space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
              <h2 className="text-base font-semibold text-ink mm">သစ်စာရင်း စုစုပေါင်း</h2>
              {tallyItems.length > 0 && (
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={handleCopyList}
                    className="text-muted hover:text-ink underline underline-offset-4 cursor-pointer mm"
                  >
                    ကူးယူရန်
                  </button>
                  <button
                    type="button"
                    onClick={handleClearList}
                    className="text-muted hover:text-ink underline underline-offset-4 cursor-pointer mm"
                  >
                    ဖျက်မည်
                  </button>
                </div>
              )}
            </div>

            {tallyItems.length === 0 ? (
              <div className="text-center py-10 px-4 border border-dashed border-line rounded bg-paper">
                <p className="text-sm font-medium text-ink mm">
                  စာရင်းထဲတွင် သစ်အမျိုးအစား မရှိသေးပါ
                </p>
                <p className="text-xs text-muted mt-1 mm">
                  သစ်ဆိုဒ်အမျိုးမျိုးကို စုပေါင်းတွက်ချက်လိုပါက "စာရင်းထဲသို့ ပေါင်းထည့်မည်" ကို နှိပ်ပါ။
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto max-h-[340px] overflow-y-auto rounded border border-line">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead className="bg-paper text-muted sticky top-0 border-b border-line">
                    <tr>
                      <th className="py-2 px-3 font-medium">အရွယ်အစား</th>
                      <th className="py-2 px-3 font-medium text-right">ပေရှည်</th>
                      <th className="py-2 px-3 font-medium text-right">တန်</th>
                      <th className="py-2 px-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {tallyItems.map((item) => (
                      <tr key={item.id} className="hover:bg-paper">
                        <td className="py-2 px-3 font-medium text-ink tabular">
                          {item.w}″ × {item.h}″
                          {item.qty > 1 && (
                            <span className="text-[11px] text-muted block">
                              {item.len}′ × {item.qty} ချောင်း
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-right tabular text-ink">
                          {formatNum(item.totalFeet, item.totalFeet % 1 === 0 ? 0 : 1)}′
                        </td>
                        <td className="py-2 px-3 text-right font-semibold tabular text-ink">
                          {formatNum(item.tons, 3)}
                        </td>
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-muted hover:text-ink px-1 cursor-pointer"
                            title="ဖျက်မည်"
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="bg-paper border border-line rounded p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted tabular">
                <span className="mm">အမျိုးအစား: {tallyItems.length} မျိုး</span>
                <span className="mm">
                  ပေရှည်: {formatNum(listTotals.feet, listTotals.feet % 1 === 0 ? 0 : 1)} ပေ
                </span>
              </div>
              <div className="pt-2 border-t border-line flex items-baseline justify-between">
                <div>
                  <div className="text-xs font-medium text-ink mm">စုစုပေါင်း ကျသင့်သစ်တန်</div>
                  <div className="text-[11px] text-muted tabular">
                    {formatNum(listTotals.cuft, 2)} ft³
                  </div>
                </div>
                <div className="text-right tabular">
                  <span className="text-2xl font-semibold text-ink">
                    {formatNum(listTotals.tons, 3)}
                  </span>
                  <span className="text-xs text-muted ml-1">တန်</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Standard 1-Ton Reference Table */}
        <section ref={refSectionRef} className="bg-surface border border-line rounded-md p-5 sm:p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-line">
            <div>
              <h2 className="text-base font-semibold text-ink mm">
                သစ်တစ်တန်တွင် ရှိရမည့် အတိုင်းအတာများ
              </h2>
              <p className="text-xs text-muted mt-1 mm">
                ဇယားကွက်ကို နှိပ်၍ တွက်ချက်စက်ထဲသို့ တိုက်ရိုက်ထည့်နိုင်ပါသည်
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={refSearch}
                onChange={(e) => setRefSearch(e.target.value)}
                placeholder="ဆိုဒ်ရှာရန် (ဥပမာ 3x2, 6x1)..."
                className="w-full sm:w-52 px-3 py-1.5 rounded border border-line bg-paper text-xs sm:text-sm focus:border-accent outline-none"
              />
              <select
                value={refCategory}
                onChange={(e) => setRefCategory(e.target.value)}
                className="px-3 py-1.5 rounded border border-line bg-surface text-xs sm:text-sm text-ink focus:border-accent outline-none cursor-pointer"
              >
                <option value="all">အားလုံး (All)</option>
                <option value="1inch">၁ လက်မထု (×1″)</option>
                <option value="1.5inch">၁ လက်မခွဲထု (×1-1/2″)</option>
                <option value="2inch">၂ လက်မထု (×2″)</option>
                <option value="square">လေးထောင့်တိုင် (Square)</option>
                <option value="other">အခြားဆိုဒ်များ</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {filteredSizes.length === 0 ? (
              <div className="col-span-full text-center py-8 text-muted text-sm mm">
                ရှာဖွေထားသော သစ်အတိုင်းအတာ မတွေ့ရှိပါ။
              </div>
            ) : (
              filteredSizes.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setWidthInput(String(item.w));
                    setHeightInput(String(item.h));
                    setLengthInput(String(item.feet));
                    setQtyInput('1');
                    scrollToSection(calcSectionRef);
                    showToast(
                      `(${item.w}″ × ${item.h}″) = ${item.feet}′ ကို တွက်ချက်စက်ထဲ ထည့်သွင်းပြီးပါပြီ`
                    );
                  }}
                  className="text-left p-3 rounded border border-line bg-paper hover:border-accent transition-colors cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-sm font-semibold text-ink tabular">{item.label}</span>
                    <span className="text-[11px] text-muted">၁ တန်</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-line flex items-baseline justify-between w-full">
                    <span className="text-xs text-muted">ပေရှည်</span>
                    <span className="text-sm font-semibold text-ink tabular">{item.exact}</span>
                  </div>
                </button>
              ))
            )}
          </div>

          <p className="text-xs text-muted mm">
            မှတ်ချက်: အထက်ပါ ပေရှည်များသည် သစ် ၁ တန် (7200 ÷ (အနံ × အထူ)) အတွက် စံသတ်မှတ်ချက်များ ဖြစ်ပါသည်။
          </p>
        </section>

        {/* SECTION 3: Guide & Worked Example */}
        <section ref={guideSectionRef} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-surface border border-line rounded-md p-5 sm:p-6 space-y-4 text-sm text-muted mm">
            <h2 className="text-base font-semibold text-ink pb-3 border-b border-line">
              သစ်တန် တွက်နည်း ရှင်းလင်းချက်
            </h2>
            <ul className="list-disc list-inside space-y-1.5">
              <li>
                သစ် <strong className="text-ink">၁ တန်</strong> တွင်{' '}
                <strong className="text-ink">၅၀ ကုဗပေ (50 ft³)</strong> ရှိပါသည်။
              </li>
              <li>
                <strong className="text-ink">၁ လက်မ ပတ်လည် (1″ × 1″)</strong> အတွက် ၁ တန်လျှင်{' '}
                <strong className="text-ink tabular">7,200 ပေ</strong> ရှိပါသည်။
              </li>
              <li>
                <strong className="text-ink">အလျား (ပေ) × အနံ (လက်မ) × အမြင့် (လက်မ)</strong> ကို{' '}
                <strong className="text-ink">50</strong> နှင့်စားပြီး <strong className="text-ink">144</strong>{' '}
                နှင့် ထပ်စားပါ (သို့မဟုတ် <strong className="text-ink">7200</strong> နှင့် တစ်ခါတည်းစားပါ)။
              </li>
            </ul>
          </div>

          <div className="bg-surface border border-line rounded-md p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <h2 className="text-base font-semibold text-ink mm">
                  တွက်ချက်မှု ဥပမာ (3″ × 2″, 1500′)
                </h2>
                <button
                  type="button"
                  onClick={handleLoadExample}
                  className="text-xs text-muted hover:text-ink underline underline-offset-4 cursor-pointer mm"
                >
                  စမ်းတွက်မည်
                </button>
              </div>
              <dl className="divide-y divide-line text-sm">
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-muted mm">အဆင့် (၁)</dt>
                  <dd className="font-medium text-ink tabular">1500 × 3″ × 2″ = 9,000</dd>
                </div>
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-muted mm">အဆင့် (၂)</dt>
                  <dd className="font-medium text-ink tabular">9,000 ÷ 50 = 180</dd>
                </div>
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-muted mm">အဆင့် (၃)</dt>
                  <dd className="font-semibold text-ink tabular">180 ÷ 144 = 1.25 တန်</dd>
                </div>
              </dl>
            </div>
            <p className="text-xs text-muted tabular">9,000 ÷ 7200 = 1.25 တန်</p>
          </div>
        </section>

        {/* Interactive Memorize */}
        <MemorizeSection
          storageKey="wood-tonnage"
          title="သစ်တန် ၁ တန် စံအတိုင်းအတာများ လေ့ကျင့်ကျက်မှတ်ရန်"
          cards={WOOD_MEMORIZE_CARDS}
        />

        <footer className="pt-6 border-t border-line text-xs text-muted flex flex-col sm:flex-row sm:justify-between gap-2">
          <span>Credit to Myittar Yeik - မေတ္တာရိပ် Design &amp; Construction</span>
          <button
            type="button"
            onClick={() => scrollToSection(calcSectionRef)}
            className="hover:text-ink underline underline-offset-4 cursor-pointer self-start sm:self-auto mm"
          >
            အပေါ်သို့ ပြန်တက်ရန် ↑
          </button>
        </footer>
      </div>
    </div>
  );
}

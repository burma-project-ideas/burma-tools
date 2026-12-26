import { useState } from 'react';
import MemorizeSection, { type MemorizeCard } from '../components/MemorizeSection';

const GOLD_MEMORIZE_CARDS: MemorizeCard[] = [
  { id: 'g1', prompt: '၁ ကျပ်သားတွင် ပဲနှင့် ရွေး ဘယ်နှစ်ခုရှိသနည်း?', answer: '၁၆ ပဲ = ၁၂၈ ရွေး (၁၆.၆၀၆ ဂရမ်)', hint: '၁ ပဲ = ၈ ရွေး ဖြစ်၍ ၁၆ × ၈ = ၁၂၈ ရွေး' },
  { id: 'g2', prompt: '၁ ပဲတွင် ရွေး ဘယ်နှစ်ရွေးရှိသနည်း?', answer: '၈ ရွေး (၁ ကျပ်သားစျေး ÷ ၁၆)', hint: '၁ ကျပ်သား၏ ၁၆ ပုံ ၁ ပုံ' },
  { id: 'g3', prompt: '၁ မူးသည် ဘယ်နှစ်ပဲနှင့် ညီမျှသနည်း?', answer: '၂ ပဲ (၁၆ ရွေး)', hint: '၂ ပဲ = ၁ မူး' },
  { id: 'g4', prompt: '၁ မတ်သည် ဘယ်နှစ်ပဲနှင့် ညီမျှသနည်း?', answer: '၄ ပဲ (၃၂ ရွေး)', hint: '၄ ပဲ = ၁ မတ် (ကျပ်သား၏ ၄ ပုံ ၁ ပုံ)' },
  { id: 'g5', prompt: '၈ ပဲ (ကျပ်ဝက်) ကို မြန်မာရွှေအခေါ်အဝေါ်အရ ဘယ်လိုခေါ်သနည်း?', answer: '၅ မူး ဟု ခေါ်ဆိုသည်', hint: 'အခေါ်အဝေါ် ချွင်းချက်: ၈ ပဲ = ၅ မူး' },
  { id: 'g6', prompt: 'ကမ္ဘာ့ရွှေ 1 Troy Oz (၁ အောင်စ) သည် မြန်မာ့ရွှေ ဘယ်နှစ်ကျပ်သားနည်း?', answer: '1.875 ကျပ်သား', hint: 'ကမ္ဘာ့ရွှေ 1 Oz စျေးကို 1.875 ဖြင့်စားလျှင် ၁ ကျပ်သားစျေးရသည်' },
  { id: 'g7', prompt: 'ကမ္ဘာ့ရွှေ 1 Gram (၁ ဂရမ်) သည် ဘယ်နှစ်ကျပ်သားနည်း?', answer: '0.06022 ကျပ်သား', hint: '1 ÷ 16.606 ≈ 0.06022' },
  { id: 'g8', prompt: 'ကမ္ဘာ့ရွှေ ၁ ကျပ်သားစျေး (MMK) တွက်ချက်ပုံ ပုံသေနည်းမှာ?', answer: '(1 Oz USD ÷ 1.875) × USD Rate', hint: 'အောင်စစျေးကို 1.875 ဖြင့်စားပြီး ဒေါ်လာစျေးနှင့်မြှောက်ပါ' },
];

function formatNumber(num: number, decimals = 0): string {
  if (isNaN(num) || num === null || !isFinite(num)) return '0';
  return Number(num).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export default function GoldCalculator() {
  const [mmBasePriceInput, setMmBasePriceInput] = useState('3000000');
  const [inputKyat, setInputKyat] = useState('1');
  const [inputPae, setInputPae] = useState('0');
  const [inputYway, setInputYway] = useState('0');
  const [worldOzPriceInput, setWorldOzPriceInput] = useState('1711');
  const [usdExchangeRateInput, setUsdExchangeRateInput] = useState('3500');

  const basePrice = Math.max(0, parseFloat(mmBasePriceInput) || 0);
  const kyat = Math.max(0, parseFloat(inputKyat) || 0);
  const pae = Math.min(15, Math.max(0, parseFloat(inputPae) || 0));
  const yway = Math.min(7.9, Math.max(0, parseFloat(inputYway) || 0));

  const onePaePrice = basePrice / 16;
  const oneYwayPrice = basePrice / 128;
  const oneMuPrice = onePaePrice * 2;
  const oneMatPrice = onePaePrice * 4;

  const totalKyatWeight = kyat + pae / 16 + yway / 128;
  const totalPrice = totalKyatWeight * basePrice;
  const totalGrams = totalKyatWeight * 16.606;

  const ozPrice = Math.max(0, parseFloat(worldOzPriceInput) || 0);
  const usdRate = Math.max(0, parseFloat(usdExchangeRateInput) || 0);

  const oneKyatUsd = ozPrice / 1.875;
  const oneKyatMmk = oneKyatUsd * usdRate;
  const oneGramMmk = oneKyatMmk * 0.06022;

  const diff = Math.abs(basePrice - oneKyatMmk);

  const handleResetMm = () => {
    setInputKyat('1');
    setInputPae('0');
    setInputYway('0');
  };

  return (
    <div
      className="min-h-screen bg-paper text-ink no-spinners"
      style={{
        fontFamily: '"Inter", "Noto Sans Myanmar", system-ui, sans-serif',
        fontFeatureSettings: '"cv02", "cv03", "cv04", "cv11"',
      }}
    >
      <div className="max-w-5xl mx-auto px-5 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 border-b border-line">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink mm">
              မြန်မာ့ရွှေ နှင့် ကမ္ဘာ့ရွှေ တွက်ချက်စက်
            </h1>
            <p className="text-sm text-muted mt-1 mm">
              ကျပ်၊ ပဲ၊ ရွေး တန်ဖိုးတွက်ချက်ခြင်းနှင့် ကမ္ဘာ့ရွှေစျေး နှိုင်းယှဉ်ခြင်း
            </p>
          </div>
          <div className="text-xs text-muted tabular mm">
            ၁ ကျပ် = ၁၆ ပဲ = ၁၂၈ ရွေး (၁၆.၆၀၆ ဂရမ်)
          </div>
        </header>

        {/* Comparison Summary */}
        <section className="bg-surface border border-line rounded-md p-5 sm:p-6">
          <h2 className="text-xs font-medium text-muted uppercase tracking-wider pb-3 mb-4 border-b border-line mm">
            မြန်မာ့ရွှေ နှင့် ကမ္ဘာ့ရွှေ ၁ ကျပ်သား စျေးနှုန်းနှိုင်းယှဉ်ချက်
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-paper border border-line rounded p-4">
              <div className="text-xs text-muted mm">မြန်မာ့ရွှေ ၁ ကျပ်သားစျေး</div>
              <div className="text-xl sm:text-2xl font-semibold text-ink tabular mt-1">
                {formatNumber(basePrice)}{' '}
                <span className="text-xs font-normal text-muted">ကျပ်</span>
              </div>
            </div>

            <div className="bg-paper border border-line rounded p-4">
              <div className="text-xs text-muted mm">ကမ္ဘာ့ရွှေ ၁ ကျပ်သားညီမျှစျေး</div>
              <div className="text-xl sm:text-2xl font-semibold text-ink tabular mt-1">
                {formatNumber(oneKyatMmk)}{' '}
                <span className="text-xs font-normal text-muted">ကျပ်</span>
              </div>
            </div>

            <div className="bg-paper border border-line rounded p-4 flex flex-col justify-center">
              <div className="text-xs text-muted mm">ကွာခြားချက် ရလဒ်</div>
              <div className="text-sm font-semibold text-ink mt-1 mm">
                {basePrice === 0 && oneKyatMmk === 0 ? (
                  'စျေးနှုန်းများ ထည့်သွင်းတွက်ချက်ပါ'
                ) : basePrice > oneKyatMmk ? (
                  <>
                    မြန်မာ့ရွှေစျေးက{' '}
                    <span className="tabular underline underline-offset-4">
                      {formatNumber(diff)} ကျပ်
                    </span>{' '}
                    ပိုမြင့်နေပါသည်
                  </>
                ) : oneKyatMmk > basePrice ? (
                  <>
                    ကမ္ဘာ့ရွှေစျေးက{' '}
                    <span className="tabular underline underline-offset-4">
                      {formatNumber(diff)} ကျပ်
                    </span>{' '}
                    ပိုမြင့်နေပါသည်
                  </>
                ) : (
                  'မြန်မာ့ရွှေနှင့် ကမ္ဘာ့ရွှေစျေး တူညီနေပါသည်'
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Calculators Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Myanmar Gold */}
          <section className="bg-surface border border-line rounded-md p-5 sm:p-6 flex flex-col space-y-6">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
              <h2 className="text-base font-semibold text-ink mm">မြန်မာ့ရွှေ တွက်ချက်ရန်</h2>
              <span className="text-xs text-muted mm">၁၆ ပဲရည် စံနှုန်း</span>
            </div>

            <div>
              <label htmlFor="mmBasePrice" className="block text-xs font-medium text-muted mb-1.5 mm">
                လက်ရှိ ၁ ကျပ်သား ပေါက်စျေး (ကျပ်)
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="mmBasePrice"
                  value={mmBasePriceInput}
                  onChange={(e) => setMmBasePriceInput(e.target.value)}
                  min="0"
                  step="1000"
                  className="w-full pl-3.5 pr-14 py-2.5 bg-paper border border-line rounded text-xl font-semibold tabular text-ink focus:outline-none focus:border-accent transition-colors"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted">
                  ကျပ်
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-paper border border-line rounded p-3 text-center">
                <div className="text-[11px] text-muted mm">၁ ပဲ (÷၁၆)</div>
                <div className="text-sm font-semibold tabular text-ink mt-1">
                  {formatNumber(onePaePrice)}
                </div>
              </div>
              <div className="bg-paper border border-line rounded p-3 text-center">
                <div className="text-[11px] text-muted mm">၁ ရွေး (÷၁၂၈)</div>
                <div className="text-sm font-semibold tabular text-ink mt-1">
                  {formatNumber(oneYwayPrice)}
                </div>
              </div>
              <div className="bg-paper border border-line rounded p-3 text-center">
                <div className="text-[11px] text-muted mm">၁ မူး (၂ ပဲ)</div>
                <div className="text-sm font-semibold tabular text-ink mt-1">
                  {formatNumber(oneMuPrice)}
                </div>
              </div>
              <div className="bg-paper border border-line rounded p-3 text-center">
                <div className="text-[11px] text-muted mm">၁ မတ် (၄ ပဲ)</div>
                <div className="text-sm font-semibold tabular text-ink mt-1">
                  {formatNumber(oneMatPrice)}
                </div>
              </div>
            </div>

            <div className="border-t border-line pt-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-muted mm">
                  ရွှေအလေးချိန် ထည့်သွင်းတွက်ချက်ရန်
                </span>
                <button
                  type="button"
                  onClick={handleResetMm}
                  className="text-xs text-muted hover:text-ink underline underline-offset-4 cursor-pointer mm"
                >
                  ပြန်လည်စတင်ရန်
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="inputKyat" className="block text-xs text-muted mb-1 mm">
                    ကျပ်
                  </label>
                  <input
                    type="number"
                    id="inputKyat"
                    value={inputKyat}
                    onChange={(e) => setInputKyat(e.target.value)}
                    min="0"
                    step="1"
                    className="w-full px-3 py-2 bg-paper border border-line rounded text-base font-medium tabular text-ink focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label htmlFor="inputPae" className="block text-xs text-muted mb-1 mm">
                    ပဲ (0 - 15)
                  </label>
                  <input
                    type="number"
                    id="inputPae"
                    value={inputPae}
                    onChange={(e) => setInputPae(e.target.value)}
                    min="0"
                    max="15"
                    step="1"
                    className="w-full px-3 py-2 bg-paper border border-line rounded text-base font-medium tabular text-ink focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label htmlFor="inputYway" className="block text-xs text-muted mb-1 mm">
                    ရွေး (0 - 7.9)
                  </label>
                  <input
                    type="number"
                    id="inputYway"
                    value={inputYway}
                    onChange={(e) => setInputYway(e.target.value)}
                    min="0"
                    max="7.9"
                    step="0.1"
                    className="w-full px-3 py-2 bg-paper border border-line rounded text-base font-medium tabular text-ink focus:outline-none focus:border-accent"
                  />
                </div>
              </div>
            </div>

            <div className="bg-accent text-white rounded p-5 mt-auto">
              <div className="flex justify-between items-center text-white/70 text-xs mb-1">
                <span className="mm">စုစုပေါင်း ကျသင့်ငွေ</span>
                <span className="tabular">{formatNumber(totalGrams, 3)} ဂရမ်</span>
              </div>
              <div className="text-2xl sm:text-3xl font-semibold tabular tracking-tight mt-1">
                {formatNumber(totalPrice)} <span className="text-sm font-normal text-white/80">ကျပ်</span>
              </div>
            </div>
          </section>

          {/* Right: World Gold */}
          <section className="bg-surface border border-line rounded-md p-5 sm:p-6 flex flex-col space-y-6">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
              <h2 className="text-base font-semibold text-ink mm">ကမ္ဘာ့ရွှေ တွက်ချက်ရန်</h2>
              <span className="text-xs text-muted tabular">1 Oz = 1.875 ကျပ်သား</span>
            </div>

            <div>
              <label htmlFor="worldOzPrice" className="block text-xs font-medium text-muted mb-1.5 mm">
                ကမ္ဘာ့ရွှေ ၁ အောင်စ (1 Oz) စျေးနှုန်း (USD)
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="worldOzPrice"
                  value={worldOzPriceInput}
                  onChange={(e) => setWorldOzPriceInput(e.target.value)}
                  min="0"
                  step="1"
                  className="w-full pl-3.5 pr-14 py-2.5 bg-paper border border-line rounded text-xl font-semibold tabular text-ink focus:outline-none focus:border-accent transition-colors"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted">
                  USD
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="usdExchangeRate" className="block text-xs font-medium text-muted mb-1.5 mm">
                လက်ရှိ ၁ ဒေါ်လာ (1 USD) မြန်မာငွေ လဲလှယ်နှုန်း
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="usdExchangeRate"
                  value={usdExchangeRateInput}
                  onChange={(e) => setUsdExchangeRateInput(e.target.value)}
                  min="0"
                  step="10"
                  className="w-full pl-3.5 pr-14 py-2.5 bg-paper border border-line rounded text-xl font-semibold tabular text-ink focus:outline-none focus:border-accent transition-colors"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted">
                  ကျပ်
                </span>
              </div>
            </div>

            <div className="bg-paper border border-line rounded p-4 divide-y divide-line text-sm">
              <div className="flex justify-between items-center gap-2 pb-2.5">
                <span className="text-muted mm">ကမ္ဘာ့ရွှေ ၁ ကျပ်သား (Oz ÷ 1.875)</span>
                <span className="font-semibold tabular text-ink shrink-0">
                  ${formatNumber(oneKyatUsd, 2)}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2 pt-2.5">
                <span className="text-muted mm">ကမ္ဘာ့ရွှေ ၁ ဂရမ် (0.06022 ကျပ်သား)</span>
                <span className="font-semibold tabular text-ink shrink-0">
                  {formatNumber(oneGramMmk)} ကျပ်
                </span>
              </div>
            </div>

            <div className="bg-accent text-white rounded p-5 mt-auto">
              <div className="flex flex-wrap justify-between items-center gap-2 text-white/70 text-xs mb-1">
                <span className="mm">ကမ္ဘာ့ရွှေ ၁ ကျပ်သား ကျသင့်ငွေ (မြန်မာငွေ)</span>
                <span className="tabular">(Oz ÷ 1.875) × USD Rate</span>
              </div>
              <div className="text-2xl sm:text-3xl font-semibold tabular tracking-tight mt-1">
                {formatNumber(oneKyatMmk)} <span className="text-sm font-normal text-white/80">ကျပ်</span>
              </div>
            </div>
          </section>
        </div>

        {/* Reference Guide */}
        <section className="pt-4">
          <h3 className="text-xs font-medium text-muted uppercase tracking-wider pb-2 mb-4 border-b border-line mm">
            ရွှေအလေးချိန် ယူနစ်များနှင့် သိကောင်းစရာ အကျဉ်းချုပ်
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-muted">
            <div className="bg-surface border border-line rounded-md p-5 space-y-2.5">
              <h4 className="font-semibold text-ink mm">မြန်မာ့ရွှေ အလေးချိန် တွက်ချက်ပုံ</h4>
              <ul className="space-y-2 list-disc list-inside mm">
                <li>
                  <strong className="text-ink">၁ ကျပ်</strong> = ၁၆ ပဲ = ၁၂၈ ရွေး = ၁၆.၆၀၆ ဂရမ်
                </li>
                <li>
                  <strong className="text-ink">၁ ပဲ</strong> = ၈ ရွေး (÷ ၁၆)၊{' '}
                  <strong className="text-ink">၁ ရွေး</strong> = (÷ ၁၂၈)
                </li>
                <li>
                  <strong className="text-ink">အခေါ်အဝေါ် ချွင်းချက်:</strong> ၂ ပဲ = ၁ မူး၊ ၄ ပဲ = ၁ မတ် ဖြစ်သော်လည်း ၈ ပဲကို{' '}
                  <strong className="text-ink">၅ မူး</strong> ဟု ခေါ်ဆိုပါသည်။
                </li>
              </ul>
            </div>

            <div className="bg-surface border border-line rounded-md p-5 space-y-2.5">
              <h4 className="font-semibold text-ink mm">ကမ္ဘာ့ရွှေ အလေးချိန် ပြောင်းလဲပုံ</h4>
              <ul className="space-y-2 list-disc list-inside mm">
                <li>
                  <strong className="text-ink">1 Troy Oz (၁ အောင်စ)</strong> = 1.875 ကျပ်သား
                </li>
                <li>
                  <strong className="text-ink">1 Gram (၁ ဂရမ်)</strong> = 0.06022 ကျပ်သား
                </li>
                <li>
                  ကမ္ဘာ့ရွှေ ၁ ကျပ်သားစျေး (MMK) = (၁ အောင်စစျေး USD ÷ 1.875) × လက်ရှိ ဒေါ်လာလဲလှယ်နှုန်း
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Interactive Memorize */}
        <MemorizeSection
          storageKey="gold"
          title="ရွှေအလေးချိန် လေ့ကျင့်ကျက်မှတ်ရန် (Memorize Gold Units)"
          cards={GOLD_MEMORIZE_CARDS}
        />

        <footer className="pt-6 border-t border-line text-xs text-muted text-center mm">
          မူရင်းအကြောင်းအရာ ရေးသားသူ (Post တင်သူ) <span className="font-medium text-ink">Jame Smith</span> အား Credit ပေးပါသည်။
        </footer>
      </div>
    </div>
  );
}

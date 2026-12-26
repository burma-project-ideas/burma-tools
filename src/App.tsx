import { useEffect, useState } from 'react';
import GoldCalculator from './tools/GoldCalculator';
import UnitConverterMinimal from './tools/UnitConverterMinimal';
import WoodTonnageCalculator from './tools/WoodTonnageCalculator';
import WeightsMeasuresChart from './tools/WeightsMeasuresChart';
import VisualScaleConverter from './tools/VisualScaleConverter';

type RouteKey = 'home' | 'gold' | 'unit-converter' | 'wood-tonnage' | 'weights-chart' | 'visual-scale';

interface ToolMeta {
  id: Exclude<RouteKey, 'home'>;
  shortLabel: string;
  titleMm: string;
  titleEn: string;
  description: string;
  summary: string;
}

const TOOLS: ToolMeta[] = [
  {
    id: 'gold',
    shortLabel: 'ရွှေတွက်စက်',
    titleMm: 'မြန်မာ့ရွှေ နှင့် ကမ္ဘာ့ရွှေ တွက်ချက်စက်',
    titleEn: 'Gold Calculator',
    description: 'ကျပ်၊ ပဲ၊ ရွေး တန်ဖိုးတွက်ချက်ခြင်းနှင့် ကမ္ဘာ့ရွှေ 1 Oz စျေးနှိုင်းယှဉ်ခြင်း',
    summary: 'Kyat · Pae · Yway · 1 Oz USD',
  },
  {
    id: 'wood-tonnage',
    shortLabel: 'သစ်တန်တွက်စက်',
    titleMm: 'သစ်တန် တွက်ချက်စက်နှင့် လမ်းညွှန်',
    titleEn: 'Wood Tonnage Calculator',
    description: 'သစ်တန်နှင့် ကုဗပေတွက်ချက်စက်၊ သစ်စာရင်းပေါင်းချုပ်နှင့် ၁ တန် စံအတိုင်းအတာဇယား',
    summary: '50 ft³ · ÷ 7200 · Tally List',
  },
  {
    id: 'visual-scale',
    shortLabel: 'Visual Scale',
    titleMm: 'မြန်မာ ယူနစ်ပြောင်းလဲစက်',
    titleEn: 'Unit Converter & Visual Scale',
    description: 'ချိန်ခွင်၊ ခွက်ချိန်တိုင်းကိရိယာ၊ ဆန်/စပါး တင်းပြည်နှင့် ဈေးနှုန်းတွက်စက်',
    summary: 'Scale · Jug · Grain · Market Price',
  },
  {
    id: 'weights-chart',
    shortLabel: 'ယူနစ်ပြောင်းဇယား',
    titleMm: 'ယူနစ်ပြောင်းဇယား',
    titleEn: 'Weights & Measures Chart',
    description: 'အပြန်အလှန် ယူနစ်တွက်စက်၊ မြန်မာဂဏန်းပြောင်းခလုတ်နှင့် နှိပ်၍တွက်နိုင်သော ဇယား',
    summary: 'Weights · Liquids · Kitchen',
  },
  {
    id: 'unit-converter',
    shortLabel: 'Unit Converter',
    titleMm: 'တိုင်းတာမှု ပြောင်းတွက်စက်',
    titleEn: 'Unit Converter',
    description: 'ပိသာ (Market/Exact)၊ ကျပ်သား၊ ကီလို၊ ပေါင်၊ ဂါလန်၊ တင်း/ပြည် နှင့် ခွက်/ဇွန်း',
    summary: 'Weight · Volume · Burmese · Special',
  },
];

function getRouteFromHash(): RouteKey {
  const hash = window.location.hash.replace(/^#\/?/, '') as RouteKey;
  const valid: RouteKey[] = [
    'home',
    'gold',
    'unit-converter',
    'wood-tonnage',
    'weights-chart',
    'visual-scale',
  ];
  return valid.includes(hash) ? hash : 'home';
}

export default function App() {
  const [route, setRoute] = useState<RouteKey>(() => getRouteFromHash());

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getRouteFromHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (next: RouteKey) => {
    window.location.hash = next === 'home' ? '#/' : `#/${next}`;
    setRoute(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-paper text-ink"
      style={{
        fontFamily: '"Inter", "Noto Sans Myanmar", system-ui, sans-serif',
        fontFeatureSettings: '"cv02", "cv03", "cv04", "cv11"',
      }}
    >
      {/* Clean Flat Top Navigation */}
      <nav
        aria-label="Burma Tools Switcher"
        className="sticky top-0 z-40 h-12 bg-surface border-b border-line"
      >
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-sm font-semibold tracking-tight text-ink hover:text-muted transition-colors shrink-0 cursor-pointer"
          >
            Burma Tools
          </button>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => navigate('home')}
              className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer mm ${
                route === 'home'
                  ? 'bg-accent text-white'
                  : 'text-muted hover:text-ink hover:bg-paper'
              }`}
            >
              All
            </button>
            {TOOLS.map((tool) => {
              const active = route === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => navigate(tool.id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer mm ${
                    active
                      ? 'bg-accent text-white'
                      : 'text-muted hover:text-ink hover:bg-paper'
                  }`}
                >
                  {tool.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Active View */}
      <div className="flex-1">
        {route === 'home' && (
          <main className="max-w-3xl mx-auto px-5 py-10 sm:py-14">
            <header className="mb-8 pb-6 border-b border-line">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
                Burma Tools
              </h1>
              <p className="text-sm text-muted mt-1.5 mm">
                မြန်မာ့ရွှေ၊ သစ်တန် နှင့် အတိုင်းအတာ ယူနစ်တွက်ချက်စက်များ — Everyday Myanmar calculators and unit converters.
              </p>
            </header>

            <div className="bg-surface border border-line rounded-md divide-y divide-line">
              {TOOLS.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => navigate(tool.id)}
                  className="group w-full text-left px-5 py-4 hover:bg-paper transition-colors flex items-start justify-between gap-4 cursor-pointer"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <h2 className="text-base font-semibold text-ink mm">
                        {tool.titleMm}
                      </h2>
                      <span className="text-xs text-muted">{tool.titleEn}</span>
                    </div>
                    <p className="text-sm text-muted mm">{tool.description}</p>
                    <div className="text-xs text-muted/80 tabular pt-0.5">{tool.summary}</div>
                  </div>
                  <span
                    aria-hidden="true"
                    className="text-sm text-muted group-hover:text-ink group-hover:translate-x-0.5 transition-all shrink-0 pt-1"
                  >
                    →
                  </span>
                </button>
              ))}
            </div>

            <footer className="mt-10 pt-6 border-t border-line text-xs text-muted flex flex-col sm:flex-row sm:justify-between gap-2">
              <span>Burma Project Ideas</span>
              <a
                href="https://github.com/burma-project-ideas/burma-tools"
                target="_blank"
                rel="noreferrer"
                className="hover:text-ink underline underline-offset-4"
              >
                github.com/burma-project-ideas/burma-tools
              </a>
            </footer>
          </main>
        )}

        {route === 'gold' && <GoldCalculator />}
        {route === 'unit-converter' && <UnitConverterMinimal />}
        {route === 'wood-tonnage' && <WoodTonnageCalculator />}
        {route === 'weights-chart' && <WeightsMeasuresChart />}
        {route === 'visual-scale' && <VisualScaleConverter />}
      </div>
    </div>
  );
}

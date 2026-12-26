import { useEffect, useMemo, useState } from 'react';

export interface MemorizeCard {
  id: string;
  prompt: string;
  answer: string;
  hint?: string;
}

interface MemorizeSectionProps {
  storageKey: string;
  title?: string;
  subtitle?: string;
  cards: MemorizeCard[];
}

type Mode = 'flashcards' | 'quiz';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function MemorizeSection({
  storageKey,
  title = 'လေ့ကျင့်ကျက်မှတ်ရန် (Practice & Memorize)',
  subtitle = 'ကတ်များဖြင့် မှတ်သားနိုင်သလို အမြန်မေးခွန်းဖြေ၍လည်း စမ်းသပ်နိုင်ပါသည်',
  cards,
}: MemorizeSectionProps) {
  const fullStorageKey = `burma-tools-memorize:${storageKey}`;

  const [mode, setMode] = useState<Mode>('flashcards');
  const [knownIds, setKnownIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(fullStorageKey);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Flashcard state
  const [onlyReview, setOnlyReview] = useState(false);
  const [deckOrder, setDeckOrder] = useState<string[]>(() => cards.map((c) => c.id));
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  // Quiz state
  const [quizOrder, setQuizOrder] = useState<string[]>(() => shuffleArray(cards.map((c) => c.id)));
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(fullStorageKey, JSON.stringify(knownIds));
    } catch {
      // ignore storage errors
    }
  }, [fullStorageKey, knownIds]);

  const cardMap = useMemo(() => {
    const m = new Map<string, MemorizeCard>();
    cards.forEach((c) => m.set(c.id, c));
    return m;
  }, [cards]);

  const visibleDeck = useMemo(() => {
    const ordered = deckOrder
      .map((id) => cardMap.get(id))
      .filter((c): c is MemorizeCard => Boolean(c));
    if (!onlyReview) return ordered;
    return ordered.filter((c) => !knownIds.includes(c.id));
  }, [deckOrder, cardMap, onlyReview, knownIds]);

  const safeCardIndex = visibleDeck.length > 0 ? Math.min(cardIndex, visibleDeck.length - 1) : 0;
  const currentCard = visibleDeck[safeCardIndex];

  const knownCount = knownIds.filter((id) => cardMap.has(id)).length;
  const progressPct = cards.length > 0 ? Math.round((knownCount / cards.length) * 100) : 0;

  const handleNextCard = () => {
    setRevealed(false);
    setCardIndex((prev) => (visibleDeck.length > 0 ? (prev + 1) % visibleDeck.length : 0));
  };

  const handlePrevCard = () => {
    setRevealed(false);
    setCardIndex((prev) =>
      visibleDeck.length > 0 ? (prev - 1 + visibleDeck.length) % visibleDeck.length : 0
    );
  };

  const handleMarkKnown = (id: string) => {
    if (!knownIds.includes(id)) {
      setKnownIds((prev) => [...prev, id]);
    }
    setRevealed(false);
    if (onlyReview) {
      setCardIndex((prev) => (visibleDeck.length <= 1 ? 0 : prev % (visibleDeck.length - 1)));
    } else {
      handleNextCard();
    }
  };

  const handleMarkReview = (id: string) => {
    setKnownIds((prev) => prev.filter((item) => item !== id));
    handleNextCard();
  };

  const handleShuffleDeck = () => {
    setDeckOrder((prev) => shuffleArray(prev));
    setCardIndex(0);
    setRevealed(false);
  };

  const handleResetProgress = () => {
    setKnownIds([]);
    setOnlyReview(false);
    setCardIndex(0);
    setRevealed(false);
  };

  // Quiz derived state
  const currentQuizCard = cardMap.get(quizOrder[quizIndex]) || cards[0];

  const quizOptions = useMemo(() => {
    if (!currentQuizCard) return [];
    const distractors = shuffleArray(
      cards.filter((c) => c.id !== currentQuizCard.id && c.answer !== currentQuizCard.answer)
    )
      .slice(0, 3)
      .map((c) => c.answer);
    return shuffleArray([currentQuizCard.answer, ...distractors]);
  }, [currentQuizCard, cards]);

  const handleSelectOption = (option: string) => {
    if (selectedAnswer !== null || !currentQuizCard) return;
    setSelectedAnswer(option);
    if (option === currentQuizCard.answer) {
      setQuizCorrectCount((c) => c + 1);
      if (!knownIds.includes(currentQuizCard.id)) {
        setKnownIds((prev) => [...prev, currentQuizCard.id]);
      }
    }
  };

  const handleNextQuiz = () => {
    if (quizIndex + 1 >= quizOrder.length) {
      setQuizFinished(true);
      return;
    }
    setQuizIndex((prev) => prev + 1);
    setSelectedAnswer(null);
  };

  const handleRestartQuiz = () => {
    setQuizOrder(shuffleArray(cards.map((c) => c.id)));
    setQuizIndex(0);
    setSelectedAnswer(null);
    setQuizCorrectCount(0);
    setQuizFinished(false);
  };

  return (
    <section aria-label="Practice and Memorize" className="pt-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-line">
        <div>
          <h2 className="text-base font-semibold text-ink mm">{title}</h2>
          <p className="text-xs text-muted mt-0.5 mm">{subtitle}</p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="text-muted tabular mm">
            မှတ်မိပြီး: <strong className="text-ink">{knownCount}/{cards.length}</strong> ({progressPct}%)
          </span>
          {knownCount > 0 && (
            <button
              type="button"
              onClick={handleResetProgress}
              className="text-muted hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-line rounded-full overflow-hidden">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="bg-surface border border-line rounded-md p-5 sm:p-6 space-y-5">
        {/* Mode Switcher & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMode('flashcards')}
              className={`pb-1 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer mm ${
                mode === 'flashcards'
                  ? 'border-accent text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              Flashcards (ကတ်ဖြင့်ကျက်ရန်)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('quiz');
                if (quizFinished) handleRestartQuiz();
              }}
              className={`pb-1 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer mm ${
                mode === 'quiz'
                  ? 'border-accent text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              Quick Quiz (အမြန်စမ်းသပ်ရန်)
            </button>
          </div>

          {mode === 'flashcards' && (
            <div className="flex items-center gap-3 text-xs text-muted">
              <button
                type="button"
                onClick={() => {
                  setOnlyReview((prev) => !prev);
                  setCardIndex(0);
                  setRevealed(false);
                }}
                className={`underline underline-offset-4 cursor-pointer mm ${
                  onlyReview ? 'text-ink font-medium' : 'hover:text-ink'
                }`}
              >
                {onlyReview ? 'အားလုံးပြန်ပြရန်' : 'မမှတ်မိသေးတာသာပြရန်'}
              </button>
              <button
                type="button"
                onClick={handleShuffleDeck}
                className="hover:text-ink underline underline-offset-4 cursor-pointer"
              >
                Shuffle
              </button>
            </div>
          )}
        </div>

        {/* FLASHCARDS MODE */}
        {mode === 'flashcards' && (
          <>
            {visibleDeck.length === 0 ? (
              <div className="text-center py-8 bg-paper border border-line rounded space-y-3">
                <p className="text-sm font-semibold text-ink mm">
                  ကတ်အားလုံးကို မှတ်မိပြီးပါပြီ ({cards.length}/{cards.length})
                </p>
                <div className="flex items-center justify-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => setOnlyReview(false)}
                    className="text-ink underline underline-offset-4 cursor-pointer mm"
                  >
                    ကတ်အားလုံး ပြန်ကြည့်ရန်
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('quiz');
                      handleRestartQuiz();
                    }}
                    className="px-3 py-1.5 rounded bg-accent text-white cursor-pointer mm"
                  >
                    Quick Quiz စမ်းဖြေရန်
                  </button>
                </div>
              </div>
            ) : (
              currentCard && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-muted tabular">
                    <span>
                      Card {safeCardIndex + 1} / {visibleDeck.length}
                    </span>
                    <span className="mm">
                      {knownIds.includes(currentCard.id) ? 'မှတ်မိပြီး' : 'လေ့ကျင့်ရန်'}
                    </span>
                  </div>

                  {/* Interactive Card */}
                  <button
                    type="button"
                    onClick={() => setRevealed((r) => !r)}
                    className="w-full min-h-[164px] text-left bg-paper border border-line hover:border-accent rounded p-5 sm:p-6 transition-colors cursor-pointer flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="text-[11px] font-medium uppercase tracking-wider text-muted">
                        {revealed ? 'Answer (အဖြေ)' : 'Question (မေးခွန်း)'}
                      </div>
                      <div className="text-base sm:text-lg font-semibold text-ink mm">
                        {currentCard.prompt}
                      </div>
                    </div>

                    {revealed ? (
                      <div className="pt-3 border-t border-line space-y-1">
                        <div className="text-lg sm:text-xl font-semibold text-ink tabular mm">
                          {currentCard.answer}
                        </div>
                        {currentCard.hint && (
                          <p className="text-xs text-muted mm">{currentCard.hint}</p>
                        )}
                      </div>
                    ) : (
                      <div className="text-xs text-muted underline underline-offset-4 mm">
                        အဖြေကြည့်ရန် နှိပ်ပါ (Tap to reveal answer)
                      </div>
                    )}
                  </button>

                  {/* Card Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handlePrevCard}
                        className="px-3 py-1.5 rounded border border-line bg-surface hover:bg-paper text-xs font-medium text-ink cursor-pointer"
                      >
                        ← Prev
                      </button>
                      <button
                        type="button"
                        onClick={handleNextCard}
                        className="px-3 py-1.5 rounded border border-line bg-surface hover:bg-paper text-xs font-medium text-ink cursor-pointer"
                      >
                        Next →
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleMarkReview(currentCard.id)}
                        className="px-3 py-1.5 rounded border border-line bg-surface hover:bg-paper text-xs font-medium text-muted hover:text-ink cursor-pointer mm"
                      >
                        ထပ်ကျက်မည်
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMarkKnown(currentCard.id)}
                        className="px-3.5 py-1.5 rounded bg-accent hover:bg-ink text-white text-xs font-medium cursor-pointer mm"
                      >
                        မှတ်မိပြီ
                      </button>
                    </div>
                  </div>
                </div>
              )
            )}
          </>
        )}

        {/* QUIZ MODE */}
        {mode === 'quiz' && (
          <>
            {quizFinished ? (
              <div className="text-center py-8 bg-paper border border-line rounded space-y-3">
                <div className="text-xs uppercase tracking-wider text-muted">Quiz Complete</div>
                <div className="text-2xl font-semibold text-ink tabular">
                  {quizCorrectCount} / {quizOrder.length}
                </div>
                <p className="text-xs text-muted mm">
                  {quizCorrectCount === quizOrder.length
                    ? 'အားလုံး မှန်ကန်စွာ ဖြေဆိုနိုင်ပါသည်'
                    : 'မမှန်သေးသော အချက်များကို Flashcards ဖြင့် ထပ်မံလေ့ကျင့်နိုင်ပါသည်'}
                </p>
                <div className="pt-2 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleRestartQuiz}
                    className="px-4 py-2 rounded bg-accent hover:bg-ink text-white text-xs font-medium cursor-pointer mm"
                  >
                    ထပ်မံစမ်းဖြေရန်
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('flashcards')}
                    className="px-4 py-2 rounded border border-line bg-surface hover:bg-paper text-xs font-medium text-ink cursor-pointer mm"
                  >
                    Flashcards ပြန်သွားရန်
                  </button>
                </div>
              </div>
            ) : (
              currentQuizCard && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-muted tabular">
                    <span>
                      Question {quizIndex + 1} / {quizOrder.length}
                    </span>
                    <span>Score: {quizCorrectCount}</span>
                  </div>

                  <div className="bg-paper border border-line rounded p-4 sm:p-5">
                    <div className="text-base font-semibold text-ink mm">
                      {currentQuizCard.prompt}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {quizOptions.map((option) => {
                      const isSelected = selectedAnswer === option;
                      const isCorrect = option === currentQuizCard.answer;
                      let btnClass = 'bg-surface border-line text-ink hover:bg-paper hover:border-accent';

                      if (selectedAnswer !== null) {
                        if (isCorrect) {
                          btnClass = 'bg-accent border-accent text-white';
                        } else if (isSelected) {
                          btnClass = 'bg-paper border-line text-muted line-through';
                        } else {
                          btnClass = 'bg-surface border-line text-muted opacity-60';
                        }
                      }

                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={selectedAnswer !== null}
                          onClick={() => handleSelectOption(option)}
                          className={`text-left px-4 py-3 rounded border text-sm font-medium transition-colors cursor-pointer disabled:cursor-default tabular mm ${btnClass}`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>

                  {selectedAnswer !== null && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-line">
                      <div className="text-xs mm">
                        {selectedAnswer === currentQuizCard.answer ? (
                          <span className="font-semibold text-ink">မှန်ကန်ပါသည်။</span>
                        ) : (
                          <span className="text-muted">
                            အဖြေမှန်:{' '}
                            <strong className="text-ink">{currentQuizCard.answer}</strong>
                          </span>
                        )}
                        {currentQuizCard.hint && (
                          <span className="text-muted ml-2">({currentQuizCard.hint})</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={handleNextQuiz}
                        className="px-4 py-1.5 rounded bg-accent hover:bg-ink text-white text-xs font-medium cursor-pointer self-start sm:self-auto"
                      >
                        {quizIndex + 1 >= quizOrder.length ? 'Finish' : 'Next →'}
                      </button>
                    </div>
                  )}
                </div>
              )
            )}
          </>
        )}
      </div>
    </section>
  );
}

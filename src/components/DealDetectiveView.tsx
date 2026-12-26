import { ArrowLeftRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { compareTwoDeals, formatINR, formatINRExact, formatNumber } from '../lib/calculations';
import type { Translations } from '../lib/i18n';
import type { Language, MeasureUnit } from '../types';

interface DealDetectiveViewProps {
  t: Translations;
  lang: Language;
}

export function DealDetectiveView({ t, lang }: DealDetectiveViewProps) {
  // Default to Test Case 2: Product A 1kg for ₹120 vs Product B 500g for ₹70
  const [nameA, setNameA] = useState(lang === 'hi' ? 'प्रोडक्ट A (1kg पैक)' : 'Product A');
  const [priceA, setPriceA] = useState('120');
  const [qtyA, setQtyA] = useState('1');
  const [unitA, setUnitA] = useState<MeasureUnit>('kg');

  const [nameB, setNameB] = useState(lang === 'hi' ? 'प्रोडक्ट B (500g पैक)' : 'Product B');
  const [priceB, setPriceB] = useState('70');
  const [qtyB, setQtyB] = useState('500');
  const [unitB, setUnitB] = useState<MeasureUnit>('g');

  const result = compareTwoDeals(
    Number.parseFloat(priceA),
    Number.parseFloat(qtyA),
    unitA,
    Number.parseFloat(priceB),
    Number.parseFloat(qtyB),
    unitB
  );

  const labelA = nameA.trim() || t.deal.optionA;
  const labelB = nameB.trim() || t.deal.optionB;
  const maxRate = Math.max(result.pricePerBaseA, result.pricePerBaseB, 1);
  const barWidthA = result.valid ? Math.max(12, Math.round((result.pricePerBaseA / maxRate) * 100)) : 0;
  const barWidthB = result.valid ? Math.max(12, Math.round((result.pricePerBaseB / maxRate) * 100)) : 0;

  const handleSwap = () => {
    setNameA(nameB);
    setNameB(nameA);
    setPriceA(priceB);
    setPriceB(priceA);
    setQtyA(qtyB);
    setQtyB(qtyA);
    setUnitA(unitB);
    setUnitB(unitA);
  };

  const applyPreset = (preset: 'rice' | 'oil' | 'dal') => {
    if (preset === 'rice') {
      setNameA(lang === 'hi' ? 'प्रोडक्ट A' : 'Product A');
      setPriceA('120');
      setQtyA('1');
      setUnitA('kg');
      setNameB(lang === 'hi' ? 'प्रोडक्ट B' : 'Product B');
      setPriceB('70');
      setQtyB('500');
      setUnitB('g');
    } else if (preset === 'oil') {
      setNameA(lang === 'hi' ? 'तेल पाउच 1L' : 'Oil Pouch 1L');
      setPriceA('165');
      setQtyA('1');
      setUnitA('L');
      setNameB(lang === 'hi' ? 'तेल बोतल 750ml' : 'Oil Bottle 750ml');
      setPriceB('135');
      setQtyB('750');
      setUnitB('ml');
    } else {
      setNameA(lang === 'hi' ? 'दाल 2kg पैक' : 'Dal 2kg Pack');
      setPriceA('280');
      setQtyA('2');
      setUnitA('kg');
      setNameB(lang === 'hi' ? 'दाल 500g पैक' : 'Dal 500g Pack');
      setPriceB('78');
      setQtyB('500');
      setUnitB('g');
    }
  };

  const handleClear = () => {
    setNameA('');
    setPriceA('');
    setQtyA('');
    setNameB('');
    setPriceB('');
    setQtyB('');
  };

  const winnerName = result.winner === 'A' ? labelA : result.winner === 'B' ? labelB : '';

  return (
    <div className="space-y-8 sd-stagger">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-accent-ink mb-1">{t.deal.signatureTag}</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight sd-gradient-text">
            {t.deal.title}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-ink-secondary max-w-2xl">
            {t.deal.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-ink bg-surface border border-border-hairline rounded-lg hover:bg-surface-subtle transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            {t.deal.swap}
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-ink-secondary bg-surface border border-border-hairline rounded-lg hover:bg-surface-subtle transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.common.clear}
          </button>
        </div>
      </div>

      {/* Preset Comparison Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-ink-muted mr-1">{t.common.quickPick}:</span>
        <button
          type="button"
          onClick={() => applyPreset('rice')}
          className="px-3 py-1.5 text-xs font-medium text-ink-secondary bg-surface border border-border-hairline hover:border-border-strong hover:text-ink rounded-lg transition-colors cursor-pointer"
        >
          {t.deal.presetRice}
        </button>
        <button
          type="button"
          onClick={() => applyPreset('oil')}
          className="px-3 py-1.5 text-xs font-medium text-ink-secondary bg-surface border border-border-hairline hover:border-border-strong hover:text-ink rounded-lg transition-colors cursor-pointer"
        >
          {t.deal.presetOil}
        </button>
        <button
          type="button"
          onClick={() => applyPreset('dal')}
          className="px-3 py-1.5 text-xs font-medium text-ink-secondary bg-surface border border-border-hairline hover:border-border-strong hover:text-ink rounded-lg transition-colors cursor-pointer"
        >
          {t.deal.presetDetergent}
        </button>
      </div>

      {/* Side-by-side inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Option A */}
        <section
          className={`sd-card bg-surface rounded-xl p-6 border ${
            result.valid && result.winner === 'A'
              ? 'border-accent'
              : 'border-border-hairline'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-5">
            <h2 className="text-base font-semibold text-ink">{t.deal.optionA}</h2>
            {result.valid && (
              <span
                className={`text-xs font-medium ${
                  result.winner === 'A'
                    ? 'text-accent-ink'
                    : result.winner === 'tie'
                      ? 'text-ink-muted'
                      : 'text-ink-muted'
                }`}
              >
                {result.winner === 'A'
                  ? t.deal.bestValue
                  : result.winner === 'tie'
                    ? t.deal.equalValue
                    : t.deal.higherRate}
              </span>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="deal-name-a" className="block text-xs font-medium text-ink-muted mb-1.5">
                {t.common.productName} ({t.common.optional})
              </label>
              <input
                id="deal-name-a"
                type="text"
                value={nameA}
                onChange={(e) => setNameA(e.target.value)}
                placeholder={t.deal.labelPlaceholderA}
                className="w-full h-11 px-3.5 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="deal-price-a" className="block text-sm font-medium text-ink mb-1.5">
                  {t.deal.packagePrice}
                </label>
                <input
                  id="deal-price-a"
                  type="number"
                  min="0"
                  step="any"
                  value={priceA}
                  onChange={(e) => setPriceA(e.target.value)}
                  placeholder="120"
                  className="w-full h-11 px-3.5 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                />
              </div>
              <div>
                <label htmlFor="deal-qty-a" className="block text-sm font-medium text-ink mb-1.5">
                  {t.deal.packageWeight}
                </label>
                <div className="flex">
                  <input
                    id="deal-qty-a"
                    type="number"
                    min="0"
                    step="any"
                    value={qtyA}
                    onChange={(e) => setQtyA(e.target.value)}
                    placeholder="1"
                    className="flex-1 min-w-0 h-11 px-3.5 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-l-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                  />
                  <select
                    aria-label={t.common.unit}
                    value={unitA}
                    onChange={(e) => setUnitA(e.target.value as MeasureUnit)}
                    className="h-11 px-2.5 text-sm bg-surface-subtle border border-l-0 border-border-strong rounded-r-lg text-ink focus:outline-none focus:border-accent"
                  >
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="L">L</option>
                    <option value="ml">ml</option>
                    <option value="pcs">pcs</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border-hairline flex items-baseline justify-between gap-4">
              <span className="text-sm text-ink-muted">{t.deal.effectiveRate}</span>
              <span
                className={`text-xl font-semibold font-mono tabular-nums ${
                  result.valid && result.winner === 'A' ? 'text-accent-ink' : 'text-ink'
                }`}
              >
                {result.valid
                  ? `${formatINRExact(result.pricePerBaseA)} / ${result.baseUnit}`
                  : '—'}
              </span>
            </div>
          </div>
        </section>

        {/* Option B */}
        <section
          className={`sd-card bg-surface rounded-xl p-6 border ${
            result.valid && result.winner === 'B'
              ? 'border-accent'
              : 'border-border-hairline'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-5">
            <h2 className="text-base font-semibold text-ink">{t.deal.optionB}</h2>
            {result.valid && (
              <span
                className={`text-xs font-medium ${
                  result.winner === 'B'
                    ? 'text-accent-ink'
                    : 'text-ink-muted'
                }`}
              >
                {result.winner === 'B'
                  ? t.deal.bestValue
                  : result.winner === 'tie'
                    ? t.deal.equalValue
                    : t.deal.higherRate}
              </span>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="deal-name-b" className="block text-xs font-medium text-ink-muted mb-1.5">
                {t.common.productName} ({t.common.optional})
              </label>
              <input
                id="deal-name-b"
                type="text"
                value={nameB}
                onChange={(e) => setNameB(e.target.value)}
                placeholder={t.deal.labelPlaceholderB}
                className="w-full h-11 px-3.5 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="deal-price-b" className="block text-sm font-medium text-ink mb-1.5">
                  {t.deal.packagePrice}
                </label>
                <input
                  id="deal-price-b"
                  type="number"
                  min="0"
                  step="any"
                  value={priceB}
                  onChange={(e) => setPriceB(e.target.value)}
                  placeholder="70"
                  className="w-full h-11 px-3.5 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                />
              </div>
              <div>
                <label htmlFor="deal-qty-b" className="block text-sm font-medium text-ink mb-1.5">
                  {t.deal.packageWeight}
                </label>
                <div className="flex">
                  <input
                    id="deal-qty-b"
                    type="number"
                    min="0"
                    step="any"
                    value={qtyB}
                    onChange={(e) => setQtyB(e.target.value)}
                    placeholder="500"
                    className="flex-1 min-w-0 h-11 px-3.5 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-l-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                  />
                  <select
                    aria-label={t.common.unit}
                    value={unitB}
                    onChange={(e) => setUnitB(e.target.value as MeasureUnit)}
                    className="h-11 px-2.5 text-sm bg-surface-subtle border border-l-0 border-border-strong rounded-r-lg text-ink focus:outline-none focus:border-accent"
                  >
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="L">L</option>
                    <option value="ml">ml</option>
                    <option value="pcs">pcs</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border-hairline flex items-baseline justify-between gap-4">
              <span className="text-sm text-ink-muted">{t.deal.effectiveRate}</span>
              <span
                className={`text-xl font-semibold font-mono tabular-nums ${
                  result.valid && result.winner === 'B' ? 'text-accent-ink' : 'text-ink'
                }`}
              >
                {result.valid
                  ? `${formatINRExact(result.pricePerBaseB)} / ${result.baseUnit}`
                  : '—'}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Verdict & Visual Comparison Chart */}
      {!result.valid ? (
        <div className="bg-warn-soft border border-warn-border rounded-xl p-5 text-sm text-warn-ink">
          {result.error === 'unit_mismatch' ? t.deal.unitMismatch : t.deal.invalidInputs}
        </div>
      ) : (
        <section className="bg-surface border border-border-hairline rounded-xl p-6 space-y-6">
          {/* Verdict headline */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border-hairline">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-accent shrink-0 mt-0.5" />
              <div>
                <h2 className="text-xl font-semibold text-ink">
                  {result.winner === 'tie'
                    ? t.deal.tieResult
                    : lang === 'hi'
                      ? `${winnerName} ${formatINR(result.savingsPerBase)}/${result.baseUnit} सस्ता है`
                      : `${winnerName} ${t.deal.cheaperOption}`}
                </h2>
                {result.winner !== 'tie' && (
                  <p className="text-sm text-ink-secondary mt-1">
                    {t.deal.cheaperByPrefix}{' '}
                    <span className="font-mono font-semibold text-accent-ink tabular-nums">
                      {formatINR(result.savingsPerBase)} / {result.baseUnit}
                    </span>{' '}
                    ({formatNumber(result.savingsPercent, 2)}% {t.deal.savingsPctLabel.toLowerCase()})
                  </p>
                )}
              </div>
            </div>

            {result.winner !== 'tie' && (
              <div className="flex items-center gap-6 shrink-0">
                <div>
                  <p className="text-xs text-ink-muted">{t.deal.savingsPctLabel}</p>
                  <p className="text-2xl font-semibold font-mono tabular-nums text-accent-ink">
                    {formatNumber(result.savingsPercent, 1)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-ink-muted">
                    {t.deal.sameSizeSavings} ({formatNumber(result.largerBaseQty, 2)} {result.baseUnit})
                  </p>
                  <p className="text-2xl font-semibold font-mono tabular-nums text-ink">
                    {formatINR(result.equivalentCostDiffForLarger)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Crisp Proportional Bar Chart */}
          <div>
            <h3 className="text-sm font-semibold text-ink mb-4">
              {t.deal.comparisonChartTitle} (₹ / {result.baseUnit})
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm mb-1.5 gap-4">
                  <span className="font-medium text-ink truncate">
                    {labelA}{' '}
                    <span className="text-ink-muted font-normal">
                      · {formatINR(Number.parseFloat(priceA))} for {qtyA}
                      {unitA}
                    </span>
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-ink shrink-0">
                    {formatINRExact(result.pricePerBaseA)} / {result.baseUnit}
                  </span>
                </div>
                <div className="w-full h-9 bg-surface-subtle rounded-lg overflow-hidden">
                  <div
                    style={{ width: `${barWidthA}%` }}
                    className={`h-full rounded-lg transition-all duration-300 flex items-center justify-end pr-3 ${
                      result.winner === 'A' ? 'bg-accent' : 'bg-slate-400'
                    }`}
                  >
                    {result.winner === 'A' && (
                      <span className="text-xs font-medium text-white whitespace-nowrap">
                        {t.deal.bestValue}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-1.5 gap-4">
                  <span className="font-medium text-ink truncate">
                    {labelB}{' '}
                    <span className="text-ink-muted font-normal">
                      · {formatINR(Number.parseFloat(priceB))} for {qtyB}
                      {unitB}
                    </span>
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-ink shrink-0">
                    {formatINRExact(result.pricePerBaseB)} / {result.baseUnit}
                  </span>
                </div>
                <div className="w-full h-9 bg-surface-subtle rounded-lg overflow-hidden">
                  <div
                    style={{ width: `${barWidthB}%` }}
                    className={`h-full rounded-lg transition-all duration-300 flex items-center justify-end pr-3 ${
                      result.winner === 'B' ? 'bg-accent' : 'bg-slate-400'
                    }`}
                  >
                    {result.winner === 'B' && (
                      <span className="text-xs font-medium text-white whitespace-nowrap">
                        {t.deal.bestValue}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

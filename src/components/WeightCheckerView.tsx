import { AlertTriangle, CheckCircle2, Info, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { formatINRExact, formatNumber, verifyWeight } from '../lib/calculations';
import type { Translations } from '../lib/i18n';
import type { Language } from '../types';

interface WeightCheckerViewProps {
  t: Translations;
  lang: Language;
}

export function WeightCheckerView({ t, lang }: WeightCheckerViewProps) {
  // Default to Test Case 5: Expected 1000g, Received 900g, Rate ₹50/kg -> ₹5 difference
  const [expectedQty, setExpectedQty] = useState('1000');
  const [expectedUnit, setExpectedUnit] = useState<'g' | 'kg' | 'ml' | 'L'>('g');
  const [receivedQty, setReceivedQty] = useState('900');
  const [receivedUnit, setReceivedUnit] = useState<'g' | 'kg' | 'ml' | 'L'>('g');
  const [rateInput, setRateInput] = useState('50');

  const result = verifyWeight(
    Number.parseFloat(expectedQty),
    expectedUnit,
    Number.parseFloat(receivedQty),
    receivedUnit,
    Number.parseFloat(rateInput)
  );

  const isVolume = expectedUnit === 'L' || expectedUnit === 'ml';
  const smallUnit = isVolume ? 'ml' : 'g';
  const baseUnit = isVolume ? 'L' : 'kg';

  const handleLoadTest = () => {
    setExpectedQty('1000');
    setExpectedUnit('g');
    setReceivedQty('900');
    setReceivedUnit('g');
    setRateInput('50');
  };

  const handleClear = () => {
    setExpectedQty('');
    setReceivedQty('');
    setRateInput('');
  };

  const maxGrams = Math.max(result.expectedGrams, result.receivedGrams, 1);
  const expBarPct = result.valid ? Math.round((result.expectedGrams / maxGrams) * 100) : 0;
  const recBarPct = result.valid ? Math.round((result.receivedGrams / maxGrams) * 100) : 0;

  return (
    <div className="space-y-8 sd-stagger">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight sd-gradient-text">
            {t.weight.title}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-ink-secondary max-w-2xl">
            {t.weight.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleLoadTest}
            className="px-3.5 py-2 text-xs font-medium text-accent-ink bg-accent-soft border border-accent-border rounded-lg hover:bg-emerald-100/70 transition-colors whitespace-nowrap cursor-pointer"
          >
            {t.weight.loadTestCase}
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Input Form */}
        <section className="lg:col-span-6 bg-surface border border-border-hairline rounded-xl p-6 space-y-5">
          <div>
            <label htmlFor="wc-exp" className="block text-sm font-medium text-ink mb-1.5">
              {t.weight.expectedWeight}
            </label>
            <div className="flex">
              <input
                id="wc-exp"
                type="number"
                min="0"
                step="any"
                value={expectedQty}
                onChange={(e) => setExpectedQty(e.target.value)}
                placeholder="1000"
                className="flex-1 min-w-0 h-11 px-3.5 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-l-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
              <select
                aria-label={t.common.unit}
                value={expectedUnit}
                onChange={(e) => setExpectedUnit(e.target.value as 'g' | 'kg' | 'ml' | 'L')}
                className="h-11 px-3 text-sm bg-surface-subtle border border-l-0 border-border-strong rounded-r-lg text-ink focus:outline-none focus:border-accent"
              >
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="L">L</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="wc-rec" className="block text-sm font-medium text-ink mb-1.5">
              {t.weight.receivedWeight}
            </label>
            <div className="flex">
              <input
                id="wc-rec"
                type="number"
                min="0"
                step="any"
                value={receivedQty}
                onChange={(e) => setReceivedQty(e.target.value)}
                placeholder="900"
                className="flex-1 min-w-0 h-11 px-3.5 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-l-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
              <select
                aria-label={t.common.unit}
                value={receivedUnit}
                onChange={(e) => setReceivedUnit(e.target.value as 'g' | 'kg' | 'ml' | 'L')}
                className="h-11 px-3 text-sm bg-surface-subtle border border-l-0 border-border-strong rounded-r-lg text-ink focus:outline-none focus:border-accent"
              >
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="L">L</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="wc-rate" className="block text-sm font-medium text-ink mb-1.5">
              {t.weight.rateLabel}
            </label>
            <input
              id="wc-rate"
              type="number"
              min="0"
              step="any"
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              placeholder="50"
              className="w-full h-11 px-3.5 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>

          <div className="pt-4 border-t border-border-hairline flex items-start gap-2.5 text-xs text-ink-muted leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-ink-muted" />
            <p>{t.weight.disclaimer}</p>
          </div>
        </section>

        {/* Mathematical Verification Output */}
        <section className="lg:col-span-6 bg-surface border border-border-hairline rounded-xl p-6 flex flex-col justify-between">
          {!result.valid ? (
            <div className="p-4 rounded-lg bg-warn-soft border border-warn-border text-sm text-warn-ink">
              {result.error === 'unit_mismatch' ? t.weight.unitMismatch : t.weight.invalidInputs}
            </div>
          ) : (
            <>
              <div>
                <div
                  className={`inline-flex items-center gap-2 text-sm font-medium mb-3 ${
                    result.status === 'short'
                      ? 'text-warn-ink'
                      : result.status === 'extra'
                        ? 'text-ink-secondary'
                        : 'text-accent-ink'
                  }`}
                >
                  {result.status === 'short' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-accent" />
                  )}
                  <span>
                    {result.status === 'short'
                      ? t.weight.statusShort
                      : result.status === 'extra'
                        ? t.weight.statusExtra
                        : t.weight.statusMatch}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 pb-5 border-b border-border-hairline">
                  <div>
                    <p className="text-xs text-ink-muted">{t.weight.differenceQty}</p>
                    <p className="mt-1 text-3xl font-semibold font-mono tabular-nums text-ink">
                      {result.diffGrams > 0 ? '+' : ''}
                      {formatNumber(result.diffGrams)} {smallUnit}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-muted">{t.weight.valueDifference}</p>
                    <p
                      className={`mt-1 text-3xl font-semibold font-mono tabular-nums ${
                        result.status === 'short' ? 'text-warn-ink' : 'text-accent-ink'
                      }`}
                    >
                      {formatINRExact(result.valueDifference)}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm text-ink-secondary leading-relaxed">
                  {result.status === 'short'
                    ? t.weight.neutralNoteShort
                    : result.status === 'extra'
                      ? t.weight.neutralNoteExtra
                      : t.weight.neutralNoteMatch}
                </p>

                {/* Visual bar comparison */}
                <div className="mt-6 space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-ink-muted">{t.weight.expectedWeight}</span>
                      <span className="font-mono tabular-nums text-ink">
                        {formatNumber(result.expectedGrams)} {smallUnit} (
                        {formatINRExact(result.expectedValue)})
                      </span>
                    </div>
                    <div className="h-3.5 bg-surface-subtle rounded-full overflow-hidden">
                      <div
                        style={{ width: `${expBarPct}%` }}
                        className="h-full bg-slate-700 rounded-full transition-all duration-300"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-ink-muted">{t.weight.receivedWeight}</span>
                      <span className="font-mono tabular-nums text-ink">
                        {formatNumber(result.receivedGrams)} {smallUnit} (
                        {formatINRExact(result.receivedValue)})
                      </span>
                    </div>
                    <div className="h-3.5 bg-surface-subtle rounded-full overflow-hidden">
                      <div
                        style={{ width: `${recBarPct}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${
                          result.status === 'short' ? 'bg-amber-600' : 'bg-accent'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border-hairline grid grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-ink-muted">{t.weight.expectedValue}</p>
                  <p className="mt-0.5 font-mono tabular-nums font-medium text-ink text-sm">
                    {formatINRExact(result.expectedValue)}
                  </p>
                </div>
                <div>
                  <p className="text-ink-muted">{t.weight.receivedValue}</p>
                  <p className="mt-0.5 font-mono tabular-nums font-medium text-ink text-sm">
                    {formatINRExact(result.receivedValue)}
                  </p>
                </div>
                <div>
                  <p className="text-ink-muted">{t.weight.percentDiff}</p>
                  <p className="mt-0.5 font-mono tabular-nums font-medium text-ink text-sm">
                    {formatNumber(result.percentDifference, 2)}%
                  </p>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

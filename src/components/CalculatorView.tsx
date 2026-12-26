import { ArrowLeftRight, Plus, RotateCcw, Check } from 'lucide-react';
import { useState } from 'react';
import {
  calculateItemPrice,
  convertWeight,
  formatINR,
  formatINRExact,
  formatNumber,
  getRateUnitFor,
} from '../lib/calculations';
import { getDisplayProductName, type Translations } from '../lib/i18n';
import type { Language, MeasureUnit, Product, RateUnit } from '../types';

interface CalculatorViewProps {
  t: Translations;
  lang: Language;
  products: Product[];
  onAddCalculatedItem: (item: {
    productId: string | null;
    productName: string;
    quantity: number;
    unit: MeasureUnit;
    rate: number;
    rateUnit: RateUnit;
    lineTotal: number;
  }) => void;
}

const WEIGHT_PRESETS: Array<{ qty: number; unit: MeasureUnit; label: string }> = [
  { qty: 100, unit: 'g', label: '100g' },
  { qty: 150, unit: 'g', label: '150g' },
  { qty: 250, unit: 'g', label: '250g' },
  { qty: 500, unit: 'g', label: '500g' },
  { qty: 750, unit: 'g', label: '750g' },
  { qty: 1, unit: 'kg', label: '1kg' },
];

const VOLUME_PRESETS: Array<{ qty: number; unit: MeasureUnit; label: string }> = [
  { qty: 100, unit: 'ml', label: '100ml' },
  { qty: 250, unit: 'ml', label: '250ml' },
  { qty: 500, unit: 'ml', label: '500ml' },
  { qty: 750, unit: 'ml', label: '750ml' },
  { qty: 1, unit: 'L', label: '1L' },
];

export function CalculatorView({
  t,
  lang,
  products,
  onAddCalculatedItem,
}: CalculatorViewProps) {
  const [selectedProductId, setSelectedProductId] = useState<string>('prod_paneer');
  const [productName, setProductName] = useState<string>(lang === 'hi' ? 'पनीर' : 'Paneer');
  const [rateInput, setRateInput] = useState<string>('240');
  const [rateUnit, setRateUnit] = useState<RateUnit>('kg');
  const [qtyInput, setQtyInput] = useState<string>('250');
  const [qtyUnit, setQtyUnit] = useState<MeasureUnit>('g');
  const [addedFlash, setAddedFlash] = useState(false);

  // Weight converter state
  const [convInput, setConvInput] = useState<string>('0.25');
  const [convFrom, setConvFrom] = useState<'kg' | 'g' | 'L' | 'ml'>('kg');

  const parsedRate = Number.parseFloat(rateInput);
  const parsedQty = Number.parseFloat(qtyInput);
  const calcResult = calculateItemPrice(parsedRate, parsedQty, qtyUnit);

  const parsedConv = Number.parseFloat(convInput);
  const convResult = convertWeight(Number.isFinite(parsedConv) ? parsedConv : -1, convFrom);

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    const found = products.find((p) => p.id === productId);
    if (!found) return;
    setProductName(getDisplayProductName(found, lang));
    setRateInput(String(found.pricePerUnit));
    setRateUnit(found.unit);
    if (found.unit === 'L') {
      setQtyUnit('ml');
      setQtyInput('500');
    } else if (found.unit === 'pcs') {
      setQtyUnit('pcs');
      setQtyInput('1');
    } else {
      setQtyUnit('g');
      setQtyInput('250');
    }
  };

  const handleRateUnitChange = (nextUnit: RateUnit) => {
    setRateUnit(nextUnit);
    if (nextUnit === 'L') setQtyUnit('ml');
    else if (nextUnit === 'pcs') setQtyUnit('pcs');
    else setQtyUnit('g');
  };

  const handleReset = () => {
    setSelectedProductId('');
    setProductName('');
    setRateInput('');
    setQtyInput('');
    setRateUnit('kg');
    setQtyUnit('g');
  };

  const handleLoadTest1 = () => {
    setSelectedProductId('prod_paneer');
    setProductName(lang === 'hi' ? 'पनीर' : 'Paneer');
    setRateInput('240');
    setRateUnit('kg');
    setQtyInput('250');
    setQtyUnit('g');
  };

  const handleSendToBill = () => {
    if (calcResult.error) return;
    onAddCalculatedItem({
      productId: selectedProductId || null,
      productName: productName.trim() || (lang === 'hi' ? 'सामान' : 'Item'),
      quantity: parsedQty,
      unit: qtyUnit,
      rate: parsedRate,
      rateUnit: getRateUnitFor(qtyUnit),
      lineTotal: calcResult.total,
    });
    setAddedFlash(true);
    window.setTimeout(() => setAddedFlash(false), 1800);
  };

  const presets = rateUnit === 'L' ? VOLUME_PRESETS : rateUnit === 'kg' ? WEIGHT_PRESETS : [];

  const handleSwapConverter = () => {
    const map: Record<'kg' | 'g' | 'L' | 'ml', 'kg' | 'g' | 'L' | 'ml'> = {
      kg: 'g',
      g: 'kg',
      L: 'ml',
      ml: 'L',
    };
    const nextFrom = map[convFrom];
    if (!convResult.error) {
      setConvInput(String(convResult.primary));
    }
    setConvFrom(nextFrom);
  };

  const marketEquivalents = [
    { label: t.calculator.pao, kg: '0.25 kg', g: '250 g' },
    { label: t.calculator.aadha, kg: '0.5 kg', g: '500 g' },
    { label: t.calculator.pauna, kg: '0.75 kg', g: '750 g' },
    { label: t.calculator.oneKg, kg: '1 kg', g: '1,000 g' },
    { label: '150g', kg: '0.15 kg', g: '150 g' },
    { label: '100g', kg: '0.1 kg', g: '100 g' },
  ];

  return (
    <div className="space-y-8 sd-stagger">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight sd-gradient-text">
            {t.calculator.title}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-ink-secondary">{t.calculator.subtitle}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleLoadTest1}
            className="px-3.5 py-2 text-xs font-medium text-accent-ink bg-accent-soft border border-accent-border rounded-lg hover:bg-emerald-100/70 transition-colors whitespace-nowrap cursor-pointer"
          >
            {t.common.loadExample} (₹240 × 250g)
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-ink-secondary bg-surface border border-border-hairline rounded-lg hover:bg-surface-subtle transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.common.clear}
          </button>
        </div>
      </div>

      {/* Price Calculator Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-surface border border-border-hairline rounded-xl p-6 space-y-5">
          {/* Quick fill from shopkeeper list */}
          <div>
            <label htmlFor="calc-saved" className="block text-xs font-medium text-ink-muted mb-1.5">
              {t.calculator.pickSavedProduct}
            </label>
            <select
              id="calc-saved"
              value={selectedProductId}
              onChange={(e) => handleSelectProduct(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            >
              <option value="">{t.common.quickPick}...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {getDisplayProductName(p, lang)} — {formatINR(p.pricePerUnit)}/{p.unit}
                </option>
              ))}
            </select>
          </div>

          {/* Product Name */}
          <div>
            <label htmlFor="calc-name" className="block text-sm font-medium text-ink mb-1.5">
              {t.common.productName}
            </label>
            <input
              id="calc-name"
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder={t.calculator.productPlaceholder}
              className="w-full h-11 px-3.5 text-sm bg-surface border border-border-strong rounded-lg text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>

          {/* Rate + Unit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="calc-rate" className="block text-sm font-medium text-ink mb-1.5">
                {t.calculator.rateLabel} (₹)
              </label>
              <div className="flex">
                <input
                  id="calc-rate"
                  type="number"
                  min="0"
                  step="any"
                  value={rateInput}
                  onChange={(e) => setRateInput(e.target.value)}
                  placeholder="240"
                  className="flex-1 min-w-0 h-11 px-3.5 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-l-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                />
                <select
                  aria-label={t.common.unit}
                  value={rateUnit}
                  onChange={(e) => handleRateUnitChange(e.target.value as RateUnit)}
                  className="h-11 px-3 text-sm bg-surface-subtle border border-l-0 border-border-strong rounded-r-lg text-ink focus:outline-none focus:border-accent"
                >
                  <option value="kg">/ kg</option>
                  <option value="L">/ L</option>
                  <option value="pcs">/ pcs</option>
                </select>
              </div>
            </div>

            {/* Required Weight / Quantity */}
            <div>
              <label htmlFor="calc-qty" className="block text-sm font-medium text-ink mb-1.5">
                {t.calculator.weightLabel}
              </label>
              <div className="flex">
                <input
                  id="calc-qty"
                  type="number"
                  min="0"
                  step="any"
                  value={qtyInput}
                  onChange={(e) => setQtyInput(e.target.value)}
                  placeholder="250"
                  className="flex-1 min-w-0 h-11 px-3.5 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-l-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                />
                <select
                  aria-label={t.common.unit}
                  value={qtyUnit}
                  onChange={(e) => setQtyUnit(e.target.value as MeasureUnit)}
                  className="h-11 px-3 text-sm bg-surface-subtle border border-l-0 border-border-strong rounded-r-lg text-ink focus:outline-none focus:border-accent"
                >
                  {rateUnit === 'L' ? (
                    <>
                      <option value="ml">ml</option>
                      <option value="L">L</option>
                    </>
                  ) : rateUnit === 'pcs' ? (
                    <option value="pcs">pcs</option>
                  ) : (
                    <>
                      <option value="g">g</option>
                      <option value="kg">kg</option>
                    </>
                  )}
                </select>
              </div>
            </div>
          </div>

          {/* Quick Weight Preset Buttons */}
          {presets.length > 0 && (
            <div>
              <p className="text-xs font-medium text-ink-muted mb-2">{t.calculator.quickWeights}</p>
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => {
                  const active = parsedQty === preset.qty && qtyUnit === preset.unit;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setQtyInput(String(preset.qty));
                        setQtyUnit(preset.unit);
                      }}
                      className={`px-3 py-1.5 text-xs font-mono tabular-nums rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-accent text-white border-accent'
                          : 'bg-surface text-ink-secondary border-border-hairline hover:border-border-strong hover:text-ink'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Exact Result Panel */}
        <div className="lg:col-span-5 bg-surface border border-border-hairline rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-sm font-medium text-ink-muted">
              {t.calculator.exactAmountLabel}
            </p>
            {calcResult.error ? (
              <div className="mt-4 p-4 rounded-lg bg-warn-soft border border-warn-border text-sm text-warn-ink">
                {calcResult.error === 'invalid_rate'
                  ? t.calculator.invalidRate
                  : t.calculator.invalidQty}
              </div>
            ) : (
              <>
                <p className="mt-2 text-5xl font-semibold font-mono tabular-nums tracking-tight text-accent-ink">
                  {formatINRExact(calcResult.total)}
                </p>
                <div className="mt-5 pt-5 border-t border-border-hairline space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-ink-muted">{t.common.productName}</span>
                    <span className="font-medium text-ink truncate">
                      {productName.trim() || '—'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-ink-muted">{t.common.rate}</span>
                    <span className="font-mono tabular-nums text-ink">
                      {formatINR(parsedRate)} / {rateUnit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-ink-muted">{t.common.quantity}</span>
                    <span className="font-mono tabular-nums text-ink">
                      {formatNumber(parsedQty)} {qtyUnit}
                      {(qtyUnit === 'g' || qtyUnit === 'ml') && (
                        <span className="text-ink-muted">
                          {' '}
                          ({formatNumber(calcResult.baseQuantity, 4)} {rateUnit})
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="pt-2.5 border-t border-border-hairline flex items-center justify-between gap-4">
                    <span className="text-ink-muted">{t.calculator.formulaPrefix}</span>
                    <span className="font-mono tabular-nums text-xs text-ink-secondary">
                      {formatINR(parsedRate)} × {formatNumber(calcResult.baseQuantity, 4)}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={Boolean(calcResult.error)}
            onClick={handleSendToBill}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 h-11 px-4 text-sm font-medium text-white bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
          >
            {addedFlash ? (
              <>
                <Check className="w-4 h-4" />
                {t.calculator.addedToBill}
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                {t.calculator.addToBill}
              </>
            )}
          </button>
        </div>
      </section>

      {/* Feature 2: Weight & Volume Converter */}
      <section className="bg-surface border border-border-hairline rounded-xl p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-ink">{t.calculator.converterTitle}</h2>
          <p className="text-sm text-ink-secondary mt-0.5">{t.calculator.converterSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
            <div className="flex-1">
              <label htmlFor="conv-val" className="block text-sm font-medium text-ink mb-1.5">
                {t.calculator.enterValue}
              </label>
              <div className="flex">
                <input
                  id="conv-val"
                  type="number"
                  min="0"
                  step="any"
                  value={convInput}
                  onChange={(e) => setConvInput(e.target.value)}
                  className="flex-1 min-w-0 h-11 px-3.5 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-l-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                />
                <select
                  aria-label={t.calculator.convertFrom}
                  value={convFrom}
                  onChange={(e) => setConvFrom(e.target.value as 'kg' | 'g' | 'L' | 'ml')}
                  className="h-11 px-3 text-sm bg-surface-subtle border border-l-0 border-border-strong rounded-r-lg text-ink focus:outline-none focus:border-accent"
                >
                  <option value="kg">kg</option>
                  <option value="g">g</option>
                  <option value="L">L</option>
                  <option value="ml">ml</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSwapConverter}
              aria-label="Swap units"
              className="h-11 px-3.5 inline-flex items-center justify-center bg-surface border border-border-strong rounded-lg text-ink-secondary hover:text-ink hover:bg-surface-subtle transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <div className="flex-1 bg-canvas border border-border-hairline rounded-lg px-4 h-11 flex items-center justify-between gap-2">
              <span className="text-xs text-ink-muted whitespace-nowrap">
                {t.calculator.convertedResult}
              </span>
              <span className="text-base font-semibold font-mono tabular-nums text-ink whitespace-nowrap">
                {convResult.error
                  ? '—'
                  : `${formatNumber(convResult.primary, 4)} ${convResult.primaryUnit}`}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-ink-muted mb-2">{t.calculator.commonRefTitle}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
              {marketEquivalents.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setConvFrom('kg');
                    setConvInput(item.kg.replace(' kg', ''));
                  }}
                  className="text-left px-3 py-2 rounded-lg border border-border-hairline hover:border-border-strong bg-canvas/50 transition-colors cursor-pointer"
                >
                  <p className="text-xs font-medium text-ink truncate">{item.label}</p>
                  <p className="text-xs font-mono tabular-nums text-ink-muted mt-0.5">
                    {item.kg} = {item.g}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

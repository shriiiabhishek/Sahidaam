import { Check, Copy, Plus, Printer, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  calculateBillSummary,
  calculateItemPrice,
  formatINR,
  formatINRExact,
  formatNumber,
  getRateUnitFor,
} from '../lib/calculations';
import { getDisplayProductName, type Translations } from '../lib/i18n';
import type {
  BillWithItems,
  Language,
  MeasureUnit,
  Product,
  RateUnit,
} from '../types';

export interface DraftBillItem {
  id: string;
  productId: string | null;
  productName: string;
  quantity: number;
  unit: MeasureUnit;
  rate: number;
  rateUnit: RateUnit;
  lineTotal: number;
}

interface BillCheckerViewProps {
  t: Translations;
  lang: Language;
  products: Product[];
  draftItems: DraftBillItem[];
  onSetDraftItems: (items: DraftBillItem[]) => void;
  bills: BillWithItems[];
  onSaveBill: (input: {
    customerNote: string;
    items: Omit<DraftBillItem, 'id'>[];
    totalAmount: number;
    amountPaid: number;
    changeAmount: number;
  }) => void | Promise<void>;
  onDeleteBill: (billId: string) => void | Promise<void>;
}

const QUICK_CASH_VALUES = [100, 200, 500, 1000, 2000];

export function BillCheckerView({
  t,
  lang,
  products,
  draftItems,
  onSetDraftItems,
  bills,
  onSaveBill,
  onDeleteBill,
}: BillCheckerViewProps) {
  const [entryMode, setEntryMode] = useState<'shop' | 'manual'>(
    products.length > 0 ? 'shop' : 'manual'
  );
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id ?? '');
  const [manualName, setManualName] = useState('');
  const [qtyInput, setQtyInput] = useState('250');
  const [unit, setUnit] = useState<MeasureUnit>('g');
  const [rateInput, setRateInput] = useState(
    products[0] ? String(products[0].pricePerUnit) : '240'
  );
  const [errorMsg, setErrorMsg] = useState('');

  const [customerNote, setCustomerNote] = useState('');
  const [amountPaidInput, setAmountPaidInput] = useState('200');
  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  const handleProductPick = (id: string) => {
    setSelectedProductId(id);
    const prod = products.find((p) => p.id === id);
    if (!prod) return;
    setRateInput(String(prod.pricePerUnit));
    if (prod.unit === 'L') {
      setUnit('ml');
      setQtyInput('500');
    } else if (prod.unit === 'pcs') {
      setUnit('pcs');
      setQtyInput('1');
    } else {
      setUnit('g');
      setQtyInput('250');
    }
    setErrorMsg('');
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const name =
      entryMode === 'shop'
        ? selectedProduct
          ? getDisplayProductName(selectedProduct, lang)
          : ''
        : manualName.trim();
    const qty = Number.parseFloat(qtyInput);
    const rate = Number.parseFloat(rateInput);

    if (!name) {
      setErrorMsg(lang === 'hi' ? 'कृपया सामान का नाम चुनें या लिखें।' : 'Enter or select a product name.');
      return;
    }
    const calc = calculateItemPrice(rate, qty, unit);
    if (calc.error) {
      setErrorMsg(
        calc.error === 'invalid_rate' ? t.calculator.invalidRate : t.calculator.invalidQty
      );
      return;
    }

    const newItem: DraftBillItem = {
      id: `draft_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      productId: entryMode === 'shop' ? selectedProductId || null : null,
      productName: name,
      quantity: qty,
      unit,
      rate,
      rateUnit: getRateUnitFor(unit),
      lineTotal: calc.total,
    };

    onSetDraftItems([...draftItems, newItem]);
    if (entryMode === 'manual') {
      setManualName('');
    }
    setErrorMsg('');
  };

  const handleRemoveDraftItem = (id: string) => {
    onSetDraftItems(draftItems.filter((item) => item.id !== id));
  };

  const handleLoadSample = () => {
    onSetDraftItems([
      {
        id: `sample_${Date.now()}_1`,
        productId: 'prod_paneer',
        productName: lang === 'hi' ? 'पनीर' : 'Paneer',
        quantity: 250,
        unit: 'g',
        rate: 240,
        rateUnit: 'kg',
        lineTotal: 60,
      },
      {
        id: `sample_${Date.now()}_2`,
        productId: 'prod_khoya',
        productName: lang === 'hi' ? 'खोया' : 'Khoya',
        quantity: 150,
        unit: 'g',
        rate: 300,
        rateUnit: 'kg',
        lineTotal: 45,
      },
    ]);
    setCustomerNote(lang === 'hi' ? 'डेयरी बिल उदाहरण' : 'Dairy Sample Bill');
    setAmountPaidInput('200');
  };

  const parsedPaid = Number.parseFloat(amountPaidInput);
  const summary = calculateBillSummary(
    draftItems.map((i) => i.lineTotal),
    Number.isFinite(parsedPaid) ? parsedPaid : 0
  );

  const handleSaveCurrentBill = () => {
    if (draftItems.length === 0) return;
    onSaveBill({
      customerNote: customerNote.trim() || (lang === 'hi' ? 'सहीदाम बिल' : 'SahiDaam Bill'),
      items: draftItems.map(({ id: _unused, ...rest }) => rest),
      totalAmount: summary.total,
      amountPaid: Number.isFinite(parsedPaid) && parsedPaid >= 0 ? parsedPaid : 0,
      changeAmount: summary.change,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2200);
  };

  const handleCopySummary = async () => {
    const lines = [
      `${t.brand} — ${customerNote.trim() || t.bill.currentBillTitle}`,
      ...draftItems.map(
        (i) =>
          `${i.productName}: ${formatNumber(i.quantity)}${i.unit} @ ${formatINR(i.rate)}/${i.rateUnit} = ${formatINRExact(i.lineTotal)}`
      ),
      '--------------------',
      `${t.common.total}: ${formatINRExact(summary.total)}`,
      `${t.bill.amountPaid}: ${formatINRExact(Number.isFinite(parsedPaid) ? parsedPaid : 0)}`,
      `${summary.isPaidEnough ? t.bill.changeToReturn : t.bill.stillDue}: ${formatINRExact(summary.isPaidEnough ? summary.change : summary.shortfall)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be blocked in some contexts
    }
  };

  const formatDateTime = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-8 sd-stagger">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight sd-gradient-text">
            {t.bill.title}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-ink-secondary">{t.bill.subtitle}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleLoadSample}
            className="px-3.5 py-2 text-xs font-medium text-accent-ink bg-accent-soft border border-accent-border rounded-lg hover:bg-emerald-100/70 transition-colors whitespace-nowrap cursor-pointer"
          >
            {t.bill.loadSampleBtn}
          </button>
          {draftItems.length > 0 && (
            <button
              type="button"
              onClick={() => onSetDraftItems([])}
              className="px-3.5 py-2 text-xs font-medium text-ink-secondary bg-surface border border-border-hairline rounded-lg hover:bg-surface-subtle transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.common.clear}
            </button>
          )}
        </div>
      </div>

      {/* Add Item Form */}
      <section className="bg-surface border border-border-hairline rounded-xl p-6 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <h2 className="text-base font-semibold text-ink">{t.bill.addItemTitle}</h2>
          <div className="inline-flex items-center p-1 bg-surface-subtle rounded-lg self-start">
            <button
              type="button"
              onClick={() => {
                setEntryMode('shop');
                setErrorMsg('');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                entryMode === 'shop'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {t.bill.pickFromShop}
            </button>
            <button
              type="button"
              onClick={() => {
                setEntryMode('manual');
                setErrorMsg('');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                entryMode === 'manual'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {t.bill.manualEntry}
            </button>
          </div>
        </div>

        <form onSubmit={handleAddItem} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-5">
            <label htmlFor="bill-item-input" className="block text-xs font-medium text-ink-muted mb-1.5">
              {t.common.productName}
            </label>
            {entryMode === 'shop' ? (
              <select
                id="bill-item-input"
                value={selectedProductId}
                onChange={(e) => handleProductPick(e.target.value)}
                className="w-full h-11 px-3 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {getDisplayProductName(p, lang)} — {formatINR(p.pricePerUnit)}/{p.unit}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="bill-item-input"
                type="text"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder={t.calculator.productPlaceholder}
                className="w-full h-11 px-3.5 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
            )}
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="bill-qty" className="block text-xs font-medium text-ink-muted mb-1.5">
              {t.common.quantity}
            </label>
            <div className="flex">
              <input
                id="bill-qty"
                type="number"
                min="0"
                step="any"
                value={qtyInput}
                onChange={(e) => setQtyInput(e.target.value)}
                className="flex-1 min-w-0 h-11 px-3 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-l-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
              <select
                aria-label={t.common.unit}
                value={unit}
                onChange={(e) => setUnit(e.target.value as MeasureUnit)}
                className="h-11 px-2 text-sm bg-surface-subtle border border-l-0 border-border-strong rounded-r-lg text-ink focus:outline-none focus:border-accent"
              >
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="L">L</option>
                <option value="pcs">pcs</option>
              </select>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="bill-rate" className="block text-xs font-medium text-ink-muted mb-1.5">
              {t.common.rate} (₹/{getRateUnitFor(unit)})
            </label>
            <input
              id="bill-rate"
              type="number"
              min="0"
              step="any"
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              className="w-full h-11 px-3 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full h-11 inline-flex items-center justify-center gap-1.5 px-4 text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t.bill.addItemBtn}
            </button>
          </div>
        </form>

        {errorMsg && (
          <p className="mt-3 text-sm text-alert-ink">{errorMsg}</p>
        )}
      </section>

      {/* Active Bill Table + Change Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-surface border border-border-hairline rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border-hairline flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink">{t.bill.currentBillTitle}</h2>
              {customerNote.trim() && (
                <p className="text-xs text-ink-muted mt-0.5">{customerNote.trim()}</p>
              )}
            </div>
            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                disabled={draftItems.length === 0}
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ink-secondary bg-surface border border-border-hairline rounded-lg hover:bg-surface-subtle disabled:opacity-50 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-accent" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? t.common.copied : t.common.copy}
              </button>
              <button
                type="button"
                disabled={draftItems.length === 0}
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ink-secondary bg-surface border border-border-hairline rounded-lg hover:bg-surface-subtle disabled:opacity-50 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                {t.common.print}
              </button>
            </div>
          </div>

          {draftItems.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-ink">{t.bill.emptyBillTitle}</p>
              <p className="text-sm text-ink-muted mt-1 max-w-md mx-auto">
                {t.bill.emptyBillDesc}
              </p>
              <button
                type="button"
                onClick={handleLoadSample}
                className="mt-4 px-4 py-2 text-xs font-medium text-accent-ink bg-accent-soft border border-accent-border rounded-lg hover:bg-emerald-100/70 transition-colors cursor-pointer"
              >
                {t.bill.loadSampleBtn}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-hairline text-left text-xs font-medium text-ink-muted">
                    <th className="py-3 px-6">{t.bill.colItem}</th>
                    <th className="py-3 px-4 text-right">{t.bill.colQty}</th>
                    <th className="py-3 px-4 text-right">{t.bill.colRate}</th>
                    <th className="py-3 px-4 text-right">{t.bill.colTotal}</th>
                    <th className="py-3 px-4 w-12 no-print" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-hairline">
                  {draftItems.map((item) => (
                    <tr key={item.id} className="hover:bg-canvas/60">
                      <td className="py-3.5 px-6 font-medium text-ink">{item.productName}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-ink-secondary whitespace-nowrap">
                        {formatNumber(item.quantity)} {item.unit}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-ink-secondary whitespace-nowrap">
                        {formatINR(item.rate)}/{item.rateUnit}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-ink whitespace-nowrap">
                        {formatINRExact(item.lineTotal)}
                      </td>
                      <td className="py-3.5 px-4 text-right no-print">
                        <button
                          type="button"
                          onClick={() => handleRemoveDraftItem(item.id)}
                          aria-label={t.common.delete}
                          className="p-1.5 text-ink-muted hover:text-alert-ink rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-border-strong bg-canvas/60">
                    <td colSpan={3} className="py-4 px-6 font-semibold text-ink text-right">
                      {t.common.total} ({draftItems.length} {t.bill.itemsCount})
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-lg font-semibold text-ink whitespace-nowrap">
                      {formatINRExact(summary.total)}
                    </td>
                    <td className="no-print" />
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>

        {/* Change Calculator & Save Card */}
        <section className="lg:col-span-4 bg-surface border border-border-hairline rounded-xl p-6 space-y-5">
          <div>
            <p className="text-xs font-medium text-ink-muted">{t.common.total}</p>
            <p className="text-4xl font-semibold font-mono tabular-nums text-ink mt-1">
              {formatINRExact(summary.total)}
            </p>
          </div>

          <div className="pt-4 border-t border-border-hairline space-y-4">
            <div className="no-print">
              <label htmlFor="bill-note" className="block text-xs font-medium text-ink-muted mb-1.5">
                {t.bill.customerNote} ({t.common.optional})
              </label>
              <input
                id="bill-note"
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder={t.bill.customerNotePlaceholder}
                className="w-full h-10 px-3 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="bill-paid" className="block text-sm font-medium text-ink mb-1.5">
                {t.bill.amountPaid}
              </label>
              <input
                id="bill-paid"
                type="number"
                min="0"
                step="any"
                value={amountPaidInput}
                onChange={(e) => setAmountPaidInput(e.target.value)}
                placeholder="200"
                className="w-full h-11 px-3.5 text-base font-mono tabular-nums bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
              <div className="mt-2 flex flex-wrap gap-1.5 no-print">
                {QUICK_CASH_VALUES.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmountPaidInput(String(val))}
                    className="px-2.5 py-1 text-xs font-mono tabular-nums bg-canvas border border-border-hairline hover:border-border-strong rounded-md text-ink-secondary hover:text-ink cursor-pointer"
                  >
                    ₹{val}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`rounded-lg p-4 border ${
                draftItems.length === 0
                  ? 'bg-canvas border-border-hairline text-ink-muted'
                  : summary.isPaidEnough
                    ? 'bg-accent-soft border-accent-border text-accent-ink'
                    : 'bg-warn-soft border-warn-border text-warn-ink'
              }`}
            >
              <p className="text-xs font-medium">
                {summary.isPaidEnough
                  ? summary.change === 0 && draftItems.length > 0
                    ? t.bill.exactPayment
                    : t.bill.changeToReturn
                  : t.bill.stillDue}
              </p>
              <p className="mt-1 text-3xl font-semibold font-mono tabular-nums">
                {formatINRExact(summary.isPaidEnough ? summary.change : summary.shortfall)}
              </p>
            </div>

            <button
              type="button"
              disabled={draftItems.length === 0}
              onClick={handleSaveCurrentBill}
              className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 text-sm font-medium text-white bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer no-print"
            >
              {savedToast ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {savedToast ? t.bill.billSavedMsg : t.bill.saveBillBtn}
            </button>
          </div>
        </section>
      </div>

      {/* Saved Bill History */}
      <section className="bg-surface border border-border-hairline rounded-xl overflow-hidden no-print">
        <div className="px-6 py-4 border-b border-border-hairline">
          <h2 className="text-base font-semibold text-ink">{t.bill.savedBillsTitle}</h2>
        </div>
        {bills.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-ink-muted">
            {t.bill.noSavedBills}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-hairline text-left text-xs font-medium text-ink-muted">
                  <th className="py-3 px-6">{t.bill.customerNote}</th>
                  <th className="py-3 px-4">{t.common.quantity}</th>
                  <th className="py-3 px-4 text-right">{t.common.total}</th>
                  <th className="py-3 px-4 text-right">{t.bill.amountPaid}</th>
                  <th className="py-3 px-4 text-right">{t.bill.changeToReturn}</th>
                  <th className="py-3 px-4 w-12" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline">
                {bills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-canvas/60">
                    <td className="py-3.5 px-6">
                      <p className="font-medium text-ink">{bill.customerNote || t.nav.billChecker}</p>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {formatDateTime(bill.createdAt)} ·{' '}
                        {bill.items.map((i) => i.productName).join(', ')}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary whitespace-nowrap">
                      {bill.itemCount} {t.bill.itemsCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-ink whitespace-nowrap">
                      {formatINRExact(bill.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-ink-secondary whitespace-nowrap">
                      {formatINR(bill.amountPaid)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-accent-ink whitespace-nowrap">
                      {formatINR(bill.changeAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteBill(bill.id)}
                        aria-label={t.common.delete}
                        className="p-1.5 text-ink-muted hover:text-alert-ink rounded-md transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

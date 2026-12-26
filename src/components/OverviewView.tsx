import {
  ArrowRight,
  Calculator,
  ReceiptText,
  Scale,
  SearchCheck,
} from 'lucide-react';
import { formatINR, formatINRExact } from '../lib/calculations';
import { getDisplayProductName, type Translations } from '../lib/i18n';
import type { BillWithItems, Language, NavTab, PriceHistoryEntry, Product } from '../types';

interface OverviewViewProps {
  t: Translations;
  lang: Language;
  products: Product[];
  bills: BillWithItems[];
  priceHistory: PriceHistoryEntry[];
  onNavigate: (tab: NavTab) => void;
  onQuickAddToBill: (product: Product) => void;
}

export function OverviewView({
  t,
  lang,
  products,
  bills,
  priceHistory,
  onNavigate,
  onQuickAddToBill,
}: OverviewViewProps) {
  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
        day: 'numeric',
        month: 'short',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-8 sd-stagger">
      {/* Hero section — calm, high-contrast editorial welcome with subtle ledger dot grid */}
      <section className="relative overflow-hidden bg-surface border border-border-hairline rounded-xl p-6 md:p-8 sd-dot-grid-light">
        <div className="relative z-10 max-w-3xl">
          <p className="text-sm font-medium text-accent-ink mb-2">
            {t.brand} · {t.tagline}
          </p>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight sd-gradient-text leading-tight [text-wrap:balance]">
            {t.overview.heroTitle}
          </h1>
          <p className="mt-3 text-base text-ink-secondary leading-relaxed max-w-2xl">
            {t.overview.heroSubtitle}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('deal-detective')}
              className="sd-btn-sweep inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SearchCheck className="w-4 h-4" />
              {t.overview.primaryCta}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('bill-checker')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-ink bg-surface border border-border-strong hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer rounded-lg"
            >
              <ReceiptText className="w-4 h-4" />
              {t.overview.secondaryCta}
            </button>
          </div>
        </div>

        {/* Hairline summary metrics row */}
        <div className="relative z-10 mt-8 pt-6 border-t border-border-hairline grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-ink-muted">{t.overview.statsProducts}</p>
            <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-ink">
              {products.length}
            </p>
          </div>
          <div>
            <p className="text-sm text-ink-muted">{t.overview.statsBills}</p>
            <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-ink">
              {bills.length}
            </p>
          </div>
          <div>
            <p className="text-sm text-ink-muted">{t.overview.statsChanges}</p>
            <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-ink">
              {priceHistory.length}
            </p>
          </div>
        </div>
      </section>

      {/* Core Tools 2x2 Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-ink">{t.overview.quickToolsTitle}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sd-stagger">
          {/* Deal Detective — featured slightly with quiet kicker text */}
          <button
            type="button"
            onClick={() => onNavigate('deal-detective')}
            className="sd-card group text-left bg-surface border border-border-hairline hover:border-accent-border rounded-xl p-6 flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-xs font-medium text-accent-ink">
                  01 · {t.overview.signatureLabel}
                </span>
                <SearchCheck className="w-5 h-5 text-accent shrink-0 transition-transform group-hover:scale-110" />
              </div>
              <h3 className="text-lg font-semibold text-ink group-hover:text-accent-ink transition-colors">
                {t.overview.cardDealTitle}
              </h3>
              <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                {t.overview.cardDealDesc}
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent-ink">
              {t.overview.openTool}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="sd-card group text-left bg-surface border border-border-hairline hover:border-border-strong rounded-xl p-6 flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-xs font-medium text-ink-muted">02</span>
                <Calculator className="w-5 h-5 text-ink-secondary shrink-0 transition-transform group-hover:scale-110" />
              </div>
              <h3 className="text-lg font-semibold text-ink group-hover:text-accent-ink transition-colors">
                {t.overview.cardCalcTitle}
              </h3>
              <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                {t.overview.cardCalcDesc}
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink group-hover:text-accent-ink transition-colors">
              {t.overview.openTool}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('bill-checker')}
            className="sd-card group text-left bg-surface border border-border-hairline hover:border-border-strong rounded-xl p-6 flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-xs font-medium text-ink-muted">03</span>
                <ReceiptText className="w-5 h-5 text-ink-secondary shrink-0 transition-transform group-hover:scale-110" />
              </div>
              <h3 className="text-lg font-semibold text-ink group-hover:text-accent-ink transition-colors">
                {t.overview.cardBillTitle}
              </h3>
              <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                {t.overview.cardBillDesc}
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink group-hover:text-accent-ink transition-colors">
              {t.overview.openTool}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('weight-checker')}
            className="sd-card group text-left bg-surface border border-border-hairline hover:border-border-strong rounded-xl p-6 flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-xs font-medium text-ink-muted">04</span>
                <Scale className="w-5 h-5 text-ink-secondary shrink-0 transition-transform group-hover:scale-110" />
              </div>
              <h3 className="text-lg font-semibold text-ink group-hover:text-accent-ink transition-colors">
                {t.overview.cardWeightTitle}
              </h3>
              <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                {t.overview.cardWeightDesc}
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink group-hover:text-accent-ink transition-colors">
              {t.overview.openTool}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        </div>
      </section>

      {/* Two-column lower section: Saved Price List & Recent Bills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-surface border border-border-hairline rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border-hairline flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-ink">{t.overview.savedProductsTitle}</h2>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="text-sm font-medium text-accent-ink hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.overview.viewAll}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-hairline text-left text-xs font-medium text-ink-muted">
                  <th className="py-3 px-6">{t.products.colProduct}</th>
                  <th className="py-3 px-4 hidden sm:table-cell">{t.products.colCategory}</th>
                  <th className="py-3 px-4 text-right">{t.products.colRate}</th>
                  <th className="py-3 px-6 text-right">{t.common.add}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline">
                {products.slice(0, 6).map((product) => (
                  <tr key={product.id} className="hover:bg-canvas/70 transition-colors">
                    <td className="py-3 px-6 font-medium text-ink">
                      {getDisplayProductName(product, lang)}
                    </td>
                    <td className="py-3 px-4 text-ink-muted hidden sm:table-cell">
                      {t.categories[product.category]}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-ink whitespace-nowrap">
                      {formatINR(product.pricePerUnit)}/{product.unit}
                    </td>
                    <td className="py-3 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onQuickAddToBill(product)}
                        className="text-xs font-medium text-accent-ink hover:underline whitespace-nowrap cursor-pointer"
                      >
                        {t.products.useInBill}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-5 bg-surface border border-border-hairline rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border-hairline flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-ink">{t.overview.recentBillsTitle}</h2>
            <button
              type="button"
              onClick={() => onNavigate('bill-checker')}
              className="text-sm font-medium text-accent-ink hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.billChecker}
            </button>
          </div>
          {bills.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-ink-muted">
              {t.overview.noBillsYet}
            </div>
          ) : (
            <ul className="divide-y divide-border-hairline">
              {bills.slice(0, 4).map((bill) => (
                <li key={bill.id} className="px-6 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">
                      {bill.customerNote || t.nav.billChecker}
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {formatDate(bill.createdAt)} · {bill.itemCount} {t.bill.itemsCount}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold font-mono tabular-nums text-ink">
                      {formatINRExact(bill.totalAmount)}
                    </p>
                    <p className="text-xs font-mono tabular-nums text-ink-muted">
                      {lang === 'hi' ? 'वापस' : 'Change'}: {formatINR(bill.changeAmount)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

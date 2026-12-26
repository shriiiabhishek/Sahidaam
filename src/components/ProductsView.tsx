import { Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '../lib/calculations';
import { getDisplayProductName, type Translations } from '../lib/i18n';
import type {
  Language,
  PriceHistoryEntry,
  Product,
  ProductCategory,
  RateUnit,
} from '../types';

interface ProductsViewProps {
  t: Translations;
  lang: Language;
  products: Product[];
  priceHistory: PriceHistoryEntry[];
  onAddProduct: (input: {
    name: string;
    nameHi: string;
    category: ProductCategory;
    unit: RateUnit;
    pricePerUnit: number;
  }) => void | Promise<void>;
  onUpdateProduct: (
    id: string,
    input: {
      name: string;
      nameHi: string;
      category: ProductCategory;
      unit: RateUnit;
      pricePerUnit: number;
    }
  ) => void | Promise<void>;
  onDeleteProduct: (id: string) => void | Promise<void>;
  onResetDefaults: () => void | Promise<void>;
  onUseInBill: (product: Product) => void;
}

const CATEGORIES: ProductCategory[] = [
  'dairy',
  'grains',
  'pulses',
  'oil',
  'produce',
  'spices',
  'sweetener',
  'other',
];

export function ProductsView({
  t,
  lang,
  products,
  priceHistory,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onResetDefaults,
  onUseInBill,
}: ProductsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [category, setCategory] = useState<ProductCategory>('grains');
  const [unit, setUnit] = useState<RateUnit>('kg');
  const [priceInput, setPriceInput] = useState('');
  const [formError, setFormError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ProductCategory | 'all'>('all');

  const clearForm = () => {
    setEditingId(null);
    setName('');
    setNameHi('');
    setCategory('grains');
    setUnit('kg');
    setPriceInput('');
    setFormError('');
  };

  const handleEditStart = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setNameHi(product.nameHi);
    setCategory(product.category);
    setUnit(product.unit);
    setPriceInput(String(product.pricePerUnit));
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number.parseFloat(priceInput);
    if (!name.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError(t.products.validationError);
      return;
    }

    const payload = {
      name: name.trim(),
      nameHi: nameHi.trim(),
      category,
      unit,
      pricePerUnit: parsedPrice,
    };

    if (editingId) {
      onUpdateProduct(editingId, payload);
    } else {
      onAddProduct(payload);
    }
    clearForm();
  };

  const filteredProducts = products.filter((product) => {
    if (categoryFilter !== 'all' && product.category !== categoryFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      product.name.toLowerCase().includes(q) ||
      product.nameHi.toLowerCase().includes(q) ||
      t.categories[product.category].toLowerCase().includes(q)
    );
  });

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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight sd-gradient-text">
            {t.products.title}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-ink-secondary max-w-2xl">
            {t.products.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onResetDefaults}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-ink-secondary bg-surface border border-border-hairline rounded-lg hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t.products.resetDefaults}
        </button>
      </div>

      {/* Add / Edit Form */}
      <section className="bg-surface border border-border-hairline rounded-xl p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-base font-semibold text-ink">
            {editingId ? t.products.editTitle : t.products.addNewTitle}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={clearForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              {t.common.cancel}
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-3">
            <label htmlFor="prod-en" className="block text-xs font-medium text-ink-muted mb-1.5">
              {t.products.nameEn}
            </label>
            <input
              id="prod-en"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Chana Dal"
              className="w-full h-11 px-3 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="prod-hi" className="block text-xs font-medium text-ink-muted mb-1.5">
              {t.products.nameHi} ({t.common.optional})
            </label>
            <input
              id="prod-hi"
              type="text"
              value={nameHi}
              onChange={(e) => setNameHi(e.target.value)}
              placeholder="जैसे: चना दाल"
              className="w-full h-11 px-3 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prod-cat" className="block text-xs font-medium text-ink-muted mb-1.5">
              {t.products.category}
            </label>
            <select
              id="prod-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="w-full h-11 px-3 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.categories[cat]}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prod-price" className="block text-xs font-medium text-ink-muted mb-1.5">
              {t.products.pricePerUnit}
            </label>
            <div className="flex">
              <input
                id="prod-price"
                type="number"
                min="0"
                step="any"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                placeholder="120"
                className="flex-1 min-w-0 h-11 px-3 text-sm font-mono tabular-nums bg-surface border border-border-strong rounded-l-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
              <select
                aria-label={t.products.rateUnit}
                value={unit}
                onChange={(e) => setUnit(e.target.value as RateUnit)}
                className="h-11 px-2 text-sm bg-surface-subtle border border-l-0 border-border-strong rounded-r-lg text-ink focus:outline-none focus:border-accent"
              >
                <option value="kg">kg</option>
                <option value="L">L</option>
                <option value="pcs">pcs</option>
              </select>
            </div>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full h-11 inline-flex items-center justify-center gap-1.5 px-4 text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {editingId ? t.products.updateProductBtn : t.products.addProductBtn}
            </button>
          </div>
        </form>
        {formError && <p className="mt-3 text-sm text-alert-ink">{formError}</p>}
      </section>

      {/* Product Inventory Table */}
      <section className="bg-surface border border-border-hairline rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border-hairline flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.products.searchPlaceholder}
              className="w-full h-10 pl-9 pr-3 text-sm bg-canvas border border-border-hairline rounded-lg text-ink focus:outline-none focus:border-accent"
            />
          </div>
          <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                categoryFilter === 'all'
                  ? 'bg-accent text-white'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-subtle'
              }`}
            >
              {t.common.all}
            </button>
            {CATEGORIES.slice(0, 5).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-accent text-white'
                    : 'text-ink-muted hover:text-ink hover:bg-surface-subtle'
                }`}
              >
                {t.categories[cat]}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-ink-muted">
            {t.products.noProductsMatch}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-hairline text-left text-xs font-medium text-ink-muted">
                  <th className="py-3 px-6">{t.products.colProduct}</th>
                  <th className="py-3 px-4 hidden sm:table-cell">{t.products.colCategory}</th>
                  <th className="py-3 px-4 text-right">{t.products.colRate}</th>
                  <th className="py-3 px-4 hidden md:table-cell">{t.products.colUpdated}</th>
                  <th className="py-3 px-6 text-right">{t.products.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-canvas/60">
                    <td className="py-3.5 px-6">
                      <p className="font-medium text-ink">
                        {getDisplayProductName(product, lang)}
                      </p>
                      {product.nameHi && (
                        <p className="text-xs text-ink-muted mt-0.5">
                          {lang === 'hi' ? product.name : product.nameHi}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-ink-muted hidden sm:table-cell">
                      {t.categories[product.category]}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-ink whitespace-nowrap">
                      {formatINR(product.pricePerUnit)} / {product.unit}
                    </td>
                    <td className="py-3.5 px-4 text-ink-muted text-xs hidden md:table-cell whitespace-nowrap">
                      {formatDate(product.updatedAt)}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUseInBill(product)}
                          className="px-2.5 py-1 text-xs font-medium text-accent-ink hover:bg-accent-soft rounded-md transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {t.products.useInBill}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditStart(product)}
                          aria-label={t.common.edit}
                          className="p-1.5 text-ink-muted hover:text-ink rounded-md transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(product.id)}
                          aria-label={t.common.delete}
                          className="p-1.5 text-ink-muted hover:text-alert-ink rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Price History Log */}
      <section className="bg-surface border border-border-hairline rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border-hairline">
          <h2 className="text-base font-semibold text-ink">{t.products.historyTitle}</h2>
        </div>
        {priceHistory.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-ink-muted">
            {t.products.noHistory}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-hairline text-left text-xs font-medium text-ink-muted">
                  <th className="py-3 px-6">{t.products.colProduct}</th>
                  <th className="py-3 px-4 text-right">
                    {lang === 'hi' ? 'पुराना भाव' : 'Previous'}
                  </th>
                  <th className="py-3 px-4 text-right">
                    {lang === 'hi' ? 'नया भाव' : 'Updated'}
                  </th>
                  <th className="py-3 px-6 text-right">{t.products.colUpdated}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline">
                {priceHistory.slice(0, 10).map((entry) => {
                  const diff = Math.round((entry.newPrice - entry.oldPrice) * 100) / 100;
                  return (
                    <tr key={entry.id}>
                      <td className="py-3 px-6 font-medium text-ink">{entry.productName}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-ink-muted whitespace-nowrap">
                        {formatINR(entry.oldPrice)}/{entry.unit}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        <span className="font-semibold text-ink">
                          {formatINR(entry.newPrice)}/{entry.unit}
                        </span>{' '}
                        <span
                          className={`text-xs ${
                            diff > 0 ? 'text-warn-ink' : 'text-accent-ink'
                          }`}
                        >
                          ({diff > 0 ? '+' : ''}
                          {formatINR(diff)})
                        </span>
                      </td>
                      <td className="py-3 px-6 text-right text-xs text-ink-muted whitespace-nowrap">
                        {formatDate(entry.changedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

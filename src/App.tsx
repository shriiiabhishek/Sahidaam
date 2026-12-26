/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Calculator,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  ReceiptText,
  Scale,
  SearchCheck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BillCheckerView, type DraftBillItem } from './components/BillCheckerView';
import { BrandMark } from './components/BrandMark';
import { CalculatorView } from './components/CalculatorView';
import { DashboardReveal } from './components/DashboardReveal';
import { DealDetectiveView } from './components/DealDetectiveView';
import { LoginView } from './components/LoginView';
import { OverviewView } from './components/OverviewView';
import { ProductsView } from './components/ProductsView';
import { WeightCheckerView } from './components/WeightCheckerView';
import { calculateItemPrice } from './lib/calculations';
import { auth, resendVerificationEmail, signOutUser } from './lib/firebase';
import {
  createCloudBill,
  createCloudProduct,
  deleteCloudBill,
  deleteCloudProduct,
  fetchUserBills,
  fetchUserPriceHistory,
  fetchUserProducts,
  seedStarterProducts,
  syncUserProfile,
  updateCloudProduct,
  updatePreferredLanguage,
} from './lib/firestoreService';
import { getDisplayProductName, TRANSLATIONS } from './lib/i18n';
import {
  addProduct as addLocalProduct,
  DEFAULT_PRODUCTS,
  deleteBill as deleteLocalBill,
  deleteProduct as deleteLocalProduct,
  getBillsWithItems as getLocalBillsWithItems,
  getPriceHistory as getLocalPriceHistory,
  getProducts as getLocalProducts,
  getSavedLanguage,
  initializeStore,
  resetProductsToDefaults as resetLocalProducts,
  saveBill as saveLocalBill,
  saveLanguage,
  updateProduct as updateLocalProduct,
} from './lib/storage';
import type {
  BillWithItems,
  Language,
  MeasureUnit,
  NavTab,
  PriceHistoryEntry,
  Product,
  ProductCategory,
  RateUnit,
} from './types';

function createInitialDraftBill(lang: Language): DraftBillItem[] {
  return [
    {
      id: 'initial_paneer',
      productId: 'prod_paneer',
      productName: lang === 'hi' ? 'पनीर' : 'Paneer',
      quantity: 250,
      unit: 'g',
      rate: 240,
      rateUnit: 'kg',
      lineTotal: 60,
    },
    {
      id: 'initial_khoya',
      productId: 'prod_khoya',
      productName: lang === 'hi' ? 'खोया' : 'Khoya',
      quantity: 150,
      unit: 'g',
      rate: 300,
      rateUnit: 'kg',
      lineTotal: 45,
    },
  ];
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [showReveal, setShowReveal] = useState(false);
  const pendingRevealRef = useRef(false);

  const [lang, setLang] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en';
    return getSavedLanguage();
  });
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [priceHistory, setPriceHistory] = useState<PriceHistoryEntry[]>([]);
  const [bills, setBills] = useState<BillWithItems[]>([]);
  const [draftItems, setDraftItems] = useState<DraftBillItem[]>(() =>
    createInitialDraftBill('en')
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  const t = TRANSLATIONS[lang];

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2200);
  }, []);

  const loadCloudData = useCallback(async (currentUser: User, currentLang: Language) => {
    setDataLoading(true);
    try {
      await syncUserProfile(currentUser, currentLang);
      const [cloudProducts, cloudHistory, cloudBills] = await Promise.all([
        fetchUserProducts(currentUser.uid),
        fetchUserPriceHistory(currentUser.uid),
        fetchUserBills(currentUser.uid),
      ]);
      setProducts(cloudProducts);
      setPriceHistory(cloudHistory);
      setBills(cloudBills);
    } catch (err) {
      console.error('Failed to load workspace data:', err);
    } finally {
      setDataLoading(false);
    }
  }, []);

  const loadLocalData = useCallback(() => {
    initializeStore();
    setProducts(getLocalProducts());
    setPriceHistory(getLocalPriceHistory());
    setBills(getLocalBillsWithItems());
  }, []);

  useEffect(() => {
    const savedLang = getSavedLanguage();
    setLang(savedLang);
    setDraftItems(createInitialDraftBill(savedLang));

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        if (pendingRevealRef.current) {
          setShowReveal(true);
          pendingRevealRef.current = false;
        }
        if (firebaseUser.emailVerified) {
          void loadCloudData(firebaseUser, getSavedLanguage());
        } else {
          loadLocalData();
        }
      } else {
        setProducts([]);
        setPriceHistory([]);
        setBills([]);
        setShowReveal(false);
      }
    });

    return unsubscribe;
  }, [loadCloudData, loadLocalData]);

  const handleLoginSuccess = () => {
    pendingRevealRef.current = true;
    if (auth.currentUser) {
      setShowReveal(true);
      pendingRevealRef.current = false;
    }
  };

  const handleVerifiedRefresh = useCallback(async (): Promise<void> => {
    const current = auth.currentUser;
    if (!current) return;
    await current.reload();
    if (current.emailVerified) {
      await current.getIdToken(true);
      setUser(auth.currentUser);
      await loadCloudData(current, getSavedLanguage());
      showToast(lang === 'hi' ? 'ईमेल वेरिफाई हो गया — क्लाउड सिंक चालू!' : 'Email verified — cloud sync active!');
    } else {
      showToast(
        lang === 'hi'
          ? 'अभी ईमेल वेरिफाई नहीं हुआ है। इनबॉक्स का लिंक क्लिक करें।'
          : 'Not verified yet. Please click the link in your email.'
      );
    }
  }, [loadCloudData, lang, showToast]);

  const handleResendVerify = useCallback(async (): Promise<void> => {
    if (!auth.currentUser) return;
    try {
      await resendVerificationEmail(auth.currentUser);
      showToast(
        lang === 'hi' ? 'वेरिफिकेशन लिंक दोबारा भेजा गया' : 'Verification link sent again'
      );
    } catch {
      showToast(lang === 'hi' ? 'कृपया थोड़ी देर बाद प्रयास करें' : 'Please wait a moment before resending');
    }
  }, [lang, showToast]);

  const handleRevealComplete = useCallback(() => {
    setShowReveal(false);
  }, []);

  const handleSignOut = async () => {
    await signOutUser();
    setActiveTab('overview');
    setMobileMenuOpen(false);
  };

  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    saveLanguage(nextLang);
    if (user && user.emailVerified) {
      void updatePreferredLanguage(user.uid, nextLang).catch((err) =>
        console.error('Language sync error:', err)
      );
    }
  };

  const handleNavigate = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleAddProduct = async (input: {
    name: string;
    nameHi: string;
    category: ProductCategory;
    unit: RateUnit;
    pricePerUnit: number;
  }) => {
    if (!user) return;
    if (!user.emailVerified) {
      setProducts(addLocalProduct(input));
      showToast(lang === 'hi' ? 'सामान सूची में जुड़ गया' : 'Product added to shop list');
      return;
    }
    try {
      const created = await createCloudProduct(user.uid, input);
      setProducts((prev) => [created, ...prev]);
      showToast(lang === 'hi' ? 'सामान सूची में जुड़ गया' : 'Product added to shop list');
    } catch {
      showToast(lang === 'hi' ? 'सेव करने में समस्या हुई' : 'Could not save product');
    }
  };

  const handleUpdateProduct = async (
    id: string,
    input: {
      name: string;
      nameHi: string;
      category: ProductCategory;
      unit: RateUnit;
      pricePerUnit: number;
    }
  ) => {
    if (!user) return;
    if (!user.emailVerified) {
      const res = updateLocalProduct(id, input);
      setProducts(res.products);
      setPriceHistory(res.priceHistory);
      showToast(lang === 'hi' ? 'भाव अपडेट सेव हो गया' : 'Product updated');
      return;
    }
    const existing = products.find((p) => p.id === id);
    const oldPrice = existing ? existing.pricePerUnit : input.pricePerUnit;
    try {
      const res = await updateCloudProduct(user.uid, id, oldPrice, input);
      setProducts((prev) => prev.map((p) => (p.id === id ? res.product : p)));
      if (res.historyEntry) {
        setPriceHistory((prev) => [res.historyEntry!, ...prev]);
      }
      showToast(lang === 'hi' ? 'भाव अपडेट सेव हो गया' : 'Product updated');
    } catch {
      showToast(lang === 'hi' ? 'अपडेट करने में समस्या हुई' : 'Could not update product');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!user) return;
    if (!user.emailVerified) {
      setProducts(deleteLocalProduct(id));
      showToast(lang === 'hi' ? 'सामान हटाया गया' : 'Product deleted');
      return;
    }
    try {
      await deleteCloudProduct(user.uid, id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast(lang === 'hi' ? 'सामान हटाया गया' : 'Product deleted');
    } catch {
      showToast(lang === 'hi' ? 'हटाने में समस्या हुई' : 'Could not delete product');
    }
  };

  const handleResetProducts = async () => {
    if (!user) return;
    if (!user.emailVerified) {
      const res = resetLocalProducts();
      setProducts(res.products);
      setPriceHistory(res.priceHistory);
      showToast(lang === 'hi' ? 'डिफ़ॉल्ट सूची लोड हो गई' : 'Starter products loaded');
      return;
    }
    try {
      const seeded = await seedStarterProducts(
        user.uid,
        DEFAULT_PRODUCTS.map(({ id, name, nameHi, category, unit, pricePerUnit }) => ({
          id,
          name,
          nameHi,
          category,
          unit,
          pricePerUnit,
        }))
      );
      setProducts((prev) => {
        const seededIds = new Set(seeded.map((s) => s.id));
        return [...seeded, ...prev.filter((p) => !seededIds.has(p.id))];
      });
      showToast(lang === 'hi' ? 'डिफ़ॉल्ट सूची लोड हो गई' : 'Starter products loaded');
    } catch {
      showToast(lang === 'hi' ? 'लोड करने में समस्या हुई' : 'Could not load starter items');
    }
  };

  const handleSaveBill = async (input: {
    customerNote: string;
    items: Omit<DraftBillItem, 'id'>[];
    totalAmount: number;
    amountPaid: number;
    changeAmount: number;
  }) => {
    if (!user) return;
    if (!user.emailVerified) {
      setBills(saveLocalBill(input));
      return;
    }
    try {
      const created = await createCloudBill(user.uid, input);
      setBills((prev) => [created, ...prev]);
    } catch {
      showToast(lang === 'hi' ? 'बिल सेव करने में समस्या हुई' : 'Could not save bill');
    }
  };

  const handleDeleteBill = async (billId: string) => {
    if (!user) return;
    if (!user.emailVerified) {
      setBills(deleteLocalBill(billId));
      return;
    }
    try {
      await deleteCloudBill(user.uid, billId);
      setBills((prev) => prev.filter((b) => b.id !== billId));
    } catch {
      showToast(lang === 'hi' ? 'बिल हटाने में समस्या हुई' : 'Could not delete bill');
    }
  };

  const handleQuickAddProductToBill = (product: Product) => {
    const defaultQty = product.unit === 'L' ? 500 : product.unit === 'pcs' ? 1 : 250;
    const defaultUnit: MeasureUnit =
      product.unit === 'L' ? 'ml' : product.unit === 'pcs' ? 'pcs' : 'g';
    const calc = calculateItemPrice(product.pricePerUnit, defaultQty, defaultUnit);
    const nextItem: DraftBillItem = {
      id: `draft_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      productId: product.id,
      productName: getDisplayProductName(product, lang),
      quantity: defaultQty,
      unit: defaultUnit,
      rate: product.pricePerUnit,
      rateUnit: product.unit,
      lineTotal: calc.total,
    };
    setDraftItems((prev) => [...prev, nextItem]);
    showToast(
      lang === 'hi'
        ? `${nextItem.productName} बिल चेकर में जोड़ा गया`
        : `${nextItem.productName} added to Bill Checker`
    );
    handleNavigate('bill-checker');
  };

  const handleAddCalculatedToBill = (item: Omit<DraftBillItem, 'id'>) => {
    setDraftItems((prev) => [
      ...prev,
      {
        ...item,
        id: `draft_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      },
    ]);
    showToast(t.calculator.addedToBill);
  };

  // Auth loading screen
  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-canvas gap-4">
        <BrandMark className="w-10 h-10" />
        <div className="sd-spinner w-6 h-6 rounded-full border-2 border-border-strong border-t-accent" />
      </div>
    );
  }

  // Unauthenticated gate -> Animated Login Screen
  if (!user) {
    return (
      <LoginView
        lang={lang}
        onLanguageChange={handleLanguageChange}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  const displayName = user.displayName || user.email?.split('@')[0] || 'User';
  const userInitial = displayName.charAt(0).toUpperCase();

  const navItems: Array<{ id: NavTab; label: string; icon: typeof LayoutGrid; badge?: number }> = [
    { id: 'overview', label: t.nav.overview, icon: LayoutGrid },
    { id: 'calculator', label: t.nav.calculator, icon: Calculator },
    { id: 'deal-detective', label: t.nav.dealDetective, icon: SearchCheck },
    {
      id: 'bill-checker',
      label: t.nav.billChecker,
      icon: ReceiptText,
      badge: draftItems.length > 0 ? draftItems.length : undefined,
    },
    { id: 'weight-checker', label: t.nav.weightChecker, icon: Scale },
    { id: 'products', label: t.nav.products, icon: Package },
  ];

  const activeNavLabel = navItems.find((n) => n.id === activeTab)?.label ?? t.brand;

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      {/* Unique Split-Curtain Dashboard Opening Animation */}
      {showReveal && (
        <DashboardReveal
          userName={displayName}
          lang={lang}
          onComplete={handleRevealComplete}
        />
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-surface border-r border-border-hairline no-print">
        <div className="px-6 py-5 border-b border-border-hairline">
          <button
            type="button"
            onClick={() => handleNavigate('overview')}
            className="flex items-center gap-3 text-left cursor-pointer"
          >
            <BrandMark className="w-8 h-8 shrink-0" />
            <span className="font-display text-lg font-semibold tracking-tight text-ink whitespace-nowrap">
              {t.brand}
            </span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`sd-nav-item w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm rounded-lg cursor-pointer ${
                  active
                    ? 'bg-accent-soft text-accent-ink font-medium'
                    : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="text-xs font-mono tabular-nums text-ink-muted">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Profile, Language Toggle & Sign Out */}
        <div className="p-4 border-t border-border-hairline space-y-3">
          <div className="flex items-center gap-2.5 px-1">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-border-hairline shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-accent-soft text-accent-ink text-xs font-semibold flex items-center justify-center shrink-0">
                {userInitial}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-ink truncate">{displayName}</p>
              <p className="text-[11px] text-ink-muted truncate">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              title={lang === 'hi' ? 'साइन आउट' : 'Sign out'}
              aria-label={lang === 'hi' ? 'साइन आउट' : 'Sign out'}
              className="p-1.5 text-ink-muted hover:text-alert-ink rounded-md transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 p-1 bg-surface-subtle rounded-lg" role="group" aria-label="Language">
            <button
              type="button"
              onClick={() => handleLanguageChange('en')}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                lang === 'en' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange('hi')}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                lang === 'hi' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              हिन्दी
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-ink-muted px-1">
            {t.copyright}
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="fixed inset-0 bg-ink/30 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-surface border-r border-border-hairline flex flex-col">
            <div className="px-5 py-4 border-b border-border-hairline flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrandMark className="w-7 h-7" />
                <span className="font-display text-lg font-semibold text-ink">{t.brand}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 text-ink-muted hover:text-ink rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-3 text-sm rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-accent-soft text-accent-ink font-medium'
                        : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="text-xs font-mono tabular-nums text-ink-muted">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-border-hairline space-y-3">
              <div className="flex items-center gap-2.5 px-1">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover border border-border-hairline shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-accent-soft text-accent-ink text-xs font-semibold flex items-center justify-center shrink-0">
                    {userInitial}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-ink truncate">{displayName}</p>
                  <p className="text-[11px] text-ink-muted truncate">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label={lang === 'hi' ? 'साइन आउट' : 'Sign out'}
                  className="p-1.5 text-ink-muted hover:text-alert-ink rounded-md cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 p-1 bg-surface-subtle rounded-lg">
                <button
                  type="button"
                  onClick={() => handleLanguageChange('en')}
                  className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    lang === 'en' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => handleLanguageChange('hi')}
                  className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    lang === 'hi' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
              <p className="text-[11px] leading-relaxed text-ink-muted px-1">
                {t.copyright}
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Compact Sticky Top Bar */}
        <header className="sticky top-0 z-30 h-14 bg-surface/95 backdrop-blur-sm border-b border-border-hairline px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-ink-secondary hover:text-ink rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-ink truncate whitespace-nowrap">
              {activeNavLabel}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleLanguageChange(lang === 'en' ? 'hi' : 'en')}
              className="lg:hidden px-2.5 py-1.5 text-xs font-medium text-ink bg-surface-subtle rounded-md whitespace-nowrap cursor-pointer"
            >
              {lang === 'en' ? 'हिन्दी' : 'English'}
            </button>
            {activeTab !== 'bill-checker' && (
              <button
                type="button"
                onClick={() => handleNavigate('bill-checker')}
                className="sd-btn-sweep px-3.5 py-1.5 text-xs font-medium text-white bg-accent hover:bg-accent-hover rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.billChecker}
                {draftItems.length > 0 ? ` (${draftItems.length})` : ''}
              </button>
            )}
          </div>
        </header>

        {!user.emailVerified && (
          <div className="bg-warn-soft border-b border-warn-border px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-warn-ink no-print">
            <span>
              {lang === 'hi'
                ? 'डेटा अभी आपके ब्राउज़र में सेव हो रहा है। क्लाउड सिंक के लिए अपना ईमेल वेरिफाई करें।'
                : 'Using local storage until your email is verified for cloud sync.'}
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => void handleResendVerify()}
                className="font-medium underline hover:text-ink cursor-pointer"
              >
                {lang === 'hi' ? 'लिंक दोबारा भेजें' : 'Resend link'}
              </button>
              <button
                type="button"
                onClick={() => void handleVerifiedRefresh()}
                className="font-medium underline hover:text-ink cursor-pointer"
              >
                {lang === 'hi' ? 'दोबारा जाँचें' : 'Check status'}
              </button>
            </div>
          </div>
        )}

        <main
          key={activeTab}
          className="sd-view-enter flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
        >
          {dataLoading && activeTab === 'overview' && products.length === 0 ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-52 bg-surface border border-border-hairline rounded-xl" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-44 bg-surface border border-border-hairline rounded-xl" />
                <div className="h-44 bg-surface border border-border-hairline rounded-xl" />
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewView
                  t={t}
                  lang={lang}
                  products={products}
                  bills={bills}
                  priceHistory={priceHistory}
                  onNavigate={handleNavigate}
                  onQuickAddToBill={handleQuickAddProductToBill}
                />
              )}

              {activeTab === 'calculator' && (
                <CalculatorView
                  t={t}
                  lang={lang}
                  products={products}
                  onAddCalculatedItem={handleAddCalculatedToBill}
                />
              )}

              {activeTab === 'deal-detective' && <DealDetectiveView t={t} lang={lang} />}

              {activeTab === 'bill-checker' && (
                <BillCheckerView
                  t={t}
                  lang={lang}
                  products={products}
                  draftItems={draftItems}
                  onSetDraftItems={setDraftItems}
                  bills={bills}
                  onSaveBill={handleSaveBill}
                  onDeleteBill={handleDeleteBill}
                />
              )}

              {activeTab === 'weight-checker' && <WeightCheckerView t={t} lang={lang} />}

              {activeTab === 'products' && (
                <ProductsView
                  t={t}
                  lang={lang}
                  products={products}
                  priceHistory={priceHistory}
                  onAddProduct={handleAddProduct}
                  onUpdateProduct={handleUpdateProduct}
                  onDeleteProduct={handleDeleteProduct}
                  onResetDefaults={handleResetProducts}
                  onUseInBill={handleQuickAddProductToBill}
                />
              )}
            </>
          )}
        </main>

        {/* Quiet Mobile/Print Footer */}
        <footer className="px-4 sm:px-6 lg:px-8 py-5 border-t border-border-hairline text-xs text-ink-muted flex flex-col sm:flex-row sm:items-center justify-between gap-2 lg:hidden">
          <span>
            {t.brand} · {t.tagline}
          </span>
          <span>{t.copyright}</span>
        </footer>
      </div>

      {/* Transient Action Toast */}
      {toastMsg && (
        <div
          role="status"
          className="sd-view-enter fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-ink text-white text-sm font-medium rounded-lg shadow-lg no-print"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}

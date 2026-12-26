import { useState } from 'react';
import {
  Eye,
  EyeOff,
  MailCheck,
  ReceiptText,
  RefreshCw,
  Scale,
  SearchCheck,
  ShieldCheck,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  registerWithEmail,
  resendVerificationEmail,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import type { Language } from '../types';
import { BrandMark } from './BrandMark';

interface LoginViewProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onLoginSuccess: () => void;
  unverifiedUser?: User | null;
  onVerifiedRefresh?: () => Promise<boolean>;
}

type AuthMode = 'signin' | 'register';

function getPasswordStrength(password: string): 0 | 1 | 2 | 3 {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10 || /[0-9]/.test(password)) score += 1;
  if (/[A-Z]/.test(password) && /[^a-zA-Z0-9]/.test(password)) score += 1;
  return Math.min(3, score) as 0 | 1 | 2 | 3;
}

function mapFirebaseAuthError(code: string, isHi: boolean): string {
  switch (code) {
    case 'auth/email-already-in-use':
      return isHi
        ? 'यह ईमेल पहले से रजिस्टर्ड है। कृपया Sign In चुनें।'
        : 'This email is already registered. Please switch to Sign In.';
    case 'auth/invalid-email':
      return isHi ? 'कृपया सही ईमेल पता दर्ज करें।' : 'Please enter a valid email address.';
    case 'auth/weak-password':
      return isHi
        ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
        : 'Password must be at least 6 characters long.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return isHi
        ? 'ईमेल या पासवर्ड गलत है। कृपया दोबारा जाँचें।'
        : 'Invalid email or password. Please check and try again.';
    case 'auth/too-many-requests':
      return isHi
        ? 'बहुत अधिक प्रयास हुए। कृपया थोड़ी देर बाद प्रयास करें।'
        : 'Too many attempts. Please try again in a few moments.';
    case 'auth/operation-not-allowed':
      return isHi
        ? 'Firebase Console में Email/Password साइन-इन चालू नहीं है। कृपया Authentication → Sign-in method में इसे सक्षम करें।'
        : 'Email/Password sign-in is not enabled yet in Firebase Console. Enable it under Authentication → Sign-in method.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return isHi
        ? 'लॉगिन विंडो बंद कर दी गई। कृपया दोबारा प्रयास करें।'
        : 'Sign-in window was closed. Please try again.';
    default:
      return isHi
        ? 'साइन इन पूरा नहीं हो सका। कृपया दोबारा प्रयास करें।'
        : 'Unable to complete authentication. Please try again.';
  }
}

export function LoginView({
  lang,
  onLanguageChange,
  onLoginSuccess,
  unverifiedUser = null,
  onVerifiedRefresh,
}: LoginViewProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [checkLoading, setCheckLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const isHi = lang === 'hi';
  const pwStrength = getPasswordStrength(password);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg(null);
    setErrorCode(null);
    setInfoMsg(null);
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setErrorCode(null);
    setInfoMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg(
        isHi ? 'कृपया ईमेल और पासवर्ड दोनों भरें।' : 'Please enter both email and password.'
      );
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        setErrorMsg(isHi ? 'कृपया अपना नाम लिखें।' : 'Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg(
          isHi
            ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
            : 'Password must be at least 6 characters.'
        );
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg(isHi ? 'दोनों पासवर्ड एक जैसे नहीं हैं।' : 'Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        await registerWithEmail(fullName, email, password);
        onLoginSuccess();
      } else {
        await signInWithEmail(email, password);
        onLoginSuccess();
      }
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
      setErrorCode(code);
      setErrorMsg(mapFirebaseAuthError(code, isHi));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setErrorMsg(null);
    setErrorCode(null);
    setInfoMsg(null);
    try {
      await signInWithGoogle();
      onLoginSuccess();
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
      setErrorCode(code);
      setErrorMsg(mapFirebaseAuthError(code, isHi));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleResend = async () => {
    if (!unverifiedUser) return;
    setResendLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await resendVerificationEmail(unverifiedUser);
      setInfoMsg(
        isHi
          ? 'वेरिफिकेशन ईमेल दोबारा भेज दिया गया है।'
          : 'Verification email sent again. Please check your inbox and spam folder.'
      );
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
      setErrorMsg(mapFirebaseAuthError(code, isHi));
    } finally {
      setResendLoading(false);
    }
  };

  const handleCheckVerified = async () => {
    if (!onVerifiedRefresh) return;
    setCheckLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const ok = await onVerifiedRefresh();
      if (!ok) {
        setErrorMsg(
          isHi
            ? 'ईमेल अभी तक वेरिफाई नहीं हुआ है। कृपया लिंक पर क्लिक करके फिर जाँचें।'
            : 'Email is not verified yet. Please click the link in your email and try again.'
        );
      } else {
        onLoginSuccess();
      }
    } finally {
      setCheckLoading(false);
    }
  };

  const strengthColors = ['bg-border-hairline', 'bg-amber-500', 'bg-teal-500', 'bg-emerald-600'];
  const strengthLabels = isHi
    ? ['', 'कमज़ोर', 'मध्यम', 'मज़बूत']
    : ['', 'Weak', 'Fair', 'Strong'];

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-canvas overflow-hidden">
      {/* Left Visual Showcase Panel */}
      <div className="relative lg:col-span-7 bg-[#0A2620] text-white overflow-hidden flex flex-col justify-between p-8 sm:p-12 lg:p-14 min-h-[360px] lg:min-h-screen">
        <div
          aria-hidden="true"
          className="sd-aura-blob absolute -top-24 -left-24 w-[28rem] h-[28rem] rounded-full bg-emerald-500/25 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="sd-aura-blob-alt absolute -bottom-32 -right-20 w-[30rem] h-[30rem] rounded-full bg-teal-400/20 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="sd-dot-grid absolute inset-0 opacity-60 pointer-events-none"
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="p-1 bg-white/10 rounded-xl backdrop-blur-sm border border-white/15">
            <svg
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-8 h-8"
              aria-hidden="true"
            >
              <rect width="36" height="36" rx="8" fill="#0F6B4F" />
              <path d="M18 8V26M12 26H24" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
              <g className="sd-scale-beam-idle">
                <path d="M9 13.5H27" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                <path
                  d="M10.5 13.5L7.5 20H13.5L10.5 13.5Z"
                  stroke="#FFFFFF"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
                <path
                  d="M25.5 13.5L22.5 20H28.5L25.5 13.5Z"
                  stroke="#A7F3D0"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
              </g>
              <circle cx="18" cy="8.5" r="1.5" fill="#A7F3D0" />
            </svg>
          </div>
          <span className="font-display text-xl font-semibold tracking-tight text-white">
            {isHi ? 'सहीदाम' : 'SahiDaam'}
          </span>
        </div>

        <div className="relative z-10 my-8 lg:my-0 space-y-8">
          <div className="max-w-xl">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold tracking-tight leading-[1.12] [text-wrap:balance] text-white">
              {isHi
                ? 'दाम जानो। वज़न जाँचो। हर खरीदारी पर पैसे बचाओ।'
                : 'Know the Price. Check the Weight. Save on Every Bill.'}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-emerald-100/80 leading-relaxed max-w-lg">
              {isHi
                ? 'अपना खाता रजिस्टर करें या साइन इन करें ताकि आपकी रेट लिस्ट, बिल और कीमत इतिहास सुरक्षित रहे।'
                : 'Register your account or sign in to keep your shopkeeper rate list, saved bills, and price history synced safely.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
            <div className="sd-float-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-4 shadow-lg shadow-black/20">
              <div className="flex items-center justify-between text-emerald-200 mb-2">
                <SearchCheck className="w-4 h-4" />
                <span className="text-[11px] font-medium">
                  {isHi ? 'डील डिटेक्टिव' : 'Deal Detective'}
                </span>
              </div>
              <p className="font-mono tabular-nums text-lg font-semibold text-white">₹20/kg</p>
              <p className="text-xs text-emerald-100/75 mt-0.5">
                {isHi ? '1kg पैक ज़्यादा सस्ता' : '1kg pack saves more'}
              </p>
            </div>

            <div className="sd-float-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-4 shadow-lg shadow-black/20">
              <div className="flex items-center justify-between text-emerald-200 mb-2">
                <ReceiptText className="w-4 h-4" />
                <span className="text-[11px] font-medium">
                  {isHi ? 'बिल चेकर' : 'Bill Checker'}
                </span>
              </div>
              <p className="font-mono tabular-nums text-lg font-semibold text-white">₹105.00</p>
              <p className="text-xs text-emerald-100/75 mt-0.5">
                {isHi ? '₹200 पर ₹95 वापसी' : '₹95 change on ₹200'}
              </p>
            </div>

            <div className="sd-float-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-4 shadow-lg shadow-black/20">
              <div className="flex items-center justify-between text-emerald-200 mb-2">
                <Scale className="w-4 h-4" />
                <span className="text-[11px] font-medium">
                  {isHi ? 'वज़न जाँच' : 'Weight Check'}
                </span>
              </div>
              <p className="font-mono tabular-nums text-lg font-semibold text-white">-100 g</p>
              <p className="text-xs text-emerald-100/75 mt-0.5">
                {isHi ? 'गणितीय अंतर ₹5.00' : '₹5.00 exact value diff'}
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-emerald-100/60 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>{isHi ? 'हिंदी व अंग्रेजी' : 'Hindi & English'}</span>
          <span aria-hidden="true">·</span>
          <span>{isHi ? 'ग्राहक व दुकानदार दोनों के लिए' : 'Built for shoppers & shopkeepers'}</span>
          <span aria-hidden="true">·</span>
          <span>© 2026 Abhishek Shrivastava</span>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="relative lg:col-span-5 flex flex-col justify-between p-6 sm:p-10 lg:p-12 bg-surface sd-dot-grid-light">
        <div className="flex justify-end">
          <div className="inline-flex p-1 bg-surface-subtle border border-border-hairline rounded-lg">
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                lang === 'en' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                lang === 'hi' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        {/* Email Verification Gate for freshly registered users */}
        {unverifiedUser ? (
          <div className="sd-login-panel w-full max-w-sm mx-auto my-8 space-y-5">
            <div className="w-12 h-12 rounded-xl bg-accent-soft text-accent flex items-center justify-center">
              <MailCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
                {isHi ? 'अपना ईमेल वेरिफाई करें' : 'Verify your email'}
              </h2>
              <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                {isHi
                  ? `हमने ${unverifiedUser.email} पर एक वेरिफिकेशन लिंक भेजा है। लिंक पर क्लिक करने के बाद नीचे बटन दबाएं और डैशबोर्ड खोलें।`
                  : `We sent a verification link to ${unverifiedUser.email}. Click the link in your inbox, then continue to open your dashboard.`}
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-alert-soft border border-alert-border text-xs text-alert-ink">
                {errorMsg}
              </div>
            )}
            {infoMsg && (
              <div className="p-3 rounded-lg bg-accent-soft border border-accent-border text-xs text-accent-ink">
                {infoMsg}
              </div>
            )}

            <button
              type="button"
              disabled={checkLoading}
              onClick={handleCheckVerified}
              className="sd-btn-sweep w-full h-11 px-4 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-65 text-white text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${checkLoading ? 'sd-spinner' : ''}`} />
              <span>
                {isHi ? 'वेरिफाई हो गया — डैशबोर्ड खोलें' : "I've Verified — Open Dashboard"}
              </span>
            </button>

            <div className="flex items-center justify-between text-xs pt-2">
              <button
                type="button"
                disabled={resendLoading}
                onClick={handleResend}
                className="font-medium text-accent-ink hover:underline disabled:opacity-50 cursor-pointer"
              >
                {resendLoading
                  ? isHi
                    ? 'भेजा जा रहा है...'
                    : 'Sending...'
                  : isHi
                    ? 'ईमेल दोबारा भेजें'
                    : 'Resend verification email'}
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="text-ink-muted hover:text-ink cursor-pointer"
              >
                {isHi ? 'लॉगआउट' : 'Use another account'}
              </button>
            </div>
          </div>
        ) : (
          <div className="sd-login-panel w-full max-w-sm mx-auto my-6">
            <div className="mb-5">
              <div className="inline-flex items-center gap-2.5 mb-4 lg:hidden">
                <BrandMark className="w-8 h-8" />
                <span className="font-display text-lg font-semibold text-ink">
                  {isHi ? 'सहीदाम' : 'SahiDaam'}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
                {mode === 'signin'
                  ? isHi
                    ? 'साइन इन करें'
                    : 'Welcome back'
                  : isHi
                    ? 'नया खाता बनाएं'
                    : 'Create account'}
              </h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                {mode === 'signin'
                  ? isHi
                    ? 'ईमेल व पासवर्ड या Google से अपना डैशबोर्ड खोलें।'
                    : 'Sign in with your email and password or Google.'
                  : isHi
                    ? 'रजिस्टर करके अपना निजी सहीदाम डैशबोर्ड शुरू करें।'
                    : 'Register to save your products, bills, and rates securely.'}
              </p>
            </div>

            {/* Sign In / Register Segmented Tabs */}
            <div
              className="grid grid-cols-2 p-1 bg-surface-subtle border border-border-hairline rounded-lg mb-5"
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => switchMode('signin')}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {isHi ? 'लॉगिन (Sign In)' : 'Sign In'}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {isHi ? 'रजिस्टर (Register)' : 'Register'}
              </button>
            </div>

            <form key={mode} onSubmit={handleEmailAuth} className="sd-view-enter space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-medium text-ink-muted mb-1">
                    {isHi ? 'पूरा नाम' : 'Full name'}
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isHi ? 'जैसे: अभिषेक श्रीवास्तव' : 'e.g. Abhishek Shrivastava'}
                    className="w-full h-11 px-3.5 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-ink-muted mb-1">
                  {isHi ? 'ईमेल पता' : 'Email address'}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-medium text-ink-muted mb-1">
                  {isHi ? 'पासवर्ड' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isHi ? 'कम से कम 6 अक्षर' : 'At least 6 characters'}
                    className="w-full h-11 pl-3.5 pr-10 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="p-2 absolute right-1 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Pure CSS Password Strength Indicator */}
                {mode === 'register' && password.length > 0 && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 grid grid-cols-3 gap-1">
                      {[1, 2, 3].map((step) => (
                        <div
                          key={step}
                          className={`h-1 rounded-full transition-colors duration-300 ${
                            pwStrength >= step ? strengthColors[pwStrength] : 'bg-border-hairline'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-ink-muted">
                      {strengthLabels[pwStrength]}
                    </span>
                  </div>
                )}
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-confirm"
                    className="block text-xs font-medium text-ink-muted mb-1"
                  >
                    {isHi ? 'पासवर्ड दोबारा लिखें' : 'Confirm password'}
                  </label>
                  <input
                    id="auth-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={isHi ? 'वही पासवर्ड दोबारा दर्ज करें' : 'Re-enter your password'}
                    className="w-full h-11 px-3.5 text-sm bg-surface border border-border-strong rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                  />
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-lg bg-alert-soft border border-alert-border text-xs text-alert-ink space-y-2">
                  <p>{errorMsg}</p>
                  {errorCode === 'auth/operation-not-allowed' && (
                    <a
                      href="https://console.firebase.google.com/project/concise-informatics-8f4nj/authentication/providers"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block font-medium underline text-ink hover:text-accent-ink"
                    >
                      {isHi
                        ? 'Firebase Console खोलें → Email/Password चालू करें'
                        : 'Open Firebase Console → Enable Email/Password'}
                    </a>
                  )}
                </div>
              )}
              {infoMsg && (
                <div className="p-3 rounded-lg bg-accent-soft border border-accent-border text-xs text-accent-ink">
                  {infoMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="sd-btn-sweep w-full h-11 px-4 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-65 text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading && (
                  <span className="sd-spinner w-4 h-4 rounded-full border-2 border-white/35 border-t-white" />
                )}
                <span>
                  {mode === 'signin'
                    ? isHi
                      ? 'साइन इन करके खोलें'
                      : 'Sign In & Open Dashboard'
                    : isHi
                      ? 'रजिस्टर करें'
                      : 'Register Account'}
                </span>
              </button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3 text-[11px] text-ink-muted">
              <div className="flex-1 h-px bg-border-hairline" />
              <span>{isHi ? 'या' : 'OR'}</span>
              <div className="flex-1 h-px bg-border-hairline" />
            </div>

            {/* Google Sign-In */}
            <button
              type="button"
              disabled={googleLoading}
              onClick={handleGoogleSignIn}
              className="w-full h-11 px-4 rounded-lg bg-surface border border-border-strong hover:bg-surface-subtle disabled:opacity-65 text-ink text-sm font-medium flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              {googleLoading ? (
                <span className="sd-spinner w-4 h-4 rounded-full border-2 border-border-strong border-t-accent" />
              ) : (
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
                  />
                </svg>
              )}
              <span>{isHi ? 'Google से जारी रखें' : 'Continue with Google'}</span>
            </button>

            <div className="mt-5 pt-4 border-t border-border-hairline flex items-start gap-2.5 text-xs text-ink-muted leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <p>
                {isHi
                  ? 'आपका डेटा केवल आपके अपने खाते में सुरक्षित रूप से सेव होता है।'
                  : 'Your products, bills, and history remain private to your account.'}
              </p>
            </div>
          </div>
        )}

        <div className="text-center lg:text-left text-xs text-ink-muted">
          {isHi ? 'सहीदाम — स्मार्ट शॉपिंग असिस्टेंट' : 'SahiDaam — Smart Shopping Assistant'}
        </div>
      </div>
    </div>
  );
}

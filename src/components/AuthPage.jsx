import React, { useState, useMemo } from 'react';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  LogIn,
  UserPlus,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';

async function hashPassword(plainPassword) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(plainPassword);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `plain:${plainPassword}`;
}

export default function AuthPage({ onAuthSuccess, firestoreDb = null }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const getLocalUsers = () => {
    try {
      return JSON.parse(localStorage.getItem('tms_registered_users_v1') || '{}');
    } catch {
      return {};
    }
  };

  const passwordChecks = useMemo(() => {
    return {
      aboveSix: password.length > 6,
      hasUpper: /[A-Z]/.test(password),
      hasLower: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSymbol: /[^A-Za-z0-9]/.test(password),
    };
  }, [password]);

  const isPasswordValid =
    passwordChecks.aboveSix &&
    passwordChecks.hasUpper &&
    passwordChecks.hasLower &&
    passwordChecks.hasNumber &&
    passwordChecks.hasSymbol;

  const normalizedUsername = username.trim().toLowerCase();
  const isUsernameTakenLocal = useMemo(() => {
    if (!normalizedUsername || mode !== 'register') return false;
    const users = getLocalUsers();
    return Boolean(users[normalizedUsername]);
  }, [normalizedUsername, mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanUser = username.trim();
    const userKey = cleanUser.toLowerCase();

    if (!cleanUser) {
      setErrorMsg('Username enter pannunga bro!');
      return;
    }

    if (cleanUser.length < 3) {
      setErrorMsg('Username minimum 3 characters irukkanum.');
      return;
    }

    setLoading(true);
    try {
      const passwordHash = await hashPassword(password);

      if (mode === 'register') {
        if (!isPasswordValid) {
          setErrorMsg(
            'Password conditions ellam pass aaganum: >6 chars, Capital, Small, Number & Symbol!'
          );
          setLoading(false);
          return;
        }

        const localUsers = getLocalUsers();
        if (localUsers[userKey]) {
          setErrorMsg(`"${cleanUser}" already register panniyachu! Vera username use pannunga.`);
          setLoading(false);
          return;
        }

        if (firestoreDb) {
          const userRef = doc(firestoreDb, 'tms_users', userKey);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            setErrorMsg(`"${cleanUser}" already register panniyachu! Vera username use pannunga.`);
            setLoading(false);
            return;
          }

          await setDoc(userRef, {
            username: cleanUser,
            usernameLower: userKey,
            passwordHash,
            hashAlgorithm: 'SHA-256',
            createdAt: new Date().toISOString(),
          });
        }

        localUsers[userKey] = {
          username: cleanUser,
          passwordHash,
          hashAlgorithm: 'SHA-256',
          createdAt: new Date().toISOString(),
        };
        localStorage.setItem('tms_registered_users_v1', JSON.stringify(localUsers));

        const sessionObj = { username: cleanUser, loggedInAt: new Date().toISOString() };
        localStorage.setItem('tms_active_user_v1', JSON.stringify(sessionObj));
        setSuccessMsg(`Account created for "${cleanUser}"! Opening TMS...`);
        setTimeout(() => onAuthSuccess(sessionObj), 500);
      } else {
        let foundUser = null;

        if (firestoreDb) {
          try {
            const snap = await getDoc(doc(firestoreDb, 'tms_users', userKey));
            if (snap.exists()) foundUser = snap.data();
          } catch {
            // Fallback to localUsers if offline
          }
        }

        if (!foundUser) {
          const localUsers = getLocalUsers();
          foundUser = localUsers[userKey] || null;
        }

        if (!foundUser) {
          setErrorMsg('Indha username register aagala! First Register tab-la account create pannunga.');
          setLoading(false);
          return;
        }

        const matchesHash =
          (foundUser.passwordHash && foundUser.passwordHash === passwordHash) ||
          (foundUser.password && foundUser.password === password);

        if (!matchesHash) {
          setErrorMsg('Wrong password bro! Thirumba check panni podunga.');
          setLoading(false);
          return;
        }

        const sessionObj = { username: foundUser.username, loggedInAt: new Date().toISOString() };
        localStorage.setItem('tms_active_user_v1', JSON.stringify(sessionObj));
        setSuccessMsg(`Welcome back, ${foundUser.username}!`);
        setTimeout(() => onAuthSuccess(sessionObj), 400);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Authentication error!');
    } finally {
      setLoading(false);
    }
  };

  const RuleItem = ({ ok, label }) => (
    <div
      className={`flex items-center gap-1.5 text-xs font-semibold transition-colors ${
        ok ? 'text-emerald-600' : 'text-slate-400'
      }`}
    >
      {ok ? (
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
      ) : (
        <XCircle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
      )}
      <span>{label}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-emerald-50/40 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden">
        <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-emerald-800 p-6 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight">OUSL SE & Finance Work OS</h1>
              <p className="text-xs text-indigo-200">
                {mode === 'register'
                  ? 'Register new account with unique username & SHA-256 security'
                  : 'Sign in to access your Task Management System'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 mt-5 bg-white/10 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                mode === 'login' ? 'bg-white text-indigo-900 shadow-sm' : 'text-indigo-100 hover:bg-white/10'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" /> Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                mode === 'register' ? 'bg-white text-indigo-900 shadow-sm' : 'text-indigo-100 hover:bg-white/10'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> Register
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Username</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter unique username"
                className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 ${
                  isUsernameTakenLocal
                    ? 'border-rose-400 focus:ring-rose-500 bg-rose-50/30'
                    : 'border-slate-200 focus:ring-indigo-500'
                }`}
              />
            </div>
            {isUsernameTakenLocal && (
              <p className="text-[11px] font-bold text-rose-600 mt-1">
                Already registered username! Vera username choose pannunga.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                Password Rules
              </p>
              <RuleItem ok={passwordChecks.aboveSix} label="Above 6 characters (minimum 7)" />
              <RuleItem ok={passwordChecks.hasUpper} label="At least 1 Capital letter (A - Z)" />
              <RuleItem ok={passwordChecks.hasLower} label="At least 1 Small letter (a - z)" />
              <RuleItem ok={passwordChecks.hasNumber} label="At least 1 Number (0 - 9)" />
              <RuleItem ok={passwordChecks.hasSymbol} label="At least 1 Symbol (@, #, $, !, _)" />
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (mode === 'register' && (!isPasswordValid || isUsernameTakenLocal))}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm shadow-md transition"
          >
            {loading ? 'Please wait...' : mode === 'register' ? 'Register Account' : 'Login Now'}
          </button>
        </form>
      </div>
    </div>
  );
}
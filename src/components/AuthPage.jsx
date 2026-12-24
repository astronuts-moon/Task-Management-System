import React, { useState, useMemo, useEffect } from 'react';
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
  KeyRound,
  Fingerprint,
  QrCode,
  ArrowLeft,
  Mail,
  Smartphone,
  RotateCcw,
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

function toBase64Url(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = '';
  for (let i = 0; i < arr.length; i += 1) {
    binary += String.fromCharCode(arr[i]);
  }
  return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(str.length / 4) * 4, '=');
  const binary = window.atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export default function AuthPage({
  onAuthSuccess,
  firestoreDb = null,
  firebaseAuth = null,
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [authStep, setAuthStep] = useState('credentials'); // 'credentials' | '2fa' | 'forgot-request' | 'forgot-verify' | 'forgot-reset'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const [pendingSession, setPendingSession] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [otpauthUrl, setOtpauthUrl] = useState('');
  const [setupLoading, setSetupLoading] = useState(false);

  // Forgot Password + OTP states
  const [otpChannel, setOtpChannel] = useState('email'); // 'email' | 'mobile'
  const [otpTarget, setOtpTarget] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpChallengeId, setOtpChallengeId] = useState('');
  const [demoOtpCode, setDemoOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const getLocalUsers = () => {
    try {
      return JSON.parse(localStorage.getItem('tms_registered_users_v1') || '{}');
    } catch {
      return {};
    }
  };

  const getPasskeyStore = () => {
    try {
      return JSON.parse(localStorage.getItem('tms_passkeys_v1') || '{}');
    } catch {
      return {};
    }
  };

  const savePasskeyRecord = (userKey, credentialId) => {
    const store = getPasskeyStore();
    store[userKey] = {
      credentialId,
      rpId: window.location.hostname,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem('tms_passkeys_v1', JSON.stringify(store));
  };

  const getAuthHeaders = async () => {
    const headers = { 'Content-Type': 'application/json' };
    const currentUser = firebaseAuth?.currentUser;
    if (currentUser && typeof currentUser.getIdToken === 'function') {
      const idToken = await currentUser.getIdToken();
      headers.Authorization = `Bearer ${idToken}`;
    }
    return headers;
  };

  const evaluatePassword = (pwd) => ({
    aboveSix: pwd.length > 6,
    hasUpper: /[A-Z]/.test(pwd),
    hasLower: /[a-z]/.test(pwd),
    hasNumber: /[0-9]/.test(pwd),
    hasSymbol: /[^A-Za-z0-9]/.test(pwd),
  });

  const passwordChecks = useMemo(() => evaluatePassword(password), [password]);
  const newPasswordChecks = useMemo(() => evaluatePassword(newPassword), [newPassword]);

  const isPasswordValid =
    passwordChecks.aboveSix &&
    passwordChecks.hasUpper &&
    passwordChecks.hasLower &&
    passwordChecks.hasNumber &&
    passwordChecks.hasSymbol;

  const isNewPasswordValid =
    newPasswordChecks.aboveSix &&
    newPasswordChecks.hasUpper &&
    newPasswordChecks.hasLower &&
    newPasswordChecks.hasNumber &&
    newPasswordChecks.hasSymbol;

  const normalizedUsername = username.trim().toLowerCase();
  const isUsernameTakenLocal = useMemo(() => {
    if (!normalizedUsername || mode !== 'register') return false;
    const users = getLocalUsers();
    return Boolean(users[normalizedUsername]);
  }, [normalizedUsername, mode]);

  const completeLogin = (sessionObj, method = '2fa') => {
    const finalSession = {
      ...sessionObj,
      authMethod: method,
      verifiedAt: new Date().toISOString(),
    };
    localStorage.setItem('tms_active_user_v1', JSON.stringify(finalSession));
    setTimeout(() => onAuthSuccess(finalSession), 350);
  };

  const resetForgotFlow = (backTo = 'credentials') => {
    setAuthStep(backTo);
    setOtpCode('');
    setOtpChallengeId('');
    setDemoOtpCode('');
    setNewPassword('');
    setConfirmNewPassword('');
    setResendCooldown(0);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanUser = username.trim();
    const userKey = cleanUser.toLowerCase();
    const cleanTarget = otpTarget.trim();

    if (!cleanUser) {
      setErrorMsg('Username enter pannunga bro!');
      return;
    }

    if (otpChannel === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanTarget)) {
        setErrorMsg('Valid email address enter pannunga.');
        return;
      }
    } else {
      const digits = cleanTarget.replace(/\D/g, '');
      if (digits.length < 9) {
        setErrorMsg('Valid mobile number enter pannunga (e.g. +94771234567).');
        return;
      }
    }

    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          username: cleanUser,
          userKey,
          channel: otpChannel,
          target: cleanTarget,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setOtpChallengeId(data.challengeId || `otp-${Date.now()}`);
        setDemoOtpCode('');
        setAuthStep('forgot-verify');
        setResendCooldown(60);
        setSuccessMsg(
          `OTP sent to your ${otpChannel === 'email' ? 'email' : 'mobile'} (${cleanTarget}).`
        );
        return;
      }

      // Fallback demo OTP when backend OTP route is not deployed yet
      const generated = String(Math.floor(100000 + Math.random() * 900000));
      const expiresAt = Date.now() + 5 * 60 * 1000;
      const challengeId = `local-${Date.now()}`;
      localStorage.setItem(
        'tms_pending_otp_v1',
        JSON.stringify({
          challengeId,
          userKey,
          channel: otpChannel,
          target: cleanTarget,
          code: generated,
          expiresAt,
        })
      );
      setOtpChallengeId(challengeId);
      setDemoOtpCode(generated);
      setAuthStep('forgot-verify');
      setResendCooldown(60);
      setSuccessMsg(
        `API route illa — test mode OTP generated (${generated}) for ${cleanTarget}.`
      );
    } catch {
      const generated = String(Math.floor(100000 + Math.random() * 900000));
      const expiresAt = Date.now() + 5 * 60 * 1000;
      const challengeId = `local-${Date.now()}`;
      localStorage.setItem(
        'tms_pending_otp_v1',
        JSON.stringify({
          challengeId,
          userKey,
          channel: otpChannel,
          target: cleanTarget,
          code: generated,
          expiresAt,
        })
      );
      setOtpChallengeId(challengeId);
      setDemoOtpCode(generated);
      setAuthStep('forgot-verify');
      setResendCooldown(60);
      setSuccessMsg(`Offline/Test OTP: ${generated}`);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanCode = otpCode.trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      setErrorMsg('6-digit OTP enter pannunga bro!');
      return;
    }

    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          challengeId: otpChallengeId,
          code: cleanCode,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.verified) {
          setAuthStep('forgot-reset');
          setSuccessMsg('OTP verified! Ippo pudhu password set pannunga.');
          return;
        }
      }

      const raw = localStorage.getItem('tms_pending_otp_v1');
      const saved = raw ? JSON.parse(raw) : null;
      if (!saved || saved.challengeId !== otpChallengeId) {
        setErrorMsg('OTP session expire aagiduchu. Thirumba Send OTP pannunga.');
        return;
      }
      if (Date.now() > saved.expiresAt) {
        setErrorMsg('OTP time mudinjiduchu (5 mins). Resend pannunga.');
        return;
      }
      if (saved.code !== cleanCode) {
        setErrorMsg('Wrong OTP! Correct 6-digit code podunga.');
        return;
      }

      setAuthStep('forgot-reset');
      setSuccessMsg('OTP verified! Ippo pudhu password set pannunga.');
    } catch (err) {
      setErrorMsg(err?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanUser = username.trim();
    const userKey = cleanUser.toLowerCase();

    if (!isNewPasswordValid) {
      setErrorMsg('New password rules ellam pass aaganum (>6 chars, A-Z, a-z, 0-9, symbol).');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('New password and Confirm password match aagala.');
      return;
    }

    setLoading(true);
    try {
      const newHash = await hashPassword(newPassword);
      const localUsers = getLocalUsers();
      const existingLocal = localUsers[userKey] || {
        username: cleanUser,
        createdAt: new Date().toISOString(),
      };

      localUsers[userKey] = {
        ...existingLocal,
        username: existingLocal.username || cleanUser,
        recoveryChannel: otpChannel,
        recoveryTarget: otpTarget.trim(),
        passwordHash: newHash,
        hashAlgorithm: 'SHA-256',
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem('tms_registered_users_v1', JSON.stringify(localUsers));

      if (firestoreDb) {
        const userRef = doc(firestoreDb, 'tms_users', userKey);
        await setDoc(
          userRef,
          {
            username: existingLocal.username || cleanUser,
            usernameLower: userKey,
            recoveryChannel: otpChannel,
            recoveryTarget: otpTarget.trim(),
            passwordHash: newHash,
            hashAlgorithm: 'SHA-256',
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      }

      localStorage.removeItem('tms_pending_otp_v1');
      setPassword(newPassword);
      setMode('login');
      resetForgotFlow('credentials');
      setSuccessMsg('Password updated! Ippo pudhu password vachu Login pannunga.');
    } catch (err) {
      setErrorMsg(err?.message || 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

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

        const sessionObj = {
          username: cleanUser,
          userKey,
          loggedInAt: new Date().toISOString(),
        };
        setPendingSession(sessionObj);
        setAuthStep('2fa');
        setSuccessMsg(`Account created for "${cleanUser}". Complete 2FA or enroll a Passkey.`);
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
          setErrorMsg('Wrong password bro! Forgot Password click panni OTP moolama reset pannunga.');
          setLoading(false);
          return;
        }

        const sessionObj = {
          username: foundUser.username,
          userKey,
          loggedInAt: new Date().toISOString(),
        };
        setPendingSession(sessionObj);
        setAuthStep('2fa');
        setSuccessMsg(`Password verified for ${foundUser.username}. Enter 6-digit 2FA or use Passkey.`);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Authentication error!');
    } finally {
      setLoading(false);
    }
  };

  const handleSetupTotp = async () => {
    setErrorMsg('');
    setSetupLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/2fa/setup', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ username: pendingSession?.username }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate 2FA QR code');
      }
      setQrDataUrl(data.qrDataUrl || '');
      setOtpauthUrl(data.otpauthUrl || '');
      setSuccessMsg('Scan the QR code in Google Authenticator / Authy, then enter the 6-digit code.');
    } catch (err) {
      setErrorMsg(err?.message || '2FA setup failed');
    } finally {
      setSetupLoading(false);
    }
  };

  const handleVerifyTotp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanCode = totpCode.trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      setErrorMsg('Valid 6-digit authenticator code podunga bro!');
      return;
    }

    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/2fa/verify', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ code: cleanCode, username: pendingSession?.username }),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        throw new Error(data.error || '2FA verification failed');
      }
      setSuccessMsg('2FA verified! Opening TMS...');
      completeLogin(pendingSession, 'totp-2fa');
    } catch (err) {
      setErrorMsg(err?.message || '2FA verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterPasskey = async () => {
    setErrorMsg('');
    if (!window.PublicKeyCredential || !navigator.credentials?.create) {
      setErrorMsg('Indha browser-la Passkey creation support illa.');
      return;
    }
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
      setErrorMsg('Passkeys require HTTPS (deploy on Vercel/Firebase Hosting to test).');
      return;
    }

    setLoading(true);
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const userIdBytes = new TextEncoder().encode(pendingSession?.userKey || 'tms-user');
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: 'TMS Vault', id: window.location.hostname },
          user: {
            id: userIdBytes,
            name: pendingSession?.username || 'user',
            displayName: pendingSession?.username || 'TMS User',
          },
          pubKeyCredParams: [
            { alg: -7, type: 'public-key' },
            { alg: -257, type: 'public-key' },
          ],
          authenticatorSelection: {
            userVerification: 'required',
            residentKey: 'preferred',
          },
          timeout: 60000,
        },
      });

      if (!credential) throw new Error('Passkey enrollment cancelled');
      savePasskeyRecord(pendingSession?.userKey || 'default', credential.id);
      setSuccessMsg('Biometric Passkey enrolled! Opening TMS...');
      completeLogin(pendingSession, 'passkey-enrolled');
    } catch (err) {
      setErrorMsg(err?.message || 'Passkey enrollment failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePasskeyUnlock = async () => {
    setErrorMsg('');
    if (!window.PublicKeyCredential || !navigator.credentials?.get) {
      setErrorMsg('Indha browser-la Passkey / Biometric support illa.');
      return;
    }
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
      setErrorMsg('Passkeys require HTTPS (deploy on Vercel/Firebase Hosting to test).');
      return;
    }

    setLoading(true);
    try {
      const userKey = pendingSession?.userKey || normalizedUsername || 'default';
      const stored = getPasskeyStore()[userKey];
      const challenge = crypto.getRandomValues(new Uint8Array(32));

      const publicKeyOptions = {
        challenge,
        rpId: window.location.hostname,
        userVerification: 'required',
        timeout: 60000,
      };

      if (stored?.credentialId) {
        publicKeyOptions.allowCredentials = [
          {
            id: fromBase64Url(stored.credentialId),
            type: 'public-key',
          },
        ];
      }

      const credential = await navigator.credentials.get({ publicKey: publicKeyOptions });
      if (!credential) throw new Error('Biometric verification cancelled');

      const sessionObj = pendingSession || {
        username: username.trim() || 'Aravinth',
        userKey,
        loggedInAt: new Date().toISOString(),
      };
      setSuccessMsg('Biometric verified! Opening TMS...');
      completeLogin(sessionObj, 'passkey-webauthn');
    } catch (err) {
      setErrorMsg(err?.message || 'Biometric unlock failed');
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

  const hasSavedPasskey = Boolean(
    getPasskeyStore()[pendingSession?.userKey || normalizedUsername]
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
                {authStep === '2fa'
                  ? 'Step 2: 2FA Authenticator & Biometric Passkey'
                  : authStep.startsWith('forgot-')
                  ? 'Password Recovery via Email / Mobile OTP'
                  : mode === 'register'
                  ? 'Register new account with unique username & SHA-256 security'
                  : 'Sign in to access your Task Management System'}
              </p>
            </div>
          </div>

          {authStep === 'credentials' && (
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
          )}
        </div>

        <div className="p-6 space-y-4">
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

          {demoOtpCode && authStep === 'forgot-verify' && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center justify-between">
              <span>Test Mode OTP:</span>
              <span className="font-mono text-sm tracking-widest">{demoOtpCode}</span>
            </div>
          )}

          {authStep === 'credentials' && (
            <form onSubmit={handleSubmit} className="space-y-4">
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
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg('');
                        setSuccessMsg('');
                        setAuthStep('forgot-request');
                      }}
                      className="text-xs font-bold text-indigo-600 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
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
                {loading ? 'Please wait...' : mode === 'register' ? 'Continue to 2FA Setup' : 'Continue to 2FA'}
              </button>

              {mode === 'login' && (
                <button
                  type="button"
                  onClick={handlePasskeyUnlock}
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl border border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-bold text-xs flex items-center justify-center gap-2 transition"
                >
                  <Fingerprint className="w-4 h-4" />
                  Sign in with Biometric Passkey
                </button>
              )}
            </form>
          )}

          {authStep === 'forgot-request' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-800">Send OTP to recover password</span>
                <button
                  type="button"
                  onClick={() => resetForgotFlow('credentials')}
                  className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOtpChannel('email')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                    otpChannel === 'email'
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-800'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  <Mail className="w-4 h-4" /> Email OTP
                </button>
                <button
                  type="button"
                  onClick={() => setOtpChannel('mobile')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                    otpChannel === 'mobile'
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-800'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  <Smartphone className="w-4 h-4" /> Mobile OTP
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Account Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter registered username"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {otpChannel === 'email' ? 'Registered Email Address' : 'Registered Mobile Number'}
                </label>
                <input
                  type={otpChannel === 'email' ? 'email' : 'tel'}
                  value={otpTarget}
                  onChange={(e) => setOtpTarget(e.target.value)}
                  placeholder={otpChannel === 'email' ? 'name@example.com' : '+94 77 123 4567'}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold text-sm shadow-md transition"
              >
                {loading ? 'Sending OTP...' : 'Send 6-Digit OTP'}
              </button>
            </form>
          )}

          {authStep === 'forgot-verify' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                <span className="truncate">
                  Sent to <strong className="text-slate-900">{otpTarget}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setAuthStep('forgot-request')}
                  className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Change
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Enter 6-Digit OTP</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full px-4 py-2.5 text-sm tracking-widest font-mono rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold text-sm shadow-md transition"
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>

              <button
                type="button"
                disabled={loading || resendCooldown > 0}
                onClick={() => handleSendOtp()}
                className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
              </button>
            </form>
          )}

          {authStep === 'forgot-reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                <span>
                  Resetting for <strong className="text-slate-900">{username.trim()}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => resetForgotFlow('credentials')}
                  className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Cancel
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new strong password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Confirm New Password</label>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <RuleItem ok={newPasswordChecks.aboveSix} label="Above 6 characters (minimum 7)" />
                <RuleItem ok={newPasswordChecks.hasUpper} label="At least 1 Capital letter (A - Z)" />
                <RuleItem ok={newPasswordChecks.hasLower} label="At least 1 Small letter (a - z)" />
                <RuleItem ok={newPasswordChecks.hasNumber} label="At least 1 Number (0 - 9)" />
                <RuleItem ok={newPasswordChecks.hasSymbol} label="At least 1 Symbol (@, #, $, !, _)" />
              </div>

              <button
                type="submit"
                disabled={loading || !isNewPasswordValid || newPassword !== confirmNewPassword}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-sm shadow-md transition"
              >
                {loading ? 'Updating Password...' : 'Save New Password'}
              </button>
            </form>
          )}

          {authStep === '2fa' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                <span>
                  Account: <strong className="text-slate-900">{pendingSession?.username}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthStep('credentials');
                    setTotpCode('');
                    setErrorMsg('');
                  }}
                  className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
              </div>

              <form onSubmit={handleVerifyTotp} className="space-y-3">
                <label className="block text-xs font-bold text-slate-700">
                  6-Digit Authenticator Code (TOTP)
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full pl-10 pr-4 py-2.5 text-sm tracking-widest font-mono rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold text-sm shadow-md transition"
                >
                  {loading ? 'Verifying...' : 'Verify 2FA Code'}
                </button>
              </form>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSetupTotp}
                  disabled={setupLoading}
                  className="py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <QrCode className="w-4 h-4 text-indigo-600" />
                  {setupLoading ? 'Generating...' : 'Setup QR / Secret'}
                </button>

                <button
                  type="button"
                  onClick={hasSavedPasskey ? handlePasskeyUnlock : handleRegisterPasskey}
                  disabled={loading}
                  className="py-2.5 px-3 rounded-xl border border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <Fingerprint className="w-4 h-4" />
                  {hasSavedPasskey ? 'Unlock Passkey' : 'Enroll Passkey'}
                </button>
              </div>

              {qrDataUrl && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                  <img
                    src={qrDataUrl}
                    alt="Authenticator QR Code"
                    className="w-36 h-36 mx-auto rounded-xl bg-white p-2 border border-slate-200"
                  />
                  {otpauthUrl && (
                    <p className="text-[10px] font-mono text-slate-500 break-all">{otpauthUrl}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

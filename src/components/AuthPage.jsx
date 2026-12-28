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
  const [mode, setMode] = useState('login');
  const [authStep, setAuthStep] = useState('credentials');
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

  const [otpEmail, setOtpEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpChallengeId, setOtpChallengeId] = useState('');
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
    const cleanEmail = otpEmail.trim().toLowerCase();

    if (!cleanUser) {
      setErrorMsg('Username enter pannunga bro!');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Valid email address enter pannunga.');
      return;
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
          channel: 'email',
          email: cleanEmail,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.challengeId) {
        setErrorMsg(
          data.error ||
            'Email OTP anuppa mudiyala. Vercel API (/api/auth/send-otp) matrum RESEND_API_KEY check pannunga.'
        );
        return;
      }

      setOtpChallengeId(data.challengeId);
      setAuthStep('forgot-verify');
      setResendCooldown(60);
      setSuccessMsg(`OTP unga email-ku (${cleanEmail}) anuppiyachu! Inbox / Spam check pannunga.`);
    } catch (err) {
      setErrorMsg(err?.message || 'OTP server-ai reach panna mudiyala. Vercel deployment check pannunga.');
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

    if (!otpChallengeId) {
      setErrorMsg('OTP session illa. Thirumba Send OTP pannunga.');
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

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.verified) {
        setErrorMsg(data.error || 'Wrong or expired OTP code.');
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
        recoveryChannel: 'email',
        recoveryEmail: otpEmail.trim().toLowerCase(),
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
            recoveryChannel: 'email',
            recoveryEmail: otpEmail.trim().toLowerCase(),
            passwordHash: newHash,
            hashAlgorithm: 'SHA-256',
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      }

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
          setErrorMsg('Wrong password bro! Forgot Password click panni Email OTP moolama reset pannunga.');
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
        ok ? 'text-[#176b51]' : 'text-[#8a86a4]'
      }`}
    >
      {ok ? (
        <CheckCircle2 className="w-3.5 h-3.5 text-[#2bb686] shrink-0" />
      ) : (
        <XCircle className="w-3.5 h-3.5 text-[#d5d0ea] shrink-0" />
      )}
      <span>{label}</span>
    </div>
  );

  const hasSavedPasskey = Boolean(
    getPasskeyStore()[pendingSession?.userKey || normalizedUsername]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f4f1ff] via-[#eef4ff] to-[#f2fbf7] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white/95 rounded-[28px] shadow-[0_24px_60px_-22px_rgba(99,91,255,0.28)] border border-[#e7e2f8] overflow-hidden">
        <div className="bg-gradient-to-r from-[#6c5ce7] via-[#7f74f2] to-[#56b5a4] p-6 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight">OUSL SE & Finance Work OS</h1>
              <p className="text-xs text-white/90">
                {authStep === '2fa'
                  ? 'Step 2: 2FA Authenticator & Biometric Passkey'
                  : authStep.startsWith('forgot-')
                  ? 'Password Recovery via Email OTP'
                  : mode === 'register'
                  ? 'Register new account with unique username & SHA-256 security'
                  : 'Sign in to access your Task Management System'}
              </p>
            </div>
          </div>

          {authStep === 'credentials' && (
            <div className="grid grid-cols-2 gap-1.5 mt-5 bg-white/20 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  mode === 'login' ? 'bg-white text-[#4f40c7] shadow-sm' : 'text-white/90 hover:bg-white/10'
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
                className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  mode === 'register' ? 'bg-white text-[#4f40c7] shadow-sm' : 'text-white/90 hover:bg-white/10'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" /> Register
              </button>
            </div>
          )}
        </div>

        <div className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-[#fff0f3] border border-[#ffc9d4] text-[#9e2a45] text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#e04868]" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-2xl bg-[#ebfaf4] border border-[#bcead7] text-[#176b51] text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#2bb686]" />
              <span>{successMsg}</span>
            </div>
          )}

          {authStep === 'credentials' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#2b2742] mb-1.5">Username</label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8a86a4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter unique username"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-2xl border focus:outline-none focus:ring-2 ${
                      isUsernameTakenLocal
                        ? 'border-[#e04868] focus:ring-[#e04868] bg-[#fff5f7]'
                        : 'border-[#e4e0f4] bg-[#faf9fe] focus:ring-[#6c5ce7]'
                    }`}
                  />
                </div>
                {isUsernameTakenLocal && (
                  <p className="text-[11px] font-bold text-[#c43452] mt-1">
                    Already registered username! Vera username choose pannunga.
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-[#2b2742]">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg('');
                        setSuccessMsg('');
                        setAuthStep('forgot-request');
                      }}
                      className="text-xs font-bold text-[#635bff] hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8a86a4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-2xl border border-[#e4e0f4] bg-[#faf9fe] focus:outline-none focus:ring-2 focus:ring-[#6c5ce7]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a86a4] hover:text-[#2b2742]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div className="p-3.5 rounded-2xl bg-[#f7f5fd] border border-[#e7e2f8] space-y-1.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6f6b8a] mb-1">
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
                className="w-full py-3 rounded-2xl bg-[#635bff] hover:bg-[#5249f0] disabled:bg-[#d8d4ea] disabled:cursor-not-allowed text-white font-bold text-sm shadow-[0_10px_22px_-10px_rgba(99,91,255,0.65)] transition"
              >
                {loading ? 'Please wait...' : mode === 'register' ? 'Continue to 2FA Setup' : 'Continue to 2FA'}
              </button>

              {mode === 'login' && (
                <button
                  type="button"
                  onClick={handlePasskeyUnlock}
                  disabled={loading}
                  className="w-full py-2.5 rounded-2xl border border-[#72cbb0] bg-[#f2fbf7] text-[#176b51] hover:bg-[#e3f7ee] font-bold text-xs flex items-center justify-center gap-2 transition"
                >
                  <Fingerprint className="w-4 h-4" />
                  Sign in with Biometric Passkey
                </button>
              )}
            </form>
          )}

          {authStep === 'forgot-request' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#4c4866] bg-[#f7f5fd] px-3 py-2 rounded-2xl border border-[#e7e2f8]">
                <span className="font-bold text-[#1e1b33] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#635bff]" /> Email OTP Recovery
                </span>
                <button
                  type="button"
                  onClick={() => resetForgotFlow('credentials')}
                  className="inline-flex items-center gap-1 font-bold text-[#635bff] hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2b2742] mb-1.5">Account Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter registered username"
                  className="w-full px-3.5 py-2.5 text-sm rounded-2xl border border-[#e4e0f4] bg-[#faf9fe] focus:outline-none focus:ring-2 focus:ring-[#635bff]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2b2742] mb-1.5">Registered Email Address</label>
                <input
                  type="email"
                  value={otpEmail}
                  onChange={(e) => setOtpEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-2xl border border-[#e4e0f4] bg-[#faf9fe] focus:outline-none focus:ring-2 focus:ring-[#635bff]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-2xl bg-[#635bff] hover:bg-[#5249f0] disabled:bg-[#d8d4ea] text-white font-bold text-sm shadow-md transition"
              >
                {loading ? 'Sending Email OTP...' : 'Send 6-Digit Email OTP'}
              </button>
            </form>
          )}

          {authStep === 'forgot-verify' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#4c4866] bg-[#f7f5fd] px-3 py-2 rounded-2xl border border-[#e7e2f8]">
                <span className="truncate">
                  OTP sent to <strong className="text-[#1e1b33]">{otpEmail}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setAuthStep('forgot-request')}
                  className="inline-flex items-center gap-1 font-bold text-[#635bff] hover:underline shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Change
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2b2742] mb-1.5">Enter 6-Digit Email OTP</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full px-4 py-2.5 text-sm tracking-widest font-mono rounded-2xl border border-[#e4e0f4] bg-[#faf9fe] focus:outline-none focus:ring-2 focus:ring-[#635bff]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-2xl bg-[#635bff] hover:bg-[#5249f0] disabled:bg-[#d8d4ea] text-white font-bold text-sm shadow-md transition"
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>

              <button
                type="button"
                disabled={loading || resendCooldown > 0}
                onClick={() => handleSendOtp()}
                className="w-full py-2.5 rounded-2xl border border-[#e4e0f4] hover:bg-[#f7f5fd] disabled:opacity-50 text-[#4c4866] font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend Email OTP'}
              </button>
            </form>
          )}

          {authStep === 'forgot-reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#4c4866] bg-[#f7f5fd] px-3 py-2 rounded-2xl border border-[#e7e2f8]">
                <span>
                  Resetting for <strong className="text-[#1e1b33]">{username.trim()}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => resetForgotFlow('credentials')}
                  className="inline-flex items-center gap-1 font-bold text-[#635bff] hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Cancel
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2b2742] mb-1.5">New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8a86a4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new strong password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-2xl border border-[#e4e0f4] bg-[#faf9fe] focus:outline-none focus:ring-2 focus:ring-[#635bff]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a86a4] hover:text-[#2b2742]"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2b2742] mb-1.5">Confirm New Password</label>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 text-sm rounded-2xl border border-[#e4e0f4] bg-[#faf9fe] focus:outline-none focus:ring-2 focus:ring-[#635bff]"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-[#f7f5fd] border border-[#e7e2f8] space-y-1.5">
                <RuleItem ok={newPasswordChecks.aboveSix} label="Above 6 characters (minimum 7)" />
                <RuleItem ok={newPasswordChecks.hasUpper} label="At least 1 Capital letter (A - Z)" />
                <RuleItem ok={newPasswordChecks.hasLower} label="At least 1 Small letter (a - z)" />
                <RuleItem ok={newPasswordChecks.hasNumber} label="At least 1 Number (0 - 9)" />
                <RuleItem ok={newPasswordChecks.hasSymbol} label="At least 1 Symbol (@, #, $, !, _)" />
              </div>

              <button
                type="submit"
                disabled={loading || !isNewPasswordValid || newPassword !== confirmNewPassword}
                className="w-full py-3 rounded-2xl bg-[#2bb686] hover:bg-[#239c72] disabled:bg-[#d8d4ea] text-white font-bold text-sm shadow-md transition"
              >
                {loading ? 'Updating Password...' : 'Save New Password'}
              </button>
            </form>
          )}

          {authStep === '2fa' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#4c4866] bg-[#f7f5fd] px-3 py-2 rounded-2xl border border-[#e7e2f8]">
                <span>
                  Account: <strong className="text-[#1e1b33]">{pendingSession?.username}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthStep('credentials');
                    setTotpCode('');
                    setErrorMsg('');
                  }}
                  className="inline-flex items-center gap-1 font-bold text-[#635bff] hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
              </div>

              <form onSubmit={handleVerifyTotp} className="space-y-3">
                <label className="block text-xs font-bold text-[#2b2742]">
                  6-Digit Authenticator Code (TOTP)
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#8a86a4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full pl-10 pr-4 py-2.5 text-sm tracking-widest font-mono rounded-2xl border border-[#e4e0f4] bg-[#faf9fe] focus:outline-none focus:ring-2 focus:ring-[#635bff]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-2xl bg-[#635bff] hover:bg-[#5249f0] disabled:bg-[#d8d4ea] text-white font-bold text-sm shadow-md transition"
                >
                  {loading ? 'Verifying...' : 'Verify 2FA Code'}
                </button>
              </form>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSetupTotp}
                  disabled={setupLoading}
                  className="py-2.5 px-3 rounded-2xl border border-[#e4e0f4] hover:bg-[#f7f5fd] text-[#4c4866] font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <QrCode className="w-4 h-4 text-[#635bff]" />
                  {setupLoading ? 'Generating...' : 'Setup QR / Secret'}
                </button>

                <button
                  type="button"
                  onClick={hasSavedPasskey ? handlePasskeyUnlock : handleRegisterPasskey}
                  disabled={loading}
                  className="py-2.5 px-3 rounded-2xl border border-[#72cbb0] bg-[#f2fbf7] text-[#176b51] hover:bg-[#e3f7ee] font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <Fingerprint className="w-4 h-4" />
                  {hasSavedPasskey ? 'Unlock Passkey' : 'Enroll Passkey'}
                </button>
              </div>

              {qrDataUrl && (
                <div className="p-3.5 rounded-2xl bg-[#f7f5fd] border border-[#e7e2f8] text-center space-y-2">
                  <img
                    src={qrDataUrl}
                    alt="Authenticator QR Code"
                    className="w-36 h-36 mx-auto rounded-xl bg-white p-2 border border-[#e7e2f8]"
                  />
                  {otpauthUrl && (
                    <p className="text-[10px] font-mono text-[#6f6b8a] break-all">{otpauthUrl}</p>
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

import { useEffect, useRef, useState, useCallback } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, setDoc, onSnapshot, getDoc } from 'firebase/firestore';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyBjzw6hS7n1TzER6wFinC8m80K6kOQLNHo",
  authDomain: "task-management-system-dd988.firebaseapp.com",
  projectId: "task-management-system-dd988",
  storageBucket: "task-management-system-dd988.firebasestorage.app",
  messagingSenderId: "594761872296",
  appId: "1:594761872296:web:4ae7ca83662a3891daa39d",
  measurementId: "G-KJFK6N37ZW"
};

const DEFAULT_RTDB_BASE_URL =
  "https://task-management-system-dd988-default-rtdb.firebaseio.com";

export function useCloudSync({
  rtdbBaseUrl,
  isParentView,
  subjects,
  setSubjects,
  itStudents,
  setItStudents,
  itTasks,
  setItTasks,
  itComplaints,
  setItComplaints,
  workTasks,
  setWorkTasks,
  dailyHabits,
  setDailyHabits,
  weeklyTodo,
  setWeeklyTodo,
  everydayHabits,
  setEverydayHabits,
  monthlyTasks,
  setMonthlyTasks,
  quarterlyTasks,
  setQuarterlyTasks,
  semiAnnualTasks,
  setSemiAnnualTasks,
  annuallyTasks,
  setAnnuallyTasks,
  pushSubscriptions,
  setPushSubscriptions,
  setPushStatus,
  astroSyncData,
  setAstroSyncData,
  aiProvider,
  setAiProvider,
  aiApiKey,
  setAiApiKey,
  showToast,
}) {
  const dbRef = useRef(null);
  const authRef = useRef(null);
  const isRemoteUpdateRef = useRef(false);
  const hasPulledCloudRef = useRef(false);
  const pushTimerRef = useRef(null);

  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState('offline');
  const [lastSyncedAt, setLastSyncedAt] = useState('');
  const [syncErrorMsg, setSyncErrorMsg] = useState('');

  const [syncRoomId, setSyncRoomId] = useState(() => {
    try {
      return localStorage.getItem('ousl_fin_sync_room') || 'ousl-finance-personal-os';
    } catch {
      return 'ousl-finance-personal-os';
    }
  });

  const [savedFirebaseConfig, setSavedFirebaseConfig] = useState(() => {
    try {
      const raw = localStorage.getItem('ousl_fin_fb_config');
      return raw ? JSON.parse(raw) : DEFAULT_FIREBASE_CONFIG;
    } catch {
      return DEFAULT_FIREBASE_CONFIG;
    }
  });

  const [roomInputText, setRoomInputText] = useState(syncRoomId);
  const [configInputText, setConfigInputText] = useState(() => {
    try {
      return localStorage.getItem('ousl_fin_fb_config') || JSON.stringify(DEFAULT_FIREBASE_CONFIG);
    } catch {
      return JSON.stringify(DEFAULT_FIREBASE_CONFIG);
    }
  });

  const activeUidRef = useRef(null);
  activeUidRef.current = currentUser?.uid || null;

  const syncRoomIdRef = useRef(syncRoomId);
  syncRoomIdRef.current = syncRoomId;

  const rtdbBaseUrlRef = useRef(rtdbBaseUrl);
  rtdbBaseUrlRef.current = rtdbBaseUrl;

  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const getUserDocRef = useCallback((dbInstance, uid) => {
    if (!dbInstance || !uid) return null;
    return doc(dbInstance, 'users', uid, 'task_os', 'main');
  }, []);

  const latestStateRef = useRef({});
  latestStateRef.current = {
    subjects,
    itStudents,
    itTasks,
    itComplaints,
    workTasks,
    dailyHabits,
    weeklyTodo,
    everydayHabits,
    monthlyTasks,
    quarterlyTasks,
    semiAnnualTasks,
    annuallyTasks,
    pushSubscriptions,
    astroSyncData,
    aiProvider,
    aiApiKey,
  };

  const mirrorStateToRtdb = useCallback(async (snapState) => {
    const base = (rtdbBaseUrlRef.current || DEFAULT_RTDB_BASE_URL).trim();
    if (!base || base.includes('YOUR-PROJECT-ID')) return;
    const cleanBase = base.replace(/\/+$/, '');
    const roomId = (syncRoomIdRef.current || 'ousl-finance-personal-os').trim();
    const roomUrl = `${cleanBase}/tms_rooms/${encodeURIComponent(roomId)}/state.json`;

    await fetch(roomUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        updatedAt: new Date().toISOString(),
        subjects: snapState.subjects || [],
        itStudents: snapState.itStudents || [],
        itTasks: snapState.itTasks || [],
        itComplaints: snapState.itComplaints || [],
        workTasks: snapState.workTasks || [],
        dailyHabits: snapState.dailyHabits || [],
        weeklyTodo: snapState.weeklyTodo || {},
        everydayHabits: snapState.everydayHabits || [],
        monthlyTasks: snapState.monthlyTasks || [],
        quarterlyTasks: snapState.quarterlyTasks || [],
        semiAnnualTasks: snapState.semiAnnualTasks || [],
        annuallyTasks: snapState.annuallyTasks || [],
        astroSyncData: snapState.astroSyncData ?? null,
        astrologyData: snapState.astroSyncData ?? null,
      }),
    });
  }, []);

  const applyCloudPayload = useCallback(
    (data) => {
      if (!data || typeof data !== 'object') return;
      isRemoteUpdateRef.current = true;
      hasPulledCloudRef.current = true;

      if (Array.isArray(data.subjects)) setSubjects(data.subjects);
      if (Array.isArray(data.itStudents)) setItStudents(data.itStudents);
      if (Array.isArray(data.itTasks)) setItTasks(data.itTasks);
      if (Array.isArray(data.itComplaints)) setItComplaints(data.itComplaints);
      if (Array.isArray(data.workTasks)) setWorkTasks(data.workTasks);
      if (Array.isArray(data.dailyHabits)) setDailyHabits(data.dailyHabits);
      if (data.weeklyTodo && typeof data.weeklyTodo === 'object') setWeeklyTodo(data.weeklyTodo);
      if (Array.isArray(data.everydayHabits)) setEverydayHabits(data.everydayHabits);
      if (Array.isArray(data.monthlyTasks)) setMonthlyTasks(data.monthlyTasks);
      if (Array.isArray(data.quarterlyTasks)) setQuarterlyTasks(data.quarterlyTasks);
      if (Array.isArray(data.semiAnnualTasks)) setSemiAnnualTasks(data.semiAnnualTasks);
      if (Array.isArray(data.annuallyTasks)) setAnnuallyTasks(data.annuallyTasks);
      if (Array.isArray(data.pushSubscriptions)) {
        setPushSubscriptions(data.pushSubscriptions);
        if (data.pushSubscriptions.length > 0 && typeof setPushStatus === 'function') {
          setPushStatus('subscribed');
        }
      }
      if (data.astrologyData) setAstroSyncData(data.astrologyData);
      else if (data.astroSyncData) setAstroSyncData(data.astroSyncData);
      if (data.aiConfig && typeof data.aiConfig === 'object') {
        if (data.aiConfig.provider) setAiProvider(data.aiConfig.provider);
        if (data.aiConfig.apiKey) setAiApiKey(data.aiConfig.apiKey);
      }

      setSyncStatus('synced');
      setSyncErrorMsg('');
      setLastSyncedAt(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );

      setTimeout(() => {
        isRemoteUpdateRef.current = false;
      }, 300);
    },
    [
      setSubjects,
      setItStudents,
      setItTasks,
      setItComplaints,
      setWorkTasks,
      setDailyHabits,
      setWeeklyTodo,
      setEverydayHabits,
      setMonthlyTasks,
      setQuarterlyTasks,
      setSemiAnnualTasks,
      setAnnuallyTasks,
      setPushSubscriptions,
      setPushStatus,
      setAstroSyncData,
      setAiProvider,
      setAiApiKey,
    ]
  );

  const pushLocalStateToFirestore = useCallback(
    async (dbInstance = dbRef.current, uid = activeUidRef.current, silent = true) => {
      if (!dbInstance || !uid) return;
      const snapState = latestStateRef.current;
      if (!silent) setSyncStatus('syncing');
      try {
        const docRef = getUserDocRef(dbInstance, uid);
        await setDoc(
          docRef,
          {
            updatedAt: new Date().toISOString(),
            subjects: snapState.subjects,
            itStudents: snapState.itStudents,
            itTasks: snapState.itTasks,
            itComplaints: snapState.itComplaints,
            workTasks: snapState.workTasks,
            dailyHabits: snapState.dailyHabits,
            weeklyTodo: snapState.weeklyTodo,
            everydayHabits: snapState.everydayHabits,
            monthlyTasks: snapState.monthlyTasks,
            quarterlyTasks: snapState.quarterlyTasks,
            semiAnnualTasks: snapState.semiAnnualTasks,
            annuallyTasks: snapState.annuallyTasks,
            pushSubscriptions: snapState.pushSubscriptions,
            astrologyData: snapState.astroSyncData,
            aiConfig: { provider: snapState.aiProvider, apiKey: snapState.aiApiKey },
          },
          { merge: true }
        );

        mirrorStateToRtdb(snapState).catch(() => {});

        setSyncStatus('synced');
        setSyncErrorMsg('');
        setLastSyncedAt(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        );
        if (!silent && typeof showToastRef.current === 'function') {
          showToastRef.current('Pushed local data to Cloud!');
        }
      } catch (err) {
        setSyncStatus('error');
        setSyncErrorMsg(err?.message || 'Failed to write to Firestore');
        if (!silent && typeof showToastRef.current === 'function') {
          showToastRef.current('Cloud push error: ' + (err?.message || 'Check rules'));
        }
      }
    },
    [getUserDocRef, mirrorStateToRtdb]
  );

  const handleGoogleSignIn = useCallback(async () => {
    setSyncErrorMsg('');
    try {
      let authInstance = authRef.current;
      if (!authInstance && savedFirebaseConfig) {
        const appName = `task-os-${savedFirebaseConfig.projectId || 'default'}`;
        const existing = getApps().find((a) => a.name === appName);
        const fbApp = existing ? getApp(appName) : initializeApp(savedFirebaseConfig, appName);
        authInstance = getAuth(fbApp);
        dbRef.current = getFirestore(fbApp);
        authRef.current = authInstance;
      }
      if (!authInstance) throw new Error('Firebase Auth not initialized');
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(authInstance, provider);
      if (typeof showToastRef.current === 'function') {
        showToastRef.current(`Signed in as ${result.user?.displayName || result.user?.email || 'Google User'}`);
      }
    } catch (err) {
      const msg = err?.message || 'Google sign-in failed';
      setSyncErrorMsg(msg);
      if (typeof showToastRef.current === 'function') {
        showToastRef.current('Sign-in error: ' + msg);
      }
    }
  }, [savedFirebaseConfig]);

  const handleGoogleSignOut = useCallback(async () => {
    try {
      if (authRef.current) {
        await signOut(authRef.current);
      }
      hasPulledCloudRef.current = false;
      setSyncStatus('offline');
      if (typeof showToastRef.current === 'function') {
        showToastRef.current('Signed out from Google');
      }
    } catch (err) {
      setSyncErrorMsg(err?.message || 'Sign-out failed');
    }
  }, []);

  const handleSaveCloudConfig = (e) => {
    e.preventDefault();
    setSyncErrorMsg('');
    const cleanedRoom = roomInputText.trim() || 'ousl-finance-personal-os';
    try {
      const raw = configInputText.trim();
      const jsonNormalized = raw
        .replace(/const\s+\w+\s*=\s*/g, '')
        .replace(/;+\s*$/g, '')
        .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
        .replace(/'/g, '"');
      const parsed = JSON.parse(jsonNormalized);
      if (!parsed.apiKey || !parsed.projectId) {
        throw new Error('Config must include at least apiKey and projectId.');
      }
      localStorage.setItem('ousl_fin_fb_config', JSON.stringify(parsed));
      localStorage.setItem('ousl_fin_sync_room', cleanedRoom);
      hasPulledCloudRef.current = false;
      setSyncRoomId(cleanedRoom);
      setSavedFirebaseConfig(parsed);
      setSyncModalOpen(false);
      if (typeof showToastRef.current === 'function') {
        showToastRef.current('Connected to Firebase Cloud Sync!');
      }
    } catch (err) {
      setSyncErrorMsg(`Could not parse Firebase config: ${err.message}`);
    }
  };

  const handleForcePullFromCloud = async () => {
    if (!dbRef.current || !activeUidRef.current) return;
    setSyncStatus('syncing');
    try {
      const docRef = getUserDocRef(dbRef.current, activeUidRef.current);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        applyCloudPayload(data);
        mirrorStateToRtdb(data).catch(() => {});
        if (typeof showToastRef.current === 'function') {
          showToastRef.current('Pulled latest tasks from Cloud!');
        }
      } else {
        hasPulledCloudRef.current = true;
        setSyncStatus('synced');
        if (typeof showToastRef.current === 'function') {
          showToastRef.current('No cloud document found yet for this account.');
        }
      }
    } catch (err) {
      setSyncStatus('error');
      setSyncErrorMsg(err?.message || 'Pull failed');
    }
  };

  useEffect(() => {
    const base = (rtdbBaseUrl || DEFAULT_RTDB_BASE_URL).trim();
    if (!base || base.includes('YOUR-PROJECT-ID')) return;
    const studentsUrl = `${base.replace(/\/+$/, '')}/it_students_public.json`;

    if (isParentView) {
      const fetchParentStudents = async () => {
        try {
          const res = await fetch(studentsUrl);
          if (!res.ok) return;
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setItStudents(data);
          }
        } catch (err) {
          console.error('Parent student fetch error:', err);
        }
      };
      fetchParentStudents();
      const poll = setInterval(fetchParentStudents, 10000);
      return () => clearInterval(poll);
    }

    fetch(studentsUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itStudents),
    }).catch(() => {});
  }, [itStudents, isParentView, rtdbBaseUrl, setItStudents]);

  useEffect(() => {
    if (!savedFirebaseConfig) {
      setAuthLoading(false);
      setSyncStatus('offline');
      return;
    }

    let unsubscribeAuth = () => {};
    try {
      const appName = `task-os-${savedFirebaseConfig.projectId || 'default'}`;
      const existing = getApps().find((a) => a.name === appName);
      const fbApp = existing ? getApp(appName) : initializeApp(savedFirebaseConfig, appName);
      const auth = getAuth(fbApp);
      const db = getFirestore(fbApp);
      authRef.current = auth;
      dbRef.current = db;

      unsubscribeAuth = onAuthStateChanged(auth, (user) => {
        setCurrentUser(user || null);
        setAuthLoading(false);
        if (!user) {
          hasPulledCloudRef.current = false;
          setSyncStatus('offline');
        }
      });
    } catch (err) {
      setAuthLoading(false);
      setSyncStatus('error');
      setSyncErrorMsg(err?.message || 'Firebase initialization failed.');
    }

    return () => {
      if (typeof unsubscribeAuth === 'function') unsubscribeAuth();
    };
  }, [savedFirebaseConfig]);

  useEffect(() => {
    const uid = currentUser?.uid;
    if (!dbRef.current || !uid) return;

    let unsubscribeSnap = () => {};
    let cancelled = false;

    const startListener = async () => {
      setSyncStatus('connecting');
      setSyncErrorMsg('');
      hasPulledCloudRef.current = false;

      const userDocRef = getUserDocRef(dbRef.current, uid);

      try {
        const existingSnap = await getDoc(userDocRef);
        if (cancelled) return;

        if (!existingSnap.exists() && syncRoomId) {
          const legacySnap = await getDoc(doc(dbRef.current, 'task_os_rooms', syncRoomId));
          if (cancelled) return;
          if (legacySnap.exists()) {
            await setDoc(userDocRef, {
              ...legacySnap.data(),
              migratedFromRoom: syncRoomId,
              updatedAt: new Date().toISOString(),
            });
          }
        }
      } catch {
        // Ignore legacy migration read errors; live listener below handles user doc
      }

      if (cancelled) return;

      unsubscribeSnap = onSnapshot(
        userDocRef,
        (snap) => {
          if (snap.metadata?.hasPendingWrites) return;
          if (snap.exists()) {
            const data = snap.data();
            applyCloudPayload(data);
            mirrorStateToRtdb(data).catch(() => {});
          } else {
            hasPulledCloudRef.current = true;
            setSyncStatus('synced');
            setLastSyncedAt(
              new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
            );
            pushLocalStateToFirestore(dbRef.current, uid, true);
          }
        },
        (err) => {
          setSyncStatus('error');
          setSyncErrorMsg(err?.message || 'Firestore listener error. Check Firestore rules.');
        }
      );
    };

    startListener();

    return () => {
      cancelled = true;
      if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
      if (typeof unsubscribeSnap === 'function') unsubscribeSnap();
    };
  }, [currentUser?.uid, syncRoomId, getUserDocRef, applyCloudPayload, pushLocalStateToFirestore, mirrorStateToRtdb]);

  useEffect(() => {
    const uid = currentUser?.uid;
    const onVisible = () => {
      if (document.visibilityState === 'visible' && dbRef.current && uid) {
        getDoc(getUserDocRef(dbRef.current, uid))
          .then((snap) => {
            if (snap.exists() && !snap.metadata?.hasPendingWrites) {
              applyCloudPayload(snap.data());
            }
          })
          .catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [currentUser?.uid, getUserDocRef, applyCloudPayload]);

  useEffect(() => {
    const uid = currentUser?.uid;
    if (
      !dbRef.current ||
      !uid ||
      !savedFirebaseConfig ||
      !hasPulledCloudRef.current ||
      isRemoteUpdateRef.current
    ) {
      return;
    }
    if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
    pushTimerRef.current = setTimeout(() => {
      pushLocalStateToFirestore(dbRef.current, uid, true);
    }, 400);
    return () => {
      if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
    };
  }, [
    subjects,
    itStudents,
    itTasks,
    itComplaints,
    workTasks,
    dailyHabits,
    weeklyTodo,
    everydayHabits,
    monthlyTasks,
    quarterlyTasks,
    semiAnnualTasks,
    annuallyTasks,
    pushSubscriptions,
    astroSyncData,
    aiProvider,
    aiApiKey,
    savedFirebaseConfig,
    currentUser?.uid,
    pushLocalStateToFirestore,
  ]);

  return {
    dbRef,
    currentUser,
    authLoading,
    handleGoogleSignIn,
    handleGoogleSignOut,
    syncModalOpen,
    setSyncModalOpen,
    syncStatus,
    lastSyncedAt,
    syncErrorMsg,
    syncRoomId,
    roomInputText,
    setRoomInputText,
    configInputText,
    setConfigInputText,
    handleSaveCloudConfig,
    handleForcePullFromCloud,
    pushLocalStateToFirestore,
  };
}

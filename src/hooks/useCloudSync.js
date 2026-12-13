import { useEffect, useRef, useState } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, setDoc, onSnapshot, getDoc } from 'firebase/firestore';

const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyBjzw6hS7n1TzER6wFinC8m80K6kOQLNHo",
  authDomain: "task-management-system-dd988.firebaseapp.com",
  projectId: "task-management-system-dd988",
  storageBucket: "task-management-system-dd988.firebasestorage.app",
  messagingSenderId: "594761872296",
  appId: "1:594761872296:web:4ae7ca83662a3891daa39d",
  measurementId: "G-KJFK6N37ZW"
};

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
  const isRemoteUpdateRef = useRef(false);
  const hasPulledCloudRef = useRef(false);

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

  const applyCloudPayload = (data) => {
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
    if (data.aiConfig && typeof data.aiConfig === 'object') {
      if (data.aiConfig.provider) setAiProvider(data.aiConfig.provider);
      if (data.aiConfig.apiKey) setAiApiKey(data.aiConfig.apiKey);
    }

    setSyncStatus('synced');
    setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setTimeout(() => {
      isRemoteUpdateRef.current = false;
    }, 1200);
  };

  const pushLocalStateToFirestore = async (dbInstance = dbRef.current, room = syncRoomId, silent = true) => {
    if (!dbInstance || !room) return;
    try {
      setSyncStatus('syncing');
      const docRef = doc(dbInstance, 'task_os_rooms', room);
      await setDoc(
        docRef,
        {
          updatedAt: new Date().toISOString(),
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
          astrologyData: astroSyncData,
          aiConfig: { provider: aiProvider, apiKey: aiApiKey },
        },
        { merge: true }
      );
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      if (!silent) showToast('Pushed local data to Cloud!');
    } catch (err) {
      setSyncStatus('error');
      setSyncErrorMsg(err?.message || 'Failed to write to Firestore');
    }
  };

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
      setSyncRoomId(cleanedRoom);
      setSavedFirebaseConfig(parsed);
      setSyncModalOpen(false);
      showToast('Connected to Firebase Cloud Sync!');
    } catch (err) {
      setSyncErrorMsg(`Could not parse Firebase config: ${err.message}`);
    }
  };

  const handleForcePullFromCloud = async () => {
    if (!dbRef.current || !syncRoomId) return;
    try {
      setSyncStatus('syncing');
      const docRef = doc(dbRef.current, 'task_os_rooms', syncRoomId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        applyCloudPayload(snap.data());
        showToast('Pulled latest tasks from Cloud!');
      } else {
        setSyncStatus('synced');
        showToast('No cloud document found yet for this Room ID.');
      }
    } catch (err) {
      setSyncStatus('error');
      setSyncErrorMsg(err?.message || 'Pull failed');
    }
  };

  // Realtime DB sync for parent view & auto-push from admin
  useEffect(() => {
    if (!rtdbBaseUrl || rtdbBaseUrl.includes("YOUR-PROJECT-ID")) return;
    const studentsUrl = `${rtdbBaseUrl}/it_students_public.json`;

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
          console.error("Parent student fetch error:", err);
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
  }, [itStudents, isParentView, rtdbBaseUrl]);

  // Firestore real-time snapshot listener
  useEffect(() => {
    if (!savedFirebaseConfig || !syncRoomId) {
      setSyncStatus('offline');
      return;
    }

    let unsubscribe = () => {};
    try {
      setSyncStatus('connecting');
      setSyncErrorMsg('');
      const appName = `task-os-${savedFirebaseConfig.projectId || 'default'}`;
      const existing = getApps().find((a) => a.name === appName);
      const fbApp = existing ? getApp(appName) : initializeApp(savedFirebaseConfig, appName);
      const db = getFirestore(fbApp);
      dbRef.current = db;

      const docRef = doc(db, 'task_os_rooms', syncRoomId);
      unsubscribe = onSnapshot(
        docRef,
        (snap) => {
          if (snap.metadata?.hasPendingWrites) return;
          if (snap.exists()) {
            applyCloudPayload(snap.data());
          } else {
            hasPulledCloudRef.current = true;
            pushLocalStateToFirestore(db, syncRoomId, true);
          }
        },
        (err) => {
          setSyncStatus('error');
          setSyncErrorMsg(err?.message || 'Firestore listener error. Check Firestore rules.');
        }
      );
    } catch (err) {
      setSyncStatus('error');
      setSyncErrorMsg(err?.message || 'Invalid Firebase configuration.');
    }

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [savedFirebaseConfig, syncRoomId]);

  // Refresh latest cloud data when user returns to tab/app (especially mobile unlock)
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && dbRef.current && syncRoomId) {
        getDoc(doc(dbRef.current, 'task_os_rooms', syncRoomId))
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
  }, [syncRoomId]);

  // Debounced auto-push on local state changes
  useEffect(() => {
    if (!dbRef.current || !savedFirebaseConfig || !hasPulledCloudRef.current || isRemoteUpdateRef.current) return;
    const timer = setTimeout(() => {
      pushLocalStateToFirestore(dbRef.current, syncRoomId, true);
    }, 1500);
    return () => clearTimeout(timer);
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
    syncRoomId,
  ]);

  return {
    dbRef,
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
import React, { useState, useEffect, useMemo, useRef } from "react";
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  GraduationCap,
  Landmark,
  Laptop,
  Calendar,
  TrendingUp,
  AlertTriangle,
  BookOpen,
  Users,
  FileText,
  Sparkles,
  Cloud,
  RefreshCw,
  Check,
  Copy,
  MessageSquare,
  Send,
  Settings,
  X,
  Bot,
  User,
  Bell,
} from "lucide-react";

const VAPID_PUBLIC_KEY =
  "BN-S50qETfogxmJR3B7jlvkfki3s8ipAQ1Uk5dhAiVR5IByVelGb7jkibpvi7YNqhkctiNELzvbLL-IiJHp_tpo";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

// --- FIREBASE SETUP ---
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
};

const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

let db = null;
if (isFirebaseConfigured) {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
}

const DEFAULT_ROOM_ID = "ousl-finance-personal-os";
const STORAGE_PREFIX = "ousl_finance_os_v2_";
const AI_PREFS_KEY = "aira_assistant_prefs_v1";

// --- OUSL YEAR 2 DATA ---
const INITIAL_OUSL_DATA = {
  sem1: [
    {
      code: "EEI4346",
      name: "Introduction to Object Oriented Programming",
      credits: 3,
      labRequired: true,
      labMark: 78,
      catMark: 68,
      oqMark: 82,
      mpMark: 75,
    },
    {
      code: "EEI4361",
      name: "User Interface Design",
      credits: 3,
      labRequired: false,
      labMark: 100,
      catMark: 74,
      oqMark: 80,
      mpMark: 79,
    },
    {
      code: "EEX4465",
      name: "Data Structures and Algorithms",
      credits: 4,
      labRequired: true,
      labMark: 62,
      catMark: 58,
      oqMark: 70,
      mpMark: 64,
    },
    {
      code: "EEX3467",
      name: "Software Engineering Concepts",
      credits: 4,
      labRequired: false,
      labMark: 100,
      catMark: 72,
      oqMark: 76,
      mpMark: 70,
    },
  ],
  sem2: [
    {
      code: "EEI5486",
      name: "Advanced Database Systems",
      credits: 4,
      labRequired: true,
      labMark: 36,
      catMark: 54,
      oqMark: 65,
      mpMark: 52,
    },
    {
      code: "EEX5563",
      name: "Software Architecture & Design",
      credits: 5,
      labRequired: true,
      labMark: 84,
      catMark: 71,
      oqMark: 78,
      mpMark: 81,
    },
    {
      code: "EEX4564",
      name: "Computer Networks & Security",
      credits: 5,
      labRequired: true,
      labMark: 45,
      catMark: 60,
      oqMark: 68,
      mpMark: 59,
    },
  ],
};

// --- INITIAL TASKS ---
const INITIAL_TODOS = [
  {
    id: "t1",
    title: "Complete EEI5486 Lab Sheet 03 (SQL Indexing & Transactions)",
    category: "OUSL",
    priority: "High",
    dueDate: "2026-12-08",
    completed: false,
  },
  {
    id: "t2",
    title: "Morning Branch Meeting & Daily Target Review (Muttur Branch)",
    category: "Finance",
    priority: "High",
    dueDate: "2026-12-07",
    completed: false,
  },
  {
    id: "t3",
    title: "Follow up on overdue weekend recovery & loan accounts",
    category: "Finance",
    priority: "High",
    dueDate: "2026-12-07",
    completed: false,
  },
  {
    id: "t4",
    title: "Prepare Grade 6 & 7 Scratch / Logic Worksheet for Sat/Sun 6 PM",
    category: "IT Class",
    priority: "Medium",
    dueDate: "2026-12-12",
    completed: false,
  },
  {
    id: "t5",
    title: "Update daily CRM & customer interaction log before 5:00 PM",
    category: "Finance",
    priority: "Medium",
    dueDate: "2026-12-07",
    completed: true,
  },
];

// --- INITIAL WEEKEND IT CLASSES ---
const INITIAL_IT_CLASSES = {
  batchA: {
    id: "batchA",
    label: "Grade 6 & 7 (Sat–Sun • 6:00 PM – 7:00 PM)",
    shortLabel: "Grade 6 & 7 • 6–7 PM",
    students: [
      {
        id: "a1",
        name: "M. S. Thashreef",
        grade: "Grade 6",
        attendance: "Present",
        examMark: 76,
        taskStatus: "Completed",
        complaint: "Talkative in class; needs focus during typing practice",
      },
      {
        id: "a2",
        name: "A. Fathima Nusra",
        grade: "Grade 6",
        attendance: "Present",
        examMark: 88,
        taskStatus: "Completed",
        complaint: "",
      },
      {
        id: "a3",
        name: "K. Pirashanth",
        grade: "Grade 7",
        attendance: "Absent",
        examMark: 64,
        taskStatus: "Pending",
        complaint: "Missed last Sunday worksheet; parent reminder needed",
      },
      {
        id: "a4",
        name: "S. Kavishka",
        grade: "Grade 7",
        attendance: "Present",
        examMark: 82,
        taskStatus: "Submitted",
        complaint: "",
      },
    ],
    sessionNotes:
      "Covered basic computer hardware, input/output devices, and keyboard posture.",
  },
  batchB: {
    id: "batchB",
    label: "Grade 8 & 9 (Sat–Sun • 7:00 PM – 8:30 PM)",
    shortLabel: "Grade 8 & 9 • 7–8:30 PM",
    students: [
      {
        id: "b1",
        name: "M. I. Hamzah",
        grade: "Grade 9",
        attendance: "Present",
        examMark: 58,
        taskStatus: "Pending",
        complaint: "Did not submit Python/HTML mini task on time",
      },
      {
        id: "b2",
        name: "R. Tharshini",
        grade: "Grade 8",
        attendance: "Present",
        examMark: 91,
        taskStatus: "Completed",
        complaint: "",
      },
      {
        id: "b3",
        name: "N. Mohamed Rizwan",
        grade: "Grade 9",
        attendance: "Late",
        examMark: 71,
        taskStatus: "Submitted",
        complaint: "Arrived 20 mins late on Saturday evening",
      },
      {
        id: "b4",
        name: "T. Niroshan",
        grade: "Grade 8",
        attendance: "Absent",
        examMark: 67,
        taskStatus: "Pending",
        complaint: "",
      },
    ],
    sessionNotes:
      "Practiced flowcharts, pseudocode logic, and introductory programming exercises.",
  },
};

// --- INITIAL FINANCE ITEMS ---
const INITIAL_FINANCE_ITEMS = [
  {
    id: "f1",
    title: "Branch Morning Briefing & Daily Collection Target Check",
    type: "Daily Routine",
    amountOrRef: "Muttur Branch",
    status: "Active",
  },
  {
    id: "f2",
    title: "Weekend Overdue Recovery Follow-up Calls",
    type: "Recovery",
    amountOrRef: "Priority Accounts",
    status: "Pending",
  },
  {
    id: "f3",
    title: "CRM Daily Log & Client Follow-up Notes (Before 5 PM)",
    type: "CRM Log",
    amountOrRef: "Daily Compliance",
    status: "Completed",
  },
];

// --- HELPER: OUSL ELIGIBILITY ---
function evaluateSubject(subj) {
  const labPass = !subj.labRequired || Number(subj.labMark) >= 40;
  const caScore = Number(
    (
      Number(subj.catMark || 0) * 0.4 +
      Number(subj.oqMark || 0) * 0.25 +
      Number(subj.mpMark || 0) * 0.35
    ).toFixed(1)
  );
  const caPass = caScore >= 40;
  const eligible = labPass && caPass;

  const strengthScore = subj.labRequired
    ? Math.round(Number(subj.labMark || 0) * 0.4 + caScore * 0.6)
    : Math.round(caScore);

  const labGap = subj.labRequired ? Math.max(0, 40 - Number(subj.labMark || 0)) : 0;
  const caGap = Math.max(0, Number((40 - caScore).toFixed(1)));

  let statusLabel = "Eligible";
  let reason = "Meets CA & Lab Gate requirements";
  if (!labPass && !caPass) {
    statusLabel = "Not Eligible (Lab & CA)";
    reason = `Lab below 40 (need +${labGap}) & CA below 40 (need +${caGap})`;
  } else if (!labPass) {
    statusLabel = "Not Eligible (Lab < 40)";
    reason = `Lab Gate rule requires ≥ 40 (short by ${labGap} marks)`;
  } else if (!caPass) {
    statusLabel = "Not Eligible (CA < 40)";
    reason = `Continuous Assessment below 40 (short by ${caGap})`;
  }

  return {
    ...subj,
    labPass,
    caPass,
    caScore,
    eligible,
    strengthScore,
    labGap,
    caGap,
    statusLabel,
    reason,
  };
}

// --- AI ASSISTANT CLIENT ---
function loadAiPrefs() {
  try {
    const raw = localStorage.getItem(AI_PREFS_KEY);
    if (raw) {
      return {
        provider: "gemini",
        geminiKey: "",
        groqKey: "",
        openaiKey: "",
        geminiModel: "gemini-3.5-flash-lite",
        groqModel: "llama-3.3-70b-versatile",
        openaiModel: "gpt-4o-mini",
        ...JSON.parse(raw),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    provider: "gemini",
    geminiKey: "",
    groqKey: "",
    openaiKey: "",
    geminiModel: "gemini-3.5-flash-lite",
    groqModel: "llama-3.3-70b-versatile",
    openaiModel: "gpt-4o-mini",
  };
}

function buildSystemContext({ todos, o Declarations, itClasses, financeItems }) {
  const oEvaluated = o Declarations;
  const labDeficits = oEvaluated.filter((s) => !s.labPass);
  const weakSubjects = oEvaluated.filter((s) => s.strengthScore < 65);
  const strongSubjects = oEvaluated.filter((s) => s.strengthScore >= 75);

  const pendingTodos = todos.filter((t) => !t.completed);
  const allStudents = [
    ...(itClasses.batchA?.students || []).map((st) => ({
      ...st,
      batch: "Grade 6 & 7 (Sat-Sun 6-7 PM)",
    })),
    ...(itClasses.batchB?.students || []).map((st) => ({
      ...st,
      batch: "Grade 8 & 9 (Sat-Sun 7-8:30 PM)",
    })),
  ];
  const complaints = allStudents.filter((st) => st.complaint && st.complaint.trim());
  const pendingStudentTasks = allStudents.filter((st) => st.taskStatus !== "Completed");

  return `You are AIRA, the personal AI assistant inside Aravinth's Task & Operations System.
User profile: 2nd-year BSc Software Engineering student at Open University of Sri Lanka (OUSL), working in finance operations (Muttur branch / recovery & CRM workflows) and teaching weekend IT classes (Grade 6 & 7 Sat-Sun 6:00-7:00 PM; Grade 8 & 9 Sat-Sun 7:00-8:30 PM).
Reply clearly, concisely, and practically. Match the user's language (English, Tamil, or Tanglish as appropriate).
If the user asks to create or add a task/reminder, include a line at the end formatted strictly as:
SUGGESTED_TASK: <title> | <category: OUSL|Finance|IT Class|Personal> | <priority: High|Medium|Low> | <YYYY-MM-DD>

LIVE APP SNAPSHOT:
- Pending Tasks (${pendingTodos.length}): ${
    pendingTodos.map((t) => `${t.title} [${t.category}, ${t.priority}, due ${t.dueDate}]`).join("; ") || "None"
  }
- Completed Tasks (${todos.length - pendingTodos.length}): ${
    todos.filter((t) => t.completed).map((t) => t.title).join("; ") || "None"
  }
- OUSL Lab Gate (<40) Alerts: ${
    labDeficits.map((s) => `${s.code} (${s.name}): Lab ${s.labMark}/100, needs +${s.labGap}`).join("; ") || "All lab gates passed"
  }
- OUSL Weak Subjects (<65% strength): ${
    weakSubjects.map((s) => `${s.code} (${s.strengthScore}%, CA ${s.caScore}, Lab ${s.labMark})`).join("; ") || "None"
  }
- OUSL Strong Subjects (>=75% strength): ${
    strongSubjects.map((s) => `${s.code} (${s.strengthScore}%)`).join("; ") || "None"
  }
- Weekend IT Class Complaints: ${
    complaints.map((c) => `${c.name} (${c.batch}): ${c.complaint}`).join("; ") || "None"
  }
- Weekend IT Class Pending Tasks: ${
    pendingStudentTasks.map((p) => `${p.name} (${p.batch}): ${p.taskStatus}`).join("; ") || "All completed"
  }
- Finance Items: ${financeItems.map((f) => `${f.title} [${f.status}]`).join("; ") || "None"}`;
}

function extractSuggestedTask(replyText) {
  const match = replyText.match(/SUGGESTED_TASK:\s*(.+)$/im);
  if (!match) return { cleanText: replyText, suggestedTask: null };
  const raw = match[1].trim();
  const cleanText = replyText.replace(/SUGGESTED_TASK:\s*.+$/im, "").trim();
  const parts = raw.split("|").map((p) => p.trim());
  const title = parts[0] || "";
  if (!title) return { cleanText, suggestedTask: null };
  const validCats = ["OUSL", "Finance", "IT Class", "Personal"];
  const category = validCats.includes(parts[1]) ? parts[1] : "Personal";
  const validPrios = ["High", "Medium", "Low"];
  const priority = validPrios.includes(parts[2]) ? parts[2] : "Medium";
  const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(parts[3] || "")
    ? parts[3]
    : new Date().toISOString().split("T")[0];
  return {
    cleanText,
    suggestedTask: { title, category, priority, dueDate },
  };
}

async function callAiProvider(prefs, systemPrompt, history) {
  const { provider } = prefs;
  if (provider === "gemini") {
    const key = (prefs.geminiKey || "").trim();
    if (!key) throw new Error("Please add your Google Gemini API key in AIRA Settings.");
    const model = prefs.geminiModel || "gemini-3.5-flash-lite";
    const contents = history.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        key
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.6, maxOutputTokens: 900 },
        }),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || `Gemini API error (${res.status})`);
    }
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text)
        .filter(Boolean)
        .join("\n") || "";
    if (!text) throw new Error("Empty response returned by Gemini.");
    return text;
  }

  if (provider === "groq") {
    const key = (prefs.groqKey || "").trim();
    if (!key) throw new Error("Please add your Groq API key in AIRA Settings.");
    const model = prefs.groqModel || "llama-3.3-70b-versatile";
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.6,
        max_tokens: 900,
        messages: [{ role: "system", content: systemPrompt }, ...history],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || `Groq API error (${res.status})`);
    }
    return data?.choices?.[0]?.message?.content?.trim() || "Empty response from Groq.";
  }

  if (provider === "openai") {
    const key = (prefs.openaiKey || "").trim();
    if (!key) throw new Error("Please add your OpenAI API key in AIRA Settings.");
    const model = prefs.openaiModel || "gpt-4o-mini";
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.6,
        max_tokens: 900,
        messages: [{ role: "system", content: systemPrompt }, ...history],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || `OpenAI API error (${res.status})`);
    }
    return data?.choices?.[0]?.message?.content?.trim() || "Empty response from OpenAI.";
  }

  throw new Error("Unsupported AI provider selected.");
}

// --- MAIN COMPONENT ---
export default function TaskManagementSystem() {
  const [roomId, setRoomId] = useState(() => {
    return localStorage.getItem(`${STORAGE_PREFIX}room_id`) || DEFAULT_ROOM_ID;
  });
  const [roomInput, setRoomInput] = useState(roomId);
  const [syncStatus, setSyncStatus] = useState(
    isFirebaseConfigured ? "connecting" : "local-only"
  );
  const [lastSyncedAt, setLastSyncedAt] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  const isRemoteUpdateRef = useRef(false);
  const hasLoadedInitialRef = useRef(false);

  const [activeTab, setActiveTab] = useState("overview");
  const [selectedSemester, setSelectedSemester] = useState("all");
  const [selectedBatch, setSelectedBatch] = useState("batchA");

  // Push Notification State
  const [pushSubscriptions, setPushSubscriptions] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}push_subs`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [pushStatus, setPushStatus] = useState(() => {
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      return "subscribed";
    }
    return "idle";
  });

  // Core State
  const [todos, setTodos] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}todos`);
      return saved ? JSON.parse(saved) : INITIAL_TODOS;
    } catch {
      return INITIAL_TODOS;
    }
  });

  const [ouslData, setOuslData] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}ousl`);
      return saved ? JSON.parse(saved) : INITIAL_OUSL_DATA;
    } catch {
      return INITIAL_OUSL_DATA;
    }
  });

  const [itClasses, setItClasses] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}it_classes`);
      return saved ? JSON.parse(saved) : INITIAL_IT_CLASSES;
    } catch {
      return INITIAL_IT_CLASSES;
    }
  });

  const [financeItems, setFinanceItems] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}finance`);
      return saved ? JSON.parse(saved) : INITIAL_FINANCE_ITEMS;
    } catch {
      return INITIAL_FINANCE_ITEMS;
    }
  });

  // AI Assistant State
  const [aiOpen, setAiOpen] = useState(false);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [aiPrefs, setAiPrefs] = useState(loadAiPrefs);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiMessages, setAiMessages] = useState([
    {
      id: "welcome-aira",
      role: "assistant",
      content:
        "Hi Aravinth! I'm **AIRA**, connected to your live OUSL eligibility tracker, weekend IT batches, finance tasks, and cloud sync. Ask me anything or tell me to create a task!",
      suggestedTask: null,
    },
  ]);
  const chatEndRef = useRef(null);

  // Task Form State
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("OUSL");
  const [newTaskPriority, setNewTaskPriority] = useState("High");
  const [newTaskDueDate, setNewTaskDueDate] = useState("2026-12-08");
  const [taskFilter, setTaskFilter] = useState("All");

  // New IT Student Form State
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentGrade, setNewStudentGrade] = useState("Grade 6");

  // New Finance Item State
  const [newFinanceTitle, setNewFinanceTitle] = useState("");
  const [newFinanceType, setNewFinanceType] = useState("Recovery");
  const [newFinanceRef, setNewFinanceRef] = useState("");

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}room_id`, roomId);
  }, [roomId]);

  useEffect(() => {
    localStorage.setItem(AI_PREFS_KEY, JSON.stringify(aiPrefs));
  }, [aiPrefs]);

  useEffect(() => {
    if (aiOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [aiMessages, aiLoading, aiOpen]);

  // Save locally + sync to Firestore
  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}todos`, JSON.stringify(todos));
    localStorage.setItem(`${STORAGE_PREFIX}ousl`, JSON.stringify(ouslData));
    localStorage.setItem(`${STORAGE_PREFIX}it_classes`, JSON.stringify(itClasses));
    localStorage.setItem(`${STORAGE_PREFIX}finance`, JSON.stringify(financeItems));
    localStorage.setItem(`${STORAGE_PREFIX}push_subs`, JSON.stringify(pushSubscriptions));

    if (!isFirebaseConfigured || !db || !roomId.trim()) return;
    if (isRemoteUpdateRef.current) {
      isRemoteUpdateRef.current = false;
      return;
    }
    if (!hasLoadedInitialRef.current) return;

    const timer = setTimeout(async () => {
      try {
        setSyncStatus("syncing");
        const payload = JSON.stringify({
          todos,
          ouslData,
          itClasses,
          financeItems,
          pushSubscriptions,
        });
        await setDoc(
          doc(db, "tms_rooms", roomId.trim()),
          {
            payload,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        setSyncStatus("synced");
        setLastSyncedAt(new Date().toLocaleTimeString());
      } catch (err) {
        console.error("Firestore write error:", err);
        setSyncStatus("error");
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [todos, o Declarations, itClasses, financeItems, pushSubscriptions, roomId]);

  // Real-time Firestore listener
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !roomId.trim()) {
      setSyncStatus("local-only");
      hasLoadedInitialRef.current = true;
      return;
    }

    setSyncStatus("connecting");
    hasLoadedInitialRef.current = false;
    const roomRef = doc(db, "tms_rooms", roomId.trim());

    getDoc(roomRef)
      .then(async (snap) => {
        if (!snap.exists()) {
          const initialPayload = JSON.stringify({
            todos,
            ouslData,
            itClasses,
            financeItems,
            pushSubscriptions,
          });
          await setDoc(roomRef, {
            payload: initialPayload,
            updatedAt: serverTimestamp(),
          });
        }
        hasLoadedInitialRef.current = true;
      })
      .catch((err) => {
        console.error("Initial room check failed:", err);
        hasLoadedInitialRef.current = true;
        setSyncStatus("error");
      });

    const unsubscribe = onSnapshot(
      roomRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data?.payload) {
            try {
              const parsed = JSON.parse(data.payload);
              isRemoteUpdateRef.current = true;
              if (Array.isArray(parsed.todos)) setTodos(parsed.todos);
              if (parsed.ouslData) setOuslData(parsed.ouslData);
              if (parsed.itClasses) setItClasses(parsed.itClasses);
              if (Array.isArray(parsed.financeItems)) setFinanceItems(parsed.financeItems);
              if (Array.isArray(parsed.pushSubscriptions)) {
                setPushSubscriptions(parsed.pushSubscriptions);
              }
              setSyncStatus("synced");
              setLastSyncedAt(new Date().toLocaleTimeString());
            } catch (e) {
              console.error("Failed to parse remote payload:", e);
            }
          }
        }
        hasLoadedInitialRef.current = true;
      },
      (error) => {
        console.error("Firestore snapshot error:", error);
        setSyncStatus("error");
        hasLoadedInitialRef.current = true;
      }
    );

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  // --- LOCK-SCREEN WEB PUSH HANDLERS ---
  const enableLockScreenPush = async () => {
    try {
      setPushStatus("loading");
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        alert("Push notifications are not supported on this browser.");
        setPushStatus("error");
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        alert("Please allow Notifications in browser/phone settings!");
        setPushStatus("denied");
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        });
      }

      const subJson = subscription.toJSON();
      setPushSubscriptions((prev) => {
        const exists = prev.some((s) => s.endpoint === subJson.endpoint);
        return exists ? prev : [...prev, subJson];
      });

      setPushStatus("subscribed");
      alert("✅ Lock-Screen Push Enabled! Redmi 13 synced.");
    } catch (err) {
      console.error("Push subscribe error:", err);
      setPushStatus("error");
      alert("Push setup error: " + err.message);
    }
  };

  const sendTestLockScreenPush = async () => {
    try {
      if (!("serviceWorker" in navigator)) {
        alert("Service Worker not supported.");
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        alert("First click 'Enable Lock-Screen Push' button!");
        return;
      }
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          title: "🔔 AIRA OS Lock-Screen Alert",
          body: "Super Aravinth! Unnoda Redmi 13 lock-screen notifications 100% live-la work aagudhu!",
        }),
      });
      if (res.ok) {
        alert("🚀 Test Push Sent! Phone screen lock panni check pannunga!");
      } else {
        const errData = await res.json();
        alert("Push Error: " + (errData.error || "Check Vercel Env Variables"));
      }
    } catch (err) {
      alert("Network Error: " + err.message);
    }
  };

  // --- EVALUATED OUSL DATA ---
  const evaluatedSem1 = useMemo(
    () => (ouslData.sem1 || []).map(evaluateSubject),
    [ouslData.sem1]
  );
  const evaluatedSem2 = useMemo(
    () => (ouslData.sem2 || []).map(evaluateSubject),
    [ouslData.sem2]
  );
  const allEvaluatedSubjects = useMemo(
    () => [...evaluatedSem1, ...evaluatedSem2],
    [evaluatedSem1, evaluatedSem2]
  );

  const visibleSubjects = useMemo(() => {
    if (selectedSemester === "sem1") return evaluatedSem1;
    if (selectedSemester === "sem2") return evaluatedSem2;
    return allEvaluatedSubjects;
  }, [selectedSemester, evaluatedSem1, evaluatedSem2, allEvaluatedSubjects]);

  // --- TASK HANDLERS ---
  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const item = {
      id: `t_${Date.now()}`,
      title: newTaskTitle.trim(),
      category: newTaskCategory,
      priority: newTaskPriority,
      dueDate: newTaskDueDate || "2026-12-08",
      completed: false,
    };
    setTodos((prev) => [item, ...prev]);
    setNewTaskTitle("");
  };

  const addTaskFromAira = (taskObj) => {
    const item = {
      id: `t_aira_${Date.now()}`,
      title: taskObj.title,
      category: taskObj.category || "Personal",
      priority: taskObj.priority || "Medium",
      dueDate: taskObj.dueDate || new Date().toISOString().split("T")[0],
      completed: false,
    };
    setTodos((prev) => [item, ...prev]);
    setAiMessages((prev) => [
      ...prev,
      {
        id: `sys_${Date.now()}`,
        role: "assistant",
        content: `Added **${item.title}** (${item.category} • ${item.priority} • Due ${item.dueDate}) to your tasks and synced to cloud.`,
        suggestedTask: null,
      },
    ]);
  };

  const toggleTask = (id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const filteredTodos = useMemo(() => {
    if (taskFilter === "All") return todos;
    if (taskFilter === "Pending") return todos.filter((t) => !t.completed);
    if (taskFilter === "Completed") return todos.filter((t) => t.completed);
    return todos.filter((t) => t.category === taskFilter);
  }, [todos, taskFilter]);

  // --- OUSL MARK HANDLERS ---
  const updateSubjectField = (semKey, subjectCode, field, value) => {
    const numVal = Math.max(0, Math.min(100, Number(value) || 0));
    setOuslData((prev) => ({
      ...prev,
      [semKey]: (prev[semKey] || []).map((subj) =>
        subj.code === subjectCode ? { ...subj, [field]: numVal } : subj
      ),
    }));
  };

  // --- IT CLASS HANDLERS ---
  const currentBatch = itClasses[selectedBatch] || itClasses.batchA;

  const updateStudent = (studentId, field, value) => {
    setItClasses((prev) => ({
      ...prev,
      [selectedBatch]: {
        ...prev[selectedBatch],
        students: prev[selectedBatch].students.map((st) =>
          st.id === studentId ? { ...st, [field]: value } : st
        ),
      },
    }));
  };

  const addStudent = (e) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    const newSt = {
      id: `st_${Date.now()}`,
      name: newStudentName.trim(),
      grade: newStudentGrade,
      attendance: "Present",
      examMark: 0,
      taskStatus: "Pending",
      complaint: "",
    };
    setItClasses((prev) => ({
      ...prev,
      [selectedBatch]: {
        ...prev[selectedBatch],
        students: [...prev[selectedBatch].students, newSt],
      },
    }));
    setNewStudentName("");
  };

  const deleteStudent = (studentId) => {
    setItClasses((prev) => ({
      ...prev,
      [selectedBatch]: {
        ...prev[selectedBatch],
        students: prev[selectedBatch].students.filter((st) => st.id !== studentId),
      },
    }));
  };

  const updateBatchNotes = (notes) => {
    setItClasses((prev) => ({
      ...prev,
      [selectedBatch]: {
        ...prev[selectedBatch],
        sessionNotes: notes,
      },
    }));
  };

  // --- FINANCE HANDLERS ---
  const addFinanceItem = (e) => {
    e.preventDefault();
    if (!newFinanceTitle.trim()) return;
    setFinanceItems((prev) => [
      {
        id: `f_${Date.now()}`,
        title: newFinanceTitle.trim(),
        type: newFinanceType,
        amountOrRef: newFinanceRef.trim() || "Muttur Branch",
        status: "Pending",
      },
      ...prev,
    ]);
    setNewFinanceTitle("");
    setNewFinanceRef("");
  };

  const cycleFinanceStatus = (id) => {
    const order = ["Pending", "Active", "Completed"];
    setFinanceItems((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        const nextIdx = (order.indexOf(f.status) + 1) % order.length;
        return { ...f, status: order[nextIdx] };
      })
    );
  };

  // --- AI SEND HANDLER ---
  const handleSendAiMessage = async (presetPrompt) => {
    const promptText = (typeof presetPrompt === "string" ? presetPrompt : aiInput).trim();
    if (!promptText || aiLoading) return;

    setAiError("");
    if (typeof presetPrompt !== "string") setAiInput("");

    const userMsg = {
      id: `u_${Date.now()}`,
      role: "user",
      content: promptText,
      suggestedTask: null,
    };
    const nextHistory = [...aiMessages, userMsg];
    setAiMessages(nextHistory);
    setAiLoading(true);

    try {
      const systemPrompt = buildSystemContext({
        todos,
        o Declarations: allEvaluatedSubjects,
        itClasses,
        financeItems,
      });
      const apiHistory = nextHistory
        .filter((m) => m.id !== "welcome-aira")
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      const rawReply = await callAiProvider(aiPrefs, systemPrompt, apiHistory);
      const { cleanText, suggestedTask } = extractSuggestedTask(rawReply);

      setAiMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          content: cleanText,
          suggestedTask,
        },
      ]);
    } catch (err) {
      setAiError(err.message || "Failed to reach AI provider.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyRoom = (e) => {
    e.preventDefault();
    const cleaned = roomInput.trim();
    if (!cleaned) return;
    setRoomId(cleaned);
  };

  const handleCopyRoomCode = () => {
    navigator.clipboard?.writeText(roomId);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  // --- SUMMARY METRICS ---
  const pendingTaskCount = todos.filter((t) => !t.completed).length;
  const eligibleCount = allEvaluatedSubjects.filter((s) => s.eligible).length;
  const batchAPresent = (itClasses.batchA?.students || []).filter(
    (s) => s.attendance === "Present"
  ).length;
  const batchBPresent = (itClasses.batchB?.students || []).filter(
    (s) => s.attendance === "Present"
  ).length;
  const totalComplaints = [
    ...(itClasses.batchA?.students || []),
    ...(itClasses.batchB?.students || []),
  ].filter((s) => s.complaint && s.complaint.trim()).length;

  const activeProviderConfigured =
    (aiPrefs.provider === "gemini" && Boolean(aiPrefs.geminiKey?.trim())) ||
    (aiPrefs.provider === "groq" && Boolean(aiPrefs.groqKey?.trim())) ||
    (aiPrefs.provider === "openai" && Boolean(aiPrefs.openaiKey?.trim()));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* TOP BAR */}
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                OUSL • Finance • IT Class OS
              </h1>
              <p className="text-xs text-slate-400">
                Unified Task, Academic Eligibility & Weekend Class Manager
              </p>
            </div>
          </div>

          {/* LOCK-SCREEN PUSH + CLOUD SYNC BAR */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={enableLockScreenPush}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              title="Enable Lock-Screen Push Notifications on Redmi 13"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>
                {pushStatus === "loading"
                  ? "Enabling..."
                  : pushStatus === "subscribed"
                  ? `Push Active (${pushSubscriptions.length})`
                  : "Enable Lock-Screen Push"}
              </span>
            </button>

            <button
              onClick={sendTestLockScreenPush}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold transition cursor-pointer"
              title="Send Test Lock-Screen Notification"
            >
              Test Push
            </button>

            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs">
              <Cloud
                className={`w-4 h-4 ${
                  syncStatus === "synced"
                    ? "text-emerald-400"
                    : syncStatus === "syncing" || syncStatus === "connecting"
                    ? "text-amber-400 animate-pulse"
                    : syncStatus === "error"
                    ? "text-rose-400"
                    : "text-slate-400"
                }`}
              />
              <span className="font-medium capitalize">{syncStatus}</span>
              {lastSyncedAt && (
                <span className="text-slate-400 hidden sm:inline">• {lastSyncedAt}</span>
              )}
            </div>

            <form onSubmit={handleApplyRoom} className="flex items-center gap-1.5">
              <input
                type="text"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value)}
                placeholder="Sync Room Code"
                className="w-36 sm:w-44 px-2.5 py-1.5 text-xs rounded-lg bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1 cursor-pointer"
                title="Connect to Sync Room"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync</span>
              </button>
              <button
                type="button"
                onClick={handleCopyRoomCode}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 cursor-pointer"
                title="Copy Room Code for Redmi 13"
              >
                {copiedCode ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </form>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <nav className="max-w-7xl mx-auto mt-3 flex gap-2 overflow-x-auto pb-1">
          {[
            { id: "overview", label: "Overview & Tasks", icon: CheckCircle2 },
            { id: "ousl", label: "OUSL Eligibility (Yr 2)", icon: GraduationCap },
            { id: "itclass", label: "Weekend IT Classes", icon: Laptop },
            { id: "finance", label: "Finance & CRM", icon: Landmark },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2 whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white shadow"
                    : "bg-slate-800/70 text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 space-y-6">
        {!isFirebaseConfigured && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs sm:text-sm flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong>Local Mode Active:</strong> Add{" "}
              <code className="px-1 py-0.5 rounded bg-slate-800">VITE_FIREBASE_*</code>{" "}
              variables in Vercel / <code className="px-1 py-0.5 rounded bg-slate-800">.env</code>{" "}
              to enable real-time sync between your Windows laptop and Redmi 13.
            </div>
          </div>
        )}

        {/* KPI SUMMARY CARDS */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Pending Tasks</span>
              <CheckCircle2 className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-white">{pendingTaskCount}</div>
            <p className="text-xs text-slate-400 mt-1">
              {todos.length - pendingTaskCount} completed of {todos.length}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>OUSL Exam Eligible</span>
              <GraduationCap className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-white">
              {eligibleCount} / {allEvaluatedSubjects.length}
            </div>
            <p className="text-xs text-slate-400 mt-1">Lab ≥ 40 & CA ≥ 40 required</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Weekend IT Attendance</span>
              <Users className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-white">
              {batchAPresent + batchBPresent} Present
            </div>
            <p className="text-xs text-slate-400 mt-1">
              G6–7: {batchAPresent} • G8–9: {batchBPresent}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Class Complaints</span>
              <MessageSquare className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-white">{totalComplaints}</div>
            <p className="text-xs text-slate-400 mt-1">Active student follow-ups</p>
          </div>
        </section>

        {/* TAB 1: OVERVIEW & TASKS */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-white">
                  Unified Action & Task List
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {["All", "Pending", "Completed", "OUSL", "Finance", "IT Class", "Personal"].map(
                    (f) => (
                      <button
                        key={f}
                        onClick={() => setTaskFilter(f)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                          taskFilter === f
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        {f}
                      </button>
                    )
                  )}
                </div>
              </div>

              <form onSubmit={addTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Add new task (OUSL lab, branch follow-up, IT worksheet)..."
                  className="sm:col-span-5 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
                <select
                  value={newTaskCategory}
                  onChange={(e) => setNewTaskCategory(e.target.value)}
                  className="sm:col-span-2 px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                >
                  <option value="OUSL">OUSL</option>
                  <option value="Finance">Finance</option>
                  <option value="IT Class">IT Class</option>
                  <option value="Personal">Personal</option>
                </select>
                <select
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value)}
                  className="sm:col-span-2 px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <input
                  type="date"
                  value={newTaskDueDate}
                  onChange={(e) => setNewTaskDueDate(e.target.value)}
                  className="sm:col-span-2 px-2 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                />
                <button
                  type="submit"
                  className="sm:col-span-1 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center cursor-pointer"
                  title="Add Task"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              <div className="space-y-2 max-h-[430px] overflow-y-auto pr-1">
                {filteredTodos.length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 text-center">
                    No tasks match this filter.
                  </p>
                ) : (
                  filteredTodos.map((todo) => (
                    <div
                      key={todo.id}
                      className="p-3 rounded-xl bg-slate-800/70 border border-slate-700/70 flex items-center justify-between gap-3"
                    >
                      <button
                        onClick={() => toggleTask(todo.id)}
                        className="flex items-start gap-3 text-left flex-1 cursor-pointer"
                      >
                        {todo.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div
                            className={`text-sm font-medium ${
                              todo.completed ? "line-through text-slate-500" : "text-white"
                            }`}
                          >
                            {todo.title}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px]">
                            <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                              {todo.category}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded ${
                                todo.priority === "High"
                                  ? "bg-rose-500/20 text-rose-300"
                                  : todo.priority === "Medium"
                                  ? "bg-amber-500/20 text-amber-300"
                                  : "bg-slate-700 text-slate-300"
                              }`}
                            >
                              {todo.priority}
                            </span>
                            <span className="text-slate-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {todo.dueDate}
                            </span>
                          </div>
                        </div>
                      </button>
                      <button
                        onClick={() => deleteTask(todo.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg cursor-pointer"
                        title="Delete Task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: QUICK OUSL & WEEKEND SCHEDULE */}
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span>OUSL Lab Gate Watch (&lt; 40)</span>
                </h3>
                {allEvaluatedSubjects.filter((s) => !s.labPass).length === 0 ? (
                  <p className="text-xs text-emerald-300">
                    All lab-required subjects meet the ≥ 40 Lab Gate requirement.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {allEvaluatedSubjects
                      .filter((s) => !s.labPass)
                      .map((s) => (
                        <div
                          key={s.code}
                          className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs"
                        >
                          <div className="font-semibold text-rose-200">
                            {s.code} • {s.name}
                          </div>
                          <div className="text-rose-300/90 mt-0.5">
                            Lab Mark: {s.labMark}/100 (Need +{s.labGap} to pass Lab Gate)
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Laptop className="w-4 h-4 text-cyan-400" />
                  <span>Weekend IT Class Schedule</span>
                </h3>
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700">
                    <div className="font-semibold text-cyan-300">Grade 6 &amp; 7</div>
                    <div className="text-slate-300 mt-0.5">
                      Saturday &amp; Sunday • 6:00 PM – 7:00 PM
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700">
                    <div className="font-semibold text-purple-300">Grade 8 &amp; 9</div>
                    <div className="text-slate-300 mt-0.5">
                      Saturday &amp; Sunday • 7:00 PM – 8:30 PM
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: OUSL YEAR 2 ELIGIBILITY & STRENGTH BARS */}
        {activeTab === "ousl" && (
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  OUSL Year 2 Eligibility Calculator &amp; Subject Strength
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Lab Gate rule requires Lab ≥ 40 (when applicable). CA = 40% CAT + 25% OQ + 35% MP (≥ 40 required).
                </p>
              </div>
              <div className="flex gap-1.5">
                {[
                  { id: "all", label: "All Year 2" },
                  { id: "sem1", label: "Semester 1" },
                  { id: "sem2", label: "Semester 2" },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSemester(s.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                      selectedSemester === s.id
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleSubjects.map((subj) => {
                const semKey = (ouslData.sem1 || []).some((x) => x.code === subj.code)
                  ? "sem1"
                  : "sem2";
                const isWeak = subj.strengthScore < 65;
                const isStrong = subj.strengthScore >= 75;

                return (
                  <div
                    key={subj.code}
                    className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-900 text-indigo-300">
                          {subj.code} • {subj.credits} Cr
                        </span>
                        <h3 className="text-sm font-semibold text-white mt-1">
                          {subj.name}
                        </h3>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                          subj.eligible
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                        }`}
                      >
                        {subj.statusLabel}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-xs">
                      {subj.labRequired ? (
                        <label className="space-y-1">
                          <span className="text-slate-400 block">Lab (≥40)</span>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={subj.labMark}
                            onChange={(e) =>
                              updateSubjectField(semKey, subj.code, "labMark", e.target.value)
                            }
                            className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                          />
                        </label>
                      ) : (
                        <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 flex flex-col justify-center">
                          <span className="text-[10px] text-slate-400">Lab Gate</span>
                          <span className="text-xs font-medium text-slate-300">N/A</span>
                        </div>
                      )}

                      <label className="space-y-1">
                        <span className="text-slate-400 block">CAT (40%)</span>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={subj.catMark}
                          onChange={(e) =>
                            updateSubjectField(semKey, subj.code, "catMark", e.target.value)
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="text-slate-400 block">OQ (25%)</span>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={subj.oqMark}
                          onChange={(e) =>
                            updateSubjectField(semKey, subj.code, "oqMark", e.target.value)
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="text-slate-400 block">MP (35%)</span>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={subj.mpMark}
                          onChange={(e) =>
                            updateSubjectField(semKey, subj.code, "mpMark", e.target.value)
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                        />
                      </label>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-300 pt-1">
                      <span>
                        Calculated CA: <strong className="text-white">{subj.caScore}%</strong>
                      </span>
                      <span
                        className={`font-semibold ${
                          isStrong
                            ? "text-emerald-400"
                            : isWeak
                            ? "text-amber-400"
                            : "text-sky-400"
                        }`}
                      >
                        {isStrong ? "Strong" : isWeak ? "Weak" : "Moderate"} ({subj.strengthScore}%)
                      </span>
                    </div>

                    {/* STRENGTH PROGRESS BAR */}
                    <div className="w-full h-2.5 rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          isStrong
                            ? "bg-emerald-500"
                            : isWeak
                            ? "bg-amber-500"
                            : "bg-sky-500"
                        }`}
                        style={{ width: `${subj.strengthScore}%` }}
                      />
                    </div>

                    <p className="text-[11px] text-slate-400">{subj.reason}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: WEEKEND PART-TIME IT CLASSES */}
        {activeTab === "itclass" && (
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Weekend Part-Time IT Classes Manager
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Track attendance, exam marks, student tasks, complaints, and session notes.
                </p>
              </div>
              <div className="flex gap-2">
                {["batchA", "batchB"].map((bKey) => (
                  <button
                    key={bKey}
                    onClick={() => setSelectedBatch(bKey)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer ${
                      selectedBatch === bKey
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {itClasses[bKey]?.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700 text-xs text-indigo-200 font-medium">
              {currentBatch.label}
            </div>

            <form onSubmit={addStudent} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="Student full name..."
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white"
              />
              <select
                value={newStudentGrade}
                onChange={(e) => setNewStudentGrade(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
              >
                {selectedBatch === "batchA" ? (
                  <>
                    <option value="Grade 6">Grade 6</option>
                    <option value="Grade 7">Grade 7</option>
                  </>
                ) : (
                  <>
                    <option value="Grade 8">Grade 8</option>
                    <option value="Grade 9">Grade 9</option>
                  </>
                )}
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Student</span>
              </button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 px-3">Student</th>
                    <th className="py-2.5 px-3">Grade</th>
                    <th className="py-2.5 px-3">Attendance</th>
                    <th className="py-2.5 px-3">Exam Mark</th>
                    <th className="py-2.5 px-3">Task</th>
                    <th className="py-2.5 px-3">Complaint / Note</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {currentBatch.students.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-medium text-white whitespace-nowrap">
                        {st.name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300 whitespace-nowrap">
                        {st.grade}
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={st.attendance}
                          onChange={(e) => updateStudent(st.id, "attendance", e.target.value)}
                          className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white"
                        >
                          <option value="Present">Present</option>
                          <option value="Absent">Absent</option>
                          <option value="Late">Late</option>
                        </select>
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={st.examMark}
                          onChange={(e) =>
                            updateStudent(
                              st.id,
                              "examMark",
                              Math.max(0, Math.min(100, Number(e.target.value) || 0))
                            )
                          }
                          className="w-16 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={st.taskStatus}
                          onChange={(e) => updateStudent(st.id, "taskStatus", e.target.value)}
                          className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white"
                        >
                          <option value="Completed">Completed</option>
                          <option value="Submitted">Submitted</option>
                          <option value="Pending">Pending</option>
                        </select>
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={st.complaint || ""}
                          onChange={(e) => updateStudent(st.id, "complaint", e.target.value)}
                          placeholder="Add complaint or remark..."
                          className="w-52 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => deleteStudent(st.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                          title="Remove Student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                <span>Class Session Report &amp; Lesson Notes</span>
              </label>
              <textarea
                rows={3}
                value={currentBatch.sessionNotes || ""}
                onChange={(e) => updateBatchNotes(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        )}

        {/* TAB 4: FINANCE & CRM */}
        {activeTab === "finance" && (
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-white">
                Finance Operations, Recovery &amp; CRM Tracker
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Track daily routines, recovery follow-ups, and CRM logs. Click status badge to cycle.
              </p>
            </div>

            <form onSubmit={addFinanceItem} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={newFinanceTitle}
                onChange={(e) => setNewFinanceTitle(e.target.value)}
                placeholder="Add finance task or recovery follow-up..."
                className="sm:col-span-6 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white"
              />
              <select
                value={newFinanceType}
                onChange={(e) => setNewFinanceType(e.target.value)}
                className="sm:col-span-3 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
              >
                <option value="Recovery">Recovery</option>
                <option value="Daily Routine">Daily Routine</option>
                <option value="CRM Log">CRM Log</option>
                <option value="Target">Target</option>
              </select>
              <input
                type="text"
                value={newFinanceRef}
                onChange={(e) => setNewFinanceRef(e.target.value)}
                placeholder="Account / Branch ref"
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
              />
              <button
                type="submit"
                className="sm:col-span-1 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-2.5">
              {financeItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-medium text-white">{item.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {item.type} • {item.amountOrRef}
                    </div>
                  </div>
                  <button
                    onClick={() => cycleFinanceStatus(item.id)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                      item.status === "Completed"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : item.status === "Active"
                        ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    }`}
                  >
                    {item.status}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* FLOATING AIRA AI ASSISTANT LAUNCHER */}
      <button
        onClick={() => setAiOpen((prev) => !prev)}
        className="fixed bottom-5 right-5 z-40 px-4 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:opacity-95 text-white shadow-2xl flex items-center gap-2.5 text-sm font-semibold cursor-pointer"
      >
        <Bot className="w-5 h-5" />
        <span>{aiOpen ? "Close AIRA" : "Ask AIRA"}</span>
        <span
          className={`w-2.5 h-2.5 rounded-full ${
            activeProviderConfigured ? "bg-emerald-300" : "bg-amber-300"
          }`}
          title={
            activeProviderConfigured ? "AI Provider Key Configured" : "Add API Key in Settings"
          }
        />
      </button>

      {/* AIRA AI ASSISTANT DRAWER */}
      {aiOpen && (
        <aside className="fixed bottom-20 right-4 sm:right-5 z-40 w-[calc(100vw-2rem)] sm:w-[420px] max-h-[76vh] rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 bg-slate-800/90 border-b border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-indigo-300" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white flex items-center gap-1.5">
                  <span>AIRA Assistant</span>
                  <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-700 text-slate-300">
                    {aiPrefs.provider}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Live OUSL, Finance &amp; IT Class context
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setAiSettingsOpen((prev) => !prev)}
                className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-300 cursor-pointer"
                title="AI Provider & API Keys"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                onClick={() => setAiOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-300 cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* PROVIDER SETTINGS PANEL */}
          {aiSettingsOpen && (
            <div className="p-3.5 bg-slate-950/90 border-b border-slate-800 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200">AI Provider Settings</span>
                <button
                  onClick={() => setAiSettingsOpen(false)}
                  className="text-indigo-400 hover:underline cursor-pointer"
                >
                  Done
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "gemini", label: "Google Gemini" },
                  { id: "groq", label: "Groq" },
                  { id: "openai", label: "OpenAI" },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setAiPrefs((prev) => ({ ...prev, provider: p.id }))}
                    className={`py-1.5 rounded-lg font-medium cursor-pointer ${
                      aiPrefs.provider === p.id
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {aiPrefs.provider === "gemini" && (
                <>
                  <input
                    type="password"
                    value={aiPrefs.geminiKey}
                    onChange={(e) =>
                      setAiPrefs((prev) => ({ ...prev, geminiKey: e.target.value }))
                    }
                    placeholder="Gemini API Key (AIza...)"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"
                  />
                  <input
                    type="text"
                    value={aiPrefs.geminiModel}
                    onChange={(e) =>
                      setAiPrefs((prev) => ({ ...prev, geminiModel: e.target.value }))
                    }
                    placeholder="Model (e.g. gemini-3.5-flash-lite)"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"
                  />
                </>
              )}

              {aiPrefs.provider === "groq" && (
                <>
                  <input
                    type="password"
                    value={aiPrefs.groqKey}
                    onChange={(e) =>
                      setAiPrefs((prev) => ({ ...prev, groqKey: e.target.value }))
                    }
                    placeholder="Groq API Key (gsk_...)"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"
                  />
                  <input
                    type="text"
                    value={aiPrefs.groqModel}
                    onChange={(e) =>
                      setAiPrefs((prev) => ({ ...prev, groqModel: e.target.value }))
                    }
                    placeholder="Model (e.g. llama-3.3-70b-versatile)"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"
                  />
                </>
              )}

              {aiPrefs.provider === "openai" && (
                <>
                  <input
                    type="password"
                    value={aiPrefs.openaiKey}
                    onChange={(e) =>
                      setAiPrefs((prev) => ({ ...prev, openaiKey: e.target.value }))
                    }
                    placeholder="OpenAI API Key (sk-...)"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"
                  />
                  <input
                    type="text"
                    value={aiPrefs.openaiModel}
                    onChange={(e) =>
                      setAiPrefs((prev) => ({ ...prev, openaiModel: e.target.value }))
                    }
                    placeholder="Model (e.g. gpt-4o-mini)"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"
                  />
                </>
              )}
              <p className="text-[11px] text-slate-400">
                Keys stay in this browser&apos;s local storage.
              </p>
            </div>
          )}

          {/* QUICK PROMPTS */}
          <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 flex gap-1.5 overflow-x-auto">
            {[
              "Today's game plan",
              "OUSL lab & weak subjects",
              "Draft parent messages for IT complaints",
              "Add task: Revise EEI5486 lab tomorrow",
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSendAiMessage(q)}
                className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 whitespace-nowrap cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* CHAT MESSAGES */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {aiMessages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2 ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {m.role === "assistant" && (
                  <div className="w-6 h-6 rounded-full bg-indigo-600/30 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-3.5 h-3.5 text-indigo-300" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-800 text-slate-100 border border-slate-700/80"
                  }`}
                >
                  <div>{m.content}</div>
                  {m.suggestedTask && (
                    <button
                      type="button"
                      onClick={() => addTaskFromAira(m.suggestedTask)}
                      className="mt-2 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Task: {m.suggestedTask.title}</span>
                    </button>
                  )}
                </div>
                {m.role === "user" && (
                  <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-3.5 h-3.5 text-slate-200" />
                  </div>
                )}
              </div>
            ))}

            {aiLoading && (
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                <span>AIRA is thinking...</span>
              </div>
            )}

            {aiError && (
              <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs">
                {aiError}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* CHAT INPUT */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendAiMessage();
            }}
            className="p-3 bg-slate-800/80 border-t border-slate-700 flex items-center gap-2"
          >
            <input
              type="text"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="Ask AIRA about OUSL, Finance, IT class..."
              className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={aiLoading}
              className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white cursor-pointer"
              title="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </div>
  );
}
import React, { useState, useRef, useEffect } from 'react';
import {
  User,
  FileText,
  Upload,
  Trash2,
  Download,
  X,
  Check,
  MapPin,
  Briefcase,
  Phone,
  Mail,
  ShieldCheck,
  Folder,
  Lock,
  Unlock,
} from 'lucide-react';
import {
  deriveVaultKey,
  encryptVaultPayload,
  decryptVaultPayload,
  generateVaultSalt,
} from '../utils/vaultCrypto';

const DOC_FOLDERS = ['Personal', 'Study', 'Work', 'Family'];

const DEFAULT_PROFILE = {
  fullName: 'Thevalingam Aravinth',
  username: 'Aravinth',
  role: 'Software engineer | Gold loan executive',
  location: '88A, Vivehanadar street, Kanguveli , Muthur , Trincomalee',
  phone: '',
  email: '',
  bio: 'Software engineer and Gold loan executive (OUSL BSE student).',
  vaultSalt: '',
  documents: [],
};

export default function ProfileVaultModal({
  open,
  onClose,
  profile,
  setProfile,
  tmsUsername,
  googleUser,
  showToast,
}) {
  const [activeSubTab, setActiveSubTab] = useState('details');
  const [selectedFolder, setSelectedFolder] = useState('Personal');
  const [viewFolderFilter, setViewFolderFilter] = useState('All');
  const [draft, setDraft] = useState(() => ({
    ...DEFAULT_PROFILE,
    ...(profile || {}),
    username: tmsUsername || profile?.username || 'Aravinth',
    email: googleUser?.email || profile?.email || '',
  }));
  const [docTitle, setDocTitle] = useState('');
  const [vaultPassphrase, setVaultPassphrase] = useState('');
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [vaultBusy, setVaultBusy] = useState(false);
  const [decryptedMap, setDecryptedMap] = useState({});

  const fileInputRef = useRef(null);
  const vaultKeyRef = useRef(null);

  const lockVaultInMemory = () => {
    vaultKeyRef.current = null;
    setVaultUnlocked(false);
    setVaultPassphrase('');
    setDecryptedMap({});
  };

  const handleModalClose = () => {
    lockVaultInMemory();
    onClose();
  };

  useEffect(() => {
    if (open) {
      setDraft({
        ...DEFAULT_PROFILE,
        ...(profile || {}),
        username: tmsUsername || profile?.username || 'Aravinth',
        location: profile?.location || DEFAULT_PROFILE.location,
        role: profile?.role || DEFAULT_PROFILE.role,
        email: googleUser?.email || profile?.email || '',
        vaultSalt: profile?.vaultSalt || '',
        documents: Array.isArray(profile?.documents) ? profile.documents : [],
      });
    } else {
      lockVaultInMemory();
    }
  }, [open, profile, tmsUsername, googleUser]);

  if (!open) return null;

  const decryptAllDocsIntoMemory = async (cryptoKey, docs) => {
    const nextMap = {};
    for (const item of docs) {
      if (item?.encryptedEnvelope) {
        try {
          nextMap[item.id] = await decryptVaultPayload(cryptoKey, item.encryptedEnvelope);
        } catch {
          nextMap[item.id] = null;
        }
      } else if (item?.dataUrl) {
        nextMap[item.id] = item.dataUrl;
      }
    }
    setDecryptedMap(nextMap);
  };

  const handleUnlockVault = async (e) => {
    e.preventDefault();
    if (!vaultPassphrase.trim()) {
      showToast('Vault passphrase enter pannunga!');
      return;
    }

    setVaultBusy(true);
    try {
      let salt = draft.vaultSalt || profile?.vaultSalt;
      if (!salt) {
        salt = generateVaultSalt();
        setDraft((d) => ({ ...d, vaultSalt: salt }));
        setProfile((prev) => ({
          ...DEFAULT_PROFILE,
          ...(prev || {}),
          vaultSalt: salt,
        }));
      }

      const derivedKey = await deriveVaultKey(vaultPassphrase, salt);
      const currentDocs = Array.isArray(draft.documents) ? draft.documents : [];
      const encryptedDocs = currentDocs.filter((d) => d?.encryptedEnvelope);

      if (encryptedDocs.length > 0) {
        try {
          await decryptVaultPayload(derivedKey, encryptedDocs[0].encryptedEnvelope);
        } catch {
          showToast('Wrong vault passphrase! Decrypt panna mudiyala.');
          setVaultBusy(false);
          return;
        }
      }

      vaultKeyRef.current = derivedKey;
      setVaultUnlocked(true);
      setVaultPassphrase('');
      await decryptAllDocsIntoMemory(derivedKey, currentDocs);
      showToast('Safe Folders unlocked in memory.');
    } catch {
      showToast('Vault unlock failed.');
    } finally {
      setVaultBusy(false);
    }
  };

  const handleSaveDetails = (e) => {
    e.preventDefault();
    setProfile((prev) => ({
      ...DEFAULT_PROFILE,
      ...(prev || {}),
      ...draft,
      vaultSalt: prev?.vaultSalt || draft.vaultSalt || '',
      documents: Array.isArray(prev?.documents) ? prev.documents : draft.documents,
    }));
    showToast('Profile details saved!');
    handleModalClose();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!vaultUnlocked || !vaultKeyRef.current) {
      showToast('First Vault passphrase-oda unlock pannunga!');
      e.target.value = '';
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      showToast('File size 1.5 MB-ku kuraivaa irukkanum (smaller PDF/image select pannunga).');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const plainDataUrl = ev.target.result;
      const folderToSave = DOC_FOLDERS.includes(selectedFolder) ? selectedFolder : 'Personal';
      const encryptedEnvelope = await encryptVaultPayload(vaultKeyRef.current, plainDataUrl);

      const newDoc = {
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: docTitle.trim() || file.name,
        fileName: file.name,
        fileType: file.type || 'application/octet-stream',
        fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
        folder: folderToSave,
        uploadedAt: new Date().toISOString().slice(0, 10),
        encryptedEnvelope,
      };

      setProfile((prev) => {
        const base = { ...DEFAULT_PROFILE, ...(prev || {}), ...draft };
        const updatedDocs = [newDoc, ...(Array.isArray(base.documents) ? base.documents : [])];
        setDraft((d) => ({ ...d, documents: updatedDocs }));
        return { ...base, documents: updatedDocs };
      });

      setDecryptedMap((prev) => ({ ...prev, [newDoc.id]: plainDataUrl }));
      setDocTitle('');
      showToast(`Encrypted & saved to "${folderToSave}": ${newDoc.title}`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeleteDoc = (docId) => {
    setProfile((prev) => {
      const base = { ...DEFAULT_PROFILE, ...(prev || {}), ...draft };
      const filtered = (Array.isArray(base.documents) ? base.documents : []).filter((d) => d.id !== docId);
      setDraft((d) => ({ ...d, documents: filtered }));
      return { ...base, documents: filtered };
    });
    setDecryptedMap((prev) => {
      const next = { ...prev };
      delete next[docId];
      return next;
    });
    showToast('Document removed.');
  };

  const docsList = Array.isArray(draft.documents) ? draft.documents : [];
  const filteredDocs =
    viewFolderFilter === 'All'
      ? docsList
      : docsList.filter((item) => (item.folder || 'Personal') === viewFolderFilter);

  return (
    <div className="fixed inset-0 z-50 bg-[#2a2448]/35 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-[28px] max-w-2xl w-full shadow-[0_24px_60px_-20px_rgba(99,91,255,0.3)] border border-[#e7e2f8] overflow-hidden max-h-[90vh] flex flex-col">
        <div className="bg-gradient-to-r from-[#6c5ce7] via-[#7f74f2] to-[#56b5a4] p-5 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-lg font-extrabold">
              {(draft.fullName || 'A').charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold">{draft.fullName || 'Thevalingam Aravinth'}</h2>
                <span className="text-[11px] font-mono bg-white/20 px-2 py-0.5 rounded-full">
                  @{draft.username || 'Aravinth'}
                </span>
              </div>
              <p className="text-xs text-white/90">{draft.role}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleModalClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-[#ece8f7] bg-[#f7f5fd] px-5 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('details')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-2xl border-b-2 flex items-center gap-1.5 transition ${
              activeSubTab === 'details'
                ? 'border-[#635bff] text-[#4f40c7] bg-white'
                : 'border-transparent text-[#6f6b8a] hover:text-[#1e1b33]'
            }`}
          >
            <User className="w-3.5 h-3.5" /> Personal Details
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('documents')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-2xl border-b-2 flex items-center gap-1.5 transition ${
              activeSubTab === 'documents'
                ? 'border-[#635bff] text-[#4f40c7] bg-white'
                : 'border-transparent text-[#6f6b8a] hover:text-[#1e1b33]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Safe Folders ({docsList.length})
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          {activeSubTab === 'details' ? (
            <form onSubmit={handleSaveDetails} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#2b2742] mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#8a86a4] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={draft.fullName}
                      onChange={(e) => setDraft((d) => ({ ...d, fullName: e.target.value }))}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#e4e0f4] bg-[#faf9fe] font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2b2742] mb-1">Username</label>
                  <input
                    type="text"
                    value={draft.username}
                    onChange={(e) => setDraft((d) => ({ ...d, username: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#e4e0f4] bg-[#faf9fe] font-mono font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2b2742] mb-1">Job Role</label>
                  <div className="relative">
                    <Briefcase className="w-4 h-4 text-[#8a86a4] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={draft.role}
                      onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#e4e0f4] bg-[#faf9fe]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2b2742] mb-1">Location</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#8a86a4] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={draft.location}
                      onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#e4e0f4] bg-[#faf9fe]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2b2742] mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#8a86a4] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={draft.phone}
                      onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
                      placeholder="+94 7X XXX XXXX"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#e4e0f4] bg-[#faf9fe]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2b2742] mb-1">Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8a86a4] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={draft.email}
                      onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
                      placeholder="your@email.com"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#e4e0f4] bg-[#faf9fe]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2b2742] mb-1">Profile Notes</label>
                <textarea
                  rows={3}
                  value={draft.bio}
                  onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
                  className="w-full p-3 text-xs rounded-xl border border-[#e4e0f4] bg-[#faf9fe]"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#f1eff8]">
                <span className="text-[11px] text-[#176b51] font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#2bb686]" /> Saved locally & synced to cloud
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleModalClose}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6f6b8a] hover:bg-[#f4f2fc]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-[#635bff] text-white hover:bg-[#5249f0] flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Save Profile
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {!vaultUnlocked ? (
                <form
                  onSubmit={handleUnlockVault}
                  className="p-4 rounded-2xl bg-[#fff8eb] border border-[#f5d8a2] space-y-3"
                >
                  <div className="flex items-center gap-2 text-[#8f5809] font-extrabold text-xs">
                    <Lock className="w-4 h-4" />
                    <span>Vault Locked — Enter Passphrase to Decrypt in Memory</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={vaultPassphrase}
                      onChange={(e) => setVaultPassphrase(e.target.value)}
                      placeholder="Enter vault passphrase (never saved in localStorage)"
                      className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#ebd09c] bg-white"
                    />
                    <button
                      type="submit"
                      disabled={vaultBusy}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-[#d98a22] text-white hover:bg-[#bf7615] disabled:opacity-50"
                    >
                      {vaultBusy ? 'Unlocking...' : 'Unlock Vault'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#ebfaf4] border border-[#bcead7] text-xs">
                  <span className="text-[#176b51] font-bold flex items-center gap-1.5">
                    <Unlock className="w-4 h-4" /> Unlocked in memory (AES-256-GCM)
                  </span>
                  <button
                    type="button"
                    onClick={lockVaultInMemory}
                    className="px-3 py-1 rounded-xl bg-white border border-[#9fdcc2] text-[#176b51] font-bold hover:bg-[#dff5ec]"
                  >
                    Lock Vault
                  </button>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-[#f7f5fd] border border-[#e7e2f8] space-y-3">
                <p className="text-xs font-extrabold text-[#1e1b33]">Upload Encrypted Document into Folder</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="Document name (e.g., NIC / OUSL / Gold Loan)"
                    className="px-3 py-2 text-xs rounded-xl border border-[#e4e0f4] bg-white"
                  />
                  <select
                    value={selectedFolder}
                    onChange={(e) => setSelectedFolder(e.target.value)}
                    className="px-3 py-2 text-xs rounded-xl border border-[#e4e0f4] bg-white font-semibold text-[#4c4866]"
                  >
                    {DOC_FOLDERS.map((fld) => (
                      <option key={fld} value={fld}>
                        Folder: {fld}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#6f6b8a]">Max file size: 1.5 MB • AES-GCM envelope</span>
                  <button
                    type="button"
                    disabled={!vaultUnlocked}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#635bff] text-white hover:bg-[#5249f0] disabled:bg-[#d8d4ea] transition"
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload to {selectedFolder}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['All', ...DOC_FOLDERS].map((fld) => {
                  const count =
                    fld === 'All'
                      ? docsList.length
                      : docsList.filter((d) => (d.folder || 'Personal') === fld).length;
                  const active = viewFolderFilter === fld;
                  return (
                    <button
                      key={fld}
                      type="button"
                      onClick={() => setViewFolderFilter(fld)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
                        active
                          ? 'bg-[#635bff] text-white border-[#635bff]'
                          : 'bg-white text-[#4c4866] border-[#e4e0f4] hover:bg-[#f7f5fd]'
                      }`}
                    >
                      <Folder className="w-3.5 h-3.5" />
                      <span>{fld}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                          active ? 'bg-white/20' : 'bg-[#f4f2fc]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                {filteredDocs.length === 0 ? (
                  <div className="text-center py-8 text-xs text-[#8a86a4] border border-dashed border-[#dfd9f2] rounded-2xl">
                    No documents in "{viewFolderFilter}" folder yet.
                  </div>
                ) : (
                  filteredDocs.map((item) => {
                    const usableUrl = decryptedMap[item.id] || (!item.encryptedEnvelope ? item.dataUrl : '');
                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl border border-[#e7e2f8] bg-white flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ece8ff] text-[#4f40c7] border border-[#d6cfff]">
                              {item.folder || 'Personal'}
                            </span>
                            <span className="text-[11px] text-[#8a86a4]">
                              {item.fileSizeKb} KB • {item.uploadedAt}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-[#1e1b33] truncate mt-0.5">{item.title}</p>
                          <p className="text-[11px] text-[#6f6b8a] truncate">{item.fileName}</p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {usableUrl && (
                            <a
                              href={usableUrl}
                              download={item.fileName || `${item.title}.pdf`}
                              className="p-2 rounded-xl bg-[#f4f2fc] hover:bg-[#e8e3fa] text-[#4c4866] transition"
                              title="Download Document"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteDoc(item.id)}
                            className="p-2 rounded-xl bg-[#fff0f3] hover:bg-[#ffe1e7] text-[#c43452] transition"
                            title="Delete Document"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

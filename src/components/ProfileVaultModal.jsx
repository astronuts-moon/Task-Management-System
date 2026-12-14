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
} from 'lucide-react';

const DOC_FOLDERS = ['Personal', 'Study', 'Work', 'Family'];

const DEFAULT_PROFILE = {
  fullName: 'Thevalingam Aravinth',
  username: 'Aravinth',
  role: 'Software engineer | Gold loan executive',
  location: '88A, Vivehanadar street, Kanguveli , Muthur , Trincomalee',
  phone: '',
  email: '',
  bio: 'Software engineer and Gold loan executive (OUSL BSE student).',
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
  const [activeSubTab, setActiveSubTab] = useState('details'); // 'details' | 'documents'
  const [selectedFolder, setSelectedFolder] = useState('Personal');
  const [viewFolderFilter, setViewFolderFilter] = useState('All');
  const [draft, setDraft] = useState(() => ({
    ...DEFAULT_PROFILE,
    ...(profile || {}),
    username: tmsUsername || profile?.username || 'Aravinth',
    email: googleUser?.email || profile?.email || '',
  }));
  const [docTitle, setDocTitle] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setDraft({
        ...DEFAULT_PROFILE,
        ...(profile || {}),
        username: tmsUsername || profile?.username || 'Aravinth',
        location: profile?.location || DEFAULT_PROFILE.location,
        role: profile?.role || DEFAULT_PROFILE.role,
        email: googleUser?.email || profile?.email || '',
        documents: Array.isArray(profile?.documents) ? profile.documents : [],
      });
    }
  }, [open, profile, tmsUsername, googleUser]);

  if (!open) return null;

  const handleSaveDetails = (e) => {
    e.preventDefault();
    setProfile((prev) => ({
      ...DEFAULT_PROFILE,
      ...(prev || {}),
      ...draft,
      documents: Array.isArray(prev?.documents) ? prev.documents : draft.documents,
    }));
    showToast('Profile details saved!');
    onClose();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1.5 * 1024 * 1024) {
      showToast('File size 1.5 MB-ku kuraivaa irukkanum (smaller PDF/image select pannunga).');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const folderToSave = DOC_FOLDERS.includes(selectedFolder) ? selectedFolder : 'Personal';
      const newDoc = {
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: docTitle.trim() || file.name,
        fileName: file.name,
        fileType: file.type || 'application/octet-stream',
        fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
        folder: folderToSave,
        uploadedAt: new Date().toISOString().slice(0, 10),
        dataUrl: ev.target.result,
      };

      setProfile((prev) => {
        const base = { ...DEFAULT_PROFILE, ...(prev || {}), ...draft };
        const updatedDocs = [newDoc, ...(Array.isArray(base.documents) ? base.documents : [])];
        setDraft((d) => ({ ...d, documents: updatedDocs }));
        return { ...base, documents: updatedDocs };
      });

      setDocTitle('');
      showToast(`Saved to "${folderToSave}" folder: ${newDoc.title}`);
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
    showToast('Document removed.');
  };

  const docsList = Array.isArray(draft.documents) ? draft.documents : [];
  const filteredDocs =
    viewFolderFilter === 'All'
      ? docsList
      : docsList.filter((item) => (item.folder || 'Personal') === viewFolderFilter);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-emerald-800 p-5 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-lg font-extrabold">
              {(draft.fullName || 'A').charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold">{draft.fullName || 'Thevalingam Aravinth'}</h2>
                <span className="text-[11px] font-mono bg-white/15 px-2 py-0.5 rounded-full">
                  @{draft.username || 'Aravinth'}
                </span>
              </div>
              <p className="text-xs text-indigo-200">{draft.role}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-slate-200 bg-slate-50 px-5 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('details')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-xl border-b-2 flex items-center gap-1.5 transition ${
              activeSubTab === 'details'
                ? 'border-indigo-600 text-indigo-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="w-3.5 h-3.5" /> Personal Details
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('documents')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-xl border-b-2 flex items-center gap-1.5 transition ${
              activeSubTab === 'documents'
                ? 'border-indigo-600 text-indigo-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={draft.fullName}
                      onChange={(e) => setDraft((d) => ({ ...d, fullName: e.target.value }))}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Username</label>
                  <input
                    type="text"
                    value={draft.username}
                    onChange={(e) => setDraft((d) => ({ ...d, username: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 font-mono font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Job Role</label>
                  <div className="relative">
                    <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={draft.role}
                      onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={draft.location}
                      onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={draft.phone}
                      onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
                      placeholder="+94 7X XXX XXXX"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={draft.email}
                      onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
                      placeholder="your@email.com"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Profile Notes</label>
                <textarea
                  rows={3}
                  value={draft.bio}
                  onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
                  className="w-full p-3 text-xs rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" /> Saved locally & synced to cloud
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Save Profile
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-xs font-extrabold text-slate-800">Upload Document into Folder</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="Document name (e.g., NIC / OUSL / Gold Loan)"
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  />
                  <select
                    value={selectedFolder}
                    onChange={(e) => setSelectedFolder(e.target.value)}
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-semibold text-slate-700"
                  >
                    {DOC_FOLDERS.map((fld) => (
                      <option key={fld} value={fld}>
                        Folder: {fld}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">Max file size: 1.5 MB • Stored safely</span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition"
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
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Folder className="w-3.5 h-3.5" />
                      <span>{fld}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${active ? 'bg-white/20' : 'bg-slate-100'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                {filteredDocs.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                    No documents in "{viewFolderFilter}" folder yet.
                  </div>
                ) : (
                  filteredDocs.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {item.folder || 'Personal'}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {item.fileSizeKb} KB • {item.uploadedAt}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-800 truncate mt-0.5">{item.title}</p>
                        <p className="text-[11px] text-slate-500 truncate">{item.fileName}</p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.dataUrl && (
                          <a
                            href={item.dataUrl}
                            download={item.fileName || `${item.title}.pdf`}
                            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                            title="Download Document"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteDoc(item.id)}
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition"
                          title="Delete Document"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
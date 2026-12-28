import React, { useState } from 'react';
import { Sparkles, Calendar, Clock, MapPin, Save } from 'lucide-react';

const DEFAULT_BIRTH_META = {
  name: 'Thevalingam Aravinth',
  dob: '1998-01-20',
  birthTime: '12:30',
  place: 'Muttur, Trincomalee, Sri Lanka',
  notes: 'Focus on career milestones, steady recovery targets, and academic consistency.',
};

export default function AstrologyPanchangamTab({
  birthMeta,
  onSaveBirthMeta,
  panchangamNotes = [],
}) {
  const [form, setForm] = useState(() => ({
    ...DEFAULT_BIRTH_META,
    ...(birthMeta || {}),
  }));
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    onSaveBirthMeta?.(form);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#f1eaff] text-[#5e38b8] flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#1e1b33]">Jathagam & Panchangam</h2>
            <p className="text-xs text-[#6f6b8a]">Birth chart details, daily muhurtham notes & reflections</p>
          </div>
        </div>
        {savedBanner && (
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#dff5ec] text-[#176b51]">
            Saved
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="rounded-3xl border border-[#e7e2f8] bg-[#faf9fe] p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white p-3.5 rounded-2xl border border-[#e7e2f8]">
            <label className="text-[11px] font-bold text-[#6f6b8a] block mb-1">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full text-xs font-bold text-[#1e1b33] bg-[#faf9fe] px-2.5 py-2 rounded-xl border border-[#e4e0f4]"
            />
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-[#e7e2f8]">
            <label className="text-[11px] font-bold text-[#6f6b8a] mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-[#635bff]" /> Date of Birth
            </label>
            <input
              type="date"
              value={form.dob}
              onChange={(e) => setForm((f) => ({ ...f, dob: e.target.value }))}
              className="w-full text-xs font-bold text-[#1e1b33] bg-[#faf9fe] px-2.5 py-2 rounded-xl border border-[#e4e0f4]"
            />
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-[#e7e2f8]">
            <label className="text-[11px] font-bold text-[#6f6b8a] mb-1 flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#2bb686]" /> Birth Time
            </label>
            <input
              type="time"
              value={form.birthTime}
              onChange={(e) => setForm((f) => ({ ...f, birthTime: e.target.value }))}
              className="w-full text-xs font-bold text-[#1e1b33] bg-[#faf9fe] px-2.5 py-2 rounded-xl border border-[#e4e0f4]"
            />
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-[#e7e2f8]">
            <label className="text-[11px] font-bold text-[#6f6b8a] mb-1 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#e04868]" /> Birthplace
            </label>
            <input
              type="text"
              value={form.place}
              onChange={(e) => setForm((f) => ({ ...f, place: e.target.value }))}
              className="w-full text-xs font-bold text-[#1e1b33] bg-[#faf9fe] px-2.5 py-2 rounded-xl border border-[#e4e0f4]"
            />
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-[#e7e2f8]">
          <label className="text-[11px] font-bold text-[#6f6b8a] block mb-1">Chart & Panchangam Notes</label>
          <textarea
            rows={3}
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            className="w-full text-xs text-[#1e1b33] bg-[#faf9fe] p-2.5 rounded-xl border border-[#e4e0f4]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#635bff] hover:bg-[#5249f0] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> Save Birth Details
          </button>
        </div>
      </form>

      {panchangamNotes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {panchangamNotes.map((entry, i) => (
            <div key={entry.id || i} className="rounded-2xl border border-[#ebe7f5] bg-white p-4">
              <p className="text-xs font-extrabold text-[#1e1b33]">{entry.title || `Note ${i + 1}`}</p>
              <p className="text-xs text-[#6f6b8a] mt-1">{entry.detail || entry.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

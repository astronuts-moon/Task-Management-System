import React, { useState } from 'react';
import { Sparkles, Compass, Heart, Calendar, Plus, RefreshCw } from 'lucide-react';

export default function AstrologyPanchangamTab({
  aiProvider = 'gemini',
  aiApiKey = '',
  showToast = () => {},
  onAddWeeklyTodo = () => {},
  syncPayload = null,
  onSaveSyncPayload = () => {},
}) {
  const [birthDate, setBirthDate] = useState(syncPayload?.birthDate || '1998-01-20');
  const [birthTime, setBirthTime] = useState(syncPayload?.birthTime || '');
  const [birthPlace, setBirthPlace] = useState(syncPayload?.birthPlace || 'Trincomalee, Sri Lanka');
  const [focusTopic, setFocusTopic] = useState(syncPayload?.focusTopic || 'Career & Stability');
  const [notes, setNotes] = useState(syncPayload?.notes || '');
  const [todoIdea, setTodoIdea] = useState('');
  const [reading, setReading] = useState(syncPayload?.reading || '');
  const [loading, setLoading] = useState(false);

  const handleSaveDetails = (e) => {
    e.preventDefault();
    const payload = {
      birthDate,
      birthTime,
      birthPlace,
      focusTopic,
      notes,
      reading,
      updatedAt: new Date().toISOString(),
    };
    onSaveSyncPayload(payload);
    showToast('Jathagam & Panchangam details saved!');
  };

  const handleGenerateGuidance = async () => {
    if (!aiApiKey.trim()) {
      showToast('Set your AI API key in AIRA drawer first to generate guidance.');
      return;
    }
    setLoading(true);
    try {
      const prompt = `Provide a calm, practical, encouraging Panchangam & reflection note for:
- Birth Date: ${birthDate}
- Birth Time: ${birthTime || 'Not specified'}
- Place: ${birthPlace}
- Focus Area: ${focusTopic}
- User Notes: ${notes || 'None'}
Keep it concise, grounded, and actionable with 3 short bullet points.`;

      let reply = '';
      if (aiProvider === 'gemini') {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
            aiApiKey.trim()
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.6 },
            }),
          }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || 'Gemini request failed');
        reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response received.';
      } else {
        const endpoint =
          aiProvider === 'groq'
            ? 'https://api.groq.com/openai/v1/chat/completions'
            : 'https://api.openai.com/v1/chat/completions';
        const model = aiProvider === 'groq' ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini';

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${aiApiKey.trim()}`,
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.6,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || 'AI request failed');
        reply = data?.choices?.[0]?.message?.content || 'No response received.';
      }

      setReading(reply);
      onSaveSyncPayload({
        birthDate,
        birthTime,
        birthPlace,
        focusTopic,
        notes,
        reading: reply,
        updatedAt: new Date().toISOString(),
      });
      showToast('Guidance generated!');
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddActionToPlanner = (e) => {
    e.preventDefault();
    if (!todoIdea.trim()) return;
    onAddWeeklyTodo(todoIdea.trim());
    setTodoIdea('');
    showToast('Added to today’s Weekly To-Do!');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Jathagam & Panchangam Reflection
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Store your birth/chart notes, sync across devices, and turn key takeaways into weekly action items
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 self-start sm:self-auto">
          <Calendar className="w-3.5 h-3.5" />
          {new Date().toLocaleDateString('en-CA')}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveDetails}
          className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4"
        >
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Compass className="w-4 h-4 text-indigo-600" />
            Chart & Context Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Birth Date</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Birth Time (Optional)</label>
              <input
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Birth / Current Place</label>
              <input
                type="text"
                value={birthPlace}
                onChange={(e) => setBirthPlace(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Focus Area</label>
              <select
                value={focusTopic}
                onChange={(e) => setFocusTopic(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white"
              >
                <option value="Career & Stability">Career & Stability</option>
                <option value="Studies & Focus">Studies & Focus</option>
                <option value="Relationships & Clarity">Relationships & Clarity</option>
                <option value="Daily Routine & Calm">Daily Routine & Calm</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Kiraka Nilai / Chart Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any planetary positions, transit notes, or personal reflections..."
              className="w-full p-3 text-xs rounded-xl border border-slate-200"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition"
            >
              Save Details
            </button>
            <button
              type="button"
              onClick={handleGenerateGuidance}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Generating...' : 'Generate Guidance'}
            </button>
          </div>
        </form>

        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-500" />
              Reflection & Guidance Output
            </h3>
            {reading ? (
              <div className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                {reading}
              </div>
            ) : (
              <p className="text-xs text-slate-400 bg-slate-50 p-4 rounded-xl border border-dashed border-slate-200">
                Save your notes or click <strong>Generate Guidance</strong> to view structured reflection points here.
              </p>
            )}
          </div>

          <form
            onSubmit={handleAddActionToPlanner}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-900">Push Action Item to Today’s Weekly To-Do</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={todoIdea}
                onChange={(e) => setTodoIdea(e.target.value)}
                placeholder="e.g., Review weekly budget & stay calm on follow-ups"
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
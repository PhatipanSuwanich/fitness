import { useState } from 'react';
import { Check, ChevronDown, Plus, Sparkles, X } from 'lucide-react';
import type { Exercise, WorkoutDay } from '@/entities/exercise';
import { showToast } from '@/shared';

interface AddExerciseModalProps {
  open: boolean;
  day: WorkoutDay;
  suggestedExercises?: Exercise[];
  existingExerciseIds?: string[];
  onClose: () => void;
  onSave: (exercise: Exercise) => Promise<void>;
}

export function AddExerciseModal({
  open,
  day,
  suggestedExercises = [],
  existingExerciseIds = [],
  onClose,
  onSave,
}: AddExerciseModalProps) {
  const [name, setName] = useState('');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('10-12');
  const [rest, setRest] = useState('60');
  const [badge, setBadge] = useState('ปานกลาง');
  const [technique, setTechnique] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [addingPresetId, setAddingPresetId] = useState<string | null>(null);
  const [presetsOpen, setPresetsOpen] = useState(false);

  if (!open) return null;

  const existingSet = new Set(existingExerciseIds);

  const handleAddSuggested = async (preset: Exercise) => {
    if (existingSet.has(preset.id) || submitting || addingPresetId) return;

    const { hidden: _hidden, ...restPreset } = preset;
    const restoredExercise: Exercise = {
      ...restPreset,
      day,
      isCustom: true,
      createdAt: Date.now(),
    };

    try {
      setAddingPresetId(preset.id);
      await onSave(restoredExercise);
      showToast(`เพิ่มท่า "${preset.name}" เรียบร้อยแล้ว`);
      onClose();
    } finally {
      setAddingPresetId(null);
    }
  };

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      showToast('กรุณาระบุชื่อท่าฝึกก่อนครับ');
      return;
    }

    const defaultSets = Math.max(1, Math.min(10, parseInt(sets, 10) || 3));
    const restSec = Math.max(15, Math.min(300, parseInt(rest, 10) || 60));
    const parsedDefaultReps = parseInt(reps, 10) || 12;

    const newExercise: Exercise = {
      id: `custom_${day}_${Date.now()}`,
      day,
      name: trimmed,
      defaultSets,
      repsTarget: `${reps.trim() || '10-12'} ครั้ง`,
      defaultReps: parsedDefaultReps,
      restSec,
      badge: badge.trim() || 'ปานกลาง',
      badgeStyle: 'bg-slate-700/60 text-slate-200 border-slate-600',
      muscleLabel: badge.trim() || 'เฉพาะจุด',
      actionLabel: 'ออกแรงโฟกัส',
      anim: 'custom',
      technique:
        technique.trim() || 'โฟกัสจังหวะต้านช้าๆ 2 วิ และบีบกล้ามเนื้อเป้าหมายให้เต็มที่',
      ...(youtubeUrl.trim() ? { youtubeUrl: youtubeUrl.trim() } : {}),
      isCustom: true,
      createdAt: Date.now(),
    };

    try {
      setSubmitting(true);
      await onSave(newExercise);
      setName('');
      setSets('3');
      setReps('10-12');
      setRest('60');
      setBadge('ปานกลาง');
      setTechnique('');
      setYoutubeUrl('');
      showToast('เพิ่มท่าฝึกใหม่เรียบร้อยแล้ว');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto glass-card border border-slate-700 rounded-3xl p-5 shadow-2xl space-y-4 animate-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-extrabold text-white">
            เพิ่มท่าฝึกใหม่ (<span className="accent-text uppercase">{day}</span>)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {suggestedExercises.length > 0 && (
          <div className="space-y-2">
            <div className="rounded-2xl bg-slate-950/75 border border-slate-700/80 overflow-hidden">
              <button
                type="button"
                aria-expanded={presetsOpen}
                onClick={() => setPresetsOpen((prev) => !prev)}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-slate-900/70 transition"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="w-3.5 h-3.5 accent-text shrink-0" />
                  <span className="text-xs font-bold text-slate-200 truncate">
                    ท่าแนะนำ (มีแอนิเมชันพร้อมใช้)
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300 shrink-0">
                    {suggestedExercises.length} ท่า
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    presetsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {presetsOpen && (
                <div className="px-2.5 pb-2.5 pt-1 space-y-2 border-t border-slate-800/80">
                  {suggestedExercises.map((preset) => {
                    const alreadyAdded = existingSet.has(preset.id);
                    const isAdding = addingPresetId === preset.id;
                    return (
                      <div
                        key={preset.id}
                        className="flex items-center justify-between gap-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{preset.name}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                            {preset.muscleLabel} • {preset.defaultSets} เซต × {preset.repsTarget}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={alreadyAdded || isAdding || submitting}
                          onClick={() => void handleAddSuggested(preset)}
                          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                            alreadyAdded
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 cursor-default'
                              : 'accent-bg text-white shadow active:scale-95 disabled:opacity-60'
                          }`}
                        >
                          {alreadyAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>เพิ่มแล้ว</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>{isAdding ? 'กำลังเพิ่ม...' : 'เพิ่ม'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <div className="h-px flex-1 bg-slate-800" />
              <span className="text-[11px] font-semibold text-slate-500">
                หรือสร้างท่าฝึกใหม่เอง
              </span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>
          </div>
        )}

        <div className="space-y-3 text-sm">
          <div>
            <label className="block text-xs text-slate-400 mb-1">ชื่อท่าฝึก *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น Dumbbell Incline Fly"
              className="w-full bg-slate-950/85 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs text-slate-400 mb-1">จำนวนเซต</label>
              <input
                type="number"
                value={sets}
                onChange={(e) => setSets(e.target.value)}
                min={1}
                max={10}
                inputMode="numeric"
                className="w-full bg-slate-950/85 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm text-center tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">เป้าหมายครั้ง</label>
              <input
                type="text"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                className="w-full bg-slate-950/85 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm text-center"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">พัก (วิ)</label>
              <input
                type="number"
                value={rest}
                onChange={(e) => setRest(e.target.value)}
                min={15}
                max={300}
                step={15}
                inputMode="numeric"
                className="w-full bg-slate-950/85 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm text-center tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">ระดับ / กล้ามเนื้อเป้าหมาย</label>
            <input
              type="text"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="เช่น หนัก / ปานกลาง / เบา เน้นรอบ"
              className="w-full bg-slate-950/85 border border-slate-700 rounded-xl px-3.5 py-2 text-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">คิวเทคนิค</label>
            <textarea
              rows={2}
              value={technique}
              onChange={(e) => setTechnique(e.target.value)}
              placeholder="ระบุโฟกัสกล้ามเนื้อหรือมุมที่ต้องการ..."
              className="w-full bg-slate-950/85 border border-slate-700 rounded-xl px-3.5 py-2 text-white text-sm resize-none"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              ลิงก์คลิป YouTube สั้นๆ (ไม่บังคับ)
            </label>
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://youtube.com/shorts/... (เว้นว่างจะค้นหาให้อัตโนมัติ)"
              className="w-full bg-slate-950/85 border border-slate-700 rounded-xl px-3.5 py-2 text-white text-sm focus:outline-none focus:border-slate-400"
            />
          </div>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-sm"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleSubmit()}
            className="flex-1 py-2.5 rounded-xl accent-bg text-white font-extrabold text-sm shadow-lg disabled:opacity-60"
          >
            {submitting ? 'กำลังบันทึก...' : 'บันทึกท่าใหม่'}
          </button>
        </div>
      </div>
    </div>
  );
}

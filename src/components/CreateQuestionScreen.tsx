import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Lock,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { getRandomIdea } from '../data/ideas';
import type {
  CreatedQuestion,
  GameTheme,
  Player,
  QuestionIdea,
  QuestionOption,
  TurnTwist,
} from '../types/game';
import { sound } from '../utils/sound';

interface CreateQuestionScreenProps {
  starPlayer: Player;
  theme: GameTheme;
  twist: TurnTwist | null;
  roundNumber: number;
  totalRounds: number;
  turnNumber: number;
  totalTurns: number;
  onSubmitQuestion: (question: CreatedQuestion) => void;
}

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 6;

function makeOption(seed: number): QuestionOption {
  return { id: `opt-${Date.now()}-${seed}-${Math.random().toString(36).slice(2, 6)}`, text: '' };
}

export function CreateQuestionScreen({
  starPlayer,
  theme,
  twist,
  roundNumber,
  totalRounds,
  turnNumber,
  totalTurns,
  onSubmitQuestion,
}: CreateQuestionScreenProps) {
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState<QuestionOption[]>(() => [
    makeOption(1),
    makeOption(2),
    makeOption(3),
  ]);
  const [correctOptionId, setCorrectOptionId] = useState<string>('');
  const [errors, setErrors] = useState<string[]>([]);
  const [idea, setIdea] = useState<QuestionIdea | null>(null);

  const handleAddOption = () => {
    if (options.length >= MAX_OPTIONS) return;
    sound.playTap();
    setOptions((prev) => [...prev, makeOption(prev.length + 1)]);
    setErrors([]);
  };

  const handleRemoveOption = (id: string) => {
    if (options.length <= MIN_OPTIONS) return;
    sound.playTap();
    setOptions((prev) => prev.filter((opt) => opt.id !== id));
    if (correctOptionId === id) {
      setCorrectOptionId('');
    }
    setErrors([]);
  };

  const handleOptionTextChange = (id: string, value: string) => {
    setOptions((prev) => prev.map((opt) => (opt.id === id ? { ...opt, text: value } : opt)));
    setErrors([]);
  };

  const handleShowIdea = () => {
    sound.playTap();
    setIdea((prev) => getRandomIdea(theme, prev?.id));
  };

  const handleUseIdeaQuestion = (selectedIdea: QuestionIdea) => {
    sound.playSelect();
    setQuestionText(selectedIdea.question);
    setErrors([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors: string[] = [];

    const trimmedQuestion = questionText.trim();
    if (!trimmedQuestion) {
      validationErrors.push('Pertanyaan tidak boleh kosong.');
    }

    const trimmedOptions = options.map((opt) => ({
      ...opt,
      text: opt.text.trim(),
    }));

    const emptyIndices = trimmedOptions
      .map((opt, idx) => (opt.text.length === 0 ? idx + 1 : -1))
      .filter((num) => num !== -1);

    if (emptyIndices.length > 0) {
      validationErrors.push(
        `Opsi nomor ${emptyIndices.join(', ')} tidak boleh kosong.`,
      );
    }

    // Check duplicate options (case-insensitive)
    const seen = new Map<string, number>();
    const duplicateTexts = new Set<string>();
    trimmedOptions.forEach((opt) => {
      if (!opt.text) return;
      const key = opt.text.toLowerCase();
      if (seen.has(key)) {
        duplicateTexts.add(opt.text);
      } else {
        seen.set(key, 1);
      }
    });

    if (duplicateTexts.size > 0) {
      validationErrors.push(
        `Ada pilihan jawaban yang duplikat: "${Array.from(duplicateTexts).join('", "')}". Setiap opsi harus berbeda.`,
      );
    }

    if (!correctOptionId || !trimmedOptions.some((opt) => opt.id === correctOptionId)) {
      validationErrors.push(
        'Pilih satu opsi sebagai jawaban yang benar dengan tombol bulat (radio) di samping opsi.',
      );
    }

    if (validationErrors.length > 0) {
      sound.playTap();
      setErrors(validationErrors);
      return;
    }

    sound.playSelect();
    onSubmitQuestion({
      id: `q-${Date.now()}`,
      text: trimmedQuestion,
      options: trimmedOptions,
      correctOptionId,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 animate-pop-in">
      {/* Star Identity Header */}
      <div className="rounded-3xl bg-gradient-to-r from-amber-400 via-pink-500 to-rose-500 p-4 text-white shadow-lg shadow-pink-200/70">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/25 text-2xl backdrop-blur-sm">
              {starPlayer.avatar}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white/90">
                <Star className="h-3.5 w-3.5 fill-amber-200 text-amber-200" />
                <span>
                  Putaran {roundNumber}/{totalRounds} • Giliran {turnNumber}/{totalTurns}
                </span>
              </div>
              <h1 className="truncate text-lg font-bold leading-tight">
                {starPlayer.name} — Buat Pertanyaan!
              </h1>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold backdrop-blur-sm">
            🤫 Rahasia
          </span>
        </div>
      </div>

      {/* Mystery Twist Banner */}
      {twist && (
        <div className="flex items-center gap-3 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-pink-50 to-fuchsia-50 px-4 py-3 shadow-sm">
          <span className="text-2xl shrink-0">{twist.emoji}</span>
          <div>
            <p className="text-xs font-extrabold text-amber-800">{twist.title}</p>
            <p className="text-xs text-slate-600">{twist.description}</p>
          </div>
        </div>
      )}

      {/* Main Creator Card */}
      <div className="rounded-3xl bg-white/95 backdrop-blur-md border-2 border-pink-100 p-5 shadow-xl shadow-pink-100/60 space-y-5">
        {/* Question Input + Butuh ide? */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="star-question-input" className="text-sm font-bold text-slate-900">
              Pertanyaan Tentang Dirimu
            </label>
            <button
              type="button"
              onClick={handleShowIdea}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-900 hover:bg-amber-200 active:scale-95 transition"
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
              <span>Butuh ide?</span>
            </button>
          </div>

          <textarea
            id="star-question-input"
            rows={2}
            value={questionText}
            onChange={(e) => {
              setQuestionText(e.target.value);
              setErrors([]);
            }}
            placeholder='Contoh: "Makanan favoritku apa?" atau "Hal paling bikin aku baper?"'
            className="w-full rounded-2xl border-2 border-pink-100 bg-pink-50/40 px-4 py-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-pink-400 focus:bg-white focus:outline-none transition"
          />

          {/* Random Idea Inspiration Box */}
          {idea && (
            <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-pink-50/70 p-3.5 space-y-2 animate-pop-in">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                    💡 Inspirasi • {idea.category}
                  </span>
                  <span className="text-[11px] text-slate-500">(opsional)</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleShowIdea}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-bold text-amber-800 border border-amber-200 hover:bg-amber-100 transition"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Ide lain
                  </button>
                  <button
                    type="button"
                    onClick={() => setIdea(null)}
                    aria-label="Tutup ide"
                    className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-sm font-bold text-slate-800">&ldquo;{idea.question}&rdquo;</p>
              <div className="flex flex-wrap gap-1.5">
                {idea.sampleOptions.map((sample, i) => (
                  <span
                    key={i}
                    className="rounded-lg bg-white/90 border border-amber-100 px-2 py-0.5 text-[11px] text-slate-600"
                  >
                    {sample}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleUseIdeaQuestion(idea)}
                className="text-xs font-extrabold text-pink-600 hover:text-pink-700 underline underline-offset-2"
              >
                Salin kalimat pertanyaan ini ke kotak →
              </button>
            </div>
          )}
        </div>

        {/* Answer Options Builder (2–6) with Radio Button for Correct Answer */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Pilihan Jawaban ({options.length}/{MAX_OPTIONS})
              </h2>
              <p className="text-xs text-slate-500">
                Tandai <strong>1 jawaban benar</strong> pakai lingkaran di sebelah kiri. Urutan akan diacak otomatis saat ditebak!
              </p>
            </div>
          </div>

          <fieldset className="space-y-2.5">
            <legend className="sr-only">Pilih satu opsi sebagai jawaban yang benar</legend>
            {options.map((opt, index) => {
              const isCorrect = correctOptionId === opt.id;
              return (
                <div
                  key={opt.id}
                  className={`flex items-center gap-2.5 rounded-2xl border-2 p-2.5 transition ${
                    isCorrect
                      ? 'border-emerald-400 bg-emerald-50/70 shadow-sm'
                      : 'border-pink-100 bg-white hover:border-pink-200'
                  }`}
                >
                  {/* Native radio button with large touch target */}
                  <label className="flex shrink-0 cursor-pointer items-center gap-1.5 pl-1">
                    <input
                      type="radio"
                      name="correct-answer-option"
                      value={opt.id}
                      checked={isCorrect}
                      onChange={() => {
                        sound.playTap();
                        setCorrectOptionId(opt.id);
                        setErrors([]);
                      }}
                      className="h-5 w-5 accent-emerald-600 cursor-pointer"
                      aria-label={`Tandai opsi ${index + 1} sebagai jawaban benar`}
                    />
                  </label>

                  <div className="min-w-0 flex-1">
                    <input
                      type="text"
                      value={opt.text}
                      onChange={(e) => handleOptionTextChange(opt.id, e.target.value)}
                      placeholder={`Opsi ${index + 1}...`}
                      maxLength={80}
                      className="w-full bg-transparent px-1 py-1 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none"
                    />
                    {isCorrect && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 px-1">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Jawaban Benar
                      </span>
                    )}
                  </div>

                  {options.length > MIN_OPTIONS && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(opt.id)}
                      aria-label={`Hapus opsi ${index + 1}`}
                      className="shrink-0 rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </fieldset>

          {options.length < MAX_OPTIONS && (
            <button
              type="button"
              onClick={handleAddOption}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-pink-300 bg-pink-50/50 py-2.5 text-xs font-extrabold text-pink-700 hover:bg-pink-100/70 active:scale-[0.99] transition"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Opsi ({options.length}/{MAX_OPTIONS})</span>
            </button>
          )}
        </div>

        {/* Validation Errors */}
        {errors.length > 0 && (
          <div
            role="alert"
            className="rounded-2xl border-2 border-rose-200 bg-rose-50 p-3.5 space-y-1.5 text-rose-700"
          >
            <div className="flex items-center gap-1.5 text-xs font-extrabold">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>Lengkapi dulu sebelum lanjut:</span>
            </div>
            <ul className="list-disc list-inside text-xs font-semibold space-y-0.5">
              {errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Submit CTA */}
      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 py-4 text-base font-extrabold text-white shadow-lg shadow-pink-300/60 hover:brightness-105 active:scale-[0.98] transition"
      >
        <Lock className="h-4 w-4" />
        <span>Kunci Pertanyaan &amp; Oper HP!</span>
      </button>
    </form>
  );
}

import { useEffect, useRef } from 'react';
import { BookOpen, Heart, Sparkles, Star, Trophy, X } from 'lucide-react';

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ open, onClose }: HowToPlayModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="how-to-play-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const rect = dialog.getBoundingClientRect();
        const outside =
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom;
        if (outside) onClose();
      }}
    >
      <div className="flex max-h-[86dvh] flex-col rounded-3xl bg-white shadow-2xl border-2 border-pink-100 overflow-hidden animate-pop-in">
        <div className="flex items-center justify-between bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5" />
            <h1 id="how-to-play-title" className="text-lg font-bold">
              Cara Main Tebak Aku
            </h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="rounded-xl bg-white/20 p-1.5 hover:bg-white/30 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4 text-sm text-slate-700">
          <div className="rounded-2xl bg-pink-50/80 border border-pink-100 p-4 space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-pink-700">
              <Heart className="h-4 w-4 fill-pink-500 text-pink-500" />
              <span>Alur Pass-and-Play (1 HP)</span>
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-700">
              <li>
                Tambahkan <strong>2–10 pemain</strong> dan pilih jumlah putaran (1 putaran = semua pemain jadi Bintang satu kali).
              </li>
              <li>
                Oper HP ke <strong>Bintang ⭐</strong>. Bintang membuat <strong>pertanyaan sendiri</strong> tentang dirinya dengan <strong>2–6 pilihan jawaban</strong> dan menandai 1 jawaban yang benar.
              </li>
              <li>
                Oper HP ke penebak satu per satu! Urutan pilihan otomatis <strong>diacak</strong> dan tebakan sebelumnya disembunyikan.
              </li>
              <li>
                Setelah semua selesai menebak, jawaban asli dibuka secara dramatis dan poin langsung dihitung!
              </li>
            </ol>
          </div>

          <div className="rounded-2xl bg-amber-50/90 border border-amber-200/80 p-4 space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-800">
              <Trophy className="h-4 w-4 text-amber-600" />
              <span>Sistem Poin</span>
            </div>
            <ul className="space-y-1.5">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-extrabold text-emerald-700">
                  +1
                </span>
                <span>Untuk setiap penebak yang jawabannya <strong>benar</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 rounded-full bg-amber-200 px-2 py-0.5 text-xs font-extrabold text-amber-900">
                  +1
                </span>
                <span>
                  <strong>Bonus kilat</strong> untuk penebak <strong>pertama</strong> yang benar pada giliran itu (total +2!).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 rounded-full bg-fuchsia-100 px-2 py-0.5 text-xs font-extrabold text-fuchsia-700">
                  +1
                </span>
                <span>
                  Untuk <strong>Bintang</strong> kalau minimal <strong>1 orang salah tebak</strong> (tetap misterius!). Kalau semua benar, Bintang dapat <strong>0 poin</strong>.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-violet-50/80 border border-violet-100 p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-violet-700">
              <Sparkles className="h-4 w-4 text-violet-500" />
              <span>Buntu Bikin Pertanyaan?</span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Tekan tombol <strong>&ldquo;Butuh ide?&rdquo;</strong> saat jadi Bintang untuk melihat inspirasi pertanyaan acak — bebas dipakai atau dimodifikasi sesukamu!
            </p>
          </div>
        </div>

        <div className="border-t border-pink-100 bg-pink-50/40 px-5 py-3.5">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 py-3 text-sm font-bold text-white shadow-md shadow-pink-200 hover:brightness-105 active:scale-[0.98] transition"
          >
            <Star className="h-4 w-4 fill-white" />
            Siap Main!
          </button>
        </div>
      </div>
    </dialog>
  );
}

import type { FunnyChallenge, GameTheme } from '../types/game';

export const FUNNY_CHALLENGES: FunnyChallenge[] = [
  {
    id: 'ch-1',
    emoji: '🎤',
    themes: ['couple', 'bestie', 'keluarga'],
    text: 'Puji Juara 1 dengan tulus selama 15 detik penuh tanpa boleh ketawa!',
  },
  {
    id: 'ch-2',
    emoji: '📸',
    themes: ['couple', 'bestie', 'keluarga'],
    text: 'Foto bareng Juara 1 sekarang juga pakai pose paling kocak yang dipilih Juara 1!',
  },
  {
    id: 'ch-3',
    emoji: '💌',
    themes: ['couple'],
    text: 'Tatap mata pasanganmu selama 10 detik lalu ucapkan 3 hal yang paling kamu suka darinya!',
  },
  {
    id: 'ch-4',
    emoji: '🎶',
    themes: ['couple', 'bestie', 'keluarga'],
    text: 'Nyanyikan 1 bait lagu romantis atau dangdut penuh penghayatan ke arah semua pemain!',
  },
  {
    id: 'ch-5',
    emoji: '🎭',
    themes: ['bestie', 'keluarga'],
    text: 'Tirukan gaya khas atau ekspresi salah satu pemain di ruangan ini sampai semua menebak siapa!',
  },
  {
    id: 'ch-6',
    emoji: '🥤',
    themes: ['couple', 'bestie', 'keluarga'],
    text: 'Jadi pelayan baik hati: ambilkan minum atau camilan untuk Juara 1 sekarang!',
  },
  {
    id: 'ch-7',
    emoji: '🗣️',
    themes: ['bestie'],
    text: 'Ceritakan 1 momen paling memalukan tapi lucu yang pernah terjadi sama kamu!',
  },
  {
    id: 'ch-8',
    emoji: '🥰',
    themes: ['couple'],
    text: 'Berikan pelukan hangat 5 detik + janji traktir minuman favorit di kencan berikutnya!',
  },
  {
    id: 'ch-9',
    emoji: '🎬',
    themes: ['couple', 'bestie', 'keluarga'],
    text: 'Ucapkan "Aku paling sayang kalian semua!" dengan gaya dramatis kayak adegan sinetron!',
  },
  {
    id: 'ch-10',
    emoji: '🕺',
    themes: ['bestie', 'keluarga'],
    text: 'Joget bebas penuh semangat selama 10 detik sambil diiringi tepuk tangan pemain lain!',
  },
  {
    id: 'ch-11',
    emoji: '📝',
    themes: ['couple', 'bestie', 'keluarga'],
    text: 'Sebutkan 1 kesan pertama paling jujur saat kamu pertama kali kenal salah satu pemain!',
  },
  {
    id: 'ch-12',
    emoji: '💘',
    themes: ['couple'],
    text: 'Bikin pantun gombal dadakan 2 baris buat pasanganmu — gak boleh mikir lebih dari 10 detik!',
  },
  {
    id: 'ch-13',
    emoji: '👑',
    themes: ['bestie', 'keluarga'],
    text: 'Panggil Juara 1 dengan sebutan "Yang Mulia" sampai 10 menit ke depan!',
  },
  {
    id: 'ch-14',
    emoji: '🤗',
    themes: ['keluarga'],
    text: 'Ucapkan terima kasih spesial buat satu hal kecil ke setiap orang di ruangan ini!',
  },
  {
    id: 'ch-15',
    emoji: '🤣',
    themes: ['bestie'],
    text: 'Lemparkan 1 jokes paling receh yang kamu tahu — kalau gak ada yang ketawa, ulangi lagi!',
  },
  {
    id: 'ch-16',
    emoji: '🎧',
    themes: ['couple', 'bestie'],
    text: 'Sebutkan 1 lagu yang paling menggambarkan suasana hatimu hari ini dan nyanyikan sedikit!',
  },
  {
    id: 'ch-17',
    emoji: '🐱',
    themes: ['couple', 'bestie', 'keluarga'],
    text: 'Ngomong pakai akhiran "meow~" di setiap kalimat selama 2 menit ke depan!',
  },
  {
    id: 'ch-18',
    emoji: '🌟',
    themes: ['keluarga', 'couple'],
    text: 'Pilih 1 pemain dan tebak 1 hal yang menurutmu bikin dia bangga tahun ini!',
  },
];

export function getChallengesForTheme(theme: GameTheme): FunnyChallenge[] {
  if (theme === 'campur') return FUNNY_CHALLENGES;
  const filtered = FUNNY_CHALLENGES.filter((c) => c.themes.includes(theme));
  return filtered.length >= 4 ? filtered : FUNNY_CHALLENGES;
}

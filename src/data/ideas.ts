import type { GameTheme, QuestionIdea } from '../types/game';

export const QUESTION_IDEAS: QuestionIdea[] = [
  {
    id: 'idea-1',
    category: 'Ringan',
    themes: ['couple', 'bestie', 'keluarga'],
    question: 'Makanan favoritku yang paling bikin mood naik apa?',
    sampleOptions: ['Mie ayam bakso', 'Nasi padang', 'Sushi', 'Martabak manis'],
  },
  {
    id: 'idea-2',
    category: 'Ringan',
    themes: ['couple', 'bestie'],
    question: 'Minuman andalanku tiap kali nongkrong di kafe?',
    sampleOptions: ['Es kopi susu', 'Matcha latte', 'Es teh manis', 'Cokelat dingin'],
  },
  {
    id: 'idea-3',
    category: 'Lucu',
    themes: ['couple', 'bestie', 'keluarga'],
    question: 'Kalau lagi ngambek, cara paling ampuh membujukku apa?',
    sampleOptions: ['Belikan makanan enak', 'Peluk & minta maaf', 'Bikin ketawa receh', 'Biarkan tenang dulu'],
  },
  {
    id: 'idea-4',
    category: 'Romantis',
    themes: ['couple'],
    question: 'Love language utamaku yang paling bikin hati meleleh?',
    sampleOptions: ['Kata-kata manis', 'Quality time berdua', 'Tindakan nyata', 'Pelukan hangat'],
  },
  {
    id: 'idea-5',
    category: 'Ringan',
    themes: ['couple', 'bestie', 'keluarga'],
    question: 'Destinasi liburan impianku kalau punya cuti panjang?',
    sampleOptions: ['Pantai santai', 'Kota dingin bersalju', 'Wisata kuliner lokal', 'Staycation vila'],
  },
  {
    id: 'idea-6',
    category: 'Lucu',
    themes: ['couple', 'bestie'],
    question: 'Kebiasaan anehku pas lagi gugup atau salting?',
    sampleOptions: ['Ketawa sendiri', 'Mainin jari/HP', 'Ngomong makin cepat', 'Tiba-tiba diam'],
  },
  {
    id: 'idea-7',
    category: 'Romantis',
    themes: ['couple'],
    question: 'Hal kecil dari pasangan yang paling cepat bikin aku baper?',
    sampleOptions: ['Diingat detail kecilku', 'Dikasih pujian tulus', 'Ditemani tanpa diminta', 'Chat manis mendadak'],
  },
  {
    id: 'idea-8',
    category: 'Lucu',
    themes: ['couple', 'bestie', 'keluarga'],
    question: 'Hal paling bikin aku kesal dalam hitungan detik?',
    sampleOptions: ['Janji ngaret tanpa kabar', 'Chat cuma di-read', 'Batal mendadak', 'Dibohongi hal sepele'],
  },
  {
    id: 'idea-9',
    category: 'Ringan',
    themes: ['couple', 'bestie', 'keluarga'],
    question: 'Kalau weekend kosong total, aku paling suka ngapain?',
    sampleOptions: ['Maraton film/series', 'Tidur seharian', 'Jalan cari jajan', 'Berbenah/hobi di rumah'],
  },
  {
    id: 'idea-10',
    category: 'Romantis',
    themes: ['couple'],
    question: 'Ide kencan impianku yang paling seru menurutku?',
    sampleOptions: ['Road trip dadakan', 'Piknik sore di taman', 'Masak bareng di rumah', 'Makan malam romantis'],
  },
  {
    id: 'idea-11',
    category: 'Lucu',
    themes: ['bestie'],
    question: 'Kalau karaoke bareng geng, aku paling sering jadi tim apa?',
    sampleOptions: ['Rebut mic paling heboh', 'Nyanyi lagu galau', 'Joget jadi backing vocal', 'Duduk manis makan camilan'],
  },
  {
    id: 'idea-12',
    category: 'Dalam',
    themes: ['couple', 'bestie'],
    question: 'Kalau lagi capek banget sama hari yang berat, aku butuh apa?',
    sampleOptions: ['Curhat tanpa diceramahi', 'Pelukan hangat & diam', 'Me-time sendirian dulu', 'Diajak makan enak'],
  },
  {
    id: 'idea-13',
    category: 'Lucu',
    themes: ['bestie', 'couple'],
    question: 'Kelemahan terbesarku soal uang dan belanja?',
    sampleOptions: ['Gak tahan lihat makanan', 'Impulsif barang lucu', 'Gampang traktir orang', 'Alasan self-reward tiap minggu'],
  },
  {
    id: 'idea-14',
    category: 'Dalam',
    themes: ['couple', 'bestie', 'keluarga'],
    question: 'Nilai hidup yang paling penting dan gak bisa kutawar?',
    sampleOptions: ['Kejujuran', 'Kesetiaan', 'Saling menghargai', 'Kebebasan jadi diri sendiri'],
  },
  {
    id: 'idea-15',
    category: 'Romantis',
    themes: ['couple', 'bestie'],
    question: 'Tanda paling jelas kalau aku lagi naksir atau kangen seseorang?',
    sampleOptions: ['Jadi super perhatian', 'Malah salting & jutek', 'Sering godain terus', 'Diam-diam stalking tapi jaim'],
  },
  {
    id: 'idea-16',
    category: 'Ringan',
    themes: ['couple', 'bestie', 'keluarga'],
    question: 'Genre tontonan yang paling sering kupilih?',
    sampleOptions: ['Komedi romantis', 'Thriller / misteri', 'Aksi petualangan', 'Horor bikin teriak'],
  },
  {
    id: 'idea-17',
    category: 'Lucu',
    themes: ['bestie', 'keluarga'],
    question: 'Superpower kocak mana yang paling kuinginkan?',
    sampleOptions: ['Teleportasi anti macet', 'Baca pikiran orang', 'Makan banyak gak gemuk', 'Stop waktu buat tidur'],
  },
  {
    id: 'idea-18',
    category: 'Keluarga',
    themes: ['keluarga'],
    question: 'Masakan rumah yang paling bikin aku kangen kalau lagi jauh?',
    sampleOptions: ['Sop hangat / soto', 'Ayam goreng & sambal', 'Rendang / semur', 'Nasi goreng rumahan'],
  },
  {
    id: 'idea-19',
    category: 'Keluarga',
    themes: ['keluarga'],
    question: 'Momen kumpul keluarga favoritku sepanjang tahun?',
    sampleOptions: ['Makan besar bareng', 'Liburan luar kota bareng', 'Nonton & ngobrol di ruang tamu', 'Masak-masak di dapur bareng'],
  },
  {
    id: 'idea-20',
    category: 'Romantis',
    themes: ['couple'],
    question: 'Pujian apa yang paling bikin aku langsung tersenyum malu?',
    sampleOptions: ['Kamu kelihatan cakep hari ini', 'Enak banget ngobrol sama kamu', 'Kamu hebat banget', 'Beruntung banget punya kamu'],
  },
  {
    id: 'idea-21',
    category: 'Lucu',
    themes: ['bestie', 'keluarga'],
    question: 'Gaya foto andalanku pas diajak foto bareng?',
    sampleOptions: ['Senyum manis pose peace', 'Pose kocak anti jaim', 'Candid pura-pura gak sadar', 'Sembunyi di belakang'],
  },
  {
    id: 'idea-22',
    category: 'Dalam',
    themes: ['couple', 'bestie'],
    question: 'Tanda kalau aku sudah percaya 100% sama seseorang?',
    sampleOptions: ['Berani cerita sisi rapuh', 'Nyaman diam bareng', 'Jadi versi paling konyol', 'Melibatkan di rencana masa depan'],
  },
  {
    id: 'idea-23',
    category: 'Keluarga',
    themes: ['keluarga', 'bestie'],
    question: 'Kebiasaan pagiku di rumah yang paling khas?',
    sampleOptions: ['Susah bangun harus dipanggil berkali-kali', 'Langsung bikin kopi/teh', 'Scroll HP dulu di kasur', 'Langsung sibuk beres-beres'],
  },
  {
    id: 'idea-24',
    category: 'Lucu',
    themes: ['bestie', 'couple'],
    question: 'Gaya balasku di chat yang paling akurat?',
    sampleOptions: ['Fast response secepat kilat', 'Penuh stiker & emoji', 'Lama tapi sekali balas panjang', 'Baca di notif dulu'],
  },
  {
    id: 'idea-25',
    category: 'Romantis',
    themes: ['couple'],
    question: 'Kejutan sederhana yang paling bikin aku terharu?',
    sampleOptions: ['Surat tulisan tangan manis', 'Dibelikan makanan favorit mendadak', 'Ditemani seharian tanpa HP', 'Bunga atau hadiah kecil tak terduga'],
  },
  {
    id: 'idea-26',
    category: 'Keluarga',
    themes: ['keluarga'],
    question: 'Kalau disuruh pilih aktivitas hari Minggu bareng keluarga, aku pilih apa?',
    sampleOptions: ['Sarapan keluar bareng', 'Jalan ke taman / mall', 'Masak & makan siang di rumah', 'Santai nonton film keluarga'],
  },
  {
    id: 'idea-27',
    category: 'Lucu',
    themes: ['bestie'],
    question: 'Peran alamiku kalau geng kita lagi ngerencanain liburan?',
    sampleOptions: ['Si bendahara & bikin itinerary', 'Si "ikut aja deh"', 'Si paling heboh kasih ide aneh', 'Si dokumentasi & cari spot foto'],
  },
  {
    id: 'idea-28',
    category: 'Dalam',
    themes: ['couple', 'keluarga'],
    question: 'Mimpi besarku yang paling ingin kuwujudkan dalam beberapa tahun ke depan?',
    sampleOptions: ['Bahagiakan orang tersayang', 'Punya rumah impian yang hangat', 'Finansial tenang & bebas jalan-jalan', 'Sukses di bidang yang kucintai'],
  },
];

export function getRandomIdea(theme: GameTheme = 'campur', excludeId?: string): QuestionIdea {
  const byTheme =
    theme === 'campur'
      ? QUESTION_IDEAS
      : QUESTION_IDEAS.filter((idea) => idea.themes.includes(theme));
  const themedPool = byTheme.length > 0 ? byTheme : QUESTION_IDEAS;
  const pool = excludeId ? themedPool.filter((idea) => idea.id !== excludeId) : themedPool;
  const list = pool.length > 0 ? pool : themedPool;
  return list[Math.floor(Math.random() * list.length)];
}

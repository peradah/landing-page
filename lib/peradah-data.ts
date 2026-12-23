export type PhilosophyKey = "nayakarana" | "pancabina"
export type OrgGroupKey = "harian" | "bidang" | "pembina"
export type ProgramFilterKey = "all" | "Bina Dharma" | "Bina Warga" | "Bina Kriya" | "Bina Karya"
export type GalleryFilterKey = "all" | "Dharma" | "Kaderisasi" | "Sosial" | "Budaya"

export interface BeraksiItem {
  id: string
  key: string
  prefix: string
  rest: string
  desc: string
}

export interface PhilosophyItem {
  num: string
  name: string
  desc: string
}

export interface MemberItem {
  id: string
  initials: string
  name: string
  role: string
  tag: string
  tint: "tint-crimson" | "tint-obsidian" | "tint-blush"
  focus: string
}

export interface ProgramItem {
  id: string
  pillar: string
  filterKey: Exclude<ProgramFilterKey, "all">
  title: string
  schedule: string
  image: string
  summary: string
  detail: string[]
}

export interface NewsItem {
  id: string
  slug: string
  category: string
  date: string
  readTime: string
  author: string
  location: string
  image: string
  title: string
  excerpt: string
  quote?: string
  body: string[]
  likesCount?: number
  commentsCount?: number
}

export interface AgendaItem {
  id: string
  day: string
  month: string
  title: string
  location: string
  status: string
}

export interface GalleryItem {
  id: string
  category: Exclude<GalleryFilterKey, "all">
  wide: boolean
  image: string
  title: string
  location: string
  date: string
  meta: string
  desc: string
}

export interface SocialItem {
  id: string
  name: string
  handle: string
  desc: string
  href: string
  external: boolean
}

export const NAV_LINKS = [
  { href: "/profil", label: "Profil" },
  { href: "/pengurus", label: "Pengurus" },
  { href: "/program", label: "Program" },
  { href: "/berita", label: "Berita" },
  { href: "/dokumentasi", label: "Dokumentasi" },
  { href: "/buku-tamu", label: "Buku Tamu" },
] as const

export const BERAKSI_ITEMS: BeraksiItem[] = [
  {
    id: "berkarakter",
    key: "BER",
    prefix: "BER",
    rest: "karakter",
    desc: "Berpegang teguh pada nilai dharma, etika luhur, dan integritas diri dalam setiap langkah.",
  },
  {
    id: "aktif",
    key: "A",
    prefix: "A",
    rest: "ktif",
    desc: "Hadir secara konsisten dalam pelayanan keumatan, kegiatan sosial, dan ruang kepemudaan.",
  },
  {
    id: "kolaboratif",
    key: "K",
    prefix: "K",
    rest: "olaboratif",
    desc: "Merajut sinergi lintas komunitas, adat, pemerintah daerah, dan organisasi lintas iman.",
  },
  {
    id: "solutif",
    key: "S",
    prefix: "S",
    rest: "olutif",
    desc: "Hadir dengan gagasan segar dan tindakan praktis yang menjawab kebutuhan masyarakat.",
  },
  {
    id: "inspiratif",
    key: "I",
    prefix: "I",
    rest: "nspiratif",
    desc: "Menyalakan keteladanan positif yang menggerakkan generasi muda Hindu Sulawesi Barat.",
  },
]

export const METRICS = [
  { id: "kecamatan", num: "11", label: "Kecamatan wilayah pengabdian pemuda Hindu di Kabupaten Mamuju" },
  { id: "nayakarana", num: "5", label: "Nilai keteladanan Panca Nayakarana sebagai jiwa pergerakan" },
  { id: "pancabina", num: "5", label: "Pilar pembinaan Panca Bina sebagai arah pokok perjuangan" },
  { id: "tahun", num: "1984", label: "Tonggak lahirnya Peradah Indonesia sebagai rumah pemuda Hindu" },
] as const

export const PHILOSOPHY: Record<PhilosophyKey, { heading: string; items: PhilosophyItem[] }> = {
  nayakarana: {
    heading: "Panca Nayakarana — Jiwa Pergerakan",
    items: [
      {
        num: "01",
        name: "Sathyamitra",
        desc: "Menghargai sesama, menjaga persahabatan tulus, dan membangun kerja sama yang harmonis lintas kalangan.",
      },
      {
        num: "02",
        name: "Sadhana",
        desc: "Menjalankan swadharma secara konsisten sebagai disiplin spiritual, etika, dan keteguhan karakter kader.",
      },
      {
        num: "03",
        name: "Sevanam",
        desc: "Mengabdikan ilmu dan tenaga melalui pelayanan nyata bagi umat Hindu serta masyarakat Mamuju.",
      },
      {
        num: "04",
        name: "Samskara",
        desc: "Menjadi pelopor pembaharuan yang adaptif, kreatif, dan membawa kemajuan berkelanjutan bagi umat.",
      },
      {
        num: "05",
        name: "Santosa",
        desc: "Bersikap bijaksana dalam merawat ketenteraman, keseimbangan batin, dan kesejahteraan bersama.",
      },
    ],
  },
  pancabina: {
    heading: "Panca Bina — Arah Perjuangan",
    items: [
      {
        num: "01",
        name: "Bina Dharma",
        desc: "Memperdalam sraddha, bhakti, dan literasi ajaran suci Hindu yang relevan bagi kehidupan generasi muda.",
      },
      {
        num: "02",
        name: "Bina Warga",
        desc: "Membangun kaderisasi terstruktur, tata kelola organisasi modern, dan kepemimpinan pemuda di tiap kecamatan.",
      },
      {
        num: "03",
        name: "Bina Kriya",
        desc: "Menggerakkan bakti sosial, aksi pelestarian lingkungan, dan ketangguhan sosial di tingkat basis.",
      },
      {
        num: "04",
        name: "Bina Sandhiwani",
        desc: "Memperkuat komunikasi publik, literasi media, serta dialog lintas iman untuk harmoni Sulawesi Barat.",
      },
      {
        num: "05",
        name: "Bina Karya & Artha",
        desc: "Mendorong kewirausahaan muda, ekonomi kreatif, dan kemandirian finansial kader serta umat.",
      },
    ],
  },
}

export const MEMBERS: Record<OrgGroupKey, MemberItem[]> = {
  harian: [
    {
      id: "ketua",
      initials: "KA",
      name: "Komang Agus Sukra A",
      role: "Ketua",
      tag: "Pengurus Harian",
      tint: "tint-crimson",
      focus: "Memimpin arah kebijakan organisasi, konsolidasi bidang kerja, serta representasi DPK Peradah Mamuju Periode 2026–2029.",
    },
    {
      id: "sekretaris",
      initials: "PP",
      name: "Putu Aditya Putra",
      role: "Sekretaris",
      tag: "Pengurus Harian",
      tint: "tint-obsidian",
      focus: "Tata kelola administrasi, persuratan resmi, pengarsipan, dan sinkronisasi agenda lintas bidang.",
    },
    {
      id: "bendahara",
      initials: "NY",
      name: "Ni Putu Derina Yunita",
      role: "Bendahara",
      tag: "Pengurus Harian",
      tint: "tint-blush",
      focus: "Tata kelola keuangan organisasi yang transparan, perencanaan anggaran, dan akuntabilitas kas.",
    },
    {
      id: "wakil-ketua-organisasi",
      initials: "ID",
      name: "I Wayan Darmayasa",
      role: "Wakil Ketua I",
      tag: "Organisasi & Keanggotaan",
      tint: "tint-crimson",
      focus: "Penguatan struktur organisasi, konsolidasi keanggotaan, dan pembinaan komisariat kecamatan.",
    },
    {
      id: "wakil-ketua-pendidikan-sdm",
      initials: "IY",
      name: "I Putu Dita Yasa",
      role: "Wakil Ketua II",
      tag: "Pendidikan & SDM",
      tint: "tint-obsidian",
      focus: "Pengembangan kapasitas kepemimpinan, kurikulum kaderisasi, dan pendampingan SDM pemuda.",
    },
    {
      id: "wakil-ketua-infokom",
      initials: "MK",
      name: "Made Kariana",
      role: "Wakil Ketua IV",
      tag: "Informasi & Komunikasi",
      tint: "tint-blush",
      focus: "Pengelolaan komunikasi publik, ekosistem media digital, dan publikasi kegiatan organisasi.",
    },
  ],
  bidang: [
    {
      id: "koordinator-organisasi",
      initials: "MS",
      name: "Made Sunariyasa",
      role: "Koordinator Bidang Organisasi dan Keanggotaan",
      tag: "Organisasi",
      tint: "tint-crimson",
      focus: "Pelaksanaan pendataan anggota, konsolidasi kader, dan tata kelola keanggotaan aktif.",
    },
    {
      id: "koordinator-pendidikan-sdm",
      initials: "IS",
      name: "I Gede Eka Windu Saputra",
      role: "Koordinator Bidang Pendidikan dan Pengembangan SDM",
      tag: "Pendidikan & SDM",
      tint: "tint-obsidian",
      focus: "Penyelenggaraan kelas kaderisasi, pelatihan kepemimpinan, dan peningkatan kompetensi pemuda.",
    },
    {
      id: "koordinator-ekonomi",
      initials: "ID",
      name: "I Kadek Dharma",
      role: "Koordinator Bidang Ekonomi dan Pengembangan Kewirausahaan",
      tag: "Ekonomi & UMKM",
      tint: "tint-blush",
      focus: "Pendampingan usaha rintisan kader, klinik UMKM, dan pengembangan unit ekonomi kreatif.",
    },
    {
      id: "koordinator-infokom",
      initials: "V",
      name: "Vasudeva",
      role: "Koordinator Bidang Informasi dan Komunikasi",
      tag: "Infokom",
      tint: "tint-crimson",
      focus: "Pengelolaan kanal digital, dokumentasi visual, serta penyebaran informasi resmi organisasi.",
    },
    {
      id: "koordinator-agama-seni-budaya",
      initials: "KA",
      name: "Komang Budi Arca",
      role: "Koordinator Bidang Agama, Seni, dan Budaya",
      tag: "Agama & Budaya",
      tint: "tint-obsidian",
      focus: "Pengelolaan agenda keagamaan pemuda, pesantian, sanggar seni tari, dan tabuh.",
    },
    {
      id: "koordinator-sosial",
      initials: "MS",
      name: "Made Heriyana Setiawan",
      role: "Koordinator Bidang Sosial Kemasyarakatan",
      tag: "Sosial",
      tint: "tint-blush",
      focus: "Pelaksanaan donor darah, bakti sosial, aksi lingkungan, dan tim relawan cepat tanggap.",
    },
  ],
  pembina: [
    {
      id: "penasihat-ketua",
      initials: "IB",
      name: "I Wayan Buja",
      role: "Ketua Dewan Penasihat",
      tag: "Dewan Penasihat",
      tint: "tint-obsidian",
      focus: "Memberikan arahan kebijaksanaan, penguatan nilai dharma, serta pembinaan strategis periode 2026–2029.",
    },
    {
      id: "penasihat-1",
      initials: "IS",
      name: "I Wayan Santika",
      role: "Anggota Dewan Penasihat",
      tag: "Dewan Penasihat",
      tint: "tint-crimson",
      focus: "Pendampingan kebijakan, pembinaan nilai dharma, serta dukungan sinergi umat Hindu di Mamuju.",
    },
    {
      id: "penasihat-2",
      initials: "IY",
      name: "I Putu Yasa",
      role: "Anggota Dewan Penasihat",
      tag: "Dewan Penasihat",
      tint: "tint-blush",
      focus: "Pendampingan kebijakan, pembinaan nilai dharma, serta dukungan sinergi umat Hindu di Mamuju.",
    },
  ],
}

export const PROGRAMS: ProgramItem[] = [
  {
    id: "kaderisasi",
    pillar: "Bina Warga",
    filterKey: "Bina Warga",
    title: "Pesamuhan & Sekolah Kepemimpinan Pemuda",
    schedule: "Triwulan II · Mamuju",
    image: "/assets/kader-forum.jpg",
    summary:
      "Ruang kaderisasi berjenjang untuk menanamkan nilai Panca Nayakarana, tata kelola organisasi, dan kepemimpinan kolaboratif.",
    detail: [
      "Sekolah Kepemimpinan Pemuda Peradah Mamuju dirancang untuk menyiapkan generasi penerus organisasi yang berkarakter, cakap berorganisasi, dan peka terhadap persoalan sosial di tingkat kecamatan.",
      "Materi meliputi pendalaman Panca Nayakarana & Panca Bina, manajemen program berbasis dampak, komunikasi publik, serta perancangan proyek kolaborasi lokal.",
    ],
  },
  {
    id: "dharma-tula",
    pillar: "Bina Dharma",
    filterKey: "Bina Dharma",
    title: "Dharma Yatra & Ruang Diskusi Sraddha",
    schedule: "Rutin Bulanan · Pura Mamuju",
    image: "/assets/pura-dawn.jpg",
    summary:
      "Kajian sastra Hindu yang hangat dan kontekstual, persembahyangan bersama, serta tirta yatra antar pura di Sulawesi Barat.",
    detail: [
      "Program ini menghidupkan kembali tradisi dialog spiritual yang ringan dan relevan bagi pelajar, mahasiswa, serta pekerja muda Hindu di Mamuju.",
      "Setiap pertemuan diisi persembahyangan bersama, pembacaan sloka, dan diskusi santai mengenai penerapan ajaran dharma dalam keseharian modern.",
    ],
  },
  {
    id: "aksi-hijau",
    pillar: "Bina Kriya",
    filterKey: "Bina Kriya",
    title: "Mamuju Lestari & Bakti Sosial Pesisir",
    schedule: "Semester I & II · Pesisir Mamuju",
    image: "/assets/aksi-hijau.jpg",
    summary:
      "Penanaman bibit mangrove, bersih pesisir, serta bakti sosial kemanusiaan sebagai wujud nyata Tri Hita Karana.",
    detail: [
      "Mengimplementasikan harmoni dengan alam (Palemahan) dan sesama (Pawongan), kader Peradah Mamuju secara berkala menggelar aksi tanam mangrove di garis pantai Mamuju dan Simboro.",
      "Kegiatan ini turut melibatkan komunitas lingkungan lokal dan organisasi kepemudaan lintas iman guna mempererat persaudaraan daerah.",
    ],
  },
  {
    id: "karya-artha",
    pillar: "Bina Karya & Artha",
    filterKey: "Bina Karya",
    title: "Kelas Kewirausahaan & Literasi Digital",
    schedule: "Agustus · Sekretariat DPK",
    image: "/assets/mamuju-highland.jpg",
    summary:
      "Pendampingan usaha rintisan pemuda, foto produk, hingga pemasaran digital bagi UMKM muda Hindu Mamuju.",
    detail: [
      "Mendorong kemandirian ekonomi generasi muda melalui lokakarya praktis pengelolaan usaha mikro, pengemasan produk pertanian/kuliner lokal, serta strategi pemasaran digital.",
      "Peserta mendapatkan akses jejaring mentor dan pameran produk pada agenda-agenda besar keumatan.",
    ],
  },
  {
    id: "sandhiwani",
    pillar: "Bina Sandhiwani",
    filterKey: "Bina Karya",
    title: "Forum Dialog Lintas Iman Manakarra",
    schedule: "Oktober · Kota Mamuju",
    image: "/assets/hero-horizon.jpg",
    summary:
      "Ruang perjumpaan damai antar organisasi pemuda lintas agama di Mamuju untuk merawat toleransi dan persatuan.",
    detail: [
      "Berangkat dari semangat Sathyamitra, Peradah Mamuju menginisiasi forum diskusi terbuka bersama KNPI, pemuda lintas agama, dan pegiat budaya Sulawesi Barat.",
      "Fokus utama forum ini adalah memperkuat literasi moderasi beragama serta merancang aksi sosial bersama.",
    ],
  },
  {
    id: "seni-pesantian",
    pillar: "Bina Dharma",
    filterKey: "Bina Dharma",
    title: "Sanggar Pesantian & Pelestarian Budaya",
    schedule: "Setiap Akhir Pekan · Binanga",
    image: "/assets/pura-dawn.jpg",
    summary:
      "Latihan kidung, dharma gita, seni tari, dan tabuh bersama bagi anak-anak serta remaja Hindu di Kabupaten Mamuju.",
    detail: [
      "Menjaga kesinambungan warisan seni sakral dan budaya Nusantara di tanah perantauan melalui kelas latihan mingguan yang terbuka dan ramah pemula.",
      "Kader muda bertindak sebagai pendamping sekaligus penggerak pentas budaya pada perayaan hari besar keagamaan dan festival daerah.",
    ],
  },
]

export const NEWS: NewsItem[] = [
  {
    id: "news-1",
    slug: "rapat-kerja-daerah-teguhkan-arah-beraksi",
    category: "Kaderisasi",
    date: "28 November 2026",
    readTime: "4 mnt baca",
    author: "Bidang Informasi & Komunikasi",
    location: "Mamuju, Sulawesi Barat",
    image: "/assets/kader-forum.jpg",
    title: "DPK Peradah Mamuju Gelar Rapat Kerja Daerah, Teguhkan Arah BERAKSI",
    excerpt:
      "Pengurus dari berbagai kecamatan berkumpul menyusun peta jalan program Panca Bina yang lebih dekat dengan kebutuhan pemuda.",
    quote:
      "Panca Nayakarana harus hidup dalam laku harian kader, bukan berhenti di lembar keputusan rapat.",
    body: [
      "Dewan Pimpinan Kabupaten (DPK) Peradah Indonesia Kabupaten Mamuju menyelenggarakan Rapat Kerja Daerah (Rakerda) Periode 2026–2029 dengan mengusung semangat BERAKSI — BERkarakter, Aktif, Kolaboratif, Solutif, dan Inspiratif.",
      "Forum yang dihadiri pengurus harian, koordinator bidang, serta perwakilan pemuda Hindu dari 11 kecamatan ini memetakan program prioritas setahun ke depan. Setiap bidang merumuskan target yang terukur dan langsung menyentuh kehidupan generasi muda di tingkat desa maupun kota.",
      "Dalam pembahasan komisi, keseimbangan lima pilar Panca Bina menjadi perhatian utama: penguatan spiritualitas melalui Dharma Tula rutin (Bina Dharma), kaderisasi terstruktur di kecamatan (Bina Warga), aksi ekologis pesisir (Bina Kriya), penguatan literasi media (Bina Sandhiwani), serta pendampingan UMKM kader muda (Bina Karya & Artha).",
      "Ketua DPK Peradah Mamuju, Komang Agus Sukra A, menekankan pentingnya tata kelola organisasi yang terbuka dan adaptif. Ia mengajak seluruh jajaran untuk hadir aktif di tengah masyarakat luas, membangun sinergi bersama PHDI, tokoh adat Mandar, pemerintah daerah, serta komunitas lintas iman.",
      "Hasil Rakerda selanjutnya akan disosialisasikan ke seluruh komisariat kecamatan melalui rangkaian kunjungan kerja dan temu kader pada awal triwulan mendatang.",
    ],
  },
  {
    id: "news-2",
    slug: "tanam-mangrove-pesisir-simboro-mamuju",
    category: "Sosial & Alam",
    date: "14 November 2026",
    readTime: "3 mnt baca",
    author: "Bidang Sosial Kemasyarakatan",
    location: "Pantai Simboro, Mamuju",
    image: "/assets/aksi-hijau.jpg",
    title: "Ratusan Bibit Mangrove Ditanam Pemuda Hindu Bersama Komunitas Pesisir Mamuju",
    excerpt:
      "Aksi kolaboratif lintas komunitas pemuda ini menjadi wujud nyata kepedulian terhadap kelestarian garis pantai Manakarra.",
    quote:
      "Merawat pesisir adalah bagian dari ajaran Tri Hita Karana — menjaga harmoni antara manusia dan alam semesta.",
    body: [
      "Sebagai bagian dari program Bina Kriya, kader DPK Peradah Mamuju bersama relawan pesisir, pegiat lingkungan, dan organisasi pemuda lintas iman menanam 350 bibit mangrove di kawasan pesisir Simboro, Kabupaten Mamuju.",
      "Kegiatan dimulai pukul 07.00 WITA dalam suasana gotong royong yang hangat. Peserta terlebih dahulu membersihkan sampah plastik di sepanjang garis pasang surut sebelum menanam bibit pada titik-titik rawan abrasi yang telah dipetakan bersama warga setempat.",
      "Usai penanaman, seluruh relawan duduk melingkar dalam sesi bincang santai mengenai ketahanan ekosistem pesisir Sulawesi Barat dan peran strategis generasi muda dalam gerakan lingkungan berkelanjutan.",
      "Bidang Sosial & Lingkungan memastikan aksi ini tidak berhenti pada seremoni penanaman semata. Tim relawan telah menjadwalkan pemantauan pertumbuhan bibit setiap tiga bulan serta penyulaman bibit baru bila diperlukan.",
    ],
  },
  {
    id: "news-3",
    slug: "dharma-tula-pemuda-ketenteraman-batin",
    category: "Dharma & Budaya",
    date: "2 November 2026",
    readTime: "3 mnt baca",
    author: "Bidang Agama, Seni, dan Budaya",
    location: "Pura Agung Mamuju",
    image: "/assets/pura-dawn.jpg",
    title: "Dharma Tula Pemuda: Merawat Ketenteraman Batin di Tengah Arus Digital",
    excerpt:
      "Diskusi interaktif membahas penerapan nilai Sadhana dan Santosa bagi pelajar dan profesional muda Hindu di Mamuju.",
    quote:
      "Ketenteraman batin lahir bukan dari menjauhi dunia modern, melainkan dari kejernihan sikap saat menjalaninya.",
    body: [
      "Bertempat di wantilan Pura Agung Mamuju, Dharma Tula pemuda edisi November menghadirkan ruang diskusi yang hangat dan akrab. Puluhan pelajar SMA, mahasiswa, hingga pekerja muda Hindu berkumpul seusai persembahyangan bersama.",
      "Tema yang diangkat kali ini membedah bagaimana nilai Sadhana (disiplin diri) dan Santosa (ketenteraman batin) dari Panca Nayakarana dapat menjadi pegangan praktis menghadapi derasnya arus informasi serta tekanan keseharian di era digital.",
      "Alih-alih ceramah satu arah, sesi berlangsung cair melalui studi kasus harian, pembacaan sloka pilihan, serta berbagi pengalaman antarpeserta tentang cara membagi waktu antara studi, pekerjaan, dan ruang ngayah di pura.",
      "Dharma Tula pemuda akan terus digelar rutin setiap bulan dengan topik kontekstual dan lokasi bergilir di pura-pura se-Kabupaten Mamuju agar menjangkau lebih banyak kader muda.",
    ],
  },
  {
    id: "news-4",
    slug: "temu-kader-11-kecamatan-perkuat-komisariat",
    category: "Kaderisasi",
    date: "19 Oktober 2026",
    readTime: "4 mnt baca",
    author: "Bidang Organisasi dan Keanggotaan",
    location: "Kalukku, Mamuju",
    image: "/assets/mamuju-highland.jpg",
    title: "Temu Kader Wilayah Perbukitan Perkuat Jejaring Pemuda di 11 Kecamatan",
    excerpt:
      "Kunjungan silaturahmi pengurus DPK membuka ruang aspirasi langsung bagi pemuda Hindu di wilayah Kalukku, Papalang, hingga Tommo.",
    quote:
      "Kekuatan Peradah Mamuju tumbuh dari basis desa dan kecamatan yang saling menguatkan.",
    body: [
      "Bidang Organisasi dan Kaderisasi DPK Peradah Mamuju melaksanakan rangkaian kunjungan wilayah bertajuk Temu Kader yang mempertemukan perwakilan pemuda Hindu dari kecamatan Kalukku, Papalang, Sampaga, dan Tommo.",
      "Pertemuan berlangsung sederhana di balai banjar setempat dengan fokus utama mendengarkan aspirasi langsung mengenai kebutuhan pembinaan pelajar, fasilitas kegiatan seni budaya, serta akses pelatihan keterampilan bagi pemuda desa.",
      "Dari dialog tersebut, disepakati pembentukan koordinator penghubung di tiap kecamatan untuk memperlancar komunikasi agenda kabupaten serta pemetaan potensi kader muda di bidang pendidikan, seni, dan wirausaha.",
      "Pengurus DPK berkomitmen menghadirkan Sekolah Kepemimpinan Pemuda secara bergilir di wilayah luar kota agar kesempatan berkembang terbuka merata bagi seluruh pemuda Hindu Kabupaten Mamuju.",
    ],
  },
  {
    id: "news-5",
    slug: "dialog-harmoni-pemuda-pesisir-manakarra",
    category: "Sosial & Alam",
    date: "5 Oktober 2026",
    readTime: "3 mnt baca",
    author: "Bidang Informasi & Komunikasi",
    location: "Anjungan Pantai Manakarra",
    image: "/assets/hero-horizon.jpg",
    title: "Pemuda Hindu Mamuju Hadir dalam Forum Dialog Harmoni Lintas Iman Manakarra",
    excerpt:
      "Kolaborasi lintas komunitas merumuskan agenda bakti sosial bersama dan ruang literasi toleransi bagi generasi muda Sulawesi Barat.",
    quote:
      "Kebersamaan yang tulus di tanah Manakarra adalah modal sosial paling berharga bagi masa depan generasi muda.",
    body: [
      "Perwakilan DPK Peradah Indonesia Kabupaten Mamuju turut mengambil peran aktif dalam Forum Dialog Harmoni Pemuda Lintas Iman yang berlangsung di kawasan Anjungan Pantai Manakarra.",
      "Forum mempertemukan berbagai organisasi kepemudaan daerah untuk merancang agenda kolaboratif yang menyentuh isu kemanusiaan, literasi digital anti-hoaks, serta pelestarian kearifan lokal Sulawesi Barat.",
      "Dalam sesi panel, delegasi Peradah Mamuju memaparkan semangat Vasudhaiva Kutumbakam — bahwa seluruh manusia adalah satu keluarga besar — sebagai landasan keterbukaan pemuda Hindu dalam berkarya bersama seluruh elemen masyarakat.",
      "Sebagai tindak lanjut, seluruh komunitas sepakat menggelar kegiatan donor darah bersama dan kampanye ruang digital santun pada awal tahun mendatang.",
    ],
  },
]

export function getNewsBySlug(slug: string): NewsItem | undefined {
  return NEWS.find((item) => item.slug === slug)
}

export const AGENDAS: AgendaItem[] = [
  {
    id: "agenda-1",
    day: "20",
    month: "Des",
    title: "Dharma Tula & Persembahyangan Purnama Pemuda",
    location: "Pura Agung Mamuju · 18.00 WITA",
    status: "Terbuka",
  },
  {
    id: "agenda-2",
    day: "10",
    month: "Jan",
    title: "Aksi Bersih Pesisir & Tanam Mangrove Tahap II",
    location: "Pantai Simboro, Mamuju · 07.00 WITA",
    status: "Pendaftaran",
  },
  {
    id: "agenda-3",
    day: "24",
    month: "Jan",
    title: "Lokakarya Kepemimpinan & Media Kreatif Kader",
    location: "Sekretariat DPK Peradah Mamuju · 09.00 WITA",
    status: "Segera",
  },
  {
    id: "agenda-4",
    day: "07",
    month: "Feb",
    title: "Dialog Lintas Iman & Bakti Sosial Pemuda Sulbar",
    location: "Anjungan Pantai Manakarra · 08.30 WITA",
    status: "Terbuka",
  },
]

export const GALLERY: GalleryItem[] = [
  {
    id: "gal-1",
    category: "Dharma",
    wide: true,
    image: "/assets/pura-dawn.jpg",
    title: "Fajar Persembahyangan Bersama",
    location: "Pura di Perbukitan Mamuju",
    date: "2 November 2026",
    meta: "Pura di Perbukitan Mamuju · Bina Dharma",
    desc: "Suasana hening menyambut pagi pada rangkaian Tirta Yatra dan Dharma Tula pemuda Hindu Kabupaten Mamuju.",
  },
  {
    id: "gal-2",
    category: "Kaderisasi",
    wide: true,
    image: "/assets/kader-forum.jpg",
    title: "Bale Diskusi & Sekolah Kepemimpinan",
    location: "Kalukku, Mamuju",
    date: "28 November 2026",
    meta: "Kalukku, Mamuju · Bina Warga",
    desc: "Sesi perumusan program kerja dan penguatan karakter Panca Nayakarana bersama perwakilan kader lintas kecamatan.",
  },
  {
    id: "gal-3",
    category: "Sosial",
    wide: false,
    image: "/assets/aksi-hijau.jpg",
    title: "Penanaman Mangrove Pesisir",
    location: "Pantai Simboro, Mamuju",
    date: "14 November 2026",
    meta: "Pantai Simboro · Bina Kriya",
    desc: "Wujud nyata ajaran Tri Hita Karana melalui pelestarian ekosistem pesisir bersama relawan pemuda Mamuju.",
  },
  {
    id: "gal-4",
    category: "Budaya",
    wide: false,
    image: "/assets/mamuju-highland.jpg",
    title: "Jelajah Alam & Silaturahmi Wilayah",
    location: "Perbukitan Mamuju",
    date: "19 Oktober 2026",
    meta: "Perbukitan Mamuju · Bina Warga",
    desc: "Kunjungan keakraban pengurus DPK menyapa generasi muda Hindu di wilayah perbukitan Sulawesi Barat.",
  },
  {
    id: "gal-5",
    category: "Sosial",
    wide: false,
    image: "/assets/hero-horizon.jpg",
    title: "Refleksi Pagi Teluk Manakarra",
    location: "Pesisir Mamuju",
    date: "5 Oktober 2026",
    meta: "Pesisir Mamuju · Bina Sandhiwani",
    desc: "Momen kebersamaan lintas komunitas merawat semangat harmoni dan harapan bagi masa depan Mamuju.",
  },
  {
    id: "gal-6",
    category: "Kaderisasi",
    wide: false,
    image: "/assets/kader-forum.jpg",
    title: "Konsolidasi Komisariat Kecamatan",
    location: "Sekretariat DPK Mamuju",
    date: "22 September 2026",
    meta: "Mamuju · Bina Warga",
    desc: "Koordinasi program kaderisasi lintas 11 kecamatan bersama pengurus harian dan ketua bidang.",
  },
  {
    id: "gal-7",
    category: "Dharma",
    wide: false,
    image: "/assets/pura-dawn.jpg",
    title: "Pesantian & Latihan Dharma Gita",
    location: "Wantilan Pura Agung Mamuju",
    date: "8 September 2026",
    meta: "Pura Agung Mamuju · Bina Dharma",
    desc: "Latihan kidung dan pembacaan sloka rutin bersama pelajar serta pemudi Hindu Mamuju.",
  },
  {
    id: "gal-8",
    category: "Budaya",
    wide: true,
    image: "/assets/mamuju-highland.jpg",
    title: "Temu Budaya Pemuda Tanah Manakarra",
    location: "Tommo, Kabupaten Mamuju",
    date: "17 Agustus 2026",
    meta: "Tommo, Mamuju · Seni & Budaya",
    desc: "Pentas keakraban seni tradisi Hindu dan budaya daerah dalam merawat persaudaraan lintas generasi.",
  },
]

export const SOCIAL_LINKS: SocialItem[] = [
  {
    id: "instagram",
    name: "Instagram",
    handle: "@peradahmamuju",
    desc: "Liputan kegiatan, poster agenda, dan kutipan dharma mingguan.",
    href: "https://www.instagram.com/peradahmamuju",
    external: true,
  },
  {
    id: "facebook",
    name: "Facebook",
    handle: "DPK Peradah Mamuju",
    desc: "Pengumuman resmi umat, rilis kegiatan, dan arsip foto.",
    href: "https://www.facebook.com/share/1YyAop97hz/",
    external: true,
  },
  {
    id: "tiktok",
    name: "TikTok",
    handle: "@peradahmamuju",
    desc: "Video pendek aksi lapangan, budaya Hindu, dan suara pemuda.",
    href: "https://www.tiktok.com/@peradahmamuju",
    external: true,
  },
  {
    id: "youtube",
    name: "YouTube",
    handle: "@peradahmamuju",
    desc: "Dokumentasi lengkap forum, dharma wacana, dan siniar pemuda.",
    href: "https://www.youtube.com/@peradahmamuju",
    external: true,
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    handle: "085-696-809-798",
    desc: "Narahubung resmi, koordinasi relawan, dan informasi kegiatan DPK Peradah Mamuju.",
    href: "https://wa.me/6285696809798",
    external: true,
  },
]

export const DISTRICTS = [
  "Kec. Mamuju",
  "Kec. Simboro",
  "Kec. Kalukku",
  "Kec. Tapalang",
  "Kec. Papalang",
  "Kec. Sampaga",
  "Kec. Tommo",
  "Wilayah Lain di Sulawesi Barat",
] as const

export const PURPOSES = [
  "Gabung Kader Peradah Mamuju",
  "Pendaftaran Agenda Kegiatan",
  "Kolaborasi & Kemitraan",
  "Pertanyaan Umum",
] as const

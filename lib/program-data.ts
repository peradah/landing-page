export interface PriorityPillar {
  num: string
  title: string
  desc: string
}

export interface ProgramEntry {
  id: string
  no: number
  title: string
  objective: string
  target: string
  timeline: string
}

export interface ProgramDivision {
  id: string
  num: string
  name: string
  shortName: string
  wakilKetuaRole: string
  wakilKetuaName: string
  koordinatorName: string
  policy: string
  image: string
  items: ProgramEntry[]
}

export const GBHK_META = {
  decree: "Ketetapan Lokasabha II Nomor: I/TAP/LOKASABHA II/XII/2026",
  period: "2026–2029",
  establishedAt: "Tommo, 13 Desember 2026",
  vision:
    "Mewujudkan generasi muda Hindu Kabupaten Mamuju yang BERAKSI (BERkarakter Dharma, Aktif, Kolaboratif, Solutif, dan Inspiratif).",
} as const

export const PRIORITY_PILLARS: PriorityPillar[] = [
  {
    num: "01",
    title: "Konsolidasi & Digitalisasi Organisasi",
    desc: "Penataan database anggota berbasis digital dan penguatan struktur kepengurusan hingga tingkat kecamatan (DPKec).",
  },
  {
    num: "02",
    title: "Kemandirian Ekonomi & Kewirausahaan Pemuda",
    desc: "Penguatan inkubasi UMKM pemuda Hindu dan pemanfaatan potensi ekonomi lokal di Kabupaten Mamuju.",
  },
  {
    num: "03",
    title: "Penguatan SDM, Literasi, & Kepemimpinan",
    desc: "Kaderisasi berjenjang dan peningkatan daya saing pemuda Hindu di era transformasi digital.",
  },
  {
    num: "04",
    title: "Harmoni Sosial, Budaya, & Lingkungan",
    desc: "Penguatan moderasi beragama, pelestarian seni budaya Hindu-Nusantara, serta kepedulian sosial-ekologis.",
  },
]

export const PROGRAM_DIVISIONS: ProgramDivision[] = [
  {
    id: "organisasi",
    num: "01",
    name: "Bidang Organisasi dan Keanggotaan",
    shortName: "Organisasi & Keanggotaan",
    wakilKetuaRole: "Wakil Ketua I",
    wakilKetuaName: "I Wayan Darmayasa",
    koordinatorName: "Made Sunariyasa",
    policy:
      "Memperkuat tata kelola internal, tertib administrasi organisasi, pemutakhiran data potensi pemuda Hindu, serta kaderisasi berjenjang.",
    image: "/assets/kader-forum.jpg",
    items: [
      {
        id: "org-1",
        no: 1,
        title: "Sensus & Digitalisasi Database Pemuda Hindu Mamuju",
        objective:
          "Mendata seluruh pemuda Hindu usia 17–35 tahun di seluruh kecamatan di Kabupaten Mamuju.",
        target:
          "Terbentuknya buku induk & database digital keanggotaan terintegrasi dengan sistem DPN.",
        timeline: "Tahun I (Triwulan I–II)",
      },
      {
        id: "org-2",
        no: 2,
        title: "Konsolidasi & Pembentukan Dewan Pimpinan Kecamatan (DPKec)",
        objective:
          "Memperluas jangkauan organisasi hingga tingkat kecamatan/basis umat (Bonehau, Kalukku, Tommo, Tapalang, dll.).",
        target:
          "Terbentuk dan dilantiknya minimal 4–6 kepengurusan DPKec aktif di Kab. Mamuju.",
        timeline: "Tahun I–II",
      },
      {
        id: "org-3",
        no: 3,
        title: "Latihan Kepemimpinan Pemuda Hindu (LKPH) / Youth Leadership Camp",
        objective:
          "Melaksanakan kaderisasi formal berjenjang dan penanaman nilai Tri Dharma Peradah.",
        target:
          "Minimal 50 kader muda tersertifikasi kaderisasi tingkat dasar setiap angkatan.",
        timeline: "1x per Tahun",
      },
      {
        id: "org-4",
        no: 4,
        title: "Rapat Kerja Kabupaten (Rakerkab) & Rapat Pleno Evaluasi",
        objective:
          "Menjabarkan program induk menjadi program kerja tahunan dan mengevaluasi kinerja pengurus.",
        target:
          "Terlaksananya Rakerkab (Tahun I) dan Rapat Pleno rutin tiap semester.",
        timeline: "Berkala (Tiap 6 Bulan)",
      },
      {
        id: "org-5",
        no: 5,
        title: "Sosialisasi AD/ART & Pedoman Administrasi Organisasi",
        objective:
          "Menyamakan pemahaman aturan main organisasi dan standar persuratan hingga tingkat kecamatan.",
        target:
          "100% pengurus DPK dan DPKec memahami dan menerapkan pedoman organisasi.",
        timeline: "Tahun I",
      },
    ],
  },
  {
    id: "pendidikan-sdm",
    num: "02",
    name: "Bidang Pendidikan dan Pengembangan SDM",
    shortName: "Pendidikan & SDM",
    wakilKetuaRole: "Wakil Ketua II",
    wakilKetuaName: "I Putu Dita Yasa",
    koordinatorName: "I Gede Eka Windu Saputra",
    policy:
      "Meningkatkan kapasitas intelektual, literasi digital, keterampilan teknis (hard dan soft skills), serta akses pendidikan bagi pelajar dan pemuda Hindu.",
    image: "/assets/mamuju-highland.jpg",
    items: [
      {
        id: "sdm-1",
        no: 1,
        title: "Peradah Mengajar & Bimbingan Belajar Gratis",
        objective:
          "Mendampingi pelajar Hindu di wilayah pelosok/transmigrasi Mamuju dalam mata pelajaran umum dan penguatan karakter.",
        target:
          "Terlaksana di minimal 3 titik wilayah basis umat Hindu dengan melibatkan relawan pemuda.",
        timeline: "Semesteran",
      },
      {
        id: "sdm-2",
        no: 2,
        title: "Klinik Beasiswa & Konsultasi Pendidikan Tinggi",
        objective:
          "Membuka akses informasi beasiswa (KIP-Kuliah, LPDP, Beasiswa Pemda, dll.) bagi siswa SMA/SMK Hindu.",
        target:
          "Terselenggaranya sosialisasi tahunan dan meningkatnya angka partisipasi kuliah pemuda Hindu.",
        timeline: "1x per Tahun (Maret–Mei)",
      },
      {
        id: "sdm-3",
        no: 3,
        title: "Pelatihan Public Speaking, Manajemen Rapat, & Karya Ilmiah",
        objective:
          "Melatih kepercayaan diri dan kemampuan komunikasi intelektual kader muda Hindu.",
        target:
          "Minimal 40 peserta terlatih dan mampu menjadi moderator/narasumber di forum kepemudaan.",
        timeline: "Tahun I–II",
      },
      {
        id: "sdm-4",
        no: 4,
        title: "Workshop Literasi Digital, AI, & Keamanan Siber",
        objective:
          "Membekali pemuda Hindu dengan keterampilan pemanfaatan kecerdasan buatan (AI) dan etika bermedia sosial.",
        target:
          "Terselenggaranya pelatihan praktis pemanfaatan teknologi untuk pendidikan dan pekerjaan.",
        timeline: "Tahun II",
      },
      {
        id: "sdm-5",
        no: 5,
        title: "Forum Dialog Pemuda & Mahasiswa Hindu (Sinergi DPK – KMHDI)",
        objective:
          "Memperkuat jembatan kaderisasi dari kalangan mahasiswa ke organisasi kepemudaan masyarakat.",
        target:
          "Terjalinnya program kolaborasi rutin antara DPK Peradah Mamuju dan komisariat mahasiswa.",
        timeline: "Berkala",
      },
    ],
  },
  {
    id: "ekonomi",
    num: "03",
    name: "Bidang Ekonomi dan Pengembangan Kewirausahaan",
    shortName: "Ekonomi & Kewirausahaan",
    wakilKetuaRole: "Wakil Ketua III",
    wakilKetuaName: "Made Sudarnaya",
    koordinatorName: "I Kadek Dharma",
    policy:
      "Mendorong kemandirian ekonomi pemuda Hindu dan kemandirian finansial organisasi melalui penguatan UMKM, agribisnis, dan ekonomi kreatif.",
    image: "/assets/mamuju-highland.jpg",
    items: [
      {
        id: "eko-1",
        no: 1,
        title: "Pendataan & Klasterisasi Wirausaha Muda / UMKM Hindu Mamuju",
        objective:
          "Memetakan jenis usaha yang dimiliki pemuda Hindu (pertanian, perkebunan, kuliner, jasa, dagang).",
        target:
          "Terdatanya seluruh UMKM pemuda Hindu untuk diberikan pendampingan terarah.",
        timeline: "Tahun I (Triwulan II)",
      },
      {
        id: "eko-2",
        no: 2,
        title: "Sekolah Bisnis Pemuda & Pendampingan Legalitas UMKM (NIB/PIRT/Halal)",
        objective:
          "Meningkatkan kapasitas manajemen keuangan usaha dan membantu pengurusan izin usaha resmi.",
        target:
          "Minimal 25 pelaku usaha muda Hindu memiliki NIB dan pembukuan usaha yang tertib.",
        timeline: "Tahun I–II",
      },
      {
        id: "eko-3",
        no: 3,
        title: "Pelatihan Agribisnis Modern & Hilirisasi Produk Pertanian",
        objective:
          "Mengoptimalkan potensi lahan pertanian/perkebunan pemuda Hindu di Mamuju (kakao, sawit, hortikultura).",
        target:
          "Terbentuknya kelompok tani/usaha milenial Hindu yang menerapkan teknologi pertanian.",
        timeline: "Tahun II",
      },
      {
        id: "eko-4",
        no: 4,
        title: "Bazar Ekonomi Kreatif & Pameran Produk Pemuda Hindu",
        objective:
          "Mempromosikan produk lokal karya pemuda Hindu pada momentum hari raya atau festival daerah.",
        target:
          "Terlaksananya bazar UMKM minimal 1 kali setahun dengan omzet transaksi terukur.",
        timeline: "1x per Tahun",
      },
      {
        id: "eko-5",
        no: 5,
        title: "Pembentukan Unit Usaha Mandiri Organisasi / Koperasi Pemuda",
        objective:
          "Menciptakan sumber pendanaan mandiri yang sah dan berkelanjutan bagi kas DPK Peradah Mamuju.",
        target:
          "Berdirinya 1 unit usaha organisasi (jasa/perdagangan/koperasi) yang aktif beroperasi.",
        timeline: "Tahun II–III",
      },
    ],
  },
  {
    id: "infokom",
    num: "04",
    name: "Bidang Informasi dan Komunikasi",
    shortName: "Informasi & Komunikasi",
    wakilKetuaRole: "Wakil Ketua IV",
    wakilKetuaName: "Made Kariana",
    koordinatorName: "Vasudeva",
    policy:
      "Membangun citra positif organisasi, menyebarkan narasi Dharma yang sejuk di ruang digital, serta mengelola sistem dokumentasi dan kehumasan modern.",
    image: "/assets/kader-forum.jpg",
    items: [
      {
        id: "info-1",
        no: 1,
        title: "Pengelolaan Portal & Media Sosial Resmi DPK Peradah Mamuju",
        objective:
          "Mengoptimalkan Instagram, TikTok, Facebook, dan YouTube sebagai pusat informasi dan syiar Dharma.",
        target:
          "Minimal 2–3 konten edukatif/publikasi kegiatan terbit setiap minggu secara konsisten.",
        timeline: "Rutin / Mingguan",
      },
      {
        id: "info-2",
        no: 2,
        title: "Tim Kreatif, Dokumentasi, & Arsip Digital Organisasi",
        objective:
          "Mendokumentasikan seluruh kegiatan DPK secara profesional dalam format foto, video, dan arsip awan (cloud).",
        target:
          "100% kegiatan organisasi terdokumentasi rapi dan mudah diakses untuk laporan pertanggungjawaban.",
        timeline: "Setiap Kegiatan",
      },
      {
        id: "info-3",
        no: 3,
        title: "Pelatihan Desain Grafis, Videografi, & Konten Kreator Pemuda",
        objective:
          "Mencetak kader-kader kreatif di tiap kecamatan yang mahir memproduksi konten visual dan jurnalistik.",
        target:
          "Minimal 30 kader muda mampu membuat desain publikasi dan video pendek standar media.",
        timeline: "Tahun I",
      },
      {
        id: "info-4",
        no: 4,
        title: "Kemitraan Media Massa & Rilis Pers Kegiatan",
        objective:
          "Membangun jejaring dengan jurnalis/media lokal Sulawesi Barat agar kiprah pemuda Hindu terpublikasi luas.",
        target:
          "Setiap kegiatan besar DPK dimuat di minimal 2 media daring/cetak lokal di Mamuju.",
        timeline: "Berkala",
      },
    ],
  },
  {
    id: "agama-seni-budaya",
    num: "05",
    name: "Bidang Agama, Seni, dan Budaya",
    shortName: "Agama, Seni & Budaya",
    wakilKetuaRole: "Wakil Ketua V",
    wakilKetuaName: "I Dewa Dharma Wijaya",
    koordinatorName: "Komang Budi Arca",
    policy:
      "Memperkokoh sradha dan bhakti generasi muda Hindu serta melestarikan warisan seni budaya Hindu dan kearifan lokal Sulawesi Barat.",
    image: "/assets/pura-dawn.jpg",
    items: [
      {
        id: "asb-1",
        no: 1,
        title: "Dharma Tula & Ngobrol Santai Keagamaan Pemuda Hindu",
        objective:
          "Meningkatkan pemahaman tattwa, susila, dan upacara Hindu secara kontekstual sesuai tantangan zaman.",
        target:
          "Terlaksana rutin minimal 1 kali setiap 2 bulan secara bergilir di pura-pura se-Mamuju.",
        timeline: "Dwi-bulanan",
      },
      {
        id: "asb-2",
        no: 2,
        title: "Parade Budaya, Lomba Dharma Gita, Baleganjuran, & Ogoh-Ogoh Nyepi",
        objective:
          "Menyalurkan kreativitas seni budaya pemuda Hindu dalam menyambut Hari Suci Nyepi dan hari besar lainnya.",
        target:
          "Terselenggaranya pawai/lomba seni budaya Hindu tingkat kabupaten yang meriah dan tertib.",
        timeline: "1x per Tahun (Menjelang Nyepi)",
      },
      {
        id: "asb-3",
        no: 3,
        title: "Pelatihan Tabuh/Gamelan, Tari Tradisional, & Sarana Upakara",
        objective:
          "Melestarikan keterampilan seni tradisi dan kemandirian pembuatan banten/sarana upacara di kalangan muda.",
        target:
          "Terbentuknya sekeha tabuh/tari pemuda Hindu di tingkat kabupaten maupun kecamatan.",
        timeline: "Tahun I–II",
      },
      {
        id: "asb-4",
        no: 4,
        title: "Tirta Yatra & Simakrama Pemuda Hindu Lintas Pura",
        objective:
          "Mempererat persaudaraan (vasudhaiva kutumbakam) antar-pemuda Hindu di seluruh wilayah Kabupaten Mamuju.",
        target:
          "Terlaksananya kegiatan persembahyangan bersama dan kunjungan lintas pura minimal 2x setahun.",
        timeline: "Semesteran",
      },
    ],
  },
  {
    id: "sosial",
    num: "06",
    name: "Bidang Sosial Kemasyarakatan",
    shortName: "Sosial Kemasyarakatan",
    wakilKetuaRole: "Wakil Ketua VI",
    wakilKetuaName: "Komang Widiasa",
    koordinatorName: "Made Heriyana Setiawan",
    policy:
      "Mengimplementasikan ajaran Tat Twam Asi dan Tri Hita Karana melalui aksi kemanusiaan, kesehatan masyarakat, kepedulian lingkungan, dan toleransi lintas iman.",
    image: "/assets/aksi-hijau.jpg",
    items: [
      {
        id: "sos-1",
        no: 1,
        title: "Aksi Sosial 'Peradah Peduli' (Bakti Sosial & Donor Darah)",
        objective:
          "Membantu masyarakat kurang mampu dan mendukung ketersediaan stok darah PMI Kabupaten Mamuju.",
        target:
          "Terkumpulnya minimal 50 kantong darah dan penyaluran paket sembako pada setiap aksi.",
        timeline: "2x per Tahun",
      },
      {
        id: "sos-2",
        no: 2,
        title: "Posko Tanggap Darurat & Relawan Bencana Alam",
        objective:
          "Menyiapkan kader pemuda Hindu yang sigap membantu penanganan bencana alam di wilayah Sulawesi Barat.",
        target:
          "Terbentuknya tim relawan tanggap darurat DPK Peradah Mamuju yang terlatih.",
        timeline: "Insidental / Siaga",
      },
      {
        id: "sos-3",
        no: 3,
        title: "Kampanye Pencegahan Pernikahan Dini, Stunting, & Anti-Narkoba",
        objective:
          "Mengedukasi remaja dan pemuda Hindu tentang kesehatan reproduksi, kesiapan berkeluarga, dan bahaya narkotika.",
        target:
          "Terselenggaranya penyuluhan di tingkat kecamatan bersama BKKBN, Dinas Kesehatan, dan BNN.",
        timeline: "1x per Tahun",
      },
      {
        id: "sos-4",
        no: 4,
        title: "Gerakan Hijau Tri Hita Karana (Penanaman Pohon & Bersih Lingkungan)",
        objective:
          "Menjaga kelestarian alam dan kebersihan lingkungan pura maupun fasilitas umum di Kabupaten Mamuju.",
        target:
          "Tertanamnya minimal 500 bibit pohon dan terlaksananya aksi bersih lingkungan secara berkala.",
        timeline: "2x per Tahun",
      },
      {
        id: "sos-5",
        no: 5,
        title: "Dialog & Kemah Pemuda Lintas Agama",
        objective:
          "Memperkuat kerukunan umat beragama dan peran strategis Peradah di forum kepemudaan (KNPI/FKUB).",
        target:
          "Terlaksananya kegiatan bersama OKP lintas agama (GP Ansor, Pemuda Muhammadiyah, GAMKI, Pemuda Katolik).",
        timeline: "1x per Tahun",
      },
    ],
  },
  {
    id: "litbang",
    num: "07",
    name: "Bidang Penelitian dan Pengembangan",
    shortName: "Penelitian & Pengembangan",
    wakilKetuaRole: "Wakil Ketua VII",
    wakilKetuaName: "Komang Ardi Lesmana",
    koordinatorName: "Ni Ketut Lisma Widhi Antari",
    policy:
      "Menyediakan basis data ilmiah, kajian strategis isu keumatan dan pembangunan daerah, serta inovasi model gerakan organisasi.",
    image: "/assets/kader-forum.jpg",
    items: [
      {
        id: "lit-1",
        no: 1,
        title: "Survei Kebutuhan, Minat, & Permasalahan Pemuda Hindu Mamuju",
        objective:
          "Memetakan persoalan riil pemuda Hindu (lapangan kerja, pendidikan, pernikahan dini, migrasi) sebagai dasar program.",
        target:
          "Tersusunnya dokumen Policy Brief / laporan hasil survei sebagai acuan Rakerkab.",
        timeline: "Tahun I (Triwulan I–II)",
      },
      {
        id: "lit-2",
        no: 2,
        title: "Kajian Strategis & Rekomendasi Kebijakan Daerah",
        objective:
          "Mengkaji isu-isu pembangunan daerah Kabupaten Mamuju dan menyampaikan aspirasi umat Hindu kepada Pemda/DPRD.",
        target:
          "Minimal 1 dokumen rekomendasi kebijakan per tahun disampaikan kepada pemangku kepentingan.",
        timeline: "1x per Tahun",
      },
      {
        id: "lit-3",
        no: 3,
        title: "Monitoring, Evaluasi, & Pengukuran Kinerja Bidang (KPI Organisasi)",
        objective:
          "Mengukur tingkat keberhasilan dan dampak dari setiap program kerja yang dijalankan oleh 8 bidang.",
        target:
          "Tersusunnya rapor evaluasi kinerja kepengurusan setiap semester sebagai bahan Rapat Pleno.",
        timeline: "Semesteran",
      },
      {
        id: "lit-4",
        no: 4,
        title: "Inkubasi Inovasi Program & Pengembangan Kemitraan Strategis",
        objective:
          "Merancang model program baru yang relevan dengan tren pemuda generasi Z dan Alpha.",
        target:
          "Lahirnya minimal 2 program inovatif unggulan DPK Peradah Mamuju selama satu periode.",
        timeline: "Tahun II–III",
      },
    ],
  },
  {
    id: "pemuda-olahraga-esport",
    num: "08",
    name: "Bidang Pemuda, Olahraga, dan e-Sport",
    shortName: "Pemuda, Olahraga & e-Sport",
    wakilKetuaRole: "Wakil Ketua VIII",
    wakilKetuaName: "Ketut Sudiastawa",
    koordinatorName: "Komang Agu Riawan",
    policy:
      "Mewadahi minat, bakat, kebugaran jasmani, dan prestasi generasi muda Hindu di bidang olahraga konvensional maupun olahraga elektronik (e-sport).",
    image: "/assets/aksi-hijau.jpg",
    items: [
      {
        id: "por-1",
        no: 1,
        title: "Pekan Olahraga Pemuda Hindu (POR-Peradah) Kabupaten Mamuju",
        objective:
          "Menjaring bibit atlet muda Hindu dan mempererat sportivitas antar-pemuda se-Kabupaten Mamuju.",
        target:
          "Terselenggaranya turnamen cabang olahraga populer (futsal, bola voli, bulu tangkis, tenis meja).",
        timeline: "1x per Tahun",
      },
      {
        id: "por-2",
        no: 2,
        title: "Turnamen E-Sport Pemuda Hindu (Mobile Legends, PUBG, e-Football)",
        objective:
          "Mengarahkan hobi gim digital generasi muda menjadi aktivitas kompetitif yang sehat, positif, dan berprestasi.",
        target:
          "Terselenggaranya turnamen e-sport tahunan dan terbentuknya tim e-sport binaan DPK Mamuju.",
        timeline: "1x per Tahun",
      },
      {
        id: "por-3",
        no: 3,
        title: "Klub Olahraga Rutin & Senam/Yoga Sehat Bersama",
        objective:
          "Membudayakan pola hidup sehat di kalangan pengurus dan pemuda Hindu melalui latihan rutin mingguan.",
        target:
          "Terbentuknya jadwal latihan rutin mingguan (futsal/voli/yoga) yang diikuti pemuda lintas banjar/pura.",
        timeline: "Rutin / Mingguan",
      },
      {
        id: "por-4",
        no: 4,
        title: "Pengiriman Kontingen Pemuda Hindu pada Ajang Tingkat Provinsi/Nasional",
        objective:
          "Memfasilitasi atlet atau tim seni-olahraga-esport berprestasi untuk mewakili Mamuju pada ajang DPP/DPN.",
        target:
          "Terkirimnya delegasi terbaik DPK Mamuju pada setiap kompetisi tingkat Sulawesi Barat maupun Nasional.",
        timeline: "Sesuai Jadwal Event",
      },
    ],
  },
]

export const TOTAL_PROGRAM_COUNT = PROGRAM_DIVISIONS.reduce(
  (sum, division) => sum + division.items.length,
  0
)

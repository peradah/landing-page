import { type TreeItemData } from "@ui-sdk/react/tree"

import { getInitials } from "@/lib/format"

export type OrgTier = "penasihat" | "pimpinan" | "harian" | "bidang" | "anggota"

export interface OrgPerson {
  id: string
  initials: string
  name: string
  role: string
  division: string
  tier: OrgTier
  tierLabel: string
  tint: "tint-crimson" | "tint-obsidian" | "tint-blush"
  period: string
  district: string
  focus: string
  bio: string
  responsibilities: string[]
  programs: string[]
  email?: string
  schedule?: string
  parentId: string | null
  children?: OrgPerson[]
}

const PERIOD = "2026–2029"
const DISTRICT = "Kabupaten Mamuju"

type PersonDraft = Omit<
  OrgPerson,
  "initials" | "period" | "district" | "programs"
> & {
  period?: string
  district?: string
  programs?: string[]
}

function makePerson(draft: PersonDraft): OrgPerson {
  return {
    initials: getInitials(draft.name),
    period: draft.period ?? PERIOD,
    district: draft.district ?? DISTRICT,
    programs: draft.programs ?? [],
    ...draft,
  }
}

export const DEWAN_PENASIHAT: OrgPerson[] = [
  makePerson({
    id: "penasihat-ketua",
    name: "I Wayan Buja",
    role: "Ketua Dewan Penasihat",
    division: "Dewan Penasihat",
    tier: "penasihat",
    tierLabel: "Dewan Penasihat",
    tint: "tint-obsidian",
    focus:
      "Memberikan arahan kebijaksanaan, penguatan nilai dharma, serta pembinaan strategis bagi DPK Peradah Mamuju Periode 2026–2029.",
    bio: "Memimpin unsur Dewan Penasihat DPK Peradah Indonesia Kabupaten Mamuju dalam mendampingi arah kebijakan dan kesinambungan kaderisasi lintas generasi.",
    responsibilities: [
      "Memberikan nasihat dan pertimbangan strategis pada forum musyawarah serta Rapat Kerja Daerah.",
      "Menjaga kesinambungan nilai dharma dan etika organisasi lintas periode kepengurusan.",
      "Menjadi penghubung bersama tokoh umat, tetua adat, dan lembaga keumatan di Kabupaten Mamuju.",
    ],
    parentId: null,
  }),
  ...[
    { id: "penasihat-1", name: "I Wayan Santika", tint: "tint-crimson" as const },
    { id: "penasihat-2", name: "I Putu Yasa", tint: "tint-blush" as const },
    { id: "penasihat-3", name: "I Made Rajin", tint: "tint-obsidian" as const },
    { id: "penasihat-4", name: "Putu Murta", tint: "tint-crimson" as const },
    {
      id: "penasihat-5",
      name: "I Komang Wisnu Wardanayasa",
      tint: "tint-blush" as const,
    },
    {
      id: "penasihat-6",
      name: "I Wayan Putra Suarjana",
      tint: "tint-obsidian" as const,
    },
    { id: "penasihat-7", name: "I Wayan Sumantara", tint: "tint-crimson" as const },
    {
      id: "penasihat-8",
      name: "Gede Cameng Janardana",
      tint: "tint-blush" as const,
    },
  ].map((member) =>
    makePerson({
      id: member.id,
      name: member.name,
      role: "Anggota Dewan Penasihat",
      division: "Dewan Penasihat",
      tier: "penasihat",
      tierLabel: "Dewan Penasihat",
      tint: member.tint,
      focus:
        "Pendampingan kebijakan, pembinaan nilai dharma, serta dukungan sinergi umat Hindu di Kabupaten Mamuju.",
      bio: "Anggota Dewan Penasihat DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029.",
      responsibilities: [
        "Memberikan masukan konstruktif atas rencana kerja dan pelaksanaan program pengurus.",
        "Mendampingi sinergi Peradah Mamuju bersama lembaga keumatan dan masyarakat daerah.",
      ],
      parentId: null,
    })
  ),
]

interface BidangSpec {
  key: string
  roman: string
  division: string
  tint: "tint-crimson" | "tint-obsidian" | "tint-blush"
  wakilKetua: string
  koordinator: string
  anggota: [string, string]
  wakilFocus: string
  koordinatorFocus: string
  anggotaFocus: string
  wakilTasks: string[]
  koordinatorTasks: string[]
  anggotaTasks: string[]
}

const BIDANG_SPECS: BidangSpec[] = [
  {
    key: "organisasi",
    roman: "I",
    division: "Bidang Organisasi dan Keanggotaan",
    tint: "tint-crimson",
    wakilKetua: "I Wayan Darmayasa",
    koordinator: "Made Sunariyasa",
    anggota: ["I Putu Edi Wardiana", "Putu Apriliani"],
    wakilFocus:
      "Penguatan struktur organisasi, konsolidasi keanggotaan, dan pembinaan komisariat di tingkat kecamatan.",
    koordinatorFocus:
      "Pelaksanaan pendataan anggota, konsolidasi kader, dan tata kelola keanggotaan aktif.",
    anggotaFocus:
      "Mendukung pendataan keanggotaan dan pelaksanaan konsolidasi organisasi di lapangan.",
    wakilTasks: [
      "Mengarahkan konsolidasi struktur organisasi dan keanggotaan di Kabupaten Mamuju.",
      "Mengoordinasikan pembinaan komisariat serta penertiban administrasi keanggotaan.",
    ],
    koordinatorTasks: [
      "Melaksanakan pendataan anggota aktif serta penerimaan kader baru.",
      "Mengoordinasikan kegiatan penguatan kelembagaan bersama anggota bidang.",
    ],
    anggotaTasks: [
      "Membantu pemutakhiran basis data anggota dan agenda konsolidasi bidang.",
      "Mendukung persiapan teknis forum musyawarah serta temu kader.",
    ],
  },
  {
    key: "pendidikan-sdm",
    roman: "II",
    division: "Bidang Pendidikan dan Pengembangan SDM",
    tint: "tint-obsidian",
    wakilKetua: "I Putu Dita Yasa",
    koordinator: "I Gede Eka Windu Saputra",
    anggota: ["Ni Wayan Sukiningsih", "Made Rio"],
    wakilFocus:
      "Pengembangan kapasitas kepemimpinan, kurikulum kaderisasi, dan pendampingan pendidikan pelajar serta mahasiswa Hindu.",
    koordinatorFocus:
      "Penyelenggaraan kelas kaderisasi, pelatihan kepemimpinan, dan peningkatan kompetensi pemuda.",
    anggotaFocus:
      "Mendukung fasilitasi pelatihan, modul pembelajaran, dan pendampingan peserta kaderisasi.",
    wakilTasks: [
      "Menetapkan arah program pendidikan karakter dan pengembangan kualitas SDM pemuda Hindu.",
      "Mengoordinasikan sekolah kepemimpinan, seminar, dan peningkatan kapasitas kader.",
    ],
    koordinatorTasks: [
      "Menyusun jadwal dan materi pelatihan pengembangan SDM kader.",
      "Mengoordinasikan narasumber dan fasilitator dalam program pendidikan pemuda.",
    ],
    anggotaTasks: [
      "Menyiapkan perlengkapan, daftar hadir, dan materi kegiatan pendidikan.",
      "Mendampingi peserta pelatihan selama dan setelah kelas kaderisasi.",
    ],
  },
  {
    key: "ekonomi",
    roman: "III",
    division: "Bidang Ekonomi dan Pengembangan Kewirausahaan",
    tint: "tint-blush",
    wakilKetua: "Made Sudarnaya",
    koordinator: "I Kadek Dharma",
    anggota: ["Dewa Kadek Sastra", "Kadek Ambar Wati"],
    wakilFocus:
      "Mendorong kemandirian ekonomi pemuda melalui kewirausahaan, penguatan UMKM, dan jejaring usaha lokal.",
    koordinatorFocus:
      "Pendampingan usaha rintisan kader, klinik UMKM, dan pengembangan unit ekonomi kreatif.",
    anggotaFocus:
      "Mendukung pendataan pelaku usaha muda, promosi produk, serta operasional program kewirausahaan.",
    wakilTasks: [
      "Merancang strategi pemberdayaan ekonomi dan inkubasi wirausaha muda Hindu.",
      "Membangun kemitraan dengan pelaku UMKM, koperasi, dan mitra ekonomi daerah.",
    ],
    koordinatorTasks: [
      "Mengoordinasikan pelatihan kewirausahaan serta pendampingan produk kader.",
      "Mengelola kolaborasi pameran dan pemasaran unit usaha pemuda.",
    ],
    anggotaTasks: [
      "Membantu pendataan UMKM pemuda dan katalog produk lokal kader.",
      "Mendukung pelaksanaan bazar, lokakarya, dan kemitraan usaha.",
    ],
  },
  {
    key: "infokom",
    roman: "IV",
    division: "Bidang Informasi dan Komunikasi",
    tint: "tint-crimson",
    wakilKetua: "Made Kariana",
    koordinator: "Vasudeva",
    anggota: ["Putu Hendra Mahendra", "Kadek Agastya Permana"],
    wakilFocus:
      "Pengelolaan komunikasi publik, ekosistem media digital, publikasi kegiatan, dan citra organisasi yang modern.",
    koordinatorFocus:
      "Pengelolaan kanal digital, dokumentasi visual, serta penyebaran informasi resmi organisasi.",
    anggotaFocus:
      "Mendukung produksi konten digital, dokumentasi, pengembangan media, dan publikasi kegiatan.",
    wakilTasks: [
      "Mengarahkan strategi komunikasi publik, kehumasan, dan transformasi digital DPK.",
      "Memastikan informasi agenda dan karya organisasi tersampaikan secara akurat dan inspiratif.",
    ],
    koordinatorTasks: [
      "Mengoordinasikan produksi publikasi, pengelolaan website, dan kanal media sosial.",
      "Mengawal standar dokumentasi visual serta peliputan kegiatan organisasi.",
    ],
    anggotaTasks: [
      "Menyiapkan desain grafis, dokumentasi foto/video, dan materi publikasi digital.",
      "Mendukung pengelolaan platform informasi dan distribusi berita kegiatan.",
    ],
  },
  {
    key: "agama-seni-budaya",
    roman: "V",
    division: "Bidang Agama, Seni, dan Budaya",
    tint: "tint-obsidian",
    wakilKetua: "I Dewa Dharma Wijaya",
    koordinator: "Komang Budi Arca",
    anggota: ["Gusti Alyeza Stedy", "Kadek Agus Susilo"],
    wakilFocus:
      "Penguatan sraddha bhakti, pelaksanaan Dharma Tula, pelestarian seni tradisi, dan harmoni budaya Nusantara.",
    koordinatorFocus:
      "Pengelolaan agenda keagamaan pemuda, pesantian, sanggar seni tari, dan tabuh.",
    anggotaFocus:
      "Mendukung pelaksanaan persembahyangan bersama, latihan kesenian, dan kegiatan hari suci.",
    wakilTasks: [
      "Mengarahkan program pembinaan keagamaan pemuda serta pelestarian seni dan budaya.",
      "Mengoordinasikan sinergi dengan pura, PHDI, dan komunitas seni daerah.",
    ],
    koordinatorTasks: [
      "Menyelenggarakan Dharma Tula, pesantian, serta pentas seni budaya pemuda.",
      "Mengoordinasikan keterlibatan kader dalam upacara hari suci dan festival budaya.",
    ],
    anggotaTasks: [
      "Membantu persiapan teknis acara keagamaan, latihan seni, dan perlengkapan pentas.",
      "Mendukung pendampingan komunitas seni dan kelompok dharma gita pemuda.",
    ],
  },
  {
    key: "sosial",
    roman: "VI",
    division: "Bidang Sosial Kemasyarakatan",
    tint: "tint-blush",
    wakilKetua: "Komang Widiasa",
    koordinator: "Made Heriyana Setiawan",
    anggota: ["Widyatma Arya Sawitra", "Sartika"],
    wakilFocus:
      "Aksi bakti sosial, kemanusiaan, kepedulian lingkungan, dan solidaritas lintas masyarakat Kabupaten Mamuju.",
    koordinatorFocus:
      "Pelaksanaan kegiatan donor darah, bakti sosial, aksi lingkungan, dan tim relawan cepat tanggap.",
    anggotaFocus:
      "Mendukung mobilisasi relawan, distribusi bantuan sosial, serta aksi lapangan kemasyarakatan.",
    wakilTasks: [
      "Mengarahkan program pengabdian masyarakat, bakti sosial, dan aksi kemanusiaan.",
      "Membangun kolaborasi lintas komunitas pemuda dan lembaga sosial daerah.",
    ],
    koordinatorTasks: [
      "Mengoordinasikan aksi sosial, donor darah, dan pelestarian lingkungan.",
      "Menggerakkan tim relawan pemuda dalam kegiatan kemanusiaan.",
    ],
    anggotaTasks: [
      "Membantu logistik, pendataan penerima manfaat, dan pelaksanaan aksi lapangan.",
      "Mendukung koordinasi relawan bersama komunitas mitra setempat.",
    ],
  },
  {
    key: "litbang",
    roman: "VII",
    division: "Bidang Penelitian dan Pengembangan",
    tint: "tint-crimson",
    wakilKetua: "Komang Ardi Lesmana",
    koordinator: "Ni Ketut Lisma Widhi Antari",
    anggota: ["I Gede Kubon", "Nelmi"],
    wakilFocus:
      "Kajian strategis kepemudaan, evaluasi dampak program, dan pengembangan inovasi organisasi berbasis data.",
    koordinatorFocus:
      "Pengumpulan data kebutuhan pemuda, penyusunan kajian program, dan evaluasi berkala.",
    anggotaFocus:
      "Mendukung survei lapangan, pengolahan data kajian, dan dokumentasi rekomendasi program.",
    wakilTasks: [
      "Mengarahkan agenda riset, pemetaan potensi pemuda, dan inovasi program kerja.",
      "Menyusun rekomendasi strategis berdasarkan evaluasi pelaksanaan program DPK.",
    ],
    koordinatorTasks: [
      "Mengoordinasikan survei, kajian isu kepemudaan, dan pengukuran capaian bidang.",
      "Menyusun laporan hasil penelitian dan pengembangan untuk rapat pleno.",
    ],
    anggotaTasks: [
      "Membantu pengumpulan data, pencatatan observasi, dan rekapitulasi survei kader.",
      "Mendukung penyusunan materi kajian dan evaluasi program kegiatan.",
    ],
  },
  {
    key: "pemuda-olahraga-esport",
    roman: "VIII",
    division: "Bidang Pemuda, Olahraga, dan e-Sport",
    tint: "tint-obsidian",
    wakilKetua: "Ketut Sudiastawa",
    koordinator: "Komang Agu Riawan",
    anggota: ["Indra Swara", "Ketut Yudi Astawa"],
    wakilFocus:
      "Pengembangan minat bakat generasi muda melalui olahraga rutin, turnamen persahabatan, dan komunitas e-Sport sehat.",
    koordinatorFocus:
      "Penyelenggaraan turnamen olahraga, komunitas e-Sport, dan kegiatan kebersamaan pemuda.",
    anggotaFocus:
      "Mendukung operasional pertandingan, jadwal latihan bersama, dan pendampingan komunitas minat bakat.",
    wakilTasks: [
      "Mengarahkan pembinaan minat bakat pemuda di bidang olahraga dan e-Sport.",
      "Membangun jejaring turnamen persahabatan lintas organisasi kepemudaan.",
    ],
    koordinatorTasks: [
      "Mengoordinasikan kompetisi olahraga, agenda kebugaran, dan turnamen e-Sport.",
      "Mengelola registrasi tim serta pembinaan komunitas olahraga pemuda.",
    ],
    anggotaTasks: [
      "Membantu persiapan teknis lapangan, bracket turnamen, dan perangkat pertandingan.",
      "Mendukung koordinasi peserta dan komunitas olahraga serta e-Sport.",
    ],
  },
]

function buildBidangBranch(spec: BidangSpec): OrgPerson {
  const wakilId = `wakil-ketua-${spec.key}`
  const koordinatorId = `koordinator-${spec.key}`

  return makePerson({
    id: wakilId,
    name: spec.wakilKetua,
    role: `Wakil Ketua ${spec.roman}`,
    division: spec.division,
    tier: "harian",
    tierLabel: "Pengurus Harian",
    tint: spec.tint,
    focus: spec.wakilFocus,
    bio: `Wakil Ketua ${spec.roman} (${spec.division}) DPK Peradah Indonesia Kabupaten Mamuju Periode ${PERIOD}.`,
    responsibilities: spec.wakilTasks,
    parentId: "ketua",
    children: [
      makePerson({
        id: koordinatorId,
        name: spec.koordinator,
        role: "Koordinator Bidang",
        division: spec.division,
        tier: "bidang",
        tierLabel: "Koordinator Bidang",
        tint: spec.tint,
        focus: spec.koordinatorFocus,
        bio: `Koordinator ${spec.division} DPK Peradah Indonesia Kabupaten Mamuju Periode ${PERIOD}.`,
        responsibilities: spec.koordinatorTasks,
        parentId: wakilId,
        children: spec.anggota.map((memberName, index) =>
          makePerson({
            id: `anggota-${spec.key}-${index + 1}`,
            name: memberName,
            role: "Anggota Bidang",
            division: spec.division,
            tier: "anggota",
            tierLabel: "Anggota Bidang",
            tint: "tint-blush",
            focus: spec.anggotaFocus,
            bio: `Anggota ${spec.division} DPK Peradah Indonesia Kabupaten Mamuju Periode ${PERIOD}.`,
            responsibilities: spec.anggotaTasks,
            parentId: koordinatorId,
          })
        ),
      }),
    ],
  })
}

export const PENGURUS_TREE: OrgPerson = makePerson({
  id: "ketua",
  name: "Komang Agus Sukra A",
  role: "Ketua",
  division: "Pengurus Harian",
  tier: "pimpinan",
  tierLabel: "Pengurus Harian",
  tint: "tint-crimson",
  focus:
    "Memimpin arah kebijakan organisasi, konsolidasi seluruh bidang kerja, serta representasi strategis DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029.",
  bio: "Ketua Dewan Pimpinan Kabupaten Peradah Indonesia Kabupaten Mamuju Periode 2026–2029 yang menggerakkan kolaborasi pemuda Hindu berbasis semangat BERAKSI.",
  responsibilities: [
    "Menetapkan arah kebijakan strategis dan mengevaluasi capaian program kerja DPK.",
    "Memimpin rapat pleno pengurus harian serta mengoordinasikan 8 bidang kerja.",
    "Mewakili DPK Peradah Mamuju dalam forum DPD/DPP Peradah, pemerintah daerah, dan lintas organisasi.",
  ],
  parentId: null,
  children: [
    makePerson({
      id: "sekretaris",
      name: "Putu Aditya Putra",
      role: "Sekretaris",
      division: "Kesekretariatan",
      tier: "harian",
      tierLabel: "Pengurus Harian",
      tint: "tint-obsidian",
      focus:
        "Tata kelola administrasi organisasi, persuratan resmi, pengarsipan, dan sinkronisasi agenda lintas bidang.",
      bio: "Sekretaris DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029 yang mengawal ketertiban administrasi dan koordinasi operasional organisasi.",
      responsibilities: [
        "Mengelola tata persuratan, notulensi rapat pleno, dan laporan periodik organisasi.",
        "Menyelaraskan kalender kegiatan bersama seluruh Wakil Ketua dan Koordinator Bidang.",
        "Mengoordinasikan Wakil Sekretaris I dan II dalam operasional kesekretariatan.",
      ],
      parentId: "ketua",
      children: [
        makePerson({
          id: "wakil-sekretaris-1",
          name: "Alfina Nilam Maulidya",
          role: "Wakil Sekretaris I",
          division: "Kesekretariatan",
          tier: "bidang",
          tierLabel: "Pengurus Harian",
          tint: "tint-blush",
          focus:
            "Mendampingi tata kelola surat-menyurat, dokumentasi rapat, dan koordinasi administrasi bidang.",
          bio: "Wakil Sekretaris I DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029.",
          responsibilities: [
            "Membantu penyusunan surat resmi, undangan, serta notulensi rapat pengurus.",
            "Mendukung kelancaran administrasi kegiatan lintas bidang.",
          ],
          parentId: "sekretaris",
        }),
        makePerson({
          id: "wakil-sekretaris-2",
          name: "Kadek Mandasari",
          role: "Wakil Sekretaris II",
          division: "Kesekretariatan",
          tier: "bidang",
          tierLabel: "Pengurus Harian",
          tint: "tint-blush",
          focus:
            "Pengelolaan arsip organisasi, rekapitulasi daftar hadir, dan administrasi keanggotaan sekretariat.",
          bio: "Wakil Sekretaris II DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029.",
          responsibilities: [
            "Menata arsip surat keputusan, laporan kegiatan, dan dokumen organisasi.",
            "Membantu pencatatan agenda serta inventaris kesekretariatan.",
          ],
          parentId: "sekretaris",
        }),
      ],
    }),
    ...BIDANG_SPECS.map(buildBidangBranch),
    makePerson({
      id: "bendahara",
      name: "Ni Putu Derina Yunita",
      role: "Bendahara",
      division: "Kebendaharaan",
      tier: "harian",
      tierLabel: "Pengurus Harian",
      tint: "tint-obsidian",
      focus:
        "Tata kelola keuangan organisasi yang transparan, perencanaan anggaran, dan akuntabilitas laporan kas.",
      bio: "Bendahara DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029 yang mengelola arus kas dan transparansi keuangan organisasi.",
      responsibilities: [
        "Menyusun rencana anggaran kegiatan dan laporan pertanggungjawaban keuangan secara berkala.",
        "Mengawasi penerimaan, pengeluaran, dan pencatatan kas organisasi.",
        "Mengoordinasikan Wakil Bendahara I dan II dalam pengelolaan administrasi keuangan.",
      ],
      parentId: "ketua",
      children: [
        makePerson({
          id: "wakil-bendahara-1",
          name: "Ketut Tiara Adelia",
          role: "Wakil Bendahara I",
          division: "Kebendaharaan",
          tier: "bidang",
          tierLabel: "Pengurus Harian",
          tint: "tint-blush",
          focus:
            "Mendampingi pencatatan arus kas, penganggaran program bidang, dan verifikasi bukti transaksi.",
          bio: "Wakil Bendahara I DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029.",
          responsibilities: [
            "Membantu pembukuan pemasukan dan pengeluaran operasional kegiatan.",
            "Menyiapkan rekapitulasi realisasi anggaran setiap kegiatan bidang.",
          ],
          parentId: "bendahara",
        }),
        makePerson({
          id: "wakil-bendahara-2",
          name: "Ni Ketut Tania Oktaviani",
          role: "Wakil Bendahara II",
          division: "Kebendaharaan",
          tier: "bidang",
          tierLabel: "Pengurus Harian",
          tint: "tint-blush",
          focus:
            "Pengarsipan bukti transaksi, pengelolaan iuran gotong royong, dan dukungan pelaporan keuangan.",
          bio: "Wakil Bendahara II DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029.",
          responsibilities: [
            "Menata bukti kas dan arsip pertanggungjawaban keuangan kegiatan.",
            "Mendukung pelaporan transparansi keuangan pada rapat pleno.",
          ],
          parentId: "bendahara",
        }),
      ],
    }),
  ],
})

export const DEFAULT_EXPANDED_IDS: string[] = [
  "ketua",
  "sekretaris",
  "bendahara",
  ...BIDANG_SPECS.map((spec) => `wakil-ketua-${spec.key}`),
]

export function flattenOrgTree(root: OrgPerson): OrgPerson[] {
  const result: OrgPerson[] = []
  const visit = (node: OrgPerson) => {
    result.push(node)
    node.children?.forEach(visit)
  }
  visit(root)
  return result
}

export const ALL_EXEC_PEOPLE: OrgPerson[] = flattenOrgTree(PENGURUS_TREE)

export const ALL_ORG_PEOPLE: OrgPerson[] = [
  ...DEWAN_PENASIHAT,
  ...ALL_EXEC_PEOPLE,
]

export const ORG_PEOPLE_BY_ID: Record<string, OrgPerson> = Object.fromEntries(
  ALL_ORG_PEOPLE.map((person) => [person.id, person])
)

export function toTreeItemData(person: OrgPerson): TreeItemData {
  return {
    value: person.id,
    label: `${person.name} — ${person.role}`,
    children: person.children?.map(toTreeItemData),
  }
}

export const PENGURUS_TREE_DATA: TreeItemData[] = [toTreeItemData(PENGURUS_TREE)]

export function getAncestorIds(id: string): string[] {
  const ancestors: string[] = []
  let cursor = ORG_PEOPLE_BY_ID[id]?.parentId ?? null
  while (cursor) {
    ancestors.push(cursor)
    cursor = ORG_PEOPLE_BY_ID[cursor]?.parentId ?? null
  }
  return ancestors
}

export function countDescendants(person: OrgPerson): number {
  if (!person.children || person.children.length === 0) return 0
  return person.children.reduce(
    (sum, child) => sum + 1 + countDescendants(child),
    0
  )
}

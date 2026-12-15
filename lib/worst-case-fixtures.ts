import { type OrgPerson } from "@/lib/pengurus-tree-data"
import { type GalleryItem, type NewsItem } from "@/lib/peradah-data"

export const WORST_CASE_PEOPLE: OrgPerson[] = [
  {
    id: "wc-1",
    initials: "AW",
    name: "Aleksandra Wiśniewska-Kowalczyk",
    role: "Senior Koordinator Pengembangan Infrastruktur Kaderisasi & Hubungan Lintas Lembaga Daerah",
    division: "Pengembangan Organisasi & Kemitraan Strategis",
    tier: "harian",
    tierLabel: "Pengurus Harian",
    tint: "tint-crimson",
    period: "2026–2029",
    district: "Kecamatan Kalumpang Bagian Hulu",
    focus: "",
    bio: "Pengurus dengan nama panjang bertanda hubung dan diakritik serta surel panjang tanpa spasi untuk menguji pembungkusan teks.",
    responsibilities: [],
    programs: [],
    email: "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
    schedule: "Setiap Senin–Sabtu · 08.00–21.00 WITA",
    parentId: null,
  },
  {
    id: "wc-2",
    initials: "J",
    name: "Jo",
    role: "Anggota",
    division: "Bidang Agama, Seni, dan Budaya",
    tier: "anggota",
    tierLabel: "Anggota Bidang",
    tint: "tint-blush",
    period: "2026–2029",
    district: "Mamuju",
    focus: "Fokus singkat.",
    bio: "Nama sangat pendek dua huruf.",
    responsibilities: ["Membantu kegiatan rutin."],
    programs: [],
    email: "a@b.test",
    schedule: "Sabtu",
    parentId: "wc-1",
  },
  {
    id: "wc-3",
    initials: "ĐH",
    name: "Đặng Thị Ngọc Hân",
    role: "Koordinator Benachrichtigungseinstellungen",
    division: "Bidang Informasi dan Komunikasi",
    tier: "bidang",
    tierLabel: "Koordinator Bidang",
    tint: "tint-obsidian",
    period: "2026–2029",
    district: "Simboro",
    focus: "Menguji diakritik bertumpuk dan kata majemuk panjang tanpa spasi.",
    bio: "Nama dengan diakritik bertumpuk agar tidak terpotong oleh line-height sempit.",
    responsibilities: ["Memastikan teks tidak terpotong vertikal."],
    programs: [],
    email: "first.last+billing-notifications@example.com",
    schedule: "Mingguan",
    parentId: "wc-1",
  },
]

export const WORST_CASE_NEWS: NewsItem[] = [
  {
    id: "wc-news-1",
    slug: "worst-case-long-headline",
    category: "Kaderisasi",
    date: "31 Desember 2026",
    readTime: "12 mnt baca",
    author: "Christopher Alexander Montgomery III",
    location: "https://example.com/workspaces/mamuju/kaderisasi/dokumen-rapat-kerja-daerah",
    image: "/assets/kader-forum.jpg",
    title:
      "Benachrichtigungseinstellungen: Konsolidasi Kader Pemuda Hindu Lintas Kecamatan Kabupaten Mamuju Sulawesi Barat Tahun 2026–2027",
    excerpt:
      "Ringkasan berita sangat panjang untuk menguji line-clamp pada kartu daftar berita agar tinggi kartu tetap konsisten dan tidak merusak kisi responsif pada layar 320px hingga 2560px.",
    body: [
      "Paragraf dengan tautan tak terputus https://example.com/workspaces/peradah/projects/rakerda-2026/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved yang harus membungkus rapi di layar kecil.",
    ],
  },
]

export const WORST_CASE_GALLERY: GalleryItem[] = [
  {
    id: "wc-gal-1",
    category: "Dharma",
    wide: true,
    image: "/assets/pura-dawn.jpg",
    title:
      "Dokumentasi Rangkaian Kegiatan Tirta Yatra, Dharma Tula, dan Pesantian Pemuda Hindu Kabupaten Mamuju 2026",
    location: "Pura Agung Manakarra & Wilayah Perbukitan Kalumpang",
    date: "31 Desember 2026",
    meta: "Kalumpang · Bina Dharma",
    desc: "Deskripsi sangat panjang untuk memastikan penampil gambar menjaga proporsi foto utama dan tidak mendorong strip thumbnail keluar dari layar pada perangkat dengan tinggi viewport terbatas.",
  },
]

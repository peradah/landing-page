export const DEFAULT_WHATSAPP_NUMBER = "6285696809798"

export interface SubmissionWhatsAppPayload {
  type: "kontak" | "gabung"
  nama: string
  kecamatan: string
  kontak: string
  topik: string
  pesan?: string
}

export function extractWhatsAppNumber(phoneOrHref?: string | null): string {
  if (!phoneOrHref) return DEFAULT_WHATSAPP_NUMBER
  const digits = phoneOrHref.replace(/\D/g, "")
  if (digits.length < 8) return DEFAULT_WHATSAPP_NUMBER
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`
  }
  return digits
}

export function buildSubmissionWhatsAppUrl(
  payload: SubmissionWhatsAppPayload,
  phoneOrHref?: string | null
): string {
  const number = extractWhatsAppNumber(phoneOrHref)
  const trimmedMessage = payload.pesan?.trim()

  const lines =
    payload.type === "gabung"
      ? [
          "Om Swastyastu Admin DPK Peradah Mamuju,",
          "",
          "Saya ingin mendaftar sebagai Kader Peradah Mamuju:",
          `• Nama: ${payload.nama.trim()}`,
          `• Kecamatan: ${payload.kecamatan.trim()}`,
          `• Kontak: ${payload.kontak.trim()}`,
          `• Minat Bidang: ${payload.topik.trim()}`,
          ...(trimmedMessage ? [`• Motivasi/Catatan: ${trimmedMessage}`] : []),
        ]
      : [
          "Om Swastyastu Admin DPK Peradah Mamuju,",
          "",
          "Saya mengirim pesan melalui website Peradah Mamuju:",
          `• Nama: ${payload.nama.trim()}`,
          `• Kecamatan: ${payload.kecamatan.trim()}`,
          `• Kontak: ${payload.kontak.trim()}`,
          `• Keperluan: ${payload.topik.trim()}`,
          ...(trimmedMessage ? [`• Pesan: ${trimmedMessage}`] : []),
        ]

  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join("\n"))}`
}

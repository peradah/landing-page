import { PeradahLandingPage } from "@/components/peradah/landing-page"
import {
  getAgendas,
  getAllNews,
  getGalleryItems,
  getProgramDivisions,
  getSiteSettings,
} from "@/lib/cms/queries"

export const dynamic = "force-dynamic"

export default async function Page() {
  const [news, agendas, gallery, programDivisions, settings] =
    await Promise.all([
      getAllNews(),
      getAgendas(),
      getGalleryItems(),
      getProgramDivisions(),
      getSiteSettings(),
    ])

  return (
    <PeradahLandingPage
      news={news}
      agendas={agendas}
      gallery={gallery}
      programDivisions={programDivisions}
      settings={settings}
    />
  )
}

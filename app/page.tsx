import { PeradahLandingPage } from "@/components/peradah/landing-page"
import {
  getAgendas,
  getAllNews,
  getGalleryItems,
  getLocalUnits,
  getProgramDivisions,
  getSiteSettings,
} from "@/lib/cms/queries"

export const dynamic = "force-dynamic"

export default async function Page() {
  const [news, agendas, gallery, programDivisions, localUnits, settings] =
    await Promise.all([
      getAllNews(),
      getAgendas(),
      getGalleryItems(),
      getProgramDivisions(),
      getLocalUnits(),
      getSiteSettings(),
    ])

  return (
    <PeradahLandingPage
      news={news}
      agendas={agendas}
      gallery={gallery}
      programDivisions={programDivisions}
      localUnits={localUnits}
      settings={settings}
    />
  )
}

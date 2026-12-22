import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  User,
} from "lucide-react"

import { ArticleComments } from "@/components/peradah/article-comments"
import { ArticleShareBar } from "@/components/peradah/article-share-bar"
import { SiteFooter } from "@/components/peradah/site-footer"
import { SiteNavbar } from "@/components/peradah/site-navbar"
import { Separator } from "@/components/ui/separator"
import {
  getAllNews,
  getNewsArticleBySlug,
  getNewsCommentsBySlug,
} from "@/lib/cms/queries"
import { isRichHtmlBody, sanitizeRichHtml } from "@/lib/cms/rich-text"
import { getSiteUrl, resolveAbsoluteUrl } from "@/lib/site-url"

export const dynamic = "force-dynamic"

interface NewsDetailPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: NewsDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const article = await getNewsArticleBySlug(slug)
  if (!article) {
    return { title: "Berita Tidak Ditemukan — Peradah Mamuju" }
  }

  const siteUrl = getSiteUrl()
  const articleUrl = resolveAbsoluteUrl(`/berita/${article.slug}`, siteUrl)
  const imageUrl = resolveAbsoluteUrl(
    article.image?.trim() || "/assets/pura-dawn.jpg",
    siteUrl
  )

  return {
    title: `${article.title} — Peradah Mamuju`,
    description: article.excerpt,
    keywords: [
      article.category,
      article.location,
      "Peradah Mamuju",
      "DPK Peradah Indonesia Kabupaten Mamuju",
      "Pemuda Hindu Mamuju",
    ],
    authors: [{ name: article.author }],
    alternates: {
      canonical: articleUrl,
    },
    openGraph: {
      type: "article",
      locale: "id_ID",
      siteName: "DPK Peradah Indonesia Kabupaten Mamuju",
      url: articleUrl,
      title: article.title,
      description: article.excerpt,
      authors: [article.author],
      section: article.category,
      modifiedTime: article.updatedAt,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [imageUrl],
    },
  }
}

export default async function NewsDetailPage({ params }: NewsDetailPageProps) {
  const { slug } = await params
  const [article, allNews, comments] = await Promise.all([
    getNewsArticleBySlug(slug),
    getAllNews(),
    getNewsCommentsBySlug(slug),
  ])

  if (!article) {
    notFound()
  }

  const siteUrl = getSiteUrl()
  const articleUrl = resolveAbsoluteUrl(`/berita/${article.slug}`, siteUrl)
  const imageUrl = resolveAbsoluteUrl(
    article.image?.trim() || "/assets/pura-dawn.jpg",
    siteUrl
  )
  const logoUrl = resolveAbsoluteUrl("/assets/logo-peradah.png", siteUrl)

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": articleUrl,
        },
        headline: article.title,
        description: article.excerpt,
        image: [imageUrl],
        articleSection: article.category,
        inLanguage: "id-ID",
        ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
        author: {
          "@type": "Person",
          name: article.author,
        },
        publisher: {
          "@type": "Organization",
          name: "DPK Peradah Indonesia Kabupaten Mamuju",
          logo: {
            "@type": "ImageObject",
            url: logoUrl,
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Beranda",
            item: siteUrl.origin,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Berita & Agenda",
            item: resolveAbsoluteUrl("/berita", siteUrl),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
            item: articleUrl,
          },
        ],
      },
    ],
  }

  const related = allNews
    .filter((item) => item.slug !== article.slug)
    .slice(0, 3)

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd),
        }}
      />
      <SiteNavbar />

      <main className="pt-32 md:pt-36">
        <article className="mx-auto max-w-[780px] px-5 md:px-7">
          <Link
            href="/berita"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            Semua Berita
          </Link>

          <header className="mt-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <span className="font-semibold text-primary">
                {article.category}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar aria-hidden="true" className="size-3.5" />
                {article.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock aria-hidden="true" className="size-3.5" />
                {article.readTime}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-3.5" />
                {article.location}
              </span>
            </div>

            <h1 className="font-serif text-[clamp(32px,4.4vw,48px)] leading-[1.1] font-medium tracking-[-0.025em] text-foreground [overflow-wrap:anywhere]">
              {article.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <User
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-primary"
                  />
                  <span className="[overflow-wrap:anywhere]">
                    {article.author}
                  </span>
                </span>
                <a
                  href="#komentar"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
                >
                  <MessageSquare aria-hidden="true" className="size-3.5" />
                  <span>{comments.length} komentar</span>
                </a>
              </div>

              <ArticleShareBar
                title={article.title}
                url={articleUrl}
                excerpt={article.excerpt}
                compact
              />
            </div>
          </header>

          <div className="mt-8 overflow-hidden rounded-[22px] border border-border bg-secondary">
            <img
              src={article.image}
              alt={article.title}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>

          {isRichHtmlBody(article.body) ? (
            <div className="mt-9 flex flex-col gap-7">
              {article.quote && (
                <blockquote className="border-l-2 border-primary pl-5 font-serif text-[24px] leading-[1.4] text-foreground italic">
                  &ldquo;{article.quote}&rdquo;
                </blockquote>
              )}
              <div
                className="berita-prose"
                dangerouslySetInnerHTML={{
                  __html: sanitizeRichHtml(article.body.join("\n")),
                }}
              />
            </div>
          ) : (
            <div className="mt-9 flex flex-col gap-6 text-[16.5px] leading-[1.85] text-foreground/90 [overflow-wrap:anywhere]">
              {article.body.map((paragraph, index) => (
                <div
                  key={`${index}-${paragraph.slice(0, 24)}`}
                  className="flex flex-col gap-6"
                >
                  <p>{paragraph}</p>
                  {index === 1 && article.quote && (
                    <blockquote className="my-2 border-l-2 border-primary pl-5 font-serif text-[24px] leading-[1.4] text-foreground italic">
                      &ldquo;{article.quote}&rdquo;
                    </blockquote>
                  )}
                </div>
              ))}
            </div>
          )}

          <ArticleShareBar
            title={article.title}
            url={articleUrl}
            excerpt={article.excerpt}
            className="mt-12"
          />

          <ArticleComments slug={article.slug} initialComments={comments} />
        </article>

        {related.length > 0 && (
          <section className="mx-auto mt-20 max-w-[1140px] px-5 md:px-7">
            <Separator className="mb-12" />
            <div className="mb-7 flex items-baseline justify-between gap-4">
              <h2 className="font-serif text-[32px] leading-tight font-normal tracking-[-0.02em]">
                Berita <em className="text-primary italic">Lainnya</em>
              </h2>
              <Link
                href="/berita"
                className="inline-flex items-center gap-1 text-xs font-semibold text-foreground transition-colors hover:text-primary"
              >
                Lihat semua
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/berita/${item.slug}`}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-background transition-colors hover:border-foreground/25"
                >
                  <div>
                    <div className="aspect-[16/10] overflow-hidden bg-secondary">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="size-full object-cover transition-transform duration-250 ease-(--ease-out) group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    </div>
                    <div className="flex flex-col gap-2 p-5">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-semibold text-primary">
                          {item.category}
                        </span>
                        <span>·</span>
                        <span>{item.date}</span>
                      </div>
                      <h3 className="text-[16px] leading-6 font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-5 pb-5 text-xs font-semibold text-foreground transition-colors group-hover:text-primary">
                    <span>{item.readTime}</span>
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
} from "lucide-react"

import { ArticleComments } from "@/components/peradah/article-comments"
import { ArticleEngagementBar } from "@/components/peradah/article-engagement-bar"
import { ArticleReadingProgress } from "@/components/peradah/article-reading-progress"
import { NewsCardStats } from "@/components/peradah/news-card-stats"
import { SiteFooter } from "@/components/peradah/site-footer"
import { SiteNavbar } from "@/components/peradah/site-navbar"
import { Separator } from "@/components/ui/separator"
import { getServerSession, isCmsAuthorizedRole } from "@/lib/auth-guard"
import {
  getAllNews,
  getNewsArticleBySlug,
  getNewsCommentsBySlug,
  getNewsLikesBySlug,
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
  const [article, allNews, comments, likes, session] = await Promise.all([
    getNewsArticleBySlug(slug),
    getAllNews(),
    getNewsCommentsBySlug(slug),
    getNewsLikesBySlug(slug),
    getServerSession(),
  ])

  if (!article) {
    notFound()
  }

  const canModerate = Boolean(
    session && isCmsAuthorizedRole(session.user.role)
  )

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
      <ArticleReadingProgress />
      <SiteNavbar />

      <main className="pt-32 md:pt-36">
        <article className="mx-auto max-w-[820px] px-5 md:px-7">
          <div className="mx-auto max-w-[680px]">
            <Link
              href="/berita"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              Semua Berita
            </Link>

            <header className="mt-6 flex flex-col gap-5">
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

              <h1 className="font-serif text-[clamp(32px,4.5vw,50px)] leading-[1.09] font-medium tracking-[-0.025em] text-foreground [overflow-wrap:anywhere]">
                {article.title}
              </h1>

              {article.excerpt && (
                <p className="text-[17px] leading-[1.65] text-muted-foreground sm:text-[18.5px]">
                  {article.excerpt}
                </p>
              )}

              <ArticleEngagementBar
                slug={article.slug}
                title={article.title}
                url={articleUrl}
                excerpt={article.excerpt}
                author={article.author}
                initialLikes={likes}
                initialCommentCount={comments.length}
                variant="top"
                className="mt-1"
              />
            </header>
          </div>

          <figure className="mt-9">
            <div className="overflow-hidden rounded-[22px] border border-border bg-secondary">
              <img
                src={article.image}
                alt={article.title}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          </figure>

          <div className="mx-auto max-w-[680px]">
            {isRichHtmlBody(article.body) ? (
              <div className="mt-11 flex flex-col gap-8">
                {article.quote && (
                  <blockquote className="border-l-2 border-primary pl-5 font-serif text-[24px] leading-[1.45] text-foreground italic sm:text-[26px]">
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
              <div className="mt-11 flex flex-col gap-7 text-[clamp(17px,1.15vw,18.5px)] leading-[1.9] tracking-[-0.004em] text-foreground/88 [overflow-wrap:anywhere]">
                {article.body.map((paragraph, index) => (
                  <div
                    key={`${index}-${paragraph.slice(0, 24)}`}
                    className="flex flex-col gap-7"
                  >
                    <p>{paragraph}</p>
                    {index === 1 && article.quote && (
                      <blockquote className="my-2 border-l-2 border-primary pl-5 font-serif text-[24px] leading-[1.45] text-foreground italic sm:text-[26px]">
                        &ldquo;{article.quote}&rdquo;
                      </blockquote>
                    )}
                  </div>
                ))}
              </div>
            )}

            <ArticleEngagementBar
              slug={article.slug}
              title={article.title}
              url={articleUrl}
              excerpt={article.excerpt}
              initialLikes={likes}
              initialCommentCount={comments.length}
              variant="bottom"
              className="mt-12"
            />

            <ArticleComments
              slug={article.slug}
              initialComments={comments}
              canModerate={canModerate}
            />
          </div>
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
                  <div className="flex items-center justify-between gap-3 px-5 pb-5 text-xs font-semibold text-foreground transition-colors group-hover:text-primary">
                    <div className="flex items-center gap-3">
                      <span>{item.readTime}</span>
                      <NewsCardStats
                        likesCount={item.likesCount}
                        commentsCount={item.commentsCount}
                      />
                    </div>
                    <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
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

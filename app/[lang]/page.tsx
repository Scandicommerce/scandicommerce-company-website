import type { Metadata } from 'next'
import HeaderWrapper from '@/components/layout/HeaderWrapper'
import FooterWrapper from '@/components/layout/FooterWrapper'
import { sanityPageFetch } from '@/sanity/lib/fetch'
import { homepageQuery, allPackagesPageQuery, latestPostsTeaserQuery } from '@/sanity/lib/queries'
import { getQueryParams } from '@/sanity/lib/queryHelpers'
import { getLanguageFromParams } from '@/lib/language'
import { coalescePageSeo, getPageSeo, getSiteSettings } from '@/lib/sanity/pageSeo'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { HomepageSectionRenderer } from '@/components/HomepageSectionRenderer'
import type { HomepageFromSanity, HomepageSectionBlock } from '@/lib/homepageSections'
import type { TeaserPost } from '@/components/sections/homepage/BlogTeaser'
import { normalizePageSections } from '@/lib/sanity/pageBuilderLegacy'

export const dynamic = 'force-dynamic'
export const revalidate = 0

interface HomepageData extends HomepageFromSanity {
  _id: string
  pageTitle: string
  slug: string
}

async function getHomepage(language?: string): Promise<HomepageData | null> {
  try {
    const data = await sanityPageFetch<HomepageData>(
      homepageQuery,
      getQueryParams({}, language),
      { next: { revalidate: 0 } }
    )
    return data
  } catch (error) {
    console.error('Error fetching homepage:', error)
    return null
  }
}

interface AllPackagesData {
  sections?: Array<{ _type: string; _key: string } & Record<string, unknown>>
}

type PackagesFallback = NonNullable<Parameters<typeof HomepageSectionRenderer>[0]['allPackages']>

/** The homepage services block falls back to the all-packages page's packages section when it has no packages of its own. */
function packagesFallbackFromSections(data: AllPackagesData | null): PackagesFallback | null {
  const section = data?.sections?.find((s) => s._type === 'allPackagesPagePackagesSection')
  return section ? { packages: section as PackagesFallback['packages'] } : null
}

async function getAllPackages(language?: string): Promise<AllPackagesData | null> {
  try {
    const data = await sanityPageFetch<AllPackagesData>(
      allPackagesPageQuery,
      getQueryParams({}, language),
      { next: { revalidate: 0 } }
    )
    return data
  } catch (error) {
    console.error('Error fetching all packages:', error)
    return null
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const language = getLanguageFromParams({ lang })
  const [doc, settings] = await Promise.all([
    getPageSeo({ type: 'landingPage', slug: '', language }),
    getSiteSettings(language),
  ])
  const seo = coalescePageSeo(doc, settings)
  return buildMetadata({
    seo,
    settings,
    language,
    pathWithoutLang: '',
    docType: 'landingPage',
  })
}

/**
 * Partner Directory reviews go after the case-study results unless the CMS
 * already places a `reviewsSection` block (then the editor's placement wins).
 */
function withReviewsSection(sections: HomepageSectionBlock[]): HomepageSectionBlock[] {
  if (sections.some((s) => s._type === 'reviewsSection')) return sections
  const block = { _type: 'reviewsSection', _key: 'reviews-default' } as HomepageSectionBlock
  const i = sections.findIndex((s) => s._type === 'resultsSection')
  return i === -1 ? [...sections, block] : [...sections.slice(0, i + 1), block, ...sections.slice(i + 1)]
}

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const language = getLanguageFromParams({ lang })
  const homepage = await getHomepage(language)
  const allPackages = packagesFallbackFromSections(await getAllPackages(language))
  const latestPosts = await sanityPageFetch<TeaserPost[]>(
    latestPostsTeaserQuery,
    getQueryParams({}, language),
    { next: { revalidate: 0 } }
  ).catch(() => [] as TeaserPost[])
  const sections = withReviewsSection(normalizePageSections('landingPage', homepage) as HomepageSectionBlock[])

  return (
    <div className="flex flex-col min-h-screen">
      <HeaderWrapper />
      <main className="flex-grow">
        <HomepageSectionRenderer sections={sections} allPackages={allPackages} latestPosts={latestPosts} lang={language} />
      </main>
      <FooterWrapper />
    </div>
  )
}

'use client'

import React, { useMemo, useState } from 'react'
import Link from '@/components/ui/LocalizedLink'
import Button from '@/components/ui/Button'
import { contactHref } from '@/lib/routes'
import {
  reviews as allReviews,
  FEATURED_REVIEW_NAME,
  PULL_QUOTES,
  getReviewStats,
  type Review,
} from '@/lib/reviews'
import type { HomepageReviewsPayload } from '@/lib/homepageSections'

type Lang = 'en' | 'no'

const copy = {
  en: {
    eyebrow: 'Shopify Partner Directory',
    title: 'What our clients say',
    subtitle: 'Verified reviews from the stores we build, migrate and run – straight from Shopify.',
    communication: 'Communication',
    quality: 'Quality of work',
    count: 'Verified reviews',
    readMore: 'Read more',
    readLess: 'Show less',
    readFull: 'Read the full review',
    showAll: 'Show all reviews',
    showFewer: 'Show fewer',
    alsoRated: 'Also rated us 5/5',
    cta: 'Book a free consultation',
    outOf: 'out of 5',
  },
  no: {
    eyebrow: 'Shopify Partner Directory',
    title: 'Dette sier kundene våre',
    subtitle: 'Verifiserte omtaler fra butikkene vi bygger, migrerer og drifter – rett fra Shopify.',
    communication: 'Kommunikasjon',
    quality: 'Kvalitet på arbeidet',
    count: 'Verifiserte omtaler',
    readMore: 'Les mer',
    readLess: 'Vis mindre',
    readFull: 'Les hele omtalen',
    showAll: 'Vis alle omtaler',
    showFewer: 'Vis færre',
    alsoRated: 'Har også gitt oss 5/5',
    cta: 'Book en uforpliktende prat',
    outOf: 'av 5',
  },
} as const

type Copy = (typeof copy)[Lang]

const serviceLabels: Record<string, Partial<Record<Lang, string>>> = {
  'Store build or redesign': { no: 'Nettbutikk / redesign' },
  'Store migration': { no: 'Migrering' },
  'POS setup and migration': { no: 'POS og migrering' },
  'Theme customization': { no: 'Tematilpasning' },
  'Ongoing website management': { no: 'Løpende forvaltning' },
  'Custom apps and integrations': { no: 'Apper og integrasjoner' },
  'Website audit and optimization strategy': { no: 'Revisjon og optimalisering' },
  'Store settings configuration': { no: 'Butikkoppsett' },
  'Wholesale/B2B': { no: 'Engros / B2B' },
}

const INITIAL_VISIBLE = 6
const CLAMP_CHARS = 240

const serviceLabel = (service: string, lang: Lang) => serviceLabels[service]?.[lang] || service

const locale = (lang: Lang) => (lang === 'no' ? 'nb-NO' : 'en-GB')

const formatDate = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleDateString(locale(lang), { month: 'short', year: 'numeric' })

const formatNumber = (n: number, lang: Lang, digits: number) =>
  n.toLocaleString(locale(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits })

function Stars({ rating, label, className = 'h-4 w-4' }: { rating: number; label: string; className?: string }) {
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`${rating} ${label}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`${className} ${star <= Math.round(rating) ? 'text-sc-cyan-500' : 'text-sc-ink-200'}`}
          fill="currentColor"
        >
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" />
        </svg>
      ))}
    </div>
  )
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center self-start rounded-[6px] bg-sc-cyan-50 px-3 py-1.5 text-xs font-medium text-sc-cyan-700">
      {children}
    </span>
  )
}

function ExpandableText({ text, t, className }: { text: string; t: Copy; className: string }) {
  const [open, setOpen] = useState(false)
  const isLong = text.length > CLAMP_CHARS
  const shown = !isLong || open ? text : text.slice(0, CLAMP_CHARS).replace(/\s+\S*$/, '') + '…'
  return (
    <>
      <p className={`m-0 whitespace-pre-line ${className}`}>&laquo;{shown}&raquo;</p>
      {isLong && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-3 self-start text-[13px] font-semibold text-sc-ink-900 transition-colors hover:text-sc-cyan-600"
        >
          {open ? t.readLess : `${t.readMore} →`}
        </button>
      )}
    </>
  )
}

function ReviewCard({ review, lang, t }: { review: Review; lang: Lang; t: Copy }) {
  return (
    <article className="flex h-full flex-col gap-5 rounded-[10px] border border-sc-ink-100 bg-white p-6 transition-shadow duration-200 hover:shadow-md lg:p-[30px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stars rating={(review.communication + review.quality) / 2} label={t.outOf} />
        <Tag>{serviceLabel(review.service, lang)}</Tag>
      </div>
      <div className="flex flex-1 flex-col">
        <ExpandableText text={review.text} t={t} className="text-[15px] leading-relaxed text-sc-ink-700" />
      </div>
      <footer className="border-t border-sc-ink-100 pt-4">
        <div className="text-sm font-semibold text-sc-ink-900">{review.name}</div>
        <div className="text-[13px] text-sc-ink-400">{formatDate(review.date, lang)}</div>
      </footer>
    </article>
  )
}

export default function Reviews({ data, lang: langProp }: { data?: HomepageReviewsPayload; lang?: string }) {
  const lang: Lang = langProp === 'no' ? 'no' : 'en'
  const t = copy[lang]
  const [showAll, setShowAll] = useState(false)
  const [featuredOpen, setFeaturedOpen] = useState(false)

  const featuredName = data?.featuredReviewer?.trim() || FEATURED_REVIEW_NAME

  const { featured, withText, nameOnly, stats } = useMemo(() => {
    const featured = allReviews.find((r) => r.name === featuredName && r.text)
    const rest = allReviews.filter((r) => r !== featured)
    return {
      featured,
      withText: rest.filter((r) => r.text.trim()),
      nameOnly: rest.filter((r) => !r.text.trim()),
      stats: getReviewStats(allReviews),
    }
  }, [featuredName])

  if (!stats.count) return null

  const visible = showAll ? withText : withText.slice(0, INITIAL_VISIBLE)
  const pullQuote = featured ? PULL_QUOTES[featured.name] : undefined

  return (
    <section id="reviews" className="relative bg-sc-ink-50 py-16 lg:py-28">
      <div className="mx-auto w-full max-w-[1320px] px-5 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-8 lg:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-sc-cyan-500 lg:text-xs">
              {data?.eyebrow || t.eyebrow}
            </div>
            <h2 className="m-0 text-[26px] font-bold leading-tight tracking-[-0.02em] text-sc-ink-900 lg:text-[44px]">
              {data?.title || t.title}
            </h2>
            <p className="m-0 mt-2 text-sm text-sc-ink-600 lg:text-base">{data?.subtitle || t.subtitle}</p>
          </div>

          <dl className="m-0 grid grid-cols-3 gap-6 lg:gap-12">
            {[
              { value: formatNumber(stats.communication, lang, 1), label: t.communication },
              { value: formatNumber(stats.quality, lang, 2), label: t.quality },
              { value: String(stats.count), label: t.count },
            ].map((s) => (
              <div key={s.label} className="flex flex-col-reverse gap-1.5">
                <dt className="text-xs text-sc-ink-600 lg:text-[13px]">{s.label}</dt>
                <dd className="m-0 text-[28px] font-extrabold leading-none tracking-[-0.03em] text-sc-ink-900 lg:text-[44px]">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Featured review */}
        {featured && (
          <figure className="m-0 mb-3.5 grid grid-cols-1 gap-8 rounded-[10px] bg-sc-ink-900 p-6 sm:p-10 lg:mb-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-14 lg:p-14">
            <blockquote className="m-0 flex flex-col">
              <p className="m-0 text-xl font-semibold leading-[1.45] tracking-[-0.01em] text-white md:text-2xl lg:text-[30px]">
                &laquo;{pullQuote || featured.text}&raquo;
              </p>
              {pullQuote && (
                <>
                  {featuredOpen && (
                    <p className="m-0 mt-6 whitespace-pre-line text-[15px] leading-relaxed text-sc-ink-300">
                      {featured.text}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setFeaturedOpen((v) => !v)}
                    aria-expanded={featuredOpen}
                    className="mt-6 self-start text-sm font-semibold text-sc-cyan-300 transition-colors hover:text-sc-cyan-200"
                  >
                    {featuredOpen ? t.readLess : `${t.readFull} →`}
                  </button>
                </>
              )}
            </blockquote>
            <figcaption className="flex flex-col justify-end gap-4 lg:border-l lg:border-sc-ink-700 lg:pl-10">
              <Stars rating={(featured.communication + featured.quality) / 2} label={t.outOf} className="h-5 w-5" />
              <div>
                <div className="text-lg font-semibold text-white lg:text-xl">{featured.name}</div>
                <div className="text-[13px] text-sc-ink-400">
                  {serviceLabel(featured.service, lang)} · {formatDate(featured.date, lang)}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-[6px] border border-sc-ink-700 px-3 py-1.5 text-xs text-sc-ink-300">
                  {t.communication} {featured.communication}/5
                </span>
                <span className="rounded-[6px] border border-sc-ink-700 px-3 py-1.5 text-xs text-sc-ink-300">
                  {t.quality} {featured.quality}/5
                </span>
              </div>
            </figcaption>
          </figure>
        )}

        {/* Review grid */}
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
          {visible.map((review) => (
            <ReviewCard key={`${review.name}-${review.date}`} review={review} lang={lang} t={t} />
          ))}
        </div>

        {withText.length > INITIAL_VISIBLE && (
          <div className="mt-6 flex justify-center lg:mt-8">
            <Button onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
              {showAll ? t.showFewer : `${t.showAll} (${withText.length})`}
            </Button>
          </div>
        )}

        {/* Ratings without text */}
        {nameOnly.length > 0 && (
          <div className="mt-12 flex flex-col items-center gap-4 text-center lg:mt-16">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-sc-ink-500 lg:text-xs">
              {t.alsoRated}
            </div>
            <ul className="m-0 flex max-w-4xl list-none flex-wrap justify-center gap-2 p-0">
              {nameOnly.map((r) => (
                <li
                  key={r.name}
                  className="rounded-[6px] border border-sc-ink-200 bg-white px-3.5 py-2 text-[13px] font-medium text-sc-ink-700"
                >
                  {r.name}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* CTA */}
        <div className="mt-10 flex justify-center lg:mt-14">
          <Link
            href={data?.ctaLink || contactHref(lang)}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-sc-ink-900 px-[22px] py-3 text-center text-sm font-semibold tracking-[0.02em] text-white transition-colors hover:bg-sc-ink-700 sm:w-auto"
          >
            {data?.ctaText || t.cta}
          </Link>
        </div>
      </div>
    </section>
  )
}

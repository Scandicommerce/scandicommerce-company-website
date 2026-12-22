import Image from "next/image";
import { sanityImg } from '@/lib/sanityImage'
import Link from "next/link";
import { workIndexHref } from "@/lib/routes";
import { isCaseMarkerTag } from "@/lib/caseTags";

interface CaseStudyHeroProps {
  title: string;
  clientLogo?: { url: string; alt?: string } | null;
  heroImage?: { url: string; alt?: string; metadata?: { dimensions?: { width: number; height: number } } } | null;
  industry?: string | null;
  pakke?: string | null;
  /** Document-level tags[] labels, primary first (same chips as the case cards). */
  tags?: string[];
  /** Last breadcrumb segment — partner name or short title */
  breadcrumbLeaf?: string | null;
  /** Page language (drives the index link and label). */
  language?: string;
}

export default function CaseStudyHero({
  title,
  clientLogo,
  heroImage,
  industry,
  pakke,
  tags = [],
  breadcrumbLeaf,
  language = "no",
}: CaseStudyHeroProps) {
  // Skip tags that repeat a chip already shown, and the bare "Case study" marker.
  const shown = new Set([industry, pakke].filter(Boolean).map((v) => String(v).toLowerCase()));
  const chips = tags.filter((t) => !shown.has(t.toLowerCase()) && !isCaseMarkerTag(t));
  const indexHref = workIndexHref(language);
  const indexLabel = language === "no" ? "Kundecaser" : language === "sv" ? "Kundcase" : language === "da" ? "Kundecases" : language === "de" ? "Referenzen" : "Case studies";
  return (
    <section className="bg-white">
      {/* Breadcrumb */}
      <div className="mx-auto w-full max-w-[960px] px-4 sm:px-6 lg:px-8 pt-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[13px] text-sc-ink-400">
          <Link href={indexHref} className="text-sc-ink-600 hover:text-sc-ink-900 transition-colors">
            {indexLabel}
          </Link>
          {industry && (
            <>
              <span aria-hidden="true">/</span>
              <Link href={indexHref} className="text-sc-ink-600 hover:text-sc-ink-900 transition-colors">
                {industry}
              </Link>
            </>
          )}
          {breadcrumbLeaf && (
            <>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-sc-ink-900">{breadcrumbLeaf}</span>
            </>
          )}
        </nav>
      </div>

      {/* Hero image + chips + title */}
      <div className="mx-auto w-full max-w-[960px] px-4 sm:px-6 lg:px-8 pt-7">
        {heroImage?.url && (
          <div className="relative mb-7 h-[240px] w-full overflow-hidden rounded-[10px] md:h-[440px]">
            <Image
              src={sanityImg(heroImage.url, 1920) as string}
              alt={heroImage.alt ?? title}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 960px"
              priority
            />
          </div>
        )}

        {(industry || pakke || chips.length > 0 || clientLogo?.url) && (
          <div className="mb-[18px] flex flex-wrap items-center gap-2">
            {industry && (
              <span className="inline-flex items-center rounded-[6px] bg-sc-cyan-50 px-3 py-1.5 text-xs font-semibold text-sc-cyan-700">
                {industry}
              </span>
            )}
            {pakke && (
              <span className="inline-flex items-center rounded-[6px] bg-sc-ink-100 px-3 py-1.5 text-xs font-semibold capitalize text-sc-ink-900">
                {pakke}
              </span>
            )}
            {chips.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-[6px] border border-sc-ink-200 px-3 py-1.5 text-xs font-semibold text-sc-ink-600"
              >
                {tag}
              </span>
            ))}
            {clientLogo?.url && (
              <Image
                src={sanityImg(clientLogo.url, 240) as string}
                alt={clientLogo.alt ?? "Client logo"}
                width={120}
                height={32}
                className="ml-auto object-contain"
                style={{ height: 32, width: "auto" }}
              />
            )}
          </div>
        )}

        <h1 className="m-0 text-[32px] font-bold leading-[1.06] tracking-[-0.025em] text-sc-ink-900 text-balance md:text-[52px]">
          {title}
        </h1>
      </div>
    </section>
  );
}

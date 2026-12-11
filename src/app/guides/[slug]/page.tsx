import { notFound } from 'next/navigation'
import { GuideArticle } from '@/src/components/GuideArticle'
import { getGuideBySlug, getGuideSlugs } from '@/lib/getGuides'

interface PageProps {
  params: { slug: string }
}

export function generateStaticParams() {
  return getGuideSlugs().map((slug) => ({ slug }))
}

export function generateMetadata({ params }: PageProps) {
  const guide = getGuideBySlug(params.slug)
  if (!guide) return { title: '連假攻略' }
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `https://holiday.twtool.tw/guides/${guide.slug}` },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url: `https://holiday.twtool.tw/guides/${guide.slug}`,
    },
  }
}

export default function GuideSlugPage({ params }: PageProps) {
  const guide = getGuideBySlug(params.slug)
  if (!guide) notFound()

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <GuideArticle guide={guide} />
    </div>
  )
}

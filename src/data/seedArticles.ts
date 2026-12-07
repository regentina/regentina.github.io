import { Article, Category } from '../types/article';

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-seo-content',
    name: 'SEO Content',
    slug: 'seo-content',
    description: 'Search-first articles, topic clusters, and conversion copy.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cat-travel-storytelling',
    name: 'Travel Storytelling',
    slug: 'travel-storytelling',
    description: 'Experience-led dispatches, routes, and destination guides.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cat-ai-editorial',
    name: 'AI Editorial',
    slug: 'ai-editorial',
    description: 'Human editorial review and AI-assisted content workflows.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cat-website-copy',
    name: 'Website Copy',
    slug: 'website-copy',
    description: 'Homepage, service, and landing page messaging.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cat-case-study',
    name: 'Case Study',
    slug: 'case-study',
    description: 'Editorial growth breakdowns and client outcomes.',
    created_at: new Date().toISOString(),
  },
];

export const SEED_ARTICLES: Article[] = [
  {
    id: 'seed-article-1',
    title: 'How to Write SEO Articles That Read Like a Person Wrote Them',
    slug: 'seo-articles-that-read-like-a-person',
    excerpt:
      'Search algorithms reward relevance, but readers stay for rhythm, specificity, and honest field judgment. Here is the editorial workflow I use to turn keyword briefs into pages that both rank and convert.',
    content: `## Why Most SEO Articles Feel Hollow

Open five top-ranking blog posts on almost any topic and you will notice the same pattern: padded introductions, recycled subheadings, and vague transitions written to hit a word-count target rather than answer a reader's actual question.

Search engines have moved past keyword density. Readers moved past it years ago.

## 1. Start With Search Intent, Not a Keyword List

Before writing a single sentence, I inspect what is actually ranking on page one:

- **Format expectation:** Is the reader looking for a step-by-step guide, a comparison, or a quick definition?
- **Depth gap:** What did the current top results leave vague, outdated, or overly generic?
- **Decision moment:** What does the reader need to know *after* finishing the article?

When you answer the real question in the first two paragraphs, bounce rates drop immediately.

## 2. Structure for Scanners and Deep Readers Alike

Every long-form article needs two layers of readability:

1. **Structural clarity:** Clean \`H1\` to \`H3\` hierarchy, descriptive subheadings that carry meaning on their own, and short scannable paragraphs.
2. **Editorial texture:** Concrete examples, real constraints, and a clear point of view instead of fence-sitting prose.

> Good SEO copy never announces that it is optimized. It simply makes the right answer effortless to find and enjoyable to finish.

## 3. The Final 20% Edit Is Where Voice Happens

Even when AI tools assist with early outlines or rough phrasing, the human editorial pass is non-negotiable:

- Cut throat-clearing intros and repetitive summary lines.
- Replace abstract claims with specific observations or verifiable numbers.
- Read the opening and closing aloud to check cadence.

That final pass is what separates a forgettable content mill post from an editorial asset your brand can stand behind.`,
    category: 'SEO Content',
    tags: ['SEO Writing', 'Editorial', 'Content Strategy'],
    cover_image: null,
    seo_title: 'How to Write SEO Articles That Read Like a Person Wrote Them | Rory Regentina',
    seo_description:
      'An editorial workflow for turning keyword research into search-friendly articles with human voice, clear structure, and genuine reader value.',
    reading_time_minutes: 4,
    status: 'published',
    featured: true,
    views_count: 142,
    likes_count: 18,
    comments_count: 1,
    published_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'seed-article-2',
    title: 'Field Notes From Java & Bali: Why Real Travel Writing Needs Friction',
    slug: 'field-notes-java-bali-travel-writing',
    excerpt:
      'Polished brochures hide everything travelers actually remember—early ferry queues, rain-slicked mountain roads, and small roadside stalls worth the detour.',
    content: `## Beyond the Postcard Adjective

Travel copy fails when every destination is described as *breathtaking*, *hidden gem*, or *unforgettable*. Those words tell the reader nothing about what it feels like to step off a boat at dawn or navigate a steep volcanic ridge before noon.

## What Fieldwork Teaches a Writer

Writing 23 long-form guides and 14 itineraries across Indonesia, Thailand, Vietnam, and Malaysia taught me that usefulness lives in sensory and logistical details:

- **Timing reality:** Knowing that a morning ferry departs 20 minutes early once seats fill up saves a reader's entire day.
- **Texture over hype:** The smell of clove smoke near a night market, or the sudden drop in temperature climbing toward Dieng Plateau, anchors a story in lived experience.
- **Honest trade-offs:** Not every famous spot is worth three hours in traffic. Saying so builds immediate trust.

## Turning Lived Trips Into E-E-A-T Assets

Hospitality and travel brands increasingly need content grounded in genuine first-hand experience. Readers recognize within three sentences whether a writer has actually walked the route or merely stitched together map pins from a desk.`,
    category: 'Travel Storytelling',
    tags: ['Travel Writing', 'Indonesia', 'E-E-A-T'],
    cover_image: null,
    seo_title: 'Field Notes From Java & Bali: Why Real Travel Writing Needs Friction',
    seo_description:
      'How first-hand logistical details, honest trade-offs, and sensory observation turn generic destination copy into trustworthy travel storytelling.',
    reading_time_minutes: 3,
    status: 'published',
    featured: false,
    views_count: 98,
    likes_count: 12,
    comments_count: 0,
    published_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'seed-article-3',
    title: 'Editing AI-Assisted Drafts Without Losing Editorial Authority',
    slug: 'editing-ai-drafts-editorial-authority',
    excerpt:
      'AI accelerates research synthesis and structural scaffolding, but publishing raw machine prose erodes brand credibility. Here is a practical checklist for human editors.',
    content: `## Speed Is Cheap; Trust Is Expensive

Generative tools can produce 1,500 coherent words in seconds. The problem is that coherence is no longer rare—credibility is.

## My 4-Step Humanization Pass

1. **Fact & Claim Audit:** Verify every statistic, product detail, and timeline against primary sources. Never let plausible-sounding filler slip through.
2. **Rhythm & Syntax Cleanup:** Break uniform sentence lengths, remove overused transitions (*moreover*, *in today's fast-paced world*, *delve into*), and tighten verbs.
3. **Brand Voice Calibration:** Align tone with the client's actual audience—whether quiet luxury hospitality, SaaS, or destination marketing.
4. **Answer-First Framing:** Ensure headings and opening summaries work cleanly for both human readers and modern AI search overviews.

When speed and editorial discipline work together, teams publish faster without sounding generic.`,
    category: 'AI Editorial',
    tags: ['AI Editing', 'Copywriting', 'Quality Control'],
    cover_image: null,
    seo_title: 'Editing AI-Assisted Drafts Without Losing Editorial Authority',
    seo_description:
      'A practical 4-step editorial checklist for transforming AI first drafts into credible, human-sounding brand content.',
    reading_time_minutes: 3,
    status: 'published',
    featured: false,
    views_count: 76,
    likes_count: 9,
    comments_count: 0,
    published_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

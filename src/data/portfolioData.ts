export interface RouteCard {
  id: string;
  number: string;
  title: string;
  destination: string;
  country: string;
  coordinates: string;
  tagline: string;
  narrative: string;
  eeatSignal: string;
  takeaways: string[];
}

export interface CapabilityItem {
  id: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  details: string[];
  deliverable: string;
}

export const PORTFOLIO_DATA = {
  profile: {
    name: "Rory Regentina",
    headline: "Content & Editorial Writer",
    subheadline: "SEO Articles, Website Copy & Travel Storytelling",
    location: "Indonesia",
    timezone: "UTC+7, Async-First Worldwide",
    email: "rygentina@gmail.com",
    phone: "+62 811-2283-3696",
    whatsappLink: "https://wa.me/6281122833696",
    links: {
      linkedin: "https://www.linkedin.com/in/regentina",
      upwork: "https://www.upwork.com/freelancers/~01cff95cec84e330e5",
      locallytrip: "https://locallytrip.com/en/users/regentina"
    }
  },

  metrics: [
    {
      value: "5 Yrs",
      label: "SEO Content Writing",
      description: "Articles and website copy, written and published in WordPress with Elementor."
    },
    {
      value: "~40%",
      label: "Organic Growth",
      description: "Typical organic traffic growth on new agency sites within three months."
    },
    {
      value: "23",
      label: "Long-Form Guides",
      description: "Experience-led travel guides published on LocallyTrip."
    },
    {
      value: "14",
      label: "Online Itineraries",
      description: "Trip plans that guide travelers online, built from my own trips."
    }
  ],

  capabilities: [
    {
      id: "modern-search",
      number: "01",
      title: "SEO Content Writing",
      category: "Articles & Website Copy",
      summary: "Articles and web pages built around what readers actually search for, written so they rank and still read like a person wrote them.",
      details: [
        "Keyword and search intent research before the first draft",
        "Clean H1 to H3 structure, metadata and internal links",
        "Answer-first sections with schema-ready headings for AI search features",
        "Home, about, service and landing page copy"
      ],
      deliverable: "Publish-ready pages, from brief to final copy"
    },
    {
      id: "tech-cms",
      number: "02",
      title: "WordPress & Elementor",
      category: "Publishing",
      summary: "I don't hand over a document and disappear. I can format, build and publish the page myself.",
      details: [
        "Content entry in WordPress with Elementor: headings, images and layout",
        "On-page SEO in Yoast: titles, meta descriptions and internal links",
        "Tracking results in Google Search Console, GA4, Semrush and Ahrefs",
        "Adapting each site's content to its local market and language"
      ],
      deliverable: "Pages that go live ready, not drafts waiting for someone else"
    },
    {
      id: "ai-ops",
      number: "03",
      title: "AI Draft Editing",
      category: "Human Editorial Review",
      summary: "I use AI for speed and my own judgment for everything that matters.",
      details: [
        "Building the prompts that produce usable first drafts",
        "Fact-checking every claim before it goes out",
        "Cutting generic lines and robotic rhythm",
        "Matching each brand's voice across formats"
      ],
      deliverable: "AI-assisted drafts that don't read like AI"
    },
    {
      id: "hospitality-storytelling",
      number: "04",
      title: "Travel & Hospitality Storytelling",
      category: "Experience-Led Writing",
      summary: "Travel guides written from my own trips, with the eye for guest needs I picked up studying hotel management.",
      details: [
        "First-hand trips across Indonesia, Vietnam, Thailand and Malaysia",
        "Practical structure: when to go, how to get there, what to expect",
        "English and Indonesian content, localized for each audience",
        "Bachelor's degree in Hotel Management (STIEPAR YAPARI AKTRIPA)"
      ],
      deliverable: "Travel content readers can actually plan a trip with"
    }
  ] as CapabilityItem[],

  routes: [
    {
      id: "hanoi",
      number: "01",
      title: "Whispers of the Emerald Sea: 2-Day Halong Bay Cruise",
      destination: "Hanoi & Halong Bay",
      country: "Vietnam",
      coordinates: "20.9101° N, 107.1839° E",
      tagline: "Limestone karst acoustics, dawn tai chi & navigating eco-tenders away from crowds.",
      narrative: "Leaving behind the frantic horn-blares of Hanoi's Old Quarter, gliding through emerald waters where limestone karsts rise like dormant monoliths. In the quiet of morning mist, the acoustic resonance inside karst caves teaches you why silence is the ultimate travel luxury.",
      eeatSignal: "First-hand navigation of eco-tender routes & dawn acoustic field notes.",
      takeaways: [
        "Avoiding tourist-crowded cruise docks through private early tenders",
        "Dawn acoustic meditation on limestone karst cavern shelves"
      ]
    },
    {
      id: "bandung",
      number: "02",
      title: "Finding My Soul's Reset at Wayang Windu Panenjoan",
      destination: "Pangalengan, Bandung",
      country: "Indonesia",
      coordinates: "7.1951° S, 107.5756° E",
      tagline: "Highland tea plantation fog, 1,800m altitude sunrise & Sundanese hospitality.",
      narrative: "At 1,800 meters altitude in Pangalengan, the morning air cuts clean and cold. As sunrise burns through cloud blankets over undulating emerald tea slopes, local Sundanese tea pickers offer a warm 'Mangga, neng'—an authentic cultural grounding that algorithms can never fabricate.",
      eeatSignal: "High-altitude microclimate terrain notes & unscripted Sundanese dialogue.",
      takeaways: [
        "Walking 1,800m wooden sky-bridges before morning visitors arrive",
        "Generational tea farmer dialogue documenting West Java heritage"
      ]
    },
    {
      id: "bali-tirta",
      number: "03",
      title: "The Sacred Dawn at Tirta Empul",
      destination: "Tampak Siring, Ubud, Bali",
      country: "Indonesia",
      coordinates: "8.4149° S, 115.3155° E",
      tagline: "Melukat spiritual cleansing before tour buses break the quiet.",
      narrative: "Stepping into the stone pools of Tirta Empul at first light. Cold holy spring water shocks every nerve awake; fragrant frangipani incense drifts across carved stone spouts as worshippers cleanse mind and spirit.",
      eeatSignal: "Strict adherence to Balinese temple etiquette and holy water lineage.",
      takeaways: [
        "Arriving at 6:45 AM for contemplative stillness before tour groups arrive",
        "Cultural protocol guide for the 11 holy water cleansing spouts",
        "Concierge mindset: Anticipating pilgrim questions and cultural reverence"
      ]
    },
    {
      id: "bali-spice",
      number: "04",
      title: "The Spice Route Blueprint: 10 Indonesian Culinary Trails",
      destination: "Denpasar & South Bali",
      country: "Indonesia",
      coordinates: "8.6705° S, 115.2126° E",
      tagline: "Botanical taxonomy of Bumbu Bali, torch ginger & generational night stalls.",
      narrative: "Beyond tourist beach strips lies an aromatic empire of galangal, turmeric, torch ginger, and candlenut. Finding the generational warung where duck is seasoned in banana bark and slow-roasted for 12 hours over coffee-wood coals.",
      eeatSignal: "Botanical taxonomy of 8 indigenous spice pastes & unmapped GPS coordinates.",
      takeaways: [
        "Deconstructing 8 indigenous spice pastes and regional medicinal origins",
        "Direct access to warungs untouched by social media hype"
      ]
    },
    {
      id: "bangkok",
      number: "05",
      title: "The Master of Balance: 10 Thai Street Food Routes",
      destination: "Yaowarat & Talat Phlu, Bangkok",
      country: "Thailand",
      coordinates: "13.7443° N, 100.5097° E",
      tagline: "Wok hei thermodynamics, sweet-sour-salty balance & alleyway masters.",
      narrative: "Under the scarlet neon glow of Yaowarat's night markets, charcoal burners roar like jet engines. In seconds, seasoned iron woks infuse noodles and seafood with that intoxicating kiss of smoke known as wok hei.",
      eeatSignal: "Behind-the-burner artisan interviews & historic shophouse heritage review.",
      takeaways: [
        "Decoding charcoal heat control with 60-year-old street masters",
        "Navigating sweet, salty, sour, and spicy quadrants across Bangkok"
      ]
    },
    {
      id: "penang",
      number: "06",
      title: "The Melting Pot Food Trail: Penang & KL",
      destination: "George Town & Kuala Lumpur",
      country: "Malaysia",
      coordinates: "5.4164° N, 100.3327° E",
      tagline: "Straits Chinese, Malay & Indian confluence in UNESCO shophouse kopitiams.",
      narrative: "Sitting in an open-air Lebuh Chulia coffee shop sipping Hainanese kopi while duck-egg char kway teow sizzles on cast iron beside you. Penang is living history told through broth, noodles, and ancestral pride.",
      eeatSignal: "Peranakan culinary preservation & UNESCO heritage stall documentation.",
      takeaways: [
        "Duck egg vs chicken egg wok thermodynamics in char kway teow",
        "Kopitiam ordering culture decoded for international visitors"
      ]
    }
  ] as RouteCard[],

  experiences: [
    {
      role: "Travel Writer & SEO Storyteller",
      company: "LocallyTrip (Freelance)",
      period: "June 2025 – Present",
      status: "Level 7 contributor",
      achievements: [
        "Published 23 long-form travel guides and 14 online itineraries, all based on my own trips.",
        "Structured each guide around the practical questions travelers ask: when to go, how to get there and what to expect.",
        "Used AI for research and outlines, then edited every draft by hand for accuracy and voice."
      ]
    },
    {
      role: "Senior Content Writer & AI Prompt Specialist",
      company: "Velhive, a digital agency (Full-time)",
      period: "September 2021 – October 2026",
      status: "5 years",
      achievements: [
        "Wrote client websites and published them myself in WordPress with Elementor, adapting the content to each local market.",
        "Organic traffic on new sites typically grew around 40% within three months.",
        "Handled keyword mapping, search intent and on-page SEO in Yoast, and tracked results in Google Search Console, GA4, Semrush and Ahrefs.",
        "Built the AI prompts for first drafts, then edited every draft for accuracy, tone and local fit."
      ]
    }
  ],

  hospitality: {
    institution: "STIEPAR YAPARI AKTRIPA",
    degree: "Bachelor's Degree in Hotel Management",
    description: "Hotel management taught me to think about what a guest needs before they ask. I bring the same habit to writing: answer the reader's next question before they have to go looking for it."
  }
};

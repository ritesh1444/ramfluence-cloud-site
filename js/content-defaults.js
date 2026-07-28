/* Ramfluence — default (seed) content. Loaded by both the site and the admin panel.
   The admin panel saves overrides to data/content.js (window.RF_CONTENT), which wins. */
window.RF_DEFAULTS = {
  settings: {
    heroSub: "Websites, mobile apps, digital marketing and the WhatsApp Business API — everything your brand needs to launch and grow, built by one team.",
    stats: [
      { count: 180, decimals: 0, suffix: "", label: "+ countries reached" },
      { count: 99.99, decimals: 2, suffix: "", label: "% platform uptime" },
      { count: 2, decimals: 0, suffix: "B+", label: " messages routed" }
    ],
    contactEmail: "hello@ramfluence.cloud",
    contactPhone: "+91 98xxx xx000",
    offices: ["Mumbai", "Dubai", "Singapore", "London"],
    social: { x: "#", linkedin: "#", github: "#" },
    footerTagline: "Powering the future of AI, business communication, automation and digital innovation."
  },
  services: [
    { title: "Website Development", desc: "Sites & web apps engineered to convert.", subs: ["Business Websites", "Corporate", "Landing Pages", "E-Commerce", "CMS", "Custom Dev"], color: "#5b8bff", icon: "web", slug: "website-development" },
    { title: "Mobile App Development", desc: "Native-feel apps for every platform.", subs: ["Android", "iOS", "Flutter", "React Native", "Enterprise Apps"], color: "#22d3ee", icon: "app", slug: "app-development" },
    { title: "UI/UX Design", desc: "Interfaces users love, backed by research.", subs: ["Web UI", "Mobile UI", "SaaS UI", "Dashboards", "Wireframes", "Prototypes"], color: "#a78bfa", icon: "design", slug: "ui-ux" },
    { title: "Branding", desc: "Identities that stick and scale.", subs: ["Logo Design", "Brand Identity", "Packaging", "Social Branding", "Creative Direction"], color: "#f472b6", icon: "brand", slug: "branding" },
    { title: "Digital Marketing", desc: "Growth you can measure.", subs: ["SEO", "Meta Ads", "Google Ads", "Performance", "Social Media", "Content"], color: "#22c55e", icon: "trend", slug: "digital-marketing" },
    { title: "AI & Automation", desc: "Put the busywork on autopilot.", subs: ["AI Agents", "WhatsApp API", "CRM", "Automation", "Chatbots", "Voice AI"], color: "#fbbf24", icon: "ai", slug: "ai" }
  ],
  work: [
    { title: "Aurora Retail", category: "Websites", subtitle: "E-commerce flagship" },
    { title: "PayGlide", category: "Apps", subtitle: "Fintech mobile app" },
    { title: "Zaffron", category: "Branding", subtitle: "Full brand identity" },
    { title: "Nimbus", category: "Marketing", subtitle: "Growth campaign" },
    { title: "Trellis", category: "Websites", subtitle: "SaaS marketing site" },
    { title: "Bloom", category: "AI", subtitle: "WhatsApp automation" },
    { title: "Kola", category: "Apps", subtitle: "Marketplace app" },
    { title: "Lumen", category: "Branding", subtitle: "Rebrand & guidelines" },
    { title: "Sora Labs", category: "Marketing", subtitle: "SEO + paid growth" }
  ],
  blog: [
    { title: "Why your website speed is quietly costing you sales", category: "Web", read: "5 min" },
    { title: "Building WhatsApp agents that actually convert", category: "AI", read: "7 min" },
    { title: "The 2026 playbook for performance marketing", category: "Marketing", read: "6 min" },
    { title: "Design systems for fast-moving teams", category: "Design", read: "4 min" },
    { title: "React Native vs Flutter in 2026", category: "Apps", read: "8 min" },
    { title: "Branding that survives a redesign", category: "Branding", read: "5 min" }
  ],
  team: [
    { name: "Riya Sharma", role: "Founder & Creative Director", tags: ["Strategy", "Brand"], color: "#f472b6" },
    { name: "Arjun Verma", role: "Head of Engineering", tags: ["Web", "Apps", "Cloud"], color: "#5b8bff" },
    { name: "Neha Kapoor", role: "Design Lead", tags: ["UI/UX", "Motion"], color: "#a78bfa" },
    { name: "Sameer Khan", role: "Growth Lead", tags: ["Ads", "SEO", "AI"], color: "#22c55e" }
  ],
  testimonials: [
    { quote: "Ramfluence rebuilt our website and app — signups doubled in two months.", name: "Ananya Iyer", role: "COO, Zaffron Retail", color: "#5b8bff" },
    { quote: "Our WhatsApp API went live in a weekend. Response time went from hours to seconds.", name: "Rahul Mehta", role: "CTO, PayGlide", color: "#22c55e" },
    { quote: "Their marketing team took our ROAS from 1.8x to 4.3x in a single quarter.", name: "Sofia Almeida", role: "VP Growth, Nimbus", color: "#f472b6" },
    { quote: "Website, app and campaigns from one team meant we launched 3x faster.", name: "David Okafor", role: "Founder, Kola", color: "#22d3ee" },
    { quote: "The new site is fast and gorgeous — our bounce rate fell by half.", name: "Meera Nair", role: "Head of Brand, Trellis", color: "#8b5cf6" },
    { quote: "They shipped our iOS and Android apps on time, pixel-perfect to the design.", name: "Kenji Tanaka", role: "Product Lead, Sora Labs", color: "#60a5fa" },
    { quote: "WhatsApp broadcasts now drive 30% of our monthly revenue. Game-changer.", name: "Fatima Zahra", role: "Marketing Director, Bloom", color: "#fbbf24" },
    { quote: "From branding to launch, Ramfluence felt like our own in-house team.", name: "Arjun Rao", role: "Founder, Lumen", color: "#a78bfa" }
  ],
  faq: [
    { q: "How long does a typical project take?", a: "Landing pages ship in ~2 weeks; full websites and apps typically take 4–10 weeks depending on scope. You'll get a clear timeline before we start." },
    { q: "Do you work with startups and enterprises?", a: "Both. Our packages scale from a first landing page to multi-region apps with dedicated teams and SLAs." },
    { q: "Can you handle design, development and marketing together?", a: "Yes — that's the whole point. One integrated team means faster launches and no handoff gaps." },
    { q: "Do you build on the WhatsApp Business API?", a: "We're set up for the official WhatsApp Business API — broadcasts, automations and chatbots, fully compliant." },
    { q: "How does pricing work?", a: "Fixed-scope projects or monthly retainers. Start with a free audit and we'll recommend the right fit." },
    { q: "Where is your team based?", a: "Remote-first, with people and clients across Mumbai, Dubai, Singapore and London." }
  ]
};

export const SITE = {
  name: "PrepSetu",
  tagline: "AI Placement Coach for Indian Engineers",
  description:
    "Practice realistic technical, HR and coding interviews designed for Indian engineering students. Get intelligent follow-up questions, detailed scoring and a personalised improvement plan.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://placement-prep-ai-one.vercel.app",
  socialProof: {
    interviewsCompleted: "Login-required mocks",
    rating: "Sample report available",
    colleges: "Built for campus placements"
  }
} as const;

export const NAV_LINKS = [
  { href: "/interview/setup", label: "Mock Interviews" },
  { href: "/student-dashboard", label: "Practice Hub" },
  { href: "/company-prep", label: "Company Kits" },
  { href: "/pricing", label: "Pricing" },
  { href: "/colleges", label: "For Colleges" },
  { href: "/sample-report", label: "Sample Report" }
] as const;

export const FOOTER_LINKS = {
  product: [
    { href: "/interview/setup", label: "Mock Interviews" },
    { href: "/student-dashboard", label: "Practice Hub" },
    { href: "/company-prep", label: "Company Kits" },
    { href: "/sample-report", label: "Sample Report" },
    { href: "/pricing", label: "Pricing" },
    { href: "/colleges", label: "For Colleges" }
  ],
  company: [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/faq", label: "FAQ" },
    { href: "/results", label: "Pilot Results" }
  ],
  legal: [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
    { href: "/refund", label: "Access & Refunds" },
    { href: "/security", label: "Security & Data Processing" }
  ]
} as const;

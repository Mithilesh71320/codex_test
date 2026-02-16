import Link from "next/link";
import { Compass, ShieldCheck, Sparkles, WalletCards } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FadeIn, HoverLift } from "@/components/ui/motion";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  title: "Trip Expense Splitter | Split Group Travel Costs in Seconds",
  description:
    "Trip Expense Splitter helps travel groups track shared costs, calculate balances, and settle up with the minimum number of payments.",
  keywords: [
    "trip expense splitter",
    "splitwise alternative",
    "group expense tracker",
    "travel expense app",
    "shared trip costs",
    "settlement calculator",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Trip Expense Splitter | Split Group Travel Costs in Seconds",
    description:
      "Track shared trip expenses, see who owes whom, and generate minimal settlements instantly.",
    url: siteUrl,
    siteName: "Trip Expense Splitter",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trip Expense Splitter",
    description:
      "Track trip expenses and generate minimal settlements for your group.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

function JsonLd() {
  const softwareApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Trip Expense Splitter",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    description:
      "A web app for tracking shared trip expenses, calculating balances, and generating minimal settlements.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    url: siteUrl,
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "How does Trip Expense Splitter calculate settlements?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "It computes each member's net balance and then matches debtors to creditors until all balances reach zero with the fewest payment transfers.",
        },
      },
      {
        "@type": "Question",
        name: "Can I add multiple members to one trip?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Trip creators can add members by email and all members can view balances and settlements for that trip.",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}

export default async function HomePage() {
  const user = await getCurrentUser();
  const ctaHref = user ? "/dashboard" : "/login";
  const ctaText = user ? "Open dashboard" : "Start for free";

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-800 pb-16 text-slate-100">
      <JsonLd />

      <section className="px-4 pt-10 sm:px-6 sm:pt-14">
        <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <FadeIn delay={0.05}>
            <Card className="border-white/10 bg-white/5 text-white backdrop-blur">
              <CardHeader className="space-y-4">
                <Badge className="w-fit border-white/20 bg-white/10 text-white hover:bg-white/10">
                  Business-ready group finance workflow
                </Badge>
                <CardTitle className="text-4xl leading-tight sm:text-5xl">
                  Split trip expenses with enterprise-grade clarity.
                </CardTitle>
                <CardDescription className="max-w-xl text-slate-300">
                  Replace ad-hoc spreadsheets with structured group ledgers, real-time
                  updates, and a settlement algorithm that minimizes payment transfers.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Button
                  asChild
                  size="lg"
                  className="bg-white text-slate-900 hover:bg-slate-200"
                >
                  <Link href={ctaHref}>{ctaText}</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-white/25 bg-transparent text-white hover:bg-white/10"
                >
                  <Link href="/dashboard">View live dashboard</Link>
                </Button>
              </CardContent>
            </Card>
          </FadeIn>

          <FadeIn delay={0.15}>
            <Card className="border-white/10 bg-slate-950/40 text-white backdrop-blur">
              <CardHeader className="space-y-4">
                <CardTitle className="text-lg">At a glance</CardTitle>
                <CardDescription className="text-slate-300">
                  Built for real teams, not demos.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                {[
                  ["Realtime", "Trip updates synced instantly"],
                  ["Secure", "Supabase Auth + strict RLS"],
                  ["Minimal", "Fewest settlement payments"],
                  ["Mobile", "Responsive by default"],
                ].map(([title, description]) => (
                  <HoverLift key={title}>
                    <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                      <p className="text-xl font-semibold">{title}</p>
                      <p className="text-xs text-slate-300">{description}</p>
                    </div>
                  </HoverLift>
                ))}
              </CardContent>
            </Card>
          </FadeIn>
        </div>
      </section>

      <section className="px-4 pt-8 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <FadeIn delay={0.1}>
            <Tabs defaultValue="features" className="gap-4">
            <TabsList className="bg-white/10">
              <TabsTrigger value="features">Features</TabsTrigger>
              <TabsTrigger value="flow">How it works</TabsTrigger>
              <TabsTrigger value="compliance">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="features">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Card className="border-white/10 bg-white/5 text-white">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base"><WalletCards className="size-4" />Expense Logging</CardTitle>
                    <CardDescription className="text-slate-300">Track paid-by and split members with precise rounding.</CardDescription>
                  </CardHeader>
                </Card>
                <Card className="border-white/10 bg-white/5 text-white">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base"><Compass className="size-4" />Trip Workspaces</CardTitle>
                    <CardDescription className="text-slate-300">Organize costs by trip with member-level access controls.</CardDescription>
                  </CardHeader>
                </Card>
                <Card className="border-white/10 bg-white/5 text-white">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base"><Sparkles className="size-4" />Settlement Engine</CardTitle>
                    <CardDescription className="text-slate-300">Generate the minimum transfer plan to settle balances.</CardDescription>
                  </CardHeader>
                </Card>
                <Card className="border-white/10 bg-white/5 text-white">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="size-4" />Role-based Security</CardTitle>
                    <CardDescription className="text-slate-300">RLS policies restrict visibility to authorized members only.</CardDescription>
                  </CardHeader>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="flow">
              <Card className="border-white/10 bg-white/5 text-white">
                <CardContent className="pt-6 text-sm text-slate-200">
                  1. Create a trip. 2. Add members by email. 3. Add expenses. 4. Review balances.
                  5. Share the minimal settlement list and close the trip cleanly.
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="compliance">
              <Card className="border-white/10 bg-white/5 text-white">
                <CardContent className="pt-6 text-sm text-slate-200">
                  Built with server actions, authenticated sessions, and row-level policies across
                  trips, members, expenses, and splits. Production deployment can add custom domains,
                  audit logging, and observability without rewrites.
                </CardContent>
              </Card>
            </TabsContent>
            </Tabs>
          </FadeIn>
        </div>
      </section>

      <section className="px-4 pt-8 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <FadeIn delay={0.12}>
            <Card className="border-white/10 bg-white/5 text-white">
            <CardHeader>
              <CardTitle>Frequently Asked Questions</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible>
                <AccordionItem value="item-1" className="border-white/10">
                  <AccordionTrigger>How are settlements minimized?</AccordionTrigger>
                  <AccordionContent className="text-slate-300">
                    Debtors and creditors are matched by net balance until all amounts reach zero,
                    reducing total payment transfers.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2" className="border-white/10">
                  <AccordionTrigger>Can I use this in production?</AccordionTrigger>
                  <AccordionContent className="text-slate-300">
                    Yes. The app is built with secure auth, RLS-backed data isolation, and server-side validation.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
            </Card>
          </FadeIn>
        </div>
      </section>
    </main>
  );
}

import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, ShieldCheck, Sparkles, WalletCards } from "lucide-react";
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
  const ctaText = user ? "Open Dashboard" : "Start for Free";

  return (
    <main className="app-shell pb-16">
      <JsonLd />

      <section className="app-block">
        <div className="app-container">
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
            <FadeIn>
              <Card className="glass-panel rounded-3xl shadow-xl">
                <CardHeader className="space-y-5 p-8 sm:p-10">
                  <Badge className="w-fit rounded-full bg-[#e8f2ff] px-3 py-1 text-[#0057b8] hover:bg-[#dcecff]">
                    Business-grade finance workflow
                  </Badge>
                  <CardTitle className="text-4xl leading-tight sm:text-5xl lg:text-6xl">
                    Split group travel expenses with Apple-level clarity.
                  </CardTitle>
                  <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                    Track who paid, who owes, and who gets back instantly. Designed for
                    operational clarity, not spreadsheet chaos.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-3 p-8 pt-0 sm:p-10 sm:pt-0">
                  <Button asChild size="lg" className="rounded-full px-7">
                    <Link href={ctaHref}>
                      {ctaText}
                      <ArrowRight className="ml-1 size-4" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="rounded-full px-7">
                    <Link href="/dashboard">View Product</Link>
                  </Button>
                </CardContent>
              </Card>
            </FadeIn>

            <FadeIn delay={0.08}>
              <Card className="rounded-3xl border-[#dbe2ea] bg-white shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl">Operational snapshot</CardTitle>
                  <CardDescription>Built for teams, founders, and finance clarity.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-3">
                  {[
                    ["Realtime", "Shared trip updates"],
                    ["Secure", "Supabase + RLS"],
                    ["Minimal", "Fewest payments"],
                    ["Responsive", "Mobile-first UX"],
                  ].map(([title, subtitle]) => (
                    <HoverLift key={title}>
                      <div className="rounded-2xl border border-[#e7ebf0] bg-[#fafbfc] p-4">
                        <p className="text-lg font-semibold">{title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
                      </div>
                    </HoverLift>
                  ))}
                </CardContent>
              </Card>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="app-block pt-2">
        <div className="app-container">
          <FadeIn delay={0.05}>
            <Tabs defaultValue="features" className="gap-6">
              <TabsList className="h-11 rounded-full bg-white px-2 shadow-sm">
                <TabsTrigger value="features" className="rounded-full">Features</TabsTrigger>
                <TabsTrigger value="workflow" className="rounded-full">Workflow</TabsTrigger>
                <TabsTrigger value="security" className="rounded-full">Security</TabsTrigger>
              </TabsList>

              <TabsContent value="features">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    [WalletCards, "Expense Logging", "Capture title, payer, participants, and precise split values."],
                    [Compass, "Trip Workspaces", "Organize every cost by trip with member-scoped access."],
                    [Sparkles, "Settlement Engine", "Generate minimum payment instructions instantly."],
                    [ShieldCheck, "Data Isolation", "Strict member-only reads and writes via RLS policies."],
                  ].map(([Icon, title, description]) => (
                    <Card key={title} className="rounded-2xl border-[#e5e8ee] bg-white">
                      <CardHeader className="space-y-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-[#eef5ff] text-[#0057b8]">
                          <Icon className="size-5" />
                        </div>
                        <CardTitle className="text-base">{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="workflow">
                <Card className="rounded-2xl border-[#e5e8ee] bg-white">
                  <CardContent className="grid gap-3 p-6 sm:grid-cols-3">
                    {["Create trip", "Add members by email", "Log expenses & settle"].map((step) => (
                      <div key={step} className="rounded-xl border border-[#edf0f4] bg-[#fbfcfd] p-4 text-sm">
                        <p className="flex items-center gap-2 font-medium"><CheckCircle2 className="size-4 text-[#0071e3]" />{step}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="security">
                <Card className="rounded-2xl border-[#e5e8ee] bg-white">
                  <CardContent className="p-6 text-sm leading-7 text-muted-foreground">
                    Authentication, route protection, and row-level security are enabled by
                    default. Each trip is isolated to its members with policy-driven access.
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </FadeIn>
        </div>
      </section>

      <section className="app-block pt-2">
        <div className="app-container">
          <FadeIn delay={0.08}>
            <Card className="rounded-3xl border-[#e5e8ee] bg-white shadow-sm">
              <CardHeader>
                <CardTitle>Frequently asked questions</CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible>
                  <AccordionItem value="a">
                    <AccordionTrigger>How are settlements minimized?</AccordionTrigger>
                    <AccordionContent>
                      Debtors and creditors are matched by net balance until all values are
                      resolved, minimizing total transfer count.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="b">
                    <AccordionTrigger>Is this production-ready?</AccordionTrigger>
                    <AccordionContent>
                      Yes. It includes secure auth, protected routes, server actions, and
                      migration-safe Supabase SQL scripts.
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

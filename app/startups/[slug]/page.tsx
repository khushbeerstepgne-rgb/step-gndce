import { Container } from "@/components/container"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { ArrowLeft, Building2, ExternalLink, Users, Award, TrendingUp, CheckCircle, Globe } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"

interface StartupPageProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: StartupPageProps) {
  const { slug } = await params
  const startup = await prisma.startup.findUnique({
    where: { slug },
  })

  if (!startup) {
    return {
      title: "Startup Not Found - STEP Institute",
    }
  }

  return {
    title: `${startup.name} - Startup Portfolio - STEP Institute`,
    description: startup.description.slice(0, 160),
  }
}

export default async function StartupPage({ params }: StartupPageProps) {
  const { slug } = await params
  const startup = await prisma.startup.findUnique({
    where: { slug },
  })

  if (!startup || !startup.isActive) {
    notFound()
  }

  const isGraduated = startup.status === "GRADUATED"

  return (
    <div className="py-16 bg-muted/10 min-h-screen">
      <Container>
        <div className="max-w-4xl mx-auto space-y-8">
          <Button variant="ghost" asChild className="mb-2">
            <Link href="/startups">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Startups
            </Link>
          </Button>

          {/* Hero Header Card */}
          <Card className="border-2 shadow-sm overflow-hidden">
            <CardHeader className="bg-card p-6 md:p-8 border-b">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  {startup.logoUrl ? (
                    <div className="w-20 h-20 rounded-xl overflow-hidden border bg-background shadow-xs shrink-0">
                      <img
                        src={startup.logoUrl}
                        alt={startup.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-linear-to-br from-primary to-brand-600 flex items-center justify-center text-white text-3xl font-extrabold shadow-xs shrink-0">
                      {startup.name[0]}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{startup.name}</h1>
                      <Badge
                        className={
                          isGraduated
                            ? "bg-green-600 text-white"
                            : startup.status === "ACTIVE"
                            ? "bg-blue-600 text-white"
                            : "bg-orange-600 text-white"
                        }
                      >
                        {isGraduated ? "Graduated Incubator" : startup.status === "ACTIVE" ? "Active Venture" : "Incubating"}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                      <Badge variant="outline">{startup.type === "STARTUP" ? "Startup" : "Company"}</Badge>
                      <span>•</span>
                      <span>{startup.sector}</span>
                      {startup.foundedYear && (
                        <>
                          <span>•</span>
                          <span>Founded {startup.foundedYear}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {startup.websiteUrl && (
                  <Button asChild className="shrink-0 gap-2">
                    <a href={startup.websiteUrl} target="_blank" rel="noopener noreferrer">
                      <Globe className="h-4 w-4" />
                      Visit Website
                      <ExternalLink className="h-3.5 w-3.5 ml-1" />
                    </a>
                  </Button>
                )}
              </div>
            </CardHeader>

            <CardContent className="p-6 md:p-8 space-y-8">
              {/* Quick Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-muted/40 border">
                {startup.incubationPeriod && (
                  <div>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider block font-medium">Tenure</span>
                    <span className="text-sm font-semibold">{startup.incubationPeriod}</span>
                  </div>
                )}
                {startup.graduationYear && (
                  <div>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider block font-medium">Graduated</span>
                    <span className="text-sm font-semibold">{startup.graduationYear}</span>
                  </div>
                )}
                {startup.fundingReceived && (
                  <div>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider block font-medium">Funding Raised</span>
                    <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{startup.fundingReceived}</span>
                  </div>
                )}
                {startup.teamSize && (
                  <div>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider block font-medium">Team Size</span>
                    <span className="text-sm font-semibold">{startup.teamSize} members</span>
                  </div>
                )}
              </div>

              {/* About Section */}
              <div className="space-y-3">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" /> About {startup.name}
                </h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line text-base">
                  {startup.description}
                </p>
              </div>

              {/* Products & Services */}
              {startup.productsServices && (
                <div className="space-y-3 pt-4 border-t">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" /> Products & Offerings
                  </h2>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                    {startup.productsServices}
                  </p>
                </div>
              )}

              {/* Founders Section */}
              {startup.founderNames && startup.founderNames.length > 0 && (
                <div className="space-y-3 pt-4 border-t">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" /> Founders & Leadership
                  </h2>
                  <div className="flex flex-wrap gap-2.5">
                    {startup.founderNames.map((founder, idx) => (
                      <div key={idx} className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg border bg-muted/30">
                        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center">
                          {founder[0]}
                        </div>
                        <span className="text-sm font-medium">{founder}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Highlights & Milestones */}
              {startup.highlights && startup.highlights.length > 0 && (
                <div className="space-y-3 pt-4 border-t">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Award className="h-5 w-5 text-primary" /> Key Achievements & Milestones
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {startup.highlights.map((highlight, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 p-3 rounded-lg border bg-muted/20">
                        <CheckCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                        <span className="text-sm font-medium">{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* CTA Box */}
          <div className="rounded-xl border p-6 bg-brand-50/50 dark:bg-brand-950/20 text-center space-y-3">
            <h3 className="text-lg font-bold">Have an innovative startup idea?</h3>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto">
              Join STEP GNDEC&apos;s incubation programme and get mentoring, seed funding assistance, and world-class infrastructure.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <Button asChild>
                <Link href="/apply?program=incubation">Apply for Incubation</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/incubation">Learn About Incubation</Link>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </div>
  )
}

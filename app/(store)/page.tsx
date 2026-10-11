import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowRight,
  ArrowUpRight,
  Truck,
  RefreshCw,
  Shield,
  Sparkles,
} from "lucide-react";
import { NewsletterSection } from "@/components/shared/newsletter-section";
import { CategoryGrid } from "./_components/category-grid";
import { FeaturedCollections } from "./_components/featured-collections";
import { FeaturedProducts } from "./_components/featured-products";
import ShinyText from "@/components/ui/shiny-text";
import SpotlightCard from "@/components/ui/spotlight-card";
import Magnet from "@/components/ui/magnet";
import BlurText from "@/components/ui/blur-text";
import Aurora from "@/components/ui/aurora";
import { CountUp } from "@/components/ui/count-up";
import { ScrollVelocity } from "@/components/ui/scroll-velocity";
import { RotatingText } from "@/components/ui/rotating-text";
import { StarBorder } from "@/components/ui/star-border";
import { CardSwap, Card } from "@/components/ui/card-swap";
import { BorderGlow } from "@/components/ui/border-glow";

const valueProps = [
  {
    icon: Sparkles,
    title: "Premium Quality",
    description: "Ethically sourced, expertly crafted.",
  },
  {
    icon: Truck,
    title: "Free Shipping",
    description: "Complimentary over 200 SAR.",
  },
  {
    icon: RefreshCw,
    title: "Easy Returns",
    description: "30-day hassle-free returns.",
  },
  {
    icon: Shield,
    title: "Secure Checkout",
    description: "Your data, always protected.",
  },
];

export default function HomePage() {
  return (
    <div>
      <section className="relative min-h-svh grid lg:grid-cols-2 overflow-hidden">
        {/* â”€â”€ Left: Content â”€â”€ */}
        <div className="relative z-10 flex flex-col justify-between py-28 md:py-32 lg:py-20 px-6 sm:px-10 lg:px-14 xl:px-20 bg-background">
          {/* Top spacer â€” pushes content down on desktop */}
          <div className="hidden lg:block" />

          {/* Main content */}
          <div className="lg:pb-16">
            {/* Season label */}
            <div className="flex items-center gap-3 mb-10 animate-fade-up">
              <span className="block w-8 h-px bg-gold" />
              <ShinyText
                text="Spring · Summer 2024"
                className="overline text-foreground/80 tracking-[0.2em]"
                shineColor="rgba(212, 175, 55, 0.9)"
                speed={4}
              />
            </div>

            {/* Headline — fluid type, no breakpoint jumps */}
            <h1 className="text-[clamp(2.6rem,5.8vw,5.2rem)] leading-[1.05] tracking-[-0.035em] font-medium text-foreground mb-8 animate-fade-up delay-150 font-serif">
              Elegance{" "}
              <ShinyText
                text="Refined"
                className="font-serif italic font-normal"
                shineColor="rgba(212, 175, 55, 0.95)"
                speed={3}
              />
              <br />
              for the{" "}
              <RotatingText
                texts={[
                  "Modern Woman",
                  "Timeless Muse",
                  "Discerning Spirit",
                  "Refined Soul",
                ]}
                mainClassName="text-gold inline-flex overflow-hidden py-0.5 justify-start font-serif font-normal"
                staggerFrom="last"
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "-120%", opacity: 0 }}
                staggerDuration={0.02}
                splitLevelClassName="overflow-hidden"
                transition={{ type: "spring", damping: 28, stiffness: 350 }}
                rotationInterval={3600}
              />
            </h1>

            {/* Subhead with smooth BlurText reveal */}
            <div className="max-w-[36ch] mb-10">
              <BlurText
                text="A curated wardrobe of premium modest fashion — each piece conceived with intention, worn with grace."
                delay={80}
                animateBy="words"
                direction="bottom"
                className="text-base md:text-lg text-muted-foreground leading-[1.8]"
              />
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-5 animate-fade-up delay-300">
              <Magnet padding={50} magnetStrength={3}>
                <StarBorder
                  as="div"
                  color="rgba(212, 175, 55, 0.85)"
                  trailColor="rgba(212, 175, 55, 0.25)"
                  duration={4000}
                  className="rounded-full p-0 inline-block overflow-hidden shadow-luxury-sm"
                >
                  <Button
                    asChild
                    size="lg"
                    className="h-13 px-10 text-[11px] tracking-widest uppercase font-medium rounded-full group bg-foreground text-background hover:bg-foreground/90 transition-all"
                  >
                    <Link href="/shop">
                      Shop Collection
                      <ArrowRight className="ml-2.5 h-4 w-4 group-hover:translate-x-1.5 transition-transform duration-300" />
                    </Link>
                  </Button>
                </StarBorder>
              </Magnet>
              <Link
                href="/collections"
                className="inline-flex items-center gap-2 text-[11px] tracking-widest uppercase text-muted-foreground hover:text-foreground transition-all duration-300 group px-6 py-3.5 rounded-full border border-border/50 hover:border-foreground/30 hover:bg-secondary/40"
              >
                View Lookbook
                <ArrowUpRight className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
              </Link>
            </div>
          </div>

          {/* Bottom stats strip */}
          <div className="hidden lg:flex items-center gap-10 pt-8 border-t border-border/50 animate-fade-up delay-450">
            <div>
              <p className="text-2xl font-medium tracking-[-0.02em] font-serif">
                <CountUp to={200} duration={2} />+
              </p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mt-1">
                Styles
              </p>
            </div>
            <div>
              <p className="text-2xl font-medium tracking-[-0.02em] font-serif">
                <CountUp to={98} duration={2} />%
              </p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mt-1">
                Satisfaction
              </p>
            </div>
            <div>
              <p className="text-2xl font-medium tracking-[-0.02em] font-serif">
                <CountUp to={50} duration={2} />K+
              </p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mt-1">
                Happy Customers
              </p>
            </div>
          </div>
        </div>

        {/* ── Left/Right: Image ── */}
        <div className="relative hidden lg:block">
          <div className="absolute inset-0 bg-cover bg-center bg-[url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1400&q=85')]" />
          {/* Bleed edge into left column */}
          <div className="absolute inset-y-0 left-0 w-24 bg-linear-to-r from-background to-transparent" />

          {/* Floating detail card — editorial touch with BorderGlow */}
          <BorderGlow
            className="absolute bottom-14 left-14 glass-luxury px-6 py-5 max-w-56 animate-fade-up delay-600 rounded-2xl border border-gold/30 shadow-luxury-md"
            glowColor="40 90% 70%"
            glowIntensity={1.2}
            glowRadius={30}
            backgroundColor="transparent"
          >
            <ShinyText
              text="New Arrival"
              className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground mb-1 block"
              shineColor="rgba(212, 175, 55, 0.9)"
              speed={3}
            />
            <p className="text-sm font-medium leading-snug font-serif">
              Linen Abaya Collection
            </p>
            <p className="text-xs text-muted-foreground mt-1">From 349 SAR</p>
          </BorderGlow>
        </div>

        {/* ── Mobile hero image ── */}
        <div className="lg:hidden h-[55vw] min-h-65 mx-4 my-2 rounded-2xl overflow-hidden bg-cover bg-center bg-[url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900&q=80')]">
          <div className="h-full bg-linear-to-t from-background/60 to-transparent" />
        </div>
      </section>

      {/* 02 · MARQUEE ScrollVelocity dynamic velocity marquee */}
      <div className="border-y border-border/40 surface-2 overflow-hidden py-3">
        <ScrollVelocity
          texts={[
            "Free Shipping Over 200 SAR • Premium Modest Fashion • 30-Day Easy Returns • Ethically Sourced • New Arrivals Weekly •",
          ]}
          velocity={22}
          className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground/80 font-medium py-1"
        />
      </div>

      <Suspense
        fallback={
          <section className="py-12 md:py-16 lg:py-20">
            <div className="container-wide">
              <Skeleton className="mb-12 h-10 w-56" />
              <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr] lg:h-[560px]">
                <Skeleton className="h-full min-h-[360px]" />
                <div className="grid grid-rows-2 gap-4 h-full">
                  <Skeleton className="h-full min-h-[220px]" />
                  <Skeleton className="h-full min-h-[220px]" />
                </div>
              </div>
            </div>
          </section>
        }
      >
        <FeaturedCollections />
      </Suspense>

      {/* 
          04 Â· EDITORIAL INTERLUDE
          Type-only. No image. The luxury of restraint.
       */}
      <section className="py-16 md:py-24 border-y border-border/40">
        <div className="container-wide">
          <div className="grid md:grid-cols-[1fr_2.4fr] gap-10 md:gap-16 items-start">
            {/* Left */}
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <span className="hairline-gold" />
                <span className="overline">Our Philosophy</span>
              </div>
              <p className="text-sm text-muted-foreground leading-[1.85] max-w-[26ch]">
                We believe modest fashion should never compromise on beauty,
                craft, or identity.
              </p>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] border-b border-foreground/25 pb-0.5 hover:border-foreground/60 transition-colors duration-300 group"
              >
                Our Story
                <ArrowUpRight className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>

            {/* Right — large quote */}
            <blockquote className="text-[clamp(1.5rem,3.2vw,2.5rem)] leading-tight tracking-[-0.015em] font-medium font-serif italic">
              &ldquo;Every woman deserves clothing that{" "}
              <ShinyText
                text="honours her grace"
                className="not-italic font-serif font-normal"
                shineColor="rgba(212, 175, 55, 0.95)"
                speed={3.5}
              />{" "}
              without asking her to choose between faith and fashion.&rdquo;
            </blockquote>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <section className="editorial-spacing surface-2">
            <div className="container-wide">
              <Skeleton className="mb-12 h-10 w-56" />
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <Skeleton key={index} className="aspect-3/4" />
                ))}
              </div>
            </div>
          </section>
        }
      >
        <FeaturedProducts />
      </Suspense>

      {/* 
          06 · EDITORIAL BANNER
          Full-bleed. Split: image left, dark panel right with rounded-3xl.
       */}
      <section className="relative min-h-140 lg:min-h-160 grid lg:grid-cols-2 overflow-hidden mx-4 sm:mx-6 lg:mx-8 my-8 md:my-14 rounded-3xl border border-border/40 shadow-luxury-md">
        {/* Image half */}
        <div className="relative min-h-75 lg:min-h-0">
          <div className="absolute inset-0 bg-cover bg-center transition-transform duration-[2s] ease-luxury hover:scale-[1.03] bg-[url('https://images.unsplash.com/photo-1558171813-4c088753af8f?w=1200&q=85')]" />
        </div>

        {/* Dark content half with subtle Aurora ambient lighting */}
        <div className="relative flex items-center bg-foreground px-8 md:px-14 lg:px-20 py-16 lg:py-20 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-20">
            <Aurora
              colorStops={["#d4af37", "#f59e0b", "#3b82f6"]}
              amplitude={1.2}
              speed={0.6}
            />
          </div>
          <div className="relative z-10 max-w-md space-y-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-gold" />
              <span className="text-[11px] uppercase tracking-[0.18em] text-background/40 font-medium">
                The Essentials
              </span>
            </div>

            <h2 className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1] tracking-tight font-medium text-background font-serif">
              Timeless Pieces for Every Wardrobe
            </h2>

            <p className="text-sm md:text-base text-background/50 leading-[1.8] max-w-sm">
              Build your foundation with pieces that transcend seasons.
              Versatile, elegant, designed to last.
            </p>

            <Magnet padding={40} magnetStrength={3}>
              <Link
                href="/collections/essentials"
                className="inline-flex items-center gap-3 text-[11px] tracking-[0.12em] uppercase text-background group px-6 py-3 rounded-full border border-background/25 hover:border-background/60 hover:bg-background/10 transition-all"
              >
                <span>Shop Essentials</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1.5 transition-transform duration-300" />
              </Link>
            </Magnet>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <section className="py-12 md:py-16">
            <div className="container-wide">
              <Skeleton className="mb-12 h-10 w-56" />
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="aspect-3/4 rounded-2xl" />
                ))}
              </div>
            </div>
          </section>
        }
      >
        <CategoryGrid />
      </Suspense>

      {/* 
          08 · VALUE PROPS
       */}
      <section className="py-14 md:py-18 border-y border-border/40 surface-2">
        <div className="container-wide">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {valueProps.map((prop) => {
              const Icon = prop.icon;
              return (
                <SpotlightCard
                  key={prop.title}
                  className="group flex flex-col items-center text-center gap-3.5 p-6 rounded-2xl border border-border/50 bg-background/50 hover:border-gold/30 transition-all shadow-xs hover:shadow-sm"
                  spotlightColor="rgba(212, 175, 55, 0.25)"
                >
                  <div className="relative">
                    <Icon className="h-5 w-5 text-muted-foreground group-hover:text-gold transition-colors duration-300" />
                    <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-gold opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-medium tracking-wide mb-1">
                      {prop.title}
                    </h3>
                    <p className="text-[11px] text-muted-foreground leading-[1.6]">
                      {prop.description}
                    </p>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 
          09 · TESTIMONIALS (Interactive CardSwap Deck)
       */}
      <section className="editorial-spacing-lg border-t border-border/40">
        <div className="container-wide">
          <div className="grid lg:grid-cols-[340px_1fr] gap-12 lg:gap-16 items-center">
            {/* Left — attribution & rating */}
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <span className="hairline-gold" />
                <span className="overline">Client Voices</span>
              </div>
              <h2 className="text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.15] font-medium font-serif tracking-tight">
                Worn & Loved{" "}
                <ShinyText
                  text="Worldwide"
                  className="font-serif italic font-normal"
                  shineColor="rgba(212, 175, 55, 0.95)"
                  speed={3}
                />
              </h2>
              <p className="text-sm text-muted-foreground leading-[1.8] max-w-[34ch]">
                Reflections from patrons who embrace our commitment to modest silhouettes, couture tailoring, and enduring grace.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className="text-gold text-sm">
                      ★
                    </span>
                  ))}
                </div>
                <span className="text-xs text-muted-foreground font-medium">
                  4.9 / 5 Rating (3,200+ Patrons)
                </span>
              </div>
            </div>

            {/* Right — Interactive CardSwap deck */}
            <div className="flex justify-center lg:justify-end min-h-[300px]">
              <CardSwap
                width={480}
                height={230}
                cardDistance={36}
                verticalDistance={18}
                delay={4500}
                autoplay={true}
                className="max-w-full"
              >
                <Card className="p-6 md:p-7 flex flex-col justify-between border border-border/60 bg-card/90 backdrop-blur-sm shadow-luxury-md rounded-lg">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className="text-gold text-xs">★</span>
                        ))}
                      </div>
                      <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Riyadh</span>
                    </div>
                    <blockquote className="text-base md:text-lg font-serif italic text-foreground leading-snug">
                      &ldquo;Anāqa has completely transformed my wardrobe. The drape of the silk abaya is exquisite — I feel empowered and dignified in every room.&rdquo;
                    </blockquote>
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-border/40">
                    <div className="w-7 h-7 rounded-full bg-gold/15 text-gold font-serif text-[11px] font-semibold flex items-center justify-center border border-gold/30">
                      SM
                    </div>
                    <div>
                      <p className="text-xs font-medium text-foreground">Sarah M.</p>
                      <p className="text-[9px] text-muted-foreground tracking-wider uppercase">Verified Patron</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6 md:p-7 flex flex-col justify-between border border-border/60 bg-card/90 backdrop-blur-sm shadow-luxury-md rounded-lg">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className="text-gold text-xs">★</span>
                        ))}
                      </div>
                      <span className="text-[10px] uppercase tracking-widest text-muted-foreground">London</span>
                    </div>
                    <blockquote className="text-base md:text-lg font-serif italic text-foreground leading-snug">
                      &ldquo;Finally, haute modesty without compromise. The linen tailoring and fine gold stitching speak to genuine atelier mastery.&rdquo;
                    </blockquote>
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-border/40">
                    <div className="w-7 h-7 rounded-full bg-gold/15 text-gold font-serif text-[11px] font-semibold flex items-center justify-center border border-gold/30">
                      FA
                    </div>
                    <div>
                      <p className="text-xs font-medium text-foreground">Fatima A.</p>
                      <p className="text-[9px] text-muted-foreground tracking-wider uppercase">Verified Patron</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6 md:p-7 flex flex-col justify-between border border-border/60 bg-card/90 backdrop-blur-sm shadow-luxury-md rounded-lg">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className="text-gold text-xs">★</span>
                        ))}
                      </div>
                      <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Dubai</span>
                    </div>
                    <blockquote className="text-base md:text-lg font-serif italic text-foreground leading-snug">
                      &ldquo;The unboxing experience alone is pure elegance. The weight of the fabric and precision in every seam is second to none.&rdquo;
                    </blockquote>
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-border/40">
                    <div className="w-7 h-7 rounded-full bg-gold/15 text-gold font-serif text-[11px] font-semibold flex items-center justify-center border border-gold/30">
                      LH
                    </div>
                    <div>
                      <p className="text-xs font-medium text-foreground">Layla H.</p>
                      <p className="text-[9px] text-muted-foreground tracking-wider uppercase">Verified Patron</p>
                    </div>
                  </div>
                </Card>
              </CardSwap>
            </div>
          </div>
        </div>
      </section>

      {/* 
          10 Â· NEWSLETTER
       */}
      <NewsletterSection />
    </div>
  );
}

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
              <span className="overline">Spring Â· Summer 2024</span>
            </div>

            {/* Headline â€” fluid type, no breakpoint jumps */}
            <h1
              className="text-[clamp(2.6rem,5.8vw,5.2rem)] leading-[1.05] tracking-[-0.035em] font-medium text-foreground mb-8 animate-fade-up delay-150"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Elegance{" "}
              <em className="not-italic text-gradient-editorial">Refined</em>
              <br />
              for the Modern
              <br className="hidden xl:block" /> Woman
            </h1>

            {/* Subhead */}
            <p className="text-base md:text-lg text-muted-foreground leading-[1.8] max-w-[36ch] mb-10 animate-fade-up delay-225">
              A curated wardrobe of premium modest fashion â€” each piece
              conceived with intention, worn with grace.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-5 animate-fade-up delay-300">
              <Button
                asChild
                size="lg"
                className="h-13 px-10 text-[11px] tracking-widest uppercase font-medium rounded-none group"
              >
                <Link href="/shop">
                  Shop Collection
                  <ArrowRight className="ml-2.5 h-4 w-4 group-hover:translate-x-1.5 transition-transform duration-300" />
                </Link>
              </Button>
              <Link
                href="/collections"
                className="inline-flex items-center gap-2 text-[11px] tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors duration-300 group"
              >
                View Lookbook
                <ArrowUpRight className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
              </Link>
            </div>
          </div>

          {/* Bottom stats strip */}
          <div className="hidden lg:flex items-center gap-10 pt-8 border-t border-border/50 animate-fade-up delay-450">
            {[
              ["200+", "Styles"],
              ["98%", "Satisfaction"],
              ["50K+", "Happy Customers"],
            ].map(([stat, label]) => (
              <div key={label}>
                <p
                  className="text-2xl font-medium tracking-[-0.02em]"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {stat}
                </p>
                <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mt-1">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* â”€â”€ Right: Image â”€â”€ */}
        <div className="relative hidden lg:block">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1400&q=85')",
            }}
          />
          {/* Bleed edge into left column */}
          <div className="absolute inset-y-0 left-0 w-24 bg-linear-to-r from-background to-transparent" />

          {/* Floating detail card â€” editorial touch */}
          <div className="absolute bottom-14 left-14 glass px-5 py-4 max-w-50 animate-fade-up delay-600">
            <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground mb-1">
              New Arrival
            </p>
            <p
              className="text-sm font-medium leading-snug"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Linen Abaya Collection
            </p>
            <p className="text-xs text-muted-foreground mt-1">From 349 SAR</p>
          </div>
        </div>

        {/* â”€â”€ Mobile hero image â”€â”€ */}
        <div
          className="lg:hidden h-[55vw] min-h-65 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900&q=80')",
          }}
        >
          <div className="h-full bg-linear-to-t from-background/60 to-transparent" />
        </div>
      </section>

      {/* 02 Â· MARQUEE Thin, animated, luxurious motion.*/}

      <div className="border-y border-border/40 surface-2 overflow-hidden py-3">
        <div className="flex animate-marquee whitespace-nowrap">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-12 px-12">
              {[
                "Free Shipping Over 200 SAR",
                "Premium Modest Fashion",
                "30-Day Easy Returns",
                "Ethically Sourced",
                "Secure Payment",
                "New Arrivals Weekly",
              ].map((text) => (
                <span
                  key={text}
                  className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70"
                >
                  <span className="w-1 h-1 rounded-full bg-gold/60 shrink-0" />
                  {text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Suspense
        fallback={
          <section className="editorial-spacing">
            <div className="container-wide">
              <Skeleton className="mb-12 h-10 w-56" />
              <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                <Skeleton className="h-120 lg:h-165" />
                <div className="grid gap-4">
                  <Skeleton className="h-57.5 lg:h-80" />
                  <Skeleton className="h-57.5 lg:h-80" />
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

            {/* Right â€” large quote */}
            <blockquote
              className="text-[clamp(1.5rem,3.2vw,2.5rem)] leading-tight tracking-[-0.015em] font-medium"
              style={{ fontFamily: "var(--font-serif)", fontStyle: "italic" }}
            >
              &ldquo;Every woman deserves clothing that{" "}
              <span className="not-italic text-gradient-editorial">
                honours her grace
              </span>{" "}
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
          06 Â· EDITORIAL BANNER
          Full-bleed. Split: image left, dark panel right.
       */}
      <section className="relative min-h-140 lg:min-h-160 grid lg:grid-cols-2 overflow-hidden">
        {/* Image half */}
        <div className="relative min-h-75 lg:min-h-0">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-[2s] ease-luxury hover:scale-[1.03]"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1558171813-4c088753af8f?w=1200&q=85')",
            }}
          />
        </div>

        {/* Dark content half */}
        <div className="relative flex items-center bg-foreground px-8 md:px-14 lg:px-20 py-16 lg:py-20">
          <div className="max-w-md space-y-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-gold" />
              <span className="text-[11px] uppercase tracking-[0.18em] text-white/40 font-medium">
                The Essentials
              </span>
            </div>

            <h2
              className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1] tracking-tight font-medium text-white"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Timeless Pieces for Every Wardrobe
            </h2>

            <p className="text-sm md:text-base text-white/50 leading-[1.8] max-w-sm">
              Build your foundation with pieces that transcend seasons.
              Versatile, elegant, designed to last.
            </p>

            <Link
              href="/collections/essentials"
              className="inline-flex items-center gap-3 text-[11px] tracking-[0.12em] uppercase text-white group pt-2"
            >
              <span className="border-b border-white/25 pb-0.5 group-hover:border-white/60 transition-colors duration-300">
                Shop Essentials
              </span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1.5 transition-transform duration-300" />
            </Link>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <section className="editorial-spacing">
            <div className="container-wide">
              <Skeleton className="mb-12 h-10 w-56" />
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="aspect-3/4" />
                ))}
              </div>
            </div>
          </section>
        }
      >
        <CategoryGrid />
      </Suspense>

      {/* 
          08 Â· VALUE PROPS
       */}
      <section className="py-14 md:py-18 border-y border-border/40 surface-2">
        <div className="container-wide">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-6 lg:gap-14">
            {valueProps.map((prop, idx) => {
              const Icon = prop.icon;
              return (
                <div
                  key={prop.title}
                  className="group flex flex-col items-center text-center gap-3.5 animate-fade-up"
                  style={{ animationDelay: `${idx * 70}ms` }}
                >
                  <div className="relative">
                    <Icon className="h-5 w-5 text-muted-foreground group-hover:text-gold transition-colors duration-300" />
                    <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-gold opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-medium tracking-wide mb-1">
                      {prop.title}
                    </h3>
                    <p className="text-[11px] text-muted-foreground leading-[1.6] hidden sm:block">
                      {prop.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 
          09 Â· TESTIMONIAL
       */}
      <section className="editorial-spacing-lg">
        <div className="container-wide">
          <div className="grid md:grid-cols-[220px_1fr] gap-10 md:gap-16 items-start">
            {/* Left â€” attribution */}
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <span className="hairline-gold" />
                <span className="overline">Testimonial</span>
              </div>
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-linear-to-br from-gold-muted to-secondary border border-border/50 shadow-luxury-sm shrink-0" />
                <div>
                  <p className="text-sm font-medium">Sarah M.</p>
                  <p className="text-[10px] text-muted-foreground tracking-[0.14em] uppercase mt-0.5">
                    Verified Customer
                  </p>
                </div>
              </div>
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="text-gold text-xs">
                    â˜…
                  </span>
                ))}
              </div>
            </div>

            {/* Right â€” quote */}
            <div className="relative">
              <div
                className="absolute -top-10 -left-6 text-[7rem] leading-none text-gold/8 pointer-events-none select-none"
                style={{ fontFamily: "var(--font-serif)" }}
                aria-hidden
              >
                &ldquo;
              </div>
              <blockquote
                className="relative text-[clamp(1.4rem,2.8vw,2.3rem)] leading-[1.3] tracking-[-0.015em] font-medium"
                style={{ fontFamily: "var(--font-serif)", fontStyle: "italic" }}
              >
                AnÄqa has completely transformed my wardrobe. The quality is
                exceptional â€” I love how each piece makes me feel{" "}
                <span className="not-italic text-gradient-editorial">
                  elegant and confident.
                </span>
              </blockquote>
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

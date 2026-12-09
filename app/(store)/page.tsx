import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GsapReveal } from "@/components/ui/gsap-reveal";
import { CategoryGrid } from "./_components/category-grid";
import { FeaturedCollections } from "./_components/featured-collections";
import { FeaturedProducts } from "./_components/featured-products";

const promises = [
  { title: "Natural fabrics", body: "Linen, silk and crepe chosen for drape and longevity." },
  { title: "Complimentary shipping", body: "On every order over 200 SAR." },
  { title: "30-day returns", body: "Unworn pieces, returned without question." },
  { title: "Secure checkout", body: "Payments handled end-to-end by Stripe." },
];

const testimonials = [
  {
    quote:
      "The drape of the silk abaya is exquisite. I feel dignified in every room I walk into.",
    name: "Sarah M.",
    city: "Riyadh",
  },
  {
    quote:
      "Finally, modesty without compromise. The linen tailoring speaks to genuine atelier care.",
    name: "Fatima A.",
    city: "London",
  },
  {
    quote:
      "The weight of the fabric and the precision in every seam is second to none.",
    name: "Layla H.",
    city: "Dubai",
  },
];

function GridSkeleton({ count, className }: { count: number; className: string }) {
  return (
    <section className="editorial-spacing">
      <div className="container-wide">
        <Skeleton className="mb-12 h-12 w-72" />
        <div className={className}>
          {Array.from({ length: count }, (_, i) => (
            <Skeleton key={i} className="aspect-3/4" />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative grid lg:min-h-[calc(100svh-6.5rem)] lg:grid-cols-12">
        <div className="container-wide flex flex-col justify-end py-14 md:py-20 lg:col-span-6 lg:mx-0 lg:max-w-none lg:py-16 lg:pr-12 xl:col-span-5">
          <p className="eyebrow animate-fade-up">The Spring Edit</p>
          <h1 className="display-xl mt-6 animate-fade-up delay-75">
            Elegance,
            <br />
            <em className="font-light italic">refined</em> for the
            <br />
            modern woman.
          </h1>
          <p className="mt-8 max-w-sm text-muted-foreground animate-fade-up delay-150 md:text-lg">
            A considered wardrobe of modest pieces — each conceived with
            intention, made to be worn with grace for years.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-6 animate-fade-up delay-300">
            <Button asChild size="lg">
              <Link href="/shop">
                Shop the edit
                <ArrowRight />
              </Link>
            </Button>
            <Link
              href="/collections"
              className="link-underline pb-0.5 text-[12px] font-medium uppercase tracking-[0.16em]"
            >
              View collections
            </Link>
          </div>
        </div>

        <div className="relative aspect-4/5 animate-fade-in sm:aspect-video lg:col-span-6 lg:aspect-auto xl:col-span-7">
          <Image
            src="/hero-banner.jpg"
            alt="Model wearing an embroidered black abaya beneath stone arches"
            fill
            priority
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover object-[50%_30%]"
          />
          <p className="absolute bottom-5 left-5 text-[11px] font-medium uppercase tracking-[0.18em] text-white/85 md:bottom-8 md:left-8">
            Look 01 — Embroidered evening abaya
          </p>
        </div>
      </section>

      {/* Promises */}
      <section className="border-y" aria-label="Our promises">
        <ul className="container-wide grid grid-cols-2 lg:grid-cols-4">
          {promises.map((item, i) => (
            <li
              key={item.title}
              className="border-border py-6 pr-4 md:py-8 lg:border-l lg:px-8 lg:first:border-l-0 lg:first:pl-0 max-lg:odd:border-r max-lg:odd:pr-4 max-lg:even:pl-4 max-lg:[&:nth-child(-n+2)]:border-b"
            >
              <p className="font-serif text-sm italic text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 font-sans text-sm font-medium">{item.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground md:text-sm">
                {item.body}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <Suspense
        fallback={
          <GridSkeleton count={3} className="grid gap-4 lg:grid-cols-3" />
        }
      >
        <FeaturedCollections />
      </Suspense>

      {/* Philosophy */}
      <section className="editorial-spacing border-y bg-surface-2">
        <GsapReveal className="container-wide grid gap-10 md:grid-cols-12">
          <div className="md:col-span-3">
            <p className="eyebrow">Our philosophy</p>
            <Link
              href="/about"
              className="link-underline mt-6 hidden pb-0.5 text-[12px] font-medium uppercase tracking-[0.16em] md:inline-block"
            >
              Read our story
            </Link>
          </div>
          <blockquote className="md:col-span-9">
            <p className="font-serif text-[clamp(1.75rem,3.6vw,3.25rem)] font-light leading-[1.15] tracking-[-0.02em]">
              “Every woman deserves clothing that honours her grace — without
              asking her to choose between{" "}
              <em className="text-brand">faith and fashion</em>.”
            </p>
            <Link
              href="/about"
              className="link-underline mt-8 inline-block pb-0.5 text-[12px] font-medium uppercase tracking-[0.16em] md:hidden"
            >
              Read our story
            </Link>
          </blockquote>
        </GsapReveal>
      </section>

      <Suspense
        fallback={
          <GridSkeleton
            count={8}
            className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4"
          />
        }
      >
        <FeaturedProducts />
      </Suspense>

      {/* Editorial banner */}
      <section className="grid bg-foreground text-background lg:grid-cols-2">
        <div className="relative aspect-4/3 lg:aspect-auto lg:min-h-[40rem]">
          <Image
            src="/workshop.jpg"
            alt="Artisan's hands finishing a garment in the atelier"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <GsapReveal className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-20">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-background/60">
            The essentials
          </p>
          <h2 className="display-lg mt-6 max-w-md text-background">
            Timeless pieces for every wardrobe.
          </h2>
          <p className="mt-6 max-w-sm text-background/70">
            Foundations that transcend seasons — versatile, quietly elegant,
            and made to last.
          </p>
          <Link
            href="/collections/summer-essentials"
            className="group mt-10 inline-flex items-center gap-2 self-start border-b border-background/40 pb-1 text-[12px] font-medium uppercase tracking-[0.16em] transition-colors hover:border-background"
          >
            Shop essentials
            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </GsapReveal>
      </section>

      <Suspense
        fallback={
          <GridSkeleton count={4} className="grid grid-cols-2 gap-4 md:grid-cols-4" />
        }
      >
        <CategoryGrid />
      </Suspense>

      {/* Testimonials */}
      <section className="editorial-spacing border-t">
        <div className="container-wide">
          <p className="eyebrow">Client voices</p>
          <GsapReveal
            stagger={0.1}
            className="mt-10 grid gap-10 md:grid-cols-3 md:gap-0"
          >
            {testimonials.map((t) => (
              <figure
                key={t.name}
                className="flex flex-col justify-between gap-8 md:border-l md:px-8 md:first:border-l-0 md:first:pl-0"
              >
                <blockquote className="font-serif text-xl font-light leading-snug md:text-2xl">
                  “{t.quote}”
                </blockquote>
                <figcaption className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  {t.name} <span aria-hidden>·</span> {t.city}
                </figcaption>
              </figure>
            ))}
          </GsapReveal>
        </div>
      </section>
    </>
  );
}

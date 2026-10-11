import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Waves from "@/components/ui/waves";
import ShinyText from "@/components/ui/shiny-text";
import BlurText from "@/components/ui/blur-text";
import SpotlightCard from "@/components/ui/spotlight-card";
import Magnet from "@/components/ui/magnet";
import { TrueFocus } from "@/components/ui/true-focus";

export default function AboutPage() {
  return (
    <div className="animate-in fade-in duration-500">
      {/* Hero with interactive Waves backdrop */}
      <section className="relative py-20 md:py-32 overflow-hidden bg-background">
        <div className="absolute inset-0 pointer-events-none opacity-30 dark:opacity-20">
          <Waves
            lineColor="rgba(212, 175, 55, 0.2)"
            accentColor="rgba(212, 175, 55, 0.4)"
            backgroundColor="transparent"
            speed={0.7}
            amplitude={24}
            mouseInteraction={true}
          />
        </div>
        <div className="container-wide relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <span className="text-sm uppercase tracking-widest text-muted-foreground mb-4 block">
              <ShinyText
                text="Our Story"
                className="font-medium tracking-[0.2em]"
                shineColor="rgba(212, 175, 55, 0.9)"
                speed={3}
              />
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-medium mb-6 font-serif">
              Elegance in Every Stitch
            </h1>
            <div className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              <BlurText
                text="Anāqa was born from a simple belief: modest fashion should never compromise on style, quality, or elegance."
                delay={60}
                animateBy="words"
                direction="bottom"
                className="text-lg md:text-xl text-muted-foreground leading-relaxed"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 md:py-24 bg-secondary/30">
        <div className="container-wide">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-luxury-md">
              <Image
                src="https://images.unsplash.com/photo-1558171813-4c088753af8f?w=800&q=80"
                alt="Anāqa workshop"
                fill
                className="object-cover"
              />
            </div>
            <div className="lg:pl-8">
              <span className="text-sm uppercase tracking-widest text-muted-foreground mb-4 block">
                Our Mission
              </span>
              <div className="mb-6">
                <TrueFocus
                  sentence="Redefining Modest Fashion"
                  manualMode={false}
                  blurAmount={3}
                  borderColor="rgba(212, 175, 55, 0.9)"
                  glowColor="rgba(212, 175, 55, 0.4)"
                  animationDuration={0.6}
                  pauseBetweenAnimations={1.5}
                />
              </div>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                At Anāqa, we believe that every woman deserves to feel confident
                and beautiful in what she wears. Our collections are designed
                for the modern woman who values both tradition and contemporary
                style.
              </p>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Each piece in our collection is thoughtfully designed, using
                premium materials and ethical manufacturing practices. We work
                with skilled artisans who share our commitment to quality and
                attention to detail.
              </p>
              <Button asChild className="rounded-full">
                <Link href="/collections">
                  Explore Collections
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="editorial-spacing">
        <div className="container-wide">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-medium mb-4">
              Our Values
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              These principles guide everything we do, from design to delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Quality First",
                description:
                  "We never compromise on materials or craftsmanship. Every piece is made to last and be cherished for years.",
              },
              {
                title: "Ethical Production",
                description:
                  "We partner with manufacturers who share our values of fair wages, safe working conditions, and environmental responsibility.",
              },
              {
                title: "Inclusive Design",
                description:
                  "Our collections are designed for women of all shapes and sizes, because elegance has no boundaries.",
              },
            ].map((value) => (
              <SpotlightCard
                key={value.title}
                className="rounded-2xl border border-border/50 bg-card p-8 text-center transition-all hover:border-gold/30 shadow-xs"
                spotlightColor="rgba(212, 175, 55, 0.22)"
              >
                <h3 className="text-xl font-medium mb-3 font-serif">{value.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{value.description}</p>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 bg-secondary/30">
        <div className="container-narrow text-center">
          <h2 className="text-3xl md:text-4xl font-medium mb-4 font-serif">
            Join the Anāqa Community
          </h2>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            Discover the collection and become part of a community that
            celebrates elegance, modesty, and modern style.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Magnet padding={40} magnetStrength={3}>
              <Button size="lg" asChild className="rounded-full">
                <Link href="/shop">Shop Now</Link>
              </Button>
            </Magnet>
            <Magnet padding={40} magnetStrength={3}>
              <Button size="lg" variant="outline" asChild className="rounded-full">
                <Link href="/contact">Get in Touch</Link>
              </Button>
            </Magnet>
          </div>
        </div>
      </section>
    </div>
  );
}

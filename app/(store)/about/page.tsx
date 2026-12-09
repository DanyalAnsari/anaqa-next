import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GsapReveal } from "@/components/ui/gsap-reveal";

const values = [
  {
    title: "Quality first",
    body: "We never compromise on materials or craftsmanship. Every piece is made to be worn and cherished for years.",
  },
  {
    title: "Ethical production",
    body: "We partner with workshops that share our commitment to fair wages, safe conditions and environmental care.",
  },
  {
    title: "Inclusive design",
    body: "Our pieces are cut for women of every shape and size — because elegance has no boundaries.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-wide pb-16 pt-14 md:pb-24 md:pt-24">
        <p className="eyebrow animate-fade-up">Our story</p>
        <h1 className="display-xl mt-6 max-w-5xl animate-fade-up delay-75">
          Modest fashion should never compromise on{" "}
          <em className="font-light">style, quality or grace.</em>
        </h1>
      </section>

      <section className="grid border-t lg:grid-cols-12">
        <div className="relative aspect-4/3 lg:col-span-7 lg:aspect-auto lg:min-h-[42rem]">
          <Image
            src="/workshop.jpg"
            alt="An artisan embroidering fabric in the Anāqa atelier"
            fill
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover"
          />
        </div>
        <GsapReveal className="flex flex-col justify-center px-5 py-16 sm:px-8 lg:col-span-5 lg:px-16">
          <p className="eyebrow">Our mission</p>
          <h2 className="display-md mt-5">Redefining modest fashion.</h2>
          <div className="mt-6 space-y-4 text-muted-foreground">
            <p>
              At Anāqa, we believe every woman deserves to feel confident and
              beautiful in what she wears. Our collections are designed for the
              woman who values both tradition and contemporary style.
            </p>
            <p>
              Each piece is thoughtfully designed in premium natural materials
              and made by skilled artisans who share our attention to detail.
            </p>
          </div>
          <Button asChild variant="outline" className="mt-10 self-start">
            <Link href="/collections">
              Explore collections
              <ArrowRight />
            </Link>
          </Button>
        </GsapReveal>
      </section>

      <section className="editorial-spacing border-t">
        <div className="container-wide">
          <p className="eyebrow">What guides us</p>
          <GsapReveal
            stagger={0.1}
            className="mt-10 grid gap-12 md:grid-cols-3 md:gap-0"
          >
            {values.map((value, i) => (
              <div
                key={value.title}
                className="md:border-l md:px-8 md:first:border-l-0 md:first:pl-0"
              >
                <p className="font-serif text-sm italic text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3 font-serif text-2xl">{value.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground">{value.body}</p>
              </div>
            ))}
          </GsapReveal>
        </div>
      </section>

      <section className="border-t bg-foreground text-background">
        <div className="container-wide flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-end md:py-24">
          <h2 className="display-lg max-w-xl text-background">
            Discover the collection.
          </h2>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" asChild className="bg-background text-foreground hover:bg-background/90">
              <Link href="/shop">Shop now</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="border-background/30 text-background hover:border-background hover:bg-background hover:text-foreground"
            >
              <Link href="/contact">Get in touch</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

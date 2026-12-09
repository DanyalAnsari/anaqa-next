import { ContactForm } from "./_components/contact-form";
import { Mail, MapPin, Phone } from "lucide-react";
import Waves from "@/components/ui/waves";
import ShinyText from "@/components/ui/shiny-text";
import SpotlightCard from "@/components/ui/spotlight-card";
import { GsapReveal } from "@/components/ui/gsap-reveal";

export default function ContactPage() {
  return (
    <div className="animate-in fade-in duration-500">
      {/* Hero with interactive Waves backdrop */}
      <section className="relative py-16 md:py-24 bg-background overflow-hidden border-b border-border/40">
        <div className="absolute inset-0 pointer-events-none opacity-30 dark:opacity-20">
          <Waves
            lineColor="rgba(212, 175, 55, 0.2)"
            accentColor="rgba(212, 175, 55, 0.4)"
            backgroundColor="transparent"
            speed={0.6}
            amplitude={20}
            mouseInteraction={true}
          />
        </div>
        <div className="container-wide relative z-10">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-medium mb-4 font-serif">
              <ShinyText
                text="Contact Us"
                className="font-serif font-medium"
                shineColor="rgba(212, 175, 55, 0.95)"
                speed={3}
              />
            </h1>
            <p className="text-lg text-muted-foreground">
              Have a question or need assistance? We&apos;re here to help.
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="editorial-spacing">
        <div className="container-wide">
          <GsapReveal
            direction="up"
            duration={0.8}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16"
          >
            {/* Contact Info */}
            <div>
              <h2 className="text-2xl font-medium mb-6">Get in Touch</h2>
              <p className="text-muted-foreground mb-8">
                Whether you have a question about an order, need styling advice,
                or just want to say hello, we&apos;d love to hear from you.
              </p>

              <div className="space-y-4">
                <SpotlightCard
                  className="flex items-start gap-4 rounded-2xl border border-border/60 bg-card p-5 transition-colors hover:border-brand/30 shadow-xs"
                  spotlightColor="rgba(212, 175, 55, 0.2)"
                >
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-0.5">Email</h3>
                    <p className="text-muted-foreground text-sm">hello@anaqa.com</p>
                    <p className="text-xs text-muted-foreground/80 mt-0.5">
                      We respond within 24 hours
                    </p>
                  </div>
                </SpotlightCard>

                <SpotlightCard
                  className="flex items-start gap-4 rounded-2xl border border-border/60 bg-card p-5 transition-colors hover:border-brand/30 shadow-xs"
                  spotlightColor="rgba(212, 175, 55, 0.2)"
                >
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-0.5">Phone</h3>
                    <p className="text-muted-foreground text-sm">+966 50 123 4567</p>
                    <p className="text-xs text-muted-foreground/80 mt-0.5">
                      Sun–Thu, 9am–5pm AST
                    </p>
                  </div>
                </SpotlightCard>

                <SpotlightCard
                  className="flex items-start gap-4 rounded-2xl border border-border/60 bg-card p-5 transition-colors hover:border-brand/30 shadow-xs"
                  spotlightColor="rgba(212, 175, 55, 0.2)"
                >
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-0.5">Location</h3>
                    <p className="text-muted-foreground text-sm">King Fahd Road</p>
                    <p className="text-xs text-muted-foreground/80 mt-0.5">
                      Riyadh, Saudi Arabia
                    </p>
                  </div>
                </SpotlightCard>
              </div>

              <div className="mt-8 pt-8 border-t border-border">
                <h3 className="font-medium mb-4">Follow Us</h3>
                <div className="flex gap-4">
                  {["Instagram", "Twitter", "Pinterest"].map((social) => (
                    <a
                      key={social}
                      href="#"
                      className="text-muted-foreground hover:text-foreground transition-colors text-sm"
                    >
                      {social}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Form */}
            <ContactForm />
          </GsapReveal>
        </div>
      </section>
    </div>
  );
}

import { ContactForm } from "./_components/contact-form";

const channels = [
  { label: "Email", value: "hello@anaqa.com", href: "mailto:hello@anaqa.com", note: "Replies within 24 hours" },
  { label: "Phone", value: "+966 50 123 4567", href: "tel:+966501234567", note: "Sun–Thu, 9am–5pm AST" },
  { label: "Atelier", value: "King Fahd Road", note: "Riyadh, Saudi Arabia" },
];

export default function ContactPage() {
  return (
    <div className="container-wide pb-20 pt-14 md:pb-28 md:pt-24">
      <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-5">
          <p className="eyebrow animate-fade-up">Contact</p>
          <h1 className="display-lg mt-6 animate-fade-up delay-75">
            We&apos;d love to hear from you.
          </h1>
          <p className="mt-6 max-w-md text-muted-foreground animate-fade-up delay-150">
            A question about an order, styling advice or a fitting — write to
            us and a member of the atelier will reply personally.
          </p>

          <dl className="mt-12 divide-y border-y">
            {channels.map((c) => (
              <div key={c.label} className="grid grid-cols-3 gap-4 py-5">
                <dt className="eyebrow pt-0.5">{c.label}</dt>
                <dd className="col-span-2">
                  {c.href ? (
                    <a href={c.href} className="link-underline">
                      {c.value}
                    </a>
                  ) : (
                    c.value
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">{c.note}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}

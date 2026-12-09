import Link from "next/link";
import Image from "next/image";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { BRAND } from "@/constants";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh">
      <div className="relative hidden w-1/2 lg:block">
        <Image
          src="/auth-bg.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-black/30" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
          <Link href="/" className="font-serif text-3xl">
            {BRAND}
          </Link>
          <figure className="max-w-md">
            <blockquote className="font-serif text-3xl font-light leading-tight">
              “Elegance is not about being noticed, it&apos;s about being
              remembered.”
            </blockquote>
            <figcaption className="mt-5 text-[11px] font-medium uppercase tracking-[0.18em] text-white/70">
              Giorgio Armani
            </figcaption>
          </figure>
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between p-5 lg:p-8">
          <Link href="/" className="font-serif text-2xl lg:invisible">
            {BRAND}
          </Link>
          <ThemeToggle />
        </div>

        <main className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8">
          <div className="w-full max-w-sm">{children}</div>
        </main>

        <p className="p-5 text-center text-xs text-muted-foreground lg:p-8">
          © {new Date().getFullYear()} {BRAND}
        </p>
      </div>
    </div>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { topics } from "@/data/topics";

export default function Navbar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-background/80 backdrop-blur">
      <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-5 px-4 py-3">
        <Link href="/" className="gradient-text text-lg font-bold">
          Interview Ladder
        </Link>
        {topics.map((t) => {
          const active = pathname.split("/")[2] === t.slug;
          return (
            <Link
              key={t.slug}
              href={`/theory/${t.slug}`}
              className={`relative text-sm after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:origin-left after:bg-accent after:transition-transform ${
                active
                  ? "font-semibold after:scale-x-100"
                  : "text-muted after:scale-x-0 hover:text-foreground hover:after:scale-x-100"
              }`}
            >
              {t.name}
            </Link>
          );
        })}
        <Link
          href="/design"
          className={`relative text-sm after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:origin-left after:bg-accent after:transition-transform ${
            pathname.startsWith("/design")
              ? "font-semibold after:scale-x-100"
              : "text-muted after:scale-x-0 hover:text-foreground hover:after:scale-x-100"
          }`}
        >
          System design
        </Link>
      </nav>
    </header>
  );
}

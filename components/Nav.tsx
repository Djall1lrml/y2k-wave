"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import CartCount from "./CartCount";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop all" },
  { href: "/shop?category=watches", label: "Watches" },
  { href: "/shop?category=accessories", label: "Accessories" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export default function Nav() {
  const pathname = usePathname();
  const category = useSearchParams().get("category");

  // Active by path AND category, so only one link is highlighted.
  function isActive(href: string) {
    const [path, query] = href.split("?");
    if (path.startsWith("/#")) return false;
    if (!query) return pathname === path && !category;
    return pathname === path && category === new URLSearchParams(query).get("category");
  }
  if (pathname.startsWith("/admin")) return null;
  return (
    <header className="nav">
      <div className="wrap nav-row">
        <Link href="/" className="brand" aria-label="Y2K Wave home">
           <img src="/logo.jpg" alt="" className="logo-img" />
            <span className="brand-text">Y2K WAVE</span>
        </Link>
        <nav className="nav-links" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <form action="/shop" className="search" role="search">
          <input name="q" placeholder="Search" aria-label="Search products" />
        </form>
        <CartCount />
        <details className="menu">
          <summary>Menu</summary>
          <div className="menu-panel">
            {links.map((l) => (
              <Link key={l.href} href={l.href}>{l.label}</Link>
            ))}
          </div>
        </details>
      </div>
    </header>
  );
}

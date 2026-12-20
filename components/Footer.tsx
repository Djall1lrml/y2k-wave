"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="site-footer" id="contact">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <img src="/logo.jpg" alt="" className="footer-logo" />
          <p>Accessories from another era. Y2K watches and metallic pieces, in small runs.</p>
        </div>

        <div>
          <h3>Contact</h3>
          <ul>
            <li><a href="mailto:hello@example.com">hello@example.com</a></li>
            <li><a href="tel:+213000000000">+213 000 000 000</a></li>
            <li><a href="https://wa.me/213000000000" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
            <li>Algeria</li>
          </ul>
        </div>

        <div>
          <h3>Follow us</h3>
          <ul>
            <li><a href="https://www.instagram.com/y2kwave.dz/" target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><Link href="/shop">Shop</Link></li>
          </ul>
        </div>
      </div>

      <div className="wrap footer-base">
        <span>© 2026 Y2K Wave. All rights reserved.</span>
        <span>
          Coded by{" "}
          <a href="https://www.instagram.com/wavecode.dz/" target="_blank" rel="noopener noreferrer">
            <strong>WaveCode</strong>
          </a>
        </span>
      </div>
    </footer>
  );
}
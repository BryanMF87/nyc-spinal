import { useState } from "react";
import { StoryblokComponent, storyblokEditable } from "@storyblok/react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import HeaderItemMobile from "./HeaderItemMobile";
import { sbImage } from "@/lib/sb-image";

const Header = ({ blok }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav {...storyblokEditable(blok)} className="relative bg-white shadow-md z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" onClick={() => setMobileOpen(false)}>
          <img
            {...sbImage(blok.logo.filename, { sizes: "180px", widths: [180, 360] })}
            alt={blok.logo.alt || "Logo"}
            width={180}
            height={50}
            className="transition-transform duration-300 hover:scale-105"
          />
        </Link>

        {/* Desktop navigation */}
        <div className="hidden md:flex space-x-8 items-center">
          {blok.navigation.map((nestedBlok) => (
            <StoryblokComponent
              blok={nestedBlok}
              key={nestedBlok._uid}
            />
          ))}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile navigation */}
      {mobileOpen && (
        <div id="mobile-navigation" className="md:hidden border-t border-gray-200 px-4 py-4">
          {blok.navigation.map((nestedBlok) =>
            // Menu items get the mobile layout; anything else in the list
            // (e.g. the "Contact Us" button blok) renders as itself.
            nestedBlok.component === "header_item" ? (
              <HeaderItemMobile key={nestedBlok._uid} blok={nestedBlok} />
            ) : (
              <div key={nestedBlok._uid} className="pt-2">
                <StoryblokComponent blok={nestedBlok} />
              </div>
            )
          )}
        </div>
      )}
    </nav>
  );
};

export default Header;

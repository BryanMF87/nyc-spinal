import { storyblokEditable } from "@storyblok/react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { storyHref } from "@/lib/links";

const FooterLink = ({ blok }) => {
  const link = blok?.link;
  if (!link) return null;


  const label = blok.label || link?.story?.name || "Link";

  const baseClasses =
    "group flex items-center text-gray-300 hover:text-accent transition-colors";

  const content = (
    <>
      <span>{label}</span>
      <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
    </>
  );

  if (link.linktype === "story") {
    const href = storyHref(link.cached_url);

    return (
      <Link {...storyblokEditable(blok)} href={href} className={baseClasses}>
        {content}
      </Link>
    );
  }

  if (link.linktype === "asset" || link.linktype ==="url") {
    const href = link.url;
    if (!href) return null;

    return (
      <a
        {...storyblokEditable(blok)}
        href={href}
        target={link.target || "_blank"}
        rel="noopener noreferrer"
        className={baseClasses}
      >
        {content}
      </a>
    );
  };
};

export default FooterLink;
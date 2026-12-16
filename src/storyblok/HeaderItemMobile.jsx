import { useId, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { storyHref } from "@/lib/links";

const HeaderItemMobile = ({ blok }) => {
  const [open, setOpen] = useState(false);
  const submenuId = useId();
  const hasChildren = blok.submenu?.length > 0;

  return (
    <div className="border-b border-gray-100 pb-2 mb-2">
      <div className="flex justify-between items-center">
        <Link
          href={storyHref(blok.link?.cached_url)}
          className="py-2 text-gray-700"
        >
          {blok.title}
        </Link>

        {hasChildren && (
          <button
            onClick={() => setOpen(!open)}
            aria-label={`${blok.title} submenu`}
            aria-expanded={open}
            aria-controls={submenuId}
          >
            <ChevronDown
              aria-hidden="true"
              size={16}
              className={`transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>

      {hasChildren && open && (
        <div id={submenuId} className="pl-4 mt-2 space-y-1">
          {blok.submenu.map((subItem) => (
            <HeaderItemMobile
              key={subItem._uid}
              blok={subItem}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default HeaderItemMobile;

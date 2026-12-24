import { storyblokEditable } from "@storyblok/react";
import Link from "next/link";
import { storyHref } from "@/lib/links";


const SubMenuItem = ({blok}) => {
    
    return (
        <Link
            {...storyblokEditable(blok)}
            href={storyHref(blok.link?.cached_url)}
            onClick={(e) => {
                e.currentTarget.blur(); // removes mouse hover focus context
            }}
            className="flex items-center justify-between px-4 py-2 text-sm text-default hover:bg-blue-50 hover:text-default transition-colors duration-300"
        >
            {blok.title}
        </Link>
    )
}

export default SubMenuItem;
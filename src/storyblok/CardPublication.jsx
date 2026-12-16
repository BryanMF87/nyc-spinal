
import { render } from "storyblok-rich-text-react-renderer";
import { useHeadingTag } from "@/lib/heading-level";

export default function CardPresentation ({blok}) {
  const H = useHeadingTag("item"); // level follows the page structure
    return (
        <div key={blok._uid} className="bg-white rounded-xl shadow-lg p-6 text-left theme-light">
            <H className="text-xl font-bold text-[#003666] mb-2">
                {blok.title}
            </H>
            <div className="text-gray-600">
                {render(blok.text)}
            </div>
        </div>
    )
}
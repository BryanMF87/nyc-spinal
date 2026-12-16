import Link from "next/link";
import { PHONE_DISPLAY, PHONE_HREF } from "@/lib/site";

const button =
  "inline-flex items-center justify-center px-6 py-3 rounded-md font-semibold text-sm md:text-base transition duration-300 ease-in-out";

// Home, Contact and the office phone: shown on the 404 and error screens.
export default function HelpOptions({ children }) {
  return (
    <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
      {children}
      <Link href="/" className={`${button} bg-secondary text-white hover:bg-primary`}>
        Go to the home page
      </Link>
      <Link href="/contact/" className={`${button} border border-secondary text-secondary hover:bg-secondary/10`}>
        Contact us
      </Link>
      <a href={PHONE_HREF} className={`${button} border border-secondary text-secondary hover:bg-secondary/10`}>
        Call {PHONE_DISPLAY}
      </a>
    </div>
  );
}

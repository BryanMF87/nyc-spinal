"use client";
import { useEffect } from "react";
import HelpOptions from "@/components/HelpOptions";

// Shown if a page fails to render (e.g. Storyblok unreachable in server mode).
export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="px-6 py-24 md:py-32 text-center">
      <h1 className="text-3xl md:text-5xl font-semibold text-primary">We couldn’t load this page</h1>
      <p className="mt-6 max-w-xl mx-auto text-base md:text-lg text-gray-600">
        Something went wrong on our side. Please try again, or reach our office directly.
      </p>
      <div className="mt-10">
        <HelpOptions>
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center px-6 py-3 rounded-md font-semibold text-sm md:text-base bg-accent text-white hover:bg-secondary transition duration-300 ease-in-out"
          >
            Try again
          </button>
        </HelpOptions>
      </div>
    </section>
  );
}

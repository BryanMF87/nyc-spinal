import HelpOptions from "./HelpOptions";

export default function NotFound() {
  return (
    <section className="px-6 py-24 md:py-32 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-secondary">404</p>
      <h1 className="mt-3 text-3xl md:text-5xl font-semibold text-primary">Page not found</h1>
      <p className="mt-6 max-w-xl mx-auto text-base md:text-lg text-gray-600">
        The page you’re looking for may have moved or no longer exists. Our team is happy to
        help you find what you need.
      </p>
      <div className="mt-10">
        <HelpOptions />
      </div>
    </section>
  );
}

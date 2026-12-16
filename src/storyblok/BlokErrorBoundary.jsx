"use client";
import { Component, Suspense, createContext, useContext } from "react";
import { storyblokEditable } from "@storyblok/react";

// True only for a Visual Editor request whose signature the server verified
// (provided by SiteShell). Same value on server and browser: no hydration mismatch.
export const EditorContext = createContext(false);
const useIsEditor = () => useContext(EditorContext);

function EditorNotice({ blok, children }) {
  const isEditor = useIsEditor();
  if (!isEditor) return null; // visitors never see a broken or unknown blok
  return (
    <div
      {...storyblokEditable(blok)}
      className="my-4 rounded-lg border-2 border-dashed border-red-400 bg-red-50 p-4 text-sm text-red-800"
    >
      {children}
    </div>
  );
}

/**
 * Catches a crash in one blok so the rest of the page still renders.
 *
 * In the Visual Editor each blok is also wrapped in <Suspense>: if it throws while
 * the page is rendered on the server, React retries it in the browser, where this
 * boundary catches it and shows the notice.
 * For visitors and the static export there is deliberately NO Suspense: React may
 * move large Suspense sections to the end of the HTML, which would scramble the
 * content order crawlers see. A blok that crashes there fails the build instead,
 * so a broken page is never deployed.
 */
class BlokErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error(`[blok:${this.props.name}] failed to render`, error);
  }

  componentDidUpdate(prevProps) {
    // Editing the blok in the Visual Editor gives it a new object: try again.
    if (this.state.error && prevProps.blok !== this.props.blok) this.setState({ error: null });
  }

  render() {
    if (this.state.error) {
      return (
        <EditorNotice blok={this.props.blok}>
          <strong>The “{this.props.name}” blok couldn’t render:</strong>{" "}
          {String(this.state.error?.message || this.state.error)}. Check its fields. Visitors
          won’t see this blok until it’s fixed.
        </EditorNotice>
      );
    }
    return this.props.defer ? (
      <Suspense fallback={null}>{this.props.children}</Suspense>
    ) : (
      this.props.children
    );
  }
}

/** Wraps a blok component so each instance gets its own error boundary. */
export function withBlokBoundary(BlokComponent, name) {
  function Wrapped(props) {
    const isEditor = useIsEditor();
    return (
      <BlokErrorBoundary name={name} blok={props.blok} defer={isEditor}>
        <BlokComponent {...props} />
      </BlokErrorBoundary>
    );
  }
  Wrapped.displayName = `WithBoundary(${name})`;
  return Wrapped;
}

/** Shown (in the editor only) when a blok has no React component registered yet. */
export function MissingBlok({ blok }) {
  return (
    <EditorNotice blok={blok}>
      <strong>No React component for the “{blok?.component}” blok yet.</strong> It won’t appear
      on the site until a developer adds it to src/lib/storyblok-components.js.
    </EditorNotice>
  );
}

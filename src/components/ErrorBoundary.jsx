import { Component } from "react";
import { reloadOnce } from "../lib/reloadOnce.js";

// Catches render errors so a crash shows a way back instead of a blank page.
// A stale tab after a deploy (old JS chunk gone) reloads itself once.
class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    const msg = String(error?.message || error);
    if (/dynamically imported module|Importing a module script failed|Failed to fetch|ChunkLoadError/i.test(msg)) {
      reloadOnce();
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="max-w-[680px] mx-auto px-4 py-24 flex flex-col items-center text-center">
        <h1 className="text-3xl opacity-60">Something broke</h1>
        <p className="text-lg opacity-60 mt-4 mb-8">The site was probably updated while this tab was open.</p>
        <button
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 rounded-lg bg-accent-green/10 border border-accent-green/30 text-accent-green font-medium hover:bg-accent-green/18 transition-colors duration-150 cursor-pointer"
        >
          Reload
        </button>
      </main>
    );
  }
}

export default ErrorBoundary;

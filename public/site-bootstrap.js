(() => {
  // The Vercel Astro components read their browser-side hooks from window.
  const stripUrlDetails = (event) => typeof event.url === "string"
    ? { ...event, url: event.url.split(/[?#]/, 1)[0] }
    : null;
  window.webAnalyticsBeforeSend = stripUrlDetails;
  window.speedInsightsBeforeSend = stripUrlDetails;

  // Client-side navigation keeps the identity in place. Play only once.
  const entrance = Symbol.for("matthieubabe:entrance");
  if (Reflect.get(window, entrance)) return;
  Reflect.set(window, entrance, true);
  if (document.documentElement.hasAttribute("data-home") && !location.hash && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.dataset.entrance = "pending";
    const skipOnTab = event => {
      if (event.key !== "Tab") return;
      document.removeEventListener("keydown", skipOnTab);
      const root = document.documentElement;
      if (root.dataset.entrance === "pending" || root.dataset.entrance === "ready") {
        root.dataset.entrance = "skipped";
      }
    };
    document.addEventListener("keydown", skipOnTab);
    // Reveal even if the module or font fails to load.
    setTimeout(() => {
      if (document.documentElement.dataset.entrance === "pending") document.documentElement.dataset.entrance = "complete";
    }, 1600);
  }
})();

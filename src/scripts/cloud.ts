function initCloud() {
  const root = document.querySelector<HTMLElement>("#cloud");
  if (!root) return;
  const video = root.querySelector("video")!;
  const tools = root.querySelector<HTMLElement>(".experiment-tools")!;
  const button = tools.querySelector("button")!;
  const controller = new AbortController();
  const { signal } = controller;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let playing = !motion.matches;
  let visible = false;
  let drag: { id: number; x: number; start: number } | undefined;

  const sync = () => {
    if (playing && visible && !document.hidden && !drag) {
      void video.play().catch(() => {
        // Autoplay can be blocked even for muted video in Low Power Mode.
        if (video.paused) updateButton();
      });
    } else {
      video.pause();
    }
  };
  const updateButton = () => {
    button.toggleAttribute("data-playing", !video.paused);
    button.setAttribute("aria-label", video.paused ? "Play Cloud" : "Pause Cloud");
  };
  video.addEventListener("play", updateButton, { signal });
  video.addEventListener("pause", updateButton, { signal });
  button.addEventListener("click", () => {
    playing = video.paused;
    sync();
  }, { signal });

  // One card width is one full orbit. Wrap even when dragging past either edge.
  let pendingTurn = 0;
  const position = () => video.readyState ? video.currentTime / video.duration : pendingTurn;
  const seek = (turn: number) => {
    pendingTurn = turn - Math.floor(turn);
    if (video.readyState) video.currentTime = pendingTurn * video.duration;
    else video.preload = "auto";
  };
  // Keep the first gesture even if the reduced-motion poster hasn't loaded the film yet.
  video.addEventListener("loadedmetadata", () => {
    if (pendingTurn) seek(pendingTurn);
  }, { once: true, signal });
  video.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    video.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, start: position() };
    sync();
  }, { signal });
  video.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    seek(drag.start + (event.clientX - drag.x) / video.clientWidth);
  }, { signal });
  video.addEventListener("lostpointercapture", event => {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    sync();
  }, { signal });
  button.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    playing = false;
    sync();
    seek(position() + (event.key === "ArrowRight" ? .025 : -.025));
  }, { signal });

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(video);
  motion.addEventListener("change", () => {
    if (motion.matches) {
      playing = false;
      sync();
    }
  }, { signal });
  document.addEventListener("visibilitychange", sync, { signal });
  document.addEventListener("astro:before-swap", () => {
    observer.disconnect();
    controller.abort();
    video.pause();
  }, { once: true, signal });
  video.controls = false;
  tools.hidden = false;
}

document.addEventListener("astro:page-load", initCloud);

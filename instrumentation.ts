/** Runs once when the server starts (never during `next build`). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NODE_ENV !== "production" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { startKeepFresh } = await import("./lib/keep-fresh");
  startKeepFresh();
}

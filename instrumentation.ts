// Runs once when the server starts.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  // Keep idle connections to Supabase open for 4 minutes (Node's default is 4 seconds),
  // so the next click doesn't have to reconnect first.
  const { Agent, setGlobalDispatcher } = await import("undici");
  setGlobalDispatcher(new Agent({ keepAliveTimeout: 4 * 60_000 }));
}

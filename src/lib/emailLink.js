// Links in our auth emails (confirm sign-up, reset password, magic link,
// change email) point straight at our own site with ?token_hash=…&type=…
// instead of a supabase.co address. Swap that one-time code for a session
// before anything reads the session, then drop it from the address bar.
export async function redeemEmailLink(supabase) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type');
  if (!tokenHash || !type) return;
  url.searchParams.delete('token_hash');
  url.searchParams.delete('type');
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
  try {
    await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  } catch {
    // Used or expired link: the page then shows its own "link expired" state.
  }
}

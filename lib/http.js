export class PublicError extends Error {}
export function requirePaidAccess() {
  if (process.env.ALLOW_PAID_API !== 'true') throw new PublicError('API calls are disabled. Set ALLOW_PAID_API=true in .env after approving provider costs.');
}
// Do not expose provider response bodies, headers, or credentials in errors.
export async function fetchJson(url, options = {}, label = 'Provider', timeout = 20000) {
  try {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(timeout) });
    if (!response.ok) {
      const hint = [401, 403].includes(response.status) ? 'check credentials and account access' : response.status === 429 ? 'rate limit or credit limit reached' : 'try again later';
      throw new PublicError(`${label} returned HTTP ${response.status}: ${hint}.`);
    }
    return await response.json();
  } catch (error) {
    if (error instanceof PublicError) throw error;
    if (['TimeoutError', 'AbortError'].includes(error.name)) throw new PublicError(`${label} timed out.`);
    throw new PublicError(`${label} could not be reached or returned invalid data.`);
  }
}

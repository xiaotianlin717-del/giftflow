# GiftFlow Security Notes

## Current MVP safeguards

- Shared card payloads are stored in the URL fragment (`#data=`). Browsers do not send fragments in HTTP requests, reducing exposure in server access logs and referrer headers.
- Shared payloads are validated before rendering. Template IDs, background gradients, hex colors, text lengths, and image data URL formats are allow-listed or size-limited.
- Photo uploads accept JPEG, PNG, and WebP only, enforce a 5 MB source limit, and are resized/re-encoded in the browser before storage.
- AI and Supabase service-role credentials are read only by server-side routes. The browser receives generated image bytes and public share URLs, never service keys.
- Cloud shares use random UUIDs. A separate random owner token is returned once to the creator browser; only its SHA-256 hash is stored in the database and is required to revoke a cloud share. Images are uploaded to a dedicated public bucket only after client-side compression and server-side payload validation; the public bucket is intended for content the creator explicitly shares.
- The app exposes privacy and usage terms pages. Security response headers include frame denial, MIME sniffing protection, a restrictive referrer policy, and disabled unused device permissions.
- AI requests use bounded streaming body reads, a 4–400 character prompt limit, a 55-second provider timeout, structured errors, and per-source in-memory limits of 4 requests per 10 minutes and 12 per UTC day.
- The AI provider URL must use HTTPS and an exact hostname in `IMAGE_GENERATION_ALLOWED_HOSTS`; optional image URL responses require a separate exact hostname list and are fetched without redirects.
- Provider images are checked for allowed MIME, Base64 encoding, format signatures/file framing, and size before being returned. Logs include outcome codes and duration only, not prompts, image bytes, or credentials.
- Cloud image uploads validate decoded data URLs, preserve JPEG/PNG/WebP MIME and file extensions, use upsert for retry safety, and log failed object cleanup without credentials.

## Production hardening before public launch

- Connect Supabase and enable Row Level Security. Keep the service-role key server-only.
- Keep the `giftflow-cards` public bucket limited to explicitly shared images; use random object names and validate MIME type and file size on the server. Add lifecycle cleanup for orphaned objects and expired shares.
- Replace per-instance in-memory throttling with a shared implementation of the rate-limit store interface (for example, Upstash Redis) and add abuse monitoring. Current throttling is a best-effort guard for a small MVP, not a guarantee against distributed abuse; ensure proxy IP headers are trusted and normalized.
- Add authentication or signed ownership tokens for private drafts. Use unguessable share IDs for server-stored cards.
- Add automated dependency scanning, a carefully tested Content Security Policy (CSP), and end-to-end tests. Basic security response headers are already configured.
- Review generated content and provider moderation policies before enabling public AI generation.

## Share lifecycle

Cloud share records can be revoked using the owner token held in the creator browser. The database stores only the token hash. Clearing browser site data can remove the creator-side token. Self-contained fragment links contain their own payload and cannot be remotely revoked; the UI explains this before sharing.

## Product limitation

The current share link is self-contained. Anyone who has the full link can view its contents. Local drafts remain in the current browser. Cloud persistence and account-level access controls are part of the next deployment milestone.

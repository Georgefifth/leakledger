# Pre-mortem: 10 ways a judge could fail to get value

1. **Slow cold start**: Static Vite bundle on Vercel CDN; no serverless cold start. Tested via `probe.mjs` (`loadMs` < 2.5s).
2. **Service quota / API key exhaustion**: Zero external APIs or LLM calls; 100% deterministic client-side TypeScript.
3. **Missing env var**: Zero required `.env` variables; `fresh_clone_test.sh` verifies clean clone builds and runs with zero env setup.
4. **CORS failure**: No outbound API or fetch calls; all CSV parsing runs in browser memory.
5. **Browser difference**: Standard HTML5 File API, `Blob`, CSS Grid, and `Schibsted Grotesk`/`Geist Mono` with system fallbacks.
6. **No touch / narrow mobile support**: All interactive controls >=44px height; 390px layout verified with zero horizontal overflow.
7. **Expired deploy**: Deployed to persistent Vercel production alias `https://creators-ai-winter-challenge.vercel.app`.
8. **Missing example data**: One-click **Try Sample Statement** button on first screen loads 64 realistic transactions immediately.
9. **Login wall**: Zero authentication, zero sign-up, zero Plaid bank login required.
10. **Unclear first screen**: One-sentence pitch + privacy pledge + dominant `#00875A` CTA above the fold; passed independent stranger test in ~2s.

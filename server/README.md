# High score board

A Cloudflare Worker, `menai-bass-scores`. Without it the game works, and shows only the catches on your own phone.

1. In the Cloudflare dashboard: **Workers & Pages > Create > Import a repository**, and choose `Fishing`.
2. Name: `menai-bass-scores` (it has to be this). Production branch: `main`. Under the build settings, **Root directory**: `server`. No build command. Deploy command: `npx wrangler deploy`.
3. Deploy, then open `https://menai-bass-scores.benselby2a.workers.dev/`. It should say `"ok":true`.

It then deploys itself whenever `main` changes, as long as the Cloudflare app may see this repository (GitHub: Settings > Applications > Cloudflare Workers and Pages). To be able to take a name off the board, add a secret called `ADMIN` in the Worker's settings, then:
`curl -X DELETE "https://menai-bass-scores.benselby2a.workers.dev/scores?name=Someone" -H "Authorization: Bearer <the secret>"`

A determined cheat can still send a believable weight. Weights, names and dates that can't be right are refused.

For now anybody using the same name counts as the same player (`SHARED` in `worker.js`): a day keeps that name's latest swim, all time its biggest fish.

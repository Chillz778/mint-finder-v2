# Mint Finder

Mint Finder browses OpenSea featured, upcoming, and recently minted drop listings across Ethereum, Base, Robinhood Chain, and Solana. A pasted public address is used only to choose which network group to scan. The app does not connect to wallets, request signatures, or confirm wallet-specific whitelist eligibility.

## Results and limits

- Public stage listings are shown as OpenSea listings, not proof that a specific wallet is eligible.
- Gated OpenSea stages are shown separately and must be checked directly on OpenSea.
- A drop is omitted only when OpenSea reports a positive maximum supply and total supply at or above that maximum.
- Missing stage or supply data is labeled as unverified. Results can be incomplete or delayed because OpenSea listings are not a complete catalog.
- Recheck mint status and eligibility on the official project page before minting.

## Development

Requires Node.js and npm.

```sh
npm install
npm run dev
```

Set `OPENSEA_API_KEY` in `.env` for local development and in the hosting provider's server-side secret settings for production. The key must not use a `VITE_` prefix or be exposed to browser code. `.env.example` lists the required variable.

The app is configured for Cloudflare Workers.

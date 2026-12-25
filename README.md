# dTip: Cryptocurrency links in bio, with confidence.
dTip unifies your crypto links and wallet addresses on a single page, making it easier to receive crypto donations and tips securely and efficiently.

# Problem
Third-party bio link services seem convenient, but they control your data. You can’t verify their security, and your data might change without your knowledge.

# Solution
dTip ensures data integrity—your data remains under your control, tied to your wallet, and securely stored on Avalanche C-Chain mainnet, preventing tampering.

# Infrastructure
dTip uses Avalanche C-Chain mainnet (chain ID 43114) for profile registration. Network fees are paid in AVAX. Receiving addresses may use the explicitly supported EVM networks listed in the app.

# Local development

Use Node.js 24 and pnpm 12.30.1, pinned in `package.json`.

```sh
npm install --global pnpm@12.30.1
pnpm install --frozen-lockfile
pnpm dev
```

The development server runs at http://localhost:3009. Use `pnpm lint` to lint
and `pnpm build` to build the app. Commit dependency changes together with
`pnpm-lock.yaml`.

## Hosting

Deploy this app to Vercel or another host with a Next.js runtime. The
`/[username]` route supports profiles created after build time, so it cannot
be exported as a fixed set of static pages for GitHub Pages. Keep the default
Next.js output configuration; `pnpm build` creates the production build in
`.next`. The GitHub Actions workflow runs tests and builds on pushes to `main`;
deployment must be configured separately on the hosting provider.


## Profile contract configuration

The app uses the historical Avalanche C-Chain mainnet deployment at `0x8faC1b937a41cE91E51569451afBFbD5998c1CEC` (commit `7602e38`). `PROFILE_NETWORK` and `PROFILE_CONTRACT_ADDRESS` in `lib/onboarding.ts` are the source of truth. No contract-address environment variable is required. Wallet setup, reads, publishing, pending transaction recovery, and explorer links all use Avalanche C-Chain (43114); fees are in AVAX. BNB Smart Chain remains a receiving-network option only.

The app checks for contract bytecode before enabling contract calls. This check alone does not establish contract identity or ABI compatibility.

Drafting requires no wallet. Drafts are stored in this browser's local storage; submitted transaction references are stored in session storage for refresh recovery in the same tab. No private keys or recovery phrases are requested or stored. Browser storage failures are shown explicitly. A transaction is considered published only after a successful Avalanche receipt and a readable matching profile. Profile editing is not implemented.

## Verification

```sh
node --test tests/*.test.mjs
pnpm exec tsc --noEmit --incremental false
pnpm lint
pnpm build
```

Before enabling the deployment, test an existing owner, a new owner, wallet rejection, account and network switching, insufficient AVAX, a failed transaction, and refresh after submission with a disposable profile. A working Avalanche C-Chain RPC and an AVAX-funded wallet are required for these checks.

# dTip: Cryptocurrency links in bio, with confidence.
dTip unifies your crypto links and wallet addresses on a single page, making it easier to receive crypto donations and tips securely and efficiently.

# Problem
Third-party bio link services seem convenient, but they control your data. You can’t verify their security, and your data might change without your knowledge.

# Solution
dTip ensures data integrity—your data remains under your control, tied to your wallet, and securely stored on Ethereum Layer 2 Soneium, preventing tampering.

# Infrastructure
dTip operates on Soneium, reducing costs while retaining the robust security and decentralization benefits of the Ethereum network.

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


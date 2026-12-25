# dTip network invariants

- Profile registration and profile reads use Avalanche C-Chain mainnet (chain ID 43114, hex 0xa86a), with network fees in AVAX. Do not silently substitute another deployment network.
- Receiving networks are separate from the profile registration network. Offer only networks whose addresses can be validated and round-trip through profile storage.
- The Avalanche profile contract is `0x8faC1b937a41cE91E51569451afBFbD5998c1CEC`, recorded in commit `7602e38`. Never reuse a contract address from another chain.
- Keep publishing network, fee currency, public-data notice, and actionable errors visible. Secondary explanations may use accessible info disclosures that work with keyboard and touch.

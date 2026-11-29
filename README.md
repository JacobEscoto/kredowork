<div align="center">

<h1>KredoWork</h1>

<p>
  <strong>Trustless Micro-Bounty Settlement, Quorum Reviews &amp; Bonded 3-Arbiter Dispute Resolution on Solana</strong>
</p>

<p>
  <img src="https://img.shields.io/badge/Solana-Devnet_Live-171a15?style=for-the-badge&logo=solana&logoColor=a3e635" alt="Solana Devnet Live" />
  <img src="https://img.shields.io/badge/Anchor_Rust-70_LiteSVM_Tests_Passing-171a15?style=for-the-badge&logo=rust&logoColor=a3e635" alt="70 LiteSVM Tests Passing" />
  <img src="https://img.shields.io/badge/Indexer-Azure_Container_Apps-171a15?style=for-the-badge&logo=microsoftazure&logoColor=a3e635" alt="Azure Container Apps" />
  <img src="https://img.shields.io/badge/Client-%40solana%2Fkit-171a15?style=for-the-badge" alt="@solana/kit" />
  <img src="https://img.shields.io/badge/License-GPL--3.0-171a15?style=for-the-badge" alt="GPL-3.0 License" />
</p>

</div>

> **Network Notice:** KredoWork operates **exclusively on Solana Devnet** using test SOL with no real monetary value.

---

## 30-Second Judge Verification

| Artifact | Verification Link / Identifier |
| :--- | :--- |
| **Live Web App (Vercel)** | [`KredoWork`](https://kredowork.vercel.app/) |
| **Solana Devnet Program ID** | [`2xudVYfkKXUSF5vdbhgXpV3bG8m479iE2xG2EyLi8o3j`](https://explorer.solana.com/address/2xudVYfkKXUSF5vdbhgXpV3bG8m479iE2xG2EyLi8o3j?cluster=devnet) |
| **On-Chain Test Suite** | **`70 / 70` Rust LiteSVM integration tests passing** (`programs/kredowork/tests/`) |
| **Off-Chain Event Indexer** | Containerized TypeScript worker running on **Azure Container Apps** (`/health` active) |

---

## The Problem vs. KredoWork's Solution

Most Web3 bounty tools simply wrap a basic escrow around a **single centralized verifier keypair**, if the off-chain oracle goes offline or acts maliciously, contributors never get paid. Meanwhile, traditional platforms charge up to 20% fees and settle disputes behind closed doors.

**KredoWork removes single points of failure completely:**

1. **Zero Master-Key Architecture & Permissionless Payouts:** Task criteria are frozen upfront via SHA-256 hashing and SOL is locked in an isolated per-bounty PDA vault. Once approved by reviewer quorum and the optimistic challenge window elapses, **any wallet** can trigger `finalize_payout`. Neither sponsors nor platform admins can freeze or claw back approved funds.
2. **Quorum Reviews & Optimistic Challenge Windows:** Workspaces define independent authorized reviewers and approval thresholds (`M-of-N`). Reaching quorum opens a transparent on-chain challenge window before funds settle.
3. **Bonded 3-Arbiter Dispute Resolution:** Contested rejections or pre-approvals escalate via economic bonds (`DisputeAccount`) resolved by a 3-arbitrator panel (2-of-3 majority) with deterministic timeout defaults—eliminating unilateral rejection abuse.
4. **Symmetric Two-Sided Reputation (`ReputationProfile`):** Tracks verifiable on-chain reliability for both contributors (completions, disputes won) and reviewers (overturn rate, SLA compliance).
5. **Deterministic Timeout Escape Hatches:** Every non-terminal state in the 9-state bounty machine enforces strict deadlines so funds can never be permanently stranded.

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client["Next.js Web App (Vercel)"]
        UI["Workspace, Bounty & Arbitration UI<br/>@solana/kit + SHA-256 Hashing"]
    end

    subgraph Chain["Solana Devnet (Anchor Program)"]
        WS["Workspace PDA<br/>Reviewers & Quorum Rules"]
        BN["Bounty & Escrow Vault PDAs<br/>9-State Machine + Timeouts"]
        DP["Dispute PDA<br/>Economic Bonds + 2-of-3 Arbiters"]
        RP["ReputationProfile PDA<br/>Symmetric On-Chain History"]
    end

    subgraph Infra["Cloud Indexing & Storage"]
        AZ["Azure Container Apps<br/>TypeScript Event Indexer (@solana/kit)"]
        SB["Supabase PostgreSQL<br/>RLS + Off-Chain Payloads & Auth"]
    end

    UI -->|"Signed Devnet Tx"| WS & BN & DP & RP
    UI -->|"Off-chain Spec / Evidence"| SB
    Chain -->|"Confirmed Tx Stream"| AZ
    AZ -->|"Sync Canonical State"| SB
    SB -->|"Fast Queries & Profiles"| UI
```

## Tech stack
- **On-chain program:** Rust + Anchor, 15 instructions, 9-state deterministic machine, verified with **70 LiteSVM integration tests.**
- **Off-chain event indexer:** Node.js / TypeScript worker built with `@solana/kit`, containerized via Docker and deployed continously to **Azure Container Apps** via GitHub Actions.
- **Database & Auth:** PostgreSQL with Row Level Security (RLS), GitHub OAuth + Solana wallet signature linking, storing rich off-chain task specs, delivery links, and dispute evidence payloads.
- **Frontend:** Next.js (App Router), React, and Tailwind CSS powered directly by `@solana/kit` for Solana Devnet transactions and PDA reads, with multi-language UI (`EN`, `ES`, `FR`) and Supabase-backed profile & bounty views.

## Repository Structure
```text
kredowork/
├── programs/
│   └── kredowork/              # Anchor Rust program (15 instructions, 70 LiteSVM tests)
├── apps/
│   ├── indexer/                # TypeScript Devnet indexer deployed on Azure Container Apps
│   │   ├── src/                # Account/event decoder, Supabase sync & /health endpoint
│   │   └── Dockerfile
│   └── web/                    # Next.js + Tailwind CSS frontend (Vercel)
│       ├── app/                # App Router pages & REST API routes
│       ├── components/         # BountyDetail (escrow, quorum, 3-arbiter UI), forms & profiles
│       ├── lib/
│       │   ├── anchor/         # Generated IDL, PDA derivations & typed @solana/kit client
│       │   ├── solana/         # Browser wallet transaction signer & Devnet RPC helpers
│       │   └── supabase/       # Browser & service-role Supabase clients
│       └── public/
├── .github/workflows/          # CI/CD pipeline for Azure Container Apps indexer
├── security.json               # Solana on-chain security.txt metadata
├── Anchor.toml
└── Cargo.toml
```

## Quickstart & Local Development

### Prerequisites
- Rust & Cargo (pinned to 1.89.0 via `rust-toolchain.toml`)
- Solana CLI 4.1.2 (configured for Devnet)
- Anchor CLI 1.2.2
- Node.js v24 and pnpm 12

### 1. Clone the Repository
```bash
git clone https://github.com/JacobEscoto/kredowork.git
cd kredowork
```

### 2. Build & Run the 70 LiteSVM Integration Tests
```bash
cd programs/kredowork
cargo test
```

### 3. Configure & Run the Frontend (`apps/web`)

Create `apps/web/.env.local`:

```
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_PROGRAM_ID=2xudVYfkKXUSF5vdbhgXpV3bG8m479iE2xG2EyLi8o3j
NEXT_PUBLIC_SUPABASE_URL=<supabase-project-url>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<supabase-publishable-key>
SUPABASE_SERVICE_ROLE_KEY=<supabase-service-role-key>
```

```bash
cd apps/web
pnpm install
pnpm dev
```

### 4. Run the Event Indexer Locally (`apps/indexer`)
```bash
cd apps/indexer
pnpm install
pnpm dev
```

## Roadmap to Mainnet (v2)
- **SPL Token & USDC Escrows:** Allow sponsors to fund tasks in USDC alongside native SOL.
- **VRF-Based Arbiter Selection:** Replace manual arbiter nomination with verifiable randomness (Switchboard / Orao VRF) weighted by on-chain reputation.
- **Automated GitHub Action Verification:** Cryptographically attest merged PRs and CI test results before opening the quorum window.
- **Milestone Based & Multi-Contributor Bounties:** Split large escrows across phased deliverables or multiple collaborators.
- **Gasless Contributor Submissions:** Integrate session keys / fee relayers so newcomers can submit work without holding SOL upfront.

## License
Released under the [GNU General Public License v3.0 LICENSE](LICENSE)

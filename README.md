# ArchitectAI — Engineering Intelligence Platform

ArchitectAI is an engineering-intelligence platform for builders who can describe what they want but may not know the software-engineering, systems, operating-system, database, networking, security, reliability, or distributed-systems concerns they should have asked about.

---

## Quickstart & Local Development

### Prerequisites

- Node.js 22, pnpm 12.8.1 (the version pinned in `package.json`), and Git.
- Use the workspace lockfile; install a compatible pnpm version if `pnpm --version` differs.

```bash
git clone https://github.com/syedsofiyan2004/ArchitectAI.git
cd ArchitectAI
pnpm install --frozen-lockfile
```

### Try the deterministic CLI first

```bash
pnpm run cli:skeleton
```

This exercises the contract and knowledge kernel using local fixtures. It prints the resulting engineering contract and requires no paid model endpoint or API key.

Walk through the output with the [deterministic architecture-analysis example](docs/DETERMINISTIC_EXAMPLE.md).

### Run the web cockpit

```bash
pnpm run dev
```

Visit `http://127.0.0.1:3001`. Keep the development server bound to loopback. ArchitectAI can run local processes and inspect selected Git workspaces; use a disposable trusted repository for experiments, never production credentials or untrusted repositories. See [Security](SECURITY.md).

The web server supports optional model configuration via environment variables. Do not commit secrets; use the deterministic provider when testing locally.

---

## Core Capabilities (Milestones 1 – 2.5)

### 1. Natural-Language Unknown-Unknown Discovery
- Ask **"What are you building or changing?"** in plain product language (e.g. *"Limit each authenticated user to 100 API requests per minute"*, *"When my access token expires automatically refresh it and retry"*).
- Discovers hidden concurrency races, memory saturation, cascading retry storms, cache stampedes, and trust boundary hazards.
- Keyboard shortcut: **`Ctrl + Enter`** (or `Cmd + Enter`) triggers instant analysis.

### 2. Three-Level Knowledge Causal Reasoning Trail
- Connects **L1 Fundamentals** (physical invariants: capacity, concurrency, time, trust boundaries) &rarr; **L2 Failure Patterns** (reusable anti-patterns) &rarr; **L3 Technology-Specific Mechanisms** (Redis Lua scripts, OAuth RFC 6749 single-flight replay, Libvips stream pipelines) with authoritative provenance citations.

### 3. Architecture Decision Records (ADRs) & Invariants
- Synthesizes explicit, enforceable architectural choices with evaluated trade-offs, selected options, rationale, and reconsideration triggers.
- Formulates non-negotiable invariants and 3-step executable test specifications (Setup, Stimulus, Expected Invariant).

### 4. Milestone 2 Engineering Execution Gate
- Inspects target Git repositories and workspace signals.
- Compiles contracts into bounded, traceable implementation tasks with strict file boundaries.
- Protected by a **User Approval Gate** before executing coding agents in an isolated Git worktree branch (`architectai/run-xxx`). Active working branches remain untouched.

### 5. Premium, Responsive Developer Cockpit (Milestone 2.5)
- Obsidian/graphite dark design system with disciplined typography and semantic severity badges (Critical, High, Medium, Low).
- Left workflow navigation rail on desktop, smooth segmented scroll on mobile.
- Responsive layouts with automated checks for selected desktop and mobile viewport sizes.

---

## Verification & Quality Commands

```bash
# Install the browser for UI tests (Linux CI also installs OS dependencies)
pnpm exec playwright install chromium

# Typecheck all packages
pnpm run typecheck

# Run full Vitest suite (unit, integration, and browser UX tests)
pnpm run test

# Run architecture boundary isolation tests
pnpm run test:arch

# Execute walking skeleton CLI
pnpm run cli:skeleton

# Build production web client bundle
pnpm run web:build
```

---

## Repository Structure

```
├── packages/
│   ├── domain/         # Core schemas, Zod validation, universal dimensions
│   ├── knowledge/      # 3-level knowledge repository and authoritative fixtures
│   ├── providers/      # Provider-neutral model adapters and coding agent gateways
│   ├── application/    # Analysis use cases, git workspace, task compiler, plan executor
│   ├── evals/          # Deterministic evaluation runner
│   └── verification/   # Verification engines, executors and sandbox abstractions
├── apps/
│   ├── web/            # Premium React 18 cockpit and Express backend
│   └── cli/            # Deterministic walking skeleton
├── tests/
│   ├── architecture/   # Boundary and schema isolation tests
│   └── ux/             # Automated Playwright browser UX tests
└── artifacts/
    └── ui-review/      # Baseline (before) and post-redesign (after) visual QA screenshots
```

## Project status and contributing

ArchitectAI is under active development. Start with the [product north star](docs/PRODUCT_NORTH_STAR.md), [architecture ADRs](docs/adr), and [product backlog](docs/BACKLOG.md). See [Contributing](CONTRIBUTING.md) for development checks and issue guidance, and the [Code of Conduct](CODE_OF_CONDUCT.md) for participation expectations.

## License

ArchitectAI's project code is available under the [MIT License](LICENSE). Third-party dependencies and separately attributed materials retain their respective licenses.

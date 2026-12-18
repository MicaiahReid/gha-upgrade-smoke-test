# gha-upgrade-smoke-test

A minimal Anchor program whose CI calls the Solana Foundation GitHub Actions and reusable workflows, all from the merged [`solana-foundation/github-actions`](https://github.com/solana-foundation/github-actions) repository. Use it to smoke test releases of that repository.

## Current pin

Every workflow references `solana-foundation/github-actions` at commit `e46f80c5372c77684231738ebef84739077d99bc`.

For reference, the pre-merge releases this repository started from:

| Source | Release | Commit |
| --- | --- | --- |
| `solana-foundation/github-actions` | v0.2.18 | `8d8f1324ee835d4188cf8642415b7015e60b3fc8` |
| `solana-foundation/github-workflows` | v0.7.1 | `39d54c4c89e22652c8730366f28a6e7c63bf7d44` |
| `solana-foundation/squads-program-action` | v0.5.2 | `27ec48344d09096db3178318ea723d650fe51460` |

## Programs

Each deployment path gets its own program, because a program's upgrade authority decides which path can upgrade it, and separate programs keep each path's on-chain state (IDL, verify PDA, size) independent.

| Program | ID | Upgrade authority | Deployed by |
| --- | --- | --- | --- |
| `smoke_workflow` | `FZ1APZyE7qBthLMyBnrm5Ees8YU5Gf8x9EQ1QuiyzsEp` | deployer key | `build.yml` |
| `smoke_actions` | `AE7K2AkAiedGxAnAmMDf6cj3Tp3m3GbjJnHToC8CyJFD` | deployer key | `actions.yml` |
| `smoke_squads` | `HUAHvQtT8H5sMUADCPywWMbYm1aERfQ2LJSrF6mdq1wD` | Squads vault | `squads-release.yml`, `build.yml` with `use-squads` |

## Workflows

| Workflow | Calls | Trigger |
| --- | --- | --- |
| `test.yml` | github-workflows `test.yaml` (`anchor test` runs all three programs) | push to main, pull request, manual |
| `build.yml` | github-workflows `reusable-build.yaml` | push and pull request build `smoke_workflow` only; a manual run can deploy, upload the IDL and verify, and with `use-squads` targets `smoke_squads` instead |
| `actions.yml` | github-actions `extract-versions`, `setup-all`, `build-anchor`, and with `deploy` also `write-program-buffer`, `program-upgrade`, `metadata-upload` | push and pull request build; manual run can deploy `smoke_actions` |
| `squads-release.yml` | github-actions `program-upgrade` (bootstrap) or `prepare-squads-release` and squads-program-action (release) | manual |
| `audit-fix.yml` | github-workflows `audit-fix.yml` | manual |
| `pr-hygiene.yml` | github-workflows `pr-hygiene.yml` | `pull_request_target` |
| `benchmark.yml` | github-workflows `cu-benchmark.yml` | pull request |

### Squads setup

The devnet multisig is `4epitc6j9x2tAPRtPgdMGNH8A6yUW5mgB724hbMYVt1w` (vault index 0: `J7t9RruZE7MLDaoVoGiewBbM3emXefxW5Evy5fixUhZW`). Its only member is the deployer key, with every permission and a threshold of 1, so CI can propose, approve and execute on its own.

Squads can only upgrade a program that already exists. Once the multisig secrets are set, run **Squads Release** once with `mode: bootstrap`: it deploys `smoke_squads` with the deployer key and transfers its upgrade authority to `DEVNET_MULTISIG_VAULT`. After that, use `mode: release` or `build.yml` with `use-squads`.

The benchmark numbers are synthetic: `scripts/cu-report.sh` writes `bench/cu_report.md` from `bench/cu_values.txt`. Change a value in a pull request to see a delta in the comment.

## Upgrading to the merged repository

Replace each reference with the new release's commit SHA:

```yaml
# github-workflows: same file name, new repository
uses: solana-foundation/github-workflows/.github/workflows/test.yaml@<old>
uses: solana-foundation/github-actions/.github/workflows/test.yaml@<new>

# Squads action: now under actions/
uses: solana-foundation/squads-program-action@<old>
uses: solana-foundation/github-actions/actions/squads-program-action@<new>

# Individual actions: add actions/ to the path
uses: solana-foundation/github-actions/setup-all@<old>
uses: solana-foundation/github-actions/actions/setup-all@<new>
```

## Secrets

| Secret | Purpose |
| --- | --- |
| `DEVNET_SOLANA_DEPLOY_URL` | Devnet RPC URL |
| `DEVNET_DEPLOYER_KEYPAIR` | Deployer keypair as a JSON byte array. Fund it on devnet before a deploy |
| `PROGRAM_ADDRESS_KEYPAIR_WORKFLOW` | Keypair for `smoke_workflow`, needed for its first deploy |
| `PROGRAM_ADDRESS_KEYPAIR_ACTIONS` | Keypair for `smoke_actions`, needed for its first deploy |
| `PROGRAM_ADDRESS_KEYPAIR_SQUADS` | Keypair for `smoke_squads`, needed for the bootstrap deploy |
| `DEVNET_MULTISIG` | Devnet Squads v4 multisig, for `use-squads` and `squads-release.yml` |
| `DEVNET_MULTISIG_VAULT` | Vault of that multisig |

## Repository settings

- `audit-fix.yml` needs "Allow GitHub Actions to create and approve pull requests" under Settings > Actions > General.
- `pr-hygiene.yml` runs on `pull_request_target`, which GitHub blocks in public repositories unless an Actions event policy allows it. Add the two policies described in the [pr-hygiene docs](https://github.com/solana-foundation/github-actions/blob/main/docs/workflows.md).

## Toolchain

Anchor 0.31.1 with Solana 4.1.x. That toolchain's rustc 1.79 cannot build edition-2024 crates, so the programs declare `rust-version = "1.79"` and `.cargo/config.toml` makes Cargo pick dependency versions that still build with it.

# gha-upgrade-smoke-test

A minimal Anchor program whose CI calls the Solana Foundation GitHub Actions at their last releases before the repositories merged. Use it to smoke test upgrading to [`solana-foundation/github-actions`](https://github.com/solana-foundation/github-actions) releases that include the workflows and the Squads action.

## Starting pins

| Source | Release | Commit |
| --- | --- | --- |
| `solana-foundation/github-actions` | v0.2.18 | `8d8f1324ee835d4188cf8642415b7015e60b3fc8` |
| `solana-foundation/github-workflows` | v0.7.1 | `39d54c4c89e22652c8730366f28a6e7c63bf7d44` |
| `solana-foundation/squads-program-action` | v0.5.2 | `27ec48344d09096db3178318ea723d650fe51460` |

## Workflows

| Workflow | Calls | Trigger |
| --- | --- | --- |
| `test.yml` | github-workflows `test.yaml` | push to main, pull request, manual |
| `build.yml` | github-workflows `reusable-build.yaml` | push and pull request build only; manual run can deploy, upload the IDL, verify and use Squads on devnet |
| `actions.yml` | github-actions `extract-versions`, `setup-all`, `build-anchor` | push to main, pull request, manual |
| `squads-release.yml` | github-actions `prepare-squads-release` and squads-program-action | manual |
| `audit-fix.yml` | github-workflows `audit-fix.yml` | manual |
| `pr-hygiene.yml` | github-workflows `pr-hygiene.yml` | `pull_request_target` |
| `benchmark.yml` | github-workflows `cu-benchmark.yml` | pull request |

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
| `PROGRAM_ADDRESS_KEYPAIR` | Keypair for `FZ1APZyE7qBthLMyBnrm5Ees8YU5Gf8x9EQ1QuiyzsEp`, needed for the first deploy |
| `DEVNET_MULTISIG` | Devnet Squads v4 multisig, for `use-squads` and `squads-release.yml` |
| `DEVNET_MULTISIG_VAULT` | Vault of that multisig |

## Repository settings

- `audit-fix.yml` needs "Allow GitHub Actions to create and approve pull requests" under Settings > Actions > General.
- `pr-hygiene.yml` runs on `pull_request_target`, which GitHub blocks in public repositories unless an Actions event policy allows it. Add the two policies described in the [pr-hygiene docs](https://github.com/solana-foundation/github-actions/blob/main/docs/workflows.md).

## Toolchain

Anchor 0.31.1 with Solana 2.1.21. That toolchain's rustc 1.79 cannot build edition-2024 crates, so the program declares `rust-version = "1.79"` and `.cargo/config.toml` makes Cargo pick dependency versions that still build with it.

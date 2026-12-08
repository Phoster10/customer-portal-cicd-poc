# Customer portal – CI/CD proof of concept

Proof of concept for the case study *Implementing DevOps for a Web Application*
(fictitious company, no real employer). A small Node.js/Express ticket API with a
static front end and PostgreSQL, delivered through a GitHub Actions pipeline.

## Pipeline (`.github/workflows/ci-cd.yml`)

| Stage | Trigger | What happens | Gate |
|---|---|---|---|
| Build, test and analyse | pull request, push to `main` | lint, build, Flyway migration of a disposable PostgreSQL, unit + integration tests, dependency scan | tests green, ≥ 80 % line coverage, no high vulnerabilities |
| Build and push image | push to `main` | Docker image tagged with the commit SHA, pushed to GHCR | image builds |
| Deploy to staging | image available | kind cluster, Flyway migration, rolling update, acceptance + performance smoke tests | rollout completes, p95 < 500 ms |
| Deploy to production | staging succeeded | **waits for a required reviewer**, then the same image is rolled out | automatic rollback if the rollout fails |

PoC simplifications: both environments are ephemeral kind clusters inside the
runner, the database runs as a pod with throwaway credentials, and SonarQube/Snyk
run only when their tokens are configured (`npm audit` and the Jest coverage gate
always run).

## Local commands

```bash
npm ci
npm run lint
npm test                      # unit + integration (integration needs DATABASE_URL)
npm run build && npm start    # needs DATABASE_URL
```

# Infrastructure and deploy

## Overview

Both repositories build a Docker image on each push to `main`. Docker packs an app into a container. A Kubernetes cluster runs the containers.

Flux, a GitOps tool, keeps the cluster in line with a separate infrastructure repository. GitOps means Git holds the wanted state. That repository also sets up PostgreSQL and Redis with Helm, a Kubernetes package tool. Backups run from a separate project.

## How it works

```mermaid
flowchart LR
  push["Push to main"] --> ci["GitHub Actions: version and build"]
  ci --> hub["Docker Hub image"]
  hub --> scan["Flux finds the new version tag"]
  scan --> commit["Flux commits the new tag"]
  commit --> helm["Flux applies the Helm release"]
  helm --> pods["Kubernetes runs new containers"]
```

Read it from left to right. A push starts CI, which sends an image to Docker Hub. Flux then applies the new tag to the cluster.

1. **Tests.** The frontend runs unit tests. The backend deploy does not.
2. **Version.** CI picks the next version from commit messages. A `feat` commit makes a minor version. A breaking change makes a major version. Other commits make a patch. The version commit has a `[skip ci]` flag, so it starts no new build.
3. **Image.** CI pushes the image with a version tag and a `latest` tag.
4. **Rollout.** Flux picks the highest version tag. Kubernetes starts the new containers and stops the old ones.

The frontend image uses Node 20 on Alpine Linux and runs as a non-root user. The backend image has a build stage and a runtime stage. The server shuts down cleanly when it gets a stop signal.

A Helm Job in the backend chart runs `prisma migrate deploy` after each install and upgrade. It runs after the new resources are applied. New containers can start before it finishes.

Checks:

- **On your machine.** Git hooks run lint and checks before commit and push.
- **On pull requests.** A QA workflow takes screenshots for same-repository pull requests that include a QA list file.
- **By hand.** The E2E workflow runs Playwright tests against the backend. You start it from the Actions tab. It never blocks a push.

Backups:

- Each Sunday, a job makes a PostgreSQL backup, uploads it to cloud storage, and deletes backups older than 30 days by default.
- A second weekly job checks that the newest backup is recent.
- Restores are manual.

## Key files

- `Dockerfile`: frontend image.
- `.github/workflows/deploy.yml`: frontend tests, version, and image push.
- `.github/workflows/qa-screenshots.yml`: QA screenshots on pull requests.
- `.github/workflows/e2e.yml`: manual end-to-end run.
- `vocab-management-be-2/Dockerfile`: backend image.
- `vocab-management-be-2/.github/workflows/deploy.yml`: backend version and image push.

## Related pages

- [Overview](/docs/architecture/overview)
- [Frontend](/docs/architecture/frontend)
- [Backend](/docs/architecture/backend)
- [Key decisions](/docs/architecture/key-decisions)

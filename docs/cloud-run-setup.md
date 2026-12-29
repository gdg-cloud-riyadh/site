# Cloud Run and Cloud Build setup (Dec 2026)

This site ran on Cloud Run in Doha (`me-central1`) for the online talk "Agents in 2026: what actually works" on 29 Dec 2026. Agents opened pull requests, Cloud Build tested each one and deployed a preview, a person merged, and the merge deployed to production. After the talk the Google Cloud side was taken down. This page records how it was set up, so it can be rebuilt.

![High-level flow](diagrams/ship-it-overview.svg)

![Detailed architecture](diagrams/ship-it-architecture.svg)

The `.drawio` files next to the SVGs open in draw.io for editing.

## How it worked

1. Someone, or an agent, opens a pull request against `main`.
2. `.github/workflows/cloud-build.yml` signs in to Google Cloud with Workload Identity Federation (no keys in the repo) and runs `gcloud builds submit --config cloudbuild-pr.yaml`.
3. Cloud Build runs `npm test`, builds the image, pushes it to Artifact Registry and deploys it as a tagged revision with no traffic, reachable at `https://pr-<N>---<service-host>`. The workflow comments that link on the PR.
4. Branch protection on `main` requires the `cloud-build` check, so a PR with failing tests can't merge.
5. A merge to `main` runs `cloudbuild.yaml`: test, build, push, deploy, then `update-traffic --to-latest`.

The `traffic` step matters. A `--no-traffic` preview deploy pins the service's traffic to one revision, and without that step later merges deployed revisions that got no traffic.

## Resources

| Resource | Name |
|---|---|
| Project | `gdg-cloud-riyadh-site` (number 297594411930) |
| Region | `me-central1` (Dammam, `me-central2`, needs a request to Google sales) |
| Cloud Run service | `gdg-cloud-riyadh-site`, public, max 2 instances |
| Artifact Registry | Docker repo `site` in `me-central1` |
| Cloud Build | No triggers; builds are submitted by GitHub Actions. Source uploads go to bucket `gdg-cloud-riyadh-site_cloudbuild` |
| WIF | Pool `github`, OIDC provider `site-repo` |
| Rehearsal copy | Repo `gdg-cloud-riyadh/site-dryrun`, service `gdg-cloud-riyadh-site-dryrun`, same project and identities |

Service accounts:

| Account | What it is | Roles |
|---|---|---|
| `github-deployer` | What GitHub Actions signs in as | `cloudbuild.builds.editor`, `storage.admin`, `logging.viewer`, `run.viewer`, `serviceusage.serviceUsageConsumer`; can act as `site-builder` |
| `site-builder` | What Cloud Build runs as | `artifactregistry.writer`, `run.admin`, `logging.logWriter`, `storage.objectViewer`; can act as `site-runtime` |
| `site-runtime` | What the Cloud Run service runs as | none |

GitHub repo variables: `GCP_PROJECT`, `GCP_DEPLOY_SA` (the `github-deployer` email), `GCP_WIF_PROVIDER` (the provider's full resource name).

## Rebuilding it

```bash
P=gdg-cloud-riyadh-site R=me-central1 REPO=gdg-cloud-riyadh/site
gcloud config set project $P
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com \
  iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com

gcloud artifacts repositories create site --repository-format=docker --location=$R

for sa in github-deployer site-builder site-runtime; do gcloud iam service-accounts create $sa; done
SA() { echo "$1@$P.iam.gserviceaccount.com"; }
for role in cloudbuild.builds.editor storage.admin logging.viewer run.viewer serviceusage.serviceUsageConsumer; do
  gcloud projects add-iam-policy-binding $P --member="serviceAccount:$(SA github-deployer)" --role=roles/$role
done
for role in artifactregistry.writer run.admin logging.logWriter storage.objectViewer; do
  gcloud projects add-iam-policy-binding $P --member="serviceAccount:$(SA site-builder)" --role=roles/$role
done
gcloud iam service-accounts add-iam-policy-binding $(SA site-builder) \
  --member="serviceAccount:$(SA github-deployer)" --role=roles/iam.serviceAccountUser
gcloud iam service-accounts add-iam-policy-binding $(SA site-runtime) \
  --member="serviceAccount:$(SA site-builder)" --role=roles/iam.serviceAccountUser

# GitHub OIDC: only this repo can sign in
gcloud iam workload-identity-pools create github --location=global
gcloud iam workload-identity-pools providers create-oidc site-repo --location=global \
  --workload-identity-pool=github --issuer-uri=https://token.actions.githubusercontent.com \
  --attribute-mapping=google.subject=assertion.sub,attribute.repository=assertion.repository \
  --attribute-condition="assertion.repository=='$REPO'"
NUM=$(gcloud projects describe $P --format='value(projectNumber)')
gcloud iam service-accounts add-iam-policy-binding $(SA github-deployer) --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$NUM/locations/global/workloadIdentityPools/github/attribute.repository/$REPO"

gh variable set GCP_PROJECT --repo $REPO --body $P
gh variable set GCP_DEPLOY_SA --repo $REPO --body $(SA github-deployer)
gh variable set GCP_WIF_PROVIDER --repo $REPO \
  --body projects/$NUM/locations/global/workloadIdentityPools/github/providers/site-repo
```

Then protect `main`: require a pull request and the `cloud-build` status check. The first push to `main` creates the Cloud Run service.

## Taking it down

```bash
P=gdg-cloud-riyadh-site R=me-central1
gh workflow disable cloud-build --repo gdg-cloud-riyadh/site     # or PRs fail at sign-in
for s in gdg-cloud-riyadh-site gdg-cloud-riyadh-site-dryrun; do gcloud run services delete $s --region $R --quiet; done
gcloud artifacts repositories delete site --location $R --quiet
gcloud storage rm -r gs://${P}_cloudbuild
gcloud iam workload-identity-pools delete github --location global --quiet
for sa in github-deployer site-builder site-runtime; do gcloud iam service-accounts delete $sa@$P.iam.gserviceaccount.com --quiet; done
```

Branch protection still requires the `cloud-build` check, so remove that requirement (or switch it to another check) before merging new PRs. GitHub Pages is the fallback host: `.github/workflows/pages.yml`, run by hand from the Actions tab.

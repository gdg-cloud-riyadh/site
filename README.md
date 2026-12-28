# GDG Cloud Riyadh site

The chapter site: static pages built from JSON in `data/`, served by a small Node server on Cloud Run.
No dependencies, Node 22 or later.

```bash
npm test        # build into a temp folder and check every page
npm run dev     # build, then serve on http://localhost:8080
```

Adding a page: see [AGENTS.md](AGENTS.md). The open issues are written up in `.github/issues/`.

## One-time setup on Google Cloud

Replace `PROJECT_ID` with the chapter's project. The region is Dammam (`me-central2`).

```bash
gcloud config set project PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
gcloud artifacts repositories create site --repository-format=docker --location=me-central2
```

1. Connect this GitHub repo to Cloud Build (Cloud Build > Repositories), then create two triggers:
   - **PR check:** on pull requests to `main`, config `cloudbuild-pr.yaml`.
   - **Deploy:** on push to `main`, config `cloudbuild.yaml`.
2. Give the Cloud Build service account the **Cloud Run Admin** and **Service Account User** roles.
3. In GitHub, protect `main`: require a pull request, and require the PR check to pass.
4. Set a budget alert on the project (Billing > Budgets and alerts).

## Data

- `data/events-2027.json`: the 2027 series. `status` is `published`, `draft` or `planned`.
- `data/past-events.json`: sessions so far. Add slide and recording links as they're published.
- `data/talk-bank.json`: topics we want speakers for.
- `data/chapters.json`: Saudi GDG chapters, from public gdg.community.dev data (17 Dec 2026).

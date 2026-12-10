# Compass Consult editorial CMS

## Dashboard

The editorial dashboard is hosted by [Pages CMS](https://app.pagescms.org/). The repository configuration is in `.pages.yml`; the CMS edits files in GitHub and does not require a separate content database.

Pages CMS hosted collaborators can be invited by email and do not need GitHub accounts. A repository manager needs a GitHub account with write access to configure the project and invite collaborators. The hosted service has a free tier; paid Pro roles are not required for the basic editorial workflow.

## One-time setup

1. Open [Pages CMS](https://app.pagescms.org/) and sign in with the GitHub account that can administer this repository.
2. Add `Jake-Gibbons/Compass-Consult-Website` as a project.
3. Select the `editorial` branch for the project. Editors must work on this branch, not `main`.
4. Confirm that the **LinkedIn review queue** collection points to `data/editorial-inbox`.
5. Invite editors by email from the Pages CMS project. Give them collaborator access, not manager access.
6. Create the `editorial` branch from the current `main` branch if it does not already exist.

The `editorial` branch is the staging area. Every save is a Git commit. The Editorial content review GitHub Action opens or updates a pull request from `editorial` to `main`. A designated reviewer checks the preview and merges the pull request to publish.

## Editorial workflow

1. A LinkedIn company-page SHARE notification is received at `https://compassconsultes.co.uk/linkedin/webhook`.
2. The webhook verifies LinkedIn's HMAC signature and creates a minimal inbox record on the `editorial` branch. It stores the LinkedIn post URL and notification metadata only; it does not copy LinkedIn post text or images.
3. Editors open the original post, add an approved title and summary, and classify it as **News** or **Event**.
4. For events, enter and verify the UK start/end date, time, venue and booking URL. An event without a verified start date must not be published.
5. Set status to **published** when the entry is ready. Records marked `needs-review`, `pending` or `rejected` are not rendered publicly.
6. The GitHub Action updates the editorial pull request. The reviewer checks the Netlify Deploy Preview and merges the PR.
7. Netlify rebuilds the site. The build runs `npm run render:news` before the asset build, so the approved entry appears in the static HTML.

Editors can also create a new record directly in the review queue for a manually supplied company post. Use a unique ID (a LinkedIn activity ID is ideal), include its original URL, and follow the same approval steps.

## Event expiry

The public page calculates event placement using `Europe/London`. All-day events remain upcoming through their end date; timed events expire at their end instant. The catalogue record remains available in the editorial data, but the event moves out of Upcoming automatically. No daily expiry job is used.

## LinkedIn live intake prerequisites

Live intake requires a LinkedIn app with Community Management API access and an approved webhook use case. The Organization Social Action Notifications API requires the subscribing page administrator to authorise `rw_organization_admin`. The webhook must be registered and validated in the LinkedIn Developer Portal. The app must then subscribe the admin and company organisation to `ORGANIZATION_SOCIAL_ACTION_NOTIFICATIONS`.

LinkedIn documents webhook notifications for organisation social actions such as SHARE, LIKE and COMMENT. This receiver deliberately queues only `SHARE` notifications for the configured company organisation. Before relying on it for every new company post, test that publishing a new company-page post generates the expected SHARE notification for the Compass app and page. If LinkedIn does not emit that event for a new post, do not add polling as a workaround without approval; ask LinkedIn to confirm the correct event subscription for this use case.

### Netlify environment variables

Set these in the Netlify project's environment variables with **Functions** scope, then redeploy:

| Variable | Purpose |
|---|---|
| `LINKEDIN_CLIENT_SECRET` | Used for LinkedIn webhook challenge and signature verification |
| `LINKEDIN_ORG_ID` | Numeric company organisation ID or full organisation URN |
| `EDITORIAL_GITHUB_TOKEN` | Fine-grained GitHub token with Contents read/write on this repository; used to add inbox files to the editorial branch |
| `EDITORIAL_BRANCH` | Optional; defaults to `editorial` |

Never commit these values or put them in `.pages.yml`.

### LinkedIn Developer Portal

1. Request Community Management API access and the webhook use case for the Compass app.
2. Confirm the app has the `rw_organization_admin` permission. The existing `r_organization_social` permission alone is not sufficient to create notification subscriptions.
3. Register `https://compassconsultes.co.uk/linkedin/webhook` in the app's Webhooks tab. LinkedIn validates it with a GET challenge; this function responds using HMAC-SHA256 and the app client secret.
4. Complete the OAuth consent as a Compass Consult company-page administrator.
5. Set `LINKEDIN_CLIENT_SECRET`, `LINKEDIN_ORG_ID`, `EDITORIAL_GITHUB_TOKEN` in Netlify.
6. Set `LINKEDIN_ACCESS_TOKEN`, `LINKEDIN_APP_ID`, `LINKEDIN_MEMBER_ID`, `LINKEDIN_ORG_ID`, `LINKEDIN_WEBHOOK_URL` and optionally `LINKEDIN_VERSION` in your local shell, then run `npm run linkedin:webhook:subscribe`.
7. Confirm a test post creates exactly one item in the Pages CMS review queue. Repeated webhook deliveries are deduplicated by the activity ID.

The OAuth helper now requests both `r_organization_social` and `rw_organization_admin`. LinkedIn must approve the relevant product, permission and webhook use case; adding the code does not grant those permissions automatically.

## Cost and deployment

Pages CMS is the free Git-backed editor. The website continues to use the existing Netlify hosting and build. No new paid CMS subscription or Netlify Agent Runner is required. Git-backed saves are immediate commits, but public publication happens after the review PR is merged and Netlify finishes its build.

## Recovery

- Revert the editorial pull request in GitHub to undo a published content change.
- Restore a deleted inbox JSON file from Git history.
- If LinkedIn delivery fails, inspect Netlify function logs and the LinkedIn Developer Portal webhook status. LinkedIn retries failed notifications for a limited period; restore the endpoint promptly.
- The manual LinkedIn backfill workflow remains available for an explicitly approved one-off recovery/backfill. It is not scheduled.

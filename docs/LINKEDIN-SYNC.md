# LinkedIn company-page intake

The live intake endpoint is `https://compassconsultes.co.uk/linkedin/webhook`. It is event-driven: there is no daily 06:00 job and no scheduled polling.

## How it works

LinkedIn's Organization Social Action Notifications API sends webhook events after the app and a company-page administrator have registered and subscribed. The function:

- answers LinkedIn's GET challenge using HMAC-SHA256;
- verifies each POST using the exact raw request body and `X-LI-Signature`;
- accepts only `SHARE` notifications for the configured Compass Consult organisation;
- creates one minimal JSON item in `data/editorial-inbox` on the `editorial` branch;
- deduplicates repeated notifications by the LinkedIn activity ID;
- does not copy LinkedIn post text or media into the website.

The Pages CMS dashboard is used to review the original post, add an editorial title and summary, classify it as News or Events, and complete event details. The editor sets status to `published` when ready. A GitHub Action opens or updates the review PR; merging the PR publishes the entry through Netlify.

## Permissions and approval required

LinkedIn's Organization Social Action Notifications documentation specifies:

- Community Management API access and an approved webhook use case;
- `rw_organization_admin` permission for the member who subscribes;
- a validated HTTPS webhook URL;
- a subscription for the member and organisation using event type `ORGANIZATION_SOCIAL_ACTION_NOTIFICATIONS`.

The existing `r_organization_social` scope alone is not sufficient for subscription management. The OAuth helper requests both scopes, but LinkedIn approval is still required.

The API documents actions including SHARE, LIKE and COMMENT. This implementation queues only SHARE notifications. Confirm with a real test that a new post published on the Compass company page creates the expected SHARE notification. Do not assume that every kind of company post is covered until this test passes. If LinkedIn does not emit the expected event, do not silently reintroduce polling; ask LinkedIn to confirm the correct event subscription for this use case.

## Configuration

Set the following Netlify environment variables with **Functions** scope, then redeploy:

- `LINKEDIN_CLIENT_SECRET`
- `LINKEDIN_ORG_ID`
- `EDITORIAL_GITHUB_TOKEN` — fine-grained token with Contents read/write on this repository
- `EDITORIAL_BRANCH` — optional; defaults to `editorial`

The GitHub token is used only by the webhook function to create inbox records. Keep it in Netlify's secret environment settings.

For subscription setup, set these variables locally and run `npm run linkedin:webhook:subscribe`:

- `LINKEDIN_ACCESS_TOKEN`
- `LINKEDIN_APP_ID`
- `LINKEDIN_MEMBER_ID`
- `LINKEDIN_ORG_ID`
- `LINKEDIN_WEBHOOK_URL`
- optional `LINKEDIN_VERSION` (defaults to `202609`)

The legacy Posts API sync script is not part of the live workflow and its scheduled GitHub Actions workflow has been removed. Do not use the legacy sync script to copy LinkedIn post content unless Compass has confirmed that the intended external display is permitted by its LinkedIn agreement.

See [Editorial CMS setup and workflow](EDITORIAL-CMS.md) for the full process.

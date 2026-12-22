# News and events

The public News & Events page is rendered from two sources:

- `data/news-events.json` — the existing curated catalogue, retained to preserve current stories and manually maintained entries.
- `data/editorial-inbox/*.json` — new records created in Pages CMS. Only records with status `published` are rendered.

The renderer is `scripts/render-news-events.mjs`. Netlify runs it before the production asset build, so a merged editorial change is reflected in the static HTML without browser-side content fetching.

## Editorial workflow

Use Pages CMS to add every new Compass Consult company LinkedIn post. Classify general company updates as News and event announcements as Events. Work on the `editorial` branch, not `main`. The GitHub Action opens or updates a pull request to `main`; the reviewer checks the Netlify Deploy Preview and merges it to publish. After the initial setup PR, merge subsequent editorial PRs using a merge commit so the branch stays aligned.

See [Editorial CMS setup and workflow](EDITORIAL-CMS.md) for onboarding and [LinkedIn integration status](LINKEDIN-SYNC.md) for the current automation limitation.

## Event lifecycle

Event start and end values are interpreted in `Europe/London`. All-day events remain upcoming through their end date. Timed events move out of Upcoming at their end instant. The underlying editorial record remains available for internal reference, but completed events are hidden entirely from the public News & Events page. No daily expiry job is used.

## Validation

The build validates the merged catalogue. Duplicate LinkedIn activity IDs are ignored when a legacy catalogue entry already references the same post. A published event without a start date, a non-HTTPS source or booking link, or an invalid local image path fails validation rather than silently publishing broken content.

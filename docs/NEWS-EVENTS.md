# News and events

The public News & Events page is rendered from two sources:

- `data/news-events.json` — the existing curated catalogue, retained to preserve all current stories and manually maintained entries.
- `data/editorial-inbox/*.json` — new editorial records created from LinkedIn notifications or directly in the CMS. Only records with status `published` are rendered.

The renderer is `scripts/render-news-events.mjs`. Netlify runs it before the production asset build, so a merged editorial change is reflected in the static HTML without browser-side content fetching.

## Editorial workflow

Use Pages CMS to edit the LinkedIn review queue. Work on the `editorial` branch, not `main`. The GitHub Action opens or updates a pull request to `main`; the reviewer checks the Netlify Deploy Preview and merges it to publish.

See [Editorial CMS setup and workflow](EDITORIAL-CMS.md) for onboarding and [LinkedIn webhook setup](LINKEDIN-SYNC.md) for live intake configuration.

## News classification

Every accepted LinkedIn SHARE notification starts in `needs-review`. The editor opens the original LinkedIn post, chooses News or Event, adds an approved title and summary, and changes status to `published` when ready. Posts are not discarded because they are ordinary updates. Events require a verified start date before publication.

The webhook stores the original post URL and notification metadata only; it does not copy LinkedIn post text or media into the website. Editors create the website summary in the CMS.

## Event lifecycle

Event start and end values are interpreted in `Europe/London`. All-day events remain upcoming through their end date. Timed events move out of Upcoming at their end instant. The underlying editorial record remains in the catalogue; the public Upcoming list is recalculated at page render time. There is no daily expiry job.

## Validation

The build validates the merged catalogue. Duplicate LinkedIn activity IDs are ignored when a legacy catalogue entry already references the same post. A published event without a start date, a non-HTTPS source or booking link, or an invalid local image path fails validation rather than silently publishing broken content.

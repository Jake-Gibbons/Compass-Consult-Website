# Compass Consult editorial CMS

## Dashboard

The editorial dashboard is hosted by [Pages CMS](https://app.pagescms.org/). The repository configuration is in `.pages.yml`; the CMS edits files in GitHub and does not require a separate content database.

Pages CMS hosted collaborators can be invited by email and do not need GitHub accounts. A repository manager needs a GitHub account with write access to configure the project and invite collaborators. The hosted service has a free tier; paid Pro roles are not required for the basic editorial workflow.

## One-time setup

1. Open [Pages CMS](https://app.pagescms.org/) and sign in with the GitHub account that can administer this repository.
2. Add `Jake-Gibbons/Compass-Consult-Website` as a project.
3. Select the `editorial` branch for the project. Editors must work on this branch, not `main`.
4. Confirm that the **News & Events drafts** collection points to `data/editorial-inbox`.
5. Invite editors by email from the Pages CMS project. Give them collaborator access, not manager access.
6. The `editorial` branch has been created for the CMS workflow. Do not start editing it until the initial setup PR (#76) has been merged and the branch has been reset to the resulting `main` commit. This avoids carrying the setup commits into the first content PR.

The `editorial` branch is the staging area. Every save is a Git commit. The Editorial content review GitHub Action opens or updates a pull request from `editorial` to `main`. A designated reviewer checks the Netlify Deploy Preview and merges the pull request to publish. For subsequent editorial PRs, use **Create a merge commit** so the persistent editorial branch retains its ancestry with `main`; do not squash or rebase those content PRs.

## Editorial workflow

The CEO's requirement is that every company LinkedIn post is represented on the website:

1. When a new company post is published, an editor creates a record in the CMS and pastes the original LinkedIn post URL.
2. Add an approved title and editorial summary.
3. Classify it as **News** or **Event**. Ordinary company updates belong in News; event announcements belong in Events.
4. For Events, enter and verify the UK start/end date, time, venue and booking URL. Use `YYYY-MM-DD` for all-day dates or `YYYY-MM-DDTHH:mm` for UK local times.
5. Leave status as `needs-review` or `pending` until it is ready. Set status to **published** only when approved.
6. The GitHub Action updates the editorial pull request. The reviewer checks the Netlify Deploy Preview and merges the PR.
7. Netlify rebuilds the site. The build runs `npm run render:news` before the asset build, so the approved entry appears in the static HTML.

Records marked `needs-review`, `pending` or `rejected` remain hidden from the public page. A published event without a verified start date fails validation rather than being displayed with an invented date.

## LinkedIn automation limitation

The official LinkedIn Organization Social Action Notifications webhook documents actions such as likes, comments and shares on existing posts. It does not document a dedicated `new company post published` event. It would therefore be misleading to use that webhook as a new-post detector.

There is no daily 06:00 polling job. Until LinkedIn confirms an approved post-created event or another compliant real-time delivery method, new posts must be added to the CMS by an editor. This is preferable to scraping LinkedIn or relying on an unsupported API event. See [LinkedIn integration status](LINKEDIN-SYNC.md).

## Event expiry

Event start and end values are interpreted in `Europe/London`. All-day events remain upcoming through their end date; timed events move out of Upcoming at their end instant. The catalogue record remains available for internal reference, but completed and undated past events are hidden entirely from the public News & Events page. The public page recalculates event expiry when it loads, so no daily expiry job is used.

## Cost and deployment

Pages CMS is the free Git-backed editor. The website continues to use the existing Netlify hosting and build. No new paid CMS subscription or Netlify Agent Runner is required. Git-backed saves are immediate commits, but public publication happens after the review PR is merged and Netlify finishes its build.

## Recovery

- Revert the editorial pull request in GitHub to undo a published content change.
- Restore a deleted inbox JSON file from Git history.
- If the CMS cannot save, check the Pages CMS project branch and repository permissions.
- If Netlify deployment fails, inspect the Deploy Preview build log before merging.

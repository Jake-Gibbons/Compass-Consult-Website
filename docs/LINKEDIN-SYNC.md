# LinkedIn integration status

## No scheduled polling

The former 06:00 UTC LinkedIn sync workflow has been removed. The site does not run a daily LinkedIn polling job.

## Why there is no automatic new-post webhook yet

LinkedIn's official **Organization Social Action Notifications** API provides notifications for social actions on company-page posts, including `LIKE`, `COMMENT`, `SHARE`, `SHARE_MENTION`, and admin comment actions. The `sourcePost` field identifies the post on which a member acted. These are engagement notifications, not a documented event that says a company page has just published a new post.

The API requires Community Management API access, an approved webhook use case, a validated HTTPS endpoint and the `rw_organization_admin` permission for the subscribing company-page administrator. Those permissions do not change the event's meaning. We must not treat a `SHARE` interaction as a newly published company post.

Until LinkedIn confirms an approved post-created notification or a compliant integration provider offers one, new posts must be added by an editor through Pages CMS. The CEO's requirement is still followed: each post is entered, classified as News or Events, reviewed and published. There is no 6am schedule and no unofficial scraping.

## Future integration

If LinkedIn confirms a supported post-created event, the integration can be added to the existing editorial inbox without changing the public News & Events renderer. Any future integration must:
- use a LinkedIn-approved API/product and scope;
- preserve the original LinkedIn URL;
- avoid copying post text or media unless the applicable LinkedIn agreement expressly permits that display;
- deduplicate notifications;
- create drafts, not publish directly;
- keep the editorial approval and pull-request workflow.

See [Editorial CMS setup and workflow](EDITORIAL-CMS.md) for the current manual intake and publishing process.

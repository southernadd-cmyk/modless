# M03 source registry

- Hacker News: https://github.com/HackerNews/API — official public story API. Display title, destination, original discussion URL, date and HN comment count only. The API documentation licence is not a blanket licence for third-party content; do not mirror articles, text posts or comments.
- Wikipedia: https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/ — English Wikipedia most-viewed article titles and daily CC0 pageview data, with links to original articles. Data is from two or three UTC days earlier. No article text or images are copied.

No Reddit scraping, no user impersonation, no AI summaries. Source metrics are not local engagement. Categories use title keywords and fixed specialist-source labels; not AI classification. PR integration checks require at least one freshly fetched source. Production runs every 30 minutes subject to Actions scheduling delays. A failed source can reuse the last deployed snapshot for up to 24 hours, labelled cached; an expired or missing source is shown as unavailable. Successful refresh replaces previous source records rather than accumulating deleted items. Full rights and moderation review required before expanding sources or public launch.

## M03 additions
- GitHub Games: public release metadata (project, tag, date, link) for five selected open-source projects, stable releases in the last 90 days. https://docs.github.com/en/rest/releases/releases
- TVmaze: UK daily schedules, formatted titles, airtime and original links. Derived records licensed CC BY-SA 4.0; attribution in UI. https://www.tvmaze.com/api
- USGS: recent magnitude 4.5+ earthquakes, factual event metadata. https://earthquake.usgs.gov/earthquakes/feed/v1.0/
- GOV.UK: official news headlines and links, OGL v3.0 except where stated. https://docs.publishing.service.gov.uk/repos/search-api/using-the-search-api.html

These sources are narrow, not replacements for independent news or commercial gaming journalism. No articles, images or comments copied. Round-robin source ordering applies within each filtered topic. CI requires a fresh M03 source. No fake members or AI classification.

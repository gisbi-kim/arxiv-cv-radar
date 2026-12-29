# arXiv Computer Vision Radar

[Open the Korean feed](https://gisbi-kim.github.io/arxiv-cv-radar/?lang=ko&size=1000&names=group) · [English feed](https://gisbi-kim.github.io/arxiv-cv-radar/?lang=en&size=1000&names=group) · [Trends](https://gisbi-kim.github.io/arxiv-cv-radar/?lang=ko&view=stats&report=volume&scope=all) · [Institutions](https://gisbi-kim.github.io/arxiv-cv-radar/?lang=ko&view=stats&report=institutions&scope=latest&names=group) · [Countries](https://gisbi-kim.github.io/arxiv-cv-radar/?lang=ko&view=stats&report=countries&scope=latest)

Explore computer vision and pattern recognition announcements, compare versions and follow research activity across areas and institutions. This is a companion to [arXiv Robotics Radar](https://github.com/gisbi-kim/arxiv-ro-radar/tree/437aa8b53dad775675f32bc46eb7371f9e61d956). The two sites use independent archives and browser storage.

## Browse and compare

- **Latest per ID** selects the highest observed version of each arXiv ID before filtering. **All notices** keeps every receipt, including revisions and repeats. The question marks beside scope and announcement type explain the counting rules.
- Select a title to read the version-specific abstract and TL;DR, open arXiv or its PDF, and compare earlier announcements. A star saves an ID in this browser. It is independent of the selected version.
- Search covers titles, abstracts, arXiv IDs, topics, available author names, bilingual summaries and up to five institutions per paper. The PDF body is outside the search index. Type `/` to focus search or use the navigation tabs for Feed, Saved, Trends and Map.
- The address bar preserves searches, pages, filters, charts, rankings, grouping and individual versions. Share a link or use Back and Forward. A Saved link uses the recipient's own collection. Search terms appear in the URL.
- The default page size is 1,000. The browser remembers the selected size, language and theme. The first 50 results are embedded in the page. Full-text search downloads the relevant months on first use. Filtering to a month or year can reduce the download.

## Loading the map

[Open the map](https://gisbi-kim.github.io/arxiv-cv-radar/?lang=ko&view=map&size=1000&names=group). The page size applies to the feed. The unfiltered map shows every paper with coordinates, including papers outside the first page.

[The map build](map-index.cjs) preserves the point order and coordinates in [map.json](map.json). The [early request](docs/preload.js) loads positions, IDs, areas and dates alongside the HTML. Consecutive points with the same date share one date entry. The direct map indexes clicks by position and builds reverse ID lookups as needed. A hover loads one block of up to 128 cards. Selecting a paper loads any missing blocks for its neighbors. Filters, full abstracts and other tabs load the archive on demand. If the small files fail, the site can use the full archive and graph. The original graph download is unchanged.

To check a cold load, disable the browser cache and open the link above. The initial network requests should contain the HTML and a single `points-*` file. Check zoom, hover, the six neighbors and the abstract. [The map check](check-map.cjs) compares every generated point and card with the graph and archive, including the gzip copies.

## Coverage and release history

The [December 26, 2026 baseline](snapshot.json) covers cs.CV announcements received by an RSS subscription channel from December 30, 2024 through December 23, 2026, measured in Korea Standard Time. There were 477 days with notices. This is a record of the subscription's deliveries. Days missing from that subscription may have had arXiv activity.

| Snapshot measure | Count |
| --- | ---: |
| Unique arXiv IDs | 77,390 |
| Distinct ID/version pairs | 110,024 |
| All notices | 112,770 |
| New submissions | 57,449 |
| Cross-listings | 12,911 |
| Revisions | 33,866 |
| Cross-listed revisions | 8,544 |

The initial collection excludes administration, chat, reactions and thread activity. Only public bibliographic fields and KST calendar dates are included. No channel links, account identifiers, exact message timestamps or raw exports are stored here. Email addresses are redacted. The site links to papers on arXiv and does not host their PDFs.

The receipt record determines inclusion, announcement type and day. The launch backfill used the exact arXiv ID and version to restore unabridged titles and abstracts. Of 110,024 versions, 56,419 matched the final version and normalized title in [Cornell's metadata snapshot, release 317](https://www.kaggle.com/datasets/Cornell-University/arxiv/versions/317), 47,544 were read through the [arXiv Atom API](https://info.arxiv.org/help/api/index.html) and 6,061 shared a version and title with the companion archive. An ellipsis, withdrawal notice or unusual formatting in the original metadata can remain.

| Edition | Data and behavior |
| --- | --- |
| [Robotics companion](https://github.com/gisbi-kim/arxiv-ro-radar/tree/437aa8b53dad775675f32bc46eb7371f9e61d956) | Parallel cs.RO site with its own research topics, data and saved papers. |
| [Computer vision baseline](snapshot.json) | Separate cs.CV corpus, bilingual taxonomy, monthly files, compact feed and on-demand abstracts and author lists. |
| [Daily collection](data/checked.json) | The daily refresh appends unseen ID/version/type combinations from the official cs.CV feed. It preserves the original snapshot and does not read subsequent Slack messages. |
| [Summary and map coverage](build.cjs) | A new or revised paper appears in the feed, search and statistics as soon as it passes validation. The bilingual summary and map datasets can be refreshed independently. |

## How to read the statistics

[Research areas](taxonomy.cjs) assign one primary area and one of 83 subfields per notice, including an unclassified fallback. The 12 subject areas cover recognition, 3D geometry, vision and language, generation, video, imaging, people, medical imaging, driving and robotics, applications, learning, and trust and evaluation. Topic tags can overlap. The score favors specific tasks in the title over passing mentions in the abstract. Labels are estimates. The [extractive summary](summary.cjs) selects one sentence from the version's abstract. Open the detail view for the full context.

Volume starts with all notices. The annual comparison excludes the two-day December 2024 sample, which is available in the monthly view and feed. Choose a year to compare months. Bars and table values link to matching papers. Use a parent area to compare its subfields.

Institution, country and field rankings start with the latest version per ID. The initial release has some affiliation evidence for **70,529** papers, including **59,634** with all listed authors linked before the top-five cutoff. Evidence comes from [OpenAlex](https://openalex.org/), [COMET with ROR identifiers](https://huggingface.co/datasets/cometadata/arxiv-author-affiliations-matched-ror-ids), the [ROR registry](https://zenodo.org/records/25205091) and selected first-page bylines. The source appears in each paper's details. Names, coverage and organizational identity can be incomplete or inaccurate.

- Each author contributes once per listed institution. The top five are ordered by author count, with ties sorted by institution name. All versions share the same paper-level affiliation record.
- Each displayed institution and recorded region contributes at most once per record. Shares use records with affiliations as the denominator. Collaborations can make them sum to more than 100%. International collaboration requires distinct institution locations in at least two regions. The five-institution cutoff can undercount participation.
- Flags indicate institutional location. Hong Kong and Macao are grouped with China for reporting, following the companion site. Ambiguous locations may be blank. A few common aliases are combined in [regions.js](docs/regions.js).
- Select a country for its institutions, then an institution for its authors. Grouping by name is on by default. It ignores case, spaces, periods and hyphens within the selected institution. Turn it off to distinguish available OpenAlex author IDs. Namesakes and spelling variants can affect both modes.

## Build and verify

Use Node.js 24 and Python 3.13 from the repository root. Building an existing snapshot requires no Slack access or API key.

```sh
npm ci --ignore-scripts --no-audit --no-fund
python -m unittest
node test.cjs
python archive.py
node --max-old-space-size=4096 build.cjs
node check-dist.cjs
node check-map.cjs
python -m http.server 8873 --bind 127.0.0.1 --directory dist
```

Open [localhost](http://127.0.0.1:8873/?lang=ko&size=1000&names=group). Test a search, chart drill-down, multiple versions, a saved paper, language switching and the mobile filters.

- [data/papers](data/papers) holds 25 baseline UTF-8 JSON Lines files, totaling 174,912,301 bytes with LF endings. Each row contains `id`, receipt date `d`, title `t`, version `v`, announcement type `k` and abstract `b`. Rows are ordered newest first. [affiliations.json](affiliations.json) is keyed by arXiv ID.
- [archive.py](archive.py) validates the schema, order, uniqueness and SHA-256 checksums of the original monthly data. The last baseline month may acquire new rows at the beginning. To restore the baseline, check out the initial commit in a separate working tree and run the checks above.
- [docs](docs) contains the UI source. [build.cjs](build.cjs) assembles the static page, monthly feed and abstract files, and institution and byline indexes under `dist/`. Each payload has a content-based filename, gzip copy and plain JSON fallback. [check-dist.cjs](check-dist.cjs) verifies the compressed files, every notice and highest version, institution associations, local flags and author links against the archive.
- [math.cjs](math.cjs) renders supported inline TeX through KaTeX with trusted commands disabled. [flag-icons](https://github.com/lipis/flag-icons) assets are served locally with their [license](https://gisbi-kim.github.io/arxiv-cv-radar/flags/LICENSE.txt).

## Refresh and publish

[Publish cs.CV radar](https://github.com/gisbi-kim/arxiv-cv-radar/actions/workflows/pages.yml) runs on `main` once daily at 15:27 KST. GitHub may start a run late. The [workflow](.github/workflows/pages.yml) reads the [official cs.CV RSS feed](https://rss.arxiv.org/rss/cs.CV) with [sync.py](sync.py), refreshes affiliations, checks the archive and generated files, saves validated updates and deploys to GitHub Pages.

An empty or repeated feed preserves all earlier notices. The [last check](data/checked.json) can be later than the last announcement. If RSS fails, the listing check continues independently. When both sources fail, the previous site stays live. Check the [scheduled runs](https://github.com/gisbi-kim/arxiv-cv-radar/actions/workflows/pages.yml?query=event%3Aschedule) and retry before the feed rolls over to avoid gaps.

Queued deployments check out the current `main`. If a site edit arrives during data collection, the [publishing step](.github/publish.sh) keeps the downloaded records, incorporates the edit and [rechecks the build](.github/verify.sh). It allows up to three attempts to save a fast-forward update. If another writer changes the underlying archive, the run stops to protect that data.

[OpenAlex enrichment](affiliations.py) checks up to 800 recent gaps and rotates through 1,200 older ones. Each daily run also tries to resolve up to 120 missing bylines using [arXiv HTML and PDF first pages](pdf_affiliations.py). The [checked IDs](pdf-checked.json) help avoid repeated downloads. This heuristic can miss scans, unfamiliar institutions and ambiguous affiliation markers. If this step fails, the daily run still validates the archive and publishes the feed.

For a manual update, choose **Run workflow** on `main`. Keep **Read the current cs.CV feed** selected to refresh the feed and OpenAlex data. Select the second option to check arXiv HTML and PDF bylines too. Clear both options to redeploy the committed data unchanged.

The daily job uses the existing [bilingual summaries](summaries.json) and [map coordinates](map.json). It does not run the models that generate these files. When a revision arrives, [summary version records](data/summary-versions.json) keep the unchanged summary with the previous version. Until an updated pair is supplied, the revised paper displays a sentence from its own abstract. The map counts only papers with coordinates. A newly mapped paper gains its map link on the next build.

The workflow pins the GitHub Actions it calls to release commits that support Node.js 24. When upgrading an action, update the commit and its version comment together, then run a manual deployment to verify the change.

Thank you to arXiv for use of its open access interoperability. This independent project is unaffiliated with arXiv.

## Automatic recovery

Each refresh compares RSS and the official five recent announcement days with archived versions. Missing first versions and the latest day's replacements use the arXiv Atom API. Recovered rows use the date on the arXiv listing. Existing Slack receipt dates and RSS publication dates are preserved. These dates can differ. The PDF affiliation scan runs once daily. Scheduled starts can be delayed by GitHub.

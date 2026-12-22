# Flux

Learn differential equations by watching things change, with a pen and paper beside you. The first course is three months long: it starts with a cooling cup of coffee and ends with a pendulum you predict on paper and then time. *Flux* is Latin for flow.

Live at https://ivaturi.github.io/flux/. Static site: plain JS, no build step, progress in localStorage and, if you connect a token, a private GitHub gist.

- [Vision, principles and course](docs/vision.md)
- [Learning log](docs/learning-log.md)
- [Ideas parking lot](docs/ideas.md)
- [Changelog](CHANGELOG.md)

Run locally: `python3 -m http.server` and open it in a browser. Test after any change: `node tools/test.mjs`.

## How it's put together

- `js/lessons.js`: the course and its lessons, page by page. The test checks that every number in a lesson follows from its rule.
- `js/chart.js`: the chart the lessons share.
- `js/app.js`: home, playing a lesson, the course, activity, settings, sync and versions.
- `js/store.js`: progress and gist sync.

A push to `main` runs the test and deploys.

The lessons are in Flux's own words. It isn't connected with the authors of the books it follows.

MIT, see [LICENSE](LICENSE). The Inter font has [its own licence](fonts/Inter-OFL.txt).

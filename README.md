# Flux

Learn differential equations by watching things change, with a pen and paper beside you. The first course is three months long: it starts with a cooling cup of coffee and ends with a pendulum you predict on paper and then time. *Flux* is Latin for flow.

Live at https://ivaturi.github.io/flux/. Static site: plain JS, no build step, progress in localStorage and, if you connect a token, your own private repository `learning`.

- [Vision, principles and course](docs/vision.md)
- [Learning log](docs/learning-log.md)
- [Ideas parking lot](docs/ideas.md)
- [Changelog](CHANGELOG.md)

Run locally: `python3 -m http.server` and open it in a browser. The themes and the page where you choose one come from `/themes.css` and `/looks.js` on the launchpad's site (repo `ivaturi.github.io`); without them, Flux shows its built-in simple look. Test after any change: `node tools/test.mjs`.

## How it's put together

- `js/month1.js`: the lessons of month 1, page by page. The test checks their numbers, and that no name is used before it's given.
- `js/kit.js`: the kinds of page they're built from, such as a guess, an experiment, a paper step or an explanation.
- `js/chart.js`: the charts.
- `js/lessons.js`: the course.
- `js/month1-quizzes.js`: the quizzes of month 1, in the kinds of question from `js/questions.js`, with the experiments in `js/quiz-labs.js`. The test works out their numbers a second way.
- `js/quizzes.js`: which quizzes there are, and what opens when. `js/quiz.js` plays and lists them.
- `js/app.js`: home, playing a lesson, the course, notebook, activity, settings, sync and versions.
- `js/theme.js`: the theme, the texture, the typeface and light or dark, the launchpad's or Flux's own.
- `js/store.js`: progress. It is saved, with the notebook, in the `math/differential-equations` folder of the private repository `learning` by `/learning.js`, which the learning apps share: it is in the launchpad's repository.

A push to `main` runs the test and deploys.

The lessons are in Flux's own words. It isn't connected with the authors of the books it follows.

MIT, see [LICENSE](LICENSE). The Inter font has [its own licence](fonts/Inter-OFL.txt).

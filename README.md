# jurrutiaGW.github.io

Personal site of Juan Urrutia. Plain HTML and CSS, no build step: GitHub Pages serves the files as they are.

## Layout

- `index.html`: the whole page, one section after another: greeting, research, papers, explainers, CV, media and contact. The menu at the top jumps to each of them.
- `css/tokens.css`: colours, spacing and fonts of the Juantxo design system (ink and one accent of Atlantic blue; the Little Red Dots explainer takes the red of the same system), with a white background instead of the cream paper.
- `css/site.css`: the layout of this site, written only with those tokens.
- `explainers/<name>/`: one page per explainer, for anyone curious: short steps with a moving drawing; its cover is `assets/covers/<name>.svg` and opens it in a new tab.
- `sitemap.xml`, `robots.txt` and the `<meta>` and `ld+json` lines at the top of each page: what search engines and shared links read.
- `js/player.js`, `js/pencil.js` and `css/animation.css`: the step player, the drawing tools and the look shared by all the explainers.
- `explainers/lisa-halos/`: `index.html` holds the texts and the sound buttons, `scene.js` draws the ten steps, and `note.js` holds the numbers of the note (what the cathedral and the halos do to each tone) and plays it.
- `explainers/little-red-dots/`: `index.html` holds the texts, `scene.js` draws the nineteen steps, `data.js` holds the numbers taken from the two papers, and `merger.js` computes the collision of the two galaxies.
- `assets/favicon.svg`: the tab icon.
- `404.html`: the page GitHub Pages shows for a wrong address.
- `.nojekyll`: tells GitHub Pages to skip Jekyll.

## Preview

```bash
python3 -m http.server 8000
```

Then open <http://127.0.0.1:8000>.

## Publish

The repository is named `<user>.github.io`, so GitHub Pages publishes the `main` branch at <https://jurrutiagw.github.io> a minute or two after each push.

## Common edits

- A new paper: copy one `<li class="row">` block in the "Selected papers" list of `index.html` and change the arXiv link, the title, the journal and the year. A letter and its long version share one entry, as in the first one.
- An explainer: copy `explainers/_template/`, a working example (open `/explainers/_template/`), to `explainers/<name>/`. In its page, change the title and the link to the paper (two papers go inside a `<span class="papers">`, as in `explainers/little-red-dots/`), write one `<p>` per step inside `.steps`, and draw in its `scene.js`. A sound never starts by itself: it needs a button, as in `explainers/lisa-halos/`. Also add a cover (`.svg`, and a 1200 × 630 `.png` for the links that are shared), one `<li>` in the "Explainers" list of `index.html`, one line in `sitemap.xml`, and the `<meta>` and `ld+json` lines of the other explainers with its own address (the template is marked `noindex`: remove that line).
- The portrait: replace `assets/portrait.jpg` with another vertical photo in black and white, 4:5 (800 × 1000 px is enough).
- The CV: the "CV" section of `index.html` is all there is on the site. The long version (the CVA, without ID number, birth date or phone) is kept out of git in `_cv/`: `cv_public.tex` and its PDF.

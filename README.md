# jeongxhj.github.io

Personal research page of Hyeonjeong Jeong. Plain HTML and CSS with no build step: GitHub Pages serves the `main` branch root as is.

## Layout

| Path | What it is |
|---|---|
| `index.html` | Main page, Korean (served at `/`) |
| `en/index.html` | Main page, English (served at `/en/`) |
| `research/index.html` | Thesis summary, Korean, with equations (KaTeX) and the simulation chart |
| `en/research/index.html` | Thesis summary, English |
| `assets/css/main.css` | Styles for the main pages (both languages) |
| `assets/css/style.css` | Styles for the research pages (both languages) |
| `assets/js/platoon.js` | Platoon figure on the main pages |
| `assets/js/gamma-chart.js` | Simulated ratio vs. 1/m chart on the research pages |
| `images/profile.jpg` | Profile photo (add this file; 4:5 portrait) |
| `files/CV.pdf` | CV (add this file) |

## Languages

Each page exists twice: Korean at the root and English under `en/`. The two HTML files of a page hold the same structure with translated text, so edit both when the content changes. The `KO` / `EN` links in the header switch between them. CSS and JS are shared; the two chart scripts pick their labels from `<html lang>`.

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Filling in the draft

Unfinished parts are marked `TODO` in the HTML. List them with:

```bash
grep -rn "TODO" index.html research/ en/
```

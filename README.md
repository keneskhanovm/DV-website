# The Environmental Cost of AI: Electricity, Water and Carbon

A data-driven storytelling website built by **Team Rakuzan** (Kengeskanov Madiyar & Sagymbayeva Gulim) for the Data Visualization course at the University of Genova.

## Website Setup:

[Repository](https://github.com/keneskhanovm/DV-website/)

[Live website](https://keneskhanovm.github.io/DV-website/)

## Self-evalutation of web programming skills (one per team member):
- Kengeskanov Madiyar: completed a web programming course during BS degree (2018-2021) in Kazakhstan. Mostly using LLMs for web programming to avoid repetition and debugging.
- Sagymbayeva Gulim: completed a web programming course during BS degree (2018-2021) in Kazakhstan. Recently implementing LLMs for web programming for routine tasks and etc.

## Technologies to use for web programming:
- **HTML5** for the page structure (headings, paragraphs, lists, sections).
- **CSS** in a dedicated file (`css/style.css`) for all styling, including SVG elements, which are styled with selectors and never inline.
- **JavaScript (vanilla)** for interactivity.
- **D3.js** to load data and draw the charts as SVG (interactive charts, KDE distributions, geographic projections).
- **TopoJSON Client v3** & **world-atlas** (`countries-110m.json`)
- **Git and GitHub Pages** to version the code and publish the site.

## Strategies/technologies to use for data handling/processing:
- **Python** with **pandas** to clean, filter and aggregate the datasets.
- **Jupyter Notebook** to document each step, so the processing is reproducible.
- **CSV or JSON files** produced by Python and stored in the repository, loaded into the charts with D3.

## Folder Structure
```text
├── index.html          # Main landing page with hero, narrative intro, and chart previews
├── comparison.html     # Step 1: Comparison charts (bar, grouped, stacked, heatmap, waffle, dumbbell)
├── distribution.html   # Step 2: Distribution & time (line+fan, stacked area, boxplot, violin, beeswarm, ridgeline)
├── map.html            # Step 3: Global choropleth + proportional symbol map with projection switcher
├── about.html          # Project overview, team roles, and methodology
├── resources.html      # Data sources, citations, and key concerns
├── css/
│   └── style.css       # UniGe-inspired light & dark themes, typography, responsive layout
├── js/
│   ├── theme.js        # Persistent light/dark mode toggle
│   ├── comparison.js   # D3.js comparison visualizations
│   ├── distribution.js # D3.js distribution & time-series visualizations
│   └── map.js          # D3.js world map (Natural Earth, Equal Earth, Mercator)
├── data/
│   ├── raw/            # Raw source CSV files
│   └── processed/      # Cleaned JSON files consumed by visualizations
└── scripts/
    └── preprocess.py   # Data cleaning and transformation script
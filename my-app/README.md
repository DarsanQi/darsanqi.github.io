# Darsan Qi’s portfolio

The portfolio runs locally with Node.js and npm. From this directory, run:

```sh
npm ci
npm start
```

## Editing the draft

- `src/portfolioData.js` contains the projects, work history, and university roles. The first three projects appear on the landing page.
- `public/assets/portfolio/` holds the project images. Each project’s `image` field matches its WebP filename without the extension.
- `src/App.js` contains the introduction, education, contact links, and page sections.
- `src/portfolio.css` controls typography, colors, layout, and the animated signal traces. `src/ChipDrawing.js` draws the exploded processor.

## Checks and preview

```sh
npm test -- --watchAll=false --runInBand
npm run build
```

Open `build/index.html` to preview the production build locally. Keep the rest of the build directory alongside it.

## GitHub Pages

The existing site at [darsanqi.com](https://darsanqi.com/) serves the root of the `gh-pages` branch. The repository stores the domain in `public/CNAME`. Pushing a source branch saves the draft on GitHub. Running `npm run deploy` builds the current checkout and publishes it to the live site.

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
- `src/portfolio.css` and `src/portfolioSections.css` style the header, introduction, and lower sections.
- `src/FloralStudy.js` and `src/floralStudy.css` render the interactive botanical study. The browser samples `public/assets/portfolio/floral-study.webp` for its raster, point, and contour views. The flower is an original image generated with built-in ImageGen from a brief for a silver-white Oriental lily and a curved bud, with crosshatched petals and stippling on black.

## Checks and preview

```sh
npm test -- --watchAll=false --runInBand
npm run build
```

To preview the production build with every floral operator, serve the build over HTTP (for example, `python3 -m http.server 8080 --directory build`) and open the local address. The site can also be previewed with `npm start`.

## GitHub Pages

The existing site at [darsanqi.com](https://darsanqi.com/) serves the root of the `gh-pages` branch. The repository stores the domain in `public/CNAME`. Pushing a source branch saves the draft on GitHub. Running `npm run deploy` builds the current checkout and publishes it to the live site.

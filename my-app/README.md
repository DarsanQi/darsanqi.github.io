# Darsan Qi’s portfolio

The portfolio runs locally with Node.js and npm. From this directory, run:

```sh
npm ci
npm start
```

## Editing the draft

- `src/portfolioData.js` contains the projects, work history, and university roles. The projects view lists all hardware projects first, followed by software projects.
- `public/assets/portfolio/` holds the project images. Each project’s `image` field matches its WebP filename without the extension.
- `src/App.js` handles the three section links and their hash URLs. The landing page fits the viewport. The introductory bio appears beside the crown on desktop and below it on phones. Each section opens separately and its content scrolls as needed.
- `src/portfolio.css` styles the landing page and navigation. `src/portfolioSections.css` styles the three inner views.
- `src/asciiCrown.js` controls the bobbing motion, lighting, and character palette. `src/CrownViewer.js` draws its rows on the canvas. Click or tap the artwork to pause and resume it. Visitors who prefer reduced motion first see a stationary crown. The mesh and static ASCII artwork are in `public/assets/crown/`.
- The editable source is `../designs/geometric-crown/Geometric Crown.blend`. With Blender 5.1 on your PATH, run the following from `my-app` after a geometry edit to refresh the mesh.

```sh
blender -b "../designs/geometric-crown/Geometric Crown.blend" --python-exit-code 1 --python ../designs/geometric-crown/export_mesh.py
```

## Checks and preview

```sh
npm test -- --watchAll=false --runInBand
npm run build
```

To preview the production build with the floating crown, serve the build over HTTP (for example, `python3 -m http.server 8080 --directory build`) and open the local address. The site can also be previewed with `npm start`.

## GitHub Pages

The existing site at [darsanqi.com](https://darsanqi.com/) serves the root of the `gh-pages` branch. The repository stores the domain in `public/CNAME`. Pushing a source branch saves the draft on GitHub. Running `npm run deploy` builds the current checkout and publishes it to the live site.

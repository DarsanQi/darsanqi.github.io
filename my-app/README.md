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
- `src/CrownViewer.js` renders the Blender crown in WebGL. Visitors can pause the turntable or drag the model. The viewer starts paused for reduced-motion preferences. The mesh, still, and video fallback are in `public/assets/crown/`.
- The editable source is `../designs/geometric-crown/Geometric Crown.blend`. With Blender 5.1 on your PATH, run the following from `my-app` after a geometry edit to refresh the interactive mesh. The WebP still and MP4 turntable are separate renders of the same design.

```sh
blender -b "../designs/geometric-crown/Geometric Crown.blend" --python-exit-code 1 --python ../designs/geometric-crown/export_mesh.py
```

## Checks and preview

```sh
npm test -- --watchAll=false --runInBand
npm run build
```

To preview the production build with the rotating crown, serve the build over HTTP (for example, `python3 -m http.server 8080 --directory build`) and open the local address. The site can also be previewed with `npm start`.

## GitHub Pages

The existing site at [darsanqi.com](https://darsanqi.com/) serves the root of the `gh-pages` branch. The repository stores the domain in `public/CNAME`. Pushing a source branch saves the draft on GitHub. Running `npm run deploy` builds the current checkout and publishes it to the live site.

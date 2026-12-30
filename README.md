# Ramcharan Maram — Portfolio

React and Vite portfolio with a procedural Three.js eclipse, custom GLSL shaders, six draggable project models, GSAP motion and Lenis scrolling.

## Local development

Use Node.js 24 and run `npm ci`, then `npm run dev`. Vite prints the local URL.
Run `npm run build` for static output in `dist/` and `npm run preview` to serve that build.

## Content

Edit project entries in `src/projects.js`. The six interactive examples in `src/demos/` run locally in the browser using sample inputs. They do not require backend credentials or call private project services. Run `npm test` to check the demo logic. Benchmark lines in the gallery describe separate project tests. Confirm permission for the company prototype before publishing. Biography and social links also live in `src/main.jsx`. The 3D geometry and shaders are in `src/scene.js`.

[Existing Vercel site](https://ramcharan-portifolio-github-io.vercel.app/)

## Project links and evidence

Use `#work/finrag` to select a project and `#demo/finrag` to open its demo directly. The other project slugs are defined in `src/demos/routes.mjs`. The demo inputs and scores last only for the current demo session.

The reports in `public/results/` contain sanitized output from local project runs. When changing a benchmark, refresh the matching gallery metric, report and regression test together. The reports describe individual runs on a single machine.

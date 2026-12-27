# Maqam home page (v1)

Static HTML, Tailwind CSS v4, GSAP and Lenis, built with Vite.

    npm install
    npm run dev      # local server
    npm run build    # output in dist/

| File | Holds |
|---|---|
| `index.html` | All page content, including the eight homes |
| `src/style.css` | Colour, font and breakpoint tokens |
| `src/main.js` | Motion, smooth scroll, search filters, rentals rail, FAQ, form check |
| `public/images` | Renders taken from the design board |

Not wired yet: the contact form sends nothing, saved homes are forgotten on reload,
and the social, Privacy and Terms links point to the top of the page.

Pushing to `main` publishes the site to GitHub Pages (`.github/workflows/deploy.yml`).

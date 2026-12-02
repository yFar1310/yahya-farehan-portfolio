# Design and interaction system

The portfolio uses an editorial layout: warm ivory, ink, a muted blue accent and generous space. The light theme is the default; explicit light/dark choices persist. Manrope supports reading and interface controls; Georgia provides restrained editorial contrast. No ambient animation, custom cursor or decorative dashboard is needed.

Content aligns to a 1200px maximum width with 24–64px responsive gutters. A numbered section marker, fine rules, large headings and smaller context labels create hierarchy. Mobile collapses grids into a single readable column, with 44px controls and no hover-dependent information.

Tokens live in `src/app/globals.css`. Use semantic tokens for surfaces, text, rules and accents. Buttons have square, subtly softened corners. Focus uses a visible offset outline. Reduced motion disables smooth scrolling and optional transitions.

Navigation uses real fragment links, preserving deep links and history. Project cards have explicit links to static case studies. Language preference uses a shared hydration-safe store; the HTML document language follows the visible content. French remains the prerendered language, so English content has client-side SEO limitations. Project routes preserve the same preference.

The portrait is the supplied, unretouched photograph, resized to WebP without facial modification. Project artwork consists of clearly identified conceptual diagrams, not fabricated product screenshots. The optional COBE globe supplements an always-visible text journey.

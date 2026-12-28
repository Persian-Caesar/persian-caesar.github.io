Persian Caesar — SEO & Team updates (2026-12-28)

Changes:
1. Timeline 2026 now correctly states Ali Taghizadeh & Zahra Salmanzadeh joined as core frontend developers.
2. Team section loads ONLY the three core members (Sobhan-SRZA, Ali Taghizadeh, Zahra Salmanzadeh). No other GitHub public members are loaded.
3. Full structured data (JSON-LD) for all featured open-source projects and client projects.
4. New SEO files: robots.txt, humans.txt, llms.txt, site.webmanifest, security.txt

Deploy structure:
  index.html          → root
  index.js            → assets/index.js  (or keep path as in HTML)
  index.css           → assets/index.css
  robots.txt          → root
  sitemap.xml         → root
  humans.txt          → root
  llms.txt            → root
  site.webmanifest    → root
  security.txt        → root
  CNAME               → root (persiancaesar.ir)

HTML expects:
  /assets/index.js
  /assets/index.css
  /assets/favicon.ico (still missing — add separately)

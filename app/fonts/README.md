# Self-hosted fonts

These files are shipped with the repo instead of fetched by `next/font/google`
at build time. `next/font/google` makes a network request to
fonts.googleapis.com during the build and does not retry; when that request
fails the build fails outright ("An error occurred in `next/font`"). Keeping
the files here takes the network out of the build.

| File | Family | Axis | Source |
| --- | --- | --- | --- |
| `Archivo-Variable-latin.woff2` | Archivo | `wght` 100–900 | Google Fonts, `latin` subset |
| `IBMPlexSans-latin-400-normal.woff2` | IBM Plex Sans | static, 400 | Fontsource 5.3.1, `latin` subset |
| `IBMPlexSans-latin-400-italic.woff2` | IBM Plex Sans, italic | static, 400 | Fontsource 5.3.1, `latin` subset |
| `IBMPlexSans-latin-500-normal.woff2` | IBM Plex Sans | static, 500 | Fontsource 5.3.1, `latin` subset |
| `IBMPlexSans-latin-600-normal.woff2` | IBM Plex Sans | static, 600 | Fontsource 5.3.1, `latin` subset |
| `JetBrainsMono-Variable-latin.woff2` | JetBrains Mono | `wght` 100–800 | Google Fonts, `latin` subset |

IBM Plex Sans replaced Inter as the text face. It is static: one file per
weight, and only the weights the stylesheet uses (400, 500, 600, and a 400
italic so emphasis is drawn rather than slanted). `app/layout.tsx` registers
the four under one family.

Archivo and JetBrains Mono are variable fonts, so one file covers every
weight `app/globals.css` asks for. The `latin` subset covers U+0000–00FF,
which includes the accented characters in the patterns and the source list.
Glyphs outside it — the geometric shapes in the diagrams (U+25xx) and the
arrows `←` `→` — render from the system fallback, as they did before.

Archivo replaced Inter Tight as the display face. Its `latin` subset is four
codepoints narrower (U+02BB, U+0329, U+2002, U+200B); none is used anywhere in
the site, and all four would fall back rather than fail. Note that Archivo's
default instance is `wght` 600 where Inter Tight's was 400, which only matters
if a rule ever asks for the family without naming a weight.

## Licence

All three families are licensed under the SIL Open Font License, Version 1.1:

- Archivo — Copyright (c) Omnibus-Type
- IBM Plex Sans — Copyright © 2017 IBM Corp.
- JetBrains Mono — Copyright (c) JetBrains s.r.o.

The licence text is at <https://openfontlicense.org/open-font-license-official-text/>.
The OFL permits bundling and redistribution with a work; it does not require
the work itself to carry the same licence, so the site's own CC BY terms are
unaffected.

## Updating

Refetch Archivo or JetBrains Mono from the Google Fonts CSS API with a browser
`User-Agent` (so it serves woff2), take the `src` URL under the `/* latin */`
comment, and replace the file:

    curl -A "<browser UA>" \
      "https://fonts.googleapis.com/css2?family=Archivo:wght@100..900&display=swap"

IBM Plex Sans comes from the `@fontsource/ibm-plex-sans` npm package: run
`npm pack @fontsource/ibm-plex-sans`, unpack it, and copy
`files/ibm-plex-sans-latin-{400,500,600}-normal.woff2` and
`files/ibm-plex-sans-latin-400-italic.woff2` over the files here.

To widen glyph coverage, add the matching `latin-ext` file with its own
`unicode-range` descriptor alongside the existing `@font-face`.

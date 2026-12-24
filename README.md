# Pageseason site

The public pages of the app: home, help and privacy. Plain HTML, one stylesheet and one small script. No build step, no
outside fonts, scripts, cookies or trackers.

| File | What |
|---|---|
| `index.html`, `support.html`, `privacy.html`, `404.html` | The pages |
| `site.css` | Everything visual. The part after `book:` colors the drawings |
| `book.js` | The sample season and its drawing. The geometry follows the app's |
| `llms.txt`, `robots.txt`, `sitemap.xml` | For search and other readers |
| `sample.first100` | The sample season for App Review |
| `img/app` | Pictures of the app. Refresh with `tools/pictures.sh <folder>`, which says where the folder comes from |
| `img/marks`, `img/day-37.svg`, `img/icon.svg`, `img/social.svg` | Made by `node tools/draw.js` |

## Check

    python3 tools/check.py

It reads every page and fails on a dead link, a missing picture or anchor, an outside file, a missing alt text, a long dash, an address
that doesn't match the rest, iPad, a second publisher or a missing sample.

## Things to change by hand

- **The address.** Every page, `sitemap.xml`, `robots.txt` and `llms.txt` use `https://jakeintech.github.io/pageseason-site/`. Replace it everywhere if the
  site moves, also the `<base>` in `404.html`. `robots.txt` only works at the top of a domain, so on a project page search engines ignore it.
- **The App Store link.** "Coming to the App Store" is a paragraph with the class `store`, at the top of the home page and at the foot of
  every page. Make it a link when there is one, and add `downloadUrl` to the structured data.
- **`img/social.png`** is `img/social.svg` at 1200 by 630, drawn on a Mac so that the slab type is there.
- **iPhone only.** Version 1 has no iPad layout, so no page says iPad, and the check fails if one does.
- **The publisher** is the name on the App Store account, in every footer, in the structured data on the home page and in the privacy policy.
- **`sample.first100`** is a finished sample season for App Review. It's a copy of `appstore/review/sample.first100` in the app's repo, byte for byte.
  The review notes point at it, so it has to stay at this address.
- **The date in the privacy policy** is the day the page is published. Change it, and `sitemap.xml`, if that isn't December 24, 2026.
- **The privacy page** has to match the app. Read it again when the app stores something new.

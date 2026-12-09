# Sunela – website for a fruit and vegetable distributor

A one-page website in seven languages for **Sunela**, a Polish fruit and vegetable distributor near Kalisz that delivers full pallets and full truckloads in Poland and across Europe. It went live in November 2026 and replaced the company's old Wix site.

**Live:** [sunela.pl](https://sunela.pl) · Polish, English, German, French, Spanish, Italian and Russian

![The first screen of sunela.pl on a computer](docs/desktop-hero.jpg)

## What the site does

- **Scroll-driven hero film.** An aerial film of the company's base plays as you scroll, and its place labels stay pinned to the ground. Smaller screens load a 1280 px copy.
- **Products on a 3D drum.** Thirteen product cards turn on a drum as you scroll. The front card has a button that starts an inquiry for that product.
- **Small scroll moments.** In one statement the words fill in as it crosses the screen, and one photo develops like a print.
- **Three-step inquiry form.** Products first, then date and quantity, then contact details. The form posts JSON to a small PHP mail script on the server (not part of this repository) and offers a ready e-mail if sending fails.
- **Motion you can stop.** Reduced-motion settings are respected, and a switch on the page stops every animation; the drum then becomes a grid.
- **Light and private.** No framework, no third-party scripts, no cookies and no trackers. Photos are WebP in several sizes (`srcset`), and the fonts are self-hosted Nunito subsets, Cyrillic included.
- **Ready for search and sharing.** Every language has its own canonical address and hreflang links, plus a sitemap, JSON-LD business data, Open Graph tags and a 404 page in three languages.
- **Server setup** in `.htaccess`: one HTTPS address, redirects from the old Wix pages, security headers, compression and caching rules.

![Products, why Sunela, how we work and the inquiry form](docs/desktop-sections.jpg)

![The site on a phone: start, products, how we work and the inquiry form](docs/mobile.jpg)

## Seven languages from one page

The Polish page, `sunela/index.html`, is the only source. `node i18n/build.mjs` generates the six other versions from one dictionary per language:

- `lib.mjs` walks the page and visits every text node and translatable attribute (`alt`, `aria-label`, `placeholder` and a few more), skipping scripts and styles.
- `build.mjs` puts in the translations. It also sets each version's language, canonical address, Open Graph URL, asset paths, language menus and privacy-policy link, and lists every Polish string that still has no translation. German pages put the German-speaking phone line first.
- `extract.mjs` lists all the strings to translate. `merge-lang.cjs` turns a numbered translation into a dictionary and checks that punctuation, non-breaking spaces and the highlighted hero word come through intact.

Text that the page script writes at runtime lives in a small table inside the script, one block per language.

![The first screen in Polish, English, German and Russian](docs/languages.jpg)

## Repository layout

```
sunela/                  the site as it is served: Polish at the root, /en/ /de/ /fr/ /es/ /it/ /ru/ generated
  index.html             the Polish page (HTML, CSS and JavaScript in one file)
  assets/                photos, the hero film, fonts and animation modules
  polityka-prywatnosci/  privacy policy
  404.html  .htaccess  robots.txt  sitemap.xml
i18n/                    the translation build and one dictionary per language
docs/                    screenshots for this README
```

## Running it locally

Requires Node.js 18 or newer.

```bash
npx serve sunela          # preview at http://localhost:3000
node i18n/build.mjs       # rebuild the six translations after editing the Polish page
```

The inquiry form needs the PHP script on the live server, so locally it falls back to the ready e-mail.

## How it was made

I ran the project for Sunela. I set the direction, made the design decisions with the client over five review rounds, and launched the site: I moved the domain from Wix and handled DNS, SSL, hosting and deployment. The code was written with Claude Code, an AI coding assistant, under my direction. Several scene images and the hero film were generated with AI from the company's own photos, so they show the real hall and trucks.

## Credits and rights

- The animation modules in `sunela/assets/moments/` come from [taste-skill](https://github.com/Leonxlnx/taste-skill) by Leonxlnx, under the MIT license (see `LICENSE` in that folder).
- Font: [Nunito](https://github.com/googlefonts/nunito) by the Nunito Project Authors, SIL Open Font License 1.1.
- Photos, the film, texts and the Sunela brand belong to SUNELA Sp. z o.o. This repository is a portfolio piece published with the company's permission. It has no open-source license, so its content may not be reused.

## Author

Patryk Kowalczyk, Graphic Designer and Web & AI Developer, Wrocław.
[LinkedIn](https://www.linkedin.com/in/patryk-kowalczyk-it/) · [Behance](https://www.behance.net/patrykdesign) · [GitHub](https://github.com/patrykkow)

# ATOM sajt

Sajt udruženja ATOM (Akademija za tehnološko obrazovanje i multidisciplinarni razvoj), napravljen u [Astru](https://astro.build).

## Kako pokrenuti na svom računaru

Potreban je Node.js 22.23 ili noviji.

```sh
npm install      # jednom, instalira sve potrebno
npm run dev      # pokreće sajt na http://localhost:4321
npm run build    # pravi gotov sajt u folderu dist/ (mora da prođe pre svakog PR-a)
```

## Gde je šta

| Šta menjaš | Gde |
| --- | --- |
| Svi tekstovi sajta (srpski) | `src/i18n/sr.ts` |
| Svi tekstovi sajta (engleski) | `src/i18n/en.ts` (isti ključevi kao u sr.ts) |
| Vesti | `src/content/vesti/sr/` i `src/content/vesti/en/` (isti naziv fajla = ista vest) |
| Izgled stranica | `src/views/` |
| Delovi koji se ponavljaju (zaglavlje, podnožje, kartice) | `src/components/` |
| Boje, tamna i svetla tema | `src/styles/global.css` |
| Slike | `src/assets/` |

Jezik: sajt sam bira srpski ili engleski po jeziku pregledača; izbor preko dugmeta SR/EN se pamti.
Tema: podrazumevana je tamna; izbor preko dugmeta se pamti.

## Pravila za Git

- `main` je živi sajt. Niko ne radi direktno na njemu.
- Svaka izmena ide na posebnu granu (npr. `feat/stranica-proton`, `fix/meni-telefon`), pa kroz pull request.
- PR se spaja tek kad `npm run build` prođe i kad ga odobri Kosta.

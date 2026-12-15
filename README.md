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
| Vesti (jedan članak = jedan fajl) | `src/content/vesti/` |
| Radionice i predavanja | `src/data/projekti.ts` |
| PROTON i ATOMCast kartice | `src/components/Projekti.astro` |
| Misija i vizija | `src/components/Misija.astro` |
| Meni u zaglavlju | `src/components/Header.astro` |
| Boje i fontovi | `src/styles/global.css` |
| Slike | `src/assets/` |

## Pravila za Git

- `main` je živi sajt. Niko ne radi direktno na njemu.
- Svaka izmena ide na posebnu granu (npr. `feat/stranica-proton`, `fix/meni-telefon`), pa kroz pull request.
- PR se spaja tek kad `npm run build` prođe i kad ga odobri Kosta.

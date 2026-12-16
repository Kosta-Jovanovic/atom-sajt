# Otvoreni poziv za operativni tim

Sve što se menja za poziv je u ovom folderu:

- `podesavanja.json`
  - `otvoren`: `true` dok traje poziv, `false` kad se zatvori. Kad je `false`, traka na vrhu i sekcija na Početnoj nestaju, a stranica /pridruzi-se/operativni-tim/ ostaje sa porukom da je poziv zatvoren.
  - `objavaOd`: trenutak od kog se poziv vidi na sajtu, npr. `2026-12-21T00:00:00+01:00` (ponoć po beogradskom vremenu). Do tada Worker (`worker/index.js`) sklanja traku, stavku „Pridruži se“ u meniju, sekciju na Početnoj i link u podnožju, a stranica poziva vraća 404. Kad vreme prođe, sve se pojavi samo, bez novog builda. Prazno = vidi se odmah.
  - `formular`: link zvaničnog formulara za prijavu. Sva dugmad „Prijavi se“ vode ovde. Dok je prazan, dugmad otvaraju mejl na `rezervniKontakt`.
  - `rok`: datum zatvaranja prijava u obliku `2027-01-31`, ili prazno ako rok nije određen.
- `sr.json` i `en.json`: svi tekstovi (traka, sekcija na Početnoj, stranica, oblasti, inicijative, česta pitanja).

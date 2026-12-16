---
naslov: "Uvod u MQ-135"
datum: 2025-11-26T16:56:58
kratakOpis: "Kako analogni senzor MQ-135 prati kvalitet vazduha, šta može da detektuje i kako ga koristiti u meteo stanici."
kategorija: tutorijal
serija: meteo-stanica
redosled: 4
slika: ../../../assets/tut-mq135.jpg
slikaAlt: "MQ-135 senzori kvaliteta vazduha"
---

## MQ-135: princip rada, karakteristike, ograničenja i praktična primena

MQ-135 je analogni senzor kvaliteta vazduha razvijen za detekciju širokog spektra gasova, uključujući amonijak (NH₃), benzen, toluen, dim cigareta, isparenja alkohola, ugljen-monoksid, kao i promene u koncentraciji CO₂. Zbog robusne konstrukcije, niske cene i jednostavnosti upotrebe, MQ-135 je postao jedan od najčešće korišćenih senzora u DIY projektima, meteo stanicama, IoT uređajima, školskim laboratorijama i sistemima za praćenje kvaliteta vazduha.

Za razliku od digitalnih MEMS senzora koji daju precizne i kalibrisane vrednosti, MQ-135 je **poluprovodnički senzor** zasnovan na metal-oksidnoj tehnologiji (MOS, Metal Oxide Semiconductor). To znači da ne meri gasove direktno u ppm, već preko promene električnog otpora u zavisnosti od prisustva gasova u okolini. Time daje „relativni“ kvalitet vazduha: omogućava praćenje trendova i poređenje stanja okoline, ali ne i laboratorijski precizna očitavanja bez dodatne kalibracije.

## 1. Princip rada: kako MQ-135 detektuje gasove?

U srcu MQ-135 senzora nalazi se porozni sloj **SnO₂ (kalaj-oksida)**, materijala čija se električna otpornost menja u prisustvu određenih gasova. U mirnom, čistom vazduhu SnO₂ ima visoku otpornost. Kada su prisutni gasovi kao što su amonijak, benzen ili isparenja organskih materija, molekuli gasova reaguju na površini materijala i **smanjuju njegovu otpornost**.

Ključni elementi unutrašnje strukture senzora:

### 1.1. Grejač

MQ-135 ima mali grejač koji podiže temperaturu detekcione komore na 200 do 400 °C. Ova temperatura omogućava da SnO₂ efikasno reaguje sa gasovima.

### 1.2. Detekcioni sloj SnO₂

Gasovi menjaju provodnost sloja tako što reaguju sa molekulima kiseonika adsorbovanim na njegovoj površini.

### 1.3. Merenje promene otpornosti

Otpornost senzora pada kako se povećava koncentracija gasova, a ta promena se meri u spoljašnjem kolu.

### 1.4. Analogni izlaz

Senzor ne daje digitalnu vrednost: izlaz je **analogni napon** koji Arduino čita preko ADC-a. Što je više zagađujućih materija u vazduhu, **napon je veći**.

## 2. Šta MQ-135 može da detektuje?

MQ-135 reaguje na više gasova:

- NH₃ (amonijak);
- NOx (azotne okside);
- CO₂ (relativne promene);
- benzen, toluen i druge isparljive organske materije (VOC);
- dim cigareta;
- isparenja alkohola;
- organska jedinjenja iz boja, lepkova i hemikalija.

Ipak, veoma je važno znati da MQ-135 ne daje ppm direktno, bez prilagođene, empirijske kalibracije.

## 3. Električne karakteristike

Tipične karakteristike:

- **napajanje:** 5V;
- **potrošnja:** oko 150 do 180 mA, zbog grejača;
- **vreme stabilizacije:** 20 do 60 sekundi;
- **vreme kalibracije:** 24 do 48 sati za industrijsku primenu;
- **analogni izlaz:** od 0 do 5V, u zavisnosti od koncentracije gasova;
- **radna temperatura:** od 10 do 50 °C;
- **relativna vlažnost:** od 30 do 90% RH.

MQ senzori troše više energije zbog grejača, što je važno za projekte koji rade na bateriju.

## 4. Pinovi modula

Standardni MQ-135 modul obično ima 4 pina:

- **VCC** na 5V;
- **GND** na GND;
- **AO**, analogni izlaz (ide na Arduino A0);
- **DO**, digitalni izlaz (prag se podešava malim potenciometrom).

Preko DO pina može se detektovati prekoračenje granice (kao alarm), ali se u meteo stanici koristi **isključivo AO izlaz**, jer daje pun opseg podataka.

## 5. Kako se koristi u meteo stanicama?

MQ-135 se koristi kao **pokazatelj kvaliteta vazduha**, ne kao precizan instrument. U malim meteo stanicama njegova uloga je da:

- otkrije prisustvo zagađujućih materija;
- reaguje na isparljive organske gasove;
- prati dugoročne trendove;
- ukaže na lošu ventilaciju;
- posredno detektuje povećanje CO₂.

Za edukativne projekte ovo je idealno rešenje, jer omogućava praktičan prikaz promena u životnom okruženju. MQ-135 ne zamenjuje specijalizovane VOC ili CO₂ senzore, ali daje vrlo korisnu „opštu sliku“.

## 6. Očitavanje preko Arduino ADC-a

Arduino Uno ima 10-bitni ADC, što znači da `analogRead()` vraća vrednost od 0 do 1023.

Okvirni odnosi:

- **od 0 do 200:** čist vazduh;
- **od 200 do 400:** normalno;
- **od 400 do 700:** umereno zagađenje;
- **od 700 do 1023:** loš kvalitet vazduha.

Ove vrednosti nisu apsolutne koncentracije gasova, već „relativna skala“ kvaliteta vazduha.

## 7. Gde i kako postaviti senzor

MQ-135 treba postaviti:

- u provetren prostor;
- daleko od direktnih izvora toplote;
- dalje od Arduina (mikrokontroleri stvaraju toplotu);
- van direktne sunčeve svetlosti;
- stabilno i vertikalno.

Zbog grejača, senzor i sam proizvodi malo toplote, što je normalno.

## 8. Kalibracija senzora

### 8.1. Softverska kalibracija

Kalibracija u projektima sa Arduinom obično znači:

- zabeležiti vrednost u „čistom vazduhu“;
- postaviti je kao referentnu;
- sve ostalo posmatrati kao odstupanje.

Na primer, ako senzor u čistom vazduhu pokazuje oko 100 do 150, onda sve preko 300 označava lošiji vazduh.

### 8.2. Profesionalna kalibracija (ppm)

Za laboratorijsku primenu potrebno je:

- izlaganje kontrolisanim koncentracijama gasova;
- modelovanje krivih iz tehničke dokumentacije (datasheet);
- matematička regresija odnosa RS/R0.

Ovo je složeno i ne radi se za edukativne meteo stanice.

## 9. Prednosti MQ-135 senzora

- širok opseg detekcije;
- reaguje na mnoge štetne gasove;
- veoma jeftin;
- jednostavan za korišćenje;
- brzo reaguje na promene;
- dobro radi za praćenje trendova;
- može da detektuje VOC, amonijak, benzen i isparenja;
- idealan za edukaciju i IoT projekte.

## 10. Ograničenja MQ-135

- nije precizan bez kalibracije;
- osetljiv je na temperaturu i vlažnost;
- grejač troši mnogo energije;
- ne daje ppm direktno;
- zahteva stabilno napajanje;
- vrednosti mogu varirati od primerka do primerka.

## 11. Tipične greške korisnika

### „Senzor ništa ne meri“

- nije zagrejan;
- uključen je prekratko;
- koristi se pogrešan analogni pin.

### „Očitavanja nenormalno skaču“

- duge žice;
- šum u napajanju;
- loša masa;
- senzor je preblizu izvoru toplote.

### „Stalno daje previsoke vrednosti“

- pogrešno je postavljen;
- u okolini ima mnogo isparenja (boja, lepak, parfemi);
- direktno je izložen sunčevoj svetlosti.

## Primer koda 1: minimalni primer

```cpp
int mq = A0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int value = analogRead(mq);
  Serial.println(value);
  delay(1000);
}
```

## Primer koda 2: tumačenje kvaliteta vazduha

```cpp
int mq = A0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int v = analogRead(mq);

  Serial.print("AQ Value: ");
  Serial.print(v);
  Serial.print(" | Status: ");

  if (v < 200) Serial.println("Clean air");
  else if (v < 400) Serial.println("Normal");
  else if (v < 700) Serial.println("Polluted");
  else Serial.println("Very polluted");

  delay(1500);
}
```

## Zaključak

MQ-135 je odličan, pristupačan i praktičan senzor za praćenje kvaliteta vazduha u edukativnim projektima, IoT sistemima i manjim meteo stanicama. Iako nije laboratorijski instrument, veoma dobro prikazuje relativne promene kvaliteta vazduha i reaguje na različite zagađujuće materije. Zahteva minimum elektronike, stabilno napajanje i jednostavan Arduino kod, što ga čini jednim od najboljih senzora za početak rada u oblasti praćenja vazduha i okoline.

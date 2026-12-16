---
naslov: "Uvod u MQ-135"
datum: 2025-11-26T16:56:58
kratakOpis: "Nos meteo stanice: kako MQ-135 oseća gasove u vazduhu, zašto mora da se zagreje, kako ga kalibrisati i kako od sirovog broja napraviti pošten indeks kvaliteta vazduha."
kategorija: tutorijal
serija: meteo-stanica
redosled: 4
slika: ../../../assets/tut-mq135.png
slikaAlt: "MQ-135 senzori kvaliteta vazduha"
---

Temperatura, vlažnost i pritisak govore kakvo je vreme. MQ-135 govori nešto drugo: **koliko je vazduh čist**. Reaguje na dim, izduvne gasove, isparenja alkohola i rastvarača, amonijak i ugljen-dioksid koji izdišemo. Zatvori prozor u sobi punoj ljudi i gledaj kako mu raste broj.

Ovo je senzor koji se najlakše poveže, a najteže pravilno razume. Zato u ovom koraku idemo polako: šta zaista meri, šta **ne može** da izmeri, kako ga kalibrisati, i kako napraviti indeks kvaliteta vazduha koji ne laže.

## Šta ti treba

- Arduino Uno;
- MQ-135 modul (pločica sa senzorom u metalnoj mrežici i četiri pina);
- tri žice;
- strpljenje: senzor pre prve upotrebe treba da radi najmanje 24 sata.

## Kako radi: senzor sa grejačem

Unutar metalne mrežice nalazi se mala keramička cevčica presvučena slojem **kalaj-dioksida** (SnO₂). Kroz cevčicu prolazi žica grejača koja je drži na nekoliko stotina stepeni.

Na toj temperaturi se na površini sloja vezuje kiseonik iz vazduha i „zarobljava“ slobodne elektrone, pa sloj slabo provodi struju: **otpor je visok**. Kada naiđe gas koji reaguje sa tim kiseonikom (dim, alkohol, amonijak), kiseonik se oslobađa, elektroni se vraćaju u sloj i **otpor pada**. Što je više gasa, to je otpor manji.

Modul taj otpor pretvara u napon: senzor i jedan otpornik na pločici (zovemo ga **R<sub>L</sub>**) čine delitelj napona. Manji otpor senzora znači veći napon na izlazu, i taj napon Arduino čita na analognom pinu.

Iz toga slede tri stvari koje moraš da znaš:

1. **Grejač troši struju**, oko 150 mA na 5 V. To je više od svih ostalih delova stanice zajedno, i senzor je na dodir vruć. To je normalno.
2. **Bez zagrevanja nema tačnog merenja.** Dok se grejač ne stabilizuje, otpor „luta“. Novi senzor traži 24 do 48 sati neprekidnog rada (*burn-in*), a posle toga nekoliko minuta zagrevanja pri svakom uključenju.
3. **Senzor ne zna koji gas meri.** Vidi samo „nešto je smanjilo moj otpor“. Ne može da razlikuje dim od parfema.

## Šta MQ-135 može, a šta ne može

| Može | Ne može |
| --- | --- |
| da primeti da se vazduh pogoršava ili popravlja | da izmeri tačnu koncentraciju jednog gasa |
| da reaguje na dim, alkohol, amonijak, benzen, NOx | da razlikuje jedan gas od drugog |
| da pokaže kada treba provetriti sobu | da zameni pravi CO₂ senzor (NDIR) |
| da prati trend tokom dana | da meri čestice prašine (PM2.5, PM10) |

> **Zapamti:** podatak o zagađenju koji čuješ u vestima („PM2.5 je 80 µg/m³“) odnosi se na **čestice**, a ne na gasove. MQ-135 njih ne vidi. Za čestice postoje posebni optički senzori, na primer iz serije PMS ili SDS. Naš indeks govori o gasovima i isparenjima, i to ćemo tako i nazvati.

## Specifikacije

| Parametar | Vrednost |
| --- | --- |
| Napajanje grejača | 5,0 V ±0,1 V |
| Struja grejača | oko 150 mA |
| Opseg detekcije | oko 10 do 1000 ppm (amonijak, benzen, alkohol) |
| Prvo zagrevanje (burn-in) | najmanje 24 sata |
| Zagrevanje pri uključenju | nekoliko minuta |
| Izlazi modula | AO (analogni), DO (digitalni prag) |
| Radna temperatura | −10 do 45 °C |

## Povezivanje

![Šema: Arduino 5V na VCC, A0 na AO, GND na GND modula MQ-135](/tutorijali/sheme/mq135.svg)

*MQ-135 na Arduinu: analogni izlaz na A0, pin DO ostaje slobodan.*

| MQ-135 modul | Arduino Uno | Boja žice |
| --- | --- | --- |
| VCC | 5V | crvena |
| GND | GND | crna ili siva |
| AO (A0) | A0 | žuta |
| DO (D0) | ne povezuje se | |

Izlaz **DO** je jednostavan prekidač: kad vazduh pređe prag koji podesiš malim trimerom na pločici, pin pređe sa 5 V na 0 V i upali se LED na modulu. Korisno za alarm bez mikrokontrolera, ali mi hoćemo ceo opseg, pa koristimo **AO**.

> **Pažnja:** 150 mA za grejač je u redu dok je Arduino na USB-u ili adapteru. Ali kada se na istu stanicu doda SIM800L, ukupna potrošnja raste, pa i zbog toga GSM modul u sledećem koraku dobija svoje napajanje.

## Kod 1: sirovo očitavanje

Prvo da vidimo da senzor živi. Ovaj kod ispisuje sirovu vrednost sa A0, od 0 do 1023.

```cpp
const uint8_t MQ_PIN = A0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int sirovo = analogRead(MQ_PIN);
  float napon = sirovo * (5.0 / 1023.0);

  Serial.print(F("Sirovo: "));
  Serial.print(sirovo);
  Serial.print(F("   Napon: "));
  Serial.print(napon, 2);
  Serial.println(F(" V"));
  delay(1000);
}
```

Otvori **Serial Plotter** i posmatraj krivu. U prvim minutima vrednost će jako da se menja, a zatim polako da se smiri. To je zagrevanje. Kad se smiri, približi senzoru otvorenu flašicu sa alkoholom za dezinfekciju (ne previše blizu) i gledaj kako kriva skače.

## Zašto sirovi broj nije dovoljan

Svaki MQ-135 je malo drugačiji. Isti vazduh jednom senzoru daje 180, a drugom 320. Zato se sirov broj ne može prevesti u „dobar“ ili „loš“ vazduh za sve senzore istom tabelom, kao što to rade mnogi tutorijali na internetu.

Pravilan put je ovaj:

1. Iz napona izračunaj **otpor senzora R<sub>S</sub>**.
2. Jednom, u čistom vazduhu, zapamti taj otpor kao **osnovu R<sub>0</sub>**. To je kalibracija.
3. Nadalje posmatraj **odnos R<sub>S</sub> / R<sub>0</sub>**. Odnos 1 znači „kao svež vazduh“, a što je manji, to je u vazduhu više gasova.

Otpor senzora dobijamo iz formule za delitelj napona:

```cpp
// RL: otpornik na pločici modula (najčešće 1 kΩ ili 10 kΩ)
float rs = RL * (1023.0 / sirovo - 1.0);
```

Lepa stvar kod odnosa R<sub>S</sub> / R<sub>0</sub> je što **ne zavisi od tačne vrednosti R<sub>L</sub>**. Dok god je ista vrednost korišćena i pri kalibraciji i pri merenju, ona se u odnosu skrati. Zato ne moraš da tražiš sićušni otpornik na pločici.

## Kod 2: kalibrisan indeks kvaliteta vazduha

Ovo je kod koji ide u stanicu. On:

- čeka da se grejač zagreje pre nego što prijavi bilo kakav rezultat;
- svako merenje pravi kao **prosek od 32 očitavanja**, što uklanja šum;
- kalibriše se jednim slovom u serijskom monitoru i **pamti kalibraciju u EEPROM**, pa je ne gubi kad se isključi struja;
- daje odnos R<sub>S</sub> / R<sub>0</sub>, indeks od 0 do 100 i opis.

```cpp
#include <EEPROM.h>

const uint8_t MQ_PIN = A0;
const float RL = 10.0;                              // kΩ, bilo koja stalna vrednost
const unsigned long ZAGREVANJE_MS = 3UL * 60 * 1000; // 3 minuta
const unsigned long INTERVAL_MS = 5000;
const uint32_t POTPIS = 0xA7041355;                 // znak da je kalibracija upisana

struct Kalibracija {
  uint32_t potpis;
  float r0;
};

float r0 = NAN;
unsigned long poslednjeMerenje = 0;

float citajRs() {
  long zbir = 0;
  for (uint8_t i = 0; i < 32; i++) {
    zbir += analogRead(MQ_PIN);
    delay(2);
  }
  float sirovo = zbir / 32.0;
  if (sirovo < 1) sirovo = 1; // zaštita od deljenja nulom
  return RL * (1023.0 / sirovo - 1.0);
}

void ucitajKalibraciju() {
  Kalibracija k;
  EEPROM.get(0, k);
  if (k.potpis == POTPIS && k.r0 > 0) r0 = k.r0;
}

void kalibrisi() {
  float zbir = 0;
  for (uint8_t i = 0; i < 10; i++) { zbir += citajRs(); delay(200); }
  r0 = zbir / 10.0;
  Kalibracija k = { POTPIS, r0 };
  EEPROM.put(0, k);
  Serial.print(F("Kalibrisano. R0 = "));
  Serial.print(r0, 2);
  Serial.println(F(" kΩ (sačuvano)"));
}

// 100 = kao svež vazduh pri kalibraciji, 0 = vrlo zagađeno
int indeks(float odnos) {
  float x = (odnos - 0.3) / (1.0 - 0.3) * 100.0;
  return constrain((int)x, 0, 100);
}

const __FlashStringHelper* opis(int i) {
  if (i >= 80) return F("odličan");
  if (i >= 60) return F("dobar");
  if (i >= 40) return F("umeren, provetri");
  if (i >= 20) return F("loš");
  return F("vrlo loš");
}

void setup() {
  Serial.begin(9600);
  ucitajKalibraciju();
  Serial.println(F("MQ-135. Pošalji 'k' u čistom vazduhu za kalibraciju."));
  if (isnan(r0)) Serial.println(F("Kalibracija još nije urađena."));
}

void loop() {
  if (Serial.available() && Serial.read() == 'k') {
    if (millis() < ZAGREVANJE_MS) Serial.println(F("Sačekaj kraj zagrevanja."));
    else kalibrisi();
  }

  unsigned long sada = millis();
  if (sada - poslednjeMerenje < INTERVAL_MS) return;
  poslednjeMerenje = sada;

  if (sada < ZAGREVANJE_MS) {
    Serial.print(F("Zagrevanje... još "));
    Serial.print((ZAGREVANJE_MS - sada) / 1000);
    Serial.println(F(" s"));
    return;
  }

  float rs = citajRs();
  Serial.print(F("Rs: ")); Serial.print(rs, 2); Serial.print(F(" kΩ"));

  if (isnan(r0)) { Serial.println(F(" | nije kalibrisan")); return; }

  float odnos = rs / r0;
  int i = indeks(odnos);
  Serial.print(F(" | Rs/R0: ")); Serial.print(odnos, 2);
  Serial.print(F(" | indeks: ")); Serial.print(i);
  Serial.print(F("/100, ")); Serial.println(opis(i));
}
```

### Kako se kalibriše

1. Ostavi novi senzor da radi bez prekida 24 sata (ovo se radi samo jednom).
2. Iznesi stanicu napolje ili na otvoren prozor, daleko od saobraćaja, dima i kuhinje.
3. Sačekaj da prođe zagrevanje i da se R<sub>S</sub> smiri.
4. U serijskom monitoru pošalji slovo `k`.

Od tog trenutka indeks 100 znači „kao vazduh napolju u trenutku kalibracije“. Kalibraciju ponovi ako premestiš senzor u drugi grad ili posle nekoliko meseci, jer se sloj SnO₂ polako menja.

> **Savet:** podela indeksa na „odličan“, „dobar“ i ostale je **naša**, napravljena da bude korisna u sobi i učionici. To nije zvanični indeks kvaliteta vazduha (AQI) iz vesti, koji se računa iz čestica i nekoliko izmerenih gasova. Kad rezultate pokazuješ drugima, nazovi ga pošteno: indeks gasova i isparenja.

## Uticaj temperature i vlažnosti

Otpor sloja SnO₂ zavisi i od temperature i vlažnosti: u hladnom i suvom vazduhu je veći, u toplom i vlažnom manji. Zato isti vazduh izmeren ujutru i popodne može dati malo različit indeks. Za školski projekat to se prihvata, a ako želiš da odeš korak dalje, upravo zato stanica već ima DHT11: možeš beležiti indeks zajedno sa temperaturom i vlažnošću i posmatrati kako se menjaju zajedno.

## Gde postaviti senzor

- **Ne zatvaraj ga.** Senzor mora da „diše“; u kućištu ide uz otvore za vazduh.
- **Ne stavljaj ga ispod DHT11 i BMP280.** Grejač zagreva vazduh koji se diže, pa bi ti pokvario merenje temperature. MQ-135 ide iznad ili sa strane, sa razmakom.
- **Ne direktno na kišu i kondenzaciju.** Voda na mrežici daje lažne skokove.
- **Ne blizu izvora koji ne želiš da meriš:** šporet, aspirator, izduvni gas.

## Kad nešto ne radi

| Šta vidiš | Verovatan uzrok | Rešenje |
| --- | --- | --- |
| Uvek 0 ili uvek 1023 | AO nije povezan ili je VCC na 3,3 V | AO na A0, VCC na 5V |
| Vrednost stalno raste ili pada | senzor se još zagreva | sačekaj; nov senzor 24 sata |
| Velika razlika od dana do dana | temperatura, vlažnost, nova lokacija | ponovi kalibraciju na istom mestu |
| Indeks stalno 100 ili veći od očekivanog | kalibrisano u zagađenom vazduhu | ponovi kalibraciju napolju |
| Arduino se resetuje | slab USB port, grejač vuče struju | napajanje preko adaptera |

## Šta smo naučili

- MQ-135 meri gasove preko otpora zagrejanog sloja SnO₂; više gasa znači manji otpor.
- Mora da se zagreje i ne razlikuje jedan gas od drugog.
- Pravi pristup je odnos R<sub>S</sub> / R<sub>0</sub> posle kalibracije u čistom vazduhu, a ne sirov broj.
- Kalibracija se pamti u EEPROM, pa preživi gašenje.

Stanica sada meri četiri stvari. U sledećem koraku joj dajemo glas: **SIM800L**, modul koji rezultate šalje SMS porukom bilo gde u zemlji.

---
naslov: "Uvod u BMP280"
datum: 2025-11-26T16:41:37
kratakOpis: "Senzor koji oseća težinu vazduha: kako BMP280 meri pritisak, kako ga povezati preko I2C, kako dobiti pritisak kao u vremenskoj prognozi i kako iz njega predvideti promenu vremena."
kategorija: tutorijal
serija: meteo-stanica
redosled: 3
slika: ../../../assets/tut-bmp280.png
slikaAlt: "BMP280 senzori"
---

Iznad svakog kvadratnog centimetra tvoje kože nalazi se stub vazduha visok stotinama kilometara, i on je težak oko jednog kilograma. Ta težina je **vazdušni pritisak**, i ona se stalno menja: kad dolazi lepo vreme, pritisak raste; kad se približava front sa kišom, pada. Meteorolozi to koriste više od tri veka, od izuma barometra.

BMP280 je barometar u čipu manjem od zrna pirinča. U ovom koraku ga povezujemo preko I2C magistrale, dobijamo pritisak onako kako ga prikazuje vremenska prognoza, i pravimo prvu pravu funkciju stanice: **praćenje trenda pritiska**.

## Šta ti treba

- Arduino Uno sa povezanim DHT11 (može i bez njega);
- BMP280 modul (najčešće mala ljubičasta pločica sa 6 pinova);
- četiri žice;
- biblioteka *Adafruit BMP280 Library* (Tools → Manage Libraries; potvrdi i instalaciju zavisnih biblioteka).

## Kako se pritisak meri u čipu

Unutar BMP280 nalazi se tanka silicijumska **membrana**, deblja od dlake tek nekoliko puta. Ispod nje je zatvorena komorica sa vakuumom. Kada se pritisak napolju promeni, membrana se neznatno ugne. Na njoj su napravljeni otpornici čiji se otpor menja kad se istežu (piezootpornički efekat), pa se ugib pretvara u električni signal.

Takva struktura, mehanički deo izrađen istom tehnologijom kao čip, zove se **MEMS** (mikroelektromehanički sistem). Istu tehnologiju imaju akcelerometar i žiroskop u tvom telefonu.

Membrana je osetljiva i na temperaturu, zato BMP280 ima i **sopstveni termometar**. Svako merenje pritiska čip ispravlja na osnovu temperature, koristeći kalibracione koeficijente koje je proizvođač upisao u svaki primerak u fabrici. Biblioteka ih čita i sve računa za tebe.

## Specifikacije

| Parametar | Vrednost | Komentar |
| --- | --- | --- |
| Opseg pritiska | 300 do 1100 hPa | od vrha Everesta do ispod nivoa mora |
| Apsolutna tačnost | ±1 hPa | |
| Relativna tačnost | ±0,12 hPa | promena od 0,12 hPa je oko 1 m visine |
| Opseg temperature | −40 do 85 °C | meri i minus |
| Tačnost temperature | ±1 °C | bolje od DHT11 |
| Napajanje čipa | 1,71 do 3,6 V | **ne 5 V** |
| Komunikacija | I2C (do 3,4 MHz) ili SPI | koristimo I2C |
| I2C adresa | 0x76 ili 0x77 | zavisi od pina SDO |

Jedinica **hPa** (hektopaskal) je ista kao **mbar** (milibar). Prosečan pritisak na nivou mora je 1013,25 hPa. U meteorologiji je sve iznad oko 1020 hPa „visok“ pritisak (anticiklon, obično stabilno vreme), a ispod oko 1000 hPa „nizak“ (ciklon, oblaci i padavine).

> **Zapamti:** BMP280 **ne meri vlažnost**. Postoji gotovo identičan čip BME280 koji meri i nju, a moduli izgledaju isto. Ako na pločici piše „BME/BMP280“, proveri šta zapravo imaš: kod u nastavku će ti reći (videti odeljak „Kad nešto ne radi“).

## I2C u dve rečenice

I2C je magistrala sa dve žice: **SDA** prenosi podatke, a **SCL** daje takt. Na iste dve žice može da se poveže i do stotinak uređaja, a Arduino svakog poziva po njegovoj **adresi**, kao što poštar razlikuje stanove u istoj zgradi. Na Uno su SDA i SCL fiksno na pinovima **A4** i **A5**.

## Povezivanje

![Šema: Arduino 3.3V na VCC, GND na GND, A5 na SCL, A4 na SDA modula BMP280](/tutorijali/sheme/bmp280.svg)

*BMP280 na Arduinu preko I2C: napajanje sa 3.3V pina, podaci na A4 i A5.*

| BMP280 modul | Arduino Uno | Boja žice |
| --- | --- | --- |
| VCC | 3.3V | narandžasta |
| GND | GND | crna ili siva |
| SCL | A5 | svetloplava |
| SDA | A4 | tirkizna |
| CSB, SDO | ne povezuju se | |

> **Pažnja:** najčešća ljubičasta pločica sa 6 pinova **nema regulator napona**. Ako je povežeš na 5V, čip najverovatnije više nikad neće proraditi. Neke pločice imaju regulator i mogu na 5 V, ali to mora da piše u opisu proizvoda. Kad u opisu toga nema, 3.3V je uvek bezbedan izbor.

Šta je sa signalima? I2C linije niko ne „gura“ na 5 V: uređaji ih samo spuštaju na nulu, a na visok nivo ih vraćaju otpornici. Na pločici su ti otpornici vezani na 3,3 V, a `Wire` biblioteka na Arduinu uključuje i slabe unutrašnje otpornike ka 5 V, pa linija u mirovanju bude nešto iznad 3,3 V. U praksi ovakva veza radi pouzdano. Za uređaj koji radi godinama, bolje je dodati mali dvosmerni pretvarač nivoa (*logic level shifter*), ali za učenje i ovu stanicu nije neophodan.

## Kod 1: ko je na magistrali?

Pre svakog I2C senzora vredi pokrenuti ovaj mali **I2C skener**. Pretražuje sve adrese i ispisuje koje su se javile. Ako senzor nije na listi, problem je u žicama, a ne u kodu.

```cpp
#include <Wire.h>

void setup() {
  Serial.begin(9600);
  Wire.begin();
  Serial.println(F("Tražim I2C uređaje..."));

  byte pronadjeno = 0;
  for (byte adresa = 1; adresa < 127; adresa++) {
    Wire.beginTransmission(adresa);
    if (Wire.endTransmission() == 0) {
      Serial.print(F("Uređaj na adresi 0x"));
      if (adresa < 16) Serial.print('0');
      Serial.println(adresa, HEX);
      pronadjeno++;
    }
  }
  if (pronadjeno == 0) Serial.println(F("Ništa. Proveri žice i napajanje."));
}

void loop() {}
```

BMP280 se najčešće javlja na `0x76`. Ako se javi na `0x77`, zapamti to: trebaće ti u sledećem kodu.

## Kod 2: prvo merenje

```cpp
#include <Wire.h>
#include <Adafruit_BMP280.h>

Adafruit_BMP280 bmp; // I2C

void setup() {
  Serial.begin(9600);
  if (!bmp.begin(0x76)) { // ili 0x77, prema skeneru
    Serial.println(F("BMP280 nije pronađen. Proveri adresu i žice."));
    while (true) {}
  }
}

void loop() {
  float temperatura = bmp.readTemperature();     // °C
  float pritisak = bmp.readPressure() / 100.0;   // Pa u hPa

  Serial.print(F("Temperatura: "));
  Serial.print(temperatura, 1);
  Serial.print(F(" °C   Pritisak: "));
  Serial.print(pritisak, 1);
  Serial.println(F(" hPa"));

  delay(2000);
}
```

Probaj ovo: podigni senzor sa stola iznad glave. Pritisak će pasti za oko 0,1 do 0,2 hPa. Toliko je osetljiv da „oseća“ razliku od metra visine.

## Zašto tvoj broj nije isti kao u prognozi

Kod radi i vidiš, recimo, 1003 hPa, a prognoza za tvoj grad kaže 1013 hPa. Senzor nije pokvaren. Ti meriš **apsolutni pritisak** na mestu gde stojiš, a prognoze uvek prikazuju pritisak **sveden na nivo mora**. Bez toga bi Beograd i Kopaonik imali brojeve koje je nemoguće porediti, jer pritisak opada oko 1 hPa na svakih 8 metara visine.

Da bi tvoja stanica pokazivala isti broj kao prognoza, treba joj **nadmorska visina** mesta na kom stoji. Novi Sad je na oko 80 m, a tačnu visinu svoje lokacije nađeš na bilo kojoj mapi sa topografskim podacima. Biblioteka ima gotovu funkciju za preračun:

```cpp
const float NADMORSKA_VISINA = 80.0; // u metrima, za tvoju lokaciju

float apsolutni = bmp.readPressure() / 100.0;
float naNivouMora = bmp.seaLevelForAltitude(NADMORSKA_VISINA, apsolutni);
```

Postoji i obrnuta funkcija, `bmp.readAltitude(1013.25)`, koja iz pritiska procenjuje visinu. Ona je zanimljiva za eksperimente (popni se stepenicama i gledaj kako raste), ali za stanicu nam treba pritisak, ne visina.

## Kod 3: stanica koja prati trend pritiska

Sam broj pritiska govori malo. Ono što zaista nagoveštava vreme je **koliko se pritisak promenio u poslednja tri sata**. Isto pravilo koriste i meteorološke stanice.

Ovaj kod:

- podešava BMP280 za stabilno, „meteorološko“ merenje (više uzoraka i ugrađeni filter);
- svakih 15 minuta pamti pritisak i čuva poslednja tri sata;
- računa promenu za tri sata i opisuje šta ona verovatno znači.

```cpp
#include <Wire.h>
#include <Adafruit_BMP280.h>

const uint8_t BMP_ADRESA = 0x76;
const float NADMORSKA_VISINA = 80.0;              // metri
const unsigned long CITANJE_MS = 5000;            // ispis na 5 s
const unsigned long UZORAK_MS = 15UL * 60 * 1000; // pamti na 15 min
const uint8_t BROJ_UZORAKA = 13;                  // 12 razmaka = 3 sata

Adafruit_BMP280 bmp;

float istorija[BROJ_UZORAKA];
uint8_t sacuvano = 0;
unsigned long poslednjeCitanje = 0;
unsigned long poslednjiUzorak = 0;

void zapamti(float p) {
  // pomeri sve za jedno mesto i dodaj najnoviji na kraj
  for (uint8_t i = 0; i < BROJ_UZORAKA - 1; i++) istorija[i] = istorija[i + 1];
  istorija[BROJ_UZORAKA - 1] = p;
  if (sacuvano < BROJ_UZORAKA) sacuvano++;
}

const __FlashStringHelper* opisTrenda(float promena) {
  if (promena <= -3.0) return F("brzo pada: verovatno pogoršanje, moguć vetar i padavine");
  if (promena <= -1.0) return F("pada: vreme se kvari");
  if (promena < 1.0)   return F("stabilno: bez velikih promena");
  if (promena < 3.0)   return F("raste: vreme se popravlja");
  return F("brzo raste: razvedravanje, moguć jak vetar");
}

void setup() {
  Serial.begin(9600);
  if (!bmp.begin(BMP_ADRESA)) {
    Serial.println(F("BMP280 nije pronađen."));
    while (true) {}
  }
  // Režim za meteorologiju: 16 uzoraka pritiska, jak filter, merenje na 500 ms
  bmp.setSampling(Adafruit_BMP280::MODE_NORMAL,
                  Adafruit_BMP280::SAMPLING_X2,    // temperatura
                  Adafruit_BMP280::SAMPLING_X16,   // pritisak
                  Adafruit_BMP280::FILTER_X16,
                  Adafruit_BMP280::STANDBY_MS_500);
  Serial.println(F("BMP280 spreman. Trend je dostupan posle 3 sata."));
}

void loop() {
  unsigned long sada = millis();
  if (sada - poslednjeCitanje < CITANJE_MS) return;
  poslednjeCitanje = sada;

  float t = bmp.readTemperature();
  float p = bmp.seaLevelForAltitude(NADMORSKA_VISINA, bmp.readPressure() / 100.0);

  if (isnan(t) || isnan(p)) {
    Serial.println(F("Greška u čitanju BMP280."));
    return;
  }

  if (sacuvano == 0 || sada - poslednjiUzorak >= UZORAK_MS) {
    poslednjiUzorak = sada;
    zapamti(p);
  }

  Serial.print(F("T: "));  Serial.print(t, 1);
  Serial.print(F(" °C | P: ")); Serial.print(p, 1);
  Serial.print(F(" hPa | trend: "));

  if (sacuvano < BROJ_UZORAKA) {
    Serial.print(F("skupljam podatke ("));
    Serial.print((sacuvano - 1) * 15);
    Serial.println(F(" od 180 min)"));
  } else {
    float promena = istorija[BROJ_UZORAKA - 1] - istorija[0];
    if (promena > 0) Serial.print('+');
    Serial.print(promena, 1);
    Serial.print(F(" hPa/3h, "));
    Serial.println(opisTrenda(promena));
  }
}
```

> **Savet:** pragovi od 1 i 3 hPa su gruba pravila koja koriste i stari kućni barometri, a ne prognoza. Ipak, nagli pad pritiska je jedan od najpouzdanijih znakova da dolazi nevreme. Ostavi stanicu da radi preko noći i uporedi njen trend sa onim što se zaista desilo napolju.

### Zašto `setSampling`?

Podrazumevano, biblioteka meri brzo i sa malo uzoraka, što je dobro za dron ili merenje visine. Za meteo stanicu brzina nije bitna, a mirnoća jeste: **SAMPLING_X16** usrednjava 16 merenja pritiska, a **FILTER_X16** dodatno uklanja kratke skokove (vrata koja se zalupe, promaja). Rezultat je broj koji se menja samo kada se zaista menja vreme.

## Kad nešto ne radi

| Šta vidiš | Verovatan uzrok | Rešenje |
| --- | --- | --- |
| „BMP280 nije pronađen“, a skener ga vidi | pogrešna adresa u kodu | upiši adresu koju je skener prikazao |
| Skener ne vidi ništa | SDA i SCL zamenjeni ili nema napajanja | SDA na A4, SCL na A5, VCC na 3.3V |
| Skener vidi 0x76, ali `begin()` ne uspeva | na pločici je zapravo BME280 | koristi biblioteku *Adafruit BME280* (meri i vlažnost) |
| Pritisak oko 10 hPa niži od prognoze | prikazuješ apsolutni pritisak | koristi `seaLevelForAltitude` sa tačnom visinom |
| Temperatura 1 do 2 °C viša od DHT11 | toplota od ploče i drugih delova | udalji senzor od Arduina i MQ-135 |
| Čudne vrednosti posle povezivanja na 5V | čip je verovatno oštećen | zameni modul i koristi 3.3V |

## Šta smo naučili

- Pritisak je težina vazduha iznad nas, a BMP280 ga meri preko MEMS membrane sa tačnošću od oko jednog metra visine.
- Modul se napaja sa **3,3 V** i povezuje na I2C: SDA na A4, SCL na A5.
- Prognoze prikazuju pritisak sveden na nivo mora; za to stanici treba nadmorska visina.
- **Promena** pritiska za tri sata govori više od samog broja.

Do sada stanica meri šta je u vazduhu što se tiče vremena. U sledećem koraku merimo nešto drugo: **koliko je taj vazduh čist**.

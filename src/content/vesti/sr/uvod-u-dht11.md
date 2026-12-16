---
naslov: "Uvod u DHT11"
datum: 2025-11-26T16:21:17
kratakOpis: "Prvi senzor stanice: kako DHT11 meri temperaturu i vlažnost, kako ga povezati, kako čitati podatke bez grešaka i šta sve možeš da izračunaš iz dva broja."
kategorija: tutorijal
serija: meteo-stanica
redosled: 2
slika: ../../../assets/tut-dht11.png
slikaAlt: "DHT11 senzori"
---

DHT11 je mala plava kutijica sa rešetkom koja meri dve stvari koje svaka meteo stanica mora da zna: **temperaturu** i **relativnu vlažnost vazduha**. Jeftin je, radi na tri žice i ne traži nikakvu kalibraciju. Zato je skoro svaki projekat koji meri vreme počeo baš sa njim.

U ovom koraku ga povezujemo, čitamo pouzdano (sa proverom grešaka), i iz dva izmerena broja računamo još dva: **tačku rose** i **osećaj temperature**.

## Šta ti treba

- Arduino Uno povezan sa računarom (iz prethodnog koraka);
- DHT11 modul sa tri pina (na maloj pločici) ili gola komponenta sa četiri nožice;
- tri žice;
- za golu komponentu: otpornik od 10 kΩ;
- biblioteke *DHT sensor library* i *Adafruit Unified Sensor* (Tools → Manage Libraries).

## Šta je unutra

Ispod plave rešetke nalaze se tri dela:

1. **NTC termistor** za temperaturu. To je otpornik čiji otpor opada kad temperatura raste, vrlo predvidljivo.
2. **Senzor vlažnosti.** Između dve elektrode nalazi se materijal koji upija vodenu paru iz vazduha. Što je vazduh vlažniji, to se njegova električna svojstva više menjaju.
3. **Mali mikrokontroler** koji meri oba elementa, preračunava ih u stepene i procente i šalje gotove brojeve Arduinu.

Zahvaljujući tom trećem delu ti ne radiš nikakvu matematiku sa otporima. Arduino samo dobije: „vlažnost je 54 %, temperatura je 22 °C“.

### Šta je „relativna“ vlažnost?

Topao vazduh može da primi više vodene pare od hladnog. Relativna vlažnost (RH) kaže **koliko je vazduh pun u odnosu na to koliko maksimalno može da primi na toj temperaturi**. Na 100 % vazduh je zasićen i vodena para počinje da se kondenzuje: nastaju magla, rosa ili kapljice na prozoru. Zato temperatura i vlažnost uvek idu zajedno i zato ih DHT11 meri u paru.

## Specifikacije

| Parametar | DHT11 | Komentar |
| --- | --- | --- |
| Napajanje | 3,3 do 5,5 V | sa Uno koristimo 5 V |
| Opseg temperature | 0 do 50 °C | ne meri minus |
| Tačnost temperature | ±2 °C | dovoljno za sobu i edukaciju |
| Opseg vlažnosti | 20 do 90 % RH | |
| Tačnost vlažnosti | ±5 % RH | |
| Rezolucija | 1 °C, 1 % RH | vraća cele brojeve |
| Učestalost merenja | najviše jednom u sekundi | u praksi čitamo na 2 s |
| Potrošnja | oko 0,3 mA pri merenju | zanemarljivo |

> **Zapamti:** DHT11 **ne meri temperature ispod nule**. Za stanicu koja će zimi stajati napolju bolji je njegov stariji brat DHT22 (od −40 do 80 °C, tačnost ±0,5 °C). Povezuje se identično, a u kodu menjaš samo jednu reč: `DHT11` u `DHT22`. Za merenje u prostoriji i učenje, DHT11 je sasvim dovoljan, a pritisak i preciznija temperatura stižu u sledećem koraku sa BMP280.

## Povezivanje

![Šema: Arduino 5V na VCC, D2 na DATA, GND na GND modula DHT11](/tutorijali/sheme/dht11.svg)

*DHT11 modul na Arduinu: tri žice, podaci na pinu D2.*

| DHT11 modul | Arduino Uno | Boja žice |
| --- | --- | --- |
| VCC (ili `+`) | 5V | crvena |
| DATA (ili `S`, `OUT`) | D2 | žuta |
| GND (ili `−`) | GND | crna ili siva |

Raspored pinova se razlikuje od proizvođača do proizvođača, zato **uvek čitaj oznake na pločici**, a ne položaj pina.

Ako imaš golu komponentu sa četiri nožice (gledano spreda, rešetka prema tebi, nožice nadole, sleva nadesno): 1 je VCC, 2 je DATA, 3 se ne povezuje, 4 je GND. Između VCC i DATA dodaj otpornik od 10 kΩ. Taj otpornik drži liniju na 5 V dok niko ne šalje podatke; na modulima je već zalemljen na pločici.

## Kako Arduino razgovara sa DHT11

DHT11 ne koristi I2C ni SPI, već svoj protokol na jednoj žici. Ceo razgovor traje oko 25 milisekundi:

1. Arduino spusti DATA liniju na 0 V na najmanje 18 ms. To znači „probudi se, hoću merenje“.
2. Arduino pusti liniju, a DHT11 odgovori kratkim impulsom: „tu sam“.
3. DHT11 pošalje **40 bitova**. Svaki bit počinje kratkom nulom, a zatim sledi visok impuls: ako traje oko 26 do 28 µs, to je `0`; ako traje oko 70 µs, to je `1`.
4. Tih 40 bitova je pet bajtova: vlažnost (ceo deo), vlažnost (decimale), temperatura (ceo deo), temperatura (decimale) i **kontrolni zbir**.

Kontrolni zbir je zbir prva četiri bajta. Ako se bilo koji bit „pokvari“ na putu (smetnja, duga žica), zbir se neće poklopiti i biblioteka će vratiti `NAN` umesto pogrešnog broja. To je dobra stvar: bolje je ne imati merenje nego imati netačno.

Tajming se meri u mikrosekundama, pa sve ovo radi biblioteka. Ti samo pozivaš `readTemperature()` i `readHumidity()`.

## Kod 1: prvo merenje

Najkraći program koji radi. Učitaj ga i otvori serijski monitor na 9600.

```cpp
#include <DHT.h>

const uint8_t DHT_PIN = 2;
DHT dht(DHT_PIN, DHT11);

void setup() {
  Serial.begin(9600);
  dht.begin();
  Serial.println(F("DHT11 test"));
}

void loop() {
  delay(2000); // DHT11 ne sme da se čita češće

  float vlaznost = dht.readHumidity();
  float temperatura = dht.readTemperature(); // u °C

  Serial.print(F("Temperatura: "));
  Serial.print(temperatura, 0);
  Serial.print(F(" °C   Vlažnost: "));
  Serial.print(vlaznost, 0);
  Serial.println(F(" %"));
}
```

Dahni lagano u senzor. Vlažnost bi za nekoliko sekundi trebalo da skoči za desetak procenata, a zatim polako da se vrati. Ako se to desi, senzor radi.

## Kod 2: pouzdano merenje za stanicu

Prvi kod ima tri slabosti: zaustavlja ceo program sa `delay()`, ne proverava greške, i pokazuje svaki slučajan skok. Za stanicu koja radi danima to nije dovoljno. Ova verzija:

- čita senzor na svake 2 sekunde **bez `delay()`**, pa Arduino može istovremeno da radi i druge stvari;
- odbacuje neuspela čitanja i broji ih;
- **ublažava** očitavanja pokretnim prosekom, pa jedan loš trenutak ne kvari prikaz;
- iz temperature i vlažnosti računa tačku rose i osećaj temperature.

```cpp
#include <DHT.h>
#include <math.h>

const uint8_t DHT_PIN = 2;
const unsigned long INTERVAL_MS = 2000;
const float ALFA = 0.3; // 0..1: manje = mirnije, više = brže reaguje

DHT dht(DHT_PIN, DHT11);

unsigned long poslednjeMerenje = 0;
float tSredina = NAN;
float hSredina = NAN;
unsigned int greske = 0;

// Tačka rose: temperatura na kojoj bi vazduh postao zasićen (Magnusova formula)
float tackaRose(float t, float h) {
  const float a = 17.62, b = 243.12;
  float gama = log(h / 100.0) + (a * t) / (b + t);
  return (b * gama) / (a - gama);
}

// Eksponencijalni pokretni prosek: novi broj ulazi u prosek sa težinom ALFA
float ublazi(float staro, float novo) {
  return isnan(staro) ? novo : staro + ALFA * (novo - staro);
}

void setup() {
  Serial.begin(9600);
  dht.begin();
  Serial.println(F("Meteo stanica: DHT11"));
}

void loop() {
  unsigned long sada = millis();
  if (sada - poslednjeMerenje < INTERVAL_MS) return;
  poslednjeMerenje = sada;

  float h = dht.readHumidity();
  float t = dht.readTemperature();

  if (isnan(h) || isnan(t)) {
    greske++;
    Serial.print(F("Neuspelo čitanje, ukupno grešaka: "));
    Serial.println(greske);
    return; // stare vrednosti ostaju važeće
  }

  tSredina = ublazi(tSredina, t);
  hSredina = ublazi(hSredina, h);

  float rosa = tackaRose(tSredina, hSredina);
  float osecaj = dht.computeHeatIndex(tSredina, hSredina, false);

  Serial.print(F("T: "));        Serial.print(tSredina, 1);
  Serial.print(F(" °C | RH: ")); Serial.print(hSredina, 0);
  Serial.print(F(" % | rosa: ")); Serial.print(rosa, 1);
  Serial.print(F(" °C | oseća se kao: ")); Serial.print(osecaj, 1);
  Serial.println(F(" °C"));
}
```

### Šta znače izračunate vrednosti

**Tačka rose** je temperatura do koje treba ohladiti vazduh da bi vodena para počela da se kondenzuje. Ona govori više o tome koliko je vazduh „težak“ od same vlažnosti:

| Tačka rose | Kako se oseća |
| --- | --- |
| ispod 10 °C | suvo, prijatno |
| 10 do 16 °C | ugodno |
| 16 do 18 °C | počinje da bude sparno |
| 18 do 21 °C | sparno, neprijatno |
| iznad 21 °C | vrlo sparno, teško za disanje |

Ako tačka rose padne skoro do trenutne temperature vazduha, sledi magla ili rosa. To je prvo „predviđanje“ koje tvoja stanica može da napravi.

**Osećaj temperature** (*heat index*) kombinuje temperaturu i vlažnost: na 30 °C i 70 % vlažnosti telo se slabije hladi znojenjem, pa se oseća kao da je preko 35 °C. Formula ima smisla tek iznad oko 27 °C; na nižim temperaturama vraća vrednost blisku stvarnoj.

## Kad nešto ne radi

| Šta vidiš | Verovatan uzrok | Rešenje |
| --- | --- | --- |
| Stalno `nan` | DATA nije na D2, ili je VCC i GND zamenjeno | proveri oznake na pločici i pin u kodu |
| `nan` povremeno | čitaš češće od jednom u sekundi ili je žica duga | interval 2 s, žica kraća od 1 m |
| `nan` kod gole komponente | nema otpornika od 10 kΩ | dodaj ga između VCC i DATA |
| Temperatura stalno 2 do 3 °C viša | senzor je blizu Arduina ili regulatora | udalji ga od ploče, MQ-135 i napajanja |
| Vlažnost zaglavljena na 95 % | senzor je bio u kondenzaciji | osuši ga nekoliko sati na sobnoj temperaturi |
| Program se ne prevodi | nedostaje Adafruit Unified Sensor | instaliraj je kroz Library Manager |

> **Savet:** senzor koji je zalemljen tik uz ostale delove meri i njihovu toplotu. MQ-135 iz četvrtog koraka ima grejač koji je stalno vruć na dodir, a i regulator napona na Arduinu je topao. U kućištu zato DHT11 ide najniže i najdalje od njih, uz otvore za vazduh.

## Šta smo naučili

- DHT11 meri temperaturu i relativnu vlažnost i šalje gotove brojeve preko jedne žice.
- Kontrolni zbir štiti od pogrešnih podataka; `NAN` znači „preskoči ovo merenje“, a ne „pokvaren senzor“.
- Merenje bez `delay()` i ublažavanje proseka čine stanicu stabilnom.
- Iz dva broja dobijamo još dva korisna: tačku rose i osećaj temperature.

U sledećem koraku dodajemo BMP280, senzor koji meri vazdušni pritisak, a pritisak je ono što zaista nagoveštava promenu vremena.

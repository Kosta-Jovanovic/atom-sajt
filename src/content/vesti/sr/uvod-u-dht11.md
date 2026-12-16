---
naslov: "Uvod u DHT11"
datum: 2025-11-26T16:21:17
kratakOpis: "Kako DHT11 meri temperaturu i vlažnost vazduha, kako komunicira sa Arduinom i kako izbeći najčešće greške."
kategorija: tutorijal
serija: meteo-stanica
redosled: 2
slika: ../../../assets/tut-dht11.jpg
slikaAlt: "DHT11 senzori"
---

DHT11 je možda najpoznatiji početnički senzor za merenje temperature i relativne vlažnosti vazduha, ali njegova popularnost ne potiče samo iz jednostavnosti. On je zapravo vrlo dobro projektovan kombinovani modul koji objedinjuje dva različita merna elementa i pretvara ih u digitalni signal koji bilo koji mikrokontroler može da obradi. Upravo ta kombinacija niskog napona, male potrošnje, jednostavne komunikacije i solidne tačnosti čini ga idealnim izborom za edukativne projekte, meteo stanice, kontrolu okruženja i automatizovane sisteme.

Iako se često smatra „početničkim“, DHT11 je dobar primer kako se u praksi kombinuju analogni i digitalni svet: unutar senzora postoje analogni merni elementi (NTC termistor i kapacitivni senzor vlage), ali uređaj sam obavlja konverziju podataka i daje čist digitalni izlaz. To znači da se korisnik ne bavi kalibracijom, obrnutim proračunima, ADC podešavanjima ili linearnim korekcijama: sve je već urađeno u malom integrisanom mikrosistemu.

## Kako DHT11 meri temperaturu?

DHT11 koristi maleni **NTC termistor** kao primarni temperaturni element. Termistor menja svoj otpor u zavisnosti od temperature veoma predvidljivo i stabilno. U tradicionalnim primenama termistor bi zahtevao analogno čitanje i matematičku obradu (Steinhart-Hart jednačina, logaritamske korekcije), ali DHT11 to radi interno:

- meri promenu otpora;
- pretvara je u napon;
- digitalizuje je preko internog A/D konvertora;
- smešta je u interni registar;
- šalje je mikrokontroleru kroz jedan pin.

Ovo uklanja kompleksnost analogne elektronike, što ga čini pristupačnim za one koji tek ulaze u svet merenja temperature.

Tačnost merenja temperature je oko ±2 °C, što je sasvim dovoljno za kućne meteo stanice, edukaciju i jednostavne projekte.

## Kako DHT11 meri vlažnost vazduha?

Vlažnost meri pomoću **kapacitivnog higrometra**, tankog sloja polimera koji menja svoju dielektričnu konstantu u zavisnosti od sadržaja vodene pare u vazduhu. Kada se dielektrična svojstva promene, menja se i kapacitet kondenzatora, a senzor interno meri tu promenu i pretvara je u digitalni podatak.

Ovo je tehnologija koja se koristi i u profesionalnim senzorima, samo prilagođena za jeftiniju, komercijalnu varijantu.

Tačnost merenja vlažnosti je oko ±5% RH, što je dovoljno za većinu edukativnih i hobi projekata.

## Uloga integrisanog mikrokontrolera

DHT11 nije samo „senzor“, već **mali mikrosistem**. Unutra postoje:

- temperaturni element (NTC);
- senzor vlažnosti;
- A/D konvertor;
- memorija za podatke;
- jednostavan mikroprocesor;
- komunikacija preko jednog pina;
- mehanizam za proveru grešaka.

Zbog toga je rad sa DHT11 izuzetno stabilan: korisnik uvek dobija već obrađene, ispravljene i zaokružene podatke.

## Zašto DHT11 koristi samo jedan signalni pin?

DHT11 ne koristi UART, I2C ni SPI, već **sopstveni jednostavan jednožični protokol**, u kom Arduino ili drugi mikrokontroler:

- obori DATA liniju na LOW;
- pošalje „start signal“;
- sačeka odgovor senzora;
- primi tačno definisanu sekvencu bitova od senzora;
- čita te bitove kao trajanje HIGH/LOW impulsa;
- tumači kompletan paket kao: vlažnost (celi deo), vlažnost (decimalni deo), temperatura (celi deo), temperatura (decimalni deo) i kontrolni zbir (checksum).

Upravo zbog ovoga je DHT11 jednostavan za upotrebu, ali spor: ceo ciklus slanja podataka traje nekoliko milisekundi, a senzor može da šalje nove podatke samo jednom u 1 do 2 sekunde. Za meteo stanicu, ovo je idealno.

## Prednosti DHT11 senzora

- izuzetno jednostavan za korišćenje;
- ne zahteva analogno čitanje;
- sve konverzije obavlja interno;
- radi na samo tri žice (VCC, GND, DATA);
- veoma mala potrošnja energije;
- kompatibilan sa svim Arduino pločama;
- pouzdana i stabilna komunikacija;
- dostupan i jeftin.

Za mali projekat kao što je meteo stanica, pun pogodak.

## Ograničenja DHT11 senzora

Iako je odličan, ima i svoja ograničenja koja treba razumeti za stabilan rad.

### 1. Sporo osvežavanje

DHT11 vraća nove podatke **najviše jednom u 1 do 2 sekunde**.

### 2. Ograničen opseg merenja

- temperatura: od 0 do 50 °C;
- vlažnost: od 20 do 90% RH.

Ako ti treba širi opseg, koristi DHT22 ili SHT21.

### 3. Osetljivost na smetnje ako su žice predugačke

Iznad 20 do 25 cm treba koristiti oklopljeni kabl ili otpornik od 4,7 do 10 kΩ.

### 4. Manja preciznost nego kod modernih senzora

Ali za radionice, edukaciju i osnovne stanice je i više nego dovoljna.

## Tipične greške početnika

### „DHT11 mi vraća nan“

Najčešći uzroci:

- premala pauza između merenja;
- loš kontakt;
- DATA žica na pogrešnom pinu;
- nema pull-up otpornika (ako je goli senzor, bez modula).

### „DHT11 radi samo prvih par sekundi pa stane“

- predugački kablovi;
- smetnje iz okoline;
- loše napajanje Arduina.

### „DHT11 se zagreva i daje čudne vrednosti“

- prevelika struja kroz DATA liniju;
- kratak spoj;
- loša pločica.

## Kako Arduino čita podatke iz DHT11

Arduino ne „meri temperaturu“, već samo čita bitove koje DHT11 pošalje. Zato program izgleda jednostavno: biblioteka obavlja sav težak posao. Ona:

- šalje start signal;
- čeka odgovor;
- meri dužinu HIGH impulsa;
- tumači ih kao nule i jedinice;
- čita 40 bitova;
- proverava kontrolni zbir;
- vraća rezultat.

Programer vidi samo:

```cpp
float t = dht.readTemperature();
float h = dht.readHumidity();
```

I to je to.

## Zašto se DHT11 i dalje koristi u meteo stanicama?

Uprkos ograničenjima, DHT11 je i dalje standard za uvodne i srednje ozbiljne projekte zato što:

- daje stabilne rezultate;
- ne zahteva kalibraciju;
- ne zahteva ADC ni dodatnu elektroniku;
- lako se integriše u bilo koji mikrosistem;
- ima minimalnu potrošnju;
- u realnim uslovima odstupanja su mala;
- dovoljno je brz za sve meteo projekte (jedna sekunda je sasvim dovoljna).

Za edukativne radionice, DHT11 je savršen.

## Primer koda 1: minimalni primer

```cpp
#include <DHT.h>

#define DHTPIN 2
#define DHTTYPE DHT11

DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();

  Serial.print("Temperature: ");
  Serial.print(t);
  Serial.println(" *C");

  Serial.print("Humidity: ");
  Serial.print(h);
  Serial.println(" %");

  delay(1500);
}
```

Ovo je minimum koji radi potpuno stabilno.

## Primer koda 2: stabilniji test sa proverama

```cpp
float temperature, humidity;

void loop() {
  humidity = dht.readHumidity();
  temperature = dht.readTemperature();

  if (isnan(humidity) || isnan(temperature)) {
    Serial.println("Greska u ocitavanju!");
    delay(2000);
    return;
  }

  Serial.print("Temp: ");
  Serial.print(temperature);
  Serial.print("C  |  Hum: ");
  Serial.print(humidity);
  Serial.println("%");

  delay(2000);
}
```

Ovo je verzija koja ide u prave projekte.

## Zaključak

DHT11 je jedan od najboljih senzora za uvodne meteo stanice, edukativne projekte i radionice: jednostavan je, stabilan, jeftin i dovoljno precizan za svakodnevnu primenu. U kombinaciji sa Arduinom omogućava da se veoma brzo napravi kompletna stanica koja meri osnovne parametre okoline i prikazuje ih korisniku, bilo lokalno ili preko komunikacionih modula kao što su LoRa ili GSM (SIM800L).

Razumeti DHT11 znači razumeti principe digitalnog merenja temperature i vlažnosti, odnos analognog i digitalnog sveta i osnovne koncepte komunikacije senzora sa mikrokontrolerima. Zbog toga je odličan prvi korak ka naprednijim senzorima kao što su DHT22, BME280, SHT31 ili industrijski meteorološki moduli.

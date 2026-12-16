---
naslov: "Uvod u BMP280"
datum: 2025-11-26T16:41:37
kratakOpis: "Kako MEMS senzor BMP280 meri pritisak i temperaturu, kako se povezuje preko I2C i kako dobiti stabilna merenja."
kategorija: tutorijal
serija: meteo-stanica
redosled: 3
slika: ../../../assets/tut-bmp280.png
slikaAlt: "BMP280 senzori"
---

## Kako BMP280 radi iznutra?

BMP280 je mikroskopski MEMS senzor. MEMS (Micro-Electro-Mechanical System) znači da se unutar silicijumskog čipa nalaze ultratanki slojevi materijala koji se fizički pomeraju pri promeni spoljašnjeg pritiska.

### 1. Pritisak se meri preko piezootporničke membrane

U jezgru senzora nalazi se mala fleksibilna membrana. Kada se atmosferski pritisak promeni, membrana se pomeri samo nekoliko nanometara. Taj mikroskopski pomak menja otpor minijaturnih piezootporničkih elemenata integrisanih u čip.

Te promene otpora se zatim pretvaraju u električni signal, obrađuju preko veoma preciznog A/D konvertora i digitalno koriguju pomoću kalibracionih konstanti koje su fabrički upisane u senzor.

### 2. Temperatura se meri digitalnim termometrom

Senzor ima i internu diodnu, odnosno otpornu strukturu koja se ponaša kao precizan temperaturni senzor. Ovi podaci služe i da bi se korigovalo merenje pritiska, jer se otpornosti menjaju sa temperaturom.

BMP280 nikada ne daje sirove podatke. Svaki rezultat prolazi kroz:

- temperaturnu korekciju;
- linearnu korekciju;
- fabričku kalibraciju;
- digitalno filtriranje.

Zbog toga su vrednosti stabilne, čak i u promenljivim uslovima.

## Prednosti BMP280 senzora

- **Izuzetno precizno merenje pritiska.** Greška je tipično ±1 hPa, često i manja.
- **Komunikacija preko I2C ili SPI.** Radi savršeno sa Arduinom Uno, Nano, Mega, sa ESP pločama, Raspberry Pi-jem…
- **Stabilan rad i malo šuma u podacima.** Odličan za grafikone, kontinualno praćenje i duga merenja.
- **Dobra softverska podrška.** Adafruit biblioteka je praktično industrijski standard.
- **Idealan za** meteo stanice, prenosive instrumente, IoT čvorove, logere podataka i GPS korekciju visine.
- **Mnogo bolji od BMP180:** precizniji, stabilniji, brži, sa manje šuma.

## Ograničenja BMP280 senzora

- **Ne meri vlažnost.** Ako ti treba vlažnost, koristi BME280.
- **Osetljiv je na temperaturne razlike u okolini.** Ako stoji iznad tople elektronike, pokazivaće malo višu temperaturu.
- **Visina se ne meri direktno.** Nadmorska visina se izračunava iz pritiska po modelu standardne atmosfere, uz pretpostavku da su uslovi stabilni.
- **Osetljiv je na šum napajanja.** I2C kablovi treba da budu kratki i dobro spojeni.

## I2C i SPI komunikacija sa BMP280

### I2C režim (najčešći)

Povezivanje:

- VCC na 3.3V ili 5V (zavisi od modula);
- GND na GND;
- SDA na A4 (Arduino Uno);
- SCL na A5 (Arduino Uno).

I2C adresa je 0x76 ili 0x77, u zavisnosti od modula (neki imaju preklopnik).

### SPI režim (ređi)

Koristi se kada je potrebna veća brzina, otpornost na duge žice ili kada se više I2C uređaja sudara na istoj adresi. SPI pinovi su SCK, MOSI, MISO i CS.

Za radionicu koristimo samo I2C, jer je to standard.

## Tačnost merenja i stabilnost

BMP280 radi najbolje kada je:

- daleko od toplote mikrokontrolera;
- u kućištu koje omogućava cirkulaciju vazduha;
- zaštićen od direktnog sunca;
- uključen barem 1 do 2 minuta pre prvog merenja.

Ako ga staviš direktno na Arduino ploču, temperatura će obično biti oko 3 °C viša zbog zagrevanja regulatora napona.

Za meteo stanice senzor se obično stavlja u ventilisano kućište tipa „Stevenson“.

## Najčešće greške početnika

### „BMP280 mi vraća -999 ili nan“

- pogrešna adresa (0x76 umesto 0x77 ili obrnuto);
- loše SDA/SCL žice;
- nema pull-up otpornika na I2C liniji (moduli ih uglavnom imaju).

### „Temperatura skače ±2 °C“

- senzor je preblizu vrućim komponentama;
- direktno sunce;
- loše provetreno kućište.

### „Pritisak je previsok ili prenizak“

- gledaš apsolutni pritisak, koji nije sveden na nivo mora;
- treba primeniti formulu za QNH.

## Primer koda 1: minimalni primer

```cpp
#include <Adafruit_BMP280.h>

Adafruit_BMP280 bmp; // I2C

void setup() {
  Serial.begin(9600);
  if (!bmp.begin(0x76)) {
    Serial.println("BMP280 nije pronadjen!");
    while (1);
  }
}

void loop() {
  Serial.print("Temp: ");
  Serial.print(bmp.readTemperature());
  Serial.println(" *C");

  Serial.print("Pritisak: ");
  Serial.print(bmp.readPressure() / 100.0F);
  Serial.println(" hPa");

  delay(1500);
}
```

Ovo je najčistiji i najstabilniji minimalni kod.

## Primer koda 2: visina iz atmosferskog pritiska

```cpp
float seaLevelhPa = 1013.25;

void loop() {
  float altitude = bmp.readAltitude(seaLevelhPa);
  Serial.print("Visina: ");
  Serial.print(altitude);
  Serial.println(" m");

  delay(1500);
}
```

Za preciznije rezultate, `seaLevelhPa` treba da bude pritisak sa lokalne meteorološke stanice.

## Primer koda 3: stabilniji rad (provera grešaka)

```cpp
void loop() {
  float T = bmp.readTemperature();
  float P = bmp.readPressure();

  if (isnan(T) || isnan(P)) {
    Serial.println("Greska u ocitavanju!");
    delay(2000);
    return;
  }

  Serial.print("T: ");
  Serial.print(T);
  Serial.print("C  |  P: ");
  Serial.print(P / 100.0);
  Serial.println("hPa");

  delay(1000);
}
```

Ovaj format se koristi u ozbiljnim IoT sistemima.

## Zašto je BMP280 savršen za meteo stanicu?

- izuzetno je precizan;
- jednostavno se povezuje;
- ne zahteva posebnu kalibraciju;
- stabilan je i pouzdan u dužem radu;
- brzo reaguje;
- koristi samo dve žice (I2C);
- daje obrađene i korigovane vrednosti.

Atmosferski pritisak je najosetljiviji pokazatelj promene vremena. BMP280 ga meri toliko stabilno da korisnici mogu predvideti padavine samo gledajući grafik.

## Zaključak

BMP280 je profesionalni MEMS senzor upakovan u malu amatersku pločicu. Daje stabilne, precizne i predvidljive rezultate, jednostavan je za korišćenje i savršen izbor za meteo stanice, pametne kuće, IoT uređaje i edukativne projekte.

U kombinaciji sa Arduinom i LoRa ili SIM800L modulom, postaje srce svakog projekta koji prati stvarne promene u atmosferi.

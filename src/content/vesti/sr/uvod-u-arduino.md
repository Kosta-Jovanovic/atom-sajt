---
naslov: "Uvod u Arduino"
datum: 2025-11-24T03:11:14
kratakOpis: "Prvi korak serije: šta je Arduino Uno, šta koji pin radi, kako se napaja i kako da za deset minuta pokreneš svoj prvi program."
kategorija: tutorijal
serija: meteo-stanica
redosled: 1
slika: ../../../assets/tut-arduino.png
slikaAlt: "Arduino Uno ploče"
---

Ovo je prvi od šest koraka u kojima pravimo pravu meteo stanicu: meri temperaturu, vlažnost, pritisak i kvalitet vazduha, a rezultate ti šalje SMS porukom, bez interneta i bez Wi-Fi mreže. Sve to radi na jednoj maloj ploči koja košta koliko pica: **Arduino Uno**.

Na kraju ovog koraka znaćeš šta se nalazi na ploči, koji pin čemu služi, kako da je napajaš a da ništa ne spališ, i pokrenućeš svoj prvi program. Sve ostalo u seriji se nadovezuje na ovo, zato vredi pročitati pažljivo.

## Šta je zapravo Arduino?

Arduino je **mikrokontroler na ploči sa svim što mu treba da radi**: napajanjem, kristalom koji mu daje takt, USB vezom ka računaru i pinovima izvedenim na konektore u koje se lako ubacuju žice. Mikrokontroler je mali računar u jednom čipu. Nema operativni sistem, ekran ni tastaturu. Izvršava samo jedan program, onaj koji mu ti pošalješ, i izvršava ga zauvek, sve dok ima struje.

Uz ploču dolaze još dve stvari koje su Arduino učinile svetskim standardom za učenje:

- **Arduino IDE**, besplatan program u kom pišeš kod i jednim klikom ga šalješ na ploču;
- **ogromna zajednica i biblioteke**, gotov kod za skoro svaki senzor na tržištu. Zato ćeš DHT11 ili BMP280 pokrenuti u desetak linija, umesto da čitaš tehničku dokumentaciju od pedeset strana.

Arduino je projekat otvorenog koda (open source), pa postoje i klonovi drugih proizvođača. Rade isto kao original i sve u ovoj seriji radi i na njima.

## Arduino Uno u brojkama

U seriji koristimo **Arduino Uno R3** (ili klon). Srce ploče je čip ATmega328P.

| Karakteristika | Vrednost | Šta to znači u praksi |
| --- | --- | --- |
| Mikrokontroler | ATmega328P | 8-bitni procesor, dovoljan za senzore, motore i komunikaciju |
| Takt | 16 MHz | 16 miliona osnovnih operacija u sekundi |
| Flash memorija | 32 KB (0,5 KB zauzima bootloader) | ovde se čuva tvoj program |
| SRAM | 2 KB | radna memorija za promenljive; brzo se troši na tekst |
| EEPROM | 1 KB | pamti podatke i kad se isključi struja |
| Radni napon | 5 V | pinovi rade sa 0 V i 5 V |
| Digitalni pinovi | 14 (D0 do D13), 6 sa PWM | uključi i isključi, čitaj taster |
| Analogni ulazi | 6 (A0 do A5), 10 bita | čitaju napon kao broj od 0 do 1023 |
| Struja po pinu | 20 mA preporučeno, 40 mA apsolutni maksimum | dovoljno za LED, nedovoljno za motor |
| Napajanje preko DC konektora | 7 do 12 V preporučeno | na primer adapter od 9 V |

> **Zapamti:** 2 KB radne memorije zvuči malo i jeste malo. Svaki tekst u `Serial.println("...")` zauzima mesto u RAM-u. Kad program počne da se ponaša čudno bez razloga, često je memorija pri kraju. Rešenje je makro `F()`: `Serial.println(F("Tekst"))` drži tekst u flash memoriji umesto u RAM-u.

## Pinovi: šta koji radi

Pinovi su način na koji Arduino razgovara sa svetom. Isti pin često ima više uloga, pa je dobro znati ceo raspored.

### Digitalni pinovi (D0 do D13)

Digitalni pin ima samo dva stanja: `LOW` (0 V) i `HIGH` (5 V). Može biti **izlaz**, kada uključuje LED, relej ili zujalicu, ili **ulaz**, kada čita taster ili digitalni senzor kao što je DHT11.

```cpp
pinMode(7, OUTPUT);      // pin 7 je izlaz
digitalWrite(7, HIGH);   // na pinu 7 je sada 5 V

pinMode(4, INPUT_PULLUP); // pin 4 je ulaz sa unutrašnjim otpornikom ka 5 V
bool pritisnut = digitalRead(4) == LOW; // taster spaja pin sa GND
```

`INPUT_PULLUP` je korisna sitnica: uključuje otpornik unutar čipa, pa ti za taster ne treba spoljašnji otpornik. Taster tada spaja pin sa GND, a pritisak se čita kao `LOW`.

### PWM pinovi (3, 5, 6, 9, 10, 11)

Arduino ne može da napravi pravi napon od, recimo, 2,5 V. Umesto toga pin vrlo brzo pali i gasi 5 V, a odnos uključenog i isključenog vremena određuje „prosečnu“ snagu. To je **PWM** (pulsno širinska modulacija). Na ploči su ovi pinovi označeni talasićem `~`.

```cpp
analogWrite(9, 128); // oko 50 % snage: LED svetli upola
```

Vrednost ide od 0 (isključeno) do 255 (puna snaga). Tako se menja jačina LED-a ili brzina motora.

### Analogni ulazi (A0 do A5)

Analogni ulaz meri **napon** između 0 i 5 V i pretvara ga u broj od 0 do 1023. To radi 10-bitni A/D konvertor, pa jedan korak iznosi oko 4,9 mV.

```cpp
int vrednost = analogRead(A0);            // 0 do 1023
float napon = vrednost * (5.0 / 1023.0);  // u voltima
```

Na ovaj način u četvrtom koraku čitamo senzor kvaliteta vazduha MQ-135.

### Komunikacione magistrale

Kad senzor šalje mnogo podataka, ne koristi se jedan napon, već dogovoreni jezik, odnosno protokol. Uno ima tri ugrađena:

| Protokol | Pinovi na Uno | Žice | Gde ga koristimo u seriji |
| --- | --- | --- | --- |
| UART (serijska veza) | D0 (RX), D1 (TX) | 2 + GND | veza sa računarom preko USB-a |
| I2C | A4 (SDA), A5 (SCL) | 2 + GND | BMP280 |
| SPI | D10 (SS), D11 (MOSI), D12 (MISO), D13 (SCK) | 4 + GND | ne koristimo |

> **Pažnja:** pinovi D0 i D1 su već zauzeti USB vezom sa računarom. Ako na njih nešto povežeš, slanje programa na ploču će često pucati. Zato SIM800L u petom koraku vezujemo na D7 i D8 preko biblioteke `SoftwareSerial`.

DHT11 ne koristi nijedan od ova tri protokola. Ima svoj jednožični protokol, o kom više u sledećem koraku.

## Napajanje: kako da ništa ne spališ

Većina „mrtvih“ Arduina nije stradala od lošeg koda, već od pogrešnog napajanja. Postoje tri ispravna načina:

| Način | Napon | Kada |
| --- | --- | --- |
| USB kabl | 5 V iz računara ili punjača | dok učiš i testiraš |
| DC konektor (okrugli) | 7 do 12 V | adapter ili baterija od 9 V |
| VIN pin | 7 do 12 V | kada napajanje dolazi žicama |

Ploča ima i dva **izlazna** pina za napajanje senzora: `5V` i `3.3V`. Pin `3.3V` daje najviše oko 50 mA, što je dovoljno za BMP280, ali ni blizu dovoljno za GSM modul.

> **Pažnja:** nikad ne dovodi napon veći od 5 V na pin `5V` i nikad ne spajaj `5V` direktno sa `GND`. Prvo zaobilazi zaštitu na ploči, a drugo je kratak spoj.

Tri pravila koja ćeš poštovati kroz celu seriju:

1. **Zajednička masa.** Kad imaš dva izvora napajanja, njihovi GND-ovi moraju biti spojeni. Bez toga signali nemaju zajedničku nulu i ništa ne radi kako treba.
2. **Motori, releji i GSM moduli ne idu na pin Arduina.** Oni traže više struje nego što ploča može da da. Za njih postoji zasebno napajanje.
3. **Žice povezuj dok je ploča bez struje.** Pogrešna žica na sekund je sasvim dovoljna.

## Arduino IDE: od nule do prvog programa

### Korak 1: instalacija

Preuzmi **Arduino IDE 2** sa zvaničnog sajta [arduino.cc/en/software](https://www.arduino.cc/en/software). Radi na Windows-u, macOS-u i Linuksu.

### Korak 2: povezivanje ploče

Poveži Uno USB kablom. U meniju **Tools → Board** izaberi *Arduino Uno*, a u **Tools → Port** port na kom se ploča pojavila (na Windows-u COM3, COM4 i slično, na macOS-u `/dev/cu.usbmodem...`).

> **Savet:** ako se port ne pojavljuje, a imaš klon ploče, verovatno ima čip CH340 umesto originalnog USB čipa. Potrebno je da instaliraš njegov drajver, pa ponovo priključiš kabl. Proveri i da kabl nije samo za punjenje; takvi kablovi nemaju žice za podatke.

### Korak 3: struktura programa

Arduino program se zove **sketch** i uvek ima dve funkcije:

```cpp
void setup() {
  // izvršava se JEDNOM, odmah po uključenju:
  // podešavanje pinova, pokretanje senzora i serijske veze
}

void loop() {
  // izvršava se ZAUVEK, iznova i iznova:
  // čitanje senzora, odluke, slanje podataka
}
```

### Korak 4: prvi program

Na pin 13 je već povezana mala LED dioda na ploči (označena sa **L**). Ovaj program je pali i gasi jednom u sekundi:

```cpp
const int LED = LED_BUILTIN; // pin 13 na Uno

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
}
```

Klikni na strelicu **Upload**. Kad se ispiše *Done uploading*, LED treba da trepće. Čestitamo, tvoj prvi program upravo radi na mikrokontroleru.

## Serijski monitor: Arduino ti priča šta radi

Arduino nema ekran, ali preko USB kabla može da ti šalje tekst. To je najvažniji alat za otkrivanje grešaka, i koristićemo ga u svakom koraku serije.

```cpp
unsigned long brojac = 0;

void setup() {
  Serial.begin(9600);           // brzina veze: 9600 bita u sekundi
  Serial.println(F("Arduino je pokrenut."));
}

void loop() {
  brojac++;
  Serial.print(F("Prolaz kroz loop: "));
  Serial.println(brojac);
  delay(1000);
}
```

Otvori ga ikonicom lupe u gornjem desnom uglu IDE-a i proveri da je brzina u donjem delu prozora ista kao u kodu (9600). Ako vidiš nečitljive znakove, brzine se ne poklapaju.

> **Savet:** pored serijskog monitora postoji i **Serial Plotter** (Tools → Serial Plotter). Ako šalješ samo brojeve, on ih crta kao grafikon uživo. Odličan je za posmatranje senzora.

## Bez `delay()`: kako Arduino radi više stvari odjednom

`delay(1000)` zaustavlja ceo program na jednu sekundu. Dok čeka, Arduino ne vidi ništa: ni taster, ni poruku sa GSM modula. U meteo stanici moramo istovremeno da čitamo senzore i da slušamo SMS poruke, pa koristimo drugi pristup: `millis()` vraća broj milisekundi od uključenja, a mi samo proveravamo da li je prošlo dovoljno vremena.

```cpp
const int LED = LED_BUILTIN;
const unsigned long INTERVAL_MS = 500;

unsigned long poslednjaPromena = 0;
bool upaljena = false;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  unsigned long sada = millis();

  // posao 1: trepni LED kad prođe INTERVAL_MS
  if (sada - poslednjaPromena >= INTERVAL_MS) {
    poslednjaPromena = sada;
    upaljena = !upaljena;
    digitalWrite(LED, upaljena ? HIGH : LOW);
  }

  // posao 2: istovremeno odgovaraj na serijski monitor
  if (Serial.available()) {
    char c = Serial.read();
    Serial.print(F("Primio sam: "));
    Serial.println(c);
  }
}
```

Ovaj obrazac (`if (sada - prosli >= interval)`) koristićemo u svakom narednom kodu u seriji. Oduzimanje je napisano baš ovako namerno: tako radi ispravno i kada se `millis()` posle oko 49 dana vrati na nulu.

## Biblioteke: tuđi trud koji štedi tvoj

Biblioteka je gotov kod koji je neko već napisao za određeni senzor ili modul. Instaliraju se iz IDE-a: **Tools → Manage Libraries**, upišeš naziv i klikneš *Install*.

Za ovu seriju ti trebaju:

| Biblioteka | Autor | Za koji korak |
| --- | --- | --- |
| DHT sensor library | Adafruit | 2: DHT11 |
| Adafruit Unified Sensor | Adafruit | 2: DHT11 (traži je prethodna) |
| Adafruit BMP280 Library | Adafruit | 3: BMP280 |
| SoftwareSerial | dolazi uz IDE | 5: SIM800L |

Kad IDE pita da li da instalira i zavisne biblioteke (*Install all*), potvrdi.

## Prototipska ploča (breadboard)

Senzore nećemo lemiti dok sve ne proradi. Koristimo **breadboard**, ploču sa rupicama u koju se žice samo utaknu. Važno je znati kako su rupice povezane iznutra:

- dve duge šine sa strane (označene sa `+` i `−`) povezane su celom dužinom: u njih ide napajanje i masa;
- u sredini su kratki redovi od po pet rupica, povezani poprečno;
- žleb na sredini razdvaja leve i desne redove.

Dobra navika: crvena žica uvek za plus, crna (ili siva) uvek za GND, a žute, plave i zelene za signale. Kada nešto ne radi, ovakav red ti štedi pola sata.

## Najčešće greške na početku

| Simptom | Najčešći uzrok | Rešenje |
| --- | --- | --- |
| `avrdude: stk500_recv(): programmer is not responding` | izabran pogrešan port ili nešto visi na D0/D1 | izaberi tačan port, skini žice sa D0 i D1 |
| Port se uopšte ne vidi | kabl samo za punjenje ili nema CH340 drajvera | probaj drugi kabl, instaliraj drajver |
| Nečitljivi znakovi u serijskom monitoru | različita brzina | ista vrednost u `Serial.begin()` i u monitoru |
| `'DHT' does not name a type` | biblioteka nije instalirana | instaliraj je kroz Library Manager |
| Ploča se resetuje kad se nešto uključi | potrošač vuče previše struje | zasebno napajanje i zajednički GND |

## Plan cele stanice

Evo kuda idemo. Svaki od narednih koraka dodaje po jedan modul, a na kraju sve radi zajedno na ovim pinovima:

| Modul | Pin modula | Arduino Uno | Napajanje |
| --- | --- | --- | --- |
| DHT11 | DATA | D2 | 5 V |
| MQ-135 | AO | A0 | 5 V |
| BMP280 | SDA / SCL | A4 / A5 | 3,3 V |
| SIM800L | TXD / RXD | D7 / D8 (preko delitelja) | zasebnih 4,0 V |

## Šta ti treba za celu seriju

- Arduino Uno R3 ili klon, sa USB kablom;
- prototipska ploča i komplet muško-muških i muško-ženskih žica;
- DHT11 modul (sa tri pina);
- BMP280 modul;
- MQ-135 modul;
- SIM800L modul sa antenom i SIM karticom (bez PIN koda);
- napajanje za SIM800L: Li-ion ćelija 18650 ili step-down (buck) modul od 2 A, kondenzator od 1000 µF i dva otpornika (10 kΩ i 20 kΩ);
- za kraj: 3D štampano kućište.

U sledećem koraku povezujemo prvi senzor i merimo temperaturu i vlažnost vazduha.

---
naslov: "Uvod u Arduino"
datum: 2025-11-24T03:11:14
kratakOpis: "Šta je Arduino, kako rade njegovi pinovi i komunikacije i zašto je i dalje prva stanica za elektroniku i prototipove."
kategorija: tutorijal
serija: meteo-stanica
redosled: 1
slika: ../../../assets/tut-arduino.png
slikaAlt: "Arduino Uno ploče"
---

## 1. Uvod: zašto Arduino?

Arduino je jedna od najuticajnijih platformi u istoriji modernog STEM obrazovanja i hobi elektronike. Kada se pojavio 2005. godine kao univerzitetski projekat u Italiji, malo ko je mogao da pretpostavi da će bukvalno promeniti način na koji ljudi uče programiranje i elektroniku. Danas je Arduino globalni fenomen i postao je sinonim za brzu izradu prototipova, automatizaciju, senzorske sisteme i kreativne tehnološke projekte.

Njegova snaga je u jednostavnosti. Dok su mikrokontroleri 90-ih godina zahtevali kompleksna razvojna okruženja, posebne programatore, specijalne kablove i napredno znanje, Arduino je sve to pojednostavio. Uveo je logičnu raspodelu pinova, standardizovane ploče, besplatan softver i impresivnu biblioteku primera.

Na jednoj ploči dobiješ „mozak“ koji može da čita senzore, upravlja motorima, komunicira radio-modulima, pokreće LED ekrane, nadgleda temperaturu, vlagu i pritisak, sve u realnom vremenu. Ako želiš da napraviš nešto brzo, Arduino je uvek prva stanica.

Posle gotovo dve decenije, Arduino i dalje zadržava primat kao najpopularniji alat za elektroniku u školama, makerspace-ovima, univerzitetima, tehničkim klubovima i industrijskom prototipovanju. Shvatiti Arduino znači razumeti osnove modernog IoT sveta.

## 2. Šta je Arduino zapravo?

Arduino je hardversko-softverski ekosistem. To znači da se sastoji od:

- **hardvera:** fizičke ploče sa mikrokontrolerom (Uno, Nano, Mega, Due itd.);
- **softvera:** Arduino IDE, biblioteke i kompajler;
- **zajednice:** globalna mreža korisnika koja deli primere, tutorijale i biblioteke;
- **standardizacije:** pinovi, raspored, komunikacione magistrale, iste biblioteke.

U centru ploče nalazi se **mikrokontroler**, mali programabilni čip koji izvršava kôd. On može da:

- čita analogne signale (npr. sa MQ senzora);
- čita digitalne signale (npr. prekidači, digitalni senzori);
- generiše PWM (upravljanje motorima, LED trakama);
- komunicira preko I2C, SPI ili UART;
- upravlja modulima (LoRa, Bluetooth, WiFi…).

Ono što Arduino izdvaja je to što koristi *običan USB kabl* za programiranje i napajanje. Nije potreban poseban programator, sve je integrisano.

## 3. Evolucija Arduina

Arduino Uno (ATmega328P) je i dalje najpoznatiji model. Ali Arduino porodica je ogromna:

- **Arduino Uno R3 / R4**
- **Arduino Nano i Nano Every**
- **Arduino Mega 2560**
- **Arduino Leonardo (ATmega32u4)**
- **Arduino Due (ARM Cortex-M3)**
- **Arduino Nicla, Portenta, Giga (napredni uređaji)**
- **Arduino MKR i IoT serija**

Uno je postao legenda jer nudi *dovoljno pinova, jednostavan dizajn, robusnost i kompatibilnost* sa praktično svim hobi senzorima.

Nano je Uno „u malom“, idealan za finalne projekte koji treba da budu kompaktni.

Mega se koristi kada treba mnogo pinova (robotika, CNC, veliki sistemi).

Due i Portenta su ogromni skokovi performansi (ARM arhitektura), ali zahtevaju više znanja.

## 4. Arduino Uno detaljno

Uno poseduje:

- **14 digitalnih pinova (D0 do D13)**
- **6 analognih ulaza (A0 do A5)**
- **6 PWM izlaza**
- **I2C (SDA/SCL)**
- **SPI (MISO/MOSI/SCK)**
- **UART (TX/RX)**
- **Reset pin**
- **5V i 3.3V napajanje**

Mikrokontroler ATmega328P radi na **16 MHz**, ima 32 KB flash memorije i 2 KB SRAM-a. Za hobi elektroniku, ovo je više nego dovoljno.

## 5. Digitalni pinovi

Digitalni pinovi mogu da budu **ulaz (INPUT)** ili **izlaz (OUTPUT)**.

U režimu izlaza mogu da šalju vrednosti HIGH (5V) i LOW (0V). U režimu ulaza čitaju da li je napon na pinu visok ili nizak.

Digitalni pinovi služe za tastere, LED-ove, modeme, servo motore, prekidače i digitalne senzore (DHT11, DHT22, trigger/echo ultrazvuka…).

## 6. PWM: simuliranje analognog signala

PWM (Pulse Width Modulation) je tehnika kojom digitalni pin može da se „ponaša“ kao analogni. Arduino PWM radi na 490 Hz ili 980 Hz, u zavisnosti od pina.

Kada vidiš ~ na ploči, to znači PWM (D3, D5, D6, D9, D10, D11).

PWM omogućava:

- kontrolu jačine svetla LED-ova;
- brzinu motora;
- poziciju serva;
- simuliranje analognih izlaza.

## 7. Analogni pinovi

Analogni pinovi A0 do A5 pretvaraju napon u broj između 0 i 1023 (10-bitni ADC). Koriste se za:

- gas senzore (MQ-135, MQ-2…);
- UV fotodiode;
- potenciometre;
- svetlosne otpornike (LDR);
- senzore vlage tla;
- analogne mikrofone.

Šta god daje promenljiv napon, može na analogni pin.

## 8. I2C komunikacija

I2C omogućava povezivanje više uređaja na samo dve žice: **SDA** (podaci) i **SCL** (takt). Svaki uređaj ima svoju adresu.

Savršeno je za BMP280, BME280, OLED ekrane, RTC module, EEPROM i IMU senzore (MPU6050, BNO055, MPU9250).

I2C je izuzetno praktičan jer omogućava da 10 i više uređaja radi preko dve linije bez zauzimanja mnogo pinova.

## 9. SPI komunikacija

SPI je brza komunikacija (MHz opseg). Koristi 4 linije: MISO, MOSI, SCK i SS (Chip Select).

Koristi se za LoRa module, SD kartice, TFT ekrane, ADC/DAC čipove, napredne radio module i bežične primopredajnike. Kad god treba BRZA komunikacija, SPI je izbor.

## 10. UART (serijska komunikacija)

Služi za komunikaciju sa računarom, GPS module, SIM800L, LoRa E32 module i ESP8266/ESP32 (ako rade u AT modu). Koristi linije TX (slanje) i RX (prijem).

Glavni način debagovanja je upravo preko UART-a.

## 11. Arduino IDE

Arduino IDE je najjednostavniji razvojni alat. Obuhvata editor koda, kompajler, uploader, Serial Monitor, Serial Plotter i menadžer biblioteka (Library Manager). Jednostavan je, ali moćan.

Minimalni program:

```cpp
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}
```

Ovo trepće LED-om, „Hello World“ elektronike.

## 12. Biblioteke: srce jednostavnosti

Arduino biblioteke omogućavaju korišćenje kompleksnih modula sa samo nekoliko linija koda.

Za BMP280:

```cpp
bmp.begin();
bmp.readTemperature();
bmp.readPressure();
```

Za DHT:

```cpp
dht.readTemperature();
dht.readHumidity();
```

Bez biblioteka bi sve ovo zahtevalo desetine stranica niskonivojskog C koda.

## 13. Senzori i Arduino

Arduino je najjači kad radi sa senzorima. Najpopularnije kategorije:

- **Temperatura i vlaga:** DHT11, DHT22, SHT21, BME280
- **Pritisak i visina:** BMP180, BMP280, MPL3115A2
- **Gasovi:** MQ-2, MQ-135, MQ-7, MQ-8
- **PM čestice:** PMS5003, GP2Y1010AU0F, SPS30
- **Svetlo i UV:** LDR, UV fotodiode, GUVA-S12SD, VEML6070
- **Pokret i orijentacija:** MPU6050, MPU9250, BNO055
- **Komunikacija:** LoRa SX1278, NRF24L01, Bluetooth HC-05, ESP8266 WiFi
- **Ekrani:** LCD 1602, OLED 128×64, TFT displeji

Arduino sve ovo podržava direktno.

## 14. Napajanje i stabilnost

Arduino se može napajati preko:

- **USB-a (5V)**
- **DC ulaza (7 do 12V)**
- **VIN pina (7 do 12V)**
- **5V pina (direktno)**, pažljivo!

Pravila stabilnog rada:

- ne preopteretiti 5V regulator;
- koristiti eksterno napajanje za motore;
- razdvojiti GND kada je to potrebno;
- koristiti kondenzatore za filtriranje;
- izbegavati dugačke žice;
- pravilno uzemljiti module.

Za stabilne meteo stanice napajanje mora biti ČISTO.

## 15. Breadboard i prototipovanje

Breadboard je idealan za početni razvoj: ne zahteva lemljenje, lako se menja, vizuelno je jasan i kompatibilan sa Arduino rasporedom.

Ali breadboard NIKAD nije za finalni projekat: smetnje, labavi kontakti, oksidacija. Finalne stanice se rade na prototip pločama, stripboard-u ili namenskom PCB-u.

## 16. Debagovanje i serijski monitor

Najvažniji alat pri radu sa Arduinom je **Serial Monitor**. Koristimo ga da:

- vidimo vrednosti senzora;
- testiramo komunikaciju;
- pratimo greške;
- logujemo podatke;
- proverimo LoRa poruke;
- proverimo rad motora i servo komandi.

Bez debug poruka, rad u elektronici je „slepa vožnja“.

## 17. Arduino i LoRa

Arduino i LoRa su fantastična kombinacija za meteo stanice, daljinske senzorske mreže, poljoprivredne sisteme i IoT projekte.

LoRa omogućava slanje podataka na:

- oko 1 km u urbanom okruženju;
- 5 do 10 km u ruralnom okruženju;
- preko 20 km sa direktnom vidljivošću.

Arduino lako komunicira sa SX1278/1276 modulima.

## 18. Arduino u realnom svetu

Arduino projekti se koriste za kontrolu temperature u plastenicima, pametne bašte, merenje kvaliteta vazduha u kućama, kontrolu životnih uslova u terarijumima, edukaciju u srednjim školama, univerzitetske laboratorije, brzo prototipovanje IoT uređaja i startape koji počinju od prototip faze.

Arduino je most između ideje i stvarnog sveta.

## 19. Arduino ili Raspberry Pi

Važno je jasno razlikovati ova dva uređaja.

**Arduino** je mikrokontroler: izvršava zadatke u realnom vremenu, ponaša se predvidljivo, idealan je za senzore i troši malo energije.

**Raspberry Pi** je mini računar: pokreće Linux, idealan je za obradu podataka, servere i kamere i radi na višim nivoima aplikacija.

Najbolji sistemi koriste **i jedno i drugo**.

## 20. Bezbednost i zaštita

Pravila:

- nikada ne spajati 12V direktno na pin;
- koristiti otpornike za LED;
- uvek proveriti GND;
- proveriti pinout modula;
- zaštititi 3.3V komponente od 5V logike;
- koristiti level shifter kada je potrebno.

Arduino je robustan, ali nije neuništiv.

## 21. Dobre prakse u pisanju koda

- koristiti funkcije;
- koristiti komentare;
- ne koristiti `delay` previše;
- koristiti `millis()` za ozbiljne projekte;
- logički raspodeliti kod;
- izbegavati globalne promenljive;
- strukturirati senzorske funkcije.

## 22. Arduino i memorija

ATmega328P ima 32 KB flash memorije, 2 KB SRAM-a i 1 KB EEPROM-a. Zato je potrebno:

- optimizovati stringove;
- izbegavati ogromne nizove;
- koristiti PROGMEM kada treba;
- pažljivo birati biblioteke.

## 23. Napredne teme

Prekidi (interrupts), tajmeri, watchdog, režimi spavanja, analogna referenca, direktno upravljanje registrima i optimizacija memorije. Ove teme prave ogromnu razliku u ozbiljnim projektima.

## 24. Arduino u industriji

Iako Arduino nije PLC, vrlo često se koristi u automatizaciji, istraživanju, prototipovanju, senzorskim mrežama, testiranju proizvoda i kontrolnim sistemima malog opsega. Startapi i univerziteti ga obožavaju za prvu fazu razvoja.

## 25. Zaključak

Arduino predstavlja savršenu ravnotežu između snage i jednostavnosti. Dovoljno je jak za ozbiljne projekte, a dovoljno jednostavan da apsolutni početnik može da napravi svoj sistem za nekoliko minuta. Sa velikom zajednicom, hiljadama biblioteka i praktično neograničenim brojem dostupnih senzora, Arduino ostaje ključni alat modernog STEM sveta.

Razumeti Arduino znači moći stvoriti, meriti, automatizovati i povezati svet oko sebe, od najjednostavnijih kućnih uređaja do kompleksnih IoT sistema i prototipova budućih proizvoda. Zato je i dalje temelj učenja elektronike, robotike i programiranja širom sveta.

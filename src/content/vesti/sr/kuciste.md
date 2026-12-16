---
naslov: "Kućište i sklapanje stanice"
datum: 2025-11-27T11:20:16
kratakOpis: "Završni korak: sve u jedan program, napajanje za ceo sistem, 3D štampano kućište koje ne laže termometar i stanica koja na SMS odgovara svim merenjima."
kategorija: tutorijal
serija: meteo-stanica
redosled: 6
slika: ../../../assets/tut-kuciste.png
slikaAlt: "3D štampano kućište meteo stanice"
---

Pet koraka, pet delova, i svaki radi za sebe. Ovde ih spajamo u jednu stanicu: jedan program koji meri sve, prati trend pritiska, odgovara na SMS i sam javlja kada naglo pada pritisak; jedno napajanje za ceo sistem; i kućište koje štiti elektroniku, a da pritom ne kvari merenja.

[Preuzmi 3D model kućišta (.7z, 28 KB)](/preuzimanja/3D-model-kucista.7z)

## Zašto je kućište važnije nego što izgleda

Najlakši način da napraviš lošu meteo stanicu je da dobre senzore zatvoriš u kutiju. Sunce zagreje kutiju, grejač MQ-135 zagreje vazduh unutra, Arduino i regulatori dodaju svoje, i termometar pokazuje pet stepeni više nego napolju. Vlažnost je tada pogrešna, a sa njom i tačka rose.

Meteorološke službe ovaj problem rešavaju **meteorološkim zaklonom**: belom kućicom sa žaluzinama kroz koje vazduh slobodno prolazi, a sunce i kiša ne dopiru do instrumenata. Naše kućište prati istu ideju u malom:

- **svetla boja**, da odbija sunce umesto da ga upija;
- **otvori za vazduh** sa obe strane, da se vazduh oko senzora stalno menja;
- **senzori odvojeni od toplih delova**: DHT11 i BMP280 dole, MQ-135 i elektronika iznad ili u posebnom delu;
- **zaštita odozgo**, da kiša ne pada direktno na senzore.

## Štampanje kućišta

Model se sastoji iz tri dela, da bi se lakše štampao:

| Fajl | Deo | Dimenzije | Podrška |
| --- | --- | --- | --- |
| `stanica main.stl` | telo kućišta | 110 × 110 × 80 mm | potrebna |
| `stanica krov.stl` | krov | 100 × 100 × 5 mm | nije potrebna |
| `stanica front.stl` | prednja ploča | 30 × 2 × 40,5 mm | nije potrebna |

Za sve delove dovoljna je ispuna (infill) od 10 % ili više. Arhiva sadrži i kratko uputstvo (`read.me.txt`).

| Materijal | Napolju | Napomena |
| --- | --- | --- |
| PLA | ne preporučuje se | omekšava već oko 55 do 60 °C, a kutija na letnjem suncu lako dostigne toliko; dobar za probu i stanicu u prostoriji |
| PETG | dobar izbor | podnosi više temperature i vlagu, lako se štampa |
| ASA | najbolji izbor | otporan na UV zračenje i vremenske uslove; traži štampač sa zatvorenom komorom |

Nekoliko podešavanja koja se isplate kod delova koji stoje napolju:

- **bela ili svetlosiva** plastika;
- najmanje **3 zida** (perimetra), zbog čvrstine i vodonepropusnosti; ispuna od 10 % je dovoljna, a 20 % daje čvršće kućište za napolje;
- otvori za vazduh okrenuti **nadole i ukoso**, da kiša ne ulazi;
- rupe za šrafove proveri na probnom komadu pre nego što odštampaš ceo model.

> **Savet:** ako stanica stoji u prostoriji ili na terasi pod krovom, PLA je sasvim u redu. Pravilo o temperaturi važi tek kada kućište stoji na direktnom suncu.

## Gde postaviti stanicu

Stanica meri vazduh na mestu gde stoji, zato mesto određuje kvalitet podataka:

1. **Visina oko 1,5 m iznad tla**, kao kod pravih meteoroloških stanica (preporuka je 1,25 do 2 m).
2. **Iznad trave ili zemlje**, ne iznad betona ili asfalta, koji se zagrevaju i zrače toplotu.
3. **Daleko od zidova**, posebno južnih, i od klima uređaja, dimnjaka i ventilacionih otvora.
4. **Sa signalom**: proveri `AT+CSQ` na samom mestu pre nego što sve pričvrstiš.

## Napajanje cele stanice

Sada kada sve radi zajedno, sabiramo potrošnju:

| Deo | Napon | Struja |
| --- | --- | --- |
| Arduino Uno | 5 V | oko 50 mA |
| MQ-135 (grejač) | 5 V | oko 150 mA |
| DHT11 i BMP280 | 5 V i 3,3 V | ispod 2 mA |
| SIM800L | 4,0 V | u mirovanju par mA, pri slanju do 2 A |

Najčistije rešenje je **jedan adapter od 12 V / 2 A i dva step-down (buck) modula**:

- prvi podešen na **5,0 V**, za Arduino (na pin 5V) i MQ-135;
- drugi podešen na **4,0 V**, za SIM800L, sa kondenzatorom od 1000 µF uz modul.

Svi GND-ovi idu u jednu zajedničku tačku. Oba buck modula podesi multimetrom **pre** povezivanja, kao u prethodnom koraku.

> **Pažnja:** zašto ne samo 12 V na VIN Arduina? Regulator na ploči bi tada morao da pretvori u toplotu (12 − 5) × 0,2 A = 1,4 W. To je previše za njega: grejao bi se do granice isključenja i, uz to, grejao vazduh oko senzora. Buck modul isti posao radi sa malo gubitaka.

Za učenje i testiranje na stolu dovoljno je i ono što smo koristili do sada: Arduino na USB kablu, a SIM800L na Li-ion ćeliji 18650.

## Sklapanje, korak po korak

Ne povezuj sve odjednom. Ako nešto ne radi, nećeš znati šta. Dodaj deo po deo i posle svakog proveri:

1. **Arduino sam:** učitaj program, otvori serijski monitor, vidiš poruku `ATOM meteo stanica se pokrece...`.
2. **+ DHT11 (D2):** pošalji `s` u serijskom monitoru; temperatura i vlažnost imaju brojeve umesto `--`.
3. **+ BMP280 (A4, A5, 3.3V):** nema poruke `BMP280 nije pronadjen.`, a pritisak u izveštaju je blizu vrednosti iz prognoze.
4. **+ MQ-135 (A0):** posle 3 minuta zagrevanja pošalji `k` u čistom vazduhu; izveštaj pokazuje indeks vazduha.
5. **+ SIM800L (D7, D8, zasebno napajanje):** pojavljuje se `SIM800L spreman.`, a LED na modulu trepće na 3 sekunde.
6. **Prvi SMS:** sa dozvoljenog broja pošalji `STANJE`. Odgovor stiže za 15 do 30 sekundi.

Tek kada sve ovo prođe na stolu, prebaci elektroniku u kućište. Žice učvrsti, a za konačnu verziju razmisli o lemljenju na univerzalnu pločicu umesto prototipske; utaknute žice se napolju vremenom olabave.

Konačan raspored pinova:

| Modul | Pin modula | Arduino Uno | Napajanje |
| --- | --- | --- | --- |
| DHT11 | DATA | D2 | 5 V |
| MQ-135 | AO | A0 | 5 V |
| BMP280 | SDA / SCL | A4 / A5 | 3,3 V |
| SIM800L | TXD / RXD | D7 / D8 (preko delitelja) | zasebnih 4,0 V |

Svi GND-ovi su spojeni u jednu zajedničku tačku.

## Završni program

Ovo je ceo program stanice. Sastavljen je od delova koje već poznaješ iz prethodnih koraka, uz nekoliko izmena da bi sve radilo zajedno pouzdano:

- **Senzori se mere na 10 sekundi**, uz ublažavanje proseka, a pritisak se pamti na 15 minuta za trend od 3 sata.
- **SMS poruke se ne čekaju, već se proveravaju** na 15 sekundi komandom `AT+CMGL`. Objašnjenje je ispod.
- **Alarm pritiska**: ako pritisak padne za 3 hPa ili više za tri sata, stanica sama šalje SMS. Posle toga ćuti najmanje 6 sati, da ne bi trošila kredit.
- **Kalibracija MQ-135** se čita iz EEPROM-a, a nova se pravi slanjem slova `k` u serijskom monitoru.
- **Ceo izveštaj staje u jednu SMS poruku** od 160 znakova.

Pre učitavanja promeni tri vrednosti na vrhu: svoj broj telefona, nadmorsku visinu i I2C adresu BMP280.

```cpp
/*
  ATOM meteo stanica
  DHT11 (D2) + BMP280 (I2C, A4/A5) + MQ-135 (A0) + SIM800L (D7/D8)
  SMS komande sa dozvoljenog broja: STANJE, POMOC
*/
#include <Wire.h>
#include <DHT.h>
#include <Adafruit_BMP280.h>
#include <SoftwareSerial.h>
#include <EEPROM.h>
#include <math.h>
#include <ctype.h>

// ---------- Podešavanja: ovo menjaš za svoju stanicu ----------
const char DOZVOLJEN_BROJ[] = "+3816XXXXXXXX"; // samo ovaj broj dobija odgovor
const float NADMORSKA_VISINA = 80.0;          // metri, za pritisak na nivou mora
const uint8_t BMP_ADRESA = 0x76;              // prema I2C skeneru
const bool ALARM_PRITISKA = true;             // SMS kad pritisak naglo pada
const float PRAG_ALARMA = -3.0;               // hPa za 3 sata

// ---------- Pinovi ----------
const uint8_t DHT_PIN = 2;
const uint8_t MQ_PIN = A0;
SoftwareSerial sim(7, 8); // RX, TX

// ---------- Vremena ----------
const unsigned long MERENJE_MS = 10000UL;           // senzori na 10 s
const unsigned long PORUKE_MS = 15000UL;            // provera SMS na 15 s
const unsigned long UZORAK_MS = 15UL * 60 * 1000;   // pritisak za trend na 15 min
const unsigned long ZAGREVANJE_MS = 3UL * 60 * 1000; // MQ-135
const unsigned long PAUZA_ALARMA_MS = 6UL * 60 * 60 * 1000;
const uint8_t BROJ_UZORAKA = 13;                    // 12 razmaka = 3 sata
const float ALFA = 0.3;
const float RL = 10.0;
const uint32_t POTPIS = 0xA7041355;

DHT dht(DHT_PIN, DHT11);
Adafruit_BMP280 bmp;

// ---------- Stanje merenja ----------
struct Merenje {
  float temperatura = NAN; // DHT11
  float vlaznost = NAN;    // DHT11
  float pritisak = NAN;    // BMP280, sveden na nivo mora
  float tempBmp = NAN;     // BMP280
  float odnosMq = NAN;     // Rs/R0
} m;

float istorija[BROJ_UZORAKA];
uint8_t sacuvano = 0;
float r0 = NAN;
bool bmpRadi = false;

unsigned long tMerenje = 0, tPoruke = 0, tUzorak = 0, tAlarm = 0;
bool alarmPoslat = false;

char red[100];

// =============== Pomoćne funkcije ===============

float ublazi(float staro, float novo) {
  return isnan(staro) ? novo : staro + ALFA * (novo - staro);
}

float tackaRose(float t, float h) {
  const float a = 17.62, b = 243.12;
  float g = log(h / 100.0) + (a * t) / (b + t);
  return (b * g) / (a - g);
}

float promenaPritiska() {
  if (sacuvano < BROJ_UZORAKA) return NAN;
  return istorija[BROJ_UZORAKA - 1] - istorija[0];
}

int indeksVazduha() {
  if (isnan(m.odnosMq)) return -1;
  return constrain((int)((m.odnosMq - 0.3) / 0.7 * 100.0), 0, 100);
}

const char* opisVazduha(int i) {
  if (i < 0)   return "nema podatka";
  if (i >= 80) return "odlican";
  if (i >= 60) return "dobar";
  if (i >= 40) return "umeren";
  if (i >= 20) return "los";
  return "vrlo los";
}

// Broj u tekst sa zadatim brojem decimala (snprintf na AVR ne zna %f)
char* broj(float v, uint8_t dec, char* buf) {
  if (isnan(v)) { strcpy(buf, "--"); return buf; }
  dtostrf(v, 0, dec, buf);
  return buf;
}

// =============== Senzori ===============

float citajRs() {
  long zbir = 0;
  for (uint8_t i = 0; i < 32; i++) { zbir += analogRead(MQ_PIN); delay(2); }
  float sirovo = max(zbir / 32.0, 1.0);
  return RL * (1023.0 / sirovo - 1.0);
}

void izmeri() {
  float h = dht.readHumidity();
  float t = dht.readTemperature();
  if (!isnan(h) && !isnan(t)) {
    m.temperatura = ublazi(m.temperatura, t);
    m.vlaznost = ublazi(m.vlaznost, h);
  }

  if (bmpRadi) {
    float p = bmp.readPressure() / 100.0;
    if (!isnan(p) && p > 300) {
      m.pritisak = bmp.seaLevelForAltitude(NADMORSKA_VISINA, p);
      m.tempBmp = bmp.readTemperature();
    }
  }

  if (millis() > ZAGREVANJE_MS && !isnan(r0)) {
    m.odnosMq = ublazi(m.odnosMq, citajRs() / r0);
  }
}

void zapamtiPritisak() {
  if (isnan(m.pritisak)) return;
  for (uint8_t i = 0; i < BROJ_UZORAKA - 1; i++) istorija[i] = istorija[i + 1];
  istorija[BROJ_UZORAKA - 1] = m.pritisak;
  if (sacuvano < BROJ_UZORAKA) sacuvano++;
}

void kalibrisiMq() {
  float zbir = 0;
  for (uint8_t i = 0; i < 10; i++) { zbir += citajRs(); delay(200); }
  r0 = zbir / 10.0;
  struct { uint32_t potpis; float r0; } k = { POTPIS, r0 };
  EEPROM.put(0, k);
  m.odnosMq = NAN;
  Serial.println(F("MQ-135 kalibrisan i sacuvan."));
}

void ucitajKalibraciju() {
  struct { uint32_t potpis; float r0; } k;
  EEPROM.get(0, k);
  if (k.potpis == POTPIS && k.r0 > 0) r0 = k.r0;
}

// =============== SIM800L ===============

bool cekaj(const char* ocekivano, unsigned long timeoutMs) {
  size_t n = strlen(ocekivano), poklapanje = 0;
  unsigned long pocetak = millis();
  while (millis() - pocetak < timeoutMs) {
    while (sim.available()) {
      char c = sim.read();
      if (c == ocekivano[poklapanje]) { if (++poklapanje == n) return true; }
      else poklapanje = (c == ocekivano[0]) ? 1 : 0;
    }
  }
  return false;
}

bool komanda(const char* at, const char* ocekivano = "OK", unsigned long timeoutMs = 2000) {
  while (sim.available()) sim.read();
  sim.println(at);
  return cekaj(ocekivano, timeoutMs);
}

// Čita jedan neprazan red odgovora u red[]
bool citajRed(unsigned long timeoutMs) {
  uint8_t n = 0;
  unsigned long pocetak = millis();
  while (millis() - pocetak < timeoutMs) {
    if (!sim.available()) continue;
    char c = sim.read();
    if (c == '\r') continue;
    if (c == '\n') {
      if (n == 0) continue;
      red[n] = '\0';
      return true;
    }
    if (n < sizeof(red) - 1) red[n++] = c;
  }
  red[n] = '\0';
  return false;
}

// Kopira k-to polje pod navodnicima (od 1) iz teksta
bool poljeUNavodnicima(const char* s, uint8_t k, char* izlaz, size_t vel) {
  for (uint8_t i = 1; i <= k; i++) {
    s = strchr(s, '"');
    if (!s) return false;
    const char* kraj = strchr(s + 1, '"');
    if (!kraj) return false;
    if (i == k) {
      size_t d = kraj - s - 1;
      if (d >= vel) return false;
      memcpy(izlaz, s + 1, d);
      izlaz[d] = '\0';
      return true;
    }
    s = kraj + 1;
  }
  return false;
}

int jacinaSignala() {
  while (sim.available()) sim.read();
  sim.println(F("AT+CSQ"));
  if (!cekaj("+CSQ: ", 2000)) return -1;
  int csq = sim.parseInt();
  return (csq >= 0 && csq <= 31) ? csq : -1;
}

bool posaljiSms(const char* broj, const char* tekst) {
  sim.print(F("AT+CMGS=\""));
  sim.print(broj);
  sim.println('"');
  if (!cekaj(">", 5000)) return false;
  sim.print(tekst);
  sim.write(26);
  return cekaj("+CMGS:", 60000);
}

void pokreniSim() {
  delay(3000);
  bool ok = false;
  for (uint8_t i = 0; i < 5 && !ok; i++) ok = komanda("AT");
  komanda("ATE0");                   // bez eha: odgovori su čistiji
  komanda("AT+CMGF=1");              // tekstualni SMS
  komanda("AT+CNMI=0,0,0,0,0");      // poruke se samo čuvaju, mi ih tražimo
  komanda("AT+CMGD=1,4", "OK", 5000); // počni od prazne kartice
  Serial.println(ok ? F("SIM800L spreman.") : F("SIM800L ne odgovara."));
}

// =============== Izveštaj i komande ===============

void napraviIzvestaj(char* out, size_t vel) {
  char t[8], h[8], p[9], d[8], r[8];
  float promena = promenaPritiska();
  int iv = indeksVazduha();

  int n = snprintf(out, vel,
    "ATOM meteo stanica\nTemp: %s C\nVlaznost: %s %%\nPritisak: %s hPa",
    broj(m.temperatura, 1, t), broj(m.vlaznost, 0, h), broj(m.pritisak, 1, p));

  if (!isnan(promena)) {
    n += snprintf(out + n, vel - n, " (%s%s/3h)", promena > 0 ? "+" : "", broj(promena, 1, d));
  }
  if (!isnan(m.temperatura) && !isnan(m.vlaznost)) {
    n += snprintf(out + n, vel - n, "\nRosa: %s C", broj(tackaRose(m.temperatura, m.vlaznost), 1, r));
  }
  if (iv >= 0) n += snprintf(out + n, vel - n, "\nVazduh: %d/100 %s", iv, opisVazduha(iv));
  else         n += snprintf(out + n, vel - n, "\nVazduh: %s", millis() < ZAGREVANJE_MS ? "zagrevanje" : "nije kalibrisan");
  snprintf(out + n, vel - n, "\nSignal: %d/31", jacinaSignala());
}

void odgovori(const char* posiljalac, char* tekst) {
  for (char* c = tekst; *c; c++) *c = toupper(*c);
  char poruka[161];

  if (strncmp(tekst, "STANJE", 6) == 0) {
    napraviIzvestaj(poruka, sizeof(poruka));
  } else {
    strcpy(poruka, "Komande:\nSTANJE: sva merenja");
  }
  Serial.print(F("Odgovaram: "));
  Serial.println(posaljiSms(posiljalac, poruka) ? F("poslato") : F("nije uspelo"));
}

void proveriPoruke() {
  while (sim.available()) sim.read();
  sim.println(F("AT+CMGL=\"REC UNREAD\""));

  char kandidat[20] = "", posiljalac[20] = "", tekst[24] = "";
  bool sledeciJeTekst = false, imaKomandu = false;

  while (citajRed(5000)) {
    if (strcmp(red, "OK") == 0 || strcmp(red, "ERROR") == 0) break;
    if (strncmp(red, "+CMGL:", 6) == 0) {
      // +CMGL: 1,"REC UNREAD","+3816...","","26/02/10,13:49:56+04"
      sledeciJeTekst = poljeUNavodnicima(red, 2, kandidat, sizeof(kandidat));
    } else if (sledeciJeTekst) {
      sledeciJeTekst = false;
      Serial.print(F("SMS od ")); Serial.print(kandidat);
      Serial.print(F(": ")); Serial.println(red);
      if (!imaKomandu && strcmp(kandidat, DOZVOLJEN_BROJ) == 0) {
        strcpy(posiljalac, kandidat);
        strncpy(tekst, red, sizeof(tekst) - 1);
        imaKomandu = true;
      }
    }
  }
  komanda("AT+CMGD=1,1", "OK", 5000); // obriši pročitane poruke
  if (imaKomandu) odgovori(posiljalac, tekst);
}

void proveriAlarm() {
  if (!ALARM_PRITISKA) return;
  float promena = promenaPritiska();
  if (isnan(promena)) return;

  if (promena > PRAG_ALARMA + 1.0) alarmPoslat = false; // pad je prošao
  if (alarmPoslat || promena > PRAG_ALARMA) return;
  if (tAlarm != 0 && millis() - tAlarm < PAUZA_ALARMA_MS) return;

  char poruka[161], d[8], p[9];
  snprintf(poruka, sizeof(poruka),
           "ATOM stanica: pritisak naglo pada (%s hPa za 3h, sada %s hPa). Moguce nevreme.",
           broj(promena, 1, d), broj(m.pritisak, 1, p));
  if (posaljiSms(DOZVOLJEN_BROJ, poruka)) {
    alarmPoslat = true;
    tAlarm = millis();
  }
}

// =============== Glavni program ===============

void setup() {
  Serial.begin(9600);
  sim.begin(9600);
  Serial.println(F("ATOM meteo stanica se pokrece..."));

  dht.begin();
  bmpRadi = bmp.begin(BMP_ADRESA);
  if (bmpRadi) {
    bmp.setSampling(Adafruit_BMP280::MODE_NORMAL, Adafruit_BMP280::SAMPLING_X2,
                    Adafruit_BMP280::SAMPLING_X16, Adafruit_BMP280::FILTER_X16,
                    Adafruit_BMP280::STANDBY_MS_500);
  } else {
    Serial.println(F("BMP280 nije pronadjen."));
  }
  ucitajKalibraciju();
  pokreniSim();
}

void loop() {
  unsigned long sada = millis();

  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'k') kalibrisiMq();
    if (c == 's') { char izv[161]; napraviIzvestaj(izv, sizeof(izv)); Serial.println(izv); }
  }

  if (sada - tMerenje >= MERENJE_MS) {
    tMerenje = sada;
    izmeri();
    if (sacuvano == 0 || sada - tUzorak >= UZORAK_MS) {
      tUzorak = sada;
      zapamtiPritisak();
      proveriAlarm();
    }
  }

  if (sada - tPoruke >= PORUKE_MS) {
    tPoruke = sada;
    proveriPoruke();
  }
}
```

Program zauzima oko 26 KB od 32 KB flash memorije i oko 1,3 KB od 2 KB RAM-a, pa ima još malo mesta za tvoje dodatke.

### Zašto poruke proveravamo, umesto da ih čekamo

U prethodnom koraku modul je svaku novu poruku odmah slao Arduinu (`AT+CNMI=1,2,0,0,0`). Dok je SIM800L bio sam, to je radilo savršeno. U celoj stanici postoji problem: dok čita DHT11, biblioteka na nekoliko milisekundi isključuje prekide (*interrupts*), jer mora precizno da meri impulse od par desetina mikrosekundi. Za to vreme `SoftwareSerial` ne vidi znakove koji stižu sa modula, pa bi poruka koja stigne baš tada izgubila deo teksta.

Zato ovde modulu kažemo da poruke samo čuva (`AT+CNMI=0,0,0,0,0`), a Arduino ih sam traži komandom `AT+CMGL="REC UNREAD"` kada mu odgovara, nikad dok meri. Poruka nikad ne dolazi u pogrešnom trenutku, jer Arduino bira trenutak. Ovo je čest obrazac u ugrađenim sistemima: kad dva posla ne smeju da se preklope, jedan od njih ne sme da „upada“ kad hoće.

### Primer odgovora

Kada na `STANJE` sve radi, na telefon stiže ovakva poruka:

```text
ATOM meteo stanica
Temp: 21.4 C
Vlaznost: 48 %
Pritisak: 1016.2 hPa (-1.4/3h)
Rosa: 9.9 C
Vazduh: 82/100 odlican
Signal: 18/31
```

## Provera pre postavljanja napolje

- [ ] Stanica radi bez prekida najmanje 24 sata na stolu.
- [ ] MQ-135 je kalibrisan u čistom vazduhu.
- [ ] Na `STANJE` stiže izveštaj, a na nepoznatu komandu spisak komandi.
- [ ] Poruka sa drugog broja ne dobija odgovor.
- [ ] Na mestu postavljanja `AT+CSQ` je 10 ili više.
- [ ] Sve žice su učvršćene, a otvori kućišta nisu zatvoreni žicama.
- [ ] SIM kartica ima dovoljno kredita i ne ističe uskoro.

## Šta dalje

Stanica je gotova, ali ovo je tek početak. Nekoliko ideja za nadogradnju, od lakših ka težim:

- **DHT22 umesto DHT11**, za merenje ispod nule i veću tačnost (menja se jedna reč u kodu).
- **Senzor čestica** (PM2.5 i PM10), za pravi podatak o zagađenju vazduha.
- **Kišomer ili anemometar** (brzina vetra), preko digitalnog pina i brojanja impulsa.
- **Solarno napajanje**: mali solarni panel, punjač za Li-ion ćeliju i režim spavanja između merenja.
- **Slanje na internet** preko GPRS-a, za grafikone svih merenja na sajtu.

Kad tvoja stanica proradi, pošalji nam fotografiju i prve rezultate na [office@atom.org.rs](mailto:office@atom.org.rs). Najbolje ćemo objaviti na sajtu.

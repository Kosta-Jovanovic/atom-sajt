---
naslov: "Uvod u SIM800L"
datum: 2026-02-10T13:49:56
kratakOpis: "GSM modul SIM800L: napajanje, AT komande, slanje i prijem SMS-a, i kako meteo stanica odgovara na SMS upit bez interneta."
kategorija: tutorijal
serija: meteo-stanica
redosled: 5
slika: ../../../assets/tut-sim800l.png
slikaAlt: "SIM800L GSM moduli"
---

## 1. Uvod: šta je SIM800L i zašto se koristi?

SIM800L je kompaktni GSM/GPRS modul koji ima gotovo sve funkcije mobilnog telefona, ali bez ekrana i tastera. Kontroliše se preko jednostavne UART serijske komunikacije: pošalješ tekst, dobiješ tekst. Upravo ta jednostavnost ga je pretvorila u jedan od najpopularnijih modula za Internet of Things projekte, daljinsko upravljanje, alarmne sisteme, meteo stanice i automatizaciju.

Za razliku od WiFi i LoRa modula, SIM800L radi na infrastrukturi mobilnih operatera, pa ne zahteva pristupne tačke ni bazne stanice korisnika. Ako postoji mobilni signal, modul radi. Zato je odličan za sve projekte gde podatke treba poslati „odakle god“.

U mini meteo stanici, SIM800L omogućava da korisnik pošalje SMS sa upitnikom, a stanica mu vrati trenutno izmerene vrednosti temperature, pritiska, vlažnosti, UV indeksa i ostalih parametara. Sve bez interneta.

## 2. Hardverski pregled SIM800L-a

SIM800L koristi GSM 850/900/1800/1900 MHz mreže i podržava:

- SMS u PDU i TEXT režimu;
- GPRS (TCP/UDP konekcije);
- pozive;
- USSD komande;
- Caller ID;
- slanje i prijem podataka;
- integrisanu antenu (kod nekih varijanti);
- spoljnu antenu preko NET konektora (najčešća verzija).

Modul ima malu potrošnju, ali visoke strujne „pikove“. Tu leži najveći problem kod početnika i zato kod većine ne radi iz prve.

## 3. Najvažnije: napajanje SIM800L modula

SIM800L je **izrazito osetljiv na napajanje**. Ako ovde pogrešiš, modul:

- neće se uključiti;
- resetovaće se u petlji;
- LED će treptati na 1 sekundu bez prestanka;
- neće imati signal;
- „progutaće“ AT komande;
- neće moći da šalje SMS;
- može da pregori.

### SIM800L radi isključivo na 3,7 do 4,4 V

Preporučeno je 4,0 V ± 0,1 V. Ako mu daš 5 V, modul je gotov.

### Ne može se napajati sa Arduino 5V pina

Arduino 5V pin ne može dati dovoljno struje: pikovi idu i do 2 A pri spajanju na mrežu.

### Preporučeno napajanje

- Li-Ion 18650 baterija (najbolje rešenje);
- Li-Po 3,7 V;
- step-down DC-DC konverter (npr. MP1584 ili LM2596), podešen tačno na 4,0 V.

### Kondenzatori su obavezni

Direktno na + i − modula stavi:

- **1000 µF elektrolitski**;
- **100 nF keramički**.

### Ako nema dovoljno struje

SIM800L trepće LED-om jednom u sekundi: traži mrežu, ali se nikad ne registruje.

## 4. Pinout i funkcija svakog pina

SIM800L obično ima sledeće pinove:

- **VCC**: napajanje 3,7 do 4,4 V;
- **GND**: uzemljenje;
- **RXD**: prima podatke (ide na TX Arduina preko delitelja napona);
- **TXD**: šalje podatke (ide direktno na RX Arduina);
- **RST**: reset modula (nije obavezan);
- **NET**: priključak antene;
- **DTR**: kontrola sleep režima;
- **RING**: signal poziva ili SMS-a.

Potreban je delitelj napona (npr. 10k / 20k) da bi RXD modula dobijao 2,8 do 3,3 V, jer Arduino šalje signale od 5 V.

## 5. UART komunikacija i AT komande

SIM800L se kontroliše preko serijske komunikacije (UART). Pošalješ tekst:

```
AT
```

Modul odgovara:

```
OK
```

To je cela logika. Komande mogu da:

- provere status;
- pošalju SMS;
- pročitaju SMS;
- uspostave poziv;
- provere mrežu;
- aktiviraju GPRS;
- šalju podatke na server;
- čitaju jačinu signala.

AT komande su srce celog modula.

## 6. LED indikatori na SIM800L-u

**Jednom u sekundi:** modul traži mrežu i ne može da se registruje. Najčešći uzrok je loše napajanje.

**Jednom u 3 sekunde:** modul je registrovan na mrežu i sve radi.

**Stalno svetlo:** modul se resetuje jer nema dovoljno struje.

## 7. Prvo pokretanje i minimalni test

Da proveriš rad:

1. uključi modul;
2. sačekaj 10 do 15 sekundi;
3. u Serial Monitor pošalji `AT`.

Dobićeš:

```
OK
```

Zatim pošalji:

```
AT+CREG?
```

Mogući odgovori:

- `0,1`: registrovan;
- `0,5`: registrovan (roaming);
- `0,2`: traži mrežu;
- `0,3`: odbijen;
- `0,0`: nije registrovan.

## 8. Čitanje jačine signala

Komanda:

```
AT+CSQ
```

Odgovor:

```
+CSQ: 20,0
```

Skala:

- 10 do 14: loše;
- 15 do 19: dovoljno;
- 20 do 25: dobro;
- 26 do 31: odlično.

### Demo kod 1: minimalni test komunikacije

```cpp
#include <SoftwareSerial.h>

SoftwareSerial sim(7, 8); // RX, TX

void setup() {
  Serial.begin(9600);
  sim.begin(9600);
  delay(3000);
}

void loop() {
  if (sim.available()) {
    Serial.write(sim.read());
  }
  if (Serial.available()) {
    sim.write(Serial.read());
  }
}
```

Ovo je „most“: terminal za slanje AT komandi iz Serial Monitora.

## 9. Slanje SMS poruke

AT komande:

```
AT+CMGF=1
AT+CMGS="+3816xxxxxxx"
> tvoja poruka ovde
(Control + Z)
```

Ako je uspešno:

```
+CMGS: 23
OK
```

### Demo kod 2: Arduino šalje SMS

```cpp
#include <SoftwareSerial.h>
SoftwareSerial sim(7, 8);

void setup() {
  Serial.begin(9600);
  sim.begin(9600);
  delay(5000);

  sim.println("AT+CMGF=1");
  delay(1000);

  sim.println("AT+CMGS=\"+3816XXXXXXX\"");
  delay(1000);

  sim.print("Arduino poruka radi!");
  delay(500);

  sim.write(26); // Ctrl+Z
}

void loop() {}
```

## 10. Primanje SMS poruka

SIM800L može raditi u „active“ ili „buffer“ režimu. Najjednostavniji je TEXT režim:

```
AT+CMGF=1
AT+CNMI=1,2,0,0,0
```

Sada svaki novi SMS izgleda ovako:

```
+CMT: "+3816XXXXXXX","","24/12/25,15:43:00+04"
?
```

Ako korisnik pošalje „?“, Arduino zna da treba da pošalje meteorološke podatke.

### Demo kod 3: prima SMS i reaguje

```cpp
#include <SoftwareSerial.h>
SoftwareSerial sim(7, 8);
String msg = "";

void setup() {
  Serial.begin(9600);
  sim.begin(9600);
  delay(4000);

  sim.println("AT");
  delay(1000);

  sim.println("AT+CMGF=1");
  delay(500);

  sim.println("AT+CNMI=1,2,0,0,0");
  delay(500);
}

void loop() {
  while (sim.available()) {
    char c = sim.read();
    msg += c;
  }

  if (msg.indexOf("?") != -1) {
    sim.println("AT+CMGF=1");
    delay(200);

    sim.println("AT+CMGS=\"+3816XXXXXXX\"");
    delay(500);

    sim.print("Meteo podaci: OK");
    sim.write(26);

    msg = "";
  }
}
```

Ovaj kod čita SMS i odgovara kada vidi „?“.

## 11. GPRS i internet konekcije

SIM800L može slati podatke serveru preko TCP/UDP. Osnovne komande:

```
AT+SAPBR=3,1,"CONTYPE","GPRS"
AT+SAPBR=3,1,"APN","internet"
AT+SAPBR=1,1
AT+SAPBR=2,1
```

Zatim otvara TCP sesiju:

```
AT+CIPSTART="TCP","server.com","80"
```

i šalje HTTP GET ili POST zahtev.

Ali za meteo stanicu je **SMS savršeno rešenje**: brzo, jednostavno i sigurno.

### Demo kod 4: provera signala i mreže

```cpp
#include <SoftwareSerial.h>
SoftwareSerial sim(7, 8);

void setup() {
  Serial.begin(9600);
  sim.begin(9600);
  delay(3000);

  sim.println("AT+CSQ"); // signal
  delay(1000);

  sim.println("AT+CREG?"); // registracija
  delay(1000);

  sim.println("AT+COPS?"); // operater
}

void loop() {}
```

## 12. Tipični problemi i rešenja

**SIM800L se resetuje sam od sebe.** Uzrok je loše napajanje.

**LED treperi jednom u sekundi.** Modul nije registrovan na mrežu. SIM kartica možda ima PIN kod, koji treba isključiti.

**AT ne daje OK.** Proveri da TX i RX nisu zamenjeni, da je prilagođavanje nivoa napona (level shifting) dobro i da je baud rate ispravan.

**Ne šalje SMS.** Format je pogrešan, SIM kartica je puna (obriši inbox) ili modul nije registrovan (proveri `AT+CREG`).

**Modul gubi signal.** Antena je loše povezana, napajanje je loše ili DC-DC konverter pravi previše šuma.

## 13. Saveti za realne projekte

- uvek koristi stabilizovano napajanje od 4,0 V;
- uvek dodaj kondenzator od 1000 µF;
- izbegavaj tanke žice;
- skrati žice do antene koliko možeš;
- drži modul podalje od Arduina (RF smetnje);
- uvek proveri CSQ pre slanja SMS-a;
- ne šalji SMS-ove brzo u petlji, mreža ima ograničenja.

### Demo kod 5: gotov sistem za SMS upit i automatski odgovor

```cpp
#include <SoftwareSerial.h>
SoftwareSerial sim(7, 8);

String buffer = "";

void setup() {
  Serial.begin(9600);
  sim.begin(9600);
  delay(6000);

  sim.println("AT+CMGF=1");
  delay(500);

  sim.println("AT+CNMI=1,2,0,0,0");
  delay(500);
}

void loop() {
  while (sim.available()) {
    buffer += char(sim.read());
  }

  if (buffer.indexOf("?") != -1) {
    sim.println("AT+CMGS=\"+3816XXXXXXX\"");
    delay(300);

    sim.print("Temp: 23C\nVlaga: 48%\nPritisak: 1012hPa");
    delay(200);
    sim.write(26);

    buffer = "";
  }
}
```

Ovaj kod je već spreman za meteo stanicu.

## 14. Zaključak

SIM800L je izuzetno moćan GSM modul kada se pravilno napaja i kada se razumeju osnovne AT komande. Omogućava da se uređaji povezuju na mobilnu mrežu bez WiFi-ja, bez LoRe i bez interneta. Za male meteo stanice, senzorske module, sigurnosne sisteme i udaljena merenja, ovo je idealan izbor.

Kada se sve pravilno postavi, SIM800L radi stabilno i pouzdano. A u meteo stanici postaje komunikacioni stub koji jednim SMS-om spaja fizički svet sa korisnikom.

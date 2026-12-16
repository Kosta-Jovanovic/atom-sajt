---
naslov: "Uvod u SIM800L"
datum: 2026-02-10T13:49:56
kratakOpis: "Stanica dobija glas: kako napajati SIM800L da ne puca, kako razgovarati sa njim AT komandama, kako poslati i primiti SMS i kako stanica odgovara na poruku samo poznatom broju."
kategorija: tutorijal
serija: meteo-stanica
redosled: 5
slika: ../../../assets/tut-sim800l.png
slikaAlt: "SIM800L GSM moduli"
---

Do sada su rezultati stanice stizali samo do serijskog monitora, a to znači da je računar morao biti pored nje. **SIM800L** to menja. To je mali GSM modul, isti onaj deo koji je nekad bio u svakom mobilnom telefonu, i sa njim stanica može da pošalje SMS na bilo koji broj u zemlji. Bez Wi-Fi mreže, bez interneta, sa obične SIM kartice.

Ovo je modul koji najviše muči početnike, i skoro uvek iz istog razloga: **napajanja**. Zato tom delu posvećujemo najviše prostora. Kada se napajanje uradi kako treba, ostalo je lako.

Na kraju ovog koraka stanica će odgovarati na SMS poruku sa tekstom `STANJE`, i to samo ako poruka stiže sa broja koji si ti odobrio.

## Šta ti treba

- SIM800L modul sa antenom (spiralnom ili na kabl);
- SIM kartica sa kreditom, **bez PIN koda** (PIN isključi u bilo kom telefonu pre ubacivanja);
- napajanje za modul: Li-ion ćelija 18650 ili step-down (buck) modul od najmanje 2 A;
- elektrolitski kondenzator 1000 µF (16 V ili više);
- otpornici 10 kΩ i 20 kΩ;
- multimetar, ako koristiš buck modul.

> **Pažnja:** SIM800L radi **samo na 2G (GSM) mreži**. Mnoge zemlje gase 2G mrežu, a operateri to rade postepeno, grad po grad. Pre kupovine proveri kod svog operatera da li na lokaciji stanice još postoji 2G pokrivenost. Ako ne postoji, potreban ti je 4G modul (na primer iz serije SIM7600 ili A7670), koji se koristi istim AT komandama, ali je skuplji.

## Napajanje: najvažniji deo ovog koraka

SIM800L ne trpi napon koji ostatak stanice koristi. Evo zašto:

| Parametar | Vrednost |
| --- | --- |
| Napon napajanja | 3,4 do 4,4 V (idealno oko 4,0 V) |
| Struja u mirovanju | nekoliko mA |
| Vršna struja pri slanju | **do 2 A**, u kratkim impulsima |
| Logički nivo pinova | 2,8 V |

Ta poslednja dva reda objašnjavaju sve probleme. Kada modul šalje signal ka baznoj stanici, na nekoliko stotina mikrosekundi povuče i do 2 A. To je **deset puta više** nego što USB port računara daje. Ako napajanje ne može da isporuči tu struju, napon padne ispod 3,4 V i modul se resetuje, baš u trenutku kada pokušava da se javi mreži. Spolja to izgleda kao modul koji „radi pa ne radi“.

Zato važe tri pravila:

1. **Nikad sa 5V pina Arduina.** 5 V je iznad dozvoljenih 4,4 V, a struju od 2 A ploča ne može da da.
2. **Nikad sa 3.3V pina Arduina.** Napon je prenizak, a struja je ograničena na oko 50 mA.
3. **Kondenzator od 1000 µF što bliže pinovima VCC i GND modula.** On je mali rezervoar: kada modul naglo povuče struju, kondenzator je isporuči za tih nekoliko stotina mikrosekundi, pre nego što napon stigne da padne.

Dva dobra izvora napajanja:

| Izvor | Prednosti | Na šta paziti |
| --- | --- | --- |
| Li-ion ćelija 18650 | prirodno daje 3,7 do 4,2 V, lako isporučuje 2 A | treba je puniti; koristi ćeliju sa zaštitom |
| Buck modul (npr. LM2596) iz 7 do 12 V | radi dok god ima adaptera | **pre povezivanja** trimerom podesi izlaz na 4,0 V i proveri multimetrom |

> **Pažnja:** buck modul iz kutije često na izlazu daje isti napon koji dobija na ulazu, recimo 12 V. Prvo ga podesi multimetrom bez povezanog SIM800L, pa tek onda priključi modul. To je pravilo koje se uči samo jednom, ali je bolje da ga naučiš ovde.

Na kraju, **GND napajanja, GND SIM800L-a i GND Arduina moraju biti spojeni**. Bez zajedničke mase signali između Arduina i modula nemaju smisla.

## Povezivanje

![Šema: SIM800L TXD na D7, D8 preko delitelja 10k i 20k na RXD, zajednički GND, napajanje 4 V sa kondenzatorom 1000 µF](/tutorijali/sheme/sim800l.svg)

*SIM800L sa zasebnim napajanjem, delitelj napona na liniji ka RXD i zajednička masa.*

| SIM800L | Povezuje se na | Napomena |
| --- | --- | --- |
| VCC | + napajanja 4,0 V | kondenzator 1000 µF između VCC i GND, uz sam modul |
| GND | − napajanja **i** GND Arduina | zajednička masa |
| TXD | D7 Arduina | modul šalje 2,8 V, Arduino to čita kao HIGH |
| RXD | D8 Arduina preko delitelja | 10 kΩ od D8, 20 kΩ ka GND |
| RST | ne povezuje se | ima unutrašnji otpornik |
| antena | konektor ili lemna tačka NET | bez antene nema signala |

### Zašto delitelj napona na RXD?

Arduino na D8 šalje 5 V, a ulaz modula je predviđen za 2,8 V. Delitelj od dva otpornika spušta napon: 5 V × 20 / (10 + 20) = **3,3 V**. To je i dalje malo iznad 2,8 V, ali u okviru onoga što ulaz modula u praksi podnosi, i ova veza se koristi u velikom broju projekata. Ako hoćeš bez kompromisa, koristi 10 kΩ i 15 kΩ (daje 3,0 V) ili modul za prilagođavanje nivoa.

Linija od modula ka Arduinu (TXD na D7) ne treba ništa: 2,8 V je dovoljno da Arduino to prepozna kao logičku jedinicu.

> **Zapamti:** TX jednog uređaja ide na RX drugog. Ono što jedan „govori“, drugi „sluša“. Zamenjene TX i RX žice su drugi najčešći razlog da modul „ne odgovara“, odmah posle napajanja.

## Šta ti govori LED na modulu

Mala LED dioda na modulu (NET) trepće u ritmu koji ti kaže u kom je stanju:

| Ritam | Značenje |
| --- | --- |
| jednom u sekundi | traži mrežu, još nije registrovan |
| jednom u 3 sekunde | registrovan na mrežu, spreman za SMS i pozive |
| tri puta u sekundi | aktivna GPRS (internet) veza |
| ne svetli ili se stalno gasi i pali | nema napajanja ili se modul resetuje: proveri napajanje |

Ako LED posle minut-dva pređe na ritam od 3 sekunde, polovina posla je gotova pre prve linije koda.

## AT komande: jezik modula

SIM800L se ne programira, već mu se **šalju komande** preko serijske veze. Sve počinju sa `AT` (od engleskog *attention*), a modul na svaku odgovara sa `OK` ili `ERROR`. Ovo su komande koje su ti potrebne:

| Komanda | Šta radi | Dobar odgovor |
| --- | --- | --- |
| `AT` | proverava vezu | `OK` |
| `AT+CPIN?` | stanje SIM kartice | `+CPIN: READY` |
| `AT+CSQ` | jačina signala | `+CSQ: 18,0` |
| `AT+CREG?` | registracija na mrežu | `+CREG: 0,1` (ili `0,5` u romingu) |
| `AT+COPS?` | ime operatera | `+COPS: 0,0,"..."` |
| `AT+CMGF=1` | tekstualni režim za SMS | `OK` |
| `AT+CMGS="+381..."` | počinje slanje SMS-a | `>` (čeka tekst) |
| `AT+CNMI=1,2,0,0,0` | nove poruke odmah šalje Arduinu | `OK` |

### Kako čitati jačinu signala

`AT+CSQ` vraća dva broja, na primer `+CSQ: 18,0`. Prvi broj je jačina signala od 0 do 31 (99 znači nepoznato). Pretvara se u dBm po formuli **−113 + 2 × broj**, pa je 18 jednako −77 dBm.

| CSQ | dBm | Signal |
| --- | --- | --- |
| 0 do 9 | −113 do −95 | slab, SMS može da kasni ili ne prođe |
| 10 do 14 | −93 do −85 | dovoljan |
| 15 do 19 | −83 do −75 | dobar |
| 20 do 31 | −73 i više | odličan |

## Kod 1: most između računara i modula

Prvi program ne radi ništa sam, već samo prosleđuje sve što kucaš u serijskom monitoru ka modulu i obrnuto. Tako možeš ručno da isprobaš svaku komandu iz tabele iznad.

```cpp
#include <SoftwareSerial.h>

SoftwareSerial sim(7, 8); // RX = D7 (na TXD modula), TX = D8 (preko delitelja na RXD)

void setup() {
  Serial.begin(9600);
  sim.begin(9600);
  Serial.println(F("Most je spreman. Kucaj AT komande."));
}

void loop() {
  if (sim.available()) Serial.write(sim.read());
  if (Serial.available()) sim.write(Serial.read());
}
```

U serijskom monitoru dole desno podesi **Both NL & CR** (modul očekuje kraj reda), pa pošalji `AT`. Ako stigne `OK`, veza radi. Zatim redom probaj `AT+CPIN?`, `AT+CSQ` i `AT+CREG?`.

Ovako izgleda uspešan razgovor:

```txt
AT
OK
AT+CPIN?
+CPIN: READY

OK
AT+CSQ
+CSQ: 18,0

OK
AT+CREG?
+CREG: 0,1

OK
```

> **Savet:** prvih nekoliko `AT` posle uključenja ponekad ostane bez odgovora. Modul sam otkriva brzinu veze (*auto-baud*) iz prvih komandi koje primi. Pošalji `AT` dva-tri puta i to je to.

## Kod 2: provera pri pokretanju i slanje SMS-a

Ručno kucanje je dobro za učenje, a stanica mora sama. Ovaj kod pri pokretanju proverava modul, SIM karticu, signal i mrežu, ispisuje razumljiv izveštaj i šalje jedan probni SMS.

Srce koda su dve pomoćne funkcije koje ćeš koristiti i u završnoj stanici: `komanda()` šalje AT komandu i čeka očekivani odgovor do zadatog roka, a `posaljiSms()` šalje poruku i javlja da li je uspela.

```cpp
#include <SoftwareSerial.h>

SoftwareSerial sim(7, 8); // RX, TX

const char BROJ[] = "+3816XXXXXXXX"; // tvoj broj, u međunarodnom formatu

// Čeka da u odgovoru modula stigne zadati tekst, najduže timeoutMs
bool cekaj(const char* ocekivano, unsigned long timeoutMs) {
  size_t n = strlen(ocekivano), poklapanje = 0;
  unsigned long pocetak = millis();
  while (millis() - pocetak < timeoutMs) {
    while (sim.available()) {
      char c = sim.read();
      Serial.write(c); // vidi i šta modul odgovara
      if (c == ocekivano[poklapanje]) {
        if (++poklapanje == n) return true;
      } else {
        poklapanje = (c == ocekivano[0]) ? 1 : 0;
      }
    }
  }
  return false;
}

bool komanda(const char* at, const char* ocekivano = "OK", unsigned long timeoutMs = 2000) {
  while (sim.available()) sim.read(); // očisti stare odgovore
  sim.println(at);
  return cekaj(ocekivano, timeoutMs);
}

// Vraća CSQ od 0 do 31, ili -1 ako nije poznat
int jacinaSignala() {
  while (sim.available()) sim.read();
  sim.println(F("AT+CSQ"));
  if (!cekaj("+CSQ: ", 2000)) return -1;
  int csq = sim.parseInt();
  return (csq >= 0 && csq <= 31) ? csq : -1;
}

bool posaljiSms(const char* broj, const char* tekst) {
  if (!komanda("AT+CMGF=1")) return false;
  sim.print(F("AT+CMGS=\""));
  sim.print(broj);
  sim.println('"');
  if (!cekaj(">", 5000)) return false;
  sim.print(tekst);
  sim.write(26);                 // Ctrl+Z: kraj poruke
  return cekaj("+CMGS:", 60000); // mreža može da potvrdi i posle više sekundi
}

void setup() {
  Serial.begin(9600);
  sim.begin(9600);
  Serial.println(F("Pokrećem SIM800L..."));
  delay(3000);

  bool odgovara = false;
  for (uint8_t i = 0; i < 5 && !odgovara; i++) odgovara = komanda("AT");
  if (!odgovara) { Serial.println(F("\nModul ne odgovara: napajanje, TX/RX, GND.")); return; }

  if (!komanda("AT+CPIN?", "READY")) { Serial.println(F("\nSIM nije spreman: ima li PIN?")); return; }

  Serial.print(F("\nČekam mrežu"));
  bool mreza = false;
  for (uint8_t i = 0; i < 30 && !mreza; i++) {
    while (sim.available()) sim.read();
    sim.println(F("AT+CREG?"));
    if (cekaj("+CREG: 0,", 1000)) {
      int stanje = sim.parseInt();
      mreza = (stanje == 1 || stanje == 5); // 1 = domaća mreža, 5 = roming
    }
    if (!mreza) delay(1000);
    Serial.print('.');
  }
  if (!mreza) { Serial.println(F("\nNema mreže: antena, signal, 2G pokrivenost.")); return; }

  int csq = jacinaSignala();
  Serial.print(F("\nSignal: CSQ ")); Serial.print(csq);
  Serial.print(F(" (")); Serial.print(-113 + 2 * csq); Serial.println(F(" dBm)"));

  Serial.println(posaljiSms(BROJ, "Meteo stanica je na mrezi.")
                   ? F("\nSMS poslat.") : F("\nSlanje nije uspelo."));
}

void loop() {}
```

> **Zapamti:** u SMS tekstu koristi slova bez kvačica (c, s, z umesto č, š, ž). Standardni GSM skup znakova ih nema, pa bi stigli kao upitnici ili bi poruka bila prebačena u drugi kodni režim sa duplo manje znakova po poruci.

## Kako stiže SMS

Kada modulu kažeš `AT+CNMI=1,2,0,0,0`, svaka nova poruka odmah stiže Arduinu u dva reda:

```txt
+CMT: "+3816XXXXXXXX","","26/02/10,13:49:56+04"
STANJE
```

Prvi red nosi broj pošiljaoca i vreme, a drugi je sam tekst. Kod treba da prepozna `+CMT:`, iz navodnika izvuče broj i pročita sledeći red.

## Kod 3: stanica odgovara na SMS

Ovo je obrazac koji ide u završnu stanicu. Arduino stalno sluša modul, čita red po red **bez blokiranja**, i kada stigne poruka `STANJE` sa dozvoljenog broja, odgovara izveštajem. Poruke sa nepoznatih brojeva se ignorišu, tako da tvoja stanica ne troši kredit odgovarajući bilo kome.

U ovom koraku izveštaj sadrži jačinu signala i koliko dugo stanica radi. U sledećem koraku ovde ulaze pravi podaci sa senzora.

```cpp
#include <SoftwareSerial.h>
#include <ctype.h>

SoftwareSerial sim(7, 8); // RX, TX

const char DOZVOLJEN_BROJ[] = "+3816XXXXXXXX";

char red[100];
uint8_t duzina = 0;
char posiljalac[20] = "";
bool sledeciRedJeTekst = false;

// cekaj(), komanda(), jacinaSignala() i posaljiSms() su iste kao u kodu 2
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

int jacinaSignala() {
  while (sim.available()) sim.read();
  sim.println(F("AT+CSQ"));
  if (!cekaj("+CSQ: ", 2000)) return -1;
  int csq = sim.parseInt();
  return (csq >= 0 && csq <= 31) ? csq : -1;
}

bool posaljiSms(const char* broj, const char* tekst) {
  if (!komanda("AT+CMGF=1")) return false;
  sim.print(F("AT+CMGS=\"")); sim.print(broj); sim.println('"');
  if (!cekaj(">", 5000)) return false;
  sim.print(tekst);
  sim.write(26);
  return cekaj("+CMGS:", 60000);
}

void velikaSlova(char* s) {
  for (; *s; s++) *s = toupper(*s);
}

void odgovori(const char* broj, const char* tekst) {
  char kopija[40];
  strncpy(kopija, tekst, sizeof(kopija) - 1);
  kopija[sizeof(kopija) - 1] = '\0';
  velikaSlova(kopija);

  if (strcmp(broj, DOZVOLJEN_BROJ) != 0) {
    Serial.print(F("Ignorisem poruku sa broja ")); Serial.println(broj);
    return;
  }

  if (strncmp(kopija, "STANJE", 6) == 0) {
    char izvestaj[120];
    unsigned long minuta = millis() / 60000UL;
    snprintf(izvestaj, sizeof(izvestaj),
             "ATOM meteo stanica\nSignal: CSQ %d\nRadi: %lu h %lu min",
             jacinaSignala(), minuta / 60, minuta % 60);
    Serial.println(posaljiSms(broj, izvestaj) ? F("Odgovor poslat.") : F("Slanje nije uspelo."));
  } else {
    posaljiSms(broj, "Nepoznata komanda. Posalji: STANJE");
  }
}

void obradiRed() {
  if (strncmp(red, "+CMT:", 5) == 0) {
    char* p1 = strchr(red, '"');
    char* p2 = p1 ? strchr(p1 + 1, '"') : nullptr;
    size_t d = (p1 && p2) ? (size_t)(p2 - p1 - 1) : 0;
    if (d > 0 && d < sizeof(posiljalac)) {
      memcpy(posiljalac, p1 + 1, d);
      posiljalac[d] = '\0';
      sledeciRedJeTekst = true;
    }
  } else if (sledeciRedJeTekst) {
    sledeciRedJeTekst = false;
    Serial.print(F("SMS od ")); Serial.print(posiljalac);
    Serial.print(F(": ")); Serial.println(red);
    odgovori(posiljalac, red);
  }
}

void setup() {
  Serial.begin(9600);
  sim.begin(9600);
  delay(3000);
  for (uint8_t i = 0; i < 5 && !komanda("AT"); i++) {}
  komanda("AT+CMGF=1");          // tekstualni režim
  komanda("AT+CNMI=1,2,0,0,0");  // nove poruke odmah na serijsku vezu
  komanda("AT+CMGD=1,4", "OK", 5000); // obriši stare poruke sa SIM kartice
  Serial.println(F("Stanica sluša SMS poruke."));
}

void loop() {
  while (sim.available()) {
    char c = sim.read();
    if (c == '\r') continue;
    if (c == '\n') {
      red[duzina] = '\0';
      if (duzina > 0) obradiRed();
      duzina = 0;
    } else if (duzina < sizeof(red) - 1) {
      red[duzina++] = c;
    }
  }
  // ovde stanica u međuvremenu meri senzore (sledeći korak)
}
```

Pošalji sa svog telefona poruku `stanje` (velika ili mala slova, svejedno) i za desetak sekundi stiže odgovor.

### Zašto baš ovako

- **Bez `String` objekata.** Na 2 KB RAM-a, stalno pravljenje i brisanje `String` objekata posle nekoliko sati izdeli memoriju na komadiće i Arduino počne da se ponaša nepredvidivo. Nizovi fiksne dužine (`char red[100]`) zauzimaju uvek isto mesto.
- **Čitanje red po red bez čekanja.** `loop()` nikad ne stoji, pa stanica u isto vreme može da meri senzore.
- **Spisak dozvoljenih brojeva.** Ako neko sazna broj SIM kartice u stanici, ne može da je natera da troši kredit.
- **Brisanje starih poruka pri pokretanju.** SIM kartica ima mesta za dvadesetak poruka; kad se napuni, nove više ne stižu.

## Kad nešto ne radi

| Šta vidiš | Verovatan uzrok | Rešenje |
| --- | --- | --- |
| Modul se resetuje, LED se gasi i pali | napajanje ne daje 2 A ili nema kondenzatora | 18650 ili jači buck, 1000 µF uz modul |
| `AT` ne dobija `OK` | TX i RX zamenjeni, nema zajedničkog GND | TXD na D7, RXD na D8 preko delitelja, spoji mase |
| `+CPIN: SIM PIN` | SIM kartica ima PIN | isključi PIN u telefonu |
| LED stalno trepće jednom u sekundi | nema 2G mreže, nema antene, slab signal | antena, drugo mesto, proveri 2G pokrivenost |
| `+CREG: 0,3` | mreža je odbila registraciju | kartica neaktivna ili operater ne podržava 2G |
| SMS ne stiže | nema kredita ili je broj u pogrešnom formatu | dopuni karticu, broj sa `+381` |
| Kvačice stižu kao `?` | GSM skup znakova | piši bez kvačica |

## Šta smo naučili

- SIM800L radi na 3,4 do 4,4 V i u impulsima traži do 2 A, zato ima svoje napajanje i kondenzator.
- TX ide na RX, linija ka modulu ide preko delitelja napona, a mase su zajedničke.
- Sa modulom se razgovara AT komandama; `AT+CSQ` i `AT+CREG?` su prvi koraci svake dijagnostike.
- Stanica sluša SMS poruke bez blokiranja i odgovara samo dozvoljenom broju.

Svi delovi sada rade pojedinačno. U poslednjem koraku ih spajamo u jedan program i smeštamo u kućište.

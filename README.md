# Puoskarin pata – verkkopeli

Suomenkielinen verkossa pelattava versio selaimessa toimivasta pelistäsi. Huoneessa on 2–4 pelaajapaikkaa; ne voivat olla ihmisiä tai botteja. Sama selainversio toimii sekä paikallisesti että verkossa. Verkkopelissä Node.js-palvelin hallitsee pelitilaa, satunnaisia nostoja, vuoroja ja pelaajien valintoja.

## 1. Kokeile omalla koneella

Tarvitset Node.js:n (22 tai 24). Avaa puretun projektin juurikansio, jossa on `package.json`, ja avaa siinä komentokehote / terminaali.

```sh
npm ci
npm start
```

Avaa selaimessa **http://localhost:3000**. Kokeile kahdella eri selaimella (esim. Firefox ja Chrome) tai kahdella yksityisellä selainikkunalla. Ensimmäinen luo huoneen ja toinen liittyy sen koodilla. Samaa paikallista osoitetta voi käyttää vain tällä koneella; internetissä käytetään julkista palveluosoitetta.

Automaattiset verkkopelin testit:

```sh
npm test
```

## 2. Vie projekti GitHubiin

1. Luo GitHubissa uusi repository. Voit valita Private, jos et halua lähdekoodia julkiseksi.
2. Pura ZIP koneellesi.
3. Lisää **projektikansion sisältö** repositoryn juureen, ei ZIP-tiedostoa. Varmista, että `server.js`, `engine.js`, `package.json`, `package-lock.json`, `render.yaml` ja `public/` ovat juuritasolla. Lisää myös `test/`, README ja .gitignore.
4. Commitoi ja pushaa tiedostot (tai käytä GitHubin Add file → Upload files -toimintoa).

Jos käytät Git-komentoriviä, projektin juuressa:

```sh
git init
git add .
git commit -m "Puoskarin pata verkkopeli"
git branch -M main
git remote add origin https://github.com/OMATUNNUS/OMA-REPO.git
git push -u origin main
```

Korvaa osoite oman repositorysi osoitteella. Jos luot repositoryn etukäteen komentoriviä varten, jätä se tyhjäksi välttääksesi aloituscommitin ristiriidan.

## 3. Julkaise Renderissä

1. Kirjaudu osoitteessa https://render.com ja yhdistä GitHub-tilisi.
2. Luo **New → Web Service** (ei Static Site, koska verkkopeli tarvitsee Node-palvelimen).
3. Valitse GitHub-repository ja main-haara.
4. Määritä:

| Asetus | Arvo |
|---|---|
| Name | puoskarin-pata (tai vapaasti valittava nimi) |
| Language / Runtime | Node |
| Build Command | `npm ci` |
| Start Command | `npm start` |
| Root Directory | tyhjä, jos tiedostot ovat repositoryn juuressa |
| Health Check Path | `/healthz` |
| Instance | yksi instanssi (Free soveltuu kokeiluun) |

Projekti sisältää myös `render.yaml`-tiedoston, jota voi käyttää Renderin Blueprint-käyttöönotossa. Ympäristömuuttujia, tietokantaa tai API-avaimia ei tarvita. Palvelin kuuntelee Renderin antamaa PORT-porttia ja osoitetta 0.0.0.0.

Kun käyttöönotto onnistuu, Render näyttää oman julkisen `https://...onrender.com`-osoitteesi. Lähetä se kavereillesi. Älä käytä GitHub Pagesia tai pelkkää staattisen sivun palvelua verkkopelin hostaukseen.

Viralliset ohjeet: https://render.com/docs/web-services ja https://render.com/docs/deploy-node-express-app

## 4. Pelatkaa yhdessä

- Avaa Renderin palveluosoite. Valitse **Verkkopeli**.
- Anna oma nimesi. Huoneen luoja valitsee pelaajamäärän, kirjasarjat ja padan puolen, ja painaa **Luo huone**.
- Jaa kutsulinkki tai kuusimerkkinen huonekoodi. Muut valitsevat **Liity huoneeseen**.
- Kun kaikki ovat liittyneet, huoneen luoja voi aloittaa pelin. Halutessa vapaat paikat täytetään boteilla.
- Jokainen ihminen tekee omalla selaimellaan omat päätöksensä. Muut näkevät valmiustiedon, mutta eivät valintaa ennen yhteistä paljastusta.
- Kierros- ja tulosikkunat kuitataan jokaisessa selaimessa. Pelin nopeus riippuu siitä, että kaikki tekevät valintansa.
- Jos yhteys hetkeksi katkeaa, selain yrittää yhdistää uudelleen. Samassa välilehdessä sivun päivittäminen palauttaa istunnon. Aloitusvalikossa on lisäksi **Palaa verkkohuoneeseen** -painike.
- **Paikallinen peli** toimii edelleen samaan tapaan kuin aiemmin; `public/local.html` on erillinen offline-tiedosto.

## Tärkeä rajoitus

Tämä on ystäväporukan ensimmäinen nettiversio, ei pysyvään tallennukseen tarkoitettu tuotantopalvelu. Huoneet ja verkkopelien tila ovat palvelimen muistissa (ei tietokantaa). Palvelimen uudelleenkäynnistys, uusi julkaisu tai vapaan instanssin nukahtaminen voi hävittää kesken olevat pelit. Renderin maksuton verkkopalvelu voi sammua, kun sille ei tule liikennettä 15 minuuttiin. Katkennut peli siis jatkuu vain, jos sama palvelinprosessi ja selainistunto ovat yhä tallella. Älä käytä useita instansseja ilman yhteisen tilan tallennusta. Pelaajilla ei ole tilejä, ja huoneeseen ei voi liittyä uutena pelaajana enää pelin alettua. Jos yhden pelaajan yhteys katkeaa pysyvästi, muut joutuvat odottamaan hänen palaamistaan tai luomaan uuden huoneen. Huone poistetaan myös palvelimen oltua käyttämättä kyseistä huonetta kuusi tuntia.

Renderin ilmaispalvelun ajantasaiset ehdot: https://render.com/docs/free

## Tiedostot

- `server.js` – Node.js HTTP-palvelin, huoneet, istunnot, auktoritatiivinen pelikierros ja pitkäkestoinen tilakysely.
- `engine.js` – pelisäännöt, joita sekä palvelin että verkkopelin selainnäkymä käyttävät.
- `public/index.html` – verkkopelin ja paikallisen pelin käyttöliittymä.
- `public/local.html` – sellaisenaan avattava paikallinen peli; sisältää oman sääntökopion.
- `test/online.test.js` – automatisoidut testit huoneliittymiselle, oikeuksille, synkronoinnille ja kokonaiselle pelille.
- `render.yaml` – Renderin Blueprint-asetukset.

Kutsu ja huonekoodi eivät sisällä pelaajan salaista tunnusta. Tunnus säilytetään selaimen istuntotallennuksessa ja huoneen palvelimella. Palvelin tarkistaa jokaisen toimintopyynnön oikeudet ja nykyisen vuoron.

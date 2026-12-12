# Klimatkollen

Klimatförändringar för åk 7–9: prova växthuseffekten, följ kolets kretslopp och koldioxiden, skilj väder från klimat och se vad som minskar utsläppen.

![Klimatkollen](https://www.skolappar.org/images/cbad364bc2d52348ab9d80e7b3fb3d23.png)

**Spela:** https://klimatkollen.skolappar.org · **På Skolappar:** [skolappar.org/app/klimatkollen](https://www.skolappar.org/app/klimatkollen) · öppen källkod (MIT)

## Om appen

Klimatkollen förklarar den globala uppvärmningen med modeller som eleven själv styr. I Växthuseffekten drar man ett reglage för mängden växthusgaser och ser värmestrålningen och temperaturen ändras. Eleven förutsäger först vad som händer och kollar sedan. Kolets väg följer kolets kretslopp från fotosyntes till fossila bränslen och tillbaka, och eleven läser av koldioxidkurvan från 285 ppm till över 420 ppm. Eleven skiljer också väder från klimat med 30-årsmedel, bygger kedjor från orsak till konsekvens (havsnivån, isen i Arktis, skyfall, havsförsurning, korallrev) och jämför vad som minskar utsläppen hos en person, ett land och hela världen. Appen bygger på fakta och lägger ingen skuld, är för åk 7–9 och tränar Lgr22 i fysik, geografi och biologi (växthuseffekten, klimat, kretslopp, hållbar utveckling).

## Läroplanen

Klimatkollen följer Lgr22 och tränar det här centrala innehållet:

- **Biologi, åk 7–9 – Natur och miljö:** Lokala och globala ekosystem. Sambanden mellan populationer och tillgängliga resurser. Fotosyntes, cellandning, materiens kretslopp och energins flöden. (BI.7-9.1.3)
- **Biologi, åk 7–9 – Natur och miljö:** Människans påverkan på naturen lokalt och globalt samt hur man på individ- och samhällsnivå kan främja hållbar utveckling. Betydelsen av biologisk mångfald och ekosystemtjänster. (BI.7-9.1.4)
- **Fysik, åk 7–9 – Fysiken i naturen och samhället:** Fysikaliska förklaringsmodeller av jordens strålningsbalans, växthuseffekten och klimatförändringar. (FY.7-9.1.3)
- **Geografi, åk 7–9 – Hållbar utveckling:** Vad klimat är och faktorer som påverkar klimatet. Människans påverkan på klimatet och konsekvenser av klimatförändringar för människa, samhälle och natur i olika delar av världen. (GE.7-9.2.1)
- **Geografi, åk 7–9 – Hållbar utveckling:** Lokalt, regionalt och globalt arbete för att främja hållbar utveckling. (GE.7-9.2.4)

## Om Skolappar

Klimatkollen är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Klimatkollen körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Stationerna

1. **Växthuseffekten** – en modell med solljus (gula, raka pilar) och värmestrålning (röda, vågiga pilar).
   Utforska först med reglaget (inga växthusgaser, 1850, i dag, mer), förutsäg vad som händer, tryck på
   rätt pil, ställ in reglaget efter en temperatur, sortera växthusgaser och förklara.
2. **Kolets väg** – lägg kolets väg från fotosyntes till bensin och tillbaka i ordning, dra markören i
   koldioxidkurvan (1850–2024) till året då halten nådde ett värde, och sortera processer i "till luften"
   eller "från luften".
3. **Väder eller klimat?** – dra ett 30-årsfönster över ett diagram med årsmedeltemperaturer i en (påhittad)
   stad och se medelvärdet ändras, sortera påståenden, förutsäg hur klimatet ändrats innan 30-årsmedlen
   visas, och se att ett kallt år inte är en klimattrend.
4. **Följderna** – bygg en kedja från orsak till konsekvens (havsnivå, isen i Arktis, skyfall,
   havsförsurning), placera konsekvenser i rätt del av världen och diskutera ett perspektiv (Bangladesh,
   Tuvalu, renskötare, två elever som läser samma nyhet).
5. **Vad gör skillnad?** – välj det av två alternativ som ger minst utsläpp, sortera åtgärder efter vem
   som kan göra dem (du själv, kommun eller land, länder tillsammans), och avsluta med en diskussionsfråga.
6. **Slutprovet** – 6 av 25 frågor och på slutet 2 av 4 som kopplar ihop två stationer, ett försök,
   förklaring efter varje svar.

Varje runda: modellen först, förklaring efter varje svar – efter ett fel först den vanliga missuppfattningen
bakom just det svaret (`MISS` i `app.js`), i ordningsuppgifterna direkt vid trycket – en uppgift man missat
kommer tillbaka en gång på slutet (utan poäng), "rätt i rad" under rundan, resultat med stjärnor och en rad
"Det här kan du nu" kopplad till läroplanen. En station är *klar* vid högst ett fel på första försöket
(5 av 6, 7 av 8); det syns på startsidan.

## Fakta

Talen är avrundade och väl etablerade: −18 °C utan växthuseffekt, ungefär 30 % av solljuset reflekteras,
koldioxid från ungefär 285 ppm (1850) till över 420 ppm (isborrkärnor före 1958, sedan Mauna Loa), drygt
1 °C global uppvärmning, havet ungefär 20 cm högre sedan 1900. Växthusmodellen visar riktningar, inte
mängder. Temperaturdiagrammet i station 3 är påhittade värden för en stad och sägs vara det i appen.
Appen räknar inte ut någons personliga utsläpp.

## Teknik

Inga paket, inga externa anrop utom Skolappars kodsnutt `kotten.js`. Ljud görs i webbläsaren, ingen
talsyntes. Stjärnor sparas bara på enheten. Kottens hörn (uppe till vänster, 80 × 80 px) är tomt.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).

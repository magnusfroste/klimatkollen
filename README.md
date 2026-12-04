# Klimatkollen

Klimatförändringar för åk 7–9 (geografi, fysik, biologi): växthuseffekten och jordens strålningsbalans,
kolets kretslopp och koldioxidkurvan, väder och klimat, konsekvenser i olika delar av världen och vad som
minskar utsläppen – fakta, ingen skuld. Ren HTML, CSS och JavaScript utan byggsteg, byggd på Skolappars
startmall "stationer" (`core.js` är motorn, innehållet ligger i `app.js`).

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

## Läroplanen (Lgr22)
- **FY.7-9.1.3** – Fysikaliska förklaringsmodeller av jordens strålningsbalans, växthuseffekten och klimatförändringar.
- **GE.7-9.2.1** – Vad klimat är och faktorer som påverkar klimatet. Människans påverkan på klimatet och konsekvenser av klimatförändringar för människa, samhälle och natur i olika delar av världen.
- **BI.7-9.1.3** – Lokala och globala ekosystem. Sambanden mellan populationer och tillgängliga resurser. Fotosyntes, cellandning, materiens kretslopp och energins flöden.
- **BI.7-9.1.4** – Människans påverkan på naturen lokalt och globalt samt hur man på individ- och samhällsnivå kan främja hållbar utveckling. Betydelsen av biologisk mångfald och ekosystemtjänster.
- **GE.7-9.2.4** – Lokalt, regionalt och globalt arbete för att främja hållbar utveckling.

Samma id står i `curriculum.json` och i appens lärarvy.

## Fakta
Talen är avrundade och väl etablerade: −18 °C utan växthuseffekt, ungefär 30 % av solljuset reflekteras,
koldioxid från ungefär 285 ppm (1850) till över 420 ppm (isborrkärnor före 1958, sedan Mauna Loa), drygt
1 °C global uppvärmning, havet ungefär 20 cm högre sedan 1900. Växthusmodellen visar riktningar, inte
mängder. Temperaturdiagrammet i station 3 är påhittade värden för en stad och sägs vara det i appen.
Appen räknar inte ut någons personliga utsläpp.

## Teknik
Inga paket, inga externa anrop utom Skolappars kodsnutt `kotten.js`. Ljud görs i webbläsaren, ingen
talsyntes. Stjärnor sparas bara på enheten. Kottens hörn (uppe till vänster, 80 × 80 px) är tomt.

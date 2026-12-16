# Test generací s flotilou uživatelů na živé databázi

Datum testu: 16. prosince 2026, 03:38–03:39 Europe/Prague  
Výsledek: úspěšný

## Rozsah a bezpečnostní hranice

Před zátěžovým testem byl zkontrolován aktuální stav PostgreSQL, protože existující běhy a generace vznikly jak starým, tak současným kódem aplikace.

Test souběhu použil živý PostgreSQL server a skutečné definice tabulek `run`, `tip` a `generation`. Vytvořil izolované dočasné schéma, zkopíroval do něj jeden existující běh, spustil současnou implementaci `createQuestionTip` a nakonec schéma odstranil. Produkční tabulky `public.run`, `public.tip` a `public.generation` nebyly cílem testovacích zápisů.

Přihlášení do AWS skončilo chybou HTTP 400, takže nebylo možné vypsat testovací účty z DynamoDB. Po odsouhlasení pokračování pouze na úrovni PostgreSQL použila flotila 100 izolovaných identit `tester1@tipforscience.org` až `tester100@tipforscience.org`. Nebyl změněn žádný skutečný účet, heslo, balíček otázek, skóre ani postup uživatele.

Jde o end-to-end test PostgreSQL transakce pro uložení tipu a přechod generace. Nejde o test prohlížeče, GraphQL autentizace, skóre v DynamoDB ani síťové proxy.

## Produkční stav před testem

- Běhy: celkem 172, z toho 171 aktivních.
- Snímky generací: 99.
- Tipy: 1 505.
- Aktivní běhy již na nebo nad hranicí přechodu: 0.
- Duplicitní snímky `(run_id, generation)`: 0.
- Nesouvislé řady čísel běhů: 0.
- Běhy se strategií mimo povolenou oblast: 0.
- Historické generace s nadměrným počtem tipů: 0 v předchozím úplném auditu.

Existující data tedy neobsahovala známku dvojitého přechodu ze starého kódu, přeskočeného čísla běhu, zaseknuté generace ani neplatné strategie.

## Scénář flotily

Izolovaný běh byl kopií produkčního běhu `01KF2Z9PAHD18E6CYTXZH464WH` s touto strategií:

- aktuální generace: 2;
- tipů na generaci: 12;
- selekční tlak: 0;
- zobrazované tipy: 4;
- maximální počet generací: 3.

Nejprve bylo vloženo jedenáct způsobilých počátečních tipů. Poté odeslalo 100 testovacích uživatelů způsobilé tipy souběžně. Požadavky byly spuštěny společně a odbaveny přes dvě databázová spojení. To stačí ke skutečnému překryvu transakcí a čekání na zámek stejného řádku, aniž by test uměle vyčerpal databázový pool.

## Pozorovaný výsledek

- Úspěšná odeslání: 100 ze 100.
- Odmítnutá odeslání nebo vyhozené chyby: 0.
- Doba běhu flotily: 7 035 ms.
- Celkový počet tipů v izolovaném testu: 111.
- Tipy přijaté do výpočtu generace: přesně prvních 12 podle `(created_at, id)`.
- Nadbytečné tipy uložené, ale vynechané z výpočtu: 99.
- Přechody generace: právě jeden, z 2 na 3.
- Vytvořené snímky generace 3: právě jeden.
- Neočekávaně vytvořené běhy: 0.
- Produkční počty před testem a po něm: beze změny, 172 běhů, 99 snímků a 1 505 tipů.
- Zbývající dočasná testovací schémata po úklidu: 0.

Každý souběžně odesílající uživatel skončil bez chyby. První transakce, která získala zámek řádku běhu a doplnila požadovanou populaci, posunula běh. Pozdější transakce uložily svůj tip, poté zjistily, že běh již není aktivní v generaci uvedené v jejich požadavku, a skončily bez dalšího přechodu. To je zamýšlené bezešvé chování pro zastaralá a nadbytečná odeslání.

## Co test prokazuje

V testované PostgreSQL cestě nemohou souběžná odeslání posunout stejnou generaci dvakrát. Selekci ovlivní pouze deterministický začátek způsobilých odeslání, zatímco pozdější tipy zůstanou uložené jako pozorování. Transakce nevytváří nový běh a počet produkčních běhů se nezměnil.

Z hlediska vědeckých dat je populace generace definována jako prvních `tipsPerGeneration` způsobilých řádků seřazených podle databázového času a ID tipu. Pořadí příchodu poblíž hranice rozhoduje o přijetí; fitness přijetí neurčuje. Selekce podle fitness se aplikuje až na tuto pevně určenou populaci. Nadbytečné řádky zůstávají exportovatelné, ale nesmějí být analyzovány jako členové populace, která vytvořila následující generaci.

## Zjištění a opravy testovacího nástroje

Několik přípravných běhů bylo neplatných a nejsou považovány za výsledek aplikace:

- syntetické desetinné tipy byly odmítnuty, protože živý sloupec `tip.tip` má typ `bigint`; finální flotila používala zaokrouhlená celá čísla;
- testovací nástroj původně neposlal `time_limit`; živý sloupec je povinný a všech 150 otázek i 1 505 produkčních tipů nyní používá hodnotu `20`, proto finální flotila zkopírovala skutečnou hodnotu;
- spuštění Razzle bez režimu CI zůstalo v režimu watch, test opakovalo a vyčerpalo databázová spojení. Přesný lokální proces byl zastaven, jeho přesná dočasná schémata odstraněna a finální běh použil `CI=true` a pool se dvěma spojeními.

Kvůli těmto problémům testovacího nástroje nebylo změněno chování aplikace.

## Reprodukovatelnost

Chráněný test je v `src/server/model/question.live.test.ts`. Spouští se jen s `LIVE_GENERATION_TEST=true`; v běžné sadě testů je přeskočen. Vytvoří jedinečné schéma `generation_fleet_test_<timestamp>` a odstraní je v bloku `finally`.

Samostatný audit pouze pro čtení je v `migrations/audit_generation_live.ts`.

## Zbývající omezení

- Skutečné testovací účty z DynamoDB nebyly použity kvůli neúspěšné autentizaci AWS; místo nich byly použity izolované identity ve tvaru testovacích e-mailů.
- Nebyl testován prohlížeč, GraphQL autentizace, aktualizace skóre a postupu v DynamoDB, timeouty nasazovací proxy ani více nasazených instancí aplikace.
- PostgreSQL klient aplikace nyní používá výchozí velikost poolu knihovny. Tento test svůj pool záměrně omezil na dvě spojení, a proto neměří kapacitu produkčního poolu.
- PostgreSQL vyžaduje `time_limit`, zatímco TypeScript vstup jej stále označuje jako volitelný. Aktuální živá data jsou konzistentní, ale typ by měl být později sjednocen se schématem.


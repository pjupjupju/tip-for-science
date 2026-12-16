# Technická zpráva: generace běhů a randomizace

Vytvořeno: 16. 12. 2026 03:04:47 CET

Stav: implementováno a lokálně ověřeno

## Shrnutí

Přechod na další generaci nyní serializuje PostgreSQL místo zámku v paměti aplikace. Když několik hráčů odešle tip současně do stejného běhu a generace, generaci může posunout právě jedna transakce. Použije se pouze první nakonfigurovaný počet způsobilých tipů; další nebo mezitím zastaralé tipy se úspěšně uloží, ale evoluci už neovlivní.

Pořadí otázek nyní používá nestranné Fisher-Yatesovo promíchání, správné odpovědi se před importem validují a matematické i souběžné chování pokrývají cílené regresní testy.

## Přechod mezi generacemi

### Implementovaný průběh transakce

Každé odeslání proběhne v jedné SQL transakci:

1. Odeslaný tip se vloží do databáze.
2. Nezodpovězené tipy, známé odpovědi a tipy s hodnotou nula skončí bez získání zámku pro přechod generace.
3. Způsobilý tip se pokusí zamknout odpovídající aktivní běh a odeslanou generaci pomocí `SELECT ... FOR UPDATE`.
4. Pokud jiná transakce už běh posunula, odpovídající řádek se nenajde. Tip se uloží, ale další výpočet generace neproběhne.
5. Vítězná transakce načte způsobilé tipy v deterministickém pořadí `created_at, id` a nejvýše v počtu `tipsPerGeneration`.
6. Pokud je způsobilých tipů méně než N, transakce skončí bez posunu.
7. Při N tipech se běh právě jednou posune, případně se po dokončení maximální generace vypne.
8. Záznam nové generace se uloží ve stejné transakci.

PostgreSQL nezpřístupní nepotvrzený insert jiné transakce. Pokud je tedy limit čtyři a několik odeslání dorazí současně, vítěz zámku použije nejvýše první čtyři viditelné způsobilé tipy. Čekající transakce už uvidí posunutou generaci a nemohou ji přepsat.

### Chování z pohledu hráče

- Každé platné odeslání se uloží, včetně tipů s generací, která během čekání zastarala.
- Nadbytečné tipy zůstanou v surových/exportovaných datech u generace, kterou hráč skutečně viděl.
- Nadbytečné tipy už nezmění vytvořenou následující generaci.
- Souběžný přechod způsobí krátké čekání na databázi, nikoli konflikt vrácený hráči.
- Nulové, nezodpovězené a známé odpovědi na zámek přechodu nečekají.
- Aktualizace skóre po transakci s tipem pokračuje stejně jako dříve.

### Podmínky způsobilosti

Tip může ovlivnit evoluci pouze tehdy, když:

- jeho hodnota není nula;
- `answered` není false;
- `knewAnswer` není true;
- odeslaná generace je stále aktuální generací běhu.

### Odstranění zámku v paměti procesu

Třída `RunLock` a její zapojení do serveru a kontextu byly odstraněny. Dokázala koordinovat pouze požadavky zpracované jedním Node.js procesem a obsahovala mezeru mezi kontrolou a získáním zámku. Řádkový zámek v PostgreSQL funguje mezi souběžnými požadavky i mezi více instancemi aplikace.

## Výběr přeživších a záznamy generací

- Fitness zůstává `abs(log(tip / correctAnswer))`. Tím zůstává zachována násobná symetrie: polovina a dvojnásobek správné odpovědi jsou stejně vzdálené.
- Výběr používá přesně prvních N způsobilých tipů vrácených transakčním dotazem.
- Odstraní se nakonfigurovaný podíl nejméně přesných tipů.
- Závěrečné zkreslené náhodné řazení po selekci bylo odstraněno. Při zobrazování se už používá nestranné částečné Fisher-Yatesovo promíchání.
- Záznam první generace nyní ukládá celou populaci `previous_tips` ze zamčeného běhu. Dříve ukládal pouze podmnožinu zobrazenou poslednímu hráči.

### Expozice tipů jednotlivým účastníkům a interpretace pro vědeckou analýzu

Výběr přeživších a expozice účastníka jsou dvě oddělené operace:

1. Při přechodu generace rozhoduje fitness o tom, které tipy přežijí. U evolučně vzniklých generací je uložené pole přeživších seřazeno od nejmenší po největší logaritmickou vzdálenost od správné odpovědi. Umělá úvodní populace si zachovává vlastní deterministické číselné pořadí.
2. Když účastník dostane otázku, `getNextQuestion` předá celou uloženou populaci přeživších funkci `selectPreviousTipsToDisplay`.
3. `selectPreviousTipsToDisplay` vytvoří kopii populace a provede pouze prvních K kroků Fisher-Yatesova algoritmu, kde K je `numTipsToShow`.
4. Prvních K promíchaných hodnot se vrátí účastníkovi. Výběr probíhá bez opakování a současně se náhodně určí jejich pořadí při zobrazení zleva doprava.
5. Když účastník odešle odpověď, přesné seřazené pole, které viděl, se uloží do pole `previous_tips` u jeho záznamu tipu.

Pro N různých přeživších a K zobrazených pozic má každý možný uspořádaný výběr pravděpodobnost:

```text
1 / (N × (N - 1) × ... × (N - K + 1))
```

Například při uložených přeživších `[100, 105, 90, 130]` a dvou zobrazovaných tipech může jeden účastník vidět `[130, 100]` a jiný `[90, 105]`. Pokud se zobrazují všechny čtyři tipy, každý účastník dostane všechny čtyři, ale v nezávisle náhodném pořadí. Při nastavení nula se žádný předchozí tip nezobrazí.

Odstraněné `.sort(() => Math.random() - 0.5)` působilo na uložené pole přeživších ještě před výběrem konkrétního účastníka. JavaScript nezaručuje, že náhodný komparátor vytvoří všechny permutace se stejnou pravděpodobností, takže uložené pořadí bylo zkreslené. Pro expozici účastníka však šlo o nadbytečný krok: částečný Fisher-Yates vybírá rovnoměrně z libovolného počátečního pořadí. Odstranění dřívějšího řazení proto nemění zamýšlenou pravděpodobnost, že účastník uvidí konkrétního přeživšího nebo konkrétní pořadí při zobrazení; odstraňuje pouze zavádějící a statisticky zkreslenou mezikrokovou randomizaci.

Pro vědeckou analýzu platí:

- Přesné hodnoty i jejich pořadí zobrazené konkrétnímu účastníkovi je nutné rekonstruovat z pole `previous_tips` u jeho odeslaného tipu.
- Pozice v `run.previous_tips` ani v záznamech generací se nesmí interpretovat jako pořadí expozice účastníka nebo jako nezávisle randomizované pořadí.
- U nově vytvořených evolučních generací představuje pořadí v záznamu pořadí podle fitness. Umělé úvodní populace mají své dosavadní číselné pořadí.
- Historické záznamy generací vytvořené před touto změnou mohou obsahovat původní zkreslené mezikrokové pořadí. V prověřené produkční cestě to neznamená zkreslenou expozici účastníků, protože `getNextQuestion` před zobrazením následně použil částečný Fisher-Yatesův algoritmus.
- Každé budoucí UI nebo export, který by přímo zobrazoval uloženou populaci běhu či záznamu generace, musí použít stejnou funkci pro výběr zobrazovaných tipů. Jinak by odhalil interní pořadí namísto náhodného pořadí pro konkrétního účastníka.

## Randomizace

Balíčky otázek a dotazníků už nepoužívají `.sort(() => Math.random() - 0.5)`. Každá skupina otázek se zkopíruje a promíchá Fisher-Yatesovým algoritmem, takže:

- pořadí není zkreslené náhodným komparátorem řazení;
- úvodní otázky zůstávají před běžnými otázkami;
- vstupní pole volajícího se nemění.

Existující výběr zobrazovaných tipů zůstal zachován, protože už používal nestranný částečný Fisher-Yatesův výběr bez opakování.

## Validace správné odpovědi

Import otázek nyní odmítne chybějící, nečíselnou, nulovou, zápornou nebo nekonečnou správnou odpověď a uvede číslo řádku v tabulce. Chyba importu se předá volajícímu místo toho, aby se pouze zapsala do logu a změnila na zdánlivě úspěšný prázdný import.

Byl odstraněn druhý nepoužívaný požadavek na Google Sheets.

Funkce pro úvodní generaci nyní při nekladné nebo nekonečné správné odpovědi či počáteční hodnotě vyhodí chybu místo tichého vrácení populace vyplněné hodnotou `1`.

## Matematika úvodní generace

Samotný statistický model nebyl změněn:

- pravděpodobnosti velikosti běhu, selekčního tlaku, počtu zobrazovaných tipů a maximálního počtu generací zůstaly stejné;
- umělé populace stále používají střed na logaritmické škále `correct / 3` nebo `correct * 3`;
- populační směrodatné odchylky na logaritmické škále zůstávají `0.1`, `0.2` a `0.4`;
- uměle generované tipy se stále zaokrouhlují na celá čísla;
- každý vzorek se stále standardizuje na téměř přesný logaritmický průměr a populační směrodatnou odchylku.

Zastaralý komentář ve zdrojovém kódu byl opraven tak, aby uváděl skutečné hodnoty `0.1`, `0.2` a `0.4`.

## Přidané testy

Cílené testy nyní pokrývají:

- skupiny konfigurace běhu a počty generací prvního běhu;
- počet přeživších úvodní generace a validaci vstupů logaritmu;
- násobně symetrický výběr přeživších;
- nestranné promíchání skupin otázek bez změny vstupních polí;
- výběr zobrazovaných tipů bez opakování a bez změny vstupu;
- tři současná odeslání při limitu čtyř tipů;
- úspěšné uložení všech současných tipů;
- právě jeden přechod generace;
- vyloučení pátého a šestého tipu z evoluce;
- použití celé úvodní populace v záznamu generace;
- import kladné desetinné odpovědi a odmítnutí neplatné odpovědi.

## Provedené ověření

- `yarn types`: úspěšné.
- Celá sada Jest: 15 sad a 56 testů úspěšných.
- `yarn build`: klientská i serverová část se úspěšně sestavila.
- Build vypsal upozornění na zastaralou databázi Browserslist a velký klientský balík; nevznikla žádná chyba sestavení.

Následný test použil živý PostgreSQL server s izolovaným dočasným schématem. Všech 100 souběžných odeslání testovacích identit uspělo, generace se posunula právě jednou, všechny nadbytečné tipy se uložily a produkční počty zůstaly beze změny. Úplná metoda, výsledky, bezpečnostní hranice a vědecká interpretace jsou v [reportu testu flotily na živé databázi](./2026-12-16_03-39-39-live-database-generation-fleet-test-cs.md).

## Nasazení a provozní informace

- Není potřeba databázová migrace.
- Všechny instance aplikace je vhodné aktualizovat společně. Stará instance s původním zámkem v paměti během smíšeného nasazení neposkytuje novou záruku.
- Historické duplicitní záznamy generací ani příliš velké generace se nemění.
- Nadbytečné zastaralé tipy se záměrně uchovávají jako surová pozorování a záměrně se vyloučí z evoluce.
- Skutečná chyba databáze může odeslání stále zneplatnit; tato změna zajišťuje, že zdrojem takové chyby nebude souběžné vytvoření generace.

## Změněné soubory

- `src/server/model/question.ts`
- `src/server/io/utils.ts`
- `src/server/io/googleSheets.ts`
- `src/helpers/generateQuestionBundle.ts`
- `src/server/index.tsx`
- `src/server/schema/context.ts`
- `src/server/io/index.ts`
- odstraněn `src/server/io/RunLock.ts`
- cílené testy vedle dotčených helperů, IO a modelového kódu

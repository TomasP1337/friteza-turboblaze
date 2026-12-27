// Databáze jídel pro Cosori TurboBlaze 6 l. Teploty v °C (převod z °F zaokrouhlený na 5), časy v minutách.
// src: T = tabulka Cosori pro TurboBlaze, R = recept Cosori pro TurboBlaze,
//      I = tabulka Cosori pro model Iconic, O = běžná hodnota pro horkovzdušné fritézy

// Výchozí hodnoty programů a jejich rozsahy podle příručky
const FN = {
  AIRFRY:  { label: 'AIR FRY', C: 195, min: 10,  lo: 150, hi: 230, fan: 5 },
  ROAST:   { label: 'ROAST',   C: 220, min: 12,  lo: 175, hi: 230, fan: 5 },
  GRILL:   { label: 'GRILL',   C: 230, min: 5,   lo: 220, hi: 230, fan: 5 },
  FROZEN:  { label: 'FROZEN',  C: 200, min: 14,  lo: 150, hi: 230, fan: 5 },
  REHEAT:  { label: 'REHEAT',  C: 200, min: 5,   lo: 150, hi: 220, fan: 4 },
  BAKE:    { label: 'BAKE',    C: 165, min: 20,  lo: 125, hi: 205, fan: 3 },
  DRY:     { label: 'DRY',     C: 55,  min: 360, lo: 35,  hi: 95,  fan: 1 },
  PROOF:   { label: 'PROOF',   C: 30,  min: 60,  lo: 30,  hi: 45,  fan: 1 },
  PREHEAT: { label: 'PREHEAT', C: 205, min: 4,   lo: 75,  hi: 230, fan: 4 },
  WARM:    { label: 'WARM',    C: 75,  min: 30,  lo: 75,  hi: 75,  fan: 2 }
};

const SRC = {
  T: 'Podle tabulky Cosori přímo pro TurboBlaze.',
  R: 'Podle receptu Cosori přímo pro TurboBlaze.',
  I: 'Podle tabulky Cosori pro model Iconic. Napoprvé zkontroluj o pár minut dřív.',
  O: 'Běžná hodnota pro horkovzdušné fritézy, ne z tabulky Cosori. Napoprvé zkontroluj o pár minut dřív.',
  X: 'Přepočet z trouby podle pravidla Cosori: nižší teplota a o pětinu kratší čas.'
};

const CATS = ['Kuře a drůbež', 'Vepřové', 'Hovězí a jehněčí', 'Ryby', 'Brambory', 'Zelenina', 'Sýry a rychlovky', 'Pečivo a pizza', 'Sladké', 'Sušení a kynutí', 'Ohřívání'];

// Obecná slova pro rodinu jídel → výchozí varianta
const FAM = {
  kure:     { rx: 'kurec\\w*( mas\\w*)?|kure|kuret\\w*|kurat\\w*|drubez\\w*', def: 'prsa' },
  veprove:  { rx: 'veprov\\w*( mas\\w*)?', def: 'krkovice' },
  hovezi:   { rx: 'hovez\\w*( mas\\w*)?', def: 'steak' },
  ryba:     { rx: 'ryb\\w*', def: 'file' },
  brambory: { rx: 'brambor\\w*', def: 'brkousky' },
  hranolky: { rx: 'hranol\\w*', def: 'hrdomaci' },
  bataty:   { rx: 'batat\\w*|sladk\\w* brambor\\w*', def: 'batkousky' },
  pizza:    { rx: 'pizz\\w*', def: 'pizzadom' },
  ohrev:    { rx: 'zbytk\\w*|vcerej\\w*', def: 'ohjidlo' }
};

// [id, rodina, varianta, název, 4. pád, kategorie, program, °C, od, do, s=protřepat f=otočit, bezpečná °C, porcí v koši, zdroj, slova, příprava, extra]
const RAW = [
  // Kuře a drůbež
  ['prsa', 'kure', 'Prsa', 'Kuřecí prsa', 'kuřecí prsa', 0, 'AIRFRY', 200, 15, 18, 'f', 74, 4, 'T', '(kurec\\w* )?prs(a|ou|ic\\w*)', 'Osuš, potři olejem, osol. Silná prsa rozklepni na stejnou výšku.', { meat: 1 }],
  ['kousky', 'kure', 'Kousky', 'Kuřecí kousky', 'kuřecí kousky', 0, 'AIRFRY', 200, 10, 12, 'f', 74, 4, 'R', 'kurec\\w* (kous\\w*|nudl\\w*|kostk\\w*|strip\\w*)|strips\\w*', 'Nakrájej na stejně silné kousky a rozlož je v jedné vrstvě.', { meat: 1 }],
  ['stehnarizky', 'kure', 'Stehna bez kosti', 'Kuřecí stehna bez kosti', 'stehna bez kosti', 0, 'AIRFRY', 200, 10, 14, 'f', 74, 4, 'I', '(kurec\\w* )?stehen\\w* rizk\\w*|(kurec\\w* )?steh\\w* bez kost\\w*|vykosten\\w* steh\\w*', 'Rozprostři je naplocho.', { meat: 1 }],
  ['stehna', 'kure', 'Stehna s kostí', 'Kuřecí stehna', 'stehna', 0, 'AIRFRY', 205, 18, 22, 'f', 74, 4, 'R', '(kurec\\w* )?(steh(na|no|en|ny)\\w*|ctvrtk\\w*)', 'Osuš a dej kůží dolů, v půlce je otočíš kůží nahoru.', { meat: 1 }],
  ['palicky', 'kure', 'Paličky', 'Kuřecí paličky', 'paličky', 0, 'AIRFRY', 200, 14, 16, 'f', 74, 3, 'T', '(kurec\\w* )?palic\\w*', 'Osuš, potři olejem a kořením.', { meat: 1 }],
  ['kridla', 'kure', 'Křídla', 'Kuřecí křídla', 'křídla', 0, 'AIRFRY', 200, 16, 18, 's', 74, 3, 'T', '(kurec\\w* )?krid\\w*', 'Pořádně osuš, suchá kůže křupe.', { meat: 1 }],
  ['celekure', 'kure', 'Celé kuře', 'Celé kuře', 'celé kuře', 0, 'AIRFRY', 180, 55, 90, 'f', 74, 5, 'T', '(cel\\w*|pecen\\w*) (kure\\b|kuret\\w*|kurat\\w*)', 'Začni prsy dolů. Hodina stačí asi na 1,5 kg, kuře nad 2 kg chce až 90 minut.', { meat: 1, solo: 1, t: 60 }],
  ['kurerizek', 'kure', 'Řízek', 'Kuřecí řízky', 'řízky', 0, 'AIRFRY', 200, 10, 12, 'f', 74, 2, 'O', 'kurec\\w* rizk\\w*|kurec\\w* rizek|rizk\\w*|rizek', 'Obal v mouce, vejci a strouhance. Strouhanku postříkej olejem z obou stran.', {}],
  ['nugety', 'kure', 'Mražené nugety', 'Mražené nugety', 'nugety', 0, 'FROZEN', 195, 7, 9, 's', 74, 4, 'T', '(mrazen\\w* )?(kurec\\w* )?nuge\\w*', 'Dávej je zmrazené, olej není potřeba.', { frz: 1 }],
  ['kruta', '', '', 'Krůtí prsa', 'krůtí prsa', 0, 'AIRFRY', 190, 18, 24, 'f', 74, 4, 'O', 'krut\\w*( prs\\w*| mas\\w*)?', 'Krájej na plátky silné asi 2 cm a potři olejem.', { meat: 1 }],
  ['kachna', '', '', 'Kachní stehna', 'kachní stehna', 0, 'AIRFRY', 180, 40, 50, 'f', 74, 3, 'O', 'kach\\w*( steh\\w*)?', 'Kůži propíchej. V půlce slij tuk zpod roštu, jinak bude kouřit.', { meat: 1, solo: 1 }],

  // Vepřové
  ['krkovice', 'veprove', 'Krkovice', 'Vepřová krkovice', 'krkovici', 1, 'AIRFRY', 200, 12, 16, 'f', 63, 3, 'O', '(veprov\\w* )?krkov\\w*', 'Plátky silné asi 1,5 cm osuš a potři olejem.', { meat: 1 }],
  ['panenka', 'veprove', 'Panenka', 'Vepřová panenka', 'panenku', 1, 'AIRFRY', 195, 18, 22, 'f', 63, 4, 'T', '(veprov\\w* )?panenk\\w*', 'V celku, asi půl kila. Odřízni blány.', { meat: 1 }],
  ['kotleta', 'veprove', 'Kotleta', 'Vepřové kotlety', 'kotlety', 1, 'ROAST', 220, 5, 12, 'f', 63, 4, 'T', '(veprov\\w* )?kotlet\\w*|veprov\\w* pecen\\w*|pecink\\w*', 'Slabé kotlety kontroluj už po pěti minutách.', { meat: 1 }],
  ['bucek', 'veprove', 'Bůček', 'Vepřový bůček', 'bůček', 1, 'AIRFRY', 180, 40, 50, 'f', 71, 4, 'O', '(veprov\\w* )?(buc\\w*|bok\\w*)', 'Nařízni kůži a vetři do ní sůl.', { meat: 1, solo: 1 }],
  ['veprrizek', 'veprove', 'Řízek', 'Vepřové řízky', 'řízky', 1, 'AIRFRY', 200, 10, 14, 'f', 63, 2, 'O', 'veprov\\w* (rizk\\w*|rizek)', 'Obal a strouhanku postříkej olejem z obou stran.', {}],
  ['zebra', 'veprove', 'Žebra', 'Vepřová žebra', 'žebra', 1, 'AIRFRY', 180, 30, 40, 'f', 71, 2, 'O', '(veprov\\w* )?zeb(ra|er|ir)\\w*', 'Rozřež na kusy. Sladkou omáčku natři až na posledních pět minut.', { meat: 1, solo: 1 }],
  ['veprnudle', 'veprove', 'Nudličky', 'Vepřové nudličky', 'nudličky', 1, 'AIRFRY', 200, 10, 12, 's', 63, 4, 'O', '(veprov\\w* )?nudlic\\w*|gyros\\w*', 'Rozlož v jedné vrstvě.', { meat: 1 }],
  ['klobasa', '', '', 'Klobásy', 'klobásy', 1, 'AIRFRY', 210, 7, 12, 'f', 71, 4, 'I', 'klobas\\w*|jitrn\\w*|jelit\\w*|spekac\\w*|burt\\w*', 'Dvakrát nařízni, ať neprasknou.', {}],
  ['parky', '', '', 'Párky', 'párky', 1, 'AIRFRY', 195, 4, 5, '', 74, 4, 'T', 'par(ky|ek|ku|kem)|hot ?dog\\w*', 'Nařízni je po délce.', {}],
  ['slanina', '', '', 'Slanina', 'slaninu', 1, 'AIRFRY', 165, 5, 7, 'f', 0, 3, 'T', 'slanin\\w*|bacon\\w*|anglick\\w*', 'Plátky v jedné vrstvě. Po pečení slij tuk.', {}],
  ['karbanatky', '', '', 'Karbanátky', 'karbanátky', 1, 'AIRFRY', 200, 10, 14, 's', 71, 4, 'T', 'karbanat\\w*|masov\\w* kul\\w*|frikadel\\w*|cevapcic\\w*|mlet\\w*( mas\\w*)?', 'Kuličky velké asi 5 cm, lehce postříkej olejem.', {}],
  ['sekana', '', '', 'Sekaná', 'sekanou', 1, 'BAKE', 175, 35, 45, '', 71, 4, 'O', 'sekan\\w*', 'Vytvaruj nízký bochánek do formy, nízký se propeče rovnoměrně.', { form: 1 }],

  // Hovězí a jehněčí
  ['steak', 'hovezi', 'Steak', 'Hovězí steak', 'steak', 2, 'GRILL', 230, 6, 12, 'f', 0, 2, 'I', '(hovez\\w* )?(steak\\w*|stejk\\w*|rib ?ey\\w*|rosten\\w*|svickov\\w*)', 'Nech ho 30 minut při pokojové teplotě a osuš. Čas platí pro 2,5 cm, medium má uvnitř asi 57 °C, nejbezpečnější je 63 °C.', { meat: 1, t: 8, rest: 5 }],
  ['flank', 'hovezi', 'Flank', 'Flank steak', 'flank steak', 2, 'GRILL', 230, 9, 15, 'f', 0, 3, 'T', 'flank\\w*( steak\\w*)?|pupek\\w*', 'Krájej ho pak přes vlákno.', { meat: 1, rest: 5 }],
  ['burger', 'hovezi', 'Burger', 'Hamburgery', 'burgery', 2, 'GRILL', 225, 7, 10, 'f', 71, 4, 'T', '(ham)?burg\\w*', 'Placky silné asi 1,5 cm, uprostřed udělej důlek.', {}],
  ['spiz', 'hovezi', 'Špíz', 'Hovězí špízy', 'špízy', 2, 'GRILL', 230, 6, 8, 'f', 63, 3, 'T', '(hovez\\w* )?(spiz\\w*|spej\\w*)', 'Kostky 2,5 cm. Dřevěné špejle na půl hodiny namoč.', { meat: 1 }],
  ['jehneci', '', '', 'Jehněčí kotletky', 'kotletky', 2, 'AIRFRY', 195, 6, 9, 'f', 63, 3, 'T', 'jehn\\w*( kotlet\\w*| mas\\w*)?', 'Potři olejem, česnekem a rozmarýnem.', { meat: 1, rest: 5 }],

  // Ryby
  ['losos', '', '', 'Losos', 'lososa', 3, 'AIRFRY', 190, 6, 10, '', 63, 3, 'T', 'loso\\w*', 'Kůží dolů, potři olejem. Čas platí pro 2,5 cm.', { meat: 1 }],
  ['file', 'ryba', 'Bílé filé', 'Rybí filé', 'rybu', 3, 'AIRFRY', 195, 8, 12, '', 63, 3, 'T', '(rybi )?fil(e|et\\w*)|tresk\\w*|candat\\w*|platys\\w*|pangas\\w*|tilapi\\w*', 'Osuš papírovou utěrkou a potři olejem.', { meat: 1 }],
  ['pstruh', 'ryba', 'Celá ryba', 'Celý pstruh', 'pstruha', 3, 'AIRFRY', 190, 12, 16, 'f', 63, 2, 'O', 'pstruh\\w*|cel\\w* ryb\\w*|makrel\\w*|prazm\\w*', 'Nařízni kůži, dovnitř dej citron a bylinky.', { meat: 1 }],
  ['kapr', 'ryba', 'Obalovaná', 'Obalovaný kapr', 'kapra', 3, 'AIRFRY', 195, 10, 12, 'f', 63, 3, 'O', 'kap(r|ra|rem|ri)|obal\\w* ryb\\w*', 'Obal a strouhanku postříkej olejem z obou stran.', {}],
  ['rybiprsty', 'ryba', 'Rybí prsty', 'Mražené rybí prsty', 'rybí prsty', 3, 'FROZEN', 200, 8, 12, 'f', 63, 4, 'I', '(mrazen\\w* )?rybi\\w* prst\\w*', 'Dávej je zmrazené.', { frz: 1 }],
  ['mrazryba', 'ryba', 'Mražené filé', 'Mražené obalované filé', 'filé', 3, 'FROZEN', 200, 8, 10, 'f', 63, 3, 'T', 'mrazen\\w* (ryb\\w*|fil\\w*)', 'Dávej ho zmrazené.', { frz: 1 }],
  ['krevety', '', '', 'Krevety', 'krevety', 3, 'AIRFRY', 190, 5, 6, 's', 63, 4, 'T', 'krevet\\w*', 'Osuš je. Hotové jsou růžové a stočené.', { meat: 1 }],
  ['kalamary', '', '', 'Kalamáry', 'kalamáry', 3, 'AIRFRY', 230, 5, 9, 's', 63, 3, 'I', 'kalamar\\w*|olihn\\w*|olihen', 'Kroužky obal a postříkej olejem.', {}],

  // Brambory
  ['brkousky', 'brambory', 'Na kousky', 'Pečené brambory', 'brambory', 4, 'ROAST', 195, 18, 20, 's', 0, 4, 'R', '(pecen\\w* |americk\\w* )brambor\\w*|mesick\\w*', 'Nakrájej na kusy asi 2,5 cm, osuš a promíchej se lžící oleje a solí.', {}],
  ['brcele', 'brambory', 'Celé ve slupce', 'Celé brambory ve slupce', 'brambory', 4, 'BAKE', 195, 28, 32, '', 0, 4, 'T', 'cel\\w* brambor\\w*|brambor\\w* ve slupc\\w*', 'Propíchej vidličkou a potři olejem.', {}],
  ['hrdomaci', 'hranolky', 'Domácí', 'Domácí hranolky', 'hranolky', 4, 'AIRFRY', 205, 13, 15, 's', 0, 4, 'T', '(domac\\w* |cerstv\\w* )hranol\\w*', 'Nakrájené namoč na 15 minut do vody, důkladně osuš a přidej lžíci oleje.', {}],
  ['hrmraz', 'hranolky', 'Mražené', 'Mražené hranolky', 'hranolky', 4, 'FROZEN', 200, 14, 18, 's', 0, 4, 'I', 'mrazen\\w* hranol\\w*', 'Dávej je zmrazené a bez oleje.', { frz: 1 }],
  ['batkousky', 'bataty', 'Hranolky', 'Batátové hranolky', 'batáty', 4, 'AIRFRY', 200, 11, 13, 's', 0, 4, 'T', '(batat\\w*) hranol\\w*|hranol\\w* z batat\\w*', 'Hranolky silné necelý centimetr, lžíce oleje.', {}],
  ['batcele', 'bataty', 'Celé', 'Celé batáty', 'batáty', 4, 'AIRFRY', 195, 45, 60, '', 0, 4, 'I', 'cel\\w* batat\\w*', 'Propíchej vidličkou.', { solo: 1 }],
  ['chipsy', '', '', 'Domácí brambůrky', 'brambůrky', 4, 'AIRFRY', 170, 16, 20, 's', 0, 2, 'O', '(domac\\w* )?(bramburk\\w*|chips\\w*|lupink\\w*)', 'Plátky 2 mm namoč na 20 minut do vody, důkladně osuš a přidej lžíci oleje. Protřepej je víckrát.', {}],
  ['krokety', '', '', 'Mražené krokety', 'krokety', 4, 'FROZEN', 205, 8, 10, 's', 0, 4, 'T', '(mrazen\\w* )?kroket\\w*', 'Dávej je zmrazené.', { frz: 1 }],
  ['bramborak', '', '', 'Bramboráky', 'bramboráky', 4, 'AIRFRY', 200, 12, 16, 'f', 0, 2, 'O', 'brambora[kc]\\w*', 'Tenké placky na děrovaném pečicím papíru, povrch postříkej olejem.', {}],
  ['gnocchi', '', '', 'Křupavé gnocchi', 'gnocchi', 4, 'AIRFRY', 200, 10, 12, 's', 0, 3, 'O', 'gnoc\\w*|nok(y|ama|u)', 'Nevař je. Promíchej se lžící oleje.', {}],

  // Zelenina
  ['zelenina', '', '', 'Míchaná zelenina', 'zeleninu', 5, 'ROAST', 200, 10, 14, 's', 0, 4, 'O', 'zelenin\\w*', 'Nakrájej na kusy asi 2,5 cm, lžíce oleje, sůl.', {}],
  ['brokolice', '', '', 'Brokolice', 'brokolici', 5, 'ROAST', 220, 5, 7, 's', 0, 4, 'T', 'brokol\\w*', 'Malé růžičky, trocha oleje.', {}],
  ['kvetak', '', '', 'Květák', 'květák', 5, 'AIRFRY', 195, 10, 14, 's', 0, 4, 'R', 'kvetak\\w*', 'Růžičky promíchej s olejem a kořením.', {}],
  ['mrkev', '', '', 'Mrkev a kořenová zelenina', 'mrkev', 5, 'ROAST', 220, 8, 10, 's', 0, 4, 'T', 'mrk(ev|v)\\w*|korenov\\w*( zelenin\\w*)?|petrzel\\w*|celer\\w*|cerven\\w* rep\\w*', 'Kostky 2,5 cm, lžíce oleje.', {}],
  ['kapustic', '', '', 'Růžičková kapusta', 'kapustičky', 5, 'AIRFRY', 215, 8, 12, 's', 0, 4, 'T', '(ruzic\\w* )?kapust\\w*', 'Rozčtvrť a promíchej s olejem.', {}],
  ['cuketa', '', '', 'Cuketa', 'cuketu', 5, 'AIRFRY', 195, 6, 8, 's', 0, 4, 'T', 'cuket\\w*', 'Kolečka silná asi 2,5 cm. Sůl až nakonec, jinak pustí vodu.', {}],
  ['kukurice', '', '', 'Kukuřice', 'kukuřici', 5, 'AIRFRY', 195, 8, 12, 'f', 0, 4, 'T', 'kukuric\\w*|klas\\w*', 'Celé klasy potři máslem.', {}],
  ['zampiony', '', '', 'Žampiony', 'žampiony', 5, 'AIRFRY', 195, 8, 14, 's', 0, 4, 'I', 'zampi\\w*|houb\\w*|hub(ami|ama)|hliv\\w*', 'Nemyj je pod vodou, jen otři.', {}],
  ['paprika', '', '', 'Papriky', 'papriky', 5, 'AIRFRY', 195, 6, 12, 's', 0, 4, 'I', '(cerstv\\w* )?papri(ky|kami|kama)|kapi[ey]\\w*', 'Kusy asi 2,5 cm.', {}],
  ['chrest', '', '', 'Chřest', 'chřest', 5, 'AIRFRY', 185, 5, 8, '', 0, 4, 'I', 'chrest\\w*', 'Odlom tvrdé konce.', {}],
  ['fazolky', '', '', 'Zelené fazolky', 'fazolky', 5, 'AIRFRY', 215, 4, 8, 's', 0, 4, 'I', 'fazol\\w*', 'Trocha oleje, sůl, česnek.', {}],
  ['lilek', '', '', 'Lilek', 'lilek', 5, 'AIRFRY', 225, 10, 18, '', 0, 3, 'I', 'lil(ek|k)\\w*|baklazan\\w*', 'Rozpůl, nařízni dužinu a potři olejem.', {}],
  ['dyne', '', '', 'Dýně', 'dýni', 5, 'AIRFRY', 200, 12, 16, 's', 0, 4, 'O', 'dyn\\w*|hokaid\\w*', 'Kostky 2 cm, hokaido nemusíš loupat.', {}],
  ['cibule', '', '', 'Cibule', 'cibuli', 5, 'AIRFRY', 190, 8, 10, 's', 0, 4, 'O', 'cibul(e|i|ka|ku|kou)', 'Silnější klínky, trocha oleje.', {}],
  ['rajcata', '', '', 'Pečená rajčata', 'rajčata', 5, 'ROAST', 200, 6, 8, '', 0, 4, 'O', 'rajc\\w*|rajsk\\w*', 'Rozpůl a polož řezem nahoru.', {}],
  ['cizrna', '', '', 'Křupavá cizrna', 'cizrnu', 5, 'AIRFRY', 200, 12, 15, 's', 0, 4, 'O', 'cizrn\\w*', 'Z konzervy slij a úplně osuš, pak olej a koření.', {}],

  // Sýry a rychlovky
  ['smazak', '', '', 'Smažený sýr', 'sýr', 6, 'AIRFRY', 200, 6, 8, 'f', 0, 2, 'O', 'smaz(ak|en\\w* syr)\\w*|syr(u|em|y)?|eidam\\w*', 'Obal dvakrát a dej na 30 minut do mrazáku, jinak vyteče.', {}],
  ['hermelin', '', '', 'Hermelín', 'hermelín', 6, 'AIRFRY', 180, 8, 10, '', 0, 2, 'O', 'hermelin\\w*|camembert\\w*', 'Dej ho do zapékací misky a nařízni kůrku.', { form: 1 }],
  ['mozzatyc', '', '', 'Mražené sýrové tyčinky', 'sýrové tyčinky', 6, 'FROZEN', 200, 6, 7, 'f', 0, 4, 'T', '(mrazen\\w* )?(syrov\\w*|mozzarel\\w*)( tyc\\w*)?', 'Dávej je zmrazené.', { frz: 1 }],
  ['halloumi', '', '', 'Halloumi', 'halloumi', 6, 'AIRFRY', 200, 7, 10, 'f', 0, 3, 'O', 'hal+oum\\w*|grilovac\\w* syr\\w*', 'Plátky 1 cm osuš a potři olejem.', {}],
  ['tofu', '', '', 'Tofu', 'tofu', 6, 'AIRFRY', 195, 12, 15, 's', 0, 3, 'O', 'tof\\w*|tempeh\\w*', 'Vymačkej vodu, nakrájej na kostky, obal ve lžíci škrobu.', { meat: 1 }],
  ['krouzky', '', '', 'Mražené cibulové kroužky', 'cibulové kroužky', 6, 'FROZEN', 200, 8, 10, 's', 0, 4, 'T', '(mrazen\\w* )?(cibulov\\w* )?krouz\\w*', 'Dávej je zmrazené.', { frz: 1 }],
  ['zavitky', '', '', 'Mražené jarní závitky', 'jarní závitky', 6, 'FROZEN', 205, 6, 10, 'f', 0, 4, 'I', '(mrazen\\w* )?(jarn\\w* )?zavit\\w*', 'Postříkej je olejem.', { frz: 1 }],
  ['falafel', '', '', 'Falafel', 'falafel', 6, 'AIRFRY', 190, 10, 12, 's', 0, 4, 'O', 'falafe\\w*', 'Kuličky postříkej olejem.', {}],
  ['vejce', '', '', 'Vejce natvrdo', 'vejce', 6, 'AIRFRY', 150, 12, 15, '', 0, 6, 'O', 'vaj\\w*|vej\\w*', 'Rovnou z lednice, bez vody. Na měkko vyndej asi po 9 minutách, potom do studené vody.', { cold: 1, solo: 1 }],

  // Pečivo a pizza
  ['pizzadom', 'pizza', 'Domácí', 'Domácí pizza', 'pizzu', 7, 'AIRFRY', 200, 8, 10, '', 0, 2, 'O', 'domac\\w* pizz\\w*', 'Vykroj na velikost koše. Oblohu přitiskni, ať ji nerozfouká ventilátor.', { solo: 1 }],
  ['pizzamraz', 'pizza', 'Mražená', 'Malá mražená pizza', 'pizzu', 7, 'BAKE', 165, 10, 12, '', 0, 1, 'T', 'mrazen\\w* pizz\\w*', 'Platí pro pizzu do 20 cm, větší rozřízni.', { frz: 1, solo: 1 }],
  ['toast', '', '', 'Toasty', 'toasty', 7, 'GRILL', 220, 4, 6, 'f', 0, 2, 'T', 'toas\\w*|toust\\w*|topin\\w*', 'Čtyři plátky v jedné vrstvě.', {}],
  ['sendvic', '', '', 'Zapečený sendvič', 'sendvič', 7, 'AIRFRY', 190, 6, 8, 'f', 0, 2, 'O', 'sendvi\\w*|sandwi\\w*', 'Vršek přichyť párátkem.', {}],
  ['quesadilla', '', '', 'Quesadilla', 'quesadillu', 7, 'GRILL', 230, 8, 8, 'f', 0, 2, 'R', 'quesad\\w*|tortil\\w*', 'Přelož napůl a postříkej olejem.', {}],
  ['bageta', '', '', 'Česneková bageta', 'bagetu', 7, 'AIRFRY', 180, 5, 7, '', 0, 3, 'O', '(cesnekov\\w* )?baget\\w*', 'Řezem nahoru.', {}],
  ['croissant', '', '', 'Croissanty z listového těsta', 'croissanty', 7, 'BAKE', 165, 10, 14, '', 0, 4, 'O', 'cro?iss?ant\\w*|kroas\\w*|listov\\w*( test\\w*)?', 'Nech mezi nimi místo, nafouknou se.', {}],

  // Sladké
  ['muffiny', '', '', 'Muffiny', 'muffiny', 8, 'BAKE', 155, 10, 13, '', 0, 6, 'T', 'muf+in\\w*|cupcak\\w*', 'Silikonové košíčky naplň do dvou třetin. Hotové poznáš špejlí.', { form: 1 }],
  ['buchta', '', '', 'Koláč ve formě 20 cm', 'koláč', 8, 'BAKE', 165, 20, 25, '', 0, 6, 'T', 'kolac\\w*|bucht\\w*|babov\\w*|dort\\w*|perni\\w*|babovk\\w*', 'Když vršek tmavne moc rychle, přikryj ho alobalem.', { form: 1 }],
  ['bananchleb', '', '', 'Banánový chlebíček', 'chlebíček', 8, 'BAKE', 165, 20, 25, '', 0, 4, 'T', 'banan\\w*( chle\\w*)?|chlebic\\w*', 'Malá forma asi 8 × 13 cm.', { form: 1 }],
  ['snek', '', '', 'Skořicoví šneci', 'šneky', 8, 'BAKE', 165, 12, 15, '', 0, 6, 'T', '(skoric\\w* )?sne(k|c)\\w*|skoricov\\w*', 'Nech mezi nimi mezery na nakynutí.', { form: 1 }],
  ['cookies', '', '', 'Cookies', 'sušenky', 8, 'BAKE', 150, 10, 14, '', 0, 4, 'I', 'cook\\w*|susen(ky|ek|kami|kama)', 'Na pečicí papír, daleko od sebe. Ztuhnou až po vychladnutí.', {}],
  ['brownies', '', '', 'Brownies', 'brownies', 8, 'BAKE', 160, 20, 25, '', 0, 6, 'O', 'browni\\w*', 'Špejle má vyjít trochu vlhká.', { form: 1 }],
  ['jablka', '', '', 'Pečená jablka', 'jablka', 8, 'BAKE', 175, 15, 20, '', 0, 4, 'O', '(pecen\\w* )?jabl\\w*', 'Vykroj jádřinec a naplň ořechy, máslem a skořicí.', { form: 1 }],
  ['strudl', '', '', 'Štrúdl', 'štrúdl', 8, 'BAKE', 175, 20, 25, '', 0, 4, 'O', 'strud\\w*|zavin\\w*', 'Zkrať ho na délku koše a potři máslem.', {}],
  ['orechy', '', '', 'Pražené ořechy', 'ořechy', 8, 'AIRFRY', 160, 6, 8, 's', 0, 4, 'O', 'orech\\w*|orisk\\w*|mandl\\w*', 'Hlídej je, hořknou během chvilky.', {}],

  // Sušení a kynutí
  ['susjablka', '', '', 'Sušené ovoce', 'plátky ovoce', 9, 'DRY', 55, 300, 420, 'f', 0, 6, 'O', 'susen\\w* (ovoc\\w*|jabl\\w*|banan\\w*)|krizal\\w*|susit ovoc\\w*', 'Plátky asi 3 mm v jedné vrstvě.', { cold: 1, solo: 1 }],
  ['sushouby', '', '', 'Sušené houby', 'houby', 9, 'DRY', 50, 300, 420, '', 0, 6, 'O', '(susen\\w*|susit) ho?ub\\w*', 'Plátky asi 4 mm. Hotové se lámou.', { cold: 1, solo: 1 }],
  ['testo', '', '', 'Kynutí těsta', 'mísu s těstem', 9, 'PROOF', 30, 60, 60, '', 0, 6, 'T', 'kynu\\w*( test\\w*)?|test(o|a|em)', 'Vyndej rošt. Těsto dej do mísy, která se vejde do koše, a těsně ji zakryj fólií.', { cold: 1, solo: 1 }],

  // Ohřívání
  ['ohjidlo', 'ohrev', 'Maso a příloha', 'Ohřátí masa', 'jídlo', 10, 'REHEAT', 175, 5, 8, 'f', 74, 3, 'R', 'ohrat\\w* mas\\w*', 'Rozlož ho v jedné vrstvě.', { cold: 1 }],
  ['ohkrup', 'ohrev', 'Hranolky a křídla', 'Ohřátí křupavých věcí', 'jídlo', 10, 'REHEAT', 200, 3, 4, 's', 0, 3, 'T', 'ohrat\\w* hranol\\w*', 'Bez oleje, v jedné vrstvě. Maso musí mít uvnitř aspoň 74 °C.', { cold: 1 }],
  ['ohpizza', 'ohrev', 'Pizza', 'Ohřátí pizzy', 'pizzu', 10, 'REHEAT', 175, 3, 5, '', 0, 2, 'O', 'ohrat\\w* pizz\\w*', 'Dva až tři kousky vedle sebe.', { cold: 1 }],
  ['ohpecivo', 'ohrev', 'Pečivo', 'Rozpečení pečiva', 'pečivo', 10, 'REHEAT', 160, 3, 5, '', 0, 4, 'O', 'rohlik\\w*|housk\\w*|peciv\\w*|chle(b|ba|bem)', 'Kůrku lehce pokrop vodou.', { cold: 1 }]
];

const DB = RAW.map(r => ({ id: r[0], fam: r[1], v: r[2], n: r[3], a: r[4], cat: r[5], fn: r[6], C: r[7], lo: r[8], hi: r[9], turn: r[10], safe: r[11], u: r[12], src: r[13], rx: r[14], prep: r[15], ...r[16] }));
const BY = Object.fromEntries(DB.map(d => [d.id, d]));

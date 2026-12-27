// Celé recepty. Postupy jsou psané vlastními slovy; u kuchařů vede odkaz na původní recept.
// Suroviny: 'oddíl:název=množství', oddíly m = maso a ryby, z = ovoce a zelenina, l = chlazené, o = ostatní, d = bývá doma
// prep a fin: 'Nadpis|podrobnost'. st = pečení: f program, T °C, m minuty, put co vložit, ev [zbývá min, co udělat]

const CHEFS = {
  F: { n: 'Fitness', by: 'jednoduchý fitness recept', note: 'Všechno se peče ve fritéze. Bílkoviny a kalorie jsou přibližné, spočítané z běžných hodnot syrových surovin.' },
  R: { n: 'Gordon Ramsay', by: 'podle Gordona Ramsayho', note: 'Původní recept je na pánev nebo do trouby. Teplotu a čas pro fritézu dopočítala aplikace.' },
  P: { n: 'Zdeněk Pohlreich', by: 'podle Zdeňka Pohlreicha', note: 'Původní recept je do trouby nebo na gril. Teplotu a čas pro fritézu dopočítala aplikace.' },
  J: { n: 'Jamie Oliver', by: 'podle Jamieho Olivera', note: 'Časy vycházejí z Jamieho verze pro horkovzdušnou fritézu. Zkoušel ji na jiném modelu, tak napoprvé kontroluj dřív.' },
  C: { n: 'Domácí klasika', by: 'domácí klasika', note: 'Běžný domácí recept, časy vycházejí z tabulky jídel v aplikaci.' }
};
const RAM = 'https://www.gordonramsay.com/gr/recipes/', RAR = 'https://www.gordonramsayrestaurants.com/recipes/', JO = 'https://www.jamieoliver.com/recipes/', PF = 'https://fresh.iprima.cz/';
const AISLE = { m: 'Maso a ryby', z: 'Ovoce a zelenina', l: 'Chlazené', o: 'Ostatní', d: 'Nejspíš máš doma' };
const RG = ['Kuře', 'Maso', 'Ryby', 'Brambory a zelenina', 'Bez masa', 'Sladké', 'Fitness', 'Grilovaná zelenina'];

const REC = [
  // ---------- Fitness: jednoduché, celé ve fritéze. kc a pr = přibližné kcal a gramy bílkovin na porci ----------
  { id: 'f-brokolice', n: 'Kuře s brokolicí a bramborami', c: 'F', g: 6, k: ['prsa', 'brkousky', 'brokolice'], serv: 2, max: 2, min: 35, kc: 440, pr: 47, safe: 74,
    ing: 'm:kuřecí prsa=350 g;z:brambory=400 g;z:brokolice=200 g;z:citron=0,5 ks;d:sladká paprika=1 lžička;d:sušený česnek=1 lžička;d:olivový olej=1 lžíce;d:sůl',
    prep: ['Nakrájej brambory na kostky 2 cm', 'Osol maso a brambory|Přidej olej, papriku a česnek a promíchej. Silná prsa rozkroj na půl.'],
    st: [{ f: 'AIRFRY', T: 190, m: 20, put: 'Vlož brambory a kuře vedle sebe', ev: [[10, 'protřepej brambory a otoč kuře'], [7, 'přidej brokolici na růžičky']] }], fin: ['Zakápni citronem a jez'] },
  { id: 'f-gyros', n: 'Kuřecí kostky s paprikou a cuketou', c: 'F', g: 6, k: ['kousky', 'paprika', 'cuketa'], serv: 2, max: 2, min: 25, kc: 380, pr: 56, safe: 74, note: 'Když chceš víc sacharidů, přidej rýži nebo brambory.',
    ing: 'm:kuřecí prsa=400 g;z:paprika=2 ks;z:cuketa=1 ks;l:řecký jogurt 0 %=150 g;d:gyrosové koření=1 lžíce;d:olivový olej=1 lžíce;d:sůl',
    prep: ['Nakrájej maso a zeleninu na kusy 3 cm', 'Promíchej to s olejem a kořením'],
    st: [{ f: 'AIRFRY', T: 200, m: 13, put: 'Vlož všechno do koše', ev: [[6, 'protřepej koš']] }], fin: ['Podávej s jogurtem|Stačí ho osolit.'] },
  { id: 'f-wrap', n: 'Kuřecí tortilla s jogurtem', c: 'F', g: 6, k: ['kousky'], serv: 2, max: 3, min: 20, kc: 460, pr: 54, safe: 74,
    ing: 'm:kuřecí prsa=350 g;z:salát=0,5 ks;z:cherry rajčata=150 g;l:řecký jogurt 0 %=150 g;o:celozrnné tortilly=2 ks;d:uzená paprika=1 lžička;d:sušený česnek=1 lžička;d:olivový olej=0,5 lžíce;d:sůl',
    prep: ['Nakrájej kuře na proužky|Promíchej s olejem, paprikou, česnekem a solí.'],
    st: [{ f: 'AIRFRY', T: 200, m: 11, put: 'Vlož kuře v jedné vrstvě', ev: [[5, 'protřepej kuře']] }], fin: ['Zabal tortillu|Potři ji jogurtem, přidej salát, rajčata a kuře.'] },
  { id: 'f-kruta', n: 'Krůtí prsa s batáty', c: 'F', g: 6, k: ['kruta', 'batkousky'], serv: 2, max: 2, min: 35, kc: 460, pr: 53, safe: 74,
    ing: 'm:krůtí prsa=350 g;z:batáty=400 g;l:řecký jogurt 0 %=150 g;d:kari=1 lžička;d:olivový olej=1 lžíce;d:sůl',
    prep: ['Nakrájej batáty na kostky 2 cm', 'Nakrájej krůtu na plátky 2 cm', 'Promíchej obojí s olejem, kari a solí'],
    st: [{ f: 'AIRFRY', T: 190, m: 22, put: 'Vlož batáty a krůtu vedle sebe', ev: [[11, 'protřepej batáty a otoč krůtu']] }], fin: ['Podávej s osoleným jogurtem'] },
  { id: 'f-kulicky', n: 'Krůtí kuličky s cuketou a rajčaty', c: 'F', g: 6, k: ['karbanatky', 'cuketa', 'rajcata'], serv: 2, max: 2, min: 30, kc: 460, pr: 48, safe: 74,
    ing: 'm:mleté krůtí maso=400 g;z:cuketa=1 ks;z:cherry rajčata=200 g;l:vejce=1 ks;o:ovesné vločky=40 g;d:oregano=1 lžička;d:sušený česnek=1 lžička;d:olivový olej=0,5 lžíce;d:sůl',
    prep: ['Smíchej maso, vejce, vločky a koření', 'Udělej kuličky velké jako mandarinka', 'Nakrájej cuketu a promíchej ji s olejem'],
    st: [{ f: 'AIRFRY', T: 200, m: 14, put: 'Vlož kuličky s mezerami', ev: [[7, 'otoč kuličky a přidej cuketu s rajčaty']] }], fin: ['Osol zeleninu a jez'] },
  { id: 'f-steak', n: 'Hovězí steak s fazolkami', c: 'F', g: 6, k: ['steak', 'fazolky'], serv: 2, max: 2, min: 25, kc: 400, pr: 47, note: 'Když chceš víc sacharidů, přidej brambory nebo rýži.',
    ing: 'm:hovězí steak z roštěnce, 2 cm=400 g;z:zelené fazolky=300 g;d:sušený česnek=1 lžička;d:olivový olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Osuš steaky|Potři je polovinou oleje, osol a opepři.', 'Promíchej fazolky s olejem, česnekem a solí'],
    st: [{ f: 'GRILL', T: 230, m: 9, put: 'Vlož steaky', ev: [[5, 'otoč steaky a přidej fazolky']] }], fin: ['Změř maso|Medium má uvnitř asi 57 °C, nejbezpečnější je 63 °C. Když je pod tím, přidej 2 minuty.', 'Nech steaky 5 minut odpočinout'] },
  { id: 'f-burger', n: 'Hovězí placky s batátovými hranolky', c: 'F', g: 6, k: ['burger', 'batkousky'], serv: 2, max: 2, min: 30, kc: 540, pr: 45, safe: 71,
    ing: 'm:libové mleté hovězí=350 g;z:batáty=400 g;z:salát=0,5 ks;l:řecký jogurt 0 %=100 g;d:sladká paprika=1 lžička;d:olivový olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Nakrájej batáty na hranolky|Silné asi centimetr. Promíchej s olejem a paprikou.', 'Udělej z masa placky|Silné 1,5 cm, uprostřed důlek. Osol a opepři.'],
    st: [{ f: 'AIRFRY', T: 200, m: 17, put: 'Vlož batáty', ev: [[11, 'protřepej batáty a polož na ně placky'], [5, 'otoč placky']] }], fin: ['Podávej se salátem a jogurtem'] },
  { id: 'f-kostky', n: 'Hovězí kostky s paprikou a žampiony', c: 'F', g: 6, k: ['spiz', 'paprika', 'zampiony'], serv: 2, max: 2, min: 25, kc: 430, pr: 49, safe: 63, note: 'Když chceš víc sacharidů, přidej rýži nebo brambory.',
    ing: 'm:hovězí roštěnec=400 g;z:paprika=2 ks;z:žampiony=200 g;d:sójová omáčka=1 lžíce;d:olivový olej=1 lžíce;d:pepř',
    prep: ['Nakrájej maso na kostky 2,5 cm|Promíchej se sójovou omáčkou a pepřem.', 'Nakrájej zeleninu a promíchej ji s olejem'],
    st: [{ f: 'AIRFRY', T: 200, m: 15, put: 'Vlož zeleninu', ev: [[10, 'přidej maso'], [5, 'protřepej koš']] }], fin: ['Nech to 3 minuty odpočinout a jez'] },
  { id: 'f-panenka', n: 'Vepřová panenka s mrkví a bramborami', c: 'F', g: 6, k: ['panenka', 'mrkev', 'brkousky'], serv: 2, max: 2, min: 40, kc: 460, pr: 47, safe: 63,
    ing: 'm:vepřová panenka=400 g;z:brambory=350 g;z:mrkev=2 ks;d:drcený kmín=0,5 lžičky;d:sušený česnek=1 lžička;d:olivový olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Nakrájej brambory a mrkev na kostky 2 cm', 'Potři maso i zeleninu olejem a kořením'],
    st: [{ f: 'AIRFRY', T: 195, m: 22, put: 'Vlož panenku v celku a kolem zeleninu', ev: [[11, 'otoč panenku a protřepej zeleninu']] }], fin: ['Nech panenku 5 minut odpočinout a nakrájej ji'] },
  { id: 'f-losos', n: 'Losos s brokolicí a bramborami', c: 'F', g: 6, k: ['losos', 'brokolice', 'brkousky'], serv: 2, max: 2, min: 35, kc: 550, pr: 37, safe: 63,
    ing: 'm:losos s kůží, 2 filety=300 g;z:brambory=400 g;z:brokolice=200 g;z:citron=0,5 ks;d:olivový olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Nakrájej brambory na kostky 2 cm', 'Potři brambory, brokolici i lososa olejem a osol'],
    st: [{ f: 'AIRFRY', T: 190, m: 22, put: 'Vlož brambory', ev: [[9, 'protřepej brambory, přidej lososa kůží dolů a brokolici']] }], fin: ['Zakápni citronem a jez'] },
  { id: 'f-treska', n: 'Treska s bramborami a rajčaty', c: 'F', g: 6, k: ['file', 'brkousky', 'rajcata'], serv: 2, max: 2, min: 35, kc: 430, pr: 48, safe: 63,
    ing: 'm:treska, filé=400 g;z:brambory=400 g;z:cherry rajčata=200 g;z:kopr=1 lžíce;l:řecký jogurt 0 %=150 g;d:olivový olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Nakrájej brambory na kostky 2 cm|Promíchej s polovinou oleje a solí.', 'Osuš tresku|Potři ji zbytkem oleje, osol a opepři.'],
    st: [{ f: 'AIRFRY', T: 195, m: 22, put: 'Vlož brambory', ev: [[10, 'protřepej brambory, přidej tresku a rajčata']] }], fin: ['Podávej s jogurtem a koprem'] },
  { id: 'f-krevety', n: 'Krevetové tortilly', c: 'F', g: 6, k: ['krevety', 'paprika'], serv: 2, max: 2, min: 20, kc: 620, pr: 48, safe: 63,
    ing: 'm:syrové loupané krevety=300 g;z:paprika=2 ks;z:limetka=0,5 ks;l:řecký jogurt 0 %=150 g;o:celozrnné tortilly=4 ks;d:chilli vločky=1 špetka;d:sušený česnek=1 lžička;d:olivový olej=1 lžíce;d:sůl',
    prep: ['Osuš krevety|Mražené nech předtím v lednici rozmrznout.', 'Nakrájej papriku na proužky', 'Promíchej obojí s olejem, česnekem a chilli'],
    st: [{ f: 'AIRFRY', T: 190, m: 12, put: 'Vlož papriku', ev: [[6, 'protřepej papriku a přidej krevety']] }], fin: ['Naplň tortilly|Přidej jogurt a zakápni limetkou.'] },
  { id: 'f-brambora', n: 'Plněná brambora s tuňákem a cottage', c: 'F', g: 6, k: ['brcele'], serv: 2, max: 3, min: 45, kc: 390, pr: 36,
    ing: 'm:tuňák ve vlastní šťávě, bez nálevu=150 g;z:velké brambory=500 g;z:pažitka=1 lžíce;l:cottage=200 g;d:olivový olej=0,5 lžíce;d:sůl;d:pepř',
    prep: ['Umyj brambory a propíchej je|Potři je olejem a solí.'],
    st: [{ f: 'BAKE', T: 195, m: 35, put: 'Vlož brambory' }], fin: ['Zkus bramboru propíchnout|Nůž má projít lehce. Když ne, přidej 5 minut.', 'Naplň brambory|Nařízni je a dej dovnitř cottage, tuňáka a pažitku.'] },
  { id: 'f-tofu', n: 'Křupavé tofu s brokolicí', c: 'F', g: 6, k: ['tofu', 'brokolice'], serv: 2, max: 2, min: 25, kc: 440, pr: 36, veg: 1, note: 'Když chceš víc sacharidů, přidej rýži.',
    ing: 'z:brokolice=300 g;l:tofu=400 g;d:sójová omáčka=2 lžíce;d:kukuřičný škrob=1 lžíce;d:sezam=1 lžíce;d:olej=1 lžíce',
    prep: ['Vymačkej z tofu vodu|Zabal ho do utěrky a přitlač.', 'Nakrájej tofu na kostky|Promíchej se lžící sójové omáčky, škrobem a olejem.'],
    st: [{ f: 'AIRFRY', T: 195, m: 14, put: 'Vlož tofu', ev: [[7, 'protřepej tofu a přidej brokolici']] }], fin: ['Přelij zbytkem sójové omáčky a posyp sezamem'] },
  { id: 'f-vlocky', n: 'Pečené ovesné vločky s banánem', c: 'F', g: 6, k: ['buchta'], serv: 2, max: 2, min: 35, kc: 450, pr: 28, veg: 1,
    ing: 'z:banán=1 ks;l:vejce=2 ks;l:polotučný tvaroh=200 g;l:polotučné mléko=100 ml;o:ovesné vločky=100 g;o:prášek do pečiva=0,5 lžičky;d:skořice=1 lžička',
    prep: ['Rozmačkej banán|Vmíchej vejce, tvaroh, mléko, vločky, prášek a skořici.', 'Nalij těsto do menší formy|Vymaž ji trochou oleje.'],
    st: [{ f: 'BAKE', T: 165, m: 23, form: 1, put: 'Vlož formu' }], fin: ['Zkus střed špejlí|Když je mokrý, přidej 3 minuty.', 'Nech to 5 minut vychladnout'] },

  // ---------- Grilovaná zelenina ----------
  { id: 'g-mix', n: 'Grilovaná zelenina', c: 'C', g: 7, k: ['zelenina', 'cuketa', 'paprika', 'zampiony', 'cibule'], serv: 2, max: 2, min: 30, veg: 1, note: 'Hodí se k masu, rybě i jen tak s pečivem.',
    ing: 'z:cuketa=1 ks;z:paprika=2 ks;z:červená cibule=1 ks;z:žampiony=150 g;z:česnek=1 stroužek;d:olivový olej=1,5 lžíce;d:oregano=1 lžička;d:balzamikový ocet=1 lžíce;d:sůl;d:pepř',
    prep: ['Nakrájej zeleninu|Cuketu na kolečka 1,5 cm, papriku na kusy 3 cm, cibuli na klínky, žampiony na půlky.', 'Promíchej ji s olejem a oreganem|Nesol ji, pustila by vodu. Cuketu a žampiony nech zvlášť.'],
    st: [{ f: 'GRILL', T: 220, m: 12, put: 'Vlož papriku a cibuli', ev: [[8, 'přidej cuketu a žampiony'], [4, 'protřepej koš']] }],
    fin: ['Dochuť zeleninu|Osol ji, opepři a promíchej s balzamikem a prolisovaným česnekem.'] },
  { id: 'g-lilek', n: 'Grilovaný lilek s česnekovým jogurtem', c: 'C', g: 7, k: ['lilek'], serv: 2, max: 2, min: 35, veg: 1,
    ing: 'z:lilek=1 ks;z:česnek=0,5 stroužku;z:citron=0,5 ks;z:petržel=1 hrst;l:řecký jogurt=150 g;d:uzená paprika=0,5 lžičky;d:olivový olej=2 lžíce;d:sůl',
    prep: ['Nakrájej lilek na kolečka 1,5 cm|Potři je z obou stran olejem s uzenou paprikou.', 'Smíchej jogurt s česnekem, citronem a solí'],
    st: [{ f: 'AIRFRY', T: 205, m: 14, put: 'Vlož lilek, ať se kolečka co nejmíň překrývají', ev: [[7, 'otoč lilek']] }],
    fin: ['Zkus lilek propíchnout|Má být úplně měkký. Když není, přidej 3 minuty.', 'Osol lilek a podávej|Dej ho na jogurt a posyp petrželkou.'] },
  { id: 'g-spizy', n: 'Zeleninové špízy s halloumi', c: 'C', g: 7, k: ['halloumi', 'cuketa', 'paprika', 'rajcata'], serv: 2, max: 2, min: 45, veg: 1,
    ing: 'z:cuketa=1 ks;z:paprika=1 ks;z:cherry rajčata=150 g;z:citron=0,5 ks;l:halloumi=200 g;o:krátké špejle=6 ks;d:oregano=1 lžička;d:olivový olej=1 lžíce;d:pepř',
    prep: ['Namoč špejle do vody|Na půl hodiny a zkrať je, ať se vejdou do koše.', 'Nakrájej zeleninu a sýr|Na kusy asi 2,5 cm. Sýr osuš.', 'Napíchej špízy|Potři je olejem s oreganem. Nesol je, halloumi je slané dost.'],
    st: [{ f: 'AIRFRY', T: 200, m: 10, put: 'Vlož špízy vedle sebe', ev: [[5, 'otoč špízy']] }],
    fin: ['Zakápni citronem a hned jez|Halloumi po vychladnutí ztuhne.'] },
  { id: 'g-kukurice', n: 'Grilovaná kukuřice s limetkovým máslem', c: 'C', g: 7, k: ['kukurice'], serv: 2, max: 4, min: 20, veg: 1,
    ing: 'z:kukuřičné klasy=2 ks;z:limetka=0,5 ks;l:máslo=30 g;d:uzená paprika=0,5 lžičky;d:sůl',
    prep: ['Oloupej klasy|Když se nevejdou do koše, rozlom je na půl.', 'Rozpusť máslo|Přidej papriku a šťávu z limetky. Půlkou másla klasy potři.'],
    st: [{ f: 'AIRFRY', T: 195, m: 12, put: 'Vlož klasy', ev: [[6, 'otoč klasy']] }],
    fin: ['Potři klasy zbytkem másla a osol'] },

  // ---------- Gordon Ramsay ----------
  { id: 'r-teriyaki', n: 'Losos teriyaki', c: 'R', url: RAM + 'teriyaki-salmon/', g: 2, k: ['losos'], serv: 2, max: 3, min: 40, safe: 63,
    ing: 'm:losos s kůží=250 g;z:čerstvý zázvor=1 cm;z:česnek=1 stroužek;z:limetka=1 ks;o:sójová omáčka=1,5 lžíce;o:javorový sirup=1 lžíce;o:mirin=0,5 lžíce;o:rýže=150 g;d:olivový olej;d:sůl;d:pepř',
    prep: ['Smíchej marinádu|Zázvor a česnek nakrájej nadrobno, přidej sójovou omáčku, sirup a mirin.', 'Nalož lososa|Aspoň na 20 minut do lednice, nejdéle na 2 hodiny.', 'Dej vařit rýži', 'Otři lososa|Marinádu z povrchu setři a schovej si ji. Kůži potři olejem.'],
    st: [{ f: 'AIRFRY', T: 190, m: 8, put: 'Vlož lososa kůží dolů' }],
    fin: ['Svař marinádu|Schovanou marinádu nech v kastrůlku minutu probublávat, byla v ní syrová ryba. Když je hustá, přidej lžíci vody.', 'Podávej na rýži|Přelij omáčkou a zakápni limetkou.'] },
  { id: 'r-stehna', n: 'Citronová stehna se slaninovou omáčkou', c: 'R', url: RAM + 'chickenthighswithbacongravy/', g: 0, k: ['stehna'], serv: 2, max: 2, min: 50, safe: 74,
    ing: 'm:kuřecí stehna s kostí=4 ks;m:slanina=2 plátky;z:citron=1,5 ks;z:cibule=0,5 ks;z:česnek=1 stroužek;z:tymián=2 snítky;z:rozmarýn=1 snítka;o:suchý cider=150 ml;o:kuřecí vývar=250 ml;d:hladká mouka=1 lžíce;d:chilli vločky=1 špetka;d:olivový olej;d:sůl;d:pepř',
    prep: ['Osuš a ochuť stehna|Osol, opepři, vetři citronovou kůru, chilli a trochu oleje.', 'Nakrájej slaninu a cibuli'],
    st: [{ f: 'AIRFRY', T: 205, m: 20, put: 'Vlož stehna kůží dolů', ev: [[10, 'otoč stehna kůží nahoru']] }],
    during: 'Mezitím udělej omáčku: vypeč slaninu, přidej cibuli a česnek, zapraš moukou. Zalij ciderem, svař na půlku, přidej vývar a bylinky a nech zhoustnout.',
    fin: ['Dochuť omáčku citronem', 'Podávej|Omáčku nalij pod stehna, ať kůže zůstane křupavá.'] },
  { id: 'r-kridla', n: 'Pálivá křídla s uzenou paprikou', c: 'R', url: RAM + 'bakedchickenwings/', g: 0, k: ['kridla'], serv: 2, max: 2, min: 35, safe: 74,
    ing: 'm:kuřecí křídla=900 g;l:máslo=30 g;o:pálivá omáčka=3 lžíce;d:sušený česnek=1 lžíce;d:uzená paprika=1 lžíce;d:sůl=1 lžička;d:olej=1 lžíce;d:pepř',
    prep: ['Osuš křídla|Papírovou utěrkou, hodně důkladně.', 'Obal je v koření|Smíchej s olejem, česnekem, paprikou, solí a pepřem.'],
    st: [{ f: 'AIRFRY', T: 200, m: 18, put: 'Vlož křídla', ev: [[9, 'protřepej křídla']] }],
    fin: ['Obal křídla v omáčce|Rozpusť máslo s pálivou omáčkou a křídla v ní promíchej.'] },
  { id: 'r-steak', n: 'Steakový sendvič s rajčatovou omáčkou', c: 'R', url: RAM + 'steak-sandwiches/', g: 1, k: ['steak'], serv: 2, max: 3, min: 50,
    ing: 'm:hovězí svíčková v celku=350 g;z:cherry rajčata=125 g;z:červená cibule=0,5 ks;z:chilli paprička=1 ks;z:česnek=2 stroužky;z:tymián=2 snítky;z:bazalka=1 hrst;z:římský salát=1 ks;l:máslo=20 g;o:ciabatta=1 ks;o:majonéza=2 lžíce;o:hrubozrnná hořčice=2 lžičky;d:vinný ocet=1 lžička;d:olivový olej;d:sůl;d:pepř',
    prep: ['Vyndej maso z lednice|Půl hodiny předem. Osuš, osol a opepři.', 'Opeč maso na pánvi|Na silném ohni minutu až dvě z každé strany. Přidej máslo, česnek a tymián a maso přelévej.'],
    st: [{ f: 'AIRFRY', T: 200, m: 10, put: 'Vlož opečené maso', ev: [[5, 'otoč maso']] }],
    during: 'Mezitím orestuj cibuli s chilli, přidej rajčata a ocet a svař na hustou omáčku. Majonézu smíchej s hořčicí.',
    fin: ['Změř maso|Medium má uvnitř asi 57 °C, nejbezpečnější je 63 °C. Když je pod tím, přidej 2 minuty.', 'Nech maso 15 minut odpočinout|Přikryj ho alobalem.', 'Slož sendvič|Opeč plátky ciabatty, potři majonézou a přidej salát, tenké plátky masa, omáčku a bazalku.'] },
  { id: 'r-ryba', n: 'Celá ryba s citronem a bylinkami', c: 'R', url: RAR + 'roast-catch-of-the-day/', g: 2, k: ['pstruh'], serv: 2, max: 2, min: 30, safe: 63,
    ing: 'm:pražma nebo pstruh, vykuchaný=2 ks;z:citron=1 ks;z:petržel=0,5 svazku;z:estragon nebo majoránka=2 snítky;z:chilli paprička=1 ks;o:bílé víno=50 ml;d:olivový olej=2 lžíce;d:sůl;d:pepř',
    prep: ['Připrav ryby|Osuš je, nařízni kůži a osol i zevnitř.', 'Naplň ryby|Dovnitř dej plátky citronu a bylinky, povrch potři olejem.'],
    st: [{ f: 'AIRFRY', T: 190, m: 14, put: 'Vlož ryby vedle sebe', ev: [[7, 'otoč ryby širokou obracečkou']] }],
    during: 'Mezitím svař víno s lžící oleje, šťávou z citronu a chilli.',
    fin: ['Přelij ryby vinnou šťávou a podávej'] },
  { id: 'r-brambory', n: 'Křupavé pečené brambory s krupicí', c: 'R', url: RAR + 'roast-potatoes/', g: 3, k: ['brkousky'], serv: 2, max: 3, min: 45,
    ing: 'z:brambory varný typ C=600 g;z:česnek=1 stroužek;z:rozmarýn=2 snítky;o:krupice=1 lžíce;o:husí nebo kachní sádlo=2 lžíce;d:sůl;d:pepř',
    prep: ['Předvař brambory|Oloupej, nakrájej na větší kusy a vař 6 minut v osolené vodě.', 'Protřes je v hrnci|Slij je, zasyp krupicí a zatřes, ať se okraje rozdrolí. Nech 5 minut vypařit.', 'Obal je v rozpuštěném sádle'],
    st: [{ f: 'AIRFRY', T: 200, m: 22, put: 'Vlož brambory v jedné vrstvě', ev: [[11, 'protřepej brambory'], [5, 'přidej česnek a rozmarýn']] }],
    fin: ['Osol a hned podávej'] },
  { id: 'r-korenova', n: 'Kořenová zelenina se zázvorem', c: 'R', url: RAM + 'roastedrootvegetables/', g: 3, k: ['mrkev'], serv: 2, max: 4, min: 25, veg: 1,
    ing: 'z:mrkev=4 ks;z:pastinák nebo petržel=2 ks;z:červená cibule=0,5 ks;z:čerstvý zázvor=2 cm;z:citron=0,5 ks;z:rozmarýn a tymián=2 snítky;l:máslo=30 g;d:olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Nakrájej zeleninu|Na stejné kusy asi 2,5 cm. Promíchej s olejem, solí a nastrouhaným zázvorem.'],
    st: [{ f: 'ROAST', T: 220, m: 10, put: 'Vlož zeleninu', ev: [[5, 'protřepej zeleninu']] }],
    fin: ['Dochuť máslem|Horkou zeleninu promíchej s máslem, bylinkami a citronovou kůrou.'] },
  { id: 'r-cocka', n: 'Losos s čočkou a houbami', c: 'R', url: RAR + 'grilled-salmon-with-garlic-mushroom-and-lentil-salad/', g: 2, k: ['losos', 'zampiony'], serv: 2, max: 4, min: 35, safe: 63,
    ing: 'm:losos=250 g;z:žampiony=200 g;z:česnek=2 stroužky;z:rukola=50 g;z:tymián=1 snítka;o:zelená čočka Puy=100 g;o:zeleninový vývar=400 ml;o:hrubozrnná hořčice=0,5 lžičky;d:bobkový list=1 ks;d:med=0,5 lžičky;d:vinný ocet=1 lžíce;d:olivový olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Uvař čočku|Ve vývaru s tymiánem a bobkovým listem 15 až 20 minut. Slij ji.', 'Opeč houby|Na horké pánvi 6 až 8 minut, na konci přidej česnek. Vmíchej do čočky.', 'Udělej zálivku|Protřepej ocet, hořčici, med a olej.', 'Osol lososa a potři ho olejem'],
    st: [{ f: 'AIRFRY', T: 190, m: 8, put: 'Vlož lososa kůží dolů' }],
    fin: ['Slož talíř|K čočce přidej rukolu a zálivku, nahoru dej lososa.'] },

  // ---------- Zdeněk Pohlreich ----------
  { id: 'p-kreol', n: 'Kuřecí stehna na kreolský způsob', c: 'P', url: PF + 'prima-fresh/kureci-stehna-na-kreolsky-zpusob', g: 0, k: ['stehnarizky', 'paprika'], serv: 2, max: 3, min: 50, safe: 74, note: 'Zdroj neuvádí množství surovin, doplnila je aplikace.',
    ing: 'm:vykostěná kuřecí stehna s kůží=500 g;z:citron=0,5 ks;z:cibule=1 ks;z:česnek=2 stroužky;z:červená paprika=1 ks;z:žlutá paprika=1 ks;z:petržel=1 hrst;o:krájená rajčata v plechovce=400 g;o:kreolské koření=1 lžíce;d:kajenský pepř=0,5 lžičky;d:tymián, oregano a rozmarýn=1 lžička;d:olivový olej=2 lžíce;d:sůl;d:pepř',
    prep: ['Nalož stehna|Citronová šťáva, bylinky, kajenský pepř a lžíce oleje. Aspoň půl hodiny.', 'Otři přebytek marinády a osol'],
    st: [{ f: 'AIRFRY', T: 200, m: 14, put: 'Vlož stehna kůží dolů', ev: [[7, 'otoč stehna kůží nahoru']] }],
    during: 'Mezitím orestuj cibuli, česnek a papriky, přidej rajčata a kreolské koření a svař na omáčku.',
    fin: ['Podávej na omáčce|Stehna polož navrch a posyp petrželkou.'] },
  { id: 'p-kure', n: 'Pečené kuře na másle', c: 'P', url: 'https://www.toprecepty.cz/clanky/7373-jak-na-nejlepsi-pecene-kure-podle-zdenka-pohlreicha-maso-nikdy-neomyvejte-a-pecte-je-vzdy-ze-dvou-stran-radi-sefkuchar/', g: 0, k: ['celekure'], serv: 4, max: 4, min: 85, safe: 74, fix: 1, note: 'Sestavené z jeho rad pro pečené kuře: neomývat, nešetřit máslem a péct nejdřív prsy dolů.',
    ing: 'm:kuře=1,5 kg;l:máslo=100 g;d:sůl;d:pepř',
    prep: ['Kuře neomývej, jen osuš|Osol ho zvenku i zevnitř.', 'Dej máslo pod kůži|Část nacpi prsty pod kůži na prsou, zbytek dej dovnitř kuřete.'],
    st: [{ f: 'AIRFRY', T: 180, m: 60, put: 'Vlož kuře prsy dolů', ev: [[30, 'otoč kuře prsy nahoru'], [15, 'zkontroluj barvu, tmavou kůži přikryj alobalem']] }],
    fin: ['Změř stehno u kosti|Aspoň 74 °C. Větší kuře může chtít až o půl hodiny víc.', 'Nech 10 minut odpočinout|Šťávu z koše slij a podávej k masu.'] },
  { id: 'p-poduska', n: 'Kuře na zeleninové podušce', c: 'P', url: PF + 'recepty/pecene-kure-na-zeleninove-podusce-z-jednoho-plechu', g: 0, k: ['palicky', 'brkousky', 'cuketa'], serv: 2, max: 2, min: 55, safe: 74,
    ing: 'm:kuřecí paličky=400 g;m:slanina=50 g;z:nové brambory=400 g;z:cibule=0,5 ks;z:česnek=2 stroužky;z:cuketa=1 ks;z:cherry rajčata=125 g;z:citron=1 ks;o:černé olivy=50 g;o:ančovičky=25 g;d:sladká paprika=0,5 lžičky;d:olivový olej=2 lžíce;d:sůl;d:pepř',
    prep: ['Nakrájej podušku|Brambory na půlky, cibuli na klínky, slaninu na kousky. Promíchej s česnekem, ančovičkami, olejem a paprikou.', 'Osol a opepři paličky'],
    st: [{ f: 'AIRFRY', T: 190, m: 32, put: 'Vlož brambory a na ně paličky', ev: [[16, 'protřepej brambory a otoč paličky'], [8, 'přidej cuketu, rajčata, olivy a měsíčky citronu']] }],
    fin: ['Promíchej a podávej|Zakápni šťávou z pečeného citronu.'] },
  { id: 'p-tacos', n: 'Rybí tacos se zelným salátem', c: 'P', url: PF + 'recepty/rybi-tacos-se-zelnym-salatem-podle-zdenka-pohlreicha', g: 2, k: ['file'], serv: 2, max: 4, min: 50, safe: 63,
    ing: 'm:treska, filé=250 g;z:limetka=1,5 ks;z:avokádo=0,5 ks;z:červené zelí=200 g;z:koriandr=1 lžíce;z:jalapeño=0,5 ks;o:tortilly 20 cm=2 ks;o:sladká kukuřice v plechovce=90 g;o:majonéza=2 lžíce;d:med=0,5 lžíce;d:sušené chilli=0,5 lžičky;d:sladká paprika=0,5 lžičky;d:římský kmín=0,25 lžičky;d:olivový olej=1,5 lžičky;d:sůl;d:pepř',
    prep: ['Nalož rybu|Olej, šťáva z půlky limetky, chilli, paprika a kmín. Půl hodiny.', 'Udělej salát|Zelí nakrájej natenko, přidej kukuřici, jalapeño, koriandr, majonézu, med a limetku. Avokádo přidej až nakonec.', 'Rybu lehce otři'],
    st: [{ f: 'AIRFRY', T: 195, m: 9, put: 'Vlož rybu' }],
    fin: ['Ohřej tortilly|Na suché pánvi pár vteřin z každé strany.', 'Slož tacos|Rybu natrhej vidličkou a dej ji na salát.'] },
  { id: 'p-jogurt', n: 'Pečené brambory s bylinkovým jogurtem', c: 'P', url: PF + 'video-pecene-brambory-s-bilym-jogurtem', g: 3, k: ['brcele'], serv: 2, max: 4, min: 50, veg: 1, note: 'Zdroj neuvádí množství surovin, doplnila je aplikace.',
    ing: 'z:větší brambory=4 ks;z:červená cibule=1 ks;z:česnek=2 stroužky;z:limetka=0,5 ks;z:pažitka, bazalka a oregano=1 hrst;z:tymián=2 snítky;z:chilli paprička=0,5 ks;l:bílý jogurt=150 g;l:smetanový jogurt=150 g;d:olivový olej=1 lžíce;d:hrubá sůl;d:pepř',
    prep: ['Umyj brambory a propíchej je|Potři olejem a hrubou solí.', 'Rozčtvrť cibuli|Potři ji olejem a přidej tymián.'],
    st: [{ f: 'BAKE', T: 195, m: 35, rack: 1, put: 'Vlož brambory na rošt', ev: [[12, 'přidej cibuli']] }],
    during: 'Mezitím smíchej oba jogurty s prolisovaným česnekem, bylinkami, chilli a limetkou.',
    fin: ['Dodělej jogurt|Pečenou cibuli nakrájej a vmíchej ho do něj.', 'Naplň brambory|Nařízni je do kříže, zmáčkni a naplň jogurtem.'] },
  { id: 'p-roastbeef', n: 'Roastbeef s hořčicí', c: 'P', url: PF + 'peceny-roastbeef', g: 1, k: ['steak'], serv: 4, max: 4, min: 90, fix: 1, note: 'Počítej s marinováním aspoň den předem.',
    ing: 'm:vysoký roštěnec v celku=600 g;o:dijonská hořčice=150 g;d:olivový olej=150 ml;d:sůl;d:pepř',
    prep: ['Den předem nalož maso|Povrch mřížkovitě nařízni a potři hořčicí s olejem. Nech aspoň 24 hodin v lednici.', 'Otři marinádu a maso osol', 'Opeč maso na pánvi|Ze všech stran na silném ohni.'],
    st: [{ f: 'BAKE', T: 140, m: 50, rack: 1, put: 'Vlož maso na rošt', ev: [[25, 'otoč maso'], [10, 'změř teplotu uprostřed']] }],
    fin: ['Změř maso|Pohlreich ho dělá krvavé, do 55 °C. Medium je kolem 57 °C, nejbezpečnější 63 °C.', 'Nech 10 minut odpočinout a krájej natenko'] },

  // ---------- Jamie Oliver ----------
  { id: 'j-losos', n: 'Losos s chřestem a křupavými bramborami', c: 'J', url: JO + 'fish/air-fryer-salmon-with-crispy-potatoes/', g: 2, k: ['losos', 'chrest', 'brkousky'], serv: 2, max: 2, min: 50, safe: 63,
    ing: 'm:losos s kůží, 2 filety=300 g;z:nové brambory=400 g;z:chřest=200 g;z:citron=1 ks;z:tymián=1 svazek;d:olivový olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Nakrájej brambory natenko|Promíchej s půl lžící oleje, solí a pepřem.', 'Připrav lososa a chřest|Chřest nakrájej na třetiny. Obojí potři zbytkem oleje a osol.'],
    st: [{ f: 'AIRFRY', T: 180, m: 25, put: 'Rozlož brambory do jedné vrstvy', ev: [[10, 'vmíchej tymián a brambory zase rozlož']] },
      { f: 'AIRFRY', T: 190, m: 10, put: 'Na brambory polož lososa, kolem dej chřest|Na každý filet dej dvě kolečka citronu. Brambory nech v koši.' }],
    fin: ['Podávej se zbylým citronem'] },
  { id: 'j-bylinky', n: 'Losos plněný bylinkami, paprikový přeliv', c: 'J', url: JO + 'salmon/air-fryer-crispy-herb-stuffed-salmon/', g: 2, k: ['losos', 'chrest', 'fazolky', 'brokolice'], serv: 2, max: 2, min: 45, safe: 63,
    ing: 'm:losos s kůží, 2 filety=260 g;z:malé vařené brambory=400 g;z:chřest=200 g;z:zelené fazolky=100 g;z:brokolice=200 g;z:citron=1 ks;z:měkké bylinky=0,5 svazku;z:česnek=0,5 stroužku;o:pečené papriky ve sklenici=2 ks;o:kapary=2 lžičky;d:dijonská hořčice=0,5 lžičky;d:olivový olej;d:sůl;d:pepř',
    prep: ['Připrav brambory|Uvařené a osušené promíchej s olejem a plátky citronu.', 'Naplň lososa|Nařízni kůži asi 1 cm hluboko a do zářezů dej půlku bylinek s citronovou kůrou.', 'Namíchej přeliv|Nasekej papriky, kapary a česnek, přidej hořčici a citronovou šťávu.'],
    st: [{ f: 'AIRFRY', T: 200, m: 20, put: 'Vlož brambory', ev: [[10, 'protřepej brambory']], out: 'Brambory vysyp do mísy a přikryj' },
      { f: 'AIRFRY', T: 200, m: 12, put: 'Vlož zelenou zeleninu|Potři ji olejem a přidej lžíci vody.', ev: [[8, 'polož na zeleninu lososa kůží nahoru']] }],
    fin: ['Podávej s přelivem a zbytkem bylinek'] },
  { id: 'j-kure', n: 'Křupavé kuře v česnekové strouhance', c: 'J', url: JO + 'chicken/buddy-s-crispy-chicken/', g: 0, k: ['kurerizek', 'prsa'], serv: 2, max: 2, min: 25, safe: 74,
    ing: 'm:kuřecí prsa=240 g;z:česnek=0,5 stroužku;z:citron=1 ks;z:tymián=0,5 svazku;o:celozrnný chléb=150 g;d:med=2 lžičky;d:olivový olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Rozmixuj strouhanku|Chléb s česnekem, tymiánem, solí a lžící oleje.', 'Rozklepni prsa|Asi na centimetr. Přimáčkni do nich strouhanku z obou stran.'],
    st: [{ f: 'AIRFRY', T: 200, m: 10, put: 'Vlož prsa vedle sebe', ev: [[5, 'otoč prsa']] }],
    fin: ['Zakápni citronem a medem'] },
  { id: 'j-kostky', n: 'Bramborové kostky s medem a hořčicí', c: 'J', url: JO + 'potato/air-fryer-garlic-honey-mustard-crispy-potato-cubes/', g: 3, k: ['brkousky'], serv: 4, max: 4, min: 45, veg: 1,
    ing: 'z:brambory=900 g;z:česnek=1 palička;o:hrubozrnná hořčice=2 lžičky;d:med=1,5 lžíce;d:olej=1 lžíce;d:sůl',
    prep: ['Nakrájej brambory na kostky 2 cm|Promíchej s olejem a solí.', 'Zabal česnek|Paličce seřízni vršek, pokapej olejem a zabal do alobalu.'],
    st: [{ f: 'AIRFRY', T: 180, m: 20, put: 'Vlož brambory i česnek v alobalu', ev: [[10, 'protřepej brambory']], out: 'Vyndej česnek, brambory nech v koši' },
      { f: 'AIRFRY', T: 190, m: 10 }],
    fin: ['Obal brambory v omáčce|Vymačkej měkký česnek, smíchej s medem a hořčicí a brambory v tom promíchej.'] },
  { id: 'j-koren', n: 'Kořenová zelenina s česnekem a rozmarýnem', c: 'J', url: JO + 'vegetables/air-fryer-root-veg/', g: 3, k: ['mrkev', 'dyne'], serv: 4, max: 4, min: 45, veg: 1,
    ing: 'z:mrkev, dýně, pastinák, tuřín=640 g;z:česnek=4 stroužky;z:rozmarýn=2 snítky;d:červený vinný ocet=1 lžíce;d:olivový olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Nakrájej zeleninu na kusy 2 cm|Loupat ji nemusíš. Promíchej s olejem, solí a pepřem.'],
    st: [{ f: 'AIRFRY', T: 170, m: 25, put: 'Vlož zeleninu', ev: [[15, 'protřepej zeleninu'], [5, 'znovu ji protřepej']] },
      { f: 'AIRFRY', T: 190, m: 10, put: 'Přidej česnek, rozmarýn a ocet|Česnek na plátky, rozmarýn nasekaný. Zeleninu nech v koši.' }],
    fin: ['Dochuť a podávej'] },
  { id: 'j-bucek', n: 'Bůček s ananasem a rýžovými nudlemi', c: 'J', url: JO + 'pork-belly/air-fryer-gnarly-pork-pineapple-noodles/', g: 1, k: ['bucek'], serv: 2, max: 2, min: 60, safe: 71,
    ing: 'm:bůček na tenké plátky=250 g;z:ananas=300 g;z:červená paprika=0,5 ks;z:chilli paprička=0,5 ks;z:čerstvý zázvor=3 cm;z:česnek=0,5 stroužku;z:limetka=0,5 ks;z:okurka, ředkvičky a mrkev=400 g;z:máta a koriandr=0,5 svazku;o:široké rýžové nudle=100 g;o:koření pěti vůní=2 lžičky;o:sójová omáčka=1 lžíce;o:sezamový olej=1 lžička;o:rybí omáčka=1 lžička;o:sezam=0,5 lžíce;d:med=2 lžičky;d:olivový olej;d:sůl',
    prep: ['Okořeň maso a ananas|Ananas na kusy. Obojí potři olejem a kořením pěti vůní.', 'Zalij nudle vroucí vodou|Až změknou, slij je a propláchni studenou.', 'Namíchej zálivku|Chilli, zázvor, česnek, limetka, sójová a rybí omáčka, sezamový olej a lžička medu.'],
    st: [{ f: 'AIRFRY', T: 200, m: 35, put: 'Vlož bůček, ananas a papriku', ev: [[10, 'vyndej papriku, bůček otoč a potři medem se sezamem']] }],
    during: 'Mezitím nakrájej zeleninu.',
    fin: ['Promíchej nudle se zeleninou a zálivkou|Papriku nakrájej a přidej.', 'Navrch dej bůček, ananas a bylinky'] },
  { id: 'j-balicek', n: 'Voňavé kuře v balíčku', c: 'J', url: JO + 'chicken-breast/air-fryer-chicken-in-a-bag/', g: 0, k: ['prsa'], serv: 1, max: 2, min: 45, safe: 74, note: 'Pasta v Jamieho receptu vyjde na čtyři porce, tady je přepočítaná na jednu.',
    ing: 'm:kuřecí prsa=150 g;z:čerstvý zázvor=2 cm;z:česnek=0,5 stroužku;z:citronová tráva=0,25 ks;z:chilli paprička=0,5 ks;z:koriandr=0,25 svazku;z:pak choi=1 ks;z:cukrový hrášek=80 g;z:mini kukuřice=80 g;z:jarní cibulka=2 ks;z:limetka=0,5 ks;o:rýžové vlasové nudle=45 g;o:limetkové listy=3 ks;o:sójová omáčka=1 lžíce;o:sezamový olej=0,25 lžičky;o:pražené arašídy=1 lžíce;o:alobal',
    prep: ['Zalij nudle vroucí vodou a slij je', 'Rozmixuj pastu|Limetkové listy, zázvor, česnek, citronová tráva, chilli, koriandr, sójová omáčka a sezamový olej.', 'Potři maso a zeleninu pastou|Prsa předtím nařízni.', 'Zabal balíček|Na alobal dej nudle, zeleninu a kuře, přilij 50 ml vody a pevně uzavři.'],
    st: [{ f: 'AIRFRY', T: 200, m: 25, put: 'Vlož balíček' }],
    fin: ['Opatrně otevři, jde z něj pára|Posyp arašídy a koriandrem, zakápni limetkou.'] },
  { id: 'j-slupky', n: 'Plněné brambory se špenátem a kozím sýrem', c: 'J', url: JO + 'vegetables/air-fryer-baked-potato-skins/', g: 4, k: ['brcele'], serv: 2, max: 2, min: 65, veg: 1,
    ing: 'z:velké brambory=500 g;z:červená paprika=1 ks;l:kozí sýr=60 g;l:parmazán=20 g;o:mražený listový špenát=160 g;o:pesto=2 lžičky;d:olivový olej=2 lžičky;d:sůl',
    prep: ['Rozmraz špenát a vymačkej ho', 'Propíchej brambory|Potři je olejem a solí.'],
    st: [{ f: 'AIRFRY', T: 180, m: 40, put: 'Vlož brambory', ev: [[20, 'otoč brambory'], [10, 'přidej papriku']], out: 'Vyndej brambory a papriku|Brambory rozpůl a vydlab. Dužinu smíchej se špenátem, sýrem, pestem a nakrájenou oloupanou paprikou a naplň slupky.' },
      { f: 'AIRFRY', T: 180, m: 10, put: 'Vlož naplněné brambory|Posyp je parmazánem.' }],
    fin: ['Podávej se salátem'] },

  // ---------- Domácí klasika ----------
  { id: 'c-loschrest', n: 'Losos s chřestem', c: 'C', g: 2, k: ['losos', 'chrest'], serv: 2, max: 2, min: 20, safe: 63,
    ing: 'm:losos s kůží, 2 filety=300 g;z:chřest=250 g;z:citron=1 ks;z:česnek=1 stroužek;l:máslo=20 g;d:olivový olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Odlom tvrdé konce chřestu|Promíchej ho s půlkou oleje, česnekem a solí.', 'Osuš lososa|Potři olejem, osol a opepři.'],
    st: [{ f: 'AIRFRY', T: 190, m: 9, put: 'Vlož lososa kůží dolů, vedle chřest' }],
    fin: ['Dej navrch máslo a citron'] },
  { id: 'c-jogurt', n: 'Kuře v jogurtu s bramborami', c: 'C', g: 0, k: ['prsa', 'brkousky'], serv: 2, max: 2, min: 45, safe: 74,
    ing: 'm:kuřecí prsa=350 g;z:brambory=450 g;z:česnek=2 stroužky;z:citron=0,5 ks;l:bílý jogurt=150 g;d:sladká paprika=1 lžička;d:římský kmín=0,5 lžičky;d:olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Nalož kuře|Jogurt, česnek, paprika, kmín, citron a sůl. Aspoň půl hodiny, klidně přes noc.', 'Nakrájej brambory na kusy 2,5 cm|Osuš a promíchej s olejem a solí.', 'Setři z kuřete přebytek jogurtu|Jinak bude prskat a kouřit.'],
    st: [{ f: 'AIRFRY', T: 190, m: 20, put: 'Vlož brambory a kuře vedle sebe', ev: [[10, 'protřepej brambory a otoč kuře']] }],
    fin: ['Nech maso 5 minut odpočinout a podávej'] },
  { id: 'c-rizek', n: 'Kuřecí řízek s vařeným bramborem', c: 'C', g: 0, k: ['kurerizek'], serv: 2, max: 2, min: 40, safe: 74,
    ing: 'm:kuřecí prsa=300 g;z:brambory=500 g;z:citron=0,5 ks;l:vejce=1 ks;l:máslo=20 g;o:strouhanka=80 g;d:hladká mouka=3 lžíce;d:olej ve spreji;d:sůl;d:pepř',
    prep: ['Dej vařit brambory', 'Rozklepni maso|Na plátky silné půl centimetru, osol a opepři.', 'Obal řízky|Mouka, vejce, strouhanka. Strouhanku přimáčkni.', 'Postříkej řízky olejem z obou stran'],
    st: [{ f: 'AIRFRY', T: 200, m: 12, put: 'Vlož řízky vedle sebe', ev: [[6, 'otoč řízky a znovu je postříkej olejem']] }],
    fin: ['Podávej s máslovými bramborami a citronem'] },
  { id: 'c-gyros', n: 'Domácí gyros s tzatziki', c: 'C', g: 1, k: ['veprnudle'], serv: 2, max: 3, min: 35, safe: 63,
    ing: 'm:vepřová krkovice=350 g;z:salátová okurka=0,5 ks;z:rajče=1 ks;z:červená cibule=0,5 ks;z:česnek=1 stroužek;l:řecký jogurt=150 g;o:pita chléb=2 ks;o:gyrosové koření=1 lžíce;d:olivový olej=1 lžíce;d:sůl',
    prep: ['Nakrájej maso na tenké nudličky|Promíchej s kořením a olejem.', 'Udělej tzatziki|Okurku nastrouhej, osol a vymačkej. Smíchej s jogurtem a česnekem.'],
    st: [{ f: 'AIRFRY', T: 200, m: 12, put: 'Vlož maso v jedné vrstvě', ev: [[6, 'protřepej maso']] }],
    fin: ['Naplň pitu masem, zeleninou a tzatziki'] },
  { id: 'c-karban', n: 'Karbanátky s kaší', c: 'C', g: 1, k: ['karbanatky'], serv: 4, max: 4, min: 45, safe: 71,
    ing: 'm:mleté maso mix=500 g;z:cibule=1 ks;z:česnek=2 stroužky;z:brambory=1 kg;l:vejce=1 ks;l:mléko=200 ml;l:máslo=40 g;o:strouhanka=50 g;d:majoránka=1 lžička;d:olej ve spreji;d:sůl;d:pepř',
    prep: ['Dej vařit brambory na kaši', 'Zadělej maso|Přidej nasekanou cibuli, česnek, vejce, strouhanku, majoránku, sůl a pepř.', 'Vytvaruj karbanátky|Asi tři na osobu, lehce je postříkej olejem.'],
    st: [{ f: 'AIRFRY', T: 200, m: 13, put: 'Vlož karbanátky s mezerami', ev: [[6, 'otoč karbanátky']] }],
    fin: ['Rozmačkej brambory s mlékem a máslem a podávej'] },
  { id: 'c-krkovice', n: 'Krkovice na česneku s bramborami', c: 'C', g: 1, k: ['krkovice', 'brkousky'], serv: 2, max: 2, min: 50, safe: 63,
    ing: 'm:vepřová krkovice, 2 plátky=350 g;z:brambory=450 g;z:česnek=3 stroužky;o:plnotučná hořčice=1 lžíce;d:sladká paprika=1 lžička;d:drcený kmín=0,5 lžičky;d:olej=2 lžíce;d:sůl;d:pepř',
    prep: ['Nalož krkovici|Česnek, hořčice, paprika, lžíce oleje a pepř. Půl hodiny stačí.', 'Nakrájej brambory|Promíchej s olejem, kmínem a solí.', 'Setři z masa přebytek marinády a osol ho'],
    st: [{ f: 'AIRFRY', T: 195, m: 20, put: 'Vlož brambory', ev: [[15, 'protřepej brambory a přidej krkovici'], [7, 'otoč krkovici']] }],
    fin: ['Nech maso 3 minuty odpočinout'] },
  { id: 'c-burger', n: 'Hovězí burger', c: 'C', g: 1, k: ['burger'], serv: 2, max: 4, min: 25, safe: 71,
    ing: 'm:mleté hovězí=300 g;z:rajče=1 ks;z:salát=2 listy;z:červená cibule=0,5 ks;l:čedar=2 plátky;o:burgerové bulky=2 ks;o:kyselá okurka=1 ks;o:majonéza=2 lžíce;o:kečup=1 lžíce;d:sůl;d:pepř',
    prep: ['Vytvaruj placky|Trochu širší než bulka, uprostřed udělej důlek. Osol a opepři až teď.', 'Nakrájej zeleninu'],
    st: [{ f: 'GRILL', T: 225, m: 9, put: 'Vlož placky', ev: [[4, 'otoč placky'], [1, 'polož na ně sýr']] }],
    fin: ['Slož burger|Bulky opeč na suché pánvi.'] },
  { id: 'c-prsty', n: 'Domácí hranolky s česnekovou majonézou', c: 'C', g: 3, k: ['hrdomaci'], serv: 2, max: 3, min: 45, veg: 1,
    ing: 'z:brambory varný typ C=600 g;z:česnek=1 stroužek;z:citron=0,25 ks;o:majonéza=4 lžíce;d:olej=1 lžíce;d:sůl',
    prep: ['Nakrájej hranolky a namoč je|Na 15 minut do studené vody.', 'Důkladně je osuš|Promíchej s olejem.', 'Smíchej majonézu s česnekem a citronem'],
    st: [{ f: 'AIRFRY', T: 205, m: 15, put: 'Vlož hranolky', ev: [[10, 'protřepej hranolky'], [5, 'znovu je protřepej']] }],
    fin: ['Osol až teď a hned podávej'] },
  { id: 'c-bramborak', n: 'Bramboráky', c: 'C', g: 4, k: ['bramborak'], serv: 2, max: 2, min: 40, veg: 1,
    ing: 'z:brambory=500 g;z:česnek=3 stroužky;l:vejce=1 ks;d:hladká mouka=4 lžíce;d:majoránka=1 lžíce;d:olej ve spreji;d:sůl;d:pepř;o:děrovaný pečicí papír',
    prep: ['Nastrouhej brambory a vymačkej vodu', 'Zamíchej těsto|Vejce, mouka, česnek, majoránka, sůl a pepř.', 'Udělej tenké placky|Na děrovaném papíru, povrch postříkej olejem.'],
    st: [{ f: 'AIRFRY', T: 200, m: 15, put: 'Vlož placky i s papírem', ev: [[6, 'otoč placky a postříkej je olejem']] }],
    fin: ['Jez hned, dokud křupou'] },
  { id: 'c-smazak', n: 'Smažený sýr s tatarkou', c: 'C', g: 4, k: ['smazak'], serv: 2, max: 2, min: 55, veg: 1,
    ing: 'l:eidam v bloku=250 g;l:vejce=2 ks;o:strouhanka=100 g;o:tatarská omáčka=4 lžíce;d:hladká mouka=3 lžíce;d:olej ve spreji',
    prep: ['Nakrájej sýr na plátky 1,5 cm', 'Obal ho dvakrát|Mouka, vejce, strouhanka a ještě jednou vejce a strouhanka.', 'Dej ho na 30 minut do mrazáku|Jinak vyteče.', 'Postříkej ho olejem'],
    st: [{ f: 'AIRFRY', T: 200, m: 7, put: 'Vlož sýr', ev: [[3, 'otoč sýr']] }],
    fin: ['Podávej s tatarkou, uvnitř je horký'] },
  { id: 'c-kvetak', n: 'Pečený květák s jogurtem', c: 'C', g: 4, k: ['kvetak'], serv: 2, max: 3, min: 25, veg: 1,
    ing: 'z:květák=1 ks;z:citron=0,5 ks;z:petržel=1 hrst;l:bílý jogurt=150 g;d:sladká paprika=1 lžička;d:kari=1 lžička;d:olivový olej=2 lžíce;d:sůl',
    prep: ['Rozeber květák na růžičky|Promíchej s olejem, kari, paprikou a solí.', 'Smíchej jogurt s citronem a solí'],
    st: [{ f: 'AIRFRY', T: 195, m: 13, put: 'Vlož květák', ev: [[6, 'protřepej květák']] }],
    fin: ['Podávej na jogurtu s petrželkou'] },
  { id: 'c-cuketa', n: 'Cuketa s rajčaty a fetou', c: 'C', g: 4, k: ['cuketa', 'rajcata'], serv: 2, max: 3, min: 20, veg: 1,
    ing: 'z:cuketa=2 ks;z:cherry rajčata=200 g;z:česnek=1 stroužek;z:bazalka=1 hrst;l:feta=120 g;o:bageta=1 ks;d:olivový olej=1 lžíce;d:oregano=1 lžička;d:pepř',
    prep: ['Nakrájej cuketu na kusy 2,5 cm|Promíchej s rajčaty, olejem, česnekem a oreganem. Nesol, feta je slaná dost.'],
    st: [{ f: 'AIRFRY', T: 195, m: 9, put: 'Vlož zeleninu', ev: [[4, 'protřepej zeleninu']] }],
    fin: ['Rozdrob navrch fetu a přidej bazalku'] },
  { id: 'c-pizza', n: 'Rychlá pizza z tortilly', c: 'C', g: 4, k: ['pizzadom'], serv: 1, max: 1, min: 12, veg: 1,
    ing: 'z:bazalka=1 hrst;l:mozzarella=80 g;o:velká tortilla=1 ks;o:rajčatové pyré=3 lžíce;d:oregano=0,5 lžičky;d:olivový olej=1 lžička;d:sůl',
    prep: ['Potři tortillu pyré|Přidej oregano a osušenou mozzarellu. Kraj zatiž sýrem, ať ho ventilátor nezvedne.'],
    st: [{ f: 'AIRFRY', T: 190, m: 6, put: 'Vlož pizzu na rošt' }],
    fin: ['Přidej bazalku a olej'] },
  { id: 'c-jablka', n: 'Pečená jablka s ořechy', c: 'C', g: 5, k: ['jablka'], serv: 2, max: 4, min: 30, veg: 1,
    ing: 'z:jablka=2 ks;l:máslo=20 g;l:vanilková zmrzlina=2 kopečky;o:vlašské ořechy=30 g;o:rozinky=1 lžíce;d:skořice=0,5 lžičky;d:hnědý cukr=1 lžíce',
    prep: ['Vykroj jádřince', 'Naplň jablka|Směs másla, ořechů, rozinek, cukru a skořice.'],
    st: [{ f: 'BAKE', T: 175, m: 18, form: 1, put: 'Vlož jablka ve formě' }],
    fin: ['Podávej teplé se zmrzlinou'] },
  { id: 'c-muffiny', n: 'Banánové muffiny', c: 'C', g: 5, k: ['muffiny', 'bananchleb'], serv: 6, max: 6, min: 30, veg: 1,
    ing: 'z:zralé banány=2 ks;l:vejce=1 ks;l:mléko=50 ml;o:prášek do pečiva=1 lžička;o:čokoláda=50 g;o:silikonové košíčky=6 ks;d:hladká mouka=150 g;d:cukr=60 g;d:olej=60 ml;d:sůl=1 špetka',
    prep: ['Rozmačkej banány|Vmíchej vejce, mléko, olej a cukr.', 'Přidej mouku, prášek a čokoládu|Míchej jen krátce.', 'Naplň košíčky do dvou třetin'],
    st: [{ f: 'BAKE', T: 155, m: 13, form: 1, put: 'Vlož košíčky s těstem' }],
    fin: ['Zkus špejli|Když se na ni lepí těsto, přidej 2 minuty.', 'Nech je 10 minut vychladnout'] },
  { id: 'c-strudl', n: 'Jablečný štrúdl', c: 'C', g: 5, k: ['strudl'], serv: 4, max: 4, min: 45, veg: 1, fix: 1,
    ing: 'z:jablka=3 ks;l:listové těsto=275 g;l:vejce=1 ks;o:strouhanka=2 lžíce;o:rozinky=30 g;d:cukr=2 lžíce;d:skořice=1 lžička',
    prep: ['Nastrouhej jablka a vymačkej je|Přidej cukr, skořici a rozinky.', 'Zabal štrúdl|Těsto posyp strouhankou, přidej jablka a zaviň. Zkrať ho na délku koše.', 'Potři ho vejcem a párkrát propíchni'],
    st: [{ f: 'BAKE', T: 175, m: 22, form: 1, put: 'Vlož štrúdl na pečicím papíru' }],
    fin: ['Nech 10 minut vychladnout a krájej'] }
];
const RBY = Object.fromEntries(REC.map(r => [r.id, r]));

// 'm:losos=250 g' → { a:'m', n:'losos', q:250, u:'g' }
const ings = (r, serv) => r.ing.split(';').map(s => {
  const [, a, n, , am] = s.match(/^(\w):([^=]+)(=(.+))?$/), m = am && am.match(/^([\d,]+) (.+)$/);
  return { a, n, q: m ? +m[1].replace(',', '.') * serv / r.serv : 0, u: m ? m[2] : '' };
});
// tvar jednotky podle počtu
const UNIT = { ks: ['ks', 'ks', 'ks'], lžíc: ['lžíce', 'lžíce', 'lžic'], lžičk: ['lžička', 'lžičky', 'lžiček'], stroužk: ['stroužek', 'stroužky', 'stroužků'], snítk: ['snítka', 'snítky', 'snítek'], plátk: ['plátek', 'plátky', 'plátků'], svaz: ['svazek', 'svazky', 'svazků'], hrst: ['hrst', 'hrsti', 'hrstí'], špetk: ['špetka', 'špetky', 'špetek'], list: ['list', 'listy', 'listů'], paličk: ['palička', 'paličky', 'paliček'], kopeč: ['kopeček', 'kopečky', 'kopečků'] };
const ukey = u => u.startsWith('stroužek') ? 'stroužk' : u.startsWith('plátek') ? 'plátk' : u.startsWith('svaz') ? 'svaz' : Object.keys(UNIT).find(k => u.startsWith(k)) || u;
const HALF = { lžíc: 'lžíce', lžičk: 'lžičky', stroužk: 'stroužku', snítk: 'snítky', plátk: 'plátku', svaz: 'svazku', hrst: 'hrsti', špetk: 'špetky', list: 'listu', paličk: 'paličky', kopeč: 'kopečku', ks: 'ks' };
function amount(q, u) {
  if (!q) return '';
  const k = ukey(u);
  if (!UNIT[k]) { if (u === 'g' && q >= 1000) { q /= 1000; u = 'kg'; } else if (u === 'g' || u === 'ml') q = q > 20 ? Math.round(q / 5) * 5 : Math.round(q); return String(Math.round(q * 10) / 10).replace('.', ',') + '\u00a0' + u; }
  q = Math.max(.25, Math.round(q * 4) / 4);
  const w = Math.floor(q), f = { 0: '', .25: '¼', .5: '½', .75: '¾' }[q - w];
  return (w ? w + (f ? '\u00a0' + f : '') : f) + '\u00a0' + (f ? HALF[k] : UNIT[k][q === 1 ? 0 : q < 5 ? 1 : 2]);
}

function recSteps(r, serv) {
  const S = [], two = s => { const [h, d] = s.split('|'); return { h, d: d ? [d] : [] }; };
  const n = Math.ceil(serv / r.max);
  r.prep.forEach(p => S.push({ ...two(p), disp: {} }));
  r.st.forEach((s, i) => {
    const f = FN[s.f], set = (T, M, x = {}) => ({ fn: s.f, T, M, fan: f.fan, ...x });
    if (!i) {
      const PM = preMin(s.T), pre = (T, M, x = {}) => ({ fn: 'PREHEAT', T, M, fan: 4, ...x });
      S.push({ h: 'Zapni fritézu', d: ['Ťukni na tlačítko zapnutí vlevo dole.'], press: 'POWER', disp: { T: 195, M: 10, fan: 5 } });
      S.push({ h: 'Ťukni na PREHEAT', d: ['Naskočí 205\u00a0°C a 4 minuty.'], press: 'PREHEAT', disp: pre(205, 4) });
      if (s.T !== 205) S.push({ h: `Nastav TEMP na ${s.T}\u00a0°C`, d: ['Čas předehřátí se upraví sám.'], press: s.T > 205 ? 'TEMPUP' : 'TEMPDN', disp: pre(s.T, PM) });
      S.push({ h: 'Spusť předehřátí', d: ['Ťukni na start a nech koš zavřený, dokud nepípne a neukáže End.'], press: 'START', disp: pre(s.T, PM, { st: 'COOKING' }), wait: PM, waitFor: 'Předehřáto' });
    }
    if (s.put) {
      const p = two(s.put);
      if (s.form) p.d.push('Tady rošt nepotřebuješ, vyndej ho.');
      if (!i && n > 1) p.d.push(`Do koše se vejdou asi ${r.max} porce. Rozděl to na ${n} dávky a pečení zopakuj.`);
      S.push({ ...p, disp: { msg: 'End', st: 'READY' } });
    }
    S.push({ h: `Ťukni na ${f.label}`, d: [s.f === 'GRILL' ? 'Na některých kusech je místo GRILL napsáno BROIL.' : '', f.C === s.T && f.min === s.m ? 'Teplota i čas už sedí.' : `Naskočí ${f.C}\u00a0°C a ${dur(f.min)}, hned to upravíš.`].filter(Boolean), press: s.f, disp: set(f.C, f.min) });
    if (f.C !== s.T) S.push({ h: `Nastav TEMP na ${s.T}\u00a0°C`, d: [`Šipkou ${s.T > f.C ? 'nahoru' : 'dolů'} vlevo.`], press: s.T > f.C ? 'TEMPUP' : 'TEMPDN', disp: set(s.T, f.min) });
    if (f.min !== s.m) S.push({ h: `Nastav TIME na ${dur(s.m)}`, d: [`Šipkou ${s.m > f.min ? 'nahoru' : 'dolů'} vpravo. Podržením běží rychleji.`], press: s.m > f.min ? 'TIMEUP' : 'TIMEDN', disp: set(s.T, s.m) });
    const ev = s.ev || [];
    S.push({ h: 'Spusť pečení', d: [ev[0] ? `První zastávka bude, až na displeji zbude ${dur(ev[0][0])}.` : 'Teď se čeká, až pípne.', !i && r.during || ''].filter(Boolean), press: 'START', disp: set(s.T, s.m, { st: 'COOKING' }), wait: s.m - (ev[0] ? ev[0][0] : 0), waitFor: ev[0] ? 'Vytáhni koš' : 'Hotovo' });
    ev.forEach(([left, t], j) => S.push({ h: `Zbývá ${dur(left)}: ${t}`, d: ['Vytáhni koš, fritéza se sama zastaví. Po zasunutí sama pokračuje.'], disp: set(s.T, left, { st: 'COOKING' }), wait: left - (ev[j + 1] ? ev[j + 1][0] : 0), waitFor: ev[j + 1] ? 'Vytáhni koš' : 'Hotovo', ev: 1 }));
    if (s.out) S.push({ ...two(s.out), disp: { msg: 'End', st: 'READY' } });
  });
  if (r.safe) S.push({ h: `Zkontroluj, že má uvnitř aspoň ${r.safe}\u00a0°C`, d: ['Bez teploměru rozřízni nejsilnější kus. Když není propečený, přidej 3 minuty.'], disp: { msg: 'End', st: 'READY' } });
  r.fin.forEach(p => S.push({ ...two(p), disp: {} }));
  S[S.length - 1].end = true;
  return S;
}

// Recepty, které sedí k napsanému jídlu
function matchRec(items) {
  const ids = new Set(items.map(x => x.id)), fams = new Set(items.map(x => (BY[x.id] || {}).fam).filter(Boolean));
  return REC.map(r => [r.k.reduce((s, k) => s + (ids.has(k) ? 2 : fams.has(BY[k].fam) ? 1 : 0), 0) - r.k.length * .1, r]).filter(x => x[0] > .5).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}

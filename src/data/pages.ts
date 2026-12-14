/**
 * Content for the service pages (/sluzby/...) and industry pages (/obory/...).
 *
 * Plain data with no React or browser imports: the server reads it too, to put the right
 * title, description, preview image and structured data into the HTML before any script runs.
 *
 * Only real facts here: prices are the site's existing starting prices, and every project
 * named is one from the portfolio (matched by the start of its title).
 */

import { CARE_PATH, careFaq, careMeta, carePlans, priceOf } from "./carePlan";
import { enRouteMeta } from "./pages.en";

export interface Faq {
  q: string;
  a: string;
}

export interface Step {
  title: string;
  text: string;
}

export type ServiceSlug = "weby" | "mobilni-aplikace" | "interni-systemy";

export interface ServicePage {
  slug: ServiceSlug;
  /** Short name for lists and breadcrumbs */
  name: string;
  h1: string;
  metaTitle: string;
  description: string;
  intro: string;
  price: string;
  /** Number for structured data, when there is a starting price */
  priceValue?: number;
  priceNote: string;
  includes: string[];
  process: Step[];
  faq: Faq[];
  /** Start of the project titles to show as examples */
  projects: string[];
  projectsNote?: string;
  inquiry: string;
  industries: string[];
}

export interface IndustryPage {
  slug: string;
  name: string;
  /** One line for the overview list */
  teaser: string;
  h1: string;
  metaTitle: string;
  description: string;
  intro: string;
  needs: Step[];
  features: string[];
  projects: string[];
  projectsNote?: string;
  services: ServiceSlug[];
  faq: Faq[];
}

const commonProcess = {
  call: { title: "Krátký hovor", text: "Probereme cíle, rozsah a termín. Do 24 hodin se vám ozvu s orientační cenou." },
  offer: { title: "Návrh a pevná cena", text: "Připravím návrh řešení a pevnou cenovou nabídku. Než začneme, všechno spolu odsouhlasíme." },
  live: { title: "Spuštění a podpora", text: "Projekt spustíme naostro, předám vám všechny přístupy a jsem tu i dál pro úpravy a údržbu." },
};

export const services: ServicePage[] = [
  {
    slug: "weby",
    name: "Weby a webové aplikace",
    h1: "Web, který vám přivede zákazníky",
    metaTitle: "Tvorba webových stránek na míru od 8 000 Kč",
    description:
      "Rychlé a responzivní weby a webové aplikace na míru od 8 000 Kč. React a TypeScript, správa obsahu, technické SEO. Pevná cena předem, Praha a celá ČR.",
    intro:
      "Prezentační web, web s katalogem nebo webová aplikace s přihlášením. Postavím ho tak, aby se rychle načítal, dobře vypadal na telefonu a zákazník na něm hned našel, co hledá.",
    price: "od 8 000 Kč",
    priceValue: 8000,
    priceNote: "Jednoduchý prezentační web. Přesnou cenu dostanete po krátkém hovoru, pevně a předem.",
    includes: [
      "Responzivní design pro telefon i monitor",
      "React a TypeScript, web se dá dál rozvíjet",
      "Správa obsahu, abyste si texty měnili sami",
      "Technické SEO a rychlé načítání",
      "Kontaktní a poptávkové formuláře s upozorněním e-mailem",
      "Podpora a údržba po spuštění",
    ],
    process: [
      commonProcess.call,
      commonProcess.offer,
      { title: "Návrh a vývoj", text: "Nejdřív uvidíte rozvržení stránek, pak průběžně hotový web na testovací adrese. Připomínky zapracuji hned." },
      commonProcess.live,
    ],
    faq: [
      { q: "Kolik stojí web?", a: "Jednoduchý prezentační web začíná na 8 000 Kč. Cena roste s počtem stránek, napojením na další systémy a funkcemi jako rezervace nebo katalog. Pevnou cenu znáte předem." },
      { q: "Budu si moct web upravovat sám?", a: "Ano. Podle potřeby dostanete jednoduchou administraci nebo napojení na systém pro správu obsahu, například WordPress, Sanity nebo Strapi." },
      { q: "Postaráte se i o doménu a hosting?", a: "Ano, pomůžu s výběrem i nastavením. Doména a hosting jsou vždy vedené na vás, takže o přístupy nepřijdete." },
      { q: "Jak dlouho tvorba trvá?", a: "Záleží na rozsahu. Termín domluvíme hned na začátku a je součástí nabídky." },
    ],
    projects: ["Hodinový manžel", "Vojta Tuturil", "Autíčkadíly"],
    inquiry: "/poptavka?typ=web",
    industries: ["remeslnici", "prezentacni-weby", "realitni-makleri", "gastro"],
  },
  {
    slug: "mobilni-aplikace",
    name: "Mobilní aplikace",
    h1: "Mobilní aplikace pro iOS i Android",
    metaTitle: "Vývoj mobilních aplikací pro iOS a Android od 25 000 Kč",
    description:
      "Vývoj mobilních aplikací pro iOS a Android na míru od 25 000 Kč. Jedna aplikace pro oba systémy, offline režim, push notifikace a publikování v App Store i Google Play.",
    intro:
      "Aplikace pro vaše zákazníky nebo pro vlastní tým v terénu. Jeden kód pro iOS i Android, napojení na vaše data a pomoc s vydáním v obchodech.",
    price: "od 25 000 Kč",
    priceValue: 25000,
    priceNote: "Menší aplikace s několika obrazovkami. Rozsah a cenu upřesníme po hovoru.",
    includes: [
      "Jedna aplikace pro iOS i Android",
      "Offline režim tam, kde chybí signál",
      "Push notifikace",
      "Napojení na vaše API, databázi nebo web",
      "Publikování v App Store a Google Play",
      "Aktualizace a údržba po vydání",
    ],
    process: [
      commonProcess.call,
      { title: "Návrh obrazovek", text: "Projdeme, co má aplikace umět, a připravím klikací návrh hlavních obrazovek. K němu dostanete pevnou cenu." },
      { title: "Vývoj a testování", text: "Průběžné verze si nainstalujete do vlastního telefonu a zkoušíte je s námi od prvních týdnů." },
      { title: "Vydání a údržba", text: "Aplikaci připravím pro App Store a Google Play, provedu schválením a dál ji udržuji s novými verzemi systémů." },
    ],
    faq: [
      { q: "Potřebuju aplikaci, nebo stačí web?", a: "Když jde hlavně o informace a kontakt, stačí dobrý web. Aplikace se vyplatí, když ji lidé otevírají opakovaně, potřebují notifikace nebo práci bez signálu. Na hovoru to spolu probereme upřímně." },
      { q: "Musím platit dvakrát, za iOS i Android?", a: "Ne. Aplikaci píšu jedním kódem pro oba systémy, takže platíte jeden vývoj." },
      { q: "Kdo aplikaci vydá v obchodech?", a: "Pomůžu s vytvořením vývojářských účtů a vydání zařídím. Účty jsou vedené na vás." },
      { q: "Co když bude potřeba aplikaci upravit?", a: "Po vydání nabízím údržbu: opravy, nové funkce a úpravy pro nové verze iOS a Androidu." },
    ],
    projects: ["Šichtovnice"],
    projectsNote: "Hotovou aplikaci z obchodu zatím v portfoliu nemám. Nejbližší ukázka je webová aplikace se samostatnou verzí pro kurýry.",
    inquiry: "/poptavka?typ=app",
    industries: ["doprava-a-kuryri", "salony-krasy", "gastro"],
  },
  {
    slug: "interni-systemy",
    name: "Interní systémy",
    h1: "Interní systém, který vám ušetří práci",
    metaTitle: "Interní systémy a aplikace na míru pro firmy",
    description:
      "Docházka, plánování směn, evidence, fakturace. Interní webové aplikace na míru pro firmy, které nahradí tabulky a ruční přepisování. Cena podle rozsahu.",
    intro:
      "Když firma běží na tabulkách, e-mailech a ručním přepisování, dá se to zjednodušit. Postavím aplikaci přesně pro váš postup: docházku, plánování směn, evidenci zakázek nebo fakturaci.",
    price: "Cena na míru",
    priceNote: "Každý systém je jiný. Po hovoru a krátké analýze dostanete pevnou cenu za první verzi.",
    includes: [
      "Analýza, jak dnes pracujete",
      "Přihlášení a role pro různé uživatele",
      "Přehledy, exporty do Excelu a CSV",
      "Automatizace opakované práce, třeba faktur",
      "Napojení na systémy, které už používáte",
      "Rozšiřování podle toho, jak firma roste",
    ],
    process: [
      { title: "Krátký hovor a analýza", text: "Ukážete mi, jak dnes pracujete a kde to drhne. Do 24 hodin se ozvu s orientační cenou." },
      { title: "Návrh první verze", text: "Navrhnu nejmenší verzi, která vám ušetří nejvíc času, a k ní pevnou cenu." },
      { title: "Vývoj s vaším týmem", text: "Lidé, kteří budou systém používat, ho zkoušejí průběžně. Připomínky zapracuji dřív, než se z nich stanou zvyky." },
      { title: "Spuštění a rozvoj", text: "Pomůžu s přechodem z tabulek, zaškolím tým a systém dál rozšiřuji podle potřeby." },
    ],
    faq: [
      { q: "Proč systém na míru, a ne hotová krabicová aplikace?", a: "Hotová aplikace se vyplatí, když vám sedí. Systém na míru dává smysl, když se kvůli krabici musíte přizpůsobovat vy, nebo když ji platíte za každého uživatele." },
      { q: "Můžeme začít s malou verzí?", a: "Ano, a doporučuji to. První verze řeší to nejbolavější, další funkce přidáváme podle skutečného používání." },
      { q: "Dají se převést data z našich tabulek?", a: "Ano. Data z Excelu nebo CSV při spuštění převedu, aby se nezačínalo od nuly." },
      { q: "Kde systém poběží?", a: "Na spolehlivém cloudovém hostingu, přístupný z prohlížeče v počítači i telefonu. Přístupy a data patří vám." },
    ],
    projects: ["Šichtovnice", "Sládek", "JPN Faktury"],
    inquiry: "/poptavka?typ=system",
    industries: ["doprava-a-kuryri", "gastro", "autoservisy"],
  },
];

export const industries: IndustryPage[] = [
  {
    slug: "remeslnici",
    name: "Řemeslníci",
    teaser: "Web, ze kterého vám zákazník rovnou zavolá.",
    h1: "Weby pro řemeslníky a stavební firmy",
    metaTitle: "Web pro řemeslníky, stavební firmy a hodinové manžely",
    description:
      "Web pro řemeslníky a stavební firmy: přehled služeb, ceník, fotky hotové práce a poptávkový formulář. Funguje na telefonu, kde vás zákazníci hledají nejčastěji. Od 8 000 Kč.",
    intro:
      "Zákazník hledá řemeslníka většinou na telefonu a rozhodne se během pár vteřin. Potřebuje vidět, co děláte, kde působíte a jak vás rychle sehnat.",
    needs: [
      { title: "Jasný přehled služeb", text: "Zednické práce, rekonstrukce, podlahy, zahrady. Každá služba srozumitelně, ideálně s orientační cenou." },
      { title: "Fotky hotové práce", text: "Galerie realizací přesvědčí víc než jakýkoli text. Fotky přidáte sami z telefonu." },
      { title: "Kontakt na jedno klepnutí", text: "Telefon a poptávkový formulář vždy po ruce, poptávka vám přijde rovnou do e-mailu." },
    ],
    features: ["Katalog služeb a ceník", "Galerie realizací", "Poptávkový formulář s e-mailem", "Lokální SEO pro váš kraj", "Hodnocení od zákazníků", "Rychlé načítání na telefonu"],
    projects: ["Hodinový manžel"],
    services: ["weby"],
    faq: [
      { q: "Najdou mě lidé z mého okolí?", a: "Web připravím na hledání typu „řemeslník + město“: správné nadpisy, popisy, strukturovaná data a propojení s Google profilem firmy." },
      { q: "Nemám čas web spravovat. Je to problém?", a: "Není. Web po spuštění funguje sám, a když budete chtít něco změnit, napíšete mi." },
      { q: "Kolik takový web stojí?", a: "Prezentační web začíná na 8 000 Kč. Pevnou cenu dostanete po krátkém hovoru." },
    ],
  },
  {
    slug: "gastro",
    name: "Gastro a pivovary",
    teaser: "Menu, rezervace a interní systémy pro podniky.",
    h1: "Weby a systémy pro restaurace, kavárny a pivovary",
    metaTitle: "Web a systémy pro restaurace, kavárny a pivovary",
    description:
      "Web pro restauraci, kavárnu nebo pivovar s aktuálním menu, otevírací dobou a rezervacemi. A interní systémy pro docházku personálu nebo fakturaci. Od 8 000 Kč.",
    intro:
      "Host chce na první pohled vidět menu, otevírací dobu a cestu k vám. Provoz zase potřebuje mít pořádek v docházce, směnách a fakturách. S obojím pomůžu.",
    needs: [
      { title: "Aktuální menu", text: "Denní a stálé menu, které si upravíte sami za minutu, bez PDF a bez volání programátorovi." },
      { title: "Rezervace a kontakt", text: "Rezervační formulář nebo tlačítko pro zavolání, mapa, otevírací doba a parkování." },
      { title: "Pořádek v provozu", text: "Docházka personálu, plánování směn a hromadná fakturace jako jednoduchá webová aplikace." },
    ],
    features: ["Denní a stálé menu", "Rezervační formulář", "Otevírací doba a mapa", "Galerie podniku", "Docházka a směny personálu", "Automatická fakturace"],
    projects: ["Sládek", "JPN Faktury"],
    services: ["weby", "interni-systemy"],
    faq: [
      { q: "Můžu si menu měnit sám?", a: "Ano. Menu upravíte v jednoduché administraci z počítače i telefonu a hned se ukáže na webu." },
      { q: "Umíte i něco pro provoz, ne jen web?", a: "Ano. Pro Prokopský pivovar jsem postavil aplikaci na docházku zaměstnanců a pro restaurační partnery automatizoval fakturaci." },
      { q: "Kolik stojí web pro restauraci?", a: "Prezentační web začíná na 8 000 Kč, interní systémy podle rozsahu. Cenu znáte předem." },
    ],
  },
  {
    slug: "e-shopy",
    name: "E-shopy",
    teaser: "Katalog, košík nebo poptávka produktů.",
    h1: "E-shopy a produktové katalogy na míru",
    metaTitle: "E-shop a produktový katalog na míru",
    description:
      "E-shop nebo produktový katalog na míru: přehled zboží, filtrování, košík nebo poptávkový formulář a napojení na platby a dopravu. Rychlý na telefonu, připravený na vyhledávače.",
    intro:
      "Některým firmám stačí přehledný katalog s poptávkou, jiné potřebují plnohodnotný košík a platby. Navrhnu řešení podle toho, jak u vás zákazníci opravdu nakupují.",
    needs: [
      { title: "Přehledný katalog", text: "Kategorie, filtry a vyhledávání, aby zákazník našel správný produkt během pár kliknutí." },
      { title: "Košík nebo poptávka", text: "Klasický nákup s platbou, nebo poptávkový formulář, když cenu skládáte individuálně." },
      { title: "Rychlost a vyhledávače", text: "Každá produktová stránka se rychle načte a má vlastní titulek a popis pro Google." },
    ],
    features: ["Katalog s filtry a vyhledáváním", "Košík a platby, nebo poptávka", "Správa produktů", "Napojení na dopravce", "Produktové SEO", "E-mailová potvrzení objednávek"],
    projects: ["Autíčkadíly", "Auto-Bazar"],
    services: ["weby"],
    faq: [
      { q: "Postavíte mi e-shop, nebo jen katalog?", a: "Obojí. Pro prodejce autodílů jsem postavil přehled produktů s poptávkovým formulářem, protože zákazníci se chtěli nejdřív poradit. Když chcete prodávat rovnou, přidáme košík a platby." },
      { q: "Můžu si produkty přidávat sám?", a: "Ano, v administraci přidáte produkt, fotky, cenu i skladovost." },
      { q: "Kolik stojí e-shop?", a: "Záleží na počtu produktů, platbách a napojení na sklad nebo dopravce. Po hovoru dostanete pevnou cenu." },
    ],
  },
  {
    slug: "prezentacni-weby",
    name: "Prezentační weby",
    teaser: "Vizitka firmy, která na první pohled sedí.",
    h1: "Prezentační weby pro firmy a živnostníky",
    metaTitle: "Prezentační web pro firmu nebo živnostníka od 8 000 Kč",
    description:
      "Prezentační web pro firmu nebo živnostníka od 8 000 Kč: kdo jste, co nabízíte, reference a kontakt. Responzivní, rychlý a připravený na Google.",
    intro:
      "Prezentační web je první dojem, který o vás zákazník má. Má rychle říct, kdo jste, co nabízíte a proč zrovna vy, a pak ho dovést ke kontaktu.",
    needs: [
      { title: "Srozumitelné sdělení", text: "Hned nahoře je jasné, co děláte a pro koho. Žádné obecné fráze." },
      { title: "Důvěra", text: "Ukázky práce, reference a skutečná fotka místo fotobanky." },
      { title: "Cesta ke kontaktu", text: "Každá stránka končí jasným dalším krokem: zavolat, napsat nebo poptat." },
    ],
    features: ["Úvodní stránka, služby, o nás, kontakt", "Responzivní design", "Kontaktní formulář", "Technické SEO", "Napojení na Google Analytics", "Správa textů a fotek"],
    projects: ["Hodinový manžel", "Vojta Tuturil", "Autíčkadíly"],
    services: ["weby"],
    faq: [
      { q: "Kolik stránek prezentační web má?", a: "Obvykle čtyři až šest: úvod, služby, ukázky práce, o vás a kontakt. Rozsah přizpůsobíme tomu, co chcete říct." },
      { q: "Napíšete i texty?", a: "Pomůžu s nimi. Vy dodáte fakta o firmě, já je převedu do srozumitelných textů pro web." },
      { q: "Kolik stojí prezentační web?", a: "Od 8 000 Kč. Pevnou cenu dostanete předem." },
    ],
  },
  {
    slug: "realitni-makleri",
    name: "Realitní makléři",
    teaser: "Vlastní nabídka nemovitostí a osobní značka.",
    h1: "Weby pro realitní makléře a kanceláře",
    metaTitle: "Web pro realitního makléře s nabídkou nemovitostí",
    description:
      "Web pro realitního makléře s vlastní databází nemovitostí, detailem nabídky s fotogalerií, recenzemi z Google a blogem. Osobní značka, která přivádí prodávající i kupující.",
    intro:
      "Makléř prodává hlavně sebe. Vlastní web s nabídkou nemovitostí, referencemi a blogem buduje důvěru, kterou na realitním portálu mezi stovkami inzerátů nezískáte.",
    needs: [
      { title: "Vlastní nabídka nemovitostí", text: "Databáze nabídek s filtrováním a detailem každé nemovitosti včetně fotogalerie." },
      { title: "Osobní značka", text: "Fotka, příběh, recenze klientů z Google a blog, který ukazuje, že trhu rozumíte." },
      { title: "Poptávky od prodávajících", text: "Formulář pro ty, kdo chtějí prodat, a upozornění do e-mailu." },
    ],
    features: ["Databáze nemovitostí", "Detail nabídky s fotogalerií", "Recenze z Google", "Blog", "Formulář pro prodávající", "Administrace nabídek"],
    projects: ["Vojta Tuturil"],
    services: ["weby"],
    faq: [
      { q: "Můžu nabídky přidávat sám?", a: "Ano. V administraci přidáte nemovitost, fotky a popis a nabídka se hned ukáže na webu." },
      { q: "Jde zobrazit recenze z Google?", a: "Ano. Na webu realitního makléře Vojty Tuturila jsou recenze z Google napojené přímo." },
      { q: "Kolik takový web stojí?", a: "Záleží hlavně na databázi nabídek a administraci. Po krátkém hovoru dostanete pevnou cenu." },
    ],
  },
  {
    slug: "autoservisy",
    name: "Autoservisy a autodíly",
    teaser: "Poptávka dílů, objednávky do servisu, inzerce vozů.",
    h1: "Weby pro autoservisy, prodejce dílů a autobazary",
    metaTitle: "Web pro autoservis, prodejce autodílů a autobazar",
    description:
      "Web pro autoservis, prodejce autodílů nebo autobazar: přehled služeb a dílů, poptávkový formulář, objednávky do servisu a výpis vozů. Rychlý a připravený na Google.",
    intro:
      "Zákazník chce vědět, jestli máte díl skladem, kdy ho vezmete do servisu, nebo jak auto vypadá zblízka. Web mu má odpovědět dřív, než zavolá konkurenci.",
    needs: [
      { title: "Poptávka dílů", text: "Formulář, kam zákazník zadá vůz a díl, a vám přijde přehledná poptávka do e-mailu." },
      { title: "Objednání do servisu", text: "Výběr služby a termínu bez telefonování, s potvrzením e-mailem." },
      { title: "Výpis vozů", text: "Inzeráty s fotkami, parametry a detailem, případně i dražby." },
    ],
    features: ["Přehled služeb a dílů", "Poptávkový formulář", "Objednávky do servisu", "Výpis vozů s detailem", "Ochrana formulářů proti spamu", "Lokální SEO"],
    projects: ["Autíčkadíly", "Auto-Bazar"],
    services: ["weby", "interni-systemy"],
    faq: [
      { q: "Co když mi formulář zaplaví spam?", a: "Formuláře chráním omezením počtu odeslání. U webu Autíčkadíly to řeší Upstash Redis." },
      { q: "Můžu mít na webu objednávání do servisu?", a: "Ano. Zákazník vybere službu a termín a vám přijde objednávka, kterou potvrdíte." },
      { q: "Kolik takový web stojí?", a: "Prezentační web začíná na 8 000 Kč. Objednávky nebo výpis vozů cenu zvyšují podle rozsahu." },
    ],
  },
  {
    slug: "doprava-a-kuryri",
    name: "Doprava a kurýři",
    teaser: "Plánování směn, řidiči a fakturace v jedné aplikaci.",
    h1: "Aplikace pro dopravu, rozvoz a kurýrní služby",
    metaTitle: "Aplikace pro plánování směn kurýrů a řidičů",
    description:
      "Webová aplikace pro dopravní a kurýrní firmy: plánování směn, správa řidičů, přehled obsazenosti a fakturace. Každý řidič vidí jen své směny, vy celý přehled.",
    intro:
      "Plánovat směny desítek řidičů v tabulce a skupinovém chatu je cesta k chybám. Jedna aplikace, kde řidič zadá dostupnost a vy vidíte obsazenost, ušetří hodiny týdně.",
    needs: [
      { title: "Plánování směn", text: "Řidiči zadávají dostupnost, vy obsazujete směny a hned vidíte díry v rozpisu." },
      { title: "Dvě verze aplikace", text: "Admin vidí všechno, řidič jen své směny. Každý má vlastní přihlášení." },
      { title: "Fakturace a historie", text: "Podklady pro fakturaci, log změn a exporty do Excelu bez přepisování." },
    ],
    features: ["Plánování a obsazování směn", "Správa řidičů", "Verze pro řidiče", "Log změn", "Fakturační modul", "Export do Excelu"],
    projects: ["Šichtovnice"],
    services: ["interni-systemy", "mobilni-aplikace"],
    faq: [
      { q: "Musí si řidiči něco instalovat?", a: "Nemusí. Aplikace běží v prohlížeči telefonu, stačí se přihlásit. Pokud chcete notifikace, dá se rozšířit na mobilní aplikaci." },
      { q: "Můžeme aplikaci upravit pro náš způsob práce?", a: "Ano, proto ji stavím na míru. Aplikace se přizpůsobí vašemu postupu, ne obráceně." },
      { q: "Kolik taková aplikace stojí?", a: "Podle rozsahu. Doporučuji začít menší verzí. Po hovoru dostanete pevnou cenu." },
    ],
  },
  {
    slug: "salony-krasy",
    name: "Salony a služby krásy",
    teaser: "Online rezervace pro kadeřnictví, kosmetiku a fitness.",
    h1: "Weby s rezervacemi pro salony, kosmetiku a fitness",
    metaTitle: "Web s online rezervacemi pro salon, kosmetiku a fitness",
    description:
      "Web pro kadeřnictví, kosmetický salon, masáže nebo fitness s online rezervací termínů, ceníkem služeb a galerií. Méně telefonování, víc času na klienty.",
    intro:
      "Když máte ruce v práci, nemůžete brát telefon. Online rezervace přijme objednávku i v deset večer a klientka hned vidí volné termíny.",
    needs: [
      { title: "Online rezervace", text: "Klient vybere službu, pracovníka a volný termín. Vám přijde potvrzení a do kalendáře záznam." },
      { title: "Ceník a služby", text: "Přehledný ceník s délkou procedur, aby klient věděl, co si objednává." },
      { title: "Galerie a atmosféra", text: "Fotky prostoru a práce, které prodávají lépe než slova." },
    ],
    features: ["Online rezervace termínů", "Ceník služeb", "Více pracovníků a kalendářů", "Připomínky e-mailem", "Galerie prací", "Odkazy na Instagram"],
    projects: ["Šichtovnice"],
    projectsNote: "Web pro salon v portfoliu zatím nemám. Plánování termínů a kalendář ale funguje na stejném principu jako aplikace pro plánování směn.",
    services: ["weby", "mobilni-aplikace"],
    faq: [
      { q: "Můžu si termíny blokovat sám?", a: "Ano. V administraci si zablokujete dovolenou, pauzy nebo dny, kdy nepracujete." },
      { q: "Funguje to pro víc kadeřnic nebo trenérů?", a: "Ano. Každý pracovník má svůj kalendář a klient si vybere, ke komu jde." },
      { q: "Kolik stojí web s rezervacemi?", a: "Prezentační web začíná na 8 000 Kč, rezervační systém cenu zvyšuje podle rozsahu. Pevnou cenu znáte předem." },
    ],
  },
  {
    slug: "ubytovani",
    name: "Ubytování a penziony",
    teaser: "Přímé rezervace bez provize portálům.",
    h1: "Weby pro penziony, chaty a apartmány",
    metaTitle: "Web pro penzion, chatu nebo apartmán s rezervacemi",
    description:
      "Web pro penzion, chatu nebo apartmány s fotogalerií pokojů, kalendářem obsazenosti a přímou rezervací. Každá přímá rezervace je bez provize rezervačním portálům.",
    intro:
      "Rezervační portály vám přivedou hosty, ale z každé rezervace si vezmou provizi. Vlastní web s kalendářem obsazenosti dává hostům důvod rezervovat napřímo.",
    needs: [
      { title: "Pokoje a fotky", text: "Každý pokoj nebo apartmán s fotogalerií, vybavením a cenou za noc." },
      { title: "Kalendář obsazenosti", text: "Host hned vidí volné termíny a pošle rezervaci bez psaní e-mailů tam a zpět." },
      { title: "Okolí a důvod přijet", text: "Výlety, restaurace a akce v okolí. Pomáhá to hostům i vyhledávačům." },
    ],
    features: ["Pokoje s fotogalerií", "Kalendář obsazenosti", "Rezervační formulář", "Ceník a sezónní ceny", "Tipy na výlety v okolí", "Vícejazyčná verze"],
    projects: [],
    projectsNote: "Web pro ubytování v portfoliu zatím nemám. Rezervace, kalendář a správa nabídek ale stavím i v jiných projektech, třeba u webu realitního makléře.",
    services: ["weby"],
    faq: [
      { q: "Dá se kalendář propojit s rezervačními portály?", a: "Většina portálů umí sdílet obsazenost přes kalendářový odkaz. Při návrhu ověříme, co nabízí ten váš." },
      { q: "Můžu mít web i v angličtině a němčině?", a: "Ano, web připravím vícejazyčný a texty si budete moct upravovat v každém jazyce." },
      { q: "Kolik stojí web pro penzion?", a: "Prezentační web začíná na 8 000 Kč, kalendář a rezervace cenu zvyšují podle rozsahu." },
    ],
  },
];

export const serviceBySlug = (slug?: string) => services.find((s) => s.slug === slug);
export const industryBySlug = (slug?: string) => industries.find((i) => i.slug === slug);

/* ---------- per-route meta, used by the client and by the server ---------- */

export const SITE_URL = "https://www.reznicek.xyz";
export const SITE_NAME = "Denis Řezníček";

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  ogImage: string;
  changefreq: "weekly" | "monthly";
  priority: number;
  /** the page's H1, also served in the initial HTML so crawlers and audits see it without JavaScript */
  h1?: string;
  /** schema.org objects for this page, without @context */
  jsonLd?: object[];
}

const provider = { "@type": "Person", "@id": `${SITE_URL}/#denis`, name: "Denis Řezníček", url: SITE_URL };

/** The same name, phone, e-mail and area everywhere: on the site, in this data and in listings. */
export const business = {
  name: "Denis Řezníček",
  email: "denis@reznicek.xyz",
  telephone: "+420776523655",
  locality: "Praha",
  sameAs: ["https://www.linkedin.com/in/denis-řezníček-151b6a3ab", "https://github.com/rezdenSSPS"],
};

/** General questions for the services page. Every answer repeats facts stated elsewhere on the site. */
export const generalFaq: Faq[] = [
  { q: "Kolik stojí web, aplikace nebo interní systém?", a: "Prezentační web začíná na 8 000 Kč, mobilní aplikace na 25 000 Kč. Interní systémy cením podle rozsahu. Pevnou cenu znáte vždy předem, ještě než začneme." },
  { q: "Pro koho a odkud pracujete?", a: "Pro malé firmy a živnostníky z Prahy i z celé České republiky. Sídlím v Praze, s klienty mimo Prahu se domlouváme na dálku přes hovor a e-mail." },
  { q: "Jak dlouho tvorba trvá?", a: "Záleží na rozsahu. Termín domluvíme hned na začátku a je součástí nabídky." },
  { q: "Budu si moct web upravovat sám?", a: "Ano. Podle potřeby dostanete jednoduchou administraci nebo napojení na systém pro správu obsahu, například WordPress, Sanity nebo Strapi." },
  { q: "Komu patří doména a hosting?", a: "Vám. Pomůžu s výběrem i nastavením, ale doména a hosting jsou vždy vedené na vás, takže o přístupy nepřijdete." },
  { q: "Pracujete sám, nebo jste agentura?", a: "Pracuji sám. Mluvíte přímo se mnou, s člověkem, který web nebo aplikaci navrhuje i programuje." },
  { q: "Staráte se o web i po spuštění?", a: "Ano. Nabízím měsíční péči o web s hostingem, zálohami a hlídáním dostupnosti, bez závazku na rok. Ceny najdete na stránce Péče o web." },
  { q: "Jak začít?", a: "Vyplňte krátkou poptávku a hned uvidíte orientační cenu, nebo si zarezervujte 15minutový hovor. Ozvat se můžete i e-mailem na denis@reznicek.xyz nebo na telefon +420 776 523 655." },
];

function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
  };
}

function faqPage(faq: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export const routeMeta: RouteMeta[] = [
  {
    path: "/",
    h1: "Navrhuji a programuji weby a webové aplikace pro malé firmy",
    title: "Denis Řezníček | Weby a aplikace na míru pro firmy",
    description: "Weby, mobilní aplikace a interní systémy na míru pro malé firmy. Pevná cena předem, web od 8 000 Kč. Praha a celá ČR.",
    ogImage: "/og/home.png",
    changefreq: "weekly",
    priority: 1,
    jsonLd: [
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#business`,
        name: business.name,
        description: "Weby, mobilní aplikace a interní systémy na míru pro malé firmy. Pevná cena předem, web od 8 000 Kč.",
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/denis.jpg`,
        logo: `${SITE_URL}/logo-dark.png`,
        email: business.email,
        telephone: business.telephone,
        address: { "@type": "PostalAddress", addressLocality: business.locality, addressCountry: "CZ" },
        areaServed: [{ "@type": "City", name: "Praha" }, { "@type": "Country", name: "Česká republika" }],
        founder: provider,
        priceRange: "od 8 000 Kč",
        knowsLanguage: ["cs", "en"],
        sameAs: business.sameAs,
      },
      {
        ...provider,
        image: `${SITE_URL}/denis.jpg`,
        jobTitle: "Web designer a vývojář",
        email: business.email,
        telephone: business.telephone,
        address: { "@type": "PostalAddress", addressLocality: business.locality, addressCountry: "CZ" },
        sameAs: business.sameAs,
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: "cs", publisher: { "@id": `${SITE_URL}/#business` } },
    ],
  },
  {
    path: "/services",
    h1: "Co pro vás můžu postavit",
    title: "Služby a ceny | Denis Řezníček",
    description: "Weby od 8 000 Kč, mobilní aplikace od 25 000 Kč a interní systémy na míru. Podívejte se, s čím vám mohu pomoci.",
    ogImage: "/og/services.png",
    changefreq: "monthly",
    priority: 0.9,
    jsonLd: [
      faqPage(generalFaq),
      breadcrumbs([{ name: "Úvod", path: "/" }, { name: "Služby", path: "/services" }]),
    ],
  },
  {
    path: "/obory",
    h1: "Weby a aplikace podle oboru",
    title: "Weby a aplikace podle oboru | Denis Řezníček",
    description: "Weby a aplikace pro řemeslníky, gastro, e-shopy, realitní makléře, autoservisy, dopravu, salony a ubytování. S ukázkami z praxe.",
    ogImage: "/og/obory.png",
    changefreq: "monthly",
    priority: 0.8,
  },
  {
    path: "/ukazky",
    h1: "Klikací ukázky webů podle oboru",
    title: "Klikací ukázky webů podle oboru | Denis Řezníček",
    description: "Vyzkoušejte si web pro řemeslníka, hospodu, e-shop, makléře, autoservis, salon nebo penzion. Rezervace, košík i kalkulačka fungují, firmy jsou smyšlené.",
    ogImage: "/og/obory.png",
    changefreq: "monthly",
    priority: 0.8,
  },
  {
    path: "/projects",
    h1: "Weby a aplikace, které jsem postavil",
    title: "Projekty | Denis Řezníček",
    description: "Hotové weby a aplikace: web realitního makléře, docházka pro Prokopský pivovar, plánování směn pro kurýry a další.",
    ogImage: "/og/home.png",
    changefreq: "weekly",
    priority: 0.9,
  },
  {
    path: "/about",
    h1: "Jsem Denis a stavím weby, které firmám fungují",
    title: "O mně | Denis Řezníček",
    description: "Web developer z Prahy se zaměřením na React, Next.js a TypeScript. Jak pracuji a proč spolupracovat přímo se mnou.",
    ogImage: "/og/home.png",
    changefreq: "monthly",
    priority: 0.7,
  },
  {
    path: "/contact",
    h1: "Pojďme spolu něco postavit",
    title: "Kontakt | Denis Řezníček",
    description: "Napište nebo zavolejte. Do 24 hodin se vám ozvu s orientační cenou.",
    ogImage: "/og/home.png",
    changefreq: "monthly",
    priority: 0.7,
  },
  {
    path: "/audit-webu",
    h1: "Audit webu zdarma",
    title: "Audit webu zdarma: rychlost, mobil a SEO | Denis Řezníček",
    description: "Zadejte adresu webu a za půl minuty uvidíte, jak rychlý je na mobilu, jak se zobrazí na telefonu a co mu chybí pro Google. Zdarma, bez registrace.",
    ogImage: "/og/audit-webu.png",
    changefreq: "monthly",
    priority: 0.8,
    jsonLd: [
      {
        "@type": "WebApplication",
        name: "Audit webu zdarma",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: 0, priceCurrency: "CZK" },
        provider,
        url: `${SITE_URL}/audit-webu`,
      },
    ],
  },
  {
    path: "/kalkulacka",
    h1: "Kolik vás stojí starý web?",
    title: "Kolik vás stojí starý web? Kalkulačka ušlých poptávek | Denis Řezníček",
    description: "Zadejte návštěvnost a počet poptávek a spočítejte si, kolik poptávek a tržeb vám zastaralý web odhadem bere. Zdarma, bez registrace.",
    ogImage: "/og/kalkulacka.png",
    changefreq: "monthly",
    priority: 0.7,
  },
  ...services.map<RouteMeta>((s) => ({
    path: `/sluzby/${s.slug}`,
    h1: s.h1,
    title: `${s.metaTitle} | ${SITE_NAME}`,
    description: s.description,
    ogImage: `/og/sluzby-${s.slug}.png`,
    changefreq: "monthly",
    priority: 0.9,
    jsonLd: [
      {
        "@type": "Service",
        name: s.name,
        serviceType: s.name,
        description: s.description,
        provider,
        areaServed: { "@type": "Country", name: "Česká republika" },
        url: `${SITE_URL}/sluzby/${s.slug}`,
        ...(s.priceValue
          ? { offers: { "@type": "Offer", priceCurrency: "CZK", priceSpecification: { "@type": "PriceSpecification", minPrice: s.priceValue, priceCurrency: "CZK" } } }
          : {}),
      },
      faqPage(s.faq),
      breadcrumbs([{ name: "Úvod", path: "/" }, { name: "Služby", path: "/services" }, { name: s.name, path: `/sluzby/${s.slug}` }]),
    ],
  })),
  {
    path: CARE_PATH,
    h1: careMeta.h1,
    title: `${careMeta.metaTitle} | ${SITE_NAME}`,
    description: careMeta.description,
    ogImage: "/og/sluzby-pece-o-web.png",
    changefreq: "monthly",
    priority: 0.8,
    jsonLd: [
      {
        "@type": "Service",
        name: "Péče o web",
        serviceType: "Správa a údržba webových stránek",
        description: careMeta.description,
        provider,
        areaServed: { "@type": "Country", name: "Česká republika" },
        url: `${SITE_URL}${CARE_PATH}`,
        offers: carePlans.map((p) => ({
          "@type": "Offer",
          name: p.name,
          priceCurrency: "CZK",
          priceSpecification: { "@type": "UnitPriceSpecification", price: priceOf(p), priceCurrency: "CZK", unitCode: "MON" },
        })),
      },
      faqPage(careFaq),
      breadcrumbs([{ name: "Úvod", path: "/" }, { name: "Služby", path: "/services" }, { name: "Péče o web", path: CARE_PATH }]),
    ],
  },
  ...industries.map<RouteMeta>((i) => ({
    path: `/obory/${i.slug}`,
    h1: i.h1,
    title: `${i.metaTitle} | ${SITE_NAME}`,
    description: i.description,
    ogImage: `/og/obory-${i.slug}.png`,
    changefreq: "monthly",
    priority: 0.8,
    jsonLd: [
      {
        "@type": "Service",
        name: i.h1,
        description: i.description,
        provider,
        audience: { "@type": "BusinessAudience", name: i.name },
        areaServed: { "@type": "Country", name: "Česká republika" },
        url: `${SITE_URL}/obory/${i.slug}`,
      },
      faqPage(i.faq),
      breadcrumbs([{ name: "Úvod", path: "/" }, { name: "Obory", path: "/obory" }, { name: i.name, path: `/obory/${i.slug}` }]),
    ],
  })),
  ...enRouteMeta(SITE_URL),
];

export const metaForPath = (path: string) => {
  const clean = path.replace(/\/+$/, "") || "/";
  return routeMeta.find((m) => m.path === clean);
};

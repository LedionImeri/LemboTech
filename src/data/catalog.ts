/**
 * The demo catalog. `npm run db:seed` loads it into the database.
 *
 * Models and specifications are real and were checked against `specSource`. Prices and
 * stock are invented for this university project. Each product's photo is
 * `public/produktet-foto/<slug>.webp`, with its credit in `image-credits.json`.
 */
export const seedCategories = [
  { slug: "laptope", name: "Laptopë" },
  { slug: "telefona", name: "Telefona" },
  { slug: "monitore", name: "Monitorë" },
  { slug: "kufje", name: "Kufje" },
  { slug: "tastiera", name: "Tastiera" },
  { slug: "maus", name: "Maus" },
  { slug: "pajisje-gaming", name: "Pajisje Gaming" },
  { slug: "aksesore", name: "Aksesorë" },
  { slug: "pajisje-smart", name: "Pajisje Smart" },
  { slug: "komponente-pc", name: "Komponentë PC" },
] as const;

export type SeedProduct = {
  slug: string;
  category: (typeof seedCategories)[number]["slug"];
  brand: string;
  name: string;
  description: string;
  /** Demo prices in euro. */
  price: string;
  oldPrice?: string;
  /** Demo quantity. */
  stock: number;
  isFeatured?: boolean;
  specs: Record<string, string>;
  specSource: string;
};

export const seedProducts: SeedProduct[] = [
  {
    slug: "macbook-air-m1",
    category: "laptope",
    brand: "Apple",
    name: "Apple MacBook Air 13 (M1, 2020)",
    description:
      "Laptop i hollë dhe i lehtë me çipin Apple M1. I përshtatshëm për studime, zyrë dhe përdorim të përditshëm larg prizës.",
    price: "749.00",
    oldPrice: "849.00",
    stock: 8,
    isFeatured: true,
    specs: {
      Procesori: "Apple M1, 8 bërthama",
      RAM: "8 GB",
      Memoria: "256 GB SSD",
      Ekrani: "13,3 inç, 2560 × 1600",
      Bateria: "49,9 Wh, deri në 15 orë shfletim",
      Pesha: "1,29 kg",
    },
    specSource: "https://support.apple.com/en-us/111883",
  },
  {
    slug: "dell-xps-13-9300",
    category: "laptope",
    brand: "Dell",
    name: "Dell XPS 13 9300",
    description:
      "Laptop kompakt me korniza shumë të holla rreth ekranit 16:10, që ofron më shumë hapësirë pune në një trup të vogël.",
    price: "829.00",
    stock: 5,
    specs: {
      Procesori: "Intel Core i5-1035G1, 4 bërthama",
      RAM: "8 GB LPDDR4",
      Ekrani: "13,4 inç, 1920 × 1200, IPS",
      Pesha: "1,2 kg",
    },
    specSource: "https://www.notebookcheck.net/Dell-XPS-13-9300-i5-FHD.455821.0.html",
  },
  {
    slug: "thinkpad-t14-gen-2",
    category: "laptope",
    brand: "Lenovo",
    name: "Lenovo ThinkPad T14 Gen 2 (AMD)",
    description:
      "Laptop biznesi me tastierë të rehatshme, shumë porta dhe procesor AMD Ryzen PRO për punë të gjatë me shumë programe.",
    price: "899.00",
    stock: 6,
    isFeatured: true,
    specs: {
      Procesori: "AMD Ryzen 5 PRO 5650U, 6 bërthama",
      RAM: "16 GB DDR4-3200",
      Memoria: "512 GB SSD",
      Ekrani: "14 inç, 1920 × 1080, IPS",
      Bateria: "50 Wh",
      Pesha: "Nga 1,46 kg",
      Portat: "2 × USB-C, 2 × USB-A, HDMI 2.0, RJ-45",
    },
    specSource:
      "https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_T14_Gen_2_AMD/ThinkPad_T14_Gen_2_AMD_Spec.html",
  },
  {
    slug: "hp-spectre-x360-13",
    category: "laptope",
    brand: "HP",
    name: "HP Spectre x360 13 (13-ap0000)",
    description:
      "Laptop 2 në 1 me ekran me prekje që rrotullohet plotësisht, për punë, shënime dhe filma në të njëjtën pajisje.",
    price: "779.00",
    stock: 3,
    specs: {
      Procesori: "Intel Core i5-8265U, 4 bërthama",
      RAM: "8 GB",
      Memoria: "256 GB SSD",
      Ekrani: "13,3 inç me prekje, 1920 × 1080, IPS",
      Bateria: "61 Wh",
      Pesha: "1,33 kg",
    },
    specSource: "https://www.hp.com/us-en/shop/pdp/hp-spectre-x360-13-ap0039nr",
  },
  {
    slug: "acer-nitro-5",
    category: "laptope",
    brand: "Acer",
    name: "Acer Nitro 5 (AN515-45, GTX 1650)",
    description:
      "Laptop për lojëra me ekran 144 Hz dhe kartelë grafike GeForce GTX, për lojëra të njohura dhe punë me video.",
    price: "699.00",
    stock: 7,
    specs: {
      Procesori: "AMD Ryzen 5 5600H, 6 bërthama",
      Grafika: "NVIDIA GeForce GTX 1650, 4 GB",
      RAM: "8 GB DDR4",
      Memoria: "512 GB SSD",
      Ekrani: "15,6 inç, 1920 × 1080, 144 Hz, IPS",
    },
    specSource:
      "https://store.acer.com/en-gb/acer-nitro-5-gaming-laptop-an515-45-black-nh-qb9ek-002",
  },
  {
    slug: "iphone-15-pro",
    category: "telefona",
    brand: "Apple",
    name: "Apple iPhone 15 Pro 128 GB",
    description:
      "Telefon me trup titani, çipin A17 Pro dhe tri kamera në pjesën e pasme, me lidhje USB-C.",
    price: "899.00",
    oldPrice: "999.00",
    stock: 9,
    isFeatured: true,
    specs: {
      Ekrani: "6,1 inç OLED, 2556 × 1179, deri në 120 Hz",
      Procesori: "A17 Pro",
      Memoria: "128 GB",
      Kamera: "48 MP kryesore, 12 MP ultra e gjerë, 12 MP telefoto 3x",
      "Rezistenca ndaj ujit": "IP68",
      Pesha: "187 g",
    },
    specSource: "https://support.apple.com/en-us/111829",
  },
  {
    slug: "galaxy-s24-ultra",
    category: "telefona",
    brand: "Samsung",
    name: "Samsung Galaxy S24 Ultra 256 GB",
    description:
      "Telefon me ekran të madh, kornizë titani, kamerë 200 MP dhe lapsin S Pen të integruar.",
    price: "999.00",
    stock: 6,
    specs: {
      Ekrani: "6,8 inç, 3120 × 1440",
      Procesori: "Snapdragon 8 Gen 3",
      RAM: "12 GB",
      Memoria: "256 GB",
      Kamera: "200 MP kryesore",
      Bateria: "5000 mAh",
      Pesha: "232 g",
    },
    specSource: "https://www.samsung.com/uk/smartphones/galaxy-s24-ultra/specs/",
  },
  {
    slug: "galaxy-s23-ultra",
    category: "telefona",
    brand: "Samsung",
    name: "Samsung Galaxy S23 Ultra 512 GB, Lavender",
    description:
      "Telefon me kamerë 200 MP, ekran të rrjedhshëm deri në 120 Hz dhe vend për lapsin S Pen brenda trupit.",
    price: "849.00",
    stock: 0,
    specs: {
      Ekrani: "6,8 inç AMOLED, 1–120 Hz",
      Procesori: "Snapdragon 8 Gen 2",
      Memoria: "512 GB",
      Kamera: "200 MP kryesore",
      Bateria: "5000 mAh",
      Pesha: "234 g",
    },
    specSource:
      "https://deviceguides.vodafone.co.uk/samsung/galaxy-s23-ultra-android-13/specifications",
  },
  {
    slug: "lg-ultrafine-5k",
    category: "monitore",
    brand: "LG",
    name: "LG UltraFine 5K 27MD5KA",
    description:
      "Monitor 27 inç me rezolucion 5K dhe ngjyra të sakta, i lidhur me një kabllo të vetme Thunderbolt 3.",
    price: "949.00",
    stock: 4,
    isFeatured: true,
    specs: {
      Ekrani: "27 inç IPS, 5120 × 2880",
      Ndriçimi: "500 nit",
      Ngjyrat: "99% DCI-P3",
      Portat: "1 × Thunderbolt 3, 3 × USB-C",
      Pesha: "8,5 kg me mbajtëse",
    },
    specSource: "https://www.lg.com/uk/monitors/uhd-4k-5k/27md5ka-b",
  },
  {
    slug: "airpods-max",
    category: "kufje",
    brand: "Apple",
    name: "Apple AirPods Max (2020)",
    description:
      "Kufje mbi vesh me anulim aktiv të zhurmës dhe modalitet transparence, me trup metalik dhe jastëkë prej rrjete.",
    price: "479.00",
    stock: 5,
    isFeatured: true,
    specs: {
      Çipi: "Apple H1 në secilën anë",
      "Anulimi i zhurmës": "Aktiv, me modalitet transparence",
      Bateria: "Deri në 20 orë",
      Lidhja: "Bluetooth 5.0",
      Karikimi: "Lightning",
      Pesha: "384,8 g",
    },
    specSource: "https://support.apple.com/en-us/111858",
  },
  {
    slug: "airpods-pro-2",
    category: "kufje",
    brand: "Apple",
    name: "Apple AirPods Pro (gjenerata e 2-të)",
    description:
      "Kufje të vogla brenda veshit me anulim aktiv të zhurmës dhe kuti karikimi MagSafe.",
    price: "229.00",
    oldPrice: "269.00",
    stock: 14,
    specs: {
      Çipi: "Apple H2",
      "Anulimi i zhurmës": "Aktiv",
      Bateria: "Deri në 6 orë, deri në 30 orë me kutinë",
      Lidhja: "Bluetooth 5.3",
      "Rezistenca ndaj ujit": "IPX4",
      Pesha: "5,3 g secila",
    },
    specSource: "https://support.apple.com/en-us/111851",
  },
  {
    slug: "sony-wh-ch510",
    category: "kufje",
    brand: "Sony",
    name: "Sony WH-CH510",
    description:
      "Kufje të lehta pa kabllo me bateri që zgjat deri në 35 orë dhe karikim të shpejtë me USB-C.",
    price: "39.90",
    stock: 18,
    specs: {
      Altoparlanti: "30 mm",
      Bateria: "Deri në 35 orë",
      "Karikimi i shpejtë": "10 minuta për deri në 90 minuta muzikë",
      Lidhja: "Bluetooth 5.0",
      Pesha: "132 g",
    },
    specSource:
      "https://www.sony.ie/electronics/headband-headphones/wh-ch510/specifications",
  },
  {
    slug: "jbl-live-650btnc",
    category: "kufje",
    brand: "JBL",
    name: "JBL Live 650BTNC",
    description:
      "Kufje mbi vesh me anulim të zhurmës, komanda me prekje dhe lidhje me dy pajisje njëkohësisht.",
    price: "119.00",
    stock: 2,
    specs: {
      Altoparlanti: "40 mm",
      "Anulimi i zhurmës": "Po",
      Bateria: "Deri në 30 orë, deri në 20 orë me anulim të zhurmës",
      Lidhja: "Bluetooth ose kabllo e heqshme",
      Pesha: "260 g",
    },
    specSource:
      "https://de.jbl.com/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw291cbd34/pdfs/JBL_Live650BTNC_Spec_Sheet_German.pdf",
  },
  {
    slug: "razer-ornata-chroma",
    category: "tastiera",
    brand: "Razer",
    name: "Razer Ornata Chroma",
    description:
      "Tastierë për lojëra që bashkon ndjesinë e butë të membranës me klikimin e një tastiere mekanike.",
    price: "79.90",
    stock: 11,
    specs: {
      Butonat: "Razer Mecha-Membrane",
      Ndriçimi: "Razer Chroma RGB",
      "Frekuenca e leximit": "1000 Hz",
      Mbështetësja: "E heqshme, me magnet",
    },
    specSource: "https://mysupport.razer.com/app/answers/detail/a_id/2052",
  },
  {
    slug: "logitech-g502-hero",
    category: "maus",
    brand: "Logitech",
    name: "Logitech G502 HERO",
    description:
      "Maus me kabllo për lojëra, me 11 butona që programohen dhe sensor shumë të saktë.",
    price: "49.90",
    stock: 20,
    specs: {
      Sensori: "HERO 25K",
      Ndjeshmëria: "Deri në 25 600 DPI",
      Butonat: "11 të programueshëm",
      Lidhja: "Me kabllo USB",
    },
    specSource:
      "https://www.logitechg.com/en-us/products/gaming-mice/g502-hero-gaming-mouse.html",
  },
  {
    slug: "razer-basilisk-v3",
    category: "maus",
    brand: "Razer",
    name: "Razer Basilisk V3",
    description:
      "Maus ergonomik për lojëra me mbështetëse për gishtin e madh dhe ndriçim RGB rreth trupit.",
    price: "59.90",
    oldPrice: "69.90",
    stock: 13,
    specs: {
      Sensori: "Razer Focus+ optik",
      Ndjeshmëria: "Deri në 26 000 DPI",
      Butonat: "11 të programueshëm",
      Lidhja: "Me kabllo USB",
    },
    specSource: "https://www.razer.com/gaming-mice/razer-basilisk-v3",
  },
  {
    slug: "playstation-5",
    category: "pajisje-gaming",
    brand: "Sony",
    name: "Sony PlayStation 5 (modeli i parë, me lexues disku)",
    description:
      "Konsolë për lojëra me ngarkim shumë të shpejtë, lexues Ultra HD Blu-ray dhe kontrollerin DualSense.",
    price: "499.00",
    stock: 5,
    isFeatured: true,
    specs: {
      Procesori: "AMD Zen 2, 8 bërthama",
      Grafika: "AMD RDNA 2, 10,28 TFLOPS",
      RAM: "16 GB GDDR6",
      Memoria: "825 GB SSD",
      Disku: "Ultra HD Blu-ray",
      Pesha: "4,5 kg",
    },
    specSource: "https://en.wikipedia.org/wiki/PlayStation_5",
  },
  {
    slug: "logitech-g923",
    category: "pajisje-gaming",
    brand: "Logitech",
    name: "Logitech G923 për PlayStation dhe PC",
    description:
      "Timon me pedale për lojëra garash, me forcë kundërvepruese TRUEFORCE që përcjell rrugën dhe motorin.",
    price: "299.00",
    stock: 3,
    specs: {
      Rrotullimi: "900 gradë",
      "Forca kundërvepruese": "TRUEFORCE, me dy motorë",
      Përputhshmëria: "PS5, PS4 dhe Windows",
      "Pesha e timonit": "2,25 kg pa kabllo",
    },
    specSource:
      "https://www.logitechg.com/en-sa/products/driving/g923-trueforce-sim-racing-wheel.html",
  },
  {
    slug: "rog-xbox-ally-x",
    category: "pajisje-gaming",
    brand: "ASUS",
    name: "ASUS ROG Xbox Ally X",
    description:
      "Konsolë dore me Windows, ekran 120 Hz dhe bateri të madhe, për lojëra PC kudo që je.",
    price: "899.00",
    stock: 4,
    isFeatured: true,
    specs: {
      Procesori: "AMD Ryzen AI Z2 Extreme, 8 bërthama",
      RAM: "24 GB LPDDR5X",
      Memoria: "1 TB SSD",
      Ekrani: "7 inç me prekje, 1920 × 1080, 120 Hz",
      Bateria: "80 Wh",
      Pesha: "715 g",
    },
    specSource:
      "https://rog.asus.com/gaming-handhelds/rog-ally/rog-xbox-ally-x-2025/spec/",
  },
  {
    slug: "apple-airtag",
    category: "aksesore",
    brand: "Apple",
    name: "Apple AirTag (gjenerata e 1-rë)",
    description:
      "Pajisje e vogël që ndihmon të gjesh çelësat ose çantën përmes aplikacionit Find My në iPhone.",
    price: "34.90",
    stock: 25,
    specs: {
      Çipi: "Apple U1",
      Bateria: "CR2032, e ndërrueshme",
      "Rezistenca ndaj ujit": "IP67",
      Përmasat: "31,9 × 8 mm",
      Pesha: "11 g",
    },
    specSource: "https://support.apple.com/en-us/111847",
  },
  {
    slug: "jbl-go-2",
    category: "aksesore",
    brand: "JBL",
    name: "JBL GO 2",
    description:
      "Altoparlant xhepi pa kabllo, i papërshkueshëm nga uji, për muzikë në plazh, park ose shtëpi.",
    price: "29.90",
    stock: 16,
    specs: {
      Fuqia: "3,1 W",
      Bateria: "Deri në 5 orë",
      Lidhja: "Bluetooth 4.1",
      "Rezistenca ndaj ujit": "IPX7",
      Pesha: "184 g",
    },
    specSource:
      "https://ch.jbl.com/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw28f379bc/pdfs/JBL_GO2_Spec_Sheet_English.pdf",
  },
  {
    slug: "apple-watch-ultra-2",
    category: "pajisje-smart",
    brand: "Apple",
    name: "Apple Watch Ultra 2",
    description:
      "Orë e mençur me kuti titani dhe ekran shumë të ndritshëm, për sport, not dhe aktivitete në natyrë.",
    price: "749.00",
    stock: 4,
    specs: {
      Kutia: "49 mm, titan",
      Ekrani: "OLED gjithmonë i ndezur, deri në 3000 nit",
      Çipi: "Apple S9",
      Bateria: "Deri në 36 orë",
      "Rezistenca ndaj ujit": "100 m",
      Pesha: "61,4 g",
    },
    specSource: "https://support.apple.com/en-us/111832",
  },
  {
    slug: "homepod-mini",
    category: "pajisje-smart",
    brand: "Apple",
    name: "Apple HomePod mini",
    description:
      "Altoparlant i mençur me tingull në të gjitha drejtimet dhe komandim të pajisjeve të shtëpisë me zë.",
    price: "99.00",
    stock: 10,
    specs: {
      Audio: "Altoparlant me gamë të plotë, dy radiatorë pasivë",
      Mikrofonat: "4",
      Lidhja: "Wi-Fi, Bluetooth 5.0, Thread",
      Përmasat: "84,3 × 97,9 mm",
      Pesha: "345 g",
    },
    specSource: "https://support.apple.com/en-us/111914",
  },
  {
    slug: "corsair-vengeance-rgb-ddr5",
    category: "komponente-pc",
    brand: "Corsair",
    name: "Corsair Vengeance RGB DDR5 32 GB (2 × 16 GB) 6000 MT/s",
    description:
      "Komplet memorieje DDR5 në ngjyrë të bardhë me ndriçim RGB, për kompjuterë të rinj për lojëra dhe punë.",
    price: "129.00",
    stock: 12,
    specs: {
      Kapaciteti: "32 GB (2 × 16 GB)",
      Shpejtësia: "6000 MT/s",
      Vonesat: "36-36-36-76",
      Tensioni: "1,35 V",
      "Kodi i modelit": "CMH32GX5M2D6000C36W",
    },
    specSource:
      "https://www.tomshardware.com/reviews/corsair-vengeance-rgb-ddr5-6000-c30-review",
  },
  {
    slug: "msi-rtx-2080-gaming-x-trio",
    category: "komponente-pc",
    brand: "MSI",
    name: "MSI GeForce RTX 2080 Gaming X Trio 8 GB",
    description:
      "Kartelë grafike me tre ventilatorë dhe mbështetje për ray tracing, për lojëra me cilësi të lartë.",
    price: "399.00",
    stock: 2,
    specs: {
      Memoria: "8 GB GDDR6, 256-bit",
      "Frekuenca Boost": "1860 MHz",
      Daljet: "3 × DisplayPort 1.4a, 1 × HDMI 2.0b, USB-C",
      Përmasat: "327 × 140 × 55,6 mm",
      "Furnizuesi i rekomanduar": "650 W",
    },
    specSource:
      "https://www.msi.com/Graphics-card/GeForce-RTX-2080-GAMING-X-TRIO/Specification",
  },
];

export const productImagePath = (slug: string) => `/produktet-foto/${slug}.webp`;

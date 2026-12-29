export const site = {
  name: "LemboTech",
  slogan: "Teknologjia, më afër teje.",
  description:
    "Dyqan online për laptopë, telefona, kufje dhe pajisje elektronike në Kosovë. Projekt demonstrues universitar.",
  demoNotice:
    "Projekt demonstrues universitar. Çmimet, stoku dhe porositë janë të simuluara dhe nuk kryhen pagesa.",
  language: "sq",
  // Chromium has no Albanian number data, so "sq-XK" would render differently in the
  // browser than on the server. German rules give the usual 1.299,90 €.
  numberLocale: "de-DE",
  currency: "EUR",
} as const;

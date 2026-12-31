/** Maße B × T × H in Metern, Drehpunkt unten mittig. Nur fehlende Modelle. */
export const neu: readonly (readonly [string,readonly [number,number,number],string])[] = [
  ["postfachwand",[2.45,0.75,1.5],"Zweiseitiges Eichenpult. Südseite 6 × 4 schräge Brieffächer mit Messingzahlen und einem verstopften Fach, Nordseite Sortierklappen. Oben mittig 60 cm frei für A01."],
  ["postsackbank",[2.05,0.86,1],"Rollbank mit zwei festgeschnallten Leinensäcken, vier Eisenrädern und Abrieb vom Brückengeländer. Ebene Mitte für A03."],
  ["briefwaage",[0.3,0.24,0.31],"Messingwaage, flache Briefmulde, Skala mit rotem Strich und Gegengewicht links."],
  ["loeschwiege",[0.16,0.09,0.08],"Halbrundes Löschholz mit rotem Löschpapier, Griff aus schwarzem Bakelit."],
  ["laufspur",[0.63,1.05,0.002],"Flaches Paar versetzter, zur Spitze verblassender nasser Sohlenabdrücke. Schmale Nägel an der Ferse, kein deckendes Rechteck."],
  ["revisionsdeckel",[0.46,0.46,0.008],"Bündiger Bodenrevisionsdeckel der Rückluft. Geschwärztes Messinggitter mit vier Schrauben und einer umgebogenen Lamelle."],
  ["rosette",[0.32,0.32,0.025],"Bündige runde Abluftöffnung an der Decke. Dunkle Lamellen, zwei angesetzte Kalkringe und ein roter Wollfaden."],
  ["deckennaht",[0.82,0.16,0.035],"Eingelassene Abdeckung einer Stromleitung an der Decke. Zwei angeschraubte Porzellanschellen, abblätternder Kalk, seitlich Gewebekabel."],
];
export const wunschliste: ReadonlySet<string> = new Set(neu.map(t=>t[0]));
export const massiv: ReadonlySet<string> = new Set(["postfachwand","postsackbank"]);

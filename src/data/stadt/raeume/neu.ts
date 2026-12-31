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
  ["kinoblock",[3.24,0.56,1],"Sechs rote Klappsessel, in Frontansicht von rechts nach links 1–6, schmale Messingösen. Sitzflächen halb offen, Lehnen bis 1 m mit breitem oberem Holzrand."],
  ["kinopaar",[3.24,0.56,1],"Zweiter Sechserblock 7–12. Plätze 11 und 12 unten, am Rand von 12 ein Programmhalter auf 1 m für A10."],
  ["bogenlampe",[0.72,1.14,1.82],"35-mm-Projektor auf Gussfuß mit Kohlebogenkasten, Blechspulen und einem gerissenen Streifen im Bildfenster."],
  ["samtrahmen",[4.4,0.15,2.52],"Weinrote seitliche Vorhangfalten und goldener Saum oben. Offene Mitte für das vorhandene Vorfilmbild. Rückkante genau auf Wand."],
  ["kartenrolle",[0.22,0.15,0.18],"Kartenrolle im schiefen Blechhalter. Zwei abgerissene Eintrittskarten am Zahnrand."],
  ["tabakvitrine",[2.45,0.84,2],"Walnussvitrine mit gewelltem Glas, vorn Pfeifenköpfe auf Samt, unten leere Banderolen. Flache Oberseite für A07."],
  ["zigarrenschneider",[0.24,0.12,0.15],"Auf Holz geschraubte Messingklinge mit zwei Öffnungen, abgebrochene Spitze im Auffangfach."],
  ["pfeifenbrett",[0.84,0.12,0.34],"Sieben Porzellanpfeifen in einem Hartholzbrett. In der letzten Mulde liegen graue Aschereste."],
  ["solebecken",[1.8,5.5,0.85],"Eingefasstes Tauchbecken. Dunkle Sole 12 cm unter dem Rand, grüne Kleinfliesen, Einstiegskerben und zwei Bronzebügel am Kopfende."],
  ["zeitpult",[1.4,0.74,1.5],"Geweißtes Brett auf zwei Böcken. Verchromte Aufnahme für Stoppuhr C08. Rostfahne am abgerissenen Zugseil."],
  ["badekappen",[0.64,0.21,0.19],"Fünf umgestülpte, fortlaufend nummerierte Stoffbadekappen, eine trägt von Hand nachgestickte 114."],
  ["sitzinsel",[3.4,1.05,1],"Zwei Reihen Rücken an Rücken, grün lackierte Eschenlatten, gusseiserne Armlehnen. Unter der letzten Bank eine geflickte Aktentasche."],
  ["fahrkartenschrank",[1.18,0.54,1.95],"Schrank mit 48 schmalen Fahrkartenstapeln und schwarzer Kurbel, eine Klappe hängt offen."],
  ["lochzange",[0.22,0.09,0.04],"Entwerterzange mit rotem Griff, dazwischen ein gelochter Schnipsel."],
  ["abfahrtstafel",[1.8,0.12,0.66],"Klapptafel aus schwarzen Lamellen mit drei Zielen. Die letzte Zeile ist halb auf DAHEIM gedreht."],
  ["hoerbank",[1.12,2.52,1],"Zwei Sitzreihen mit Rückenlehne und nach Westen offenem Lautsprecher auf der Abschlussleiste. Blech über E07 eingedrückt."],
];
export const wunschliste: ReadonlySet<string> = new Set(neu.map(t=>t[0]));
export const massiv: ReadonlySet<string> = new Set(["postfachwand","postsackbank","kinoblock","kinopaar","bogenlampe","tabakvitrine","solebecken","zeitpult","sitzinsel","fahrkartenschrank","hoerbank"]);

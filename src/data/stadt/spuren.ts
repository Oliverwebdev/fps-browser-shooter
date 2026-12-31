import type { stadt, Etage, Seite } from './plan'

type Haus = typeof stadt.haeuser[number][0]
// x,n absolut, Etage wie im Plan, Höhe über Etagenboden. Seite zeigt
// vom Motiv zum Betrachter. Wand = Rückseite bündig an der Innenfläche,
// Auflage = Standfuß auf vorhandenem Körper, Boden = flaches Detail.
// Keine neuen Kollisionskörper. Der Satz ist Regie, kein HUD-Text.
// Nur die mit »…« markierte Schrift ist am Objekt zu lesen.
export type Spur = readonly [haus:Haus, motiv:string, x:number, n:number,
  etage:Etage, hoehe:number, front:Seite, montage:'Wand'|'Auflage'|'Boden', satz:string]

export const spuren = [
  ['Postamt','Sortierfächer',52,8,0,1.5,'N','Auflage','Aus jedem Fach ragt derselbe ungeöffnete Brief an die Betriebsleitung.'],
  ['Postamt','Stempelkissen',45.5,4.5,0,1.4,'N','Wand','An der Leine über dem Kissen hängen acht Abdrücke von »Empfänger schläft«, jeder rot durchgestrichen.'],
  ['Postamt','Geplatzter Sack',52,14,1,1,'S','Auflage','Unter der gerissenen Naht kommen lauter kleine Messingschlüssel zum Vorschein.'],

  ['Hotel Morgen','Schlüsselbrett',79,4.5,0,1.6,'N','Wand','Ein einziger Schlüssel hängt am Brett und trägt statt einer Zimmernummer das Wort »DAHEIM«.'],
  ['Hotel Morgen','Reisetasche',75,9,1,0.72,'N','Auflage','Zwischen sauber gefalteten Hemden steckt ein nasses Paar Arbeitsschuhe in einer aufgerissenen Tasche.'],
  ['Hotel Morgen','Nahtprobe',73,17.5,1,1.5,'S','Wand','Drei weiße Kreuzstiche halten den abgerissenen Ärmel eines dunklen Mantels zusammen.'],

  ['Tabakladen','Zigarettenschachtel',49.95,36,0,2,'O','Auflage','Jede Zigarette ist mit dem Vornamen einer anderen Person beschriftet.'],
  ['Tabakladen','Zeitungsausschnitt',54.5,36,0,1.5,'W','Wand','Unter »Freie Sicht auf den See« hat jemand die Staumauer aus dem Urlaubsbild geschnitten.'],

  ['Lichtspielhaus','Vorfilm',74,42.5,0,2,'S','Wand','Bei Netzstrom läuft eine stumme Schleife, in der Marta einem Mann den Kragen richtet und beide denselben Zug verpassen.'],
  ['Lichtspielhaus','Zwei Karten',78,35,0,1,'S','Auflage','Auf dem Sitz liegen zwei Karten für dieselbe Vorstellung mit 38 Jahren Abstand.'],
  ['Lichtspielhaus','Lichtspur',81,28.5,0,2.5,'N','Wand','Aus dem Projektorfenster flackert Licht im Takt der schadhaften Klebestelle des Vorfilms.'],

  ['Wiegehäuschen','Waagscheibe',4.5,6,0,1.5,'O','Wand','Ein geknickter Zeiger steckt hinter dem handgemalten roten Strich bei »Leerfahrt«.'],
  ['Wiegehäuschen','Wiegezettel',8,3.5,0,1.5,'N','Wand','Der letzte Zettel nennt als Ladung »Heimfahrer« und als Gewicht null.'],

  ['Kokslager','Pausenbrote',12,17.5,0,1.5,'N','Wand','Drei Brotdosen stehen weit über der Reichweite der schwarzen Rattenpfoten.'],
  ['Kokslager','Wandzeichnung',4.5,24,0,1.5,'O','Wand','Ein Heizer hat den Weg von der Kohlenstiege bis zum Bad mit Kohle an die Wand gezeichnet.'],

  ['Spulenhalle','Handschuh',28.05,22,0,2,'W','Auflage','Der lange Faden aus einem leeren Handschuh wickelt sich um die stehende Welle.'],
  ['Spulenhalle','Drahtkalender',25.5,26,0,1.5,'O','Wand','Ein Ring aus Kupferdraht verbindet jeden Sonntag des Monats mit dem folgenden Montag.'],

  ['Kraftwerk','Wartungstafel',7,66.5,0,2,'S','Wand','Über »Schlafsaal« liegt auf dem Schaltbild ein zweiter Stromkreis aus blankem Draht.'],
  ['Kraftwerk','Schutzbrille',15.5,52,-1,1.5,'W','Wand','In einem Glas der abgelegten Schutzbrille ist ein sternförmiger Riss.'],
  ['Kraftwerk','Kreideschrift',4.5,61,-1,1.5,'O','Wand','Eine breite Hand hat unter »Luft aus« einen Pfeil zurück zum Luftschacht gezogen.'],

  ['Leitstand','Telefonhörer',30,46,0,1,'S','Auflage','Die Schnur ist um den roten Knopf gewickelt und der Hörer tickt nach dem Einschalten.'],
  ['Leitstand','Schichtplan',33,51.5,0,1.5,'S','Wand','Der Name »Lene Auer« ist am selben Tag in Frühdienst, Spätdienst und Nachtdienst eingetragen.'],

  ['Aschehaus','Abdrücke',28,68,0,0,'S','Boden','Zwei helle Fußspuren enden vor einem Paar dunkler Abdrücke von Knien.'],
  ['Aschehaus','Ofenklappe',34,61.5,0,1,'N','Wand','Aus der kalten Klappe ragt die unversehrte Ecke einer Personalakte.'],

  ['Trinkhalle','Emaillebecher',98,21,0,1.5,'N','Auflage','Der Rand des einzigen Bechers mit Lippenstift ist mit einem weißen Faden umwickelt.'],
  ['Trinkhalle','Dosiertabelle',94.5,25,0,1.5,'O','Wand','Neben »Täglich ein Glas« kleben drei weitere nummerierte Marken über der gedruckten Dosis.'],

  ['Wäschehaus','Manschette',119,21.95,0,2,'N','Auflage','Aus der Mangel hängt ein Stück gestreifter Stoff mit einem angenähten Ersatzknopf.'],
  ['Wäschehaus','Wäscheliste',121,28.5,0,1.5,'S','Wand','Die letzte Lieferung umfasst 612 Bettlaken und kein einziges Kopfkissen.'],

  ['Saal der Quellen','Bohrung',99.95,45,0,2,'O','Auflage','Ein blankes Messingröhrchen führt im Gipsmodell vom Werk zurück in die Quelle.'],
  ['Saal der Quellen','Kurplakat',100,39.5,0,1.5,'N','Wand','Auf »Schlafen wie vor der ersten Schicht« sind die Augen der Frau nachträglich geöffnet worden.'],

  ['Volksbad','Badeordnung',125.5,48,0,1.5,'W','Wand','Unter dem letzten Gebot hängt eine Reihe nummerierter, unbenutzter Badekappen.'],
  ['Volksbad','Stoppuhr',119,49,1,1.5,'S','Auflage','Die Uhr auf dem Brett läuft bei Strom immer wieder bis 1:14 und springt zurück.'],
  ['Volksbad','Wasserlinie',125.5,50,1,1,'W','Wand','Eine alte braune Hochwasserkante zieht sich bis über die Galerie.'],

  ['Atemkur','Lungenschreiber',92.5,67,0,1.5,'O','Wand','Zwei getrennte Federn haben genau dieselbe Atemkurve gezeichnet.'],
  ['Atemkur','Schlauchpaar',101,61.5,0,1.5,'N','Wand','Die Gummischläuche zweier Masken verschwinden hinter derselben lose eingehängten Fliese.'],

  ['Salzlager','Salzglas',118,64.95,0,2,'N','Auflage','Im Salzglas liegt ein Ehering, an dessen Innenseite Kupfer grün anläuft.'],
  ['Salzlager','Stiefelspuren',115,65,0,0,'O','Boden','Die weiße Spur eines einzelnen Stiefels wiederholt sich mit immer kürzeren Abständen.'],

  ['Fischauktion','Nummerntafel',51,68.5,0,2,'S','Wand','Die Klappzahlen springen bei Netzstrom auf »114« und niemand bietet.'],
  ['Fischauktion','Waagschale',50,65.5,0,1,'S','Auflage','Auf dem Eis liegen kleine beschlagene Schlüssel statt Fischen.'],

  ['Marktamt','Durchschreibesatz',77,65,0,1.5,'W','Auflage','Die Unterschrift »R. Veldern« ist noch fünf Blätter unter dem abgerissenen Auftrag zu lesen.'],
  ['Marktamt','Stadtplan',73,60.5,0,1.5,'N','Wand','Die Fluchtpfeile auf dem alten Stadtplan zeigen alle zum Wehr hinauf.'],
] as const satisfies readonly Spur[]

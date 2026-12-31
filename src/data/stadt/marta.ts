import {stadt, type Rect} from './plan';
import {fundumfang} from './fahrt';

// Weltmeter. Mitte x,n, Unterkante ab Etagenboden, Breite entlang der
// Front, Tiefe senkrecht dazu. 90° schaut nach Osten, 0° nach Süden.
// Reine Ausstattung, keine neuen Laufhindernisse. Nischen nur im Bild
// ausschneiden, bei 01 auch Schüsse hineinlassen, die Schwelle sperrt Spieler.
export const marta = {
  etage:-1, boden:-4, raum:'Schleuse 1',
  nischen:{
    ausgabe:[-70.6,52.9,-68,55.1], spind:[-64.48,63,-63.52,63.56]
  } satisfies Record<string,Rect>,
  // Einmalige lokale Freigabe am Zuggriff, auch zwischen Schichten.
  // Vorher sitzt Marta sichtbar hinter dem Gitter. Kein Zufallsplatz.
  griff:{x:-67.91,n:55.36,h:1.26,weite:1.8,blick:'W',
    de:'Ausgabe 01 öffnen',en:'Open hatch 01'},
  person:{id:'01A',name:'Marta Senn',bio:0,marke:114,
    sitz:[-70.06,54],austritt:[-67.3,54],seite:'O',art:'tuer',
    wand:stadt.schleuse.ausgaben[0],breite:2.2,tiefe:2.3},
  // Bei bestätigter Öffnung genau einmal uhr01:true an schritt geben.
  // Figur erst nach freier Schwelle freigeben. Bei voller Horde warten,
  // niemals auf den Spieler setzen. Keine Marken oder Fortschritt fürs Öffnen.
  ablauf:{hz:60,gitter:[0,54],aufstehen:[18,78],haken:[18,126],
    spind:[66,102],fruehesterAustritt:126,freiraum:1.5},
  funde:{F13:'Drei Fäden im Abdruck des Mantels',F14:'Durchschlag unter den Stiefeln',
    G02:'Flicken mit drei Löchern'},
  umfang:fundumfang(true,true)
} as const;

// [Modell,x,n,Etage,Grad,Unterkante,Breite,Höhe,Tiefe,Material,optional Bewegung dx,dn,dh]
// Kette 114 um den Hub kürzen. Nähbrett als Einlage im Zuschnitt. Gitter rollt oben ein.
// Verdeckte Unterteile des Gitters oberhalb 2,42 m abschneiden.
type Teil=readonly [string,number,number,-1|1,0|90,number,number,number,number,string,
  (readonly [number,number,number])?];
export const teile114=[
  ['Sitzbank',-70.23,54,-1,90,0,1.52,.46,.54,'Buche'],
  ['Kaffeebecher mit Haut',-70.15,54.59,-1,90,.46,.09,.11,.09,'Emaille'],
  ['Stechuhr 01',-67.93,55.36,-1,90,1.48,.36,.53,.14,'Gusseisen'],
  ['Zuggriff',-67.91,55.36,-1,90,1.17,.16,.18,.16,'Messing'],
  ['Gitter',-68.06,54,-1,90,0,2.2,2.42,.06,'Stahl',[0,0,2.42]],
  ['Ausgabe 01',-67.96,54,-1,90,2.48,1.4,.31,.08,'Elfenbein'],
  ['Schiene',-67.86,57,-1,90,3.18,2.74,.12,.24,'Stahl'],
  ['Kette 113',-67.86,56.12,-1,90,1.82,.04,1.36,.04,'Stahl'],
  ['Mantel 113',-67.86,56.12,-1,90,.61,.53,1.21,.19,'Filz'],
  ['Kette 115',-67.86,57.88,-1,90,1.82,.04,1.36,.04,'Stahl'],
  ['Mantel 115',-67.86,57.88,-1,90,.61,.53,1.21,.19,'Loden'],
  ['Kette 114 einziehen',-67.86,57,-1,90,1.82,.04,1.36,.04,'Stahl',[0,0,1.17]],
  ['Leerer Haken 114',-67.86,57,-1,90,1.55,.18,.27,.12,'Messing',[0,0,1.17]],
  ['Lochmarke 114',-67.79,57,-1,90,1.72,.14,.1,.01,'Emaille',[0,0,1.17]],
  ...[56.96,57,57.04].map((n):Teil=>['Eisfaden',-67.989,n,-1,90,1.43,.006,.14,.006,'Weiß']),
  ['Spindrücken',-64,63.53,-1,0,0,.96,2.2,.06,'Grüngrau'],
  ['Hutfach',-64,63.27,-1,0,1.86,.94,.04,.48,'Stahl'],
  ['Stiefelrost',-64,63.27,-1,0,.21,.94,.04,.48,'Stahl'],
  ['Stiefel L',-64.14,63.25,-1,0,.25,.16,.37,.31,'Leder'],
  ['Stiefel R',-63.89,63.23,-1,0,.25,.16,.34,.31,'Leder'],
  ['Durchschlag unter den Sohlen',-64,63.09,-1,0,.25,.32,.003,.17,'Blaupapier'],
  ['Klammer für Zweitblatt F14',-64,63.02,-1,0,1.65,.19,.04,.03,'Federstahl'],
  ['Schiebetür 114',-64,62.96,-1,0,0,.98,2.2,.04,'Grüngrau',[1,0,0]],
  ['Spindnummer 114',-64,62.925,-1,0,1.91,.26,.12,.02,'Emaille',[1,0,0]],
  ['Nähbrett G02',152,23.5,1,0,.95,.68,.05,.42,'Buche'],
  ['Scherenhälfte',151.75,23.5,1,0,1,.05,.02,.21,'Stahl']
] as const satisfies readonly Teil[];

import type { Ort } from './plan'

// Ein Satz = ein räumlich zusammenhängendes Motiv. Dichte pro 10 m
// Wand/Bordstein, pro Tür oder pro 100 m² Hof. Der zweite Wert ist
// die harte Obergrenze pro Segment (10 m, eine Tür, 100 m²).
export const zonen = ['Wand','Bordstein','Tür','Hof'] as const
export type Zone = typeof zonen[number]
export type Gebiet = Ort|'Keller'|'Unterführung'|'Schleuse'
export type Besatz = readonly [dichte:number,limit:number,motive:readonly string[]]
export const kleinzeug:Record<Gebiet,Record<Zone,Besatz>> = {
 A:{
  Wand:[1.6,3,['Zustellklappe mit Filz','alte Hausnummer im Putz','abgerissener Kinostreifen']],
  Bordstein:[2.2,4,['gelbe Lacksplitter vom Bus','feuchtes Zeitungspaket','geknickte Entwerterstreifen']],
  Tür:[.75,1,['abgewetzte Messingtrittplatte','Zugluftrolle','vergilbter Zimmerplan']],
  Hof:[3,5,['umgekippter Briefkorb','Paketschnur mit Wachsklecks','zwei Kofferradspuren']]
 },
 B:{
  Wand:[1.3,2,['Kreidepegel im Ruß','Erdungsband','Flansch mit weißem Kalkrand']],
  Bordstein:[2.8,4,['Koksgrus im Rinnstein','ausgeglühter Draht','angerostete Radspur']],
  Tür:[.8,1,['Schürhakenhalter','verkohlte Handschuhabdrücke','Nummer des Stromkreises']],
  Hof:[3.5,5,['kreisrunde Kabelspur','Schlacke mit Glaskern','verbogenes Drahtgitter']]
 },
 C:{
  Wand:[1.4,2,['Salzfahne unter Fallrohr','Skala des Wasserstands','leerer Handtuchhalter']],
  Bordstein:[1.7,3,['nasser Badeschuh','vereister Ablauf','abgebrochene grüne Fliese']],
  Tür:[.7,1,['Holzrost','schwarzer Wischbogen','Messinghalter für Handtücher']],
  Hof:[2.5,4,['verwehte Waschzettel','kalte Seifenhaut','Tropfenfeld unter Leine']]
 },
 D:{
  Wand:[1.9,3,['Auktionskreide','stumpfer Haken','abgerissenes Losblatt']],
  Bordstein:[3.2,5,['Schuppen im Eis','Flechtspan','zersplitterte Transportplombe']],
  Tür:[.65,1,['abgetretener Gummistreifen','unleserlicher Tagespreis','leere Klammer']],
  Hof:[4,6,['Schmelzwasserrinne','rechteckiger Kistenabdruck','zerdrückte Papiertüte']]
 },
 E:{
  Wand:[1.1,2,['Gleiswechselanzeige ohne Zahlen','Bremsstaub unter Lüfter','Gepäcknetz']],
  Bordstein:[2.4,4,['Schmierfettspirale','abgerissener Koffergriff','Lochreste der Fahrkarten']],
  Tür:[.8,1,['eingekerbter Türanschlag','ausgebleichter Wagenplan','Schlagkante aus Stahl']],
  Hof:[2.8,4,['Kofferschleifspur','abgelöste Radkappe','verbogener Kistenwinkel']]
 },
 F:{
  Wand:[.9,2,['heller Bohrstaub','Vermessungswinkel','rostige Seilöse']],
  Bordstein:[2.9,4,['Schieferfächer','gebrochener Bohrkopf','Eis um einen Bolzen']],
  Tür:[.65,1,['Korbnummer','Wetzspur eines Karabiners','weiße Staubkante']],
  Hof:[3.6,5,['abgesprengte Schichten','Schneefleck mit Seilschatten','verdrillter Seilrest']]
 },
 G:{
  Wand:[1.8,3,['ausgebleichte Schnittschablone','Garnhaken','Stoffmuster unter Glas']],
  Bordstein:[2.5,4,['nasser Stoffsaum','flache Garnspule','versickertes Indigo']],
  Tür:[.75,1,['Maßband am Rahmen','Filzstreifen an der Schwelle','ausgerissene Gardinenöse']],
  Hof:[3.4,5,['Kreideumriss eines Mantels','Falten im gefrorenen Leinen','Pfütze unter Wäscheleine']]
 },
 // Unter Tage übernimmt der Rand des Entwässerungskanals die Bordsteinrolle.
 Keller:{
  Wand:[2,3,['Isolator aus Keramik','dunkle Kondensspur','Kabelschelle']],
  Bordstein:[1.5,3,['verlorene Schraube','Kupferspan','Flusen im Ablauf']],
  Tür:[.9,1,['Erdungsbrücke','Gummidichtung']],
  Hof:[2,3,['Öl unter Verteiler','Handwagenabdruck','Rostrand eines Eimers']]
 },
 Unterführung:{
  Wand:[1.5,3,['Kachelbruch','verblasste Wagenklasse','leerer Planrahmen']],
  Bordstein:[2,3,['Kohleabrieb','kalter Kaffeefleck','Ecke eines Gepäckscheins']],
  Tür:[.65,1,['Trittblech mit Rillen','Schramme eines Handwagens']],
  Hof:[2,3,['Räderbogen','verbogener Schirm','Salzwasser aus Koffern']]
 },
 Schleuse:{
  Wand:[1.2,2,['leere Spindöse','Kettenabrieb','Abdruck einer fehlenden Marke']],
  Bordstein:[1.6,3,['lose Unterlegscheibe','schwarzer Gummisplitter','Wasserrand']],
  Tür:[.8,1,['Prüfsiegelrest','Kreidestrich der letzten Inspektion']],
  Hof:[2.4,4,['Schuhpaar im Staub','Dichtung im Abfluss','verlorene Schutzkappe']]
 }
}

export const streuung = {
  // Vor dem Platzieren testen. Verworfenes nicht in die freie Spur schieben.
  abstand:{fund:1.2,kauf:1.5,quelle:1.5,treppe:1,tordurchgang:1.5,tuerMitte:1},
  hoeheBodenMax:.12, wandTiefeMax:.09, obereWandkante:2.8,
  sichtbarBis:24, ausblendenAb:18, satzTeileMax:4, radius:.45,
  // Kein neuer Collider, kein einzeln schattenwerfendes Kleinteil.
  budget:{normal:180,niedrig:64}, zellenmeter:10
} as const

// 'ort' ist eine dauerhaft gespeicherte Segmentnummer, niemals der
// Ladeindex. Dezimalreste werden reproduzierbar auf- oder abgerundet.
export function besatz(gebiet:Gebiet,zone:Zone,ort:number,laengeOderFlaeche:number):readonly string[]{
 const [dichte,limit,motive]=kleinzeug[gebiet][zone]
 const einheit=zone==='Tür'?1:zone==='Hof'?100:10
 if(!Number.isFinite(laengeOderFlaeche)||laengeOderFlaeche<=0)return []
 let seed=ort|0
 for(const c of gebiet+zone)seed=Math.imul(seed^c.charCodeAt(0),16777619)
 const zufall=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const anzahl=Math.min(limit,Math.floor(dichte*Math.min(1,laengeOderFlaeche/einheit)+zufall()))
 const liste:string[]=[]
 for(let i=0;i<anzahl;i++){
  const pool=motive.filter(m=>m!==liste[i-1])
  liste.push(pool[Math.floor(zufall()*pool.length)]!)
 }
 return liste
}

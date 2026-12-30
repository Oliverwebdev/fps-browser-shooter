/** Fahlsteg. Weltmeter (x Ost, n Nord), Rechteck [west,süd,ost,nord].
 * THREE: (x,h,-n). Keine Imports, Erzeuger oder Simulationszustände.
 * Die verbindlichen Bauregeln stehen in docs/stadt.md. */
export type Rect = readonly [west:number,sued:number,ost:number,nord:number]
export type Ort = 'A'|'B'|'C'|'D'|'E'|'F'|'G'
export type Etage = -1|0|1
export type Seite = 'W'|'O'|'S'|'N'
export type Punkt = readonly [x:number,n:number,ebene:Etage]
type Achse = 'x'|'n'
export const stadt = {
  name:'Fahlsteg', raster:0.5, welt:[-96,0,224,320], abschnitt:[-96,0,224,128], etappen:[['ABCD',[0,0,128,80]],['ABCDE',[0,0,128,128]],['ABCDEFG',[-96,0,224,128]]],
  ebenen:[{id:-1,h:-4},{id:0,h:0},{id:1,h:4}], wand:0.5, decke:0.5,
  start:[[64,21,0],[62,21,0],[66,21,0],[64,19,0]], blick:[64,294,100],
  mauer:{sockel:[-12,294,140,302],hoehe:112,fenster:[34,18],erstes:[-2,294,32],abstand:[4,4],fenstermass:[3.4,2.1]},
  bezirke:[
    ['A','Talpost',[40,0,88,48],'Postgelb','Briefträger, Reisende'],
    ['B','Kohlenstiege',[0,0,40,80],'Kupferrot','Heizer, Wicklerinnen'],
    ['C','Solebad',[88,0,128,80],'Eisgrün','Bademeister, Kurgäste'],
    ['D','Flutmarkt',[40,48,88,80],'Zinnober','Marktfrauen, Fischträger'],
    ['E','Gleisviertel',[0,80,128,128],'Kobaltblau','Rangierer, Schlafwagendienst'],
    ['F','Schieferbruch',[-96,0,0,128],'Rostrot','Sprengmeister, Bohrkolonne'],
    ['G','Näherviertel',[128,0,224,128],'Flieder','Schneiderinnen, Färber']
  ],
  // Nur Umrisse. Diese Felder sind im ersten Bau kein begehbarer Boden.
  umrisse:[

    ['H','Seilerei',[-96,128,0,208]],['I','Personalamt',[0,128,72,208]],
    ['J','Kinderkurheim',[72,128,144,208]],['K','Wohnriegel 6',[144,128,224,208]],
    ['L','Lungenwerk',[-96,208,0,264]],['M','Wehrhafen',[0,208,144,264]],
    ['N','Funkgrat',[144,208,224,264]],['O','Absetzbecken',[-96,264,-12,320]],
    ['P','Nachtspeicher',[-12,264,140,320]],['Q','Lawinengalerie',[140,264,224,320]]
  ],
  tiefbau:[['Schleuse 1',[-77,40,-39,70],-1],['Schlafregister',[8,152,55,180],-1]],
  // Alte Schleuse als Innenausbau in F, Ursprung x/n/Höhe. Luftrechtecke
  // sind die begehbare Hülle in absoluten Metern. Rest im Tiefbau ist fest.
  // Auf Straßenniveau max. 3.5 m lichte Kellerhöhe darunter. Die vier
  // alten Ausgaben separat einpassen, kein altes Außenmauerwerk importieren.
  schleuse:{
    ursprung:[-68,51,-4],
    luft:[[-68,51,-62,63],[-54,51,-48,63],[-62,55,-54,59],
      [-62,51,-54,53],[-62,61,-54,63],[-60,49.5,-56,51],[-60,63,-56,64.5],
      [-67,43,-63,51],[-53,43,-49,51]] as readonly Rect[],
    // Äußere Treppenportale bleiben offen. Beide alten Nebengänge frei.
    ausgaben:[[-68,54],[-68,60],[-48,54],[-48,60]]
  },
  // id, Achse der Konstanten, Koordinate, von, bis, zwei Öffnungsmitten, Preis, Netz nötig, Bauart
  grenzen:[
    ['AB','x',40,0,48,[12,36],750,false,'Kohlenwaage'],
    ['AC','x',88,0,48,[10,34],650,false,'Badekasse'],
    ['AD','n',48,40,88,[52,76],500,true,'Marktrollos'],
    ['BD','x',40,48,80,[55,73],850,false,'Ascheschieber'],
    ['CD','x',88,48,80,[56,72],850,false,'Fluttüren'],
    ['BE','n',80,0,40,[10,31],1250,true,'Verladetore'],
    ['CE','n',80,88,128,[97,118],1050,true,'Gepäckdurchlass'],
    ['DE','n',80,40,88,[52,76],900,true,'Bahnsteigsperren'],
    ['BF','x',0,0,80,[12,36],1200,true,'Steinwaage'],
    ['CG','x',128,0,80,[10,34],1100,true,'Garnpforte'],
    ['EF','x',0,80,128,[86,101],800,true,'Schieferverlader'],
    ['EG','x',128,80,128,[86,101],800,true,'Posttunnel']
  ] satisfies readonly (readonly [string,Achse,number,number,number,readonly [number,number],number,boolean,string])[],
  grenzbau:{breite:3,hoehe:3.5,licht:3,rand:4,anschlag:1.5},
  // Oberflächen auf durchgehendem Straßenboden. Spätere überdecken frühere.
  strassen:[
    ['Bruchweg',[-88,0,-80,128],'Schiefer'],['Bremsweg',[-26,0,-18,128],'Rost'],
    ['Flöz',[-96,8,0,16],'Schotter'],['Korbplatz',[-96,32,0,40],'Beton'],
    ['Schrägaufzug',[-96,72,0,80],'Klinker'],['Steinrampe',[-96,83,0,90],'Schlacke'],
    ['Kranstraße',[-96,97,-45,105],'Schienenpflaster'],['Windhof',[-96,116,0,124],'Schotter'],
    ['Bandstraße',[134,0,142,128],'Kleinpflaster'],['Spindelgasse',[164,0,172,128],'Klinker'],
    ['Heimweg',[192,0,200,128],'Kleinpflaster'],['Spitzenweg',[128,6,224,14],'Holz'],
    ['Ballenplatz',[128,30,224,38],'Pflaster'],['Färberhof',[128,57,224,65],'Platten'],
    ['Leinenmarkt',[128,82,224,90],'Platten'],['Kleidersteg',[128,97,200,105],'Holz'],
    ['Schulweg',[128,116,224,124],'Kleinpflaster'],
    ['Postplatz',[40,18,88,27],'Kleinpflaster'],['Wehrblick',[60,0,68,80],'Schienenpflaster'],
    ['Briefgasse',[40,0,44,48],'Klinker'],['Bäderweg',[84,0,92,48],'Platten'],
    ['Kohlendamm',[17,0,23,80],'Schlacke'],['Waagenhof',[0,9,40,15],'Schotter'],
    ['Feuerwehrhof',[0,32,40,40],'Beton'],['Kesselplatz',[0,52,40,59],'Rost'],
    ['Schornsteinweg',[0,70,40,76],'Beton'],['Kurpromenade',[104,0,112,80],'Kalkstein'],
    ['Badeplatz',[88,7,128,13],'Kies'],['Wäschebleiche',[88,30,128,38],'Holz'],
    ['Quellweg',[88,53,128,59],'Fliesen'],['Bademäntel',[88,69,128,75],'Holz'],
    ['Fischmarkt',[40,51,88,59],'Pflaster'],['Marktdach',[40,69,88,77],'Pflaster'],
    ['Ankunft',[0,81,128,89],'Asphalt'],['Kofferweg',[34,89,42,128],'Klinker'],
    ['Gleishof',[42,97,86,115],'Beton'],['Abfahrt',[0,115,128,122],'Asphalt'],
    ['Expressgasse',[86,89,94,128],'Klinker']
  ],
  // Haus: ID, Außenkante, Etagen, Fassadenmaterial, Türen, Fenster.
  // Öffnung: [Etage, Wand, absolute Mitte längs Wand]. 2 m breit.
  // Fenster auf Etagen ohne explizite Fensterliste werden nicht ergänzt.
  haeuser:[
    ['Postamt',[44,4,58,18],[0,1],'Ockerputz',[[0,'N',51],[0,'W',12],[0,'O',10],[1,'O',12]],[[0,'N',47],[0,'O',15],[1,'N',51],[1,'W',9]]],
    ['Hotel Morgen',[70,4,84,18],[0,1],'Lärchenholz',[[0,'N',77],[0,'O',10],[0,'W',12],[1,'W',12]],[[0,'W',7],[0,'N',81],[1,'N',77],[1,'O',8]]],
    ['Tabakladen',[44,29,55,42],[0],'Grüne Emaille',[[0,'W',36],[0,'O',32],[0,'N',51]],[[0,'S',48],[0,'O',39]]],
    ['Lichtspielhaus',[71,28,84,43],[0],'Roter Samt',[[0,'O',34],[0,'W',39],[0,'S',77]],[[0,'N',79],[0,'W',32]]],
    ['Wiegehäuschen',[4,3,14,9],[0],'Schiefer',[[0,'N',8],[0,'O',6]],[[0,'N',12]]],
    ['Kokslager',[4,17,16,30],[0],'Backstein',[[0,'S',9],[0,'O',26],[0,'N',6]],[[0,'O',20]]],
    ['Spulenhalle',[25,16,36,29],[0],'Kupfer',[[0,'S',30],[0,'N',32],[0,'W',22]],[[0,'O',20],[0,'O',25]]],
    ['Kraftwerk',[4,44,16,67],[-1,0],'Schwarzer Klinker',[[0,'N',10],[0,'O',55],[0,'S',10]],[[0,'O',49],[0,'O',62],[0,'W',55]]],
    ['Leitstand',[25,41,36,52],[0],'Drahtglas',[[0,'S',31],[0,'W',47],[0,'N',29]],[[0,'O',46]]],
    ['Aschehaus',[24,61,36,69],[0],'Beton',[[0,'W',65],[0,'N',31],[0,'O',64]],[[0,'S',30]]],
    ['Trinkhalle',[94,15,104,28],[0],'Quarz',[[0,'S',98],[0,'N',99],[0,'W',21]],[[0,'O',19],[0,'O',24]]],
    ['Wäschehaus',[112,15,125,29],[0],'Mintputz',[[0,'S',119],[0,'N',116],[0,'W',22]],[[0,'O',24]]],
    ['Saal der Quellen',[94,39,104,51],[0],'Marmor',[[0,'S',98],[0,'O',46],[0,'N',99]],[[0,'W',43]]],
    ['Volksbad',[112,39,126,56],[0,1],'Glasbausteine',[[0,'S',119],[0,'N',119],[0,'W',47]],[[0,'W',42],[1,'W',43],[1,'W',52],[1,'N',119]]],
    ['Atemkur',[92,61,104,69],[0],'Zink',[[0,'W',65],[0,'N',97],[0,'O',65]],[[0,'S',98]]],
    ['Salzlager',[112,61,124,68],[0],'Wellblech',[[0,'S',119],[0,'N',118]],[[0,'W',65]]],
    ['Fischauktion',[44,63,56,69],[0],'Blauer Klinker',[[0,'S',52],[0,'N',48],[0,'O',65]],[[0,'W',65]]],
    ['Marktamt',[71,60,84,69],[0],'Sandstein',[[0,'S',76],[0,'W',64],[0,'N',80]],[[0,'O',65]]],
    ['Westschalter',[5,90,33,112],[0],'Messing',[[0,'S',10],[0,'S',29],[0,'O',101],[0,'N',19]],[[0,'W',100],[0,'N',10],[0,'N',28]]],
    ['Fundbüro',[44,90,57,98],[0],'Eiche',[[0,'S',52],[0,'N',48],[0,'O',94]],[[0,'W',94]]],
    ['Paketbahnhof',[71,90,86,98],[0],'Dachpappe',[[0,'S',76],[0,'N',80],[0,'W',94]],[[0,'O',94]]],
    ['Ostschalter',[94,90,123,112],[0],'Messing',[[0,'S',99],[0,'S',118],[0,'W',101],[0,'N',109]],[[0,'N',99],[0,'N',118],[0,'O',101]]],
    ['Wagenwäsche',[44,115,58,125],[0],'Stahlblech',[[0,'S',51],[0,'W',119],[0,'O',120]],[[0,'N',50]]],
    ['Speisewagen',[73,116,85,124],[0],'Weinrot',[[0,'S',79],[0,'W',120],[0,'N',78]],[[0,'O',119]]],
    ['Pförtnerloge',[-18,17,-4,30],[0],'Schiefer',[[0,'S',-9],[0,'W',23],[0,'N',-13]],[[0,'O',24]]],
    ['Korbhaus',[-72,40,-60,54],[0],'Rost',[[0,'S',-69],[0,'W',48],[0,'N',-63]],[[0,'O',46]]],
    ['Lampenstube',[-56,40,-44,54],[0],'Kupfer',[[0,'S',-47],[0,'O',46],[0,'N',-54]],[[0,'N',-48]]],
    ['Steinsäge',[-43,16,-26,32],[0],'Wellblech',[[0,'O',23],[0,'S',-35],[0,'N',-30]],[[0,'W',25]]],
    ['Brecher',[-80,60,-64,72],[0],'Eisen',[[0,'W',65],[0,'N',-72],[0,'O',67]],[[0,'S',-75]]],
    ['Seilhaus',[-45,91,-26,105],[0],'Backstein',[[0,'O',98],[0,'W',101],[0,'S',-37]],[[0,'N',-33]]],
    ['Flickerei',[143,14,164,30],[0,1],'Fliederputz',[[0,'W',21],[0,'O',24],[0,'N',154]],[[0,'S',150],[1,'N',156]]],
    ['Garnhandlung',[172,14,190,30],[0],'Glasbausteine',[[0,'W',24],[0,'O',20],[0,'N',180]],[[0,'S',177]]],
    ['Senns Küche',[172,40,189,55],[0],'Lärchenholz',[[0,'S',177],[0,'W',49],[0,'N',183]],[[0,'O',48]]],
    ['Färberei',[200,39,218,57],[0],'Klinker',[[0,'W',47],[0,'N',211],[0,'S',205]],[[0,'O',54]]],
    ['Nähschule',[142,67,164,81],[0],'Mosaik',[[0,'S',157],[0,'N',149],[0,'O',73]],[[0,'W',75]]],
    ['Konfektion',[172,66,192,82],[0],'Ziegel',[[0,'W',73],[0,'N',184],[0,'O',70]],[[0,'S',180]]],
    ['Spedition',[200,99,220,116],[0],'Kalk',[[0,'W',108],[0,'N',211],[0,'S',205]],[[0,'O',106]]]
  ] satisfies readonly (readonly [string,Rect,readonly Etage[],string,readonly (readonly [Etage,Seite,number])[],readonly (readonly [Etage,Seite,number])[]])[],
  // Zusätzliche begehbare Flächen mit geschlossenen Längsseiten
  stege:[['Briefbrücke',[58,10,70,14],1,'S','N'],['Bahnunterführung',[6,92,122,105],-1,'alle']],
  // Treppenloch, untere Ebene, Richtung bergauf. 10 Kollisionsstufen à 0.8 m Lauf / 0.4 m Höhe. Sichtbar je zwei halbe Stufen.
  stufe:{anzahl:10,lauf:0.8,anstieg:0.4,teilung:2},
  treppen:[
    ['Korbtreppe',[-66,43,-64,51],-1,'S'],['Lampentreppe',[-52,43,-50,51],-1,'S'],
    ['Garn West',[146,17,148,25],0,'N'],['Garn Ost',[159,18,161,26],0,'S'],
    ['Post West',[46,7,48,15],0,'N'],['Hotel Ost',[80,7,82,15],0,'S'],
    ['Kessel Süd',[6,46,8,54],-1,'S'],['Kessel Nord',[12,56,14,64],-1,'N'],
    ['Bad West',[114,43,116,51],0,'N'],['Bad Ost',[122,43,124,51],0,'S'],
    ['Schalter W1',[12,95,14,103],-1,'S'],['Schalter W2',[25,95,27,103],-1,'N'],
    ['Schalter O1',[100,95,102,103],-1,'S'],['Schalter O2',[114,95,116,103],-1,'N']
  ] satisfies readonly (readonly [string,Rect,-1|0,'N'|'S'])[],
  // Name, Grundriss, Ebene, Höhe über Boden. Massive Quader. Detailmodelle bleiben darin.
  koerper:[
    ['Kasse',[-13,21,-10,24],0,1.5],['Steinsägeblatt',[-39,20,-35,27],0,3],
    ['Lorenreihe',[-78,21,-70,25],0,2],['Radlager',[-91,43,-82,51],0,4],
    ['Schiefer I',[-42,45,-30,50],0,3],['Schiefer II',[-36,55,-26,64],0,5],
    ['Bruchkante',[-18,44,-7,63],0,6],['Förderkorb',[-60,59,-51,68],0,7],
    ['Seiltrommel',[-40,95,-34,100],0,2],['Kippschacht',[-72,93,-65,102],0,3],
    ['Schotterwagen',[-57,107,-43,111],0,3],['Spaltbank',[-13,107,-5,111],0,2],
    ['Knopflochmaschine',[151,18,155,23],0,1.5],['Zuschnitt',[150,21,155,24],1,1],
    ['Garnrollen',[177,18,184,22],0,2],['Küchentisch',[178,45,182,48],0,1],
    ['Waschbottich',[205,43,212,51],0,1.5],['Tafeln',[148,72,156,75],0,2],
    ['Laufband',[178,70,181,78],0,1.5],['Nähbus',[194,75,197,82],0,3],
    ['Trockengestell',[131,45,137,53],0,2],['Ballenturm',[182,93,188,100],0,4],
    ['Stoffwagen',[151,107,163,111],0,2],['Kleiderständer',[208,105,212,109],0,2],
    ['Briefsortierung',[50,7,54,10],0,1.5],['Postsäcke',[51,13,54,15],1,1],
    ['Rezeption',[73,7,76,10],0,1.5],['Betten',[74,8,77,10],1,1],
    ['Schaukasten',[48,34,50,38],0,2],['Kinoreihen',[75,33,80,36],0,1],
    ['Postbus',[44,21,53,24],0,3],['Wagen ohne Räder',[75,21,82,24],0,2],
    ['Telefonzellen',[59,32,61,34],0,2.5],['Paketstapel',[66,10,68,14],0,1.5],
    ['Brunnen',[57,39,59,41],0,1],['Fahrplan',[53,23,54,24],0,2.5],
    ['Kohlentender',[25,4,34,7],0,3],['Loren',[3,34,7,37],0,1.5],
    ['Wellen',[28,20,31,25],0,2],['Koksberg',[7,21,11,25],0,3],
    ['Schlackebottich',[31,37,36,39],0,2],['Schmiedeblock',[27,35,31,37],0,1],
    ['Schornstein',[18,45,21,49],0,24],['Turbine',[8,56,10,62],0,3],
    ['Verteiler',[10,51,13,54],-1,2.5],['Kabelrolle',[6,59,9,62],-1,2],
    ['Pult',[29,45,32,47],0,1],['Kranfuß',[18,63,21,67],0,6],
    ['Asche',[28,63,31,65],0,1.5],['Waage',[5,71,8,74],0,1],
    ['Milchwagen',[108,3,114,6],0,2.5],['Salzwagen',[115,4,123,7],0,2],
    ['Quelle',[97,19,99,23],0,1.5],['Mangel',[117,19,121,22],0,2],
    ['Lakenwagen',[105,28,108,31],0,2.5],['Wäschebottiche',[114,33,119,35],0,1],
    ['Gipsmodell',[97,43,100,46],0,2],['Tauchbecken',[118,44,120,51],0,1],
    ['Sprungbrett',[118,47,120,50],1,1.5],['Hochbehälter',[105,49,108,52],0,10],
    ['Salzkisten',[117,63,120,65],0,2],['Schlitten',[107,65,110,70],0,1],
    ['Schirmstand',[60,50,63,54],0,2.5],['Eisstand',[69,54,72,56],0,1.5],
    ['Wassermaß',[67,51,68,55],0,4],['Blumen',[79,52,82,56],0,2],
    ['Kühltisch',[48,65,52,66],0,1],['Gussform',[75,63,79,66],0,1.5],
    ['Löschteich',[62,61,65,65],0,1],['Fässer',[45,73,49,75],0,1],
    ['Karren',[69,72,73,74],0,2],['Messestand',[81,73,84,76],0,2],
    ['Zugzieltafel',[15,84,21,86],0,3],['Lastwagen',[34,83,41,86],0,3],
    ['Koffer',[56,84,61,86],0,1.5],['Gepäckwagen',[82,85,90,87],0,2],
    ['Kiosk',[104,83,111,87],0,3],['Westbänke',[17,96,21,101],0,1],
    ['Ostbänke',[106,96,110,101],0,1],['Fächer',[48,93,53,95],0,2],
    ['Pakete',[75,93,80,95],0,1.5],['Dampflok',[38,102,41,114],0,4],
    ['Schneepflug',[73,103,81,107],0,3],['Kohlekran',[63,111,66,114],0,8],
    ['Wasserturm',[10,117,16,127.5],0,18],['Schienenstapel',[23,119,34,122],0,1],
    ['Weichenhaus',[95,116,98,120],0,3],['Kesselwagen',[108,119,120,122],0,3],
    ['Waschbürsten',[48,118,52,121],0,3],['Theke',[76,119,80,120],0,1],
    ['Schrankwand',[33,94,38,99],-1,3],['Fahrkartenkontrolle',[45,100,48,103],-1,2],
    ['Pfeiler West',[54,95,57,98],-1,3.5],['Pfeiler Ost',[72,100,75,103],-1,3.5],
    ['Postloren',[82,94,91,97],-1,2],['Sperrgepäck',[109,98,111,101],-1,2]
  ] satisfies readonly (readonly [string,Rect,Etage,number])[],
  // ID, Standpunkt, Blick zur Front, Preis, Strom erforderlich. Interaktion auch im Koop.
  stellen:[
    ['kammer5',[-5.5,19,0],'O',1700,true],['haken114',[-66.5,57,-1],'W',0,true],
    ['schere',[153,15.5,0],'S',900,true],['knopf',[153,24,0],'S',0,true],
    ['briefSenn',[187.5,44,0],'O',0,true],['kisteF',[-28,103.5,0],'N',950,true],
    ['kisteG',[190.5,76,0],'O',950,true],
    ['falz11',[49,30.5,0],'S',800,false],['spule40',[34.5,22,0],'O',1250,false],
    ['ufer2',[116,54.5,0],'N',1550,false],['schluesselgewalt',[79,61.5,0],'S',1600,true],
    ['wetterdienst',[26.5,49,0],'W',1350,true],
    ['amts58',[51,5.5,0],'S',250,false],['kurz9',[82.5,15,0],'O',900,false],
    ['wende16',[50,16.5,1],'N',1350,false],['karte114',[72,6,1],'W',0,false],
    ['sprint',[72.5,31,0],'W',1500,true],['fensterbrief',[47,40.5,0],'N',0,false],
    ['regel76',[26.5,19,0],'W',1250,false],['netz',[10,65.5,-1],'N',0,false],
    ['sicherung',[34.5,48,0],'O',0,false],['dampf',[14.5,59,0],'O',300,true],
    ['atemzulage',[13.5,26,0],'O',1700,true],['kisteB',[34.5,66,0],'O',950,true],
    ['kahl12',[114.5,27.5,0],'N',1200,false],['badaufsicht',[119,40.5,1],'S',1500,true],
    ['linse',[101.5,43,0],'O',0,false],['sole',[124.5,49,0],'O',350,true],
    ['kisteC',[94,62.5,0],'S',950,true],['wiedervorlage',[101.5,26,0],'O',1900,true],
    ['nachschlag',[54.5,64,0],'O',1100,true],['werkbank',[82.5,64,0],'O',0,true],
    ['pruef3',[73,67.5,0],'N',1450,false],['kisteD',[46,67.5,0],'N',950,true],
    ['fern8',[46,123.5,0],'N',1800,false],['vorarbeiter',[6.5,97,0],'W',1400,true],
    ['anschluss',[121.5,105,0],'O',1250,true],['ausbau',[84.5,96,0],'O',3000,true],
    ['fahrkarte',[45.5,93,0],'W',0,false],['entwerter',[19,110.5,0],'N',0,true],
    ['zugW',[19,103.5,-1],'N',100,true],['zugO',[108,103.5,-1],'N',100,true],
    ['zughalt',[60,103.5,-1],'N',300,true],['sitz12',[83.5,121,0],'O',0,true]
  ] satisfies readonly (readonly [string,Punkt,Seite,number,boolean])[],
  // Je zwei verknüpfte Quell-IDs und ihre Bedienuhren [Standort,Blick zur Wand].
  uhren:[
    ['F2',[-61.5,49,0],'O'],['F3',[-54.5,48,0],'W'],
    ['G1',[162.5,19,0],'O'],['G2',[173.5,19,0],'W'],
    ['A1',[56.5,7,0],'O'],['A2',[71.5,7,0],'W'],
    ['B2',[14.5,24,0],'O'],['B3',[26.5,24,0],'W'],
    ['C1',[102.5,21,0],'O'],['C2',[113.5,21,0],'W'],
    ['D1',[54.5,67,0],'O'],['D3',[72.5,67,0],'W'],
    ['E2',[58,96,0],'W'],['E3',[70,96,0],'O']
  ] satisfies readonly (readonly [string,Punkt,Seite])[],
  // Verdeckte Quellen. Einstieg auf Bodenhöhe im angegebenen Punkt, Richtung ins Feld.
  // Vorbau unter dem Boden bzw. über der Decke. Kein zusätzlicher horizontaler Laufkorridor.
  quellen:[
    ['F1',[-6,28,0],'W','Wiegeplattform'],['F2',[-70,52,0],'S','Korb'],
    ['F3',[-46,52,0],'S','Lampenlift'],['F4',[-41,18,0],'N','Steinschacht'],
    ['F5',[-78,70,0],'O','Mahlwerk'],['F6',[-43,93,0],'O','Seilzug'],
    ['F7',[-84,26,0],'O','Lorengrube'],['F8',[-7,99,0],'W','Güterheber'],
    ['F9',[-77,110,0],'O','Steinpalette'],['F10',[-18,69,0],'N','Spalt'],
    ['G1',[145,28,0],'O','Stofflift'],['G2',[188,28,0],'W','Rollenwagen'],
    ['G3',[187,53,0],'S','Speiseaufzug'],['G4',[215,41,0],'N','Farbbad'],
    ['G5',[144,69,0],'O','Schulbank'],['G6',[174,80,0],'S','Stoffpresse'],
    ['G7',[218,114,0],'W','Paketlift'],['G8',[153,27,1],'S','Laken'],
    ['G9',[154,96,0],'O','Postschacht'],['G10',[216,25,0],'W','Waschkorb'],
    ['A1',[55,6,0],'N','Postlift'],['A2',[81,6,0],'N','Wäschekorb'],
    ['A3',[46,39,0],'S','Zeitungsklappe'],['A4',[81,40,0],'W','Orchestergraben'],
    ['A5',[56,16,1],'S','Dachluke'],['A6',[73,15,1],'O','Wäscheschacht'],
    ['B1',[6,6,0],'O','Kohlenkippe'],['B2',[5,27,0],'S','Koksschacht'],
    ['B3',[33,18,0],'N','Spulenheber'],['B4',[6,64,0],'O','Rost'],
    ['B5',[14,47,-1],'W','Kabelgrube'],['B6',[26,67,0],'O','Lorenheber'],
    ['C1',[96,17,0],'N','Quellfassung'],['C2',[123,25,0],'S','Wäschekorb'],
    ['C3',[96,49,0],'O','Solepumpe'],['C4',[123,41,0],'W','Badewanne'],
    ['C5',[117,54,1],'S','Dachluke'],['C6',[121,66,0],'W','Salzschacht'],
    ['D1',[46,64,0],'N','Fischkiste'],['D2',[53,67,0],'S','Kühlgrube'],
    ['D3',[73,62,0],'O','Münzlift'],['D4',[82,67,0],'S','Aktenlift'],
    ['D5',[57,76,0],'O','Kanaldeckel'],['D6',[73,53,0],'W','Kanaldeckel'],
    ['E1',[8,108,0],'O','Paketlift'],['E2',[54,96,0],'S','Fundschacht'],
    ['E3',[74,96,0],'O','Paketlift'],['E4',[120,108,0],'W','Postlift'],
    ['E5',[32,101,-1],'W','Kabelgrube'],['E6',[94,96,-1],'N','Lorenheber'],
    ['E7',[7,118,0],'N','Kanaldeckel'],['E8',[82,118,0],'N','Küchenlift']
  ] satisfies readonly (readonly [string,Punkt,Seite,string])[],
  // Lichtpunkt [x,n,Ebene], Montagehöhe über Boden, Gruppe
  lichtarten:{
    gas:['#ffaf62',9,0.65,0.92], mond:['#badbff',12,0.42,0.45],
    alarm:['#ff522d',6,0.53,0.12], bad:['#acf2db',8,0.22,0.95],
    amt:['#fff0c1',7,0.25,1.05], bahn:['#91d5ff',10,0.24,1.15]
  },
  lampen:[
    [[-9,25,0],3,'amt'],[[-33,23,0],3,'alarm'],[[-84,33,0],5,'gas'],[[-54,31,0],6,'mond'],
    [[-69,47,0],3,'bahn'],[[-49,47,0],3,'gas'],[[-64,58,-1],3,'amt'],[[-51,56,-1],3,'bahn'],
    [[-58,57,-1],2,'alarm'],[[-71,68,0],3,'gas'],[[-58,75,0],5,'mond'],[[-22,36,0],5,'alarm'],
    [[-22,80,0],6,'gas'],[[-84,101,0],5,'bahn'],[[-31,98,0],3,'amt'],[[-49,117,0],5,'gas'],
    [[-8,100,0],4,'bahn'],[[138,10,0],5,'gas'],[[154,25,0],3,'amt'],[[154,19,1],3,'gas'],
    [[181,25,0],3,'amt'],[[183,49,0],3,'gas'],[[214,46,0],3,'bad'],[[151,47,0],6,'mond'],
    [[169,35,0],5,'gas'],[[154,70,0],3,'amt'],[[185,74,0],3,'amt'],[[138,88,0],4,'bahn'],
    [[197,85,0],5,'gas'],[[168,106,0],5,'gas'],[[205,107,0],3,'bahn'],[[196,120,0],4,'mond'],
    [[64,18,0],5,'gas'],[[56,24,0],4,'gas'],[[71,25,0],5,'mond'],[[63,36,0],5,'mond'],
    [[51,12,0],3,'amt'],[[52,10,1],3,'amt'],[[64,12,1],3,'gas'],[[78,12,0],3,'gas'],
    [[75,13,1],3,'alarm'],[[51,37,0],3,'amt'],[[77,38,0],3,'alarm'],[[46,27,0],4,'gas'],
    [[18,11,0],5,'gas'],[[20,29,0],5,'mond'],[[22,39,0],5,'gas'],[[9,7,0],3,'amt'],
    [[12,23,0],3,'alarm'],[[29,26,0],3,'amt'],[[32,43,0],3,'alarm'],[[29,67,0],3,'gas'],
    [[10,48,0],3,'alarm'],[[12,60,0],3,'gas'],[[10,48,-1],3,'gas'],[[10,63,-1],3,'alarm'],
    [[19,56,0],5,'gas'],[[10,72,0],4,'mond'],[[30,74,0],5,'gas'],[[33,11,0],4,'gas'],
    [[108,9,0],5,'bad'],[[107,24,0],5,'mond'],[[115,36,0],5,'bad'],[[96,23,0],3,'bad'],
    [[116,25,0],3,'amt'],[[101,47,0],3,'bad'],[[119,48,0],3,'bad'],[[119,45,1],3,'bad'],
    [[97,66,0],3,'gas'],[[121,65,0],3,'bad'],[[109,58,0],5,'bad'],[[113,73,0],5,'mond'],
    [[49,58,0],4,'gas'],[[62,56,0],5,'mond'],[[78,56,0],4,'gas'],[[53,66,0],3,'bad'],
    [[73,65,0],3,'amt'],[[65,71,0],4,'gas'],[[84,70,0],5,'mond'],[[53,75,0],4,'gas'],
    [[8,85,0],5,'bahn'],[[28,86,0],5,'bahn'],[[50,85,0],5,'gas'],[[65,91,0],5,'bahn'],
    [[76,86,0],5,'gas'],[[100,87,0],5,'bahn'],[[119,86,0],5,'bahn'],[[10,102,0],3,'amt'],
    [[21,94,0],3,'bahn'],[[28,106,0],3,'bahn'],[[50,96,0],3,'gas'],[[74,93,0],3,'amt'],
    [[98,99,0],3,'bahn'],[[111,93,0],3,'amt'],[[118,105,0],3,'bahn'],[[42,107,0],5,'gas'],
    [[60,105,0],5,'bahn'],[[83,108,0],4,'bahn'],[[91,115,0],5,'gas'],[[12,114,0],4,'gas'],
    [[31,116,0],4,'bahn'],[[113,116,0],5,'mond'],[[54,121,0],3,'gas'],[[81,122,0],3,'amt'],
    [[18,101,-1],3,'bahn'],[[29,98,-1],3,'gas'],[[41,100,-1],3,'alarm'],[[51,97,-1],3,'bahn'],
    [[63,99,-1],3,'bahn'],[[76,96,-1],3,'gas'],[[91,101,-1],3,'alarm'],[[108,102,-1],3,'bahn'],
    [[119,97,-1],3,'amt']
  ] satisfies readonly (readonly [Punkt,number,'gas'|'mond'|'alarm'|'bad'|'amt'|'bahn'])[],
  bahn:{
    schacht:[6,105,122,110], linie:[[19,107,-1],[108,107,-1]], halte:['zugW','zugO'],
    wagen:[10,3,3], einstieg:2, wartezeit:6, fahrzeit:9, rufpreis:100,
    // Im Ausbau West- und Ostende über vier rechtwinklige Kurven verbinden.
    ausbau:[[-48,107,-1],[19,107,-1],[108,107,-1],[176,107,-1],[176,236,-1],[64,236,-1],[-48,236,-1],[-48,107,-1]]
  },
  // Provisorische Enden, bis die angrenzenden Bezirke existieren. Nicht als Kauf anbieten.
  anschluesse:[['FH',-84,128],['EI',51,128],['EJ',100,128],['GJ',137,128],['GK',196,128]],
  // Reservierte Auftrittsflächen ohne festen Körper. Interaktion über stellen.
  gefahren:[['dampf',[17,53,24,57],0,1.5,4,45],['sole',[105,40,111,49],0,2,5,50],['zughalt',[57,97,70,101],-1,2,4,45]],
  kisteExklusiv:['rad80','locher6','grat1'], anteilExklusiv:0.35,
  spiel:{maxAktiv:24,startmarken:500,preisKiste:950,wechselNach:4,randAbstand:9,sichtAbstand:14}
} as const

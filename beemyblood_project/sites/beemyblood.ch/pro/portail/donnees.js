/* Données de démonstration : régions, collectes, état affiché. */
// ========================= DATA =========================
const regions = {
  geneve: {
    name:'Genève',site:'CTS — Hôpitaux Universitaires de Genève (HUG)',
    doctors:'Équipe médicale CTS HUG',
    pop:515000,donors:12500,activeDonors:8200,newDonors:340,
    need:700,fulfilled:645,gap:55,
    stock:{oNeg:45,oPos:72,aNeg:58,aPos:85,bNeg:32,bPos:65,abNeg:78,abPos:90},
    equity:0.72,trend:2.3,
    criticalPatients:185,hemoglobinopathies:130,center:[46.2044,6.1432],zoom:12,
    quartiers:[
      {id:'centre',name:'Cité-Centre',pop:35000,donors:1200,collectes:12,lastCollecte:'2026-01-20',needScore:.8,lat:46.2017,lng:6.1466},
      {id:'plainpalais',name:'Plainpalais',pop:28000,donors:950,collectes:8,lastCollecte:'2026-01-18',needScore:.6,lat:46.1978,lng:6.1412},
      {id:'eauxvives',name:'Eaux-Vives',pop:32000,donors:1100,collectes:10,lastCollecte:'2026-01-19',needScore:.5,lat:46.1985,lng:6.1570},
      {id:'carouge',name:'Carouge',pop:22000,donors:680,collectes:6,lastCollecte:'2026-01-12',needScore:.7,lat:46.1838,lng:6.1397},
      {id:'lancy',name:'Lancy',pop:33000,donors:890,collectes:5,lastCollecte:'2026-01-08',needScore:.75,lat:46.1870,lng:6.1170},
      {id:'onex',name:'Onex',pop:19000,donors:420,collectes:3,lastCollecte:'2025-12-15',needScore:.85,lat:46.1835,lng:6.1003},
      {id:'vernier',name:'Vernier',pop:36000,donors:780,collectes:4,lastCollecte:'2026-01-05',needScore:.82,lat:46.2170,lng:6.0850},
      {id:'meyrin',name:'Meyrin',pop:26000,donors:720,collectes:5,lastCollecte:'2026-01-10',needScore:.65,lat:46.2282,lng:6.0637},
      {id:'grandsaconnex',name:'Grand-Saconnex',pop:12500,donors:380,collectes:3,lastCollecte:'2026-01-14',needScore:.55,lat:46.2318,lng:6.1200},
      {id:'chene',name:'Chêne-Bourg/Bougeries',pop:21000,donors:620,collectes:4,lastCollecte:'2026-01-16',needScore:.6,lat:46.1955,lng:6.1890},
      {id:'thonex',name:'Thônex',pop:15000,donors:380,collectes:2,lastCollecte:'2025-12-20',needScore:.78,lat:46.1900,lng:6.2050},
      {id:'bernex',name:'Bernex',pop:10500,donors:240,collectes:2,lastCollecte:'2025-12-10',needScore:.88,lat:46.1770,lng:6.0750},
      {id:'planlesouates',name:'Plan-les-Ouates',pop:12000,donors:350,collectes:3,lastCollecte:'2026-01-06',needScore:.7,lat:46.1650,lng:6.1180},
      {id:'collonge',name:'Collonge-Bellerive',pop:8500,donors:290,collectes:2,lastCollecte:'2025-12-18',needScore:.62,lat:46.2080,lng:6.1920},
      {id:'veyrier',name:'Veyrier',pop:11500,donors:310,collectes:2,lastCollecte:'2026-01-02',needScore:.68,lat:46.1700,lng:6.1600},
    ]
  },
  vaud: {
    name:'Vaud',site:'Transfusion Interrégionale CRS — Épalinges (CHUV)',
    doctors:'Équipe médicale TIR CRS',
    pop:850000,donors:22000,activeDonors:15500,newDonors:580,
    need:950,fulfilled:890,gap:60,
    stock:{oNeg:62,oPos:78,aNeg:71,aPos:88,bNeg:45,bPos:72,abNeg:85,abPos:92},
    equity:0.81,trend:1.8,
    criticalPatients:120,hemoglobinopathies:85,center:[46.5197,6.6323],zoom:10,
    quartiers:[
      {id:'lausanne',name:'Lausanne Centre',pop:140000,donors:5200,collectes:25,lastCollecte:'2026-01-21',needScore:.5,lat:46.5197,lng:6.6323},
      {id:'morges',name:'Morges',pop:16000,donors:620,collectes:8,lastCollecte:'2026-01-17',needScore:.6,lat:46.5089,lng:6.4980},
      {id:'nyon',name:'Nyon',pop:21000,donors:820,collectes:6,lastCollecte:'2026-01-12',needScore:.65,lat:46.3830,lng:6.2392},
      {id:'vevey',name:'Vevey-Montreux',pop:35000,donors:1400,collectes:10,lastCollecte:'2026-01-19',needScore:.55,lat:46.4633,lng:6.8432},
      {id:'yverdon',name:'Yverdon-les-Bains',pop:31000,donors:980,collectes:7,lastCollecte:'2026-01-15',needScore:.7,lat:46.7785,lng:6.6410},
    ]
  },
  valais: {
    name:'Valais',site:'Service régional valaisan de transfusion sanguine CRS',
    doctors:'Équipe médicale CRS Valais',
    pop:350000,donors:8500,activeDonors:5800,newDonors:210,
    need:380,fulfilled:340,gap:40,
    stock:{oNeg:55,oPos:68,aNeg:62,aPos:79,bNeg:38,bPos:58,abNeg:72,abPos:85},
    equity:0.68,trend:-0.5,
    criticalPatients:76,hemoglobinopathies:48,center:[46.2330,7.3597],zoom:10,
    quartiers:[
      {id:'sion',name:'Sion',pop:35000,donors:2100,collectes:15,lastCollecte:'2026-01-20',needScore:.55,lat:46.2330,lng:7.3597},
      {id:'sierre',name:'Sierre',pop:17000,donors:680,collectes:6,lastCollecte:'2026-01-14',needScore:.7,lat:46.2920,lng:7.5350},
      {id:'martigny',name:'Martigny',pop:19000,donors:720,collectes:5,lastCollecte:'2026-01-10',needScore:.72,lat:46.1030,lng:7.0740},
      {id:'monthey',name:'Monthey',pop:18000,donors:550,collectes:4,lastCollecte:'2025-12-22',needScore:.8,lat:46.2556,lng:6.9550},
      {id:'viege',name:'Viège/Brigue',pop:15000,donors:480,collectes:5,lastCollecte:'2026-01-18',needScore:.65,lat:46.3140,lng:7.8810},
    ]
  },
  fribourg: {
    name:'Fribourg',site:'Service de transfusion sanguine CRS — Fribourg',
    doctors:'Équipe médicale STS Fribourg',
    pop:325000,donors:7800,activeDonors:5400,newDonors:195,
    need:350,fulfilled:320,gap:30,
    stock:{oNeg:58,oPos:74,aNeg:65,aPos:82,bNeg:42,bPos:68,abNeg:80,abPos:88},
    equity:0.75,trend:1.2,
    criticalPatients:68,hemoglobinopathies:35,center:[46.8065,7.1620],zoom:11,
    quartiers:[
      {id:'fribourg',name:'Fribourg ville',pop:42000,donors:2200,collectes:12,lastCollecte:'2026-01-19',needScore:.5,lat:46.8065,lng:7.1620},
      {id:'bulle',name:'Bulle',pop:24000,donors:850,collectes:6,lastCollecte:'2026-01-12',needScore:.65,lat:46.6194,lng:7.0577},
      {id:'morat',name:'Morat/Murten',pop:8200,donors:310,collectes:3,lastCollecte:'2025-12-18',needScore:.72,lat:46.9284,lng:7.1166},
    ]
  },
  neuchatel: {
    name:'Neuchâtel',site:'Service de transfusion sanguine CRS — Neuchâtel',
    doctors:'Équipe médicale STS Neuchâtel',
    pop:176000,donors:4200,activeDonors:2900,newDonors:110,
    need:190,fulfilled:172,gap:18,
    stock:{oNeg:52,oPos:70,aNeg:60,aPos:80,bNeg:40,bPos:62,abNeg:75,abPos:85},
    equity:0.73,trend:0.5,
    criticalPatients:38,hemoglobinopathies:18,center:[46.9920,6.9311],zoom:11,
    quartiers:[
      {id:'neuchatel',name:'Neuchâtel ville',pop:34000,donors:1600,collectes:10,lastCollecte:'2026-01-18',needScore:.55,lat:46.9920,lng:6.9311},
      {id:'chxdefonds',name:'La Chaux-de-Fonds',pop:38000,donors:1200,collectes:7,lastCollecte:'2026-01-14',needScore:.7,lat:47.1035,lng:6.8283},
    ]
  },
  jura: {
    name:'Jura',site:'Service de transfusion sanguine CRS — Jura',
    doctors:'Équipe médicale STS Jura',
    pop:73000,donors:1800,activeDonors:1200,newDonors:55,
    need:85,fulfilled:75,gap:10,
    stock:{oNeg:48,oPos:65,aNeg:55,aPos:75,bNeg:35,bPos:55,abNeg:70,abPos:82},
    equity:0.65,trend:-0.8,
    criticalPatients:15,hemoglobinopathies:6,center:[47.3640,7.3450],zoom:11,
    quartiers:[
      {id:'delemont',name:'Delémont',pop:12500,donors:520,collectes:5,lastCollecte:'2026-01-16',needScore:.6,lat:47.3640,lng:7.3450},
      {id:'porrentruy',name:'Porrentruy',pop:7000,donors:280,collectes:3,lastCollecte:'2026-01-08',needScore:.75,lat:47.4153,lng:7.0749},
    ]
  },
  berne: {
    name:'Berne',site:'Blutspendedienst SRK Bern AG',
    doctors:'Équipe médicale BSD Bern',
    pop:1050000,donors:28000,activeDonors:19500,newDonors:720,
    need:1100,fulfilled:1020,gap:80,
    stock:{oNeg:68,oPos:82,aNeg:72,aPos:90,bNeg:50,bPos:75,abNeg:85,abPos:93},
    equity:0.84,trend:1.5,
    criticalPatients:95,hemoglobinopathies:55,center:[46.9480,7.4474],zoom:10,
    quartiers:[
      {id:'bern',name:'Berne ville',pop:135000,donors:6500,collectes:30,lastCollecte:'2026-01-21',needScore:.45,lat:46.9480,lng:7.4474},
      {id:'thun',name:'Thoune',pop:44000,donors:1600,collectes:8,lastCollecte:'2026-01-17',needScore:.6,lat:46.7580,lng:7.6280},
      {id:'biel',name:'Bienne',pop:55000,donors:1800,collectes:9,lastCollecte:'2026-01-19',needScore:.55,lat:47.1368,lng:7.2467},
    ]
  },
  zurich: {
    name:'Zürich',site:'Blutspendedienst SRK Zürich',
    doctors:'Équipe médicale BSD Zürich',
    pop:1580000,donors:42000,activeDonors:29000,newDonors:1100,
    need:1600,fulfilled:1500,gap:100,
    stock:{oNeg:72,oPos:85,aNeg:78,aPos:92,bNeg:55,bPos:80,abNeg:88,abPos:95},
    equity:0.87,trend:2.0,
    criticalPatients:155,hemoglobinopathies:110,center:[47.3769,8.5417],zoom:10,
    quartiers:[
      {id:'zurich',name:'Zürich ville',pop:435000,donors:18000,collectes:45,lastCollecte:'2026-01-21',needScore:.4,lat:47.3769,lng:8.5417},
      {id:'winterthur',name:'Winterthour',pop:115000,donors:3800,collectes:12,lastCollecte:'2026-01-20',needScore:.55,lat:47.4990,lng:8.7290},
    ]
  },
  tessin: {
    name:'Tessin',site:'Servizio trasfusionale CRS Svizzera italiana',
    doctors:'Équipe médicale ST Ticino',
    pop:355000,donors:8800,activeDonors:6000,newDonors:220,
    need:390,fulfilled:355,gap:35,
    stock:{oNeg:50,oPos:70,aNeg:60,aPos:78,bNeg:38,bPos:60,abNeg:72,abPos:84},
    equity:0.70,trend:0.3,
    criticalPatients:65,hemoglobinopathies:35,center:[46.0037,8.9511],zoom:10,
    quartiers:[
      {id:'lugano',name:'Lugano',pop:64000,donors:2800,collectes:15,lastCollecte:'2026-01-20',needScore:.5,lat:46.0037,lng:8.9511},
      {id:'bellinzona',name:'Bellinzone',pop:45000,donors:1500,collectes:8,lastCollecte:'2026-01-16',needScore:.65,lat:46.1943,lng:9.0227},
      {id:'locarno',name:'Locarno',pop:16000,donors:520,collectes:4,lastCollecte:'2026-01-10',needScore:.7,lat:46.1708,lng:8.7994},
    ]
  }
};

const allCollectes = [
  {id:1,region:'geneve',lieu:'Uni Mail',ville:'Genève',quartier:'plainpalais',date:'2026-02-17',heure:'08:00-16:00',status:'active',prev:45,actual:28,capacity:50,type:'mobile'},
  {id:2,region:'vaud',lieu:'EPFL - Rolex Learning Center',ville:'Lausanne',quartier:null,date:'2026-02-17',heure:'09:00-17:00',status:'active',prev:62,actual:35,capacity:70,type:'mobile'},
  {id:3,region:'geneve',lieu:'CERN - Restaurant 1',ville:'Meyrin',quartier:'meyrin',date:'2026-02-23',heure:'09:00-15:00',status:'future',prev:38,capacity:45,type:'mobile'},
  {id:4,region:'geneve',lieu:'Centre commercial Balexert',ville:'Vernier',quartier:'vernier',date:'2026-02-25',heure:'10:00-18:00',status:'future',prev:52,capacity:60,type:'mobile'},
  {id:5,region:'geneve',lieu:'Place du Marché',ville:'Carouge',quartier:'carouge',date:'2026-02-27',heure:'09:00-16:00',status:'future',prev:35,capacity:40,type:'mobile'},
  {id:6,region:'geneve',lieu:"Mairie d'Onex",ville:'Onex',quartier:'onex',date:'2026-03-01',heure:'10:00-17:00',status:'future',prev:28,capacity:35,type:'mobile'},
  {id:7,region:'fribourg',lieu:'Forum Fribourg',ville:'Fribourg',quartier:null,date:'2026-02-28',heure:'10:00-17:00',status:'future',prev:48,capacity:55,type:'mobile'},
  {id:8,region:'valais',lieu:'Centre Manor Sion',ville:'Sion',quartier:'sion',date:'2026-03-07',heure:'10:00-17:00',status:'future',prev:32,capacity:40,type:'mobile'},
  {id:9,region:'geneve',lieu:'Uni Mail',ville:'Genève',quartier:'plainpalais',date:'2026-01-15',heure:'08:00-16:00',status:'past',dons:42,prev:45,capacity:50,type:'mobile'},
  {id:10,region:'valais',lieu:'Manor Sion',ville:'Sion',quartier:'sion',date:'2026-01-14',heure:'10:00-17:00',status:'past',dons:28,prev:35,capacity:40,type:'mobile'},
  {id:11,region:'geneve',lieu:'Centre Onex',ville:'Onex',quartier:'onex',date:'2026-01-10',heure:'09:00-15:00',status:'past',dons:31,prev:30,capacity:35,type:'mobile'},
  {id:12,region:'vaud',lieu:'Globus Lausanne',ville:'Lausanne',quartier:null,date:'2026-01-08',heure:'10:00-18:00',status:'past',dons:55,prev:50,capacity:60,type:'mobile'},
  {id:13,region:'geneve',lieu:'HUG - Centre fixe',ville:'Genève',quartier:'centre',date:'2026-02-17',heure:'07:30-17:00',status:'active',prev:85,actual:52,capacity:100,type:'fixe'},
  {id:14,region:'vaud',lieu:'TIR CRS Épalinges - Centre fixe',ville:'Épalinges',quartier:null,date:'2026-02-17',heure:'07:30-17:00',status:'active',prev:95,actual:61,capacity:120,type:'fixe'},
  {id:15,region:'valais',lieu:'Hôpital de Sion - Centre fixe',ville:'Sion',quartier:'sion',date:'2026-02-17',heure:'08:00-16:00',status:'active',prev:35,actual:22,capacity:45,type:'fixe'},
  {id:16,region:'vaud',lieu:'Migros Nyon',ville:'Nyon',quartier:null,date:'2026-02-01',heure:'10:00-17:00',status:'future',prev:38,capacity:45,type:'mobile'},
  {id:17,region:'vaud',lieu:'Place de la Riponne',ville:'Lausanne',quartier:null,date:'2026-02-03',heure:'09:00-17:00',status:'future',prev:55,capacity:65,type:'mobile'},
  {id:18,region:'geneve',lieu:'Université de Genève - Sciences',ville:'Genève',quartier:'centre',date:'2026-02-05',heure:'09:00-16:00',status:'future',prev:42,capacity:50,type:'mobile'},
  {id:19,region:'valais',lieu:'Coop City Sierre',ville:'Sierre',quartier:'sierre',date:'2026-02-04',heure:'10:00-17:00',status:'future',prev:25,capacity:35,type:'mobile'},
  {id:20,region:'valais',lieu:'Centre Martigny',ville:'Martigny',quartier:'martigny',date:'2026-02-06',heure:'09:00-16:00',status:'future',prev:30,capacity:40,type:'mobile'},
  {id:21,region:'fribourg',lieu:'Hôpital cantonal Fribourg - Centre fixe',ville:'Fribourg',quartier:'fribourg',date:'2026-03-22',heure:'08:00-16:00',status:'active',prev:40,actual:25,capacity:50,type:'fixe'},
  {id:22,region:'neuchatel',lieu:'Hôpital Pourtalès - Centre fixe',ville:'Neuchâtel',quartier:'neuchatel',date:'2026-03-26',heure:'08:00-15:30',status:'active',prev:28,actual:18,capacity:35,type:'fixe'},
  {id:23,region:'neuchatel',lieu:'Centre Métropole',ville:'La Chaux-de-Fonds',quartier:'chxdefonds',date:'2026-02-08',heure:'10:00-17:00',status:'future',prev:32,capacity:40,type:'mobile'},
  {id:24,region:'jura',lieu:'Hôpital du Jura - Delémont',ville:'Delémont',quartier:'delemont',date:'2026-04-09',heure:'08:30-15:00',status:'active',prev:18,actual:12,capacity:25,type:'fixe'},
  {id:25,region:'vaud',lieu:'Hôpital Riviera-Chablais',ville:'Vevey',quartier:null,date:'2026-02-07',heure:'09:00-16:00',status:'future',prev:35,capacity:45,type:'mobile'},
  // Corporate & institutional — Genève
  {id:26,region:'geneve',lieu:'Rolex SA — Siège Acacias',ville:'Genève',quartier:'plainpalais',date:'2026-02-10',heure:'09:00-16:00',status:'future',prev:55,capacity:65,type:'mobile',lat:46.1927,lng:6.1318},
  {id:27,region:'geneve',lieu:'Pictet & Cie — Route des Acacias',ville:'Genève',quartier:'carouge',date:'2026-02-12',heure:'09:30-15:30',status:'future',prev:40,capacity:50,type:'mobile',lat:46.1893,lng:6.1305},
  {id:28,region:'geneve',lieu:'Cargill International SA — Pont-Rouge',ville:'Grand-Lancy',quartier:'lancy',date:'2026-02-14',heure:'10:00-16:00',status:'future',prev:35,capacity:45,type:'mobile',lat:46.1878,lng:6.1282},
  {id:29,region:'geneve',lieu:'Procter & Gamble — Lancy',ville:'Lancy',quartier:'lancy',date:'2026-02-17',heure:'09:00-15:00',status:'future',prev:48,capacity:55,type:'mobile',lat:46.1935,lng:6.1175},
  {id:30,region:'geneve',lieu:'dsm-firmenich — Plan-les-Ouates',ville:'Plan-les-Ouates',quartier:'planlesouates',date:'2026-02-19',heure:'09:30-16:00',status:'future',prev:42,capacity:50,type:'mobile',lat:46.1670,lng:6.1200},
  {id:31,region:'geneve',lieu:'CICR — Avenue de la Paix',ville:'Genève',quartier:'grandsaconnex',date:'2026-02-20',heure:'10:00-16:30',status:'future',prev:60,capacity:70,type:'mobile',lat:46.2267,lng:6.1340},
  {id:32,region:'geneve',lieu:'OMS — Avenue Appia',ville:'Genève',quartier:'grandsaconnex',date:'2026-02-24',heure:'09:00-16:00',status:'future',prev:65,capacity:80,type:'mobile',lat:46.2330,lng:6.1270},
  {id:33,region:'geneve',lieu:'OMC — Centre William Rappard',ville:'Genève',quartier:'centre',date:'2026-02-26',heure:'10:00-16:00',status:'future',prev:38,capacity:45,type:'mobile',lat:46.2195,lng:6.1540},
  {id:34,region:'geneve',lieu:'STMicroelectronics — Plan-les-Ouates',ville:'Plan-les-Ouates',quartier:'planlesouates',date:'2026-03-03',heure:'09:00-15:30',status:'future',prev:45,capacity:55,type:'mobile',lat:46.1580,lng:6.1050},
  {id:35,region:'geneve',lieu:'Lombard Odier — Bellevue',ville:'Bellevue',quartier:'grandsaconnex',date:'2026-03-05',heure:'10:00-15:00',status:'future',prev:32,capacity:40,type:'mobile',lat:46.2355,lng:6.1505},
  {id:36,region:'geneve',lieu:'HP Inc. — Meyrin',ville:'Meyrin',quartier:'meyrin',date:'2026-03-06',heure:'09:30-16:00',status:'future',prev:38,capacity:45,type:'mobile',lat:46.2340,lng:6.0590},
  {id:37,region:'geneve',lieu:'Caterpillar — Vernier',ville:'Vernier',quartier:'vernier',date:'2026-03-10',heure:'09:00-15:00',status:'future',prev:30,capacity:40,type:'mobile',lat:46.2180,lng:6.0945},
  {id:38,region:'geneve',lieu:'Richemont — Bellevue',ville:'Bellevue',quartier:'grandsaconnex',date:'2026-03-12',heure:'10:00-16:00',status:'future',prev:35,capacity:45,type:'mobile',lat:46.2380,lng:6.1490},
  {id:39,region:'vaud',lieu:'EPFL Innovation Park',ville:'Lausanne',quartier:null,date:'2026-02-18',heure:'09:00-16:30',status:'future',prev:50,capacity:60,type:'mobile'},
  {id:40,region:'geneve',lieu:'Médecins Sans Frontières — Siège',ville:'Genève',quartier:'grandsaconnex',date:'2026-03-17',heure:'10:00-16:00',status:'future',prev:42,capacity:50,type:'mobile',lat:46.2281,lng:6.1292},
  {id:41,region:'geneve',lieu:'Givaudan — Vernier',ville:'Vernier',quartier:'vernier',date:'2026-03-19',heure:'09:00-15:30',status:'future',prev:38,capacity:45,type:'mobile',lat:46.2170,lng:6.0870},
  {id:42,region:'geneve',lieu:'SIG — Le Lignon',ville:'Vernier',quartier:'vernier',date:'2026-03-24',heure:'09:30-16:00',status:'future',prev:34,capacity:42,type:'mobile',lat:46.2010,lng:6.1050},
  {id:43,region:'geneve',lieu:'HEG Genève — Battelle',ville:'Carouge',quartier:'carouge',date:'2026-02-27',heure:'10:00-16:00',status:'future',prev:28,capacity:35,type:'mobile',lat:46.1777,lng:6.1394},
  {id:44,region:'geneve',lieu:'Hôpital de la Tour — Meyrin',ville:'Meyrin',quartier:'meyrin',date:'2026-03-26',heure:'08:30-15:00',status:'future',prev:32,capacity:40,type:'mobile',lat:46.2324,lng:6.0817},
  {id:45,region:'vaud',lieu:'Nestlé — Siège Vevey',ville:'Vevey',quartier:null,date:'2026-02-21',heure:'09:00-16:00',status:'future',prev:70,capacity:85,type:'mobile'},
  {id:46,region:'vaud',lieu:'Philip Morris International — Lausanne',ville:'Lausanne',quartier:null,date:'2026-03-04',heure:'09:30-16:00',status:'future',prev:48,capacity:60,type:'mobile'},
  {id:47,region:'vaud',lieu:'Logitech — EPFL',ville:'Lausanne',quartier:null,date:'2026-03-11',heure:'10:00-15:30',status:'future',prev:35,capacity:45,type:'mobile'},
  {id:48,region:'berne',lieu:'Inselspital — Centre fixe',ville:'Berne',quartier:'bern_zentrum',date:'2026-02-20',heure:'08:00-16:00',status:'active',actual:18,capacity:45,type:'fixe',prev:40,lat:46.9472,lng:7.4255},
  {id:49,region:'berne',lieu:'Uni Bern — Von Roll',ville:'Berne',quartier:'bern_zentrum',date:'2026-02-26',heure:'11:00-17:00',status:'future',prev:28,capacity:35,type:'mobile',lat:46.9525,lng:7.4382},
  {id:50,region:'zurich',lieu:'Blutspende SRK Zürich — Hirschengraben',ville:'Zürich',quartier:'zrh_zentrum',date:'2026-02-20',heure:'07:30-19:00',status:'active',actual:32,capacity:60,type:'fixe',prev:55,lat:47.3725,lng:8.5470},
  {id:51,region:'zurich',lieu:'ETH Zürich — Hönggerberg',ville:'Zürich',quartier:'zrh_zentrum',date:'2026-02-27',heure:'10:00-16:00',status:'future',prev:35,capacity:40,type:'mobile',lat:47.4083,lng:8.5073},
  {id:52,region:'zurich',lieu:'Kantonsspital Winterthur',ville:'Winterthur',quartier:'winterthur',date:'2026-03-02',heure:'08:00-14:00',status:'future',prev:25,capacity:35,type:'mobile',lat:47.4988,lng:8.7235},
  {id:53,region:'tessin',lieu:'Ospedale Regionale Lugano',ville:'Lugano',quartier:'lugano',date:'2026-02-21',heure:'08:00-16:00',status:'active',actual:12,capacity:35,type:'fixe',prev:30,lat:46.0078,lng:8.9530},
  {id:54,region:'tessin',lieu:'Piazza Grande — Locarno',ville:'Locarno',quartier:'locarno',date:'2026-03-01',heure:'10:00-15:00',status:'future',prev:18,capacity:25,type:'mobile',lat:46.1710,lng:8.7965},
  {id:55,region:'tessin',lieu:'Ospedale San Giovanni — Bellinzona',ville:'Bellinzona',quartier:'bellinzona',date:'2026-02-28',heure:'09:00-15:00',status:'future',prev:20,capacity:30,type:'mobile',lat:46.1950,lng:9.0180}
];

function getRegionAlerts(){
  var r=regions[selectedRegion]; if(!r) return [];
  var alerts=[];
  // Critical stock alert
  if(r.stock.oNeg<50) alerts.push({type:'critical',title:'Stock O− critique — '+r.name,desc:'Niveau à '+r.stock.oNeg+'%, sous le seuil de sécurité de 50%. Action immédiate requise.',time:'Il y a 2h',action:'Déclencher appel donneurs O−'});
  if(r.stock.bNeg<45) alerts.push({type:'warning',title:'Stock B− bas — '+r.name,desc:'Niveau à '+r.stock.bNeg+'%. Seuil de vigilance atteint.',time:'Il y a 4h',action:'Alerter donneurs B−'});
  // Underserved zone
  var under=r.quartiers.filter(function(q){return q.needScore>=0.8;});
  if(under.length>0) alerts.push({type:'warning',title:'Zone(s) sous-desservie(s) — '+r.name,desc:under.map(function(q){return q.name;}).join(', ')+' : collectes insuffisantes.',time:'Il y a 5h',action:'Planifier collecte mobile'});
  // Equity
  if(r.equity<0.72) alerts.push({type:'warning',title:'Équité d’accès insuffisante — '+r.name,desc:'Score '+Math.round(r.equity*100)+'%. Patients hémoglobinopathies en difficulté d’accès.',time:'Il y a 1j',action:'Voir observatoire'});
  // Success
  if(r.trend>0) alerts.push({type:'success',title:'Tendance positive — '+r.name,desc:'Progression de +'+proDec(r.trend,1)+'% des dons ce trimestre.',time:"Aujourd’hui",action:null});
  else alerts.push({type:'info',title:'Tendance en baisse — '+r.name,desc:'Recul de '+proDec(r.trend,1)+'% des dons. Campagne de sensibilisation recommandée.',time:'Il y a 1j',action:'Lancer campagne'});
  return alerts;
}

let selectedRegion = 'geneve';
let currentTab = 'dashboard';
let alertsOpen = true;
let pslUrgency = 'urgent';
let map = null;
let mapMarkers = [];
let mapCircles = [];

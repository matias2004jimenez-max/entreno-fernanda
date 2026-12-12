const FIT=require('../src/fit.js');const fs=require('fs');
const st=[{name:'Calentamiento',sec:600,hr:[110,130],int:'warmup'},{name:'Trote suave',sec:120,hr:[133,150]},{name:'Caminata',sec:60,hr:[110,133],int:'recovery'},{repeatFrom:1,count:6},{name:'Vuelta a la calma',sec:300,int:'cooldown',note:'Estirar después'},{name:'Test 5K',m:5000}];
const f=FIT.build('S3 Trote intervalos ñ',1,st);fs.writeFileSync('t.fit',f);
fs.writeFileSync('t.zip',FIT.zip([{name:'a.fit',data:f},{name:'b.fit',data:FIT.build('Remo Z2',0,[{name:'Remo',sec:1800,hr:[130,150]}])}]));
// Verificar: pip install garmin-fit-sdk && python3 -c "from garmin_fit_sdk import Decoder,Stream;print(Decoder(Stream.from_file('t.fit')).read())"

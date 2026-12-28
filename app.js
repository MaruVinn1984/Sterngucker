const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const DB_NAME='sterngucker-local', DB_VERSION=1;
let db=null,zoom=1,centerAz=180,centerAlt=45,drag=null,sensorActive=false,heading=180,viewAlt=0;
let compassOffset=0,observer={lat:52.3759,lon:9.7320,name:'Hannover'},selectedStar=null,currentMode='map',lastSensorAt=0;
const STAR_CATALOG=[
['Sirius',6.7525,-16.7161,-1.46,'Großer Hund'],['Canopus',6.3992,-52.6957,-0.74,'Schiffskiel'],['Arktur',14.2610,19.1824,-0.05,'Bärenhüter'],['Wega',18.6156,38.7837,0.03,'Leier'],['Capella',5.2782,45.9980,0.08,'Fuhrmann'],['Rigel',5.2423,-8.2016,0.13,'Orion'],['Prokyon',7.6550,5.2250,0.34,'Kleiner Hund'],['Beteigeuze',5.9195,7.4071,0.42,'Orion'],['Achernar',1.6286,-57.2368,0.46,'Eridanus'],['Hadar',14.0637,-60.3730,0.61,'Zentaur'],['Altair',19.8464,8.8683,0.77,'Adler'],['Acrux',12.4433,-63.0991,0.76,'Kreuz des Südens'],['Aldebaran',4.5987,16.5093,0.85,'Stier'],['Antares',16.4901,-26.4320,0.96,'Skorpion'],['Spica',13.4199,-11.1614,0.97,'Jungfrau'],['Pollux',7.7553,28.0262,1.14,'Zwillinge'],['Fomalhaut',22.9608,-29.6222,1.16,'Südlicher Fisch'],['Deneb',20.6905,45.2803,1.25,'Schwan'],['Regulus',10.1395,11.9672,1.35,'Löwe'],['Castor',7.5767,31.8883,1.58,'Zwillinge'],['Bellatrix',5.4189,6.3497,1.64,'Orion'],['Elnath',5.4382,28.6075,1.65,'Stier'],['Miaplacidus',9.2200,-69.7172,1.67,'Schiffskiel'],['Alnilam',5.6036,-1.2019,1.69,'Orion'],['Alnitak',5.6793,-1.9426,1.74,'Orion'],['Alioth',12.9005,55.9598,1.77,'Großer Bär'],['Dubhe',11.0621,61.7508,1.79,'Großer Bär'],['Mirfak',3.4054,49.8612,1.79,'Perseus'],['Wezen',7.1399,-26.3932,1.83,'Großer Hund'],['Kaus Australis',18.4029,-34.3846,1.85,'Schütze'],['Menkalinan',6.6285,44.9474,1.90,'Fuhrmann'],['Alkaid',13.7923,49.3133,1.86,'Großer Bär'],['Sadr',20.3705,40.2567,2.23,'Schwan'],['Rasalhague',17.5822,12.5600,2.08,'Schlangenträger'],['Algol',3.1361,40.9556,2.12,'Perseus'],['Polaris',2.5303,89.2641,1.98,'Kleiner Bär'],['Mizar',13.3987,54.9254,2.23,'Großer Bär'],['Kochab',14.8451,74.1555,2.08,'Kleiner Bär'],['Alphecca',15.5781,26.7147,2.23,'Nördliche Krone'],['Hamal',2.1195,23.4624,2.00,'Widder'],['Mirach',1.1622,35.6206,2.05,'Andromeda'],['Alpheratz',0.1398,29.0904,2.06,'Andromeda'],['Schedar',0.6751,56.5373,2.24,'Kassiopeia'],['Caph',0.1529,59.1498,2.28,'Kassiopeia'],['Ruchbah',1.4303,60.2353,2.68,'Kassiopeia'],['Navi',0.9451,60.7167,2.47,'Kassiopeia'],['Menkent',14.1114,-36.3700,2.06,'Zentaur'],['Dschubba',16.0056,-22.6217,2.32,'Skorpion'],['Shaula',17.5601,-37.1038,1.63,'Skorpion'],['Nunki',18.9211,-26.2967,2.02,'Schütze']
].map(([name,ra,dec,mag,constellation])=>({name,ra,dec,mag,constellation}));
const CONSTELLATIONS=[['Orion',['Beteigeuze','Bellatrix','Alnilam','Alnitak','Rigel']],['Großer Bär',['Dubhe','Alioth','Mizar','Alkaid']],['Kassiopeia',['Caph','Schedar','Navi','Ruchbah','Caph']],['Zwillinge',['Castor','Pollux']],['Schwan',['Deneb','Sadr']],['Skorpion',['Antares','Dschubba','Shaula']]];
function openDB(){return new Promise((resolve,reject)=>{if(!('indexedDB'in window)){resolve(null);return}const r=indexedDB.open(DB_NAME,DB_VERSION);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('devices'))d.createObjectStore('devices',{keyPath:'id',autoIncrement:true});if(!d.objectStoreNames.contains('observations'))d.createObjectStore('observations',{keyPath:'id',autoIncrement:true});if(!d.objectStoreNames.contains('settings'))d.createObjectStore('settings',{keyPath:'key'})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function store(name,mode='readonly'){return db.transaction(name,mode).objectStore(name)}function all(name){return new Promise((res,rej)=>{const r=store(name).getAll();r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}function add(name,obj){return new Promise((res,rej)=>{const r=store(name,'readwrite').add(obj);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
function go(id){$$('.view').forEach(v=>v.classList.toggle('active',v.id===id));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.go===id));if(id==='skyView')drawSky();window.scrollTo(0,0)}
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));$('#settingsBtn').onclick=()=>go('settingsView');
$('#todayLabel').textContent=new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'short'}).format(new Date());
const canvas=$('#skyCanvas'),ctx=canvas.getContext('2d');
function julianDate(date){return date.getTime()/86400000+2440587.5}
function localSiderealHours(date,lon){const jd=julianDate(date),d=jd-2451545.0,T=d/36525;let gmst=280.46061837+360.98564736629*d+0.000387933*T*T-T*T*T/38710000;return ((gmst+lon)%360+360)%360/15}
function horizontal(ra,dec,date){
 const H=((localSiderealHours(date,observer.lon)-ra+36)%24)*15*Math.PI/180,phi=observer.lat*Math.PI/180,delta=dec*Math.PI/180;
 const sinAlt=Math.sin(phi)*Math.sin(delta)+Math.cos(phi)*Math.cos(delta)*Math.cos(H);
 const alt=Math.asin(Math.max(-1,Math.min(1,sinAlt)));
 const az=Math.atan2(-Math.sin(H)*Math.cos(delta),Math.sin(delta)*Math.cos(phi)-Math.cos(delta)*Math.sin(phi)*Math.cos(H));
 return {alt:alt*180/Math.PI,az:(az*180/Math.PI+360)%360};
}
// Azimuthal-equidistant projection centered on the current view direction.
function project(azDeg,altDeg,w,h){
 const az=azDeg*Math.PI/180,alt=altDeg*Math.PI/180,az0=centerAz*Math.PI/180,alt0=centerAlt*Math.PI/180;
 const cosC=Math.max(-1,Math.min(1,Math.sin(alt0)*Math.sin(alt)+Math.cos(alt0)*Math.cos(alt)*Math.cos(az-az0)));
 const c=Math.acos(cosC); if(c>Math.PI/2+0.2)return {x:-9999,y:-9999,visible:false};
 const k=c<1e-7?1:c/Math.sin(c);
 const xx=k*Math.cos(alt)*Math.sin(az-az0);
 const yy=k*(Math.cos(alt0)*Math.sin(alt)-Math.sin(alt0)*Math.cos(alt)*Math.cos(az-az0));
 const fov=(100/zoom)*Math.PI/180,scale=Math.min(w,h)/fov;
 return {x:w/2+xx*scale,y:h/2-yy*scale,visible:true};
}
function drawSky(){
 if(!canvas||!ctx)return;
 const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
 if(!rect.width||!rect.height)return;
 canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 const w=rect.width,h=rect.height;
 const g=ctx.createRadialGradient(w*.5,h*.42,4,w*.5,h*.48,w*.85);g.addColorStop(0,'#142d49');g.addColorStop(1,'#050d19');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 // Subtle altitude/azimuth reference grid
 ctx.strokeStyle='#7794b62b';ctx.lineWidth=1;
 for(let a=-60;a<=60;a+=30){const y=h/2+a/90*h*.75;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 for(let a=-60;a<=60;a+=30){const x=w/2+a/90*w*.75;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
 const now=new Date(),positions=new Map();
 STAR_CATALOG.forEach(s=>{const p=horizontal(s.ra,s.dec,now);if(p.alt>-5){const q=project(p.az,p.alt,w,h);if(q.x>-30&&q.x<w+30&&q.y>-30&&q.y<h+30)positions.set(s.name,{...q,...p,star:s})}});
 // Constellation lines only connect stars that are both in the current field.
 ctx.strokeStyle='#83b9eb88';ctx.lineWidth=1.15;
 CONSTELLATIONS.forEach(c=>{ctx.beginPath();let started=false;c[1].forEach(n=>{const p=positions.get(n);if(!p){started=false;return}if(!started){ctx.moveTo(p.x,p.y);started=true}else ctx.lineTo(p.x,p.y)});ctx.stroke()});
 positions.forEach(p=>{const r=Math.max(1.4,Math.min(5,4.6-(p.star.mag+1)*.8))*Math.sqrt(zoom);ctx.beginPath();ctx.fillStyle=p.star.name===selectedStar?'#ffd27a':'rgba(224,238,255,.95)';ctx.shadowColor='#b8d9ff';ctx.shadowBlur=p.star.mag<1?8:2;ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;if(p.star.mag<1.6){ctx.fillStyle='#d5e5f7';ctx.font='11px system-ui';ctx.fillText(p.star.name,p.x+7,p.y-7)}});
 // Center reticle and cardinal heading label
 ctx.strokeStyle='#a9c8e9aa';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(w/2-10,h/2);ctx.lineTo(w/2+10,h/2);ctx.moveTo(w/2,h/2-10);ctx.lineTo(w/2,h/2+10);ctx.stroke();
 ctx.fillStyle='#a9c0da';ctx.font='12px system-ui';ctx.fillText(`${Math.round((centerAz+360)%360)}° · ${Math.round(centerAlt)}°`,12,h-14);
 $('#zoomLabel').textContent=Math.round(zoom*100)+' %';
 $('#skyStatus').textContent=currentMode==='live'?(sensorActive?'Live · Sensoren aktiv':'Live · Sensorfreigabe nötig'):`Karte · ${observer.name}`;
}
function zoomBy(f){zoom=Math.max(.65,Math.min(5,zoom*f));drawSky()}
$('#zoomIn').onclick=()=>zoomBy(1.25);$('#zoomOut').onclick=()=>zoomBy(1/1.25);
$('#resetMap').onclick=()=>{zoom=1;centerAz=currentMode==='live'?heading:180;centerAlt=currentMode==='live'?viewAlt:45;drawSky()};
canvas.addEventListener('pointerdown',e=>{if(currentMode==='live'&&sensorActive)return;drag={x:e.clientX,y:e.clientY,az:centerAz,alt:centerAlt};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag)return;const r=canvas.getBoundingClientRect(),fov=100/zoom;centerAz=drag.az-(e.clientX-drag.x)/Math.min(r.width,r.height)*fov;centerAlt=Math.max(-5,Math.min(90,drag.alt+(e.clientY-drag.y)/Math.min(r.width,r.height)*fov));drawSky()});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>canvas.addEventListener(ev,()=>drag=null));
canvas.addEventListener('click',e=>{if(drag)return;const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let nearest=null,dist=22;STAR_CATALOG.forEach(s=>{const p=horizontal(s.ra,s.dec,new Date()),q=project(p.az,p.alt,r.width,r.height),d=Math.hypot(q.x-x,q.y-y);if(p.alt>-5&&d<dist){dist=d;nearest=s}});if(nearest){selectedStar=nearest.name;$('#selectedStar').textContent=`${nearest.name} · ${nearest.constellation} · Helligkeit ${nearest.mag.toFixed(2)} mag`;$('#starDetail').classList.remove('hidden');drawSky()}});
function setMode(mode){currentMode=mode;const live=mode==='live';$('#mapModeBtn').classList.toggle('selected',!live);$('#liveModeBtn').classList.toggle('selected',live);$('#mapInfo').classList.toggle('hidden',live);$('#liveInfo').classList.toggle('hidden',!live);if(live){centerAz=heading;centerAlt=viewAlt}else if(sensorActive)stopSensors();drawSky()}
$('#mapModeBtn').onclick=()=>setMode('map');$('#liveModeBtn').onclick=()=>setMode('live');
function setSensorStatus(text,quality){$('#sensorStatus').textContent=text;$('#sensorQuality').textContent=quality||''}
async function startSensors(){
 try{
  if(!window.isSecureContext)throw Error('Sensorzugriff benötigt eine HTTPS-Verbindung.');
  if(!('DeviceOrientationEvent'in window))throw Error('Dieses Gerät stellt keine Geräteausrichtung bereit.');
  if(typeof DeviceOrientationEvent.requestPermission==='function'){const permission=await DeviceOrientationEvent.requestPermission();if(permission!=='granted')throw Error('Sensorfreigabe wurde nicht erteilt.')}
  window.removeEventListener('deviceorientation',onOrientation);
  window.addEventListener('deviceorientation',onOrientation,{passive:true});
  setSensorStatus('Freigabe erteilt – warte auf Sensordaten','Noch keine Sensordaten empfangen');
  $('#sensorText').textContent='Sensorfreigabe erteilt. Halte das iPhone aufrecht und drehe dich langsam.';
  // Some browsers emit no event immediately; a timeout reports the real state.
  setTimeout(()=>{if(!lastSensorAt||Date.now()-lastSensorAt>2500){sensorActive=false;setSensorStatus('Keine Sensordaten empfangen','Prüfe Safari-Berechtigungen und Gerätesensoren');drawSky()}},3000);
 }catch(e){sensorActive=false;setSensorStatus('Sensoren nicht verfügbar',e.message);$('#sensorText').textContent=e.message;drawSky()}
}
function onOrientation(e){
 if(e.alpha==null&&e.beta==null&&typeof e.webkitCompassHeading!=='number')return;
 lastSensorAt=Date.now();sensorActive=true;
 const screenAngle=(screen.orientation&&typeof screen.orientation.angle==='number')?screen.orientation.angle:(window.orientation||0);
 let h;
 if(typeof e.webkitCompassHeading==='number')h=e.webkitCompassHeading;
 else if(e.alpha!=null)h=(360-e.alpha+360)%360;
 if(h!=null){heading=(h+compassOffset+360)%360;}
 // In portrait, beta=0 means screen facing up and beta=90 means upright.
 // Landscape uses gamma to estimate elevation; portrait remains the recommended operating posture.
 let altitude=0;
 if(Number.isFinite(e.beta)){
   altitude=90-e.beta;
   if(Math.abs(screenAngle)===90&&Number.isFinite(e.gamma))altitude=90-Math.abs(e.gamma);
 }
 viewAlt=Math.max(-10,Math.min(90,altitude));
 centerAz=heading;centerAlt=viewAlt;
 $('#sensorReadout').textContent=`Kompass: ${Math.round(heading)}° · Höhe: ${Math.round(viewAlt)}°`;
 setSensorStatus('Sensoren aktiv','Ausrichtung wird laufend aktualisiert');
 drawSky();
}
function stopSensors(){window.removeEventListener('deviceorientation',onOrientation);sensorActive=false;setSensorStatus('Sensoren nicht aktiv','Live-Modus wartet auf Freigabe')}
$('#enableSensors').onclick=startSensors;
$('#calibrateSensors').onclick=()=>{compassOffset=(180-heading+360)%360;heading=180;centerAz=180;setSensorStatus('Kalibrierung übernommen','Die aktuelle Blickrichtung ist jetzt 180° auf der Karte');drawSky()};
function setLocation(lat,lon,name){observer={lat,lon,name};$('#locationText').textContent=`Standort: ${name} (${lat.toFixed(3)}°, ${lon.toFixed(3)}°).`;drawSky()}
$('#getLocation').onclick=()=>{if(!navigator.geolocation){$('#locationText').textContent='Standortbestimmung wird nicht unterstützt.';return}$('#locationText').textContent='Standort wird ermittelt …';navigator.geolocation.getCurrentPosition(p=>setLocation(p.coords.latitude,p.coords.longitude,'Mein Standort'),e=>$('#locationText').textContent=e.code===1?'Standortfreigabe abgelehnt. Hannover bleibt als Ausgangsstandort eingestellt.':'Standort derzeit nicht verfügbar. Hannover bleibt als Ausgangsstandort eingestellt.',{enableHighAccuracy:true,timeout:10000})};
$('#saveManualLocation').onclick=()=>{const lat=Number($('#manualLat').value),lon=Number($('#manualLon').value);if(!Number.isFinite(lat)||lat< -90||lat>90||!Number.isFinite(lon)||lon< -180||lon>180){$('#locationText').textContent='Bitte gültige Koordinaten eingeben (Breite −90 bis 90, Länge −180 bis 180).';return}setLocation(lat,lon,'Manueller Standort')};
async function renderDevices(){const items=await all('devices');$('#deviceList').innerHTML=items.length?items.map(x=>`<div class="list-item"><strong>${escapeHtml(x.name)}</strong><p>${escapeHtml(x.type)}${x.aperture?` · Öffnung ${x.aperture} mm`:''}${x.focal?` · Brennweite ${x.focal} mm`:''}</p></div>`).join(''):'<div class="panel"><p>Noch keine Geräte gespeichert.</p></div>'}
async function renderObservations(){const items=(await all('observations')).reverse();$('#observationList').innerHTML=items.length?items.map(x=>`<div class="list-item"><strong>${escapeHtml(x.title)}</strong><p>${new Date(x.date).toLocaleString('de-DE')} · ${escapeHtml(x.note||'Keine Notiz')}</p></div>`).join(''):'<div class="panel"><p>Deine Beobachtungen erscheinen hier.</p></div>'}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('#saveDevice').onclick=async()=>{const name=$('#deviceName').value.trim();if(!name){alert('Bitte gib deinem Gerät einen Namen.');return}await add('devices',{name,type:$('#deviceType').value,aperture:Number($('#aperture').value)||null,focal:Number($('#focal').value)||null});$('#deviceName').value=$('#aperture').value=$('#focal').value='';renderDevices()};
$('#saveObservation').onclick=async()=>{const title=$('#observation').value.trim();if(!title){alert('Bitte trage ein Beobachtungsobjekt ein.');return}await add('observations',{title,note:$('#observationNote').value.trim(),date:new Date().toISOString()});$('#observation').value=$('#observationNote').value='';renderObservations()};
$('#clearData').onclick=()=>{if(!confirm('Möchtest du alle lokal gespeicherten Geräte und Beobachtungen löschen?'))return;['devices','observations','settings'].forEach(n=>store(n,'readwrite').clear());renderDevices();renderObservations()};
window.addEventListener('resize',()=>{if($('#skyView').classList.contains('active'))drawSky()});
(async()=>{try{db=await openDB();if(!db)throw Error('IndexedDB nicht verfügbar');await renderDevices();await renderObservations()}catch(e){console.error(e)}$('#manualLat').value=observer.lat;$('#manualLon').value=observer.lon;$('#locationText').textContent='Ausgangsstandort: Hannover. Du kannst deinen Standort automatisch oder manuell ändern.';drawSky()})();

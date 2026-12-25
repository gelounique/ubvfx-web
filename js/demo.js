/* UBVFX – Live-Demo: rechnet jeden Frame mit der echten Engine. Erst schnell und grob, dann scharf, danach läuft die Schleife aus dem Speicher. */
(function(){
  'use strict';
  var $=function(s){return document.querySelector(s)},R=$('#vd');if(!R)return;
  var FPS=25,PH=innerWidth<=760,W=PH?640:854,H=PH?360:480,LW=PH?240:284,LH=PH?135:160,CATS=['Flash','Zoom','Whip','Spin','Warp','Wipe','Impact','Look'];
  var RED=matchMedia('(prefers-reduced-motion: reduce)').matches,cv=$('#vC'),g=cv.getContext('2d'),tmp=document.createElement('canvas'),tg=tmp.getContext('2d'),sc=document.createElement('canvas'),sg=sc.getContext('2d',{willReadFrequently:true});cv.width=W;cv.height=H;tmp.width=LW;tmp.height=LH;
  var SL=[['speed','Speed',50,400,'%'],['intensity','Intensity',0,200,''],['snap','Snap',0,100,''],['blur','Blur',0,100,''],['shake','Shake',0,100,''],['flash','Flash',0,100,''],['glow','Glow',0,100,''],['rgb','RGB Split',0,100,'']];
  var L=[],by={},cat=0,cur=null,v={},pool=[],free=[],ver=0,tl=null,lo=[],hi=[],pos=0,playing=!RED,auto=false,seen=false,clip=null,clips={},busy={},jid=0,started=false,shown=-1,flip=false;
  function T(de,en){return window.UBLang&&UBLang.get()==='en'?en:de}
  /* ---------- Clips ---------- */
  function img(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  function sheet(n){if(clips[n])return Promise.resolve(clips[n]);return img('assets/clip'+n+(PH?'-m':'')+'.webp?v=1').then(function(im){var w=im.naturalWidth/8,h=w*480/854;h=im.naturalHeight/Math.round(im.naturalHeight/h);function f(o){return function(c,i,W,H){var j=i+o;c.drawImage(im,(j%8)*w,(j/8|0)*h,w,h,0,0,W,H)}}return clips[n]={a:{n:13,d:f(0)},b:{n:30,d:f(13)}}})}
  function pp(i,n){if(n<2)return 0;i=Math.abs(i)%(2*n-2);return i<n?i:2*n-2-i}
  function src(c,f,W,H){var s;if(cur.cut&&f<0){s=clip.a;s.d(c,s.n-1-pp(-f-1,s.n),W,H)}else{s=clip.b;s.d(c,pp(cur.cut?f:f+tl.pre+tl.lead,s.n),W,H)}}
  /* ---------- Zeitleiste ---------- */
  function lay(){var k=FPS*100/v.speed,pre,post;if(cur.cat===7)tl={pre:0,post:58,lead:0,tail:0};else{pre=Math.max(1,Math.round(cur.pre*k));post=Math.max(1,Math.round(cur.post*k));tl={pre:pre,post:post,lead:8,tail:cur.cut?11:9}}
    tl.n=tl.lead+tl.pre+tl.post+tl.tail;tl.hit=tl.lead+tl.pre;var h='',i;for(i=0;i<tl.n;i++)h+=i>=tl.lead&&i<tl.n-tl.tail?'<i class="e"></i>':'<i></i>';$('#vF').innerHTML=h;$('#vH').style.left=tl.hit/tl.n*100+'%';$('#vH').classList.toggle('none',cur.cat===7);R.classList.toggle('nocut',!cur.cut);$('#vT').setAttribute('aria-valuemax',tl.n-1);lo=[];hi=[];if(pos>=tl.n)pos=0;shown=-1}
  function fx(i){return i>=tl.lead&&i<tl.n-tl.tail}
  function args(i){var f=i-tl.hit,P,dP;if(cur.cat===7){P=0;dP=.02}else{P=f<0?f/tl.pre:f/tl.post;dP=f<0?1/tl.pre:1/tl.post}var k=f+tl.pre;return[cur.fx,P,dP,k,k/FPS,v.intensity,v.snap,v.blur,v.shake,v.flash,v.glow,v.rgb,v.grain,v.angle,v.color,.5,.5,1,1,v.ei,v.ix1,v.iy1,v.ix2,v.iy2,v.eo,v.ox1,v.oy1,v.ox2,v.oy2,flip?/^(whip_(up|down|drop|bounce)|dash_down|stretch_up|slice_down|split_down|flip_v|film_roll|flash_smear|melt|curtain_flash|blinds|shutter)$/.test(cur.id)?2:1:0]}
  /* ---------- Rechnen ---------- */
  function next(){var s=Math.floor(pos),k,i,n=tl.n;for(k=0;k<n;k++){i=(s+k)%n;if(fx(i)&&(!lo[i]||lo[i].v!==ver)&&(!hi[i]||hi[i].v!==ver)&&!busy['l'+i+'.'+ver])return[i,0]}for(k=0;k<n;k++){i=(s+k)%n;if(fx(i)&&(!hi[i]||hi[i].v!==ver)&&!busy['h'+i+'.'+ver])return[i,1]}return null}
  function pump(){if(!cur||!clip||!tl||!seen)return;while(free.length){var j=next();if(!j)return;var w=j[1]?W:LW,h=j[1]?H:LH;if(sc.width!==w||sc.height!==h){sc.width=w;sc.height=h}src(sg,j[0]-tl.hit,w,h);var d=sg.getImageData(0,0,w,h),k=free.pop(),id=++jid;busy[(j[1]?'h':'l')+j[0]+'.'+ver]=1;k.job={i:j[0],hi:j[1],v:ver,w:w,h:h};k.postMessage({id:id,w:w,h:h,buf:d.data.buffer,a:args(j[0])},[d.data.buffer])}}
  function got(e){var k=e.target,d=e.data;if(d.fail){fail();return}if(d.ready){free.push(k);if(d.list)list(d.list);pump();return}
    var j=k.job;delete busy[(j.hi?'h':'l')+j.i+'.'+j.v];var old=(j.hi?hi:lo)[j.i];if(j.v>=ver0&&j.i<tl.n&&(!old||old.v<=j.v)){var im=new ImageData(new Uint8ClampedArray(d.buf),j.w,j.h);(j.hi?hi:lo)[j.i]={v:j.v,im:im};if(Math.floor(pos)===j.i)shown=-1;R.classList.add('ok')}free.push(k);pump()}
  var ver0=0;
  function dirty(layout){ver++;busy={};if(layout){ver0=ver;lay()}pump()}
  function fail(){$('#vL').innerHTML='<span>'+T('Die Demo konnte nicht laden. Seite neu laden hilft meistens.','The demo could not load. Reloading usually helps.')+'</span>'}
  function draw(i){var h=hi[i],l=lo[i];if(!fx(i)){src(g,i-tl.hit,W,H);return true}
    if(h&&(h.v===ver||!l||l.v<h.v)){g.putImageData(h.im,0,0);return true}if(l){tg.putImageData(l.im,0,0);g.imageSmoothingQuality='high';g.drawImage(tmp,0,0,W,H);return true}return false}
  var last=0,dot=$('#vP'),slider=$('#vT');
  function loop(ms){requestAnimationFrame(loop);if(!tl||!clip||!seen)return;var dt=Math.min(120,ms-last);last=ms;if(playing&&!drag){var q=pos+dt*FPS/1000;if(q>=tl.n){q=0;cued=false;if(auto){step(1,true);return}}pos=q;if(snd&&!cued)cue()}var i=Math.min(tl.n-1,Math.floor(pos));if(i!==shown&&draw(i)){shown=i;ez.dot(cur.cat===7||!fx(i)?null:i<tl.hit?(i-tl.hit)/tl.pre:(i-tl.hit)/tl.post);dot.style.left=(i+.5)/tl.n*100+'%';slider.setAttribute('aria-valuenow',i)}}
  /* ---------- Bedienung ---------- */
  function defs(d){var o={speed:100,intensity:100,snap:50,blur:50,color:d.v.color,angle:d.v.angle,grain:d.v.grain};['shake','flash','glow','rgb'].forEach(function(k){o[k]=d.v[k]});return Object.assign(o,UBEase.DEF)}
  function pick(id,keep){var d=by[id];if(!d)return;var was=v;cur=d;v=defs(d);if(keep&&was.speed){v.speed=was.speed;UBEase.KEYS.forEach(function(k){v[k]=was[k]})}$('#vN').textContent=d.name;$('#vK').textContent=CATS[d.cat];sliders();ease();marks();pos=0;cued=false;quiet();dirty(true)}
  function marks(){[].forEach.call($('#vLi').children,function(b){var o=b.dataset.id===cur.id;if(o!==b.classList.contains('on'))b.classList.toggle('on',o);if(o){var q=$('#vLi'),t=b.offsetTop-q.offsetTop;if(t<q.scrollTop||t+50>q.scrollTop+q.clientHeight)q.scrollTop=Math.max(0,t-q.clientHeight/2+25)}})}
  function tab(c){cat=c;[].forEach.call($('#vCh').children,function(b){b.classList.toggle('on',+b.dataset.c===c)});var h='';L.forEach(function(d){if(c<0?d.cat<6:d.cat===c)h+='<button type="button" data-id="'+d.id+'">'+d.name+'</button>'});$('#vLi').innerHTML=h;$('#vLi').scrollTop=0;if(cur)marks()}
  function step(n,k){var a=L.filter(function(d){return cat<0?d.cat<6:d.cat===cat}),i=a.indexOf(cur);pick(a[(i+n+a.length)%a.length].id,k)}
  function list(l){L=l;l.forEach(function(d){by[d.id]=d});var n=[0,0,0,0,0,0,0,0];l.forEach(function(d){n[d.cat]++});$('#vCh').innerHTML=CATS.map(function(c,i){return'<button type="button" data-c="'+i+'">'+c+'<em>'+n[i]+'</em></button>'}).join('');tab(want||0);sheet(1).then(function(c){if(!clip)clip=c;pick(want?first(want):'flash_burst')}).catch(fail)}
  function first(c){return(L.filter(function(d){return d.cat===c})[0]||L[0]).id}
  var want=0;
  $('#vCh').addEventListener('click',function(e){var b=e.target.closest('button');if(b){tab(+b.dataset.c);if(cur.cat!==cat)pick(first(cat))}});
  $('#vLi').addEventListener('click',function(e){var b=e.target.closest('button');if(b)pick(b.dataset.id)});
  function on(p){playing=p;R.classList.toggle('paused',!p);$('#vPlay').setAttribute('aria-label',p?T('Pause','Pause'):T('Abspielen','Play'))}on(playing);
  $('#vPlay').onclick=function(){on(!playing)};$('#vPrev').onclick=function(){step(-1)};$('#vNext').onclick=function(){step(1)};
  $('#vAuto').onclick=function(){auto=!auto;this.setAttribute('aria-pressed',auto);if(auto)on(true)};
  /* ---------- Sound: zu jedem Effekt der passende, Peak auf dem Hit ---------- */
  var snd=false,cued=false,AC=null,buf={},voice=null;
  function buffer(q){return buf[q.id]||(buf[q.id]=fetch('assets/sfx/'+q.id+'.mp3?v=1').then(function(r){if(!r.ok)throw r.status;return r.arrayBuffer()}).then(function(b){return new Promise(function(ok,no){AC.decodeAudioData(b,ok,no)})}))}
  function quiet(){if(voice){try{voice.stop()}catch(e){}voice=null}}
  function cue(){var q=UBSfx.auto({id:cur.id,cat:cur.cat,look:cur.cat===7}),lead=(tl.hit-pos)/FPS;if(!q||lead>q.hit+.05)return;cued=true;if(lead<-.12)return;var at=AC.currentTime+lead-q.hit;buffer(q).then(function(b){if(!snd)return;var n=AC.createBufferSource(),late=Math.max(0,AC.currentTime-at);if(late>q.hit+.2)return;quiet();n.buffer=b;n.connect(AC.destination);n.start(Math.max(AC.currentTime,at),late);voice=n}).catch(function(){})}
  $('#vSnd').onclick=function(){snd=!snd;this.setAttribute('aria-pressed',snd);if(!snd)return quiet();AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();var q=cur&&UBSfx.auto({id:cur.id,cat:cur.cat,look:cur.cat===7});if(q)buffer(q).catch(function(){});pos=0;cued=false;on(true)};
  $('#vFlip').onclick=function(){flip=!flip;this.setAttribute('aria-pressed',flip);dirty(false)};
  function toX(s){return s[0]==='speed'?Math.log2(v.speed/50)/3*300:v[s[0]]}
  function sliders(){var h='';SL.forEach(function(s){h+='<label><span class="notranslate">'+s[1]+'</span><output>'+v[s[0]]+s[4]+'</output><input type="range" min="0" max="'+(s[0]==='speed'?300:s[3])+'" step="1" value="'+toX(s)+'" data-k="'+s[0]+'" aria-label="'+s[1]+'" style="--v:'+toX(s)/(s[0]==='speed'?300:s[3])*100+'%"></label>'});$('#vS').innerHTML=h}
  $('#vS').addEventListener('input',function(e){var i=e.target,k=i.dataset.k,s=SL.filter(function(q){return q[0]===k})[0];v[k]=k==='speed'?Math.round(50*Math.pow(2,i.value/100)/5)*5:+i.value;i.style.setProperty('--v',i.value/i.max*100+'%');i.previousElementSibling.textContent=v[k]+s[4];dirty(k==='speed');if(k==='snap')ez.paint()});
  /* ---------- Easing: derselbe Kurven-Editor wie im Panel ---------- */
  var ez=UBEase.editor({get:function(){return v},id:function(){return cur&&cur.id},change:function(){ease();dirty(false)}}),box=$('#vE');v=Object.assign({snap:50},UBEase.DEF);box.appendChild(ez.el);
  function ease(){var look=cur.cat===7,b=$('#vS [data-k=snap]');box.classList.toggle('off',look);ez.paint();if(b)b.parentNode.classList.toggle('off',!look&&v.ei!==1&&v.eo!==1)}
  var drag=false;function scrub(e){var r=slider.getBoundingClientRect();pos=Math.max(0,Math.min(tl.n-.01,(e.clientX-r.left)/r.width*tl.n))}
  slider.addEventListener('pointerdown',function(e){if(!tl)return;drag=true;slider.setPointerCapture(e.pointerId);scrub(e)});slider.addEventListener('pointermove',function(e){if(drag)scrub(e)});['pointerup','pointercancel'].forEach(function(n){slider.addEventListener(n,function(){if(drag){drag=false;on(false)}})});
  slider.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d&&tl){e.preventDefault();on(false);pos=(Math.floor(pos)+d+tl.n)%tl.n}});
  /* ---------- Clips wechseln / eigene ---------- */
  var bc=[].slice.call(R.querySelectorAll('[data-clip]'));
  function use(c,b){clip=c;bc.forEach(function(x){x.classList.toggle('on',x===b)});ver0=ver+1;dirty(false);lo=[];hi=[];shown=-1}
  bc.forEach(function(b){b.onclick=function(){sheet(+b.dataset.clip).then(function(c){use(c,b)}).catch(function(){})}});
  function cover(c,m,mw,mh,W,H,z){var s=Math.max(W/mw,H/mh)*(z||1),w=mw*s,h=mh*s;c.drawImage(m,(W-w)/2,(H-h)/2,w,h)}
  function frames(fs){return{n:fs.length,d:function(c,i,W,H){c.drawImage(fs[Math.min(i,fs.length-1)],0,0,W,H)}}}
  function read(f,n,end){
    if(/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|avif|heic)$/i.test(f.name)){var u=URL.createObjectURL(f);return img(u).then(function(m){return{n:n,d:function(c,i,W,H){cover(c,m,m.naturalWidth,m.naturalHeight,W,H,1.04+.05*i/n)}}})}
    return new Promise(function(ok,no){var m=document.createElement('video'),u=URL.createObjectURL(f),fs=[],i=0,t0=0,to=setTimeout(no,25000);m.muted=true;m.playsInline=true;m.preload='auto';m.onerror=no;m.src=u;m.load();
      function grab(){var c=document.createElement('canvas');c.width=W;c.height=H;cover(c.getContext('2d'),m,m.videoWidth,m.videoHeight,W,H);fs.push(c);if(++i<n&&t0+i/FPS<m.duration-.02)seek();else{clearTimeout(to);ok(frames(fs))}}
      function seek(){m.currentTime=t0+i/FPS+.001}
      m.onloadeddata=function(){m.onloadeddata=null;t0=end?Math.max(0,m.duration-n/FPS-.06):Math.min(.2,m.duration/4);m.onseeked=function(){requestAnimationFrame(grab)};seek()}})}
  $('#vOwn').onclick=function(){$('#vFile').click()};
  $('#vFile').onchange=function(){var fs=[].slice.call(this.files);this.value='';if(!fs.length)return;var m=$('#vM');m.textContent=T('Lese deine Clips …','Reading your clips …');var two=fs.length>1;Promise.all([read(fs[0],13,two),read(two?fs[1]:fs[0],30,false)]).then(function(r){use({a:r[0],b:r[1]},null);if(auto)$('#vAuto').click();on(true);m.textContent=two?T('Deine Clips laufen. Sie bleiben nur in deinem Browser.','Your clips are in. They stay in your browser only.'):T('Dein Clip läuft vor und nach dem Cut. Für einen echten Schnitt zwei Dateien auswählen.','Your clip runs before and after the cut. Pick two files for a real cut.')}).catch(function(){m.textContent=T('Diese Datei konnte der Browser nicht lesen.','Your browser could not read this file.')})};
  [].forEach.call(document.querySelectorAll('.hear[data-cat]'),function(b){b.addEventListener('click',function(){var c=+b.dataset.cat;if(L.length){tab(c);pick(first(c));on(true)}else want=c;$('#vd').scrollIntoView({behavior:RED?'auto':'smooth',block:'center'})})});
  /* ---------- Start erst, wenn die Demo in die Nähe kommt ---------- */
  function start(){if(started)return;started=true;var n=Math.max(1,Math.min(PH?2:4,(navigator.hardwareConcurrency||2)-1)),i,k;for(i=0;i<n;i++){k=new Worker('js/worker.js?v=3');k.onmessage=got;k.onerror=fail;k.postMessage({init:1,list:i===0});pool.push(k)}requestAnimationFrame(loop)}
  new IntersectionObserver(function(e){if(e[0].isIntersecting)start()},{rootMargin:'900px'}).observe(R);
  new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen)pump()},{rootMargin:'200px'}).observe(R);
  window.UBVfxDemo={pick:pick,state:function(){return{cur:cur&&cur.id,n:tl&&tl.n,lo:lo.filter(function(x){return x&&x.v===ver}).length,hi:hi.filter(function(x){return x&&x.v===ver}).length,snd:snd,cued:cued,voice:!!voice,flip:flip,workers:pool.length,pos:pos}}};
})();

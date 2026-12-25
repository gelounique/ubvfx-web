/* UBVFX – Live-Demo: Im Rahmen läuft das echte Panel (Ordner panel/, dieselben Dateien wie in After Effects und Premiere Pro).
   Hier steckt nur das, was sonst Adobe liefert: eine kleine Timeline mit Schnitten, Song, Markern und Ebenen. host() beantwortet dieselben Aufrufe wie panel/host/ubvfx.jsx. */
(function(){
  'use strict';
  var $=function(s){return document.querySelector(s)},R=$('#vd'),T=$('#tlx');if(!R||!T)return;
  var FPS=25,LEN=148,CUTS=[21,42,63,85,127],SHOT=[0,1,2,3,4,5],L=[],M=[],SEL=[],clip=-1,t=84,id=1,F=$('#dkI'),fr=$('#dkF'),started=false,want=null,RED=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tr(de,en){return window.UBLang&&UBLang.get()==='en'?en:de}
  function P(){try{return F.contentWindow&&F.contentWindow.UBVFX?F.contentWindow:null}catch(e){return null}}
  function near(a,f,w){var b=null;a.forEach(function(x){if(Math.abs(x-f)<=w&&(b===null||Math.abs(x-f)<Math.abs(b-f)))b=x});return b}
  function bad(m){return{ok:false,error:m}}
  function current(){var s=L.filter(function(l){return SEL.indexOf(l.id)>=0});if(s.length||clip>=0)return s;s=L.filter(function(l){return l.start<=t&&l.end>t}).sort(function(a,b){return b.lane-a.lane});return s.slice(0,1)}
  function edge(i){return[i?CUTS[i-1]:0,i<CUTS.length?CUTS[i]:LEN]}
  function spots(o){var w=o.where||'playhead',a,b=[],i,st;
    if(w==='playhead'){a=o.snapTo>0?near(CUTS,t,o.snapTo):null;return[a===null?t:a]}
    if(w==='cuts')b=CUTS.slice();else if(w==='selected'){if(clip<0)return'Select the clips first.';b=edge(clip).filter(function(x){return x>0&&x<LEN})}else if(w==='markers'){if(!M.length)return'No markers found in this range.';b=M.slice()}else if(w==='frames'){b=(o.frames||[]).filter(function(x){return x>=0&&x<LEN});if(!b.length)return'The song has no beats between In and Out.'}
    else if(w==='beats'){st=60/o.bpm*(o.beats||1)*FPS;for(i=t;i<LEN-.5;i+=st)b.push(Math.round(i));if(!b.length)return'Put the playhead on the first beat.'}
    if(o.nth>1)b=b.filter(function(x,i){return i%o.nth===0});return b}
  function lane(a,b){var n=0;while(L.some(function(l){return l.lane===n&&l.start<b&&l.end>a}))n++;return n}
  function copy(o){return JSON.parse(JSON.stringify(o))}
  var H={
    ubv_info:function(){var c=current(),r={host:'PPRO',version:'web',installed:true,open:true,name:'Demo timeline',w:3840,h:2160,fps:FPS,t:t,cut:near(CUTS,t,12),cuts:CUTS.length,markers:M.length};if(c.length)r.sel={id:'C'+c[0].id,name:c[0].name,v:c[0].v,pre:c[0].pre,post:c[0].post,len:c[0].end-c[0].start,count:c.length};return r},
    ubv_apply:function(o){var s,i,it,e,n=[],look=o.items[0].look;if(look){e=clip>=0?edge(clip):[0,LEN];s=[e[0]]}else s=spots(o);if(typeof s==='string')return bad(s);
      s.forEach(function(h,k){it=copy(o.items[k%o.items.length]);if(look){it.pre=0;it.post=e[1]-e[0]}if(h-it.pre<0)it.pre=h;it.post=Math.max(1,Math.min(it.post,LEN-h));if(s.length>1){it.v.seed=(it.v.seed||1)+k;if(o.alt&&k%2)it.v.flip=(((it.v.flip||1)-1)^(it.axis||1))+1}var l={id:id++,name:it.name,v:it.v,pre:it.pre,post:it.post,look:it.look,start:h-it.pre,hit:h,end:h+it.post,mark:o.marker&&!look,snd:it.sound&&!look?{name:it.sound.name,a:h/FPS-it.sound.hit,b:h/FPS-it.sound.hit+it.sound.len}:null};l.lane=lane(l.start,l.end);l.fresh=true;L.push(l);n.push(l.id)});
      SEL=n;clip=-1;if(!look)t=s[0];paint();return{n:n.length,first:s[0],sounds:0,mute:'',fps:FPS}},
    ubv_update:function(o){var c=current();c.forEach(function(l){if(o.v)Object.keys(o.v).forEach(function(k){l.v[k]=o.v[k]});if(o.pre!==undefined&&!o.look){l.pre=Math.min(o.pre,l.hit);l.post=Math.min(o.post,LEN-l.hit);l.start=l.hit-l.pre;l.end=l.hit+l.post}if(o.name)l.name=o.name});paint();return{n:c.length}},
    ubv_seek:function(o){var b=null;CUTS.forEach(function(c){if(o.dir>0&&c>t&&b===null)b=c;if(o.dir<0&&c<t)b=c});if(b!==null){t=b;SEL=[];paint()}return b||0},
    ubv_song:function(){return{path:'../assets/demo-beat.mp3?v=1',name:'Demo beat.wav',offset:0,scale:1,a:0,b:LEN/FPS,fps:FPS,range:[0,LEN]}},
    ubv_marks:function(o){var n=0;o.frames.forEach(function(f){if(f>=0&&f<LEN){if(M.indexOf(f)<0)M.push(f);n++}});M.sort(function(a,b){return a-b});paint();return{n:n}},
    ubv_clean:function(o){var n=L.length;if(!o.dry){L=[];SEL=[];paint()}return{n:n}}
  };
  function host(f,a){if(!H[f])return{ok:true,r:0};var r=H[f](a||{});return r&&r.ok===false?r:{ok:true,r:r}}
  /* ---------- Timeline zeichnen ---------- */
  var body=T.querySelector('.tl-b'),last='';
  function pc(f){return f/LEN*100+'%'}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
  function paint(){
    var lanes=L.reduce(function(m,l){return Math.max(m,l.lane+1)},1),sl=[],h='',i,s=L.filter(function(l){return l.snd});
    h+='<div class="tl-r" aria-hidden="true">';for(i=0;i<=LEN;i+=FPS)h+='<i style="left:'+pc(i)+'" class="b"><em>'+i/FPS+' s</em></i>';M.forEach(function(m){h+='<u style="left:'+pc(m)+'"></u>'});h+='</div>';
    h+='<div class="tl-k v2" style="--n:'+lanes+'"><span class="tl-n">V2</span><div>'+(L.length?'':'<span class="tl-e">'+tr('Hier landet deine Ebene','Your layer lands here')+'</span>');L.forEach(function(l){h+='<button type="button" class="tl-l'+(SEL.indexOf(l.id)>=0?' on':'')+(l.fresh?' in':'')+(l.look?' lk':'')+'" data-l="'+l.id+'" style="left:'+pc(l.start)+';width:'+pc(l.end-l.start)+';--l:'+l.lane+';--h:'+(l.pre/(l.end-l.start)*100)+'%" title="'+esc(l.name)+'"><span>'+esc(l.name)+'</span>'+(l.mark?'<i></i>':'')+'</button>';l.fresh=false});h+='</div></div>';
    h+='<div class="tl-k v1"><span class="tl-n">V1</span><div>';SHOT.forEach(function(k,i){var e=edge(i);h+='<button type="button" class="tl-c'+(clip===i?' on':'')+'" data-c="'+i+'" style="left:'+pc(e[0])+';width:'+pc(e[1]-e[0])+';--s:'+k+'" aria-label="Clip '+(i+1)+'"></button>'});h+='</div></div>';
    h+='<div class="tl-k a1"><span class="tl-n">A1</span><div><div class="tl-w"></div></div></div>';
    if(s.length){h+='<div class="tl-k a2"><span class="tl-n">A2</span><div>';s.forEach(function(l){var a=Math.max(0,l.snd.a*FPS),b=Math.min(LEN,l.snd.b*FPS);h+='<span class="tl-s" style="left:'+pc(a)+';width:'+pc(b-a)+'">'+esc(l.snd.name)+'</span>'});h+='</div></div>'}
    h+='<div class="tl-p" aria-hidden="true"><b style="left:'+pc(t)+'"></b></div>';if(h!==last){body.innerHTML=h;last=h}body.setAttribute('aria-valuenow',t);$('#tlN').textContent=L.length?L.length+' '+(L.length===1?tr('Ebene','layer'):tr('Ebenen','layers')):'';$('#tlX').hidden=!L.length&&!M.length;
  }
  var tick=0;function tell(){clearTimeout(tick);tick=setTimeout(function(){var p=P();if(p)p.UBVFX.refresh()},90)}
  function at(e){var r=body.querySelector('.tl-p').getBoundingClientRect();return Math.max(0,Math.min(LEN-1,Math.round((e.clientX-r.left)/r.width*LEN)))}
  var drag=false,sx=0;
  body.addEventListener('pointerdown',function(e){if(e.target.closest('.tl-l,.tl-c')){sx=e.clientX;return}drag=true;body.setPointerCapture(e.pointerId);t=at(e);SEL=[];paint();tell()});
  body.addEventListener('pointermove',function(e){if(drag){t=at(e);paint();tell()}});['pointerup','pointercancel'].forEach(function(n){body.addEventListener(n,function(){drag=false})});
  body.addEventListener('click',function(e){var l=e.target.closest('.tl-l'),c=e.target.closest('.tl-c');if(l){SEL=[+l.dataset.l];clip=-1;L.forEach(function(x){if(x.id===SEL[0])t=Math.min(LEN-1,x.hit)});paint();tell()}else if(c){var i=+c.dataset.c;clip=clip===i?-1:i;SEL=[];t=at(e);paint();tell()}});
  body.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d&&e.target===body){e.preventDefault();t=Math.max(0,Math.min(LEN-1,t+d*(e.shiftKey?10:1)));SEL=[];paint();tell()}});
  $('#tlX').onclick=function(){L=[];M=[];SEL=[];clip=-1;t=84;paint();tell()};
  /* ---------- Vorschaubilder im Panel: drei Paare oder eigene Clips ---------- */
  var bc=[].slice.call(T.querySelectorAll('[data-clip]'));
  function img(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  function grab(n,draw){var c=document.createElement('canvas'),g,o=[],i;c.width=320;c.height=180;g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';for(i=0;i<n;i++){draw(g,i,320,180);o.push(g.getImageData(0,0,320,180).data)}return o}
  function use(a,b,btn){var p=P();if(!p)return;p.UVFX.setClips(a,b);p.UBVFX.redraw();bc.forEach(function(x){x.classList.toggle('on',x===btn)})}
  bc.forEach(function(b){b.onclick=function(){img('assets/clip'+b.dataset.clip+'-m.webp?v=1').then(function(im){function f(o){return function(g,i,w,h){i+=o;g.drawImage(im,(i%8)*640,(i/8|0)*360,640,360,0,0,w,h)}}use(grab(13,f(0)),grab(30,f(13)),b)}).catch(function(){})}});
  function cover(c,m,mw,mh,W,H,z){var s=Math.max(W/mw,H/mh)*(z||1),w=mw*s,h=mh*s;c.drawImage(m,(W-w)/2,(H-h)/2,w,h)}
  function read(f,n,end){
    if(/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|avif|heic)$/i.test(f.name))return img(URL.createObjectURL(f)).then(function(m){return grab(n,function(c,i,W,H){cover(c,m,m.naturalWidth,m.naturalHeight,W,H,1.04+.05*i/n)})});
    return new Promise(function(ok,no){var m=document.createElement('video'),fs=[],i=0,t0=0,to=setTimeout(no,25000);m.muted=true;m.playsInline=true;m.preload='auto';m.onerror=no;m.src=URL.createObjectURL(f);m.load();
      function one(){fs.push(grab(1,function(c,k,W,H){cover(c,m,m.videoWidth,m.videoHeight,W,H)})[0]);if(++i<n&&t0+i/FPS<m.duration-.02)seek();else{clearTimeout(to);ok(fs)}}
      function seek(){m.currentTime=t0+i/FPS+.001}
      m.onloadeddata=function(){m.onloadeddata=null;t0=end?Math.max(0,m.duration-n/FPS-.06):Math.min(.2,m.duration/4);m.onseeked=function(){requestAnimationFrame(one)};seek()}})}
  $('#vOwn').onclick=function(){$('#vFile').click()};
  $('#vFile').onchange=function(){var fs=[].slice.call(this.files);this.value='';if(!fs.length)return;var m=$('#vM');m.textContent=tr('Lese deine Clips …','Reading your clips …');var two=fs.length>1;Promise.all([read(fs[0],13,two),read(two?fs[1]:fs[0],30,false)]).then(function(r){use(r[0],r[1].length>1?r[1]:r[1].concat(r[1]),null);m.textContent=two?tr('Deine Clips laufen in der Vorschau. Sie bleiben nur in deinem Browser.','Your clips are in the preview. They stay in your browser only.'):tr('Dein Clip läuft vor und nach dem Cut. Für einen echten Schnitt zwei Dateien auswählen.','Your clip runs before and after the cut. Pick two files for a real cut.')}).catch(function(){m.textContent=tr('Diese Datei konnte der Browser nicht lesen.','Your browser could not read this file.')})};
  /* ---------- Panel laden, andocken ---------- */
  function ready(){var p=P();if(!p)return setTimeout(ready,120);fr.classList.add('ok');if(want!==null){show(want);want=null}}
  function show(c){var p=P(),d;if(!p){want=c;start();return}p.UBVFX.cat(p.UVFX.CATS[c]);d=p.UVFX.list.filter(function(x){return x.cat===c})[0];if(d)p.UBVFX.pick(d.id)}
  function start(){if(started)return;started=true;F.src='panel/index.html?v='+F.dataset.v;F.onload=ready}
  R.querySelectorAll('.dk-sz button').forEach(function(b){b.onclick=function(){R.classList.toggle('slim',b.dataset.w==='slim');R.querySelectorAll('.dk-sz button').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)})}});
  [].forEach.call(document.querySelectorAll('.hear[data-cat]'),function(b){b.addEventListener('click',function(){show(+b.dataset.cat);R.scrollIntoView({behavior:RED?'auto':'smooth',block:'start'})})});
  new IntersectionObserver(function(e){if(e[0].isIntersecting)start()},{rootMargin:'900px'}).observe(R);
  window.addEventListener('ub-lang',function(){last='';paint()});
  window.UBVfxTimeline={host:host,state:function(){return{t:t,layers:L,marks:M,sel:SEL,clip:clip,ready:!!P()}}};paint();
})();

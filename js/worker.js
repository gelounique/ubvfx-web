/* UBVFX-Engine (WebAssembly) im Hintergrund: ein Bild rein, ein Bild raus */
var x,nop=new Proxy({},{get:function(){return function(){return 0}}});
function str(p){var m=new Uint8Array(x.memory.buffer),s='';while(m[p])s+=String.fromCharCode(m[p++]);return s}
function load(u){return fetch(u).then(function(r){if(!r.ok)throw r.status;return r.arrayBuffer()}).then(function(b){return WebAssembly.instantiate(b,{wasi_snapshot_preview1:nop,env:nop})})}
onmessage=function(e){var d=e.data;
  if(d.init){load('engine.wasm?v=3').catch(function(){return load('engine-base.wasm?v=3')}).then(function(r){x=r.instance.exports;if(x._initialize)x._initialize();var L=null,i,n;if(d.list){L=[];n=x.uv_count();for(i=0;i<n;i++)L.push({fx:i+1,id:str(x.uv_id(i)),name:str(x.uv_name(i)),cat:x.uv_num(i,0),pre:x.uv_num(i,1),post:x.uv_num(i,2),cut:!!x.uv_num(i,10),v:{shake:x.uv_num(i,3),flash:x.uv_num(i,4),glow:x.uv_num(i,5),rgb:x.uv_num(i,6),grain:x.uv_num(i,7),angle:x.uv_num(i,8),color:x.uv_num(i,9)}})}postMessage({ready:1,list:L})}).catch(function(q){postMessage({fail:String(q)})});return}
  var s=new Uint8ClampedArray(d.buf),p=x.uv_alloc(d.w,d.h),a=d.a;new Uint8ClampedArray(x.memory.buffer,p,s.length).set(s);x.uv_render.apply(null,a);s.set(new Uint8ClampedArray(x.memory.buffer,p,s.length));postMessage({id:d.id,buf:d.buf},[d.buf])};

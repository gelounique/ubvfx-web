/* UNIQUEBABY · UBVFX "Echo Ring" (WebGL): dieselbe Formel wie im App-Icon, nur lebendig. Ein Bildrahmen mitten in einer Spin-Transition: Der helle Rahmen ist gerade auf dem Hit gelandet,
   dahinter hängen die Frames, aus denen er kommt. Auto-Init: <canvas data-vfx-ring> (Hintergrund) · data-vfx-ring="hero" (reagiert nur auf window.UBVfxHit()).
   window.UBVfxHit(0..1) lässt ihn eine Vierteldrehung weiterschlagen. Zeichnet nur, wenn er sichtbar ist. */
(function(){
  'use strict';
  var RED=matchMedia('(prefers-reduced-motion: reduce)').matches,N=22,REST=-14*Math.PI/180,hits=[];
  var VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS='precision highp float;uniform vec2 u;uniform float h;uniform vec3 f['+N+'];'
  +'void main(){vec2 p=(gl_FragCoord.xy/u*2.-1.)*vec2(1.,-1.);float r=length(p);if(r>1.){gl_FragColor=vec4(0.);return;}'
  +'float ra=h*.282,px=2.2/u.x,E=0.;for(int i=0;i<'+N+';i++){vec3 q=f[i];float e=q.z,L=i==0?1.:0.;vec2 v=abs(vec2(p.x*q.x+p.y*q.y,p.y*q.x-p.x*q.y))-(h-ra);'
  +'float d=abs(length(max(v,0.))+min(max(v.x,v.y),0.)-ra),w=max(px,.0030+.0042*e*e*e);d=max(d,0.);'
  +'E+=exp(-d*d/(w*w))*(.34+.60*e+2.5*L)+exp(-d/(.012+.016*e))*(.020+.15*e*e+.45*L)+exp(-d/.085)*(.004+.030*e*e+.09*L);}'
  +'float m=clamp((1.-r)/.14,0.,1.);E*=m*m*(3.-2.*m);vec3 col=vec3(1.45*E,.055*E+.36*pow(max(E-.95,0.),1.35),.085*E+.27*pow(max(E-1.05,0.),1.4));'
  +'col=1.-exp(-col*1.25);col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;col=max(col,0.);gl_FragColor=vec4(col,max(col.r,max(col.g,col.b)));}';
  function Ring(cv){this.cv=cv;this.hero=cv.getAttribute('data-vfx-ring')==='hero';this.h=this.hero?.592:.61;this.b=0;this.to=0;this.at=0;this.w=0;this.next=2.2;this.f=new Float32Array(N*3);
    var g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});if(!g){this.g2=cv.getContext('2d');return}
    var self=this;function build(){var p=g.createProgram();[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]].forEach(function(s){var q=g.createShader(s[0]);g.shaderSource(q,s[1]);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS)&&!g.isContextLost())console.warn(g.getShaderInfoLog(q));g.attachShader(p,q)});g.linkProgram(p);g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);var a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
      self.l={u:g.getUniformLocation(p,'u'),h:g.getUniformLocation(p,'h'),f:g.getUniformLocation(p,'f[0]')||g.getUniformLocation(p,'f')};self.g=g}
    build();cv.addEventListener('webglcontextlost',function(e){e.preventDefault();self.g=null});cv.addEventListener('webglcontextrestored',build)}
  Ring.prototype.hit=function(v){v=v==null?1:v;this.b=Math.max(this.b,v);if(this.to-this.at<1.2)this.to+=1};
  Ring.prototype.draw=function(t,dt){
    var cv=this.cv,r=cv.clientWidth,w=Math.min(this.hero?1100:1000,Math.round(r*Math.min(devicePixelRatio||1,1.5))),i,f=this.f;if(!w)return;if(w!==this.w){this.w=w;cv.width=cv.height=w}
    this.b*=Math.exp(-dt*3.2);this.at+=(this.to-this.at)*(1-Math.exp(-dt*6.2));if(!this.hero&&!RED&&t>this.next){this.next=t+4.2;this.hit(.8)}
    var a=REST+(RED?0:t*(this.hero?.045:.07))+this.at*Math.PI/2,g=this.g;for(i=0;i<N;i++){var q=i/N,x=a-Math.PI/2*Math.pow(q,1.12);f[i*3]=Math.cos(x);f[i*3+1]=Math.sin(x);f[i*3+2]=Math.pow(1-q,2.1-1.3*Math.min(1,this.b))}
    if(g){g.viewport(0,0,w,w);g.uniform2f(this.l.u,w,w);g.uniform1f(this.l.h,this.h);g.uniform3fv(this.l.f,f);g.drawArrays(g.TRIANGLES,0,3)}
    else if(this.g2){var c=this.g2,z=w/2*this.h,k=z*.282;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,w);c.globalCompositeOperation='lighter';for(i=N-1;i>=0;i--){var e=f[i*3+2];c.setTransform(f[i*3],f[i*3+1],-f[i*3+1],f[i*3],w/2,w/2);c.beginPath();c.moveTo(-z+k,-z);c.arcTo(z,-z,z,z,k);c.arcTo(z,z,-z,z,k);c.arcTo(-z,z,-z,-z,k);c.arcTo(-z,-z,z,-z,k);c.closePath();c.strokeStyle=i?'rgba(255,'+(30+60*e*e|0)+','+(48+50*e*e|0)+','+(.16+.5*e)+')':'rgba(255,214,208,1)';c.lineWidth=w*(i?.0025+.004*e:.007);c.stroke()}}
  };
  window.UBVfxHit=function(v){hits.push(v==null?1:v)};
  function init(){
    var all=[].slice.call(document.querySelectorAll('canvas[data-vfx-ring]')).map(function(c){return new Ring(c)});if(!all.length)return;var vis=new Map(),root=document.documentElement;
    if('IntersectionObserver'in window){var io=new IntersectionObserver(function(e){e.forEach(function(x){vis.set(x.target,x.isIntersecting)})},{rootMargin:'60px'});all.forEach(function(r){io.observe(r.cv)})}
    function on(r){if(vis.get(r.cv)===false||document.hidden)return false;var lab=r.cv.closest('.bgs');if(lab){if(lab.getAttribute('data-on')==='vfx'){r.off=0;return true}return(r.off=(r.off||0)+1)<60}
      if(r.cv.closest('.ubx-ring--vfx')){var o=root.style.getPropertyValue('--ubx-ro');return o===''||parseFloat(o)>.02}return true}
    if(RED){var once=function(){all.forEach(function(r){r.draw(2.6,0)})};once();addEventListener('resize',once);return}
    var last=0;(function f(ms){requestAnimationFrame(f);if(ms-last<30)return;var dt=Math.min(.1,(ms-last)/1000);last=ms;var v=hits.length?Math.max.apply(0,hits):0;hits=[];all.forEach(function(r){if(v)r.hit(v);if(on(r))r.draw(ms/1000,dt)})})(0);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

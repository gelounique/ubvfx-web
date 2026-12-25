/* UNIQUEBABY · UBVFX Partikel-Orb (WebGL): dieselbe Formel wie im App-Icon, nur lebendig. Eine Kugel aus roten Partikeln, über die Wellen laufen, lose Partikel fliegen davon.
   Auto-Init: <canvas data-vfx-ring> (Hintergrund) · data-vfx-ring="hero" (Mitte frei fürs Video, reagiert nur auf window.UBVfxHit()).
   window.UBVfxHit(0..1) sprengt ihn auseinander, danach zieht er sich wieder zusammen. Zeichnet nur, wenn er sichtbar ist. */
(function(){
  'use strict';
  var RED=matchMedia('(prefers-reduced-motion: reduce)').matches,hits=[];
  var VS='precision highp float;attribute vec3 p,h;attribute float e;uniform float t,b,R,S,w,G;uniform vec2 c;varying vec3 C;'
  +'float F(vec3 q,out vec3 g){float A=2.9*q.x+1.9*q.y+.8*t,B=4.3*q.y-2.6*q.z-.9*t+1.1,D=3.7*q.z+3.1*q.x+.6*t+2.3,E=6.3*q.x-5.1*q.y+3.9*q.z+1.1*t;vec4 s=vec4(.42,.30,.22,.10),k=s*cos(vec4(A,B,D,E));g=vec3(2.9*k.x+3.1*k.z+6.3*k.w,1.9*k.x+4.3*k.y-5.1*k.w,-2.6*k.y+3.7*k.z+3.9*k.w);return dot(s,sin(vec4(A,B,D,E)));}'
  +'void main(){vec3 g,q;float f=F(p,g);q=normalize(p+.13*(g-dot(g,p)*p));f=F(q,g);float fr=step(h.x,.17),l=fract(h.y+t*.06*(.6+h.z));'
  +'float r=1.+.10*f+fr*(.05+.62*pow(l,1.4))+b*(.12+.85*h.y*h.y*h.y);r*=1.-e*(.035+.16*b*h.y);'
  +'float a=.35+w,ca=cos(a),sa=sin(a);q=vec3(q.x*ca+q.z*sa,q.y,q.z*ca-q.x*sa);q=vec3(q.x*.91309-q.y*.40776,q.x*.40776+q.y*.91309,q.z);float k=1./(1.-.16*q.z*r);vec2 o=q.xy*r*k;float u=length(o),cl=smoothstep(c.x,c.y,u),m=clamp((f+.15)/.75,0.,1.);'
  +'float E=(.10+1.15*pow(max(1.-abs(q.z),0.),1.6)+.55*m*m*step(-.2,q.z))*(.55+.45*q.z)*(.05+.95*cl)*mix(1.,.8*(1.-l)*smoothstep(0.,.08,l),fr)*(.55+.9*h.z);'
  +'gl_Position=vec4(o.x*R,-o.y*R,0.,1.);E*=1.-smoothstep(.84,1.,u*R);float z=(.75+2.4*h.z*h.z*h.z*h.z)*k*mix(1.,.8,fr);if(G>.5){gl_PointSize=S*.105;E*=.030;}else gl_PointSize=max(1.4,z*S*.0040);if(e>-.5&&G<-.5)E*=fr*step(1.,u)*(.35+b)*(1.-e*.9);'
  +'C=vec3(1.45*E,.085*E+.42*pow(max(E-.55,0.),1.35),.11*E+.32*pow(max(E-.62,0.),1.4));if(E<.004&&G>-.5)gl_Position=vec4(2.,2.,0.,1.);}';
  var FS='precision highp float;varying vec3 C;uniform float G;void main(){float a=1.;if(G>-.5){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);a=G>.5?max(0.,exp(-r*3.2)-.041):exp(-r*2.6)*step(r,1.);}vec3 c=C*a;gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}';
  function rnd(i,s){var v=Math.sin(i*12.9898+s*78.233)*43758.5453;return v-Math.floor(v)}
  function Orb(cv){this.cv=cv;this.hero=cv.getAttribute('data-vfx-ring')==='hero';this.R=this.hero?.66:.58;this.b=0;this.to=0;this.at=0;this.t=7.3;this.w=0;this.next=2.2;this.N=innerWidth<=760?5200:9500;
    var g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power'});if(!g){this.g2=cv.getContext('2d');return}
    var self=this,N=this.N,A=new Float32Array(N*14),ix=[],i,j,k;for(i=0;i<N;i++)ix.push(i);for(i=N-1;i>0;i--){j=Math.floor(rnd(i,9)*(i+1));k=ix[i];ix[i]=ix[j];ix[j]=k}
    for(i=0;i<N;i++){j=ix[i];var y=1-2*(j+.5)/N,a=(j+.5)*2.399963229728653,r=Math.sqrt(1-y*y),v=[Math.cos(a)*r,y,Math.sin(a)*r,rnd(j,1),rnd(j,2),rnd(j,3)];for(k=0;k<2;k++){A.set(v,(i*2+k)*7);A[(i*2+k)*7+6]=k}}
    function build(){var p=g.createProgram();[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]].forEach(function(s){var q=g.createShader(s[0]);g.shaderSource(q,s[1]);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS)&&!g.isContextLost())console.warn(g.getShaderInfoLog(q));g.attachShader(p,q)});g.linkProgram(p);g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,A,g.STATIC_DRAW);self.a=['p','h','e'].map(function(n){var l=g.getAttribLocation(p,n);g.enableVertexAttribArray(l);return l});self.l={};['t','b','R','S','w','G','c'].forEach(function(n){self.l[n]=g.getUniformLocation(p,n)});g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.clearColor(0,0,0,0);self.g=g}
    this.ptr=function(st){var g=self.g;g.vertexAttribPointer(self.a[0],3,g.FLOAT,false,st,0);g.vertexAttribPointer(self.a[1],3,g.FLOAT,false,st,12);g.vertexAttribPointer(self.a[2],1,g.FLOAT,false,st,24)};
    build();cv.addEventListener('webglcontextlost',function(e){e.preventDefault();self.g=null});cv.addEventListener('webglcontextrestored',build)}
  Orb.prototype.hit=function(v){v=v==null?1:v;this.b=Math.max(this.b,v);if(this.to-this.at<1.6)this.to+=1.1*v};
  Orb.prototype.draw=function(t,dt){
    var cv=this.cv,r=cv.clientWidth,w=Math.min(this.hero?1300:1200,Math.round(r*Math.min(devicePixelRatio||1,2))),g=this.g,l=this.l;if(!w)return;if(w!==this.w){this.w=w;cv.width=cv.height=w}
    this.t+=dt;this.b*=Math.exp(-dt*3.2);this.at+=(this.to-this.at)*(1-Math.exp(-dt*4.5));if(!this.hero&&!RED&&t>this.next){this.next=t+4.2;this.hit(.75)}
    if(g){g.viewport(0,0,w,w);g.clear(g.COLOR_BUFFER_BIT);g.uniform1f(l.t,this.t);g.uniform1f(l.b,this.b);g.uniform1f(l.R,this.R);g.uniform1f(l.S,w);g.uniform1f(l.w,this.t*.2+this.at);if(this.hero)g.uniform2f(l.c,.80,1.02);else g.uniform2f(l.c,.34,.80);
      this.ptr(56);g.uniform1f(l.G,1);g.drawArrays(g.POINTS,0,this.N/7|0);g.uniform1f(l.G,0);g.drawArrays(g.POINTS,0,this.N);this.ptr(28);g.uniform1f(l.G,-1);g.drawArrays(g.LINES,0,this.N)}
    else if(this.g2){var q=this.g2,c=w/2,R=c*this.R,i;q.clearRect(0,0,w,w);q.globalCompositeOperation='lighter';for(i=0;i<900;i++){var a=i*2.39996+this.t*.1,d=1+(rnd(i,1)-.5)*.16+this.b*.8*Math.pow(rnd(i,2),3),z=w*(.002+.005*Math.pow(rnd(i,3),4));q.fillStyle='rgba(255,'+(35+60*rnd(i,4)|0)+','+(56+40*rnd(i,4)|0)+','+(.3+.6*rnd(i,5))+')';q.fillRect(c+Math.cos(a)*R*d,c+Math.sin(a)*R*d,z,z)}}
  };
  window.UBVfxHit=function(v){hits.push(v==null?1:v)};
  function init(){
    var all=[].slice.call(document.querySelectorAll('canvas[data-vfx-ring]')).map(function(c){return new Orb(c)});if(!all.length)return;var vis=new Map(),root=document.documentElement;
    if('IntersectionObserver'in window){var io=new IntersectionObserver(function(e){e.forEach(function(x){vis.set(x.target,x.isIntersecting)})},{rootMargin:'60px'});all.forEach(function(r){io.observe(r.cv)})}
    function on(r){if(vis.get(r.cv)===false||document.hidden)return false;var lab=r.cv.closest('.bgs');if(lab){if(lab.getAttribute('data-on')==='vfx'){r.off=0;return true}return(r.off=(r.off||0)+1)<60}
      if(r.cv.closest('.ubx-ring--vfx')){var o=root.style.getPropertyValue('--ubx-ro');return o===''||parseFloat(o)>.02}return true}
    if(RED){var once=function(){all.forEach(function(r){r.draw(2.6,0)})};once();addEventListener('resize',once);return}
    var last=0;(function f(ms){requestAnimationFrame(f);if(ms-last<30)return;var dt=Math.min(.1,(ms-last)/1000);last=ms;var v=hits.length?Math.max.apply(0,hits):0;hits=[];all.forEach(function(r){if(v)r.hit(v);if(on(r))r.draw(ms/1000,dt)})})(0);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

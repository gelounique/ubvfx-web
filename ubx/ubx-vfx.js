/* UNIQUEBABY · UBvfx "Hit Ring" (WebGL): dieselbe Formel wie im App-Icon, nur lebendig. Weißglühender Blitz auf dem Hit, der Schweif brennt im Uhrzeigersinn aus.
   Auto-Init: <canvas data-vfx-ring> (Hintergrund) · data-vfx-ring="hero" (ohne Frame-Striche, reagiert nur auf window.UBVfxHit()).
   window.UBVfxHit(0..1) lässt ihn aufblitzen. Zeichnet nur, wenn er sichtbar ist. */
(function(){
  'use strict';
  var RED=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2,HIT=-52*Math.PI/180,hits=[];
  var VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS='precision highp float;uniform vec2 u;uniform float t,b,h,R,k,g;uniform sampler2D n;'
  +'void main(){vec2 p=(gl_FragCoord.xy/u*2.-1.)*vec2(1.,-1.);float r=length(p);if(r>1.){gl_FragColor=vec4(0.);return;}float th=atan(p.y,p.x),q=fract((th-h)/6.2831853);'
  +'float env=exp(-q*3.1)*(1.-clamp((q-.93)/.07,0.,1.));env+=.10*exp(-pow((1.-q)/.035,2.));env*=1.+b*.55;'
  +'vec4 s=texture2D(n,vec2(q,.5));float ray=s.r*(.70+.30*sin(t*2.3+s.b*60.))*(1.+b*.5),d=r-R;'
  +'float L=.006+env*(.045+.42*ray),l=.004+env*(.018+.085*ray);float o=d>0.?exp(-d/L):exp(d/l);float line=exp(-pow(d/(.0075+.010*env),2.));'
  +'float I=o*(.22+1.35*env)*(.25+.95*ray+.25*env)+line*(.55+1.5*env);float halo=exp(-abs(d)/(.05+.13*env))*(.045+.34*env);'
  +'vec2 c=p-vec2(cos(h),sin(h))*R;float z=length(c);float f=(exp(-pow(z/.030,2.))*5.+exp(-z/.055)*1.6+exp(-z/.16)*.34)*(1.+b*1.4);'
  +'float x=exp(-abs(c.y)/.0045)*exp(-abs(c.x)/(.26+b*.25))*1.25+exp(-abs(c.x)/.0040)*exp(-abs(c.y)/.10)*.8;'
  +'float w=1.-g,sh=g>0.&&g<1.?exp(-pow((r-R-g*.36)/(.006+g*.02),2.))*w*w*.55:0.;'
  +'float e=I+halo+sh;vec3 col=vec3(1.45*e,.055*e+.36*pow(max(e-.75,0.),1.35),.085*e+.27*pow(max(e-.85,0.),1.4))+vec3(1.15,.62,.58)*(f+x);'
  +'float a=mod(degrees(th)+360.,15.);a=min(a,15.-a)*.01745*r;col+=k*vec3(.30,.24,.25)*clamp(1.5-a*u.x*.5,0.,1.)*clamp((.022-abs(r-R*.86))*u.x*.25,0.,1.);'
  +'float m=clamp((1.-r)/.16,0.,1.);col*=m*m*(3.-2.*m);col=1.-exp(-col*1.25);col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;col=max(col,0.);gl_FragColor=vec4(col,max(col.r,max(col.g,col.b)));}';
  function rnd(s){return function(){s=(s*16807)%2147483647;return s/2147483647}}
  function fbm(seed,o,N){var r=rnd(seed),out=new Float32Array(N),sum=0;o.forEach(function(q){var v=[],i;for(i=0;i<q[0];i++)v.push(r());sum+=q[1];for(i=0;i<N;i++){var x=i/N*q[0],j=x|0,f=x-j;f=f*f*(3-2*f);out[i]+=q[1]*(v[j]*(1-f)+v[(j+1)%q[0]]*f)}});for(var i=0;i<N;i++)out[i]/=sum;return out}
  function noise(){var N=2048,a=fbm(7,[[90,.35],[230,.40],[520,.35]],N),c=fbm(11,[[24,.6],[61,.4]],N),o=new Uint8Array(N*4),i;for(i=0;i<N;i++){var y=Math.pow(Math.max(0,Math.min(1,(a[i]-.26)*1.9)),1.7)*(.35+.95*c[i]);o[i*4]=Math.min(255,y*255);o[i*4+2]=c[i]*255;o[i*4+3]=255}return o}
  function Ring(cv){this.cv=cv;this.hero=cv.getAttribute('data-vfx-ring')==='hero';this.R=this.hero?.60:.64;this.b=0;this.age=9;this.w=0;this.next=2.2;
    var g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});if(!g){this.g2=cv.getContext('2d');return}
    var self=this;function build(){var p=g.createProgram();[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]].forEach(function(s){var q=g.createShader(s[0]);g.shaderSource(q,s[1]);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS)&&!g.isContextLost())console.warn(g.getShaderInfoLog(q));g.attachShader(p,q)});g.linkProgram(p);g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);var a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
      g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,2048,1,0,g.RGBA,g.UNSIGNED_BYTE,noise());g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
      self.l={};['u','t','b','h','R','k','g'].forEach(function(n){self.l[n]=g.getUniformLocation(p,n)});self.g=g}
    build();cv.addEventListener('webglcontextlost',function(e){e.preventDefault();self.g=null});cv.addEventListener('webglcontextrestored',build)}
  Ring.prototype.hit=function(v){this.b=Math.max(this.b,v==null?1:v);this.age=0};
  Ring.prototype.draw=function(t,dt){
    var cv=this.cv,r=cv.clientWidth,w=Math.min(this.hero?1100:1000,Math.round(r*Math.min(devicePixelRatio||1,1.5)));if(!w)return;if(w!==this.w){this.w=w;cv.width=cv.height=w}
    this.b*=Math.exp(-dt*3.4);this.age+=dt;if(!this.hero&&!RED&&t>this.next){this.next=t+4.2;this.hit(.8)}
    var h=HIT+(this.hero?0:t*.055),g=this.g;
    if(g){g.viewport(0,0,w,w);g.uniform2f(this.l.u,w,w);g.uniform1f(this.l.t,t%1000);g.uniform1f(this.l.b,this.b);g.uniform1f(this.l.h,h);g.uniform1f(this.l.R,this.R);g.uniform1f(this.l.k,this.hero?0:.7);g.uniform1f(this.l.g,Math.min(1,this.age/.9));g.drawArrays(g.TRIANGLES,0,3)}
    else if(this.g2){var q=this.g2,c=w/2,i;q.clearRect(0,0,w,w);for(i=0;i<72;i++){var e=Math.exp(-i/72*3.1);q.strokeStyle='rgba(255,'+(40+150*e|0)+','+(56+130*e|0)+','+(.45+.5*e)+')';q.lineWidth=w*(.006+.012*e);q.beginPath();q.arc(c,c,c*this.R,h+i/72*TAU,h+(i+1.1)/72*TAU);q.stroke()}}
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

/* UBvfx – Seite: Loader in Programmfarbe, Einblenden, Hero-Loop mit Ring-Hits, Familien-Loops, Panel-Tabs */
(function(){
  var $=function(s){return document.querySelector(s)},$$=function(s){return[].slice.call(document.querySelectorAll(s))},RED=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ld=$('#ld'),c=$('#ldRing'),pc=$('#ldPc'),p=0;
  (function tick(){p=Math.min(100,p+(document.readyState==='complete'?6:1.4));var g=c.getContext('2d');g.clearRect(0,0,264,264);g.lineWidth=5;g.strokeStyle='#260a10';g.beginPath();g.arc(132,132,118,0,Math.PI*2);g.stroke();
    var q=g.createLinearGradient(200,0,60,264);q.addColorStop(0,'#fff');q.addColorStop(.25,'#ff8f86');q.addColorStop(.55,'#ff2338');q.addColorStop(1,'#a30a20');g.strokeStyle=q;g.lineCap='round';g.beginPath();g.arc(132,132,118,-Math.PI/2,-Math.PI/2+Math.PI*2*p/100);g.stroke();pc.textContent=Math.round(p);
    if(p>=100)setTimeout(function(){ld.classList.add('out')},120);else requestAnimationFrame(tick)})();
  var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.08});$$('.reveal').forEach(function(e){io.observe(e)});
  $$('.shot-tabs button').forEach(function(b){b.addEventListener('click',function(){$$('.shot-tabs button').forEach(function(x){x.classList.toggle('on',x===b)});var i=$('#shotImg'),n='assets/shot-'+b.dataset.shot,q=new Image();i.style.opacity=.25;q.onload=function(){i.srcset=n+'-1x.webp?v=2 1180w, '+n+'.webp?v=2 2360w';i.src=n+'.webp?v=2';i.style.opacity=1};q.sizes=i.sizes;q.srcset=n+'-1x.webp?v=2 1180w, '+n+'.webp?v=2 2360w'})});
  /* Videos laufen nur, wenn man sie sieht */
  function play(v){var r=v.play();if(r&&r.catch)r.catch(function(){})}
  var hv=$('#hvV'),nm=$('#hvN'),EV=[[.32,'Flash Burst'],[1.28,'Whip Roll'],[2.48,'Crash Zoom'],[3.4,'Flash Twist'],[4.44,'Shatter'],[5.32,'Flash Smear'],[6.16,'Spin Zoom'],[7.32,'Black Hole']];
  if(!RED){var vo=new IntersectionObserver(function(e){e.forEach(function(x){x.isIntersecting?play(x.target):x.target.pause()})},{threshold:.2});$$('.fam-v video').concat([hv]).forEach(function(v){vo.observe(v)});
    var last=-1;(function f(){requestAnimationFrame(f);if(hv.paused)return;var t=hv.currentTime,i=EV.length-1,k;for(k=0;k<EV.length;k++)if(t>=EV[k][0])i=k;if(t<EV[0][0])i=EV.length-1;if(i!==last){if(last>=0&&window.UBVfxHit)UBVfxHit(1);last=i;nm.textContent=EV[i][1]}})()}
})();

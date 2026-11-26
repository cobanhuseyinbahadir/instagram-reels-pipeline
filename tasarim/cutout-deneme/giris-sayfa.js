// Konuk girişi: #sahne=kapali|acik|yuruyor|onunde|oturuyor|oturdu
(function(){
  var p=new URLSearchParams(location.hash.slice(1)); var sahne=p.get('sahne'); if(!sahne) return;
  var ns='http://www.w3.org/2000/svg', svg=document.querySelector('svg');
  var SK='#E8B48C', SL='#CB9570';
  function el(n,a){var e=document.createElementNS(ns,n);for(var k in a)e.setAttribute(k,a[k]);return e;}
  function add(par,n,a){var e=el(n,a);par.appendChild(e);return e;}

  // --- danışmanda "buyurun" eli: acik / yuruyor / onunde karelerinde
  // (oda-frontal.html'deki #el=1 pozu ayrı bir parametreyle açılıyor; burada aynı çizim yeniden kullanılmaz)

  // --- kapı (arka duvar, kitaplık ile pencere arası)
  var acik=(sahne==='acik'||sahne==='yuruyor');
  var glow=document.querySelector('circle[cx="1010"][cy="860"]');
  var door=el('g',{filter:'url(#paper)'});
  glow.parentNode.insertBefore(door,glow);
  add(door,'rect',{x:448,y:700,width:184,height:562,fill:'#F1E3C0'});
  if(!acik){
    add(door,'rect',{x:462,y:716,width:156,height:546,fill:'#7A4423'});
    add(door,'rect',{x:478,y:736,width:124,height:230,rx:6,fill:'#6A3A1D'});
    add(door,'rect',{x:478,y:986,width:124,height:250,rx:6,fill:'#6A3A1D'});
    add(door,'circle',{cx:598,cy:1010,r:9,fill:'#EBD9B0'});
  } else {
    add(door,'rect',{x:462,y:716,width:156,height:546,fill:'#4A2A18'});
    add(door,'rect',{x:462,y:716,width:156,height:546,fill:'#FFE9A6',opacity:.12});
    add(door,'path',{d:'M462 716 L508 738 L508 1240 L462 1262z',fill:'#7A4423'});
    add(door,'path',{d:'M472 760 L498 772 L498 960 L472 970z M472 990 L498 1000 L498 1210 L472 1222z',fill:'#6A3A1D'});
    add(door,'circle',{cx:497,cy:1010,r:6,fill:'#EBD9B0'});
    // koridordan odaya düşen ışık
    var sh=el('path',{d:'M470 1262 L620 1262 L760 1500 L330 1500z',fill:'#FFE9A6',opacity:.22});
    glow.parentNode.insertBefore(sh,glow);
  }

  // --- oturan konuğu gizle / göster
  var seatFig=document.querySelector('path[d^="M192 1160"]').parentNode;
  var legSel=['rect[x="206"][y="1520"]','rect[x="276"][y="1520"]','path[d^="M155 1500"]','path[d^="M200 1686"]','path[d^="M270 1686"]'];
  var legs=legSel.map(function(s){return document.querySelector(s);});
  var oturan=(sahne==='oturuyor'||sahne==='oturdu');
  seatFig.setAttribute('display',oturan?'inline':'none');
  legs.forEach(function(e){ e.setAttribute('display',oturan?'inline':'none'); });
  if(sahne==='oturuyor') seatFig.setAttribute('transform','translate(0 -58)');

  // --- ayakta duran konuk (ön görünüm). (0,0) = ayak tabanı ortası; y yukarı eksi
  function fist(g,x,y,m){
    var h=add(g,'g',{transform:'translate('+x+' '+y+') scale('+(m?-0.85:0.85)+' 0.85)'});
    add(h,'rect',{x:-22,y:-15,width:44,height:32,rx:14,fill:SK});
    [-11,0,11].forEach(function(lx){ add(h,'path',{d:'M'+lx+' -13 v18',stroke:SL,'stroke-width':2,'stroke-linecap':'round'}); });
  }
  function standing(x,y,s,walk){
    var g=el('g',{filter:'url(#paper)',transform:'translate('+x+' '+y+') scale('+s+')'});
    var ll=walk?-26:0, rl=0; // sol bacak havada
    // ayaklar
    add(g,'rect',{x:-52,y:-18+ll,width:46,height:18,rx:9,fill:'#E8DCC0'});
    add(g,'rect',{x:6,y:-18+rl,width:46,height:18,rx:9,fill:'#E8DCC0'});
    // bacaklar
    add(g,'rect',{x:-38,y:-274+ll,width:31,height:260,fill:'#34506B'});
    add(g,'rect',{x:7,y:-274+rl,width:31,height:260,fill:'#34506B'});
    var u=add(g,'g',{transform:'translate(0 -62)'}); // üst gövde + kafa, uzun bacaklarla orantı için yukarıda
    var g0=g; g=u;
    // gövde
    add(g,'path',{d:'M-60 -205 L-54 -372 q54 -34 108 0 L60 -205 z',fill:'#3E8E6B'});
    add(g,'ellipse',{cx:0,cy:-368,rx:50,ry:19,fill:'#2F7A58'});
    add(g,'path',{d:'M-12 -358 v62 M12 -358 v62',stroke:'#F1E3C0','stroke-width':4,'stroke-linecap':'round'});
    add(g,'rect',{x:-38,y:-266,width:76,height:42,rx:13,fill:'#357F5E'});
    // kollar (yürürken biri öne sallanır)
    var al=walk?[-84,-246]:[-72,-216], ar=walk?[76,-206]:[72,-216];
    add(g,'path',{d:'M-56 -360 L'+(al[0]+4)+' -285 L'+al[0]+' '+(al[1]+10),stroke:'#3E8E6B','stroke-width':34,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'});
    add(g,'path',{d:'M56 -360 L'+(ar[0]-4)+' -285 L'+ar[0]+' '+(ar[1]+10),stroke:'#3E8E6B','stroke-width':34,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'});
    fist(g,al[0],al[1],false); fist(g,ar[0],ar[1],true);
    // boyun + kafa
    add(g,'rect',{x:-16,y:-398,width:32,height:40,fill:'#D9A07A'});
    add(g,'circle',{cx:0,cy:-446,r:64,fill:'#2A1B12'});
    add(g,'circle',{cx:-55,cy:-436,r:10,fill:'#D9A07A'}); add(g,'circle',{cx:55,cy:-436,r:10,fill:'#D9A07A'});
    add(g,'circle',{cx:0,cy:-440,r:54,fill:SK});
    add(g,'path',{d:'M-62 -452 q8 -62 62 -62 q58 0 64 62 q-20 -28 -64 -22 q-44 -2 -62 22z',fill:'#2A1B12'});
    add(g,'ellipse',{cx:-20,cy:-436,rx:5,ry:6.5,fill:'#2B1A12'}); add(g,'ellipse',{cx:20,cy:-436,rx:5,ry:6.5,fill:'#2B1A12'});
    add(g,'path',{d:'M-34 -450 L-8 -458 M8 -458 L34 -450',stroke:'#2B1A12','stroke-width':4.5,'stroke-linecap':'round'});
    add(g,'circle',{cx:-38,cy:-418,r:9,fill:'#E07A6A',opacity:.4}); add(g,'circle',{cx:38,cy:-418,r:9,fill:'#E07A6A',opacity:.4});
    add(g,'path',{d:'M-12 -406 q12 -8 24 0',stroke:'#A8453A','stroke-width':5,fill:'none','stroke-linecap':'round'});
    var grain=document.querySelector('rect[filter="url(#grain)"]');
    grain.parentNode.insertBefore(g0,grain);
  }
  if(sahne==='acik') standing(540,1252,0.9,false);
  if(sahne==='yuruyor') standing(392,1600,0.98,true);
  if(sahne==='onunde') standing(270,1690,1.0,false);
})();

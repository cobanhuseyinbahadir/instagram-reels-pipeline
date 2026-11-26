// oda-frontal.html sayfasına enjekte edilir; window.kur(sc) ile zamanlar verilir, window.setT(t) kareyi kurar.
(function(){
  var svg=document.querySelector('svg');
  var W=540,H=960;
  svg.setAttribute('width',W); svg.setAttribute('height',H);
  var CAM={ wide:[0,0,1080,1920], guest:[133,864,360,640], coun:[587,838,360,640] };
  var ns='http://www.w3.org/2000/svg';
  var SC=null;
  function ease(x){ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); }
  function mix(a,b,k){ return a.map(function(v,i){ return v+(b[i]-v)*k; }); }
  function box(b,drift){ // merkezi koruyarak drift kadar yaklaş
    var cx=b[0]+b[2]/2, cy=b[1]+b[3]/2, w=b[2]*(1-drift), h=b[3]*(1-drift);
    return [cx-w/2,cy-h/2,w,h];
  }
  var mouths={
    coun:{ id:'agiz-danisman', closed:'<path d="M794 1064 q16 14 32 0" stroke="#A8453A" stroke-width="5" fill="none" stroke-linecap="round"/>',
      half:'<ellipse cx="810" cy="1069" rx="14" ry="4" fill="#7A2E2A"/>', open:'<ellipse cx="810" cy="1072" rx="16" ry="8" fill="#7A2E2A"/>' },
    guest:{ id:'agiz-konuk', closed:'<path d="M258 1102 q12 -8 24 0" stroke="#A8453A" stroke-width="5" fill="none" stroke-linecap="round"/>',
      half:'<ellipse cx="270" cy="1102" rx="11" ry="4" fill="#7A2E2A"/>', open:'<ellipse cx="270" cy="1104" rx="12" ry="8" fill="#7A2E2A"/>' }
  };
  var last={coun:'',guest:''};
  function setMouth(who,state){
    if(last[who]===state) return; last[who]=state;
    document.getElementById(mouths[who].id).innerHTML=mouths[who][state];
  }
  var eyesC=[].slice.call(document.querySelectorAll('ellipse[cy="1036"]'));
  var eyesG=[].slice.call(document.querySelectorAll('ellipse[cy="1066"]'));
  eyesC.concat(eyesG).forEach(function(e){ e.setAttribute('data-ry',e.getAttribute('ry')); });
  function blink(eyes,on){ eyes.forEach(function(e){ e.setAttribute('ry', on?1:e.getAttribute('data-ry')); }); }

  window.kur=function(sc){ SC=sc; };
  window.setT=function(t){
    // kamera
    var shot=SC.shots[0];
    for(var i=0;i<SC.shots.length;i++) if(t>=SC.shots[i].bas) shot=SC.shots[i];
    var target=CAM[shot.kim];
    var u=(t-shot.bas)/(shot.son-shot.bas);
    var b=box(target,0.07*Math.max(0,Math.min(1,u)));
    if(shot.giris){ // geniş plandan itme
      var k=ease((t-shot.giris[0])/(shot.giris[1]-shot.giris[0]));
      b=mix(CAM.wide,b,k);
    }
    svg.setAttribute('viewBox',b.join(' '));
    // ağız
    var who=null, inWord=false;
    SC.cumleler.forEach(function(c){
      if(t>=c.bas-0.05 && t<=c.son+0.05){
        who=c.kim;
        c.kelimeler.forEach(function(k){ if(t>=k.bas && t<=k.son) inWord=true; });
      }
    });
    setMouth('coun','closed'); setMouth('guest','closed');
    if(who && inWord){
      var ph=Math.floor(t*11)%4;
      setMouth(who, ph===0||ph===2 ? 'open' : 'half');
    }
    // göz kırpma
    blink(eyesC, ((t+0.8)%3.7)<0.13);
    blink(eyesG, ((t+2.1)%4.3)<0.13);
  };
})();

(function(){
"use strict";
var azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
function ust(el){ var t=0; while(el){ t+=el.offsetTop; el=el.offsetParent; } return t; }

/* noktalı ikonlar (ana sayfayla aynı dil) */
var IK = {
  pil:   ["..#####..","..#...#..",".#######.",".#.....#.",".#.###.#.",".#.....#.",".#.###.#.",".#.....#.",".#######."],
  cubuk: ["........#",".......##","......###",".....####","....#####","...######","..#######",".########","#########"],
  dalga: [".........","..##.....",".#..#....","#....#...","......#..",".......#.","........#",".........","........."],
  kilit: ["...###...","..#...#..","..#...#..",".#######.",".#.....#.",".#..#..#.",".#..#..#.",".#.....#.",".#######."],
  isi:   ["....#....","...#.#...","...#.#...","...#.#...","...#.#...","..#...#..",".#.###.#.",".#.###.#.","..#####.."],
  cip:   [".#.#.#.#.","#########",".#.....#.","##.###.##",".#.#.#.#.","##.###.##",".#.....#.","#########",".#.#.#.#."],
  sebeke:["....#....","...###...","..#.#.#..","....#....",".#######.","...#.#...","..#...#..",".#.....#.","#.......#"],
  ok:    ["....#....","...###...","..#.#.#..",".#..#..#.","....#....","....#....","....#....","....#....","....#...."],
  goz:   [".........","...###...",".##...##.","#...#...#","#..###..#","#...#...#",".##...##.","...###...","........."],
  yaprak:["......###",".....##.#","....##..#","...##..#.","..##..#..",".##..#...",".#..#....","#.##.....","#........"]
};
document.querySelectorAll("[data-ikon]").forEach(function(i){
  var p = IK[i.dataset.ikon]; if(!p) return; var s = '<svg viewBox="0 0 27 27" fill="currentColor">';
  /* çizim kendi sınırına göre ortalanır (boş satır/sütun ikonu kaydırmasın) */
  var x0=9,x1=-1,y0=9,y1=-1; p.forEach(function(r,y){ for(var x=0;x<r.length;x++) if(r[x]==="#"){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } });
  var ox=(27-(x1-x0+1)*3)/2-x0*3, oy=(27-(y1-y0+1)*3)/2-y0*3;
  p.forEach(function(r,y){ for(var x=0;x<r.length;x++) if(r[x]==="#") s+='<circle cx="'+(x*3+1.5+ox)+'" cy="'+(y*3+1.5+oy)+'" r="1"/>'; });
  i.innerHTML = s + "</svg>";
});

/* başlıklar harf harf */
function harfle(h){
  var n=0, parcala=function(node){
    [].slice.call(node.childNodes).forEach(function(c){
      if(c.nodeType===3){ var frag=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function(w){ if(!w) return; if(/^\s+$/.test(w)){ frag.appendChild(document.createTextNode(" ")); return; }
          var k=document.createElement("span"); k.className="kelime";
          for(var i=0;i<w.length;i++){ var s=document.createElement("span"); s.className="hr"; s.textContent=w[i]; s.style.transitionDelay=(n++*0.016).toFixed(3)+"s"; k.appendChild(s); }
          frag.appendChild(k); });
        node.replaceChild(frag,c);
      } else if(c.nodeType===1 && c.tagName!=="BR") parcala(c);
    });
  }; parcala(h); h.setAttribute("aria-label", h.textContent);
}
var HO = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("harf-on"); HO.unobserve(e.target); } }); }, {rootMargin:"0px 0px -10% 0px"});
document.querySelectorAll("[data-harf]").forEach(function(h){ harfle(h); if(azHareket){ h.classList.add("harf-on"); return; }
  if(h.dataset.harf==="hemen") setTimeout(function(){ h.classList.add("harf-on"); }, 250); else HO.observe(h); });

/* etiket ve düğmeler: karakterler karışıp yerine oturur */
var KAR="ABCÇDEFGHIİJKLMNOÖPRSŞTUÜVYZ0123456789";
function karistir(el){ if(el._k) return; el._k=1; var asil=el._asil||(el._asil=el.textContent), t0=performance.now(), sure=asil.length*16+260;
  (function a(t){ var p=(t-t0)/sure, o="";
    for(var i=0;i<asil.length;i++){ var esik=i/asil.length; o += (asil[i]===" "||p>esik+.25) ? asil[i] : (p>esik ? KAR[(Math.random()*KAR.length)|0] : " "); }
    el.textContent=o; if(p<1.3) requestAnimationFrame(a); else { el.textContent=asil; el._k=0; } })(t0); }
var KO = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ karistir(e.target); KO.unobserve(e.target); } }); }, {threshold:.6});
document.querySelectorAll("[data-kar]").forEach(function(el){ if(azHareket) return; KO.observe(el); var h=el.closest("a,button")||el; h.addEventListener("mouseenter", function(){ karistir(el); }); });

/* açılış */
var SA = document.querySelector(".sa"); if(SA) requestAnimationFrame(function(){ SA.classList.add("hazir"); });

/* üst çubuk teması + görsel bant paralaksı */
var UST = document.getElementById("ust"), BOL = [].slice.call(document.querySelectorAll("[data-tema]"));
var BANT = [].slice.call(document.querySelectorAll(".bant img"));
function olc(){ BOL.forEach(function(b){ b._t = ust(b); b._h = b.offsetHeight; }); BANT.forEach(function(b){ b._t = ust(b.parentNode); b._h = b.parentNode.offsetHeight; }); }
var bek=false;
function kare(){
  bek=false; var y=scrollY, orta=y+30, tema="koyu";
  for(var i=0;i<BOL.length;i++){ var b=BOL[i]; if(orta>=b._t && orta<b._t+b._h){ tema=b.dataset.tema; } }
  UST.classList.toggle("acik", tema==="acik");
  if(!azHareket) BANT.forEach(function(b){ var p=(y+innerHeight-b._t)/(innerHeight+b._h); p=Math.max(0,Math.min(1,p)); b.style.transform="translateY("+((p-.5)*-8).toFixed(2)+"%) scale(1.12)"; });
}
function iste(){ if(!bek){ bek=true; requestAnimationFrame(kare); } }
addEventListener("scroll", iste, {passive:true});
addEventListener("resize", function(){ olc(); iste(); });
addEventListener("load", function(){ olc(); iste(); });
olc(); kare();

/* görünür olunca */
var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("on"); io.unobserve(e.target); } }); }, {rootMargin:"0px 0px -12% 0px"});
document.querySelectorAll(".gel,.adim li").forEach(function(el){ io.observe(el); });
/* videolar yalnız görünürken */
document.querySelectorAll("video[data-y]").forEach(function(v){
  var s = innerWidth<768 ? v.dataset.d : v.dataset.y; v.src=s; v.poster=s.replace(".mp4",".jpg");
  new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ var q=v.play(); if(q&&q.catch) q.catch(function(){}); } else v.pause(); }); }, {rootMargin:"20% 0px"}).observe(v);
});
/* rakamlar sayarak */
var so = new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; so.unobserve(e.target); var el=e.target, n=+el.dataset.say, t0=performance.now();
  if(azHareket) return; (function a(t){ var k=Math.min(1,(t-t0)/900); el.textContent = Math.round(n*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(a); })(t0); }); }, {threshold:.6});
document.querySelectorAll("[data-say]").forEach(function(el){ so.observe(el); });
document.querySelectorAll(".rk__harita i").forEach(function(i){ i.style.left=i.dataset.x+"%"; i.style.top=i.dataset.y+"%"; });
/* iletişim formu: e-posta istemcisinde doldurulmuş ileti açar */
var F = document.getElementById("form");
if(F) F.addEventListener("submit", function(e){ e.preventDefault(); var d=new FormData(F), konu="Next — "+(d.get("konu")||"İletişim");
  var g="Ad soyad: "+d.get("ad")+"\nKurum: "+(d.get("kurum")||"-")+"\nE-posta: "+d.get("eposta")+"\nTelefon: "+(d.get("tel")||"-")+"\n\n"+d.get("mesaj");
  location.href="mailto:info@bosforaholding.com?subject="+encodeURIComponent(konu)+"&body="+encodeURIComponent(g); });
/* telefon menüsü */
var MM = document.getElementById("mmenu");
document.getElementById("burger").addEventListener("click", function(){ MM.classList.add("on"); });
document.getElementById("kapa").addEventListener("click", function(){ MM.classList.remove("on"); });
MM.querySelectorAll("a").forEach(function(a){ a.addEventListener("click", function(){ MM.classList.remove("on"); }); });
})();

/* haber / blog kaydırıcısı: oklar, fareyle sürükleme, ilerleme çizgisi */
document.querySelectorAll('[data-karusel]').forEach(function(k){
  var iz=k.querySelector('.kar__iz'), ci=k.querySelector('.kar__cizgi i'), say=k.querySelector('.kar__say'), b=k.querySelectorAll('.kar__b'), n=iz.children.length;
  function adim(){ var c=iz.children[0], c2=iz.children[1]; return c2?c2.offsetLeft-c.offsetLeft:iz.clientWidth; }
  function guncel(){ var m=iz.scrollWidth-iz.clientWidth, p=m>0?iz.scrollLeft/m:1, gor=Math.max(1,Math.round(iz.clientWidth/adim())), i=Math.min(n,Math.round(iz.scrollLeft/adim())+gor);
    ci.style.transform='scaleX('+Math.max(gor/n,Math.min(1,gor/n+p*(1-gor/n))).toFixed(3)+')';
    say.textContent=String(i).padStart(2,'0')+' / '+String(n).padStart(2,'0'); b[0].disabled=iz.scrollLeft<4; b[1].disabled=iz.scrollLeft>m-4; }
  b.forEach(function(x){ x.addEventListener('click',function(){ iz.scrollBy({left:+x.dataset.yon*adim(),behavior:'smooth'}); }); });
  iz.addEventListener('scroll',function(){ requestAnimationFrame(guncel); },{passive:true}); addEventListener('resize',guncel);
  iz.addEventListener('keydown',function(e){ if(e.key==='ArrowRight'||e.key==='ArrowLeft'){ e.preventDefault(); iz.scrollBy({left:(e.key==='ArrowRight'?1:-1)*adim(),behavior:'smooth'}); } });
  var bas=null, x0=0, s0=0, kay=false;
  iz.addEventListener('pointerdown',function(e){ if(e.pointerType!=='mouse') return; bas=e.pointerId; x0=e.clientX; s0=iz.scrollLeft; kay=false; });
  addEventListener('pointermove',function(e){ if(bas!==e.pointerId) return; var d=e.clientX-x0; if(!kay&&Math.abs(d)>6){ kay=true; iz.classList.add('surukle'); } if(kay) iz.scrollLeft=s0-d; });
  addEventListener('pointerup',function(e){ if(bas!==e.pointerId) return; bas=null; if(kay){ var a=adim(), h=Math.round(iz.scrollLeft/a)*a; iz.classList.remove('surukle'); iz.scrollLeft=iz.scrollLeft; iz.scrollTo({left:h,behavior:'smooth'}); } });
  iz.addEventListener('click',function(e){ if(kay){ e.preventDefault(); kay=false; } },true);
  guncel();
});

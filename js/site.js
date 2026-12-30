(function(){
"use strict";
var dikey = function(){ return innerWidth < 768 || innerHeight > innerWidth * 1.05; };
var azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
var VH = innerHeight;
function ara(v,a,b){ return Math.max(0,Math.min(1,(v-a)/(b-a))); }
function ust(el){ var t=0; while(el){ t+=el.offsetTop; el=el.offsetParent; } return t; }

/* noktalı ikonlar */
var IK = {
  pil:   ["..#####..","..#...#..",".#######.",".#.....#.",".#.###.#.",".#.....#.",".#.###.#.",".#.....#.",".#######."],
  cubuk: ["........#",".......##","......###",".....####","....#####","...######","..#######",".########","#########"],
  dalga: [".........","..##.....",".#..#....","#....#...","......#..",".......#.","........#",".........","........."],
  kilit: ["...###...","..#...#..","..#...#..",".#######.",".#.....#.",".#..#..#.",".#..#..#.",".#.....#.",".#######."]
};
document.querySelectorAll("[data-ikon]").forEach(function(i){
  var p = IK[i.dataset.ikon], s = '<svg viewBox="0 0 27 27" fill="currentColor">';
  /* çizim kendi sınırına göre ortalanır (boş satır/sütun ikonu kaydırmasın) */
  var x0=9,x1=-1,y0=9,y1=-1; p.forEach(function(r,y){ for(var x=0;x<r.length;x++) if(r[x]==="#"){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } });
  var ox=(27-(x1-x0+1)*3)/2-x0*3, oy=(27-(y1-y0+1)*3)/2-y0*3;
  p.forEach(function(r,y){ for(var x=0;x<r.length;x++) if(r[x]==="#") s+='<circle cx="'+(x*3+1.5+ox)+'" cy="'+(y*3+1.5+oy)+'" r="1"/>'; });
  i.innerHTML = s + "</svg>";
});

/* başlıklar harf harf: kelimeler bölünmez, harfler sırayla yükselir */
function harfle(h){
  var n=0, parcala=function(node){
    [].slice.call(node.childNodes).forEach(function(c){
      if(c.nodeType===3){ var frag=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function(w){ if(!w) return; if(/^\s+$/.test(w)){ frag.appendChild(document.createTextNode(" ")); return; }
          var k=document.createElement("span"); k.className="kelime";
          for(var i=0;i<w.length;i++){ var s=document.createElement("span"); s.className="hr"; s.textContent=w[i]; s.style.transitionDelay=(n++*0.016).toFixed(3)+"s"; k.appendChild(s); }
          frag.appendChild(k); });
        node.replaceChild(frag,c);
      } else if(c.nodeType===1 && c.tagName!=="BR" && !c.classList.contains("dugme")) parcala(c);
    });
  }; parcala(h); h.setAttribute("aria-label", h.textContent);
}
var HO = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("harf-on"); HO.unobserve(e.target); } }); }, {rootMargin:"0px 0px -10% 0px"});
document.querySelectorAll("[data-harf]").forEach(function(h){ harfle(h); if(azHareket){ h.classList.add("harf-on"); return; }
  if(h.dataset.harf==="hemen") setTimeout(function(){ h.classList.add("harf-on"); }, 250); else HO.observe(h); });
/* etiket ve düğmeler: görünürken ve üstüne gelince karakterler karışıp yerine oturur */
var KAR="ABCÇDEFGHIİJKLMNOÖPRSŞTUÜVYZ0123456789";
function karistir(el){ if(el._k) return; el._k=1; var asil=el._asil||(el._asil=el.textContent), t0=performance.now(), sure=asil.length*16+260;
  (function a(t){ var p=(t-t0)/sure, o="";
    for(var i=0;i<asil.length;i++){ var esik=i/asil.length; o += (asil[i]===" "||p>esik+.25) ? asil[i] : (p>esik ? KAR[(Math.random()*KAR.length)|0] : (i<asil.length?"\u00a0":"")); }
    el.textContent=o; if(p<1.3) requestAnimationFrame(a); else { el.textContent=asil; el._k=0; } })(t0); }
var KO = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ karistir(e.target); KO.unobserve(e.target); } }); }, {threshold:.6});
document.querySelectorAll("[data-kar]").forEach(function(el){ if(azHareket) return; KO.observe(el); var h=el.closest("a,button")||el; h.addEventListener("mouseenter", function(){ karistir(el); }); });/* giriş panelindeki kelimeler */
var KEL = [];
document.querySelectorAll("[data-kelime]").forEach(function(p){
  p.innerHTML = p.textContent.split(" ").map(function(w){ return '<span class="kl">'+w+'</span>'; }).join(" ");
  KEL = [].slice.call(p.querySelectorAll(".kl"));
});

/* videolar: ekran yönüne göre kaynak */
function kaynak(v){ var s = dikey() ? v.dataset.d : v.dataset.y; if(v.getAttribute("src")!==s){ v.src=s; v.poster = s.replace(".mp4",".jpg"); } }
var AV = document.getElementById("acilisVideo"), SV = document.getElementById("sahaVideo");
kaynak(AV);
AV.addEventListener("playing", function(){ var p=document.querySelector(".acilis .poster"); if(p) p.style.display="none"; }, {once:true});
var oy = AV.play(); if(oy&&oy.catch) oy.catch(function(){});


/* kaydırmalı kare dizisi */
var CV = document.getElementById("dizi"), CX = CV.getContext("2d", {alpha:false});
var DIZI_BAS = 329; /* sahne geniş görüntüyle başlar, tek yönde bataryanın içine gider (0-328 kullanılmaz) */
var DIZI = {y:{n:171,w:1600,h:900}, d:{n:171,w:750,h:1334}}, kip, D, IMG = [], son=-1, cizilen=-1;
function diziKur(){
  var k = dikey() ? "d" : "y"; if(k===kip) return; kip=k; D=DIZI[k]; IMG = new Array(D.n); son=-1; cizilen=-1;
  var sira=[], i; for(i=0;i<D.n;i+=8) sira.push(i); for(i=0;i<D.n;i++) if(i%8) sira.push(i);
  var y=0; (function yukle(){ var n=0; while(y<sira.length && n<6){ (function(j){ var im=new Image(); im.decoding="async"; im.onload=function(){ IMG[j]=im; if(cizilen<0||Math.abs(j-hedefKare)<Math.abs(cizilen-hedefKare)) cizKare(hedefKare); }; im.src="assets/kare/"+k+"/"+String(j+DIZI_BAS).padStart(3,"0")+".webp"; })(sira[y++]); n++; } if(y<sira.length) setTimeout(yukle, 60); })();
}
function boyut(){ var dpr=Math.min(devicePixelRatio||1, dikey()?1.5:1.25); CV.width=Math.round(CV.clientWidth*dpr); CV.height=Math.round(CV.clientHeight*dpr); cizilen=-1; cizKare(hedefKare); }
var hedefKare = 0;
function cizKare(f){
  if(!D) return; var j=f, im=IMG[j];
  if(!im){ for(var d=1; d<D.n; d++){ if(IMG[f-d]){ im=IMG[f-d]; j=f-d; break; } if(IMG[f+d]){ im=IMG[f+d]; j=f+d; break; } } }
  if(!im || j===cizilen) return; cizilen=j;
  var W=CV.width, H=CV.height, s=Math.max(W/im.width, H/im.height), w=im.width*s, h=im.height*s;
  CX.drawImage(im, (W-w)/2, (H-h)/2, w, h);
}

/* başlık rengi: üst çubuğun altındaki bölüm */
var UST = document.getElementById("ust"), BOL = [].slice.call(document.querySelectorAll("[data-tema]"));
var OLC = {};
function olc(){
  VH = innerHeight;
  OLC.giris = ust(document.getElementById("giris")); OLC.girisH = document.getElementById("giris").offsetHeight;
  var dz = document.getElementById("uzmanlik"); OLC.dizi = ust(dz); OLC.diziH = dz.offsetHeight;
  BOL.forEach(function(b){ b._t = ust(b); b._h = b.offsetHeight; });
  diziKur(); boyut();
}
var GP = document.querySelector(".giris__p"), DB = document.getElementById("diziBas"), DA = document.querySelector(".dizi__alt");
var bek=false;
function kare(){
  bek=false; var y = scrollY;
  /* üst çubuk teması */
  var orta = y + 30, tema="koyu";
  for(var i=0;i<BOL.length;i++){ var b=BOL[i]; if(orta>=b._t && orta<b._t+b._h){ tema=b.dataset.tema; if(b.id==="giris"){ var r=GP.getBoundingClientRect(); if(r.top>30) tema="koyu"; } } }
  UST.classList.toggle("acik", tema==="acik");
  /* giriş paneli: kelime kelime belirir, panel genişler */
  var gp = ara(y, OLC.giris - VH*.85, OLC.giris + OLC.girisH*.25);
  var adet = Math.round(gp * KEL.length);
  KEL.forEach(function(k,i){ var on = i < adet; if(k._on!==on){ k._on=on; k.classList.toggle("on", on); } });
  if(!azHareket){ var sc = 0.975 + 0.025*ara(y, OLC.giris - VH, OLC.giris); GP.style.transform = "scale("+sc.toFixed(4)+")"; }
  /* kare dizisi */
  var p = ara(y, OLC.dizi, OLC.dizi + OLC.diziH - VH);
  hedefKare = Math.min(D.n-1, Math.round(p*(D.n-1)));
  if(hedefKare!==son){ son=hedefKare; cizKare(hedefKare); }
  DB.classList.toggle("gizli", p > .24); DA.classList.toggle("gizli", p > .62);
}
function iste(){ if(!bek){ bek=true; requestAnimationFrame(kare); } }
addEventListener("scroll", iste, {passive:true});
addEventListener("resize", function(){ kaynak(AV); kaynak(SV); olc(); iste(); });
addEventListener("load", function(){ olc(); iste(); });
olc(); kare();

/* görünür olunca */
var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("on"); io.unobserve(e.target); } }); }, {rootMargin:"0px 0px -12% 0px"});
document.querySelectorAll(".gel").forEach(function(el){ io.observe(el); });
/* saha videosu yalnız görünürken */
kaynak(SV);
new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ SV.preload="auto"; var q=SV.play(); if(q&&q.catch) q.catch(function(){}); } else SV.pause(); }); }, {rootMargin:"20% 0px"}).observe(SV);
/* rakamlar sayarak */
var so = new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; so.unobserve(e.target); var el=e.target, n=+el.dataset.say, t0=performance.now();
  if(azHareket) return; (function a(t){ var k=Math.min(1,(t-t0)/900); el.textContent = Math.round(n*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(a); })(t0); }); }, {threshold:.6});
document.querySelectorAll("[data-say]").forEach(function(el){ so.observe(el); });
/* harita iğneleri */
document.querySelectorAll("#harita i").forEach(function(i){ i.style.left=i.dataset.x+"%"; i.style.top=i.dataset.y+"%"; });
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

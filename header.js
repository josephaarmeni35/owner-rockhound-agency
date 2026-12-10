/* Universal header: big Rockhound wordmark at the top of every page that fades out on scroll
   while the compact menu bar fades in and sticks to the top. Edit here once for every page. */
(function(){
var css='.nav .hm{margin-right:0;display:inline-flex;align-items:center;flex:none;align-self:center;line-height:0}.nav .hm img{height:20px!important;width:auto;display:block;opacity:0}'
+'.nav .l{display:flex;align-items:center;gap:0;flex-wrap:nowrap}.nav .r{display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-wrap:nowrap}@media(max-width:1180px){.nav .news{display:none}}'
+'.nav .l .pl,.nav .l .pl:hover{background:none!important;color:#161818!important;text-transform:none;letter-spacing:0;font-size:1rem;font-weight:600;padding:8px 9px}'
+'.nav .l .pl{position:relative;overflow:hidden}.nav .l .pl::after{content:"";position:absolute;left:9px;right:9px;bottom:4px;height:2px;background:#161818;transform:scaleX(0);transform-origin:left center;transition:transform .45s cubic-bezier(.2,.8,.2,1)}.nav .l .pl:hover::after,.nav .l .pl:focus-visible::after{transform:scaleX(1)}'
+'.nav .r .pl.y{background:#4682b4!important;color:#fff!important;text-transform:none;letter-spacing:0;font-size:.9rem}'
+'.nav .r .pl.y:hover{background:#1b2a4a!important;color:#fff!important}'
+'.nav .mbtn{display:none;background:none!important;color:#161818!important;border:1px solid #161818!important;padding:8px 16px}'
+'.nav .news{font-size:.85rem;text-align:center;color:#555}.nav .news b{color:#161818}'
/* sticky bar: hidden at the top of the page, fades in as you scroll */
+'.nav{position:fixed!important;top:0;left:0;right:0;z-index:60;background:#fff!important;border-bottom:1px solid rgba(227,227,227,var(--hp,0));opacity:var(--hp,0);visibility:hidden;transition:visibility 0s .2s}'
+'.nav.on,.nav:focus-within,.nav.open{visibility:visible;transition:none}.nav:focus-within,.nav.open{opacity:1}'
+'html{scroll-padding-top:74px}@media(min-width:821px){.nav{padding-top:17px!important;padding-bottom:17px!important}}'
/* big wordmark */
+'.hgl{position:fixed;left:0;top:0;z-index:70;display:none;line-height:0;will-change:left,top,width}.hgl img{width:100%;height:auto;display:block}.hgl.on{display:block}.hwm.g a{visibility:hidden}'
+'.hwm{padding-top:clamp(22px,3vw,44px);will-change:opacity}.hwm a{display:block;line-height:0}.hwm img{width:100%;height:auto;display:block}'
+'.wm{padding-top:clamp(10px,1.6vw,22px)!important}'
+'@media(max-width:820px){.nav{display:flex!important;flex-direction:column;align-items:center;gap:8px;opacity:1;visibility:visible;border-bottom-color:#e3e3e3}.nav .news{display:none}.nav .r{display:none}.nav.open .r{display:flex;flex-direction:column;align-items:center;width:100%;gap:8px}.nav.open .l{flex-direction:column;align-items:center;width:100%}.nav .mbtn{display:inline-block}.nav .hm{display:none}.hwm{padding-top:64px}html{scroll-padding-top:60px}}';
var tpl='<nav class="nav pad" id="nav">'
+'<a class="hm" href="index.html" aria-label="Rockhound home"><img src="logo-navy.svg" alt="Rockhound"></a>'
+'<div class="r"><div class="l">'
+'<a class="pl" href="us.html">About</a><a class="pl" href="work.html">Portfolio</a><a class="pl" href="services.html">Services</a><a class="pl" href="receipts.html">Testimonials</a><a class="pl" href="index.html#contact">Contact</a></div>'
+'<a class="pl y" href="#">Get your scorecard</a></div>'
+'<button type="button" class="pl mbtn" id="mbtn" aria-expanded="false" aria-controls="nav">Menu</button></nav>'
+'<div class="hwm pad" id="hwm"><a href="index.html" tabindex="-1" aria-hidden="true"><img src="logo-navy.svg" alt=""></a></div>';
var st=document.createElement('style');st.id='site-header-style';st.textContent=css;document.head.appendChild(st);
var old=document.getElementById('nav')||document.querySelector('nav.nav');
if(old){old.outerHTML=tpl}
else{var intro=document.getElementById('intro');if(intro){intro.insertAdjacentHTML('afterend',tpl)}else{document.body.insertAdjacentHTML('afterbegin',tpl)}}
var n=document.getElementById('nav'),b=document.getElementById('mbtn'),w=document.getElementById('hwm');
if(n&&b){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'Close':'Menu'});
[].forEach.call(n.querySelectorAll('.l a'),function(a){a.addEventListener('click',function(){n.classList.remove('open');b.setAttribute('aria-expanded','false');b.textContent='Menu'})})}
var g=document.createElement('a');g.className='hgl';g.id='hgl';g.href='index.html';g.setAttribute('aria-label','Rockhound home');g.innerHTML='<img src="logo-navy.svg" alt="">';document.body.appendChild(g);
var de=document.documentElement,tick=false,hmImg=n.querySelector('.hm img'),cur=null,last=0,DUR=240;
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function upd(){tick=false;var y=window.pageYOffset||de.scrollTop||0,wr=w.getBoundingClientRect(),img=w.querySelector('img'),ir=img.getBoundingClientRect(),h=w.offsetHeight||240;
var wide=getComputedStyle(n.querySelector('.hm')).display!=='none';
if(wide){
 /* genie: any scroll starts one quick, fixed-length trip from the big wordmark to the small logo (and back at the top) */
 var t=hmImg.getBoundingClientRect(),nw=ir.width,ny=ir.top,nx=ir.left;
 var goal=y>2?1:0,now=performance.now();
 if(cur===null)cur=goal;
 else if(cur!==goal){var d=(last?Math.min(now-last,34):16)/DUR;cur=goal?Math.min(1,cur+d):Math.max(0,cur-d)}
 if(cur!==goal){last=now;req()}else{last=0}
 var e=ease(cur);
 var wd=nw+(t.width-nw)*e,lx=nx+(t.left-nx)*e,ty=ny+(t.top-ny)*e;
 g.style.left=lx+'px';g.style.top=ty+'px';g.style.width=wd+'px';
 g.classList.add('on');w.classList.add('g');w.style.opacity=1;
 var bp=y>2?1:0;
 de.style.setProperty('--hp',bp.toFixed(3));n.classList.toggle('on',bp>.02);
}else{
 g.classList.remove('on');w.classList.remove('g');cur=null;last=0;
 var p2=Math.max(0,Math.min(1,(y-h*.12)/(h*.55)));
 de.style.setProperty('--hp',p2.toFixed(3));w.style.opacity=(1-p2).toFixed(3);n.classList.toggle('on',p2>.02)}}
function req(){if(!tick){tick=true;requestAnimationFrame(upd)}}
window.addEventListener('scroll',req,{passive:true});window.addEventListener('resize',req);window.addEventListener('load',req);upd();
})();

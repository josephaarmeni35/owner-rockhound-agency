(function(){
var css='.nav .hm{margin-right:12px;display:inline-flex;align-items:center;flex:none}.nav .hm{align-self:center;line-height:0}.nav .hm img{height:12px!important;width:auto;display:block;position:relative;top:0}'
+'.nav .l{display:flex;align-items:center;gap:0;flex-wrap:nowrap}'
+'.nav .l .pl,.nav .l .pl:hover{background:none!important;color:#161818!important;text-transform:none;letter-spacing:0;font-size:1rem;font-weight:600;padding:8px 9px}'
+'.nav .l .pl{position:relative;overflow:hidden}.nav .l .pl::after{content:"";position:absolute;left:9px;right:9px;bottom:4px;height:2px;background:#161818;transform:scaleX(0);transform-origin:left center;transition:transform .45s cubic-bezier(.2,.8,.2,1)}.nav .l .pl:hover::after,.nav .l .pl:focus-visible::after{transform:scaleX(1)}'
+'.nav .r .pl.y{background:#4682b4!important;color:#fff!important;text-transform:none;letter-spacing:0;font-size:.9rem}'
+'.nav .r .pl.y:hover{background:#1b2a4a!important;color:#fff!important}'
+'.nav .mbtn{display:none;background:none!important;color:#161818!important;border:1px solid #161818!important;padding:8px 16px}'
+'.nav .news{font-size:.85rem;text-align:center;color:#555}.nav .news b{color:#161818}'
+'@media(max-width:820px){.nav{display:flex!important;flex-direction:column;align-items:center;gap:8px}.nav .news{display:none}.nav .l,.nav .r{display:none}.nav.open .l,.nav.open .r{display:flex;flex-direction:column;align-items:center;width:100%}.nav .mbtn{display:inline-block}}';
var tpl='<nav class="nav pad" id="nav">'
+'<div class="l"><a class="pl" href="index.html">Home</a>'
+'<a class="pl" href="us.html">About</a><a class="pl" href="work.html">Portfolio</a><a class="pl" href="services.html">Services</a><a class="pl" href="receipts.html">Testimonials</a><a class="pl" href="index.html#contact">Contact</a></div>'
+'<div class="news"><b>New:</b> The Rockhound scorecard is live &mdash; <a href="#" style="text-decoration:underline">get yours</a></div>'
+'<div class="r"><a class="pl y" href="#">Get your scorecard</a></div>'
+'<button type="button" class="pl mbtn" id="mbtn" aria-expanded="false" aria-controls="nav">Menu</button></nav>';
var st=document.createElement('style');st.id='site-header-style';st.textContent=css;document.head.appendChild(st);
var old=document.getElementById('nav')||document.querySelector('nav.nav');
if(old){old.outerHTML=tpl}
else{var intro=document.getElementById('intro');if(intro){intro.insertAdjacentHTML('afterend',tpl)}else{document.body.insertAdjacentHTML('afterbegin',tpl)}}
var n=document.getElementById('nav'),b=document.getElementById('mbtn');
if(n&&b){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'Close':'Menu'});
[].forEach.call(n.querySelectorAll('.l a'),function(a){a.addEventListener('click',function(){n.classList.remove('open');b.setAttribute('aria-expanded','false');b.textContent='Menu'})})}
})();

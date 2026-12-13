/* Global footer: replaces the page's #contact footer with the shared version.
   Edit this file once to change the footer on every page. */
(function(){
  var old = document.getElementById('contact');
  if (!old) return;
  var html = [
    '<footer class="ct pad" id="contact" style="margin-left:clamp(14px,2vw,28px);margin-right:clamp(14px,2vw,28px)">',
    '<div class="t"><h2>Ready to see how your business scores?</h2><a class="pl" href="#">Get your scorecard</a></div>',
    '<div class="cols">',
    '<div><b>Follow along</b><a href="#">Instagram</a><a href="https://www.linkedin.com/company/rockhound-creative" target="_blank" rel="noopener">LinkedIn</a></div>',
    '<div><b>See more</b><a href="us.html">About</a><a href="our-story.html">Our story</a><a href="process.html">Process</a><a href="work.html">Portfolio</a><a href="services.html">Services</a><a href="receipts.html">Testimonials</a><a href="blog.html">Blog</a></div>',
    '<div><b>Play</b><a href="dig-for-gems.html">Dig for Gems</a><a href="million-dollar-brand.html">Who Wants a Million Dollar Brand?</a></div>',
    '</div>',
    '<div class="big" aria-hidden="true"><img class="dog" src="dog-blue.svg" alt=""><img src="logo-blue.svg" alt=""></div>',
    '<div class="legal"><span>&copy; 2026 Rockhound Creative</span><a href="mailto:hello@rockhoundcreative.com">hello@rockhoundcreative.com</a></div>',
    '</footer>'
  ].join('');
  if (!document.getElementById('site-footer-style')) {
    var st = document.createElement('style');
    st.id = 'site-footer-style';
    st.textContent = '.ct .big{position:relative;container-type:inline-size}.ct .big .dog{position:absolute;left:1.05cqw;top:-1.1cqw;width:6.9cqw;height:auto;pointer-events:none}footer.ct h2{font-weight:700}footer.ct .legal{padding-bottom:clamp(16px,2vw,28px);display:flex;justify-content:space-between;align-items:baseline;gap:12px 24px;flex-wrap:wrap;margin-top:clamp(14px,1.8vw,26px);font-size:.85rem;font-weight:500;color:inherit}footer.ct .legal a{color:inherit;text-decoration:none}footer.ct .legal a:hover{text-decoration:underline}'
      + '@media(max-width:700px){footer.ct .cols{flex-direction:column;gap:18px}footer.ct .cols>div{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:18px;row-gap:2px}footer.ct .cols b{flex-basis:100%;margin:0 0 4px}footer.ct .cols a{display:inline-block}}'
      + '@media(min-width:901px){footer.ct{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:clamp(24px,4vw,64px);align-items:start}footer.ct .t{grid-column:1;grid-row:1;display:block;max-width:820px}footer.ct .t h2{display:inline}footer.ct .t .pl{display:inline-block;overflow:hidden;vertical-align:baseline;margin-left:clamp(14px,1.6vw,24px)}footer.ct .cols{grid-column:2;grid-row:1;margin-top:clamp(10px,1.4vw,22px);gap:clamp(24px,3.4vw,52px)}footer.ct .big{grid-column:1/-1;grid-row:2}footer.ct .legal{grid-column:1/-1;grid-row:3}}';
    document.head.appendChild(st);
  }
  var t = document.createElement('template');
  t.innerHTML = html;
  old.replaceWith(t.content.firstElementChild);
})();

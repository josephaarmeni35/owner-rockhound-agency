/* Global footer: replaces the page's #contact footer with the shared version.
   Edit this file once to change the footer on every page. */
(function(){
  var old = document.getElementById('contact');
  if (!old) return;
  var html = [
    '<footer class="ct pad" id="contact" style="margin-left:clamp(14px,2vw,28px);margin-right:clamp(14px,2vw,28px)">',
    '<div class="t"><h2>Ready to see how your business scores?</h2><a class="pl" href="#">Get your scorecard</a></div>',
    '<div class="cols">',
    '<div><b>Follow along</b><a href="#">@rockhoundcreative</a></div>',
    '<div><b>Work</b><a href="work.html">Recent work</a><a href="receipts.html">Receipts</a></div>',
    '<div><b>Us</b><a href="us.html">Joe &amp; Aaron</a></div>',
    '<div><b>Play</b><a href="dig-for-gems.html">Dig for gems</a></div>',
    '</div>',
    '<div class="big" aria-hidden="true"><img class="dog" src="dog-blue.svg" alt=""><img src="logo-blue.svg" alt=""></div>',
    '</footer>'
  ].join('');
  if (!document.getElementById('site-footer-style')) {
    var st = document.createElement('style');
    st.id = 'site-footer-style';
    st.textContent = '.ct .big{position:relative;container-type:inline-size}.ct .big .dog{position:absolute;left:1.05cqw;top:-1.1cqw;width:6.9cqw;height:auto;pointer-events:none}footer.ct h2{font-weight:700}';
    document.head.appendChild(st);
  }
  var t = document.createElement('template');
  t.innerHTML = html;
  old.replaceWith(t.content.firstElementChild);
})();

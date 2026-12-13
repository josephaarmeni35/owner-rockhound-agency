(function(){
/* Where submissions go. FormSubmit emails each request to the team inbox.
   The inbox must click the activation email once before anything is delivered. */
var ENDPOINT="https://formsubmit.co/ajax/hello@rockhoundcreative.com";
var o,m,form,err,lastFocus;
function build(){
 if(o)return;
 o=document.createElement('div');o.className='sc-o';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Get your scorecard');
 o.innerHTML='<div class="sc-m"><button type="button" class="sc-x" aria-label="Close">&times;</button>'+
 '<div class="sc-hd"><h2>Get your scorecard</h2><p class="sc-s">Tell us a little about your business and we will score your brand and send your complimentary scorecard.</p></div>'+
 '<form novalidate>'+
 '<label>Your name<input name="name" type="text" autocomplete="name" required></label>'+
 '<label>Email<input name="email" type="email" autocomplete="email" required></label>'+
 '<label>Business name<input name="business" type="text" autocomplete="organization"></label>'+
 '<label>Website<input name="website" type="text" placeholder="yourbusiness.com"></label>'+
 '<label>Social media (if you\'re on social)<input name="social" type="text" placeholder="@yourbusiness"></label>'+
 '<fieldset class="sc-f"><legend>Why did you fill this out?</legend><label class="sc-r"><input type="radio" name="reason" value="I know my business needs some help"><span>I know my business needs some help</span></label><label class="sc-r"><input type="radio" name="reason" value="This intrigued me and it is free"><span>This intrigued me and it&rsquo;s free</span></label></fieldset>'+
 '<div class="sc-hp" aria-hidden="true"><label>Leave blank<input name="company_url" tabindex="-1" autocomplete="off"></label></div>'+
 '<button type="submit" class="btn">Get your scorecard</button><p class="sc-err" role="alert"></p></form>'+
 '<div class="sc-ok"><h2>Your scorecard is on the way.</h2><p class="sc-s">Thank you. You will receive your personalized scorecard within 3 business days.</p></div></div>';
 document.body.appendChild(o);
 m=o.querySelector('.sc-m');form=o.querySelector('form');err=o.querySelector('.sc-err');
 var b=document.querySelector('a.btn,.btn');if(b){var r=getComputedStyle(b).borderRadius;if(r&&r!=='0px'){o.style.setProperty('--scr',parseInt(r)>20?'14px':r)}else o.style.setProperty('--scr','0px')}
 o.addEventListener('click',function(e){if(e.target===o||e.target.classList.contains('sc-x'))close()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&o.classList.contains('on'))close()});
 form.addEventListener('submit',function(e){
  e.preventDefault();err.textContent='';
  var d=new FormData(form);
  if(d.get('company_url')){return done()}
  if(!String(d.get('name')||'').trim()){err.textContent='Please add your name.';err.scrollIntoView({block:'nearest'});return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(d.get('email')||'').trim())){err.textContent='Please add a valid email.';err.scrollIntoView({block:'nearest'});return}
  if(!ENDPOINT){console.log('Scorecard request (preview only):',Object.fromEntries(d));return done()}
  d.delete('company_url');d.append('_subject','New scorecard request');d.append('_template','table');
  var btn=form.querySelector('button[type=submit]');btn.disabled=true;var label=btn.textContent;btn.textContent='Sending...';var ac=new AbortController(),timer=setTimeout(function(){ac.abort()},20000);
  fetch(ENDPOINT,{method:'POST',body:d,headers:{Accept:'application/json'},signal:ac.signal}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){if(String(j.success)!=='true')throw 0;done()}).catch(function(){err.textContent='Something went wrong. Please try again, or email hello@rockhoundcreative.com.'}).then(function(){clearTimeout(timer);btn.disabled=false;btn.textContent=label;if(err.textContent)err.scrollIntoView({block:'nearest'})});
 });
}
function fixBtn(){var b=form.querySelector('button[type=submit]');var c=getComputedStyle(b).backgroundColor.match(/\d+/g)||[0,0,0,0];var a=c.length>3?+c[3]:1;var l=(+c[0]+ +c[1]+ +c[2])/3;if(a===0||l>235){b.style.background='#111';b.style.color='#fff';b.style.border='2px solid #111'}}
function done(){m.classList.add('done')}
function open(){build();m.classList.remove('done');form.reset();err.textContent='';lastFocus=document.activeElement;o.classList.add('on');document.documentElement.style.overflow='hidden';fixBtn();setTimeout(function(){var f=form.querySelector('input');f&&f.focus()},30)}
function close(){o.classList.remove('on');document.documentElement.style.overflow='';lastFocus&&lastFocus.focus&&lastFocus.focus()}
/* the games run in a frame and ask this page to open the form */
window.addEventListener('message',function(e){
 if(e.data!=='rh-scorecard')return;
 if([].some.call(document.querySelectorAll('iframe'),function(f){return f.contentWindow===e.source}))open();
});
document.addEventListener('click',function(e){
 var a=e.target.closest&&e.target.closest('a');
 if(!a||a.closest('.sc-o'))return;
 if(a.hasAttribute('data-sc')||/^\s*(get your scorecard|score my brand|start with your complimentary scorecard)\s*$/i.test(a.textContent)){e.preventDefault();open()}
});
})();
/* scorecard buttons: sentence case everywhere */
[].forEach.call(document.querySelectorAll('a.pl,button'),function(b){if(/scorecard|score my brand/i.test(b.textContent)){b.style.textTransform='none';b.style.letterSpacing='0'}});

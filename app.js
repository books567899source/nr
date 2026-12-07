(function(){
'use strict';
var B=window.BANK,C=window.CARDS,CFG=window.CFG,$=function(s,r){return (r||document).querySelector(s)};
var LS='nrc_v1';
function load(){try{return JSON.parse(localStorage.getItem(LS))||{}}catch(e){return {}}}
var S=load();S.ans=S.ans||{};S.flag=S.flag||{};S.card=S.card||{};S.sess=S.sess||[];S.ok=S.ok||false;
function save(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
/* sha256 (compact) */
function sha256(str){var rr=function(n,x){return (x>>>n)|(x<<(32-n))};var K=[],H=[],p=0,i,j,c={};
for(i=2;p<64;i++){if(!c[i]){for(j=0;j<313;j+=i)c[j]=i;H[p]=(Math.pow(i,.5)*4294967296)|0;K[p++]=(Math.pow(i,1/3)*4294967296)|0}}
H=H.slice(0,8);var bytes=unescape(encodeURIComponent(str));var l=bytes.length*8;bytes+='\x80';while(bytes.length%64-56)bytes+='\x00';
var w=[];for(i=0;i<bytes.length;i++){j=bytes.charCodeAt(i);w[i>>2]|=j<<((3-i)%4)*8}w[w.length]=(l/4294967296)|0;w[w.length]=l;
for(j=0;j<w.length;){var W=w.slice(j,j+=16),h=H.slice(0);for(i=0;i<64;i++){var w15=W[i-15],w2=W[i-2],a=h[0],e=h[4];
var t1=h[7]+(rr(6,e)^rr(11,e)^rr(25,e))+((e&h[5])^(~e&h[6]))+K[i]+(W[i]=(i<16)?W[i]:(W[i-16]+(rr(7,w15)^rr(18,w15)^(w15>>>3))+W[i-7]+(rr(17,w2)^rr(19,w2)^(w2>>>10)))|0);
var t2=(rr(2,a)^rr(13,a)^rr(22,a))+((a&h[1])^(a&h[2])^(h[1]&h[2]));h=[(t1+t2)|0].concat(h);h[4]=(h[4]+t1)|0;h.pop()}
for(i=0;i<8;i++)H[i]=(H[i]+h[i])|0}
var out='';for(i=0;i<8;i++){for(j=3;j+1;j--){var b=(H[i]>>(j*8))&255;out+=((b<16)?0:'')+b.toString(16)}}return out}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
var LET='ABCDE';
var app=$('#app'),nav=$('#nav');
function view(v){
  if(!S.ok||v==='gate')return gate();
  nav.hidden=false;[].forEach.call(nav.children,function(b){b.className=(b.dataset.v===v)?'on':''});
  clearTimer();window.scrollTo(0,0);
  ({home:home,qb:qbSetup,fc:fcSetup,book:book,prog:prog})[v]();
}
nav.addEventListener('click',function(e){if(e.target.dataset.v)view(e.target.dataset.v)});
/* gate */
function gate(){nav.hidden=true;
app.innerHTML='<div class="gate card"><h1>Unlock your companion</h1><p>Enter the access code printed on the last page of your book. Capital letters, spaces and hyphens do not matter.</p><input id="code" type="text" autocomplete="off" placeholder="XXXX-XXXX-XXXX"><div class="err" id="err"></div><button class="btn" id="go">Unlock</button></div>';
function go(){var v=$('#code').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(sha256(v)===CFG.codeHash){S.ok=true;save();view('home')}else $('#err').textContent='That code does not match. Check the last page of the book and try again.'}
$('#go').onclick=go;$('#code').onkeydown=function(e){if(e.key==='Enter')go()};}
/* home */
function stats(){var n=0,c=0;B.forEach(function(q){var a=S.ans[q.id];if(a){n++;if(a.c)c++}});return {n:n,c:c}}
function home(){var s=stats();var fl=Object.keys(S.flag).length;
app.innerHTML='<h1>Welcome</h1><p>Practice what the book teaches: '+B.length+' board-style questions, '+C.length+' flashcards and the digital edition.</p>'+
'<div class="grid"><div class="card"><h3>Question bank</h3><p>'+B.length+' questions in one pool ('+B.filter(function(q){return q.src==='print'}).length+' also printed in the book, '+B.filter(function(q){return q.src==='online'}).length+' online only). Timed or untimed.</p><button class="btn" data-go="qb">Start practicing</button></div>'+
'<div class="card"><h3>Flashcards</h3><p>'+C.length+' cards across all 26 chapters, with a simple repeat schedule.</p><button class="btn" data-go="fc">Study cards</button></div>'+
'<div class="card"><h3>Digital edition</h3><p>The full book, by section, to read on any screen.</p><button class="btn" data-go="book">Open the book</button></div></div>'+
'<div class="card warn"><b>Your progress:</b> '+s.n+' of '+B.length+' questions answered, '+(s.n?Math.round(100*s.c/s.n):0)+'% correct, '+fl+' flagged. Progress is saved in this browser only.</div>';
app.onclick=function(e){if(e.target.dataset.go)view(e.target.dataset.go)}}
/* question bank */
var timer=null,TL=0;function clearTimer(){if(timer){clearInterval(timer);timer=null}}
var CH=[];B.forEach(function(q){if(!CH.some(function(c){return c.n===q.ch}))CH.push({n:q.ch,t:q.chapter})});CH.sort(function(a,b){return a.n-b.n});
var DOM=['Brain','Head and Neck','Spine','Foundations'];
function dom(q){return (q.domain==='Brain'||q.domain==='Head and Neck'||q.domain==='Spine')?q.domain:'Foundations'}
function qbSetup(){
var h='<h1>Question bank</h1><div class="card"><div class="row"><div><label>Mode</label><select id="mode"><option value="u">Untimed (answer, then see the explanation)</option><option value="t">Timed (explanations at the end)</option></select></div>'+
'<div><label>Source</label><select id="src"><option value="all">All '+B.length+'</option><option value="print">In the book (300)</option><option value="online">Online only (200)</option></select></div>'+
'<div><label>Which questions</label><select id="stat"><option value="all">Any</option><option value="new">Not yet answered</option><option value="wrong">Missed before</option><option value="flag">Flagged</option></select></div>'+
'<div><label>How many</label><input type="number" id="cnt" min="1" max="500" value="25" style="width:90px"></div></div>'+
'<label>Domain</label><div class="chips" id="doms">'+DOM.map(function(d){return '<label><input type="checkbox" checked value="'+d+'">'+d+'</label>'}).join('')+'</div>'+
'<label>Chapters</label><div class="row"><button class="btn alt" id="allc">All</button><button class="btn alt" id="noc">None</button></div><div class="chips" id="chs">'+CH.map(function(c){return '<label><input type="checkbox" checked value="'+c.n+'">'+c.n+'. '+esc(c.t.split(':')[0])+'</label>'}).join('')+'</div>'+
'<p class="meta">Timed mode gives '+CFG.perQ+' seconds per question for the whole block. In untimed mode you can strike out options with a right-click or long press.</p><button class="btn" id="start">Start</button> <span class="err" id="e2"></span></div>';
app.innerHTML=h;app.onclick=null;
$('#allc').onclick=function(){[].forEach.call(document.querySelectorAll('#chs input'),function(i){i.checked=true})};
$('#noc').onclick=function(){[].forEach.call(document.querySelectorAll('#chs input'),function(i){i.checked=false})};
$('#start').onclick=function(){
 var doms=[].filter.call(document.querySelectorAll('#doms input'),function(i){return i.checked}).map(function(i){return i.value});
 var chs=[].filter.call(document.querySelectorAll('#chs input'),function(i){return i.checked}).map(function(i){return +i.value});
 var src=$('#src').value,st=$('#stat').value,mode=$('#mode').value,cnt=Math.max(1,Math.min(500,+$('#cnt').value||25));
 var pool=B.filter(function(q){if(src!=='all'&&q.src!==src)return false;if(doms.indexOf(dom(q))<0)return false;if(chs.indexOf(q.ch)<0)return false;var a=S.ans[q.id];
  if(st==='new'&&a)return false;if(st==='wrong'&&!(a&&!a.c))return false;if(st==='flag'&&!S.flag[q.id])return false;return true});
 if(!pool.length){$('#e2').textContent='No questions match those choices.';return}
 run({mode:mode,qs:shuffle(pool).slice(0,cnt),i:0,pick:{},cut:{},done:false,t0:Date.now()});};}
var R=null;
function run(r){R=r;if(r.mode==='t'){TL=r.qs.length*CFG.perQ;timer=setInterval(function(){TL--;var t=$('#tm');if(t){t.textContent=fmt(TL);t.className='timer'+(TL<60?' low':'')}if(TL<=0){clearTimer();finish()}},1000)}show()}
function fmt(s){s=Math.max(0,s);var m=Math.floor(s/60),x=s%60;return m+':'+(x<10?'0':'')+x}
function show(){var r=R,q=r.qs[r.i],locked=(r.mode==='u'&&r.pick[q.id]!==undefined);var ans=r.pick[q.id];
var h='<div class="qbar"><span>Question '+(r.i+1)+' of '+r.qs.length+' <span class="pill">'+esc(dom(q))+'</span><span class="pill">Ch '+q.ch+'</span></span>'+(r.mode==='t'?'<span class="timer" id="tm">'+fmt(TL)+'</span>':'')+'</div>';
h+='<div class="bar"><i style="width:'+Math.round(100*(r.i)/r.qs.length)+'%"></i></div><div class="stem">'+esc(q.stem)+'</div><div id="opts">';
q.opts.forEach(function(o,k){var cls='opt';if(r.cut[q.id+k])cls+=' cut';if(locked){if(k===q.ans)cls+=' right';else if(k===ans)cls+=' wrong'}else if(ans===k)cls+=' sel';
 h+='<button class="'+cls+'" data-k="'+k+'"><span class="l">'+LET[k]+'</span><span class="t">'+esc(o)+'</span></button>'});
h+='</div>';
if(locked){h+='<div class="expl"><b>'+(ans===q.ans?'Correct. ':'Not quite. ')+'The answer is '+LET[q.ans]+'.</b> '+esc(q.expl)+'<div class="key">Key principle: '+esc(q.key)+'</div></div>'}
h+='<div class="nav"><button class="btn alt" id="prev"'+(r.i?'':' disabled')+'>Previous</button><button class="btn alt flag'+(S.flag[q.id]?' on':'')+'" id="flg">'+(S.flag[q.id]?'Flagged':'Flag')+'</button>';
if(r.i<r.qs.length-1)h+='<button class="btn" id="next">Next</button>';else h+='<button class="btn amb" id="fin">Finish</button>';
if(r.mode==='t'&&r.i<r.qs.length-1)h+='<button class="btn amb" id="fin">End block</button>';
h+='</div><p class="meta">'+(r.mode==='t'?'Timed block: explanations appear after you finish.':'Press A to E to answer, N for next, P for previous.')+'</p>';
app.innerHTML=h;app.onclick=null;
[].forEach.call(document.querySelectorAll('.opt'),function(b){var k=+b.dataset.k;
 b.onclick=function(){choose(q,k)};b.oncontextmenu=function(e){e.preventDefault();r.cut[q.id+k]=!r.cut[q.id+k];show()};
 var tt;b.ontouchstart=function(){tt=setTimeout(function(){r.cut[q.id+k]=!r.cut[q.id+k];show()},650)};b.ontouchend=function(){clearTimeout(tt)}});
$('#prev').onclick=function(){r.i--;show()};var n=$('#next');if(n)n.onclick=function(){r.i++;show()};var f=$('#fin');if(f)f.onclick=function(){finish()};
$('#flg').onclick=function(){if(S.flag[q.id])delete S.flag[q.id];else S.flag[q.id]=1;save();show()};}
function choose(q,k){var r=R;if(r.mode==='u'&&r.pick[q.id]!==undefined)return;r.pick[q.id]=k;
 if(r.mode==='u'){var c=(k===q.ans);S.ans[q.id]={c:c,t:Date.now()};save()}show()}
function finish(){clearTimer();var r=R;if(r.done)return;r.done=true;var right=0,bydom={};
 r.qs.forEach(function(q){var k=r.pick[q.id];var c=(k===q.ans);if(c)right++;var d=dom(q);bydom[d]=bydom[d]||{n:0,c:0};bydom[d].n++;if(c)bydom[d].c++;if(r.mode==='t')S.ans[q.id]={c:c,t:Date.now()}});
 S.sess.push({t:Date.now(),mode:r.mode,n:r.qs.length,c:right});S.sess=S.sess.slice(-50);save();
 var el=Math.round((Date.now()-r.t0)/1000);
 var h='<h1>Results</h1><div class="card"><b style="font-size:26px">'+right+' of '+r.qs.length+' correct ('+Math.round(100*right/r.qs.length)+'%)</b><div class="meta">Time used '+fmt(el)+'</div></div><h2>By domain</h2><table><tr><th>Domain</th><th>Correct</th><th>Percent</th></tr>'+
 Object.keys(bydom).map(function(d){var x=bydom[d];return '<tr><td>'+d+'</td><td>'+x.c+' of '+x.n+'</td><td>'+Math.round(100*x.c/x.n)+'%</td></tr>'}).join('')+'</table><h2>Review</h2>';
 r.qs.forEach(function(q,i){var k=r.pick[q.id];var ok=(k===q.ans);h+='<div class="card'+(ok?'':' warn')+'"><div class="meta">'+(i+1)+'. '+(k===undefined?'Not answered':(ok?'Correct':'Missed'))+' <span class="pill">'+q.id+'</span></div><div class="stem">'+esc(q.stem)+'</div>'+
  q.opts.map(function(o,j){return '<div class="opt '+(j===q.ans?'right':(j===k?'wrong':''))+'" style="cursor:default"><span class="l">'+LET[j]+'</span><span class="t">'+esc(o)+'</span></div>'}).join('')+
  '<div class="expl">'+esc(q.expl)+'<div class="key">Key principle: '+esc(q.key)+'</div></div></div>'});
 h+='<div class="nav"><button class="btn" id="again">New block</button></div>';app.innerHTML=h;$('#again').onclick=function(){view('qb')};window.scrollTo(0,0)}
document.addEventListener('keydown',function(e){if(!R||R.done||!$('#opts')||e.target.tagName==='INPUT')return;var k=LET.indexOf(e.key.toUpperCase());
 if(k>=0&&e.key.length===1&&'ABCDE'.indexOf(e.key.toUpperCase())>=0){choose(R.qs[R.i],k)}else if(e.key.toLowerCase()==='n'&&R.i<R.qs.length-1){R.i++;show()}else if(e.key.toLowerCase()==='p'&&R.i>0){R.i--;show()}});
/* flashcards */
var FS=null;
function fcSetup(){R=null;
app.innerHTML='<h1>Flashcards</h1><div class="card"><div class="row"><div><label>Chapter</label><select id="fch"><option value="0">All chapters ('+C.length+' cards)</option>'+CH.map(function(c){return '<option value="'+c.n+'">'+c.n+'. '+esc(c.t)+'</option>'}).join('')+'</select></div>'+
'<div><label>Show</label><select id="fmode"><option value="due">Due and new cards</option><option value="all">Every card</option></select></div></div><p class="meta">Press Show answer, then choose Got it or Again. Cards you miss come back sooner; cards you know come back later.</p><button class="btn" id="fgo">Start</button> <span class="err" id="fe"></span></div>';app.onclick=null;
$('#fgo').onclick=function(){var ch=+$('#fch').value,m=$('#fmode').value,now=Date.now();
 var pool=C.filter(function(c){if(ch&&c.ch!==ch)return false;var s=S.card[c.id];return m==='all'||!s||s.due<=now});
 if(!pool.length){$('#fe').textContent='Nothing is due in this set. Choose Every card to review anyway.';return}
 FS={cards:shuffle(pool),i:0,flip:false,ok:0,again:0};fcShow()}}
var BOX=[0,1,3,7,16];
function fcShow(){var f=FS;if(f.i>=f.cards.length){app.innerHTML='<h1>Set complete</h1><div class="card"><b>'+f.ok+' known, '+f.again+' to repeat.</b></div><div class="nav"><button class="btn" id="fa">Back</button></div>';$('#fa').onclick=function(){view('fc')};return}
 var c=f.cards[f.i];
 app.innerHTML='<div class="qbar"><span>Card '+(f.i+1)+' of '+f.cards.length+' <span class="pill">Ch '+c.ch+'</span></span><span>'+esc(c.chapter.split(':')[0])+'</span></div><div class="bar"><i style="width:'+Math.round(100*f.i/f.cards.length)+'%"></i></div>'+
 '<div class="fcard"><div class="fface'+(f.flip?' back':'')+'" id="face">'+esc(f.flip?c.back:c.front)+'</div></div><div class="nav">'+
 (f.flip?'<button class="btn" id="g">Got it</button><button class="btn amb" id="a">Again</button>':'<button class="btn" id="sh">Show answer</button>')+'<button class="btn alt" id="sk">Skip</button></div>';
 var fl=function(){f.flip=true;fcShow()};if($('#sh'))$('#sh').onclick=fl;$('#face').onclick=function(){if(!f.flip)fl()};
 if($('#g'))$('#g').onclick=function(){var s=S.card[c.id]||{box:0};s.box=Math.min(4,s.box+1);s.due=Date.now()+BOX[s.box]*864e5;S.card[c.id]=s;save();f.ok++;f.i++;f.flip=false;fcShow()};
 if($('#a'))$('#a').onclick=function(){S.card[c.id]={box:0,due:Date.now()+6e5};save();f.again++;f.cards.push(c);f.i++;f.flip=false;fcShow()};
 $('#sk').onclick=function(){f.i++;f.flip=false;fcShow()}}
/* digital edition */
var PARTS=window.BOOKPARTS||null;
function book(){
 fetch('ebook/index.json').then(function(r){return r.json()}).then(function(d){
  var list=d.sections;
  app.innerHTML='<h1>Digital edition</h1><p class="meta">The book as a PDF with chapter bookmarks. Open a section to read it here, or download it.</p><div class="card"><b>Whole book</b> ('+esc(d.size)+')<div class="nav" style="margin-top:8px"><a class="btn" href="ebook/'+esc(d.full)+'" target="_blank" rel="noopener">Open</a> <a class="btn alt" href="ebook/'+esc(d.full)+'" download>Download</a></div></div><h2>By section</h2><table><tr><th>Section</th><th>Pages</th><th></th></tr>'+list.map(function(p){return '<tr><td>'+esc(p.title)+'</td><td>'+esc(p.pages)+'</td><td style="white-space:nowrap"><a href="ebook/'+esc(p.file)+'" target="_blank" rel="noopener">Open</a> &middot; <a href="ebook/'+esc(p.file)+'" download>Download</a></td></tr>'}).join('')+'</table>';
 }).catch(function(){app.innerHTML='<h1>Digital edition</h1><div class="card warn">The digital edition files were not found next to this page. Make sure the ebook folder was uploaded with the site.</div>'});}
/* progress */
function prog(){var s=stats();var rows=CH.map(function(c){var qs=B.filter(function(q){return q.ch===c.n});var n=0,k=0;qs.forEach(function(q){var a=S.ans[q.id];if(a){n++;if(a.c)k++}});
 return '<tr><td>'+c.n+'. '+esc(c.t.split(':')[0])+'</td><td>'+n+' / '+qs.length+'</td><td>'+(n?Math.round(100*k/n)+'%':'-')+'</td></tr>'}).join('');
 var cd=Object.keys(S.card).length;
 app.innerHTML='<h1>Progress</h1><div class="card"><b>'+s.n+' of '+B.length+'</b> questions answered, <b>'+(s.n?Math.round(100*s.c/s.n):0)+'%</b> correct. <b>'+cd+' of '+C.length+'</b> flashcards started.<div class="meta">Saved in this browser on this device only.</div></div><table><tr><th>Chapter</th><th>Answered</th><th>Correct</th></tr>'+rows+'</table><div class="nav"><button class="btn alt" id="rst">Reset my progress</button></div>';
 $('#rst').onclick=function(){if(confirm('Reset all saved progress on this device?')){S.ans={};S.flag={};S.card={};S.sess=[];save();prog()}}}
view(S.ok?'home':'gate');
})();

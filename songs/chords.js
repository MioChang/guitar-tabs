/* Mio's Songbook — 自訂譜面和弦。必須在 practice.js 之前載入。
   個人修改只存在 localStorage 的 mio-chords:v1:<檔名>，不寫入歌曲時間軸。 */
(()=>{'use strict';
const cfg=document.currentScript.dataset,score=document.querySelector(cfg.score||'#score');if(!score)return;
const KEY='mio-chords:v1:'+location.pathname.split('/').pop();
const $=s=>document.querySelector(s);

/* ---------- 樂理 ---------- */
const LETTER={C:0,D:2,E:4,F:5,G:7,A:9,B:11},SHARP=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FLAT=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const mod=n=>((n%12)+12)%12;
// [顯示字尾, 組成音, 其他寫法]，依常用程度排列。
const QUALITIES=[
 ['',[0,4,7],['maj','major','M']],['m',[0,3,7],['min','minor','-']],['7',[0,4,7,10],['dom7']],['m7',[0,3,7,10],['min7','-7']],['maj7',[0,4,7,11],['M7','ma7','major7']],
 ['sus4',[0,5,7],['sus']],['sus2',[0,2,7],[]],['add9',[0,2,4,7],['add2']],['7sus4',[0,5,7,10],['7sus']],['6',[0,4,7,9],['maj6','M6']],['m6',[0,3,7,9],['min6','-6']],
 ['9',[0,4,7,10,2],[]],['m9',[0,3,7,10,2],['min9','-9']],['maj9',[0,4,7,11,2],['M9','ma9']],['madd9',[0,2,3,7],['madd2']],['dim',[0,3,6],['o','°']],['dim7',[0,3,6,9],['o7','°7']],
 ['m7b5',[0,3,6,10],['ø','ø7','-7b5','min7b5']],['aug',[0,4,8],['+','#5']],['7#5',[0,4,8,10],['aug7','+7']],['7b9',[0,4,7,10,1],[]],['7#9',[0,4,7,10,3],[]],
 ['mM7',[0,3,7,11],['mmaj7','minmaj7']],['69',[0,4,7,9,2],['6/9']],['11',[0,7,10,2,5],[]],['m11',[0,3,7,10,5],['min11']],['13',[0,4,7,10,9],[]],['9sus4',[0,5,7,10,2],['9sus']],['5',[0,7],[]]
].map(([suffix,tones,alias],rank)=>({suffix,tones,alias,rank}));
const clean=s=>s.normalize('NFKC').replace(/[♭]/g,'b').replace(/[♯]/g,'#').replace(/[△Δ]7?/g,'maj7').replace(/[−–]/g,'-').replace(/[\s()]/g,'');
function quality(s){
 const hit=t=>QUALITIES.find(q=>q.suffix===t||q.alias.includes(t));
 return hit(s)||hit(s.toLowerCase());
}
const pitch=(letter,acc)=>mod(LETTER[letter.toUpperCase()]+(acc==='#'?1:acc==='b'?-1:0));
function parse(raw){
 const s=clean(raw||'');
 if(/^n\.?c\.?$/i.test(s))return {rest:true,label:'N.C.'};
 const m=/^([A-G])([b#]?)(.*?)(?:\/([A-G])([b#]?))?$/i.exec(s);if(!m)return null;
 const q=quality(m[3]);if(!q)return null;
 const root=pitch(m[1],m[2]),bass=m[4]?pitch(m[4],m[5]):root;
 return {root,bass,q,label:m[1].toUpperCase()+m[2]+q.suffix+(bass===root?'':'/'+m[4].toUpperCase()+(m[5]||''))};
}
const same=(a,b)=>!!a&&!!b&&(a.rest||b.rest?!!a.rest===!!b.rest:a.root===b.root&&a.bass===b.bass&&a.q===b.q);
// 各頁沿用自己的升降記號寫法。
const fancy=/[♭♯]/.test($('header')?.textContent||'')&&/[♭♯]/.test([...score.querySelectorAll('button,b')].map(b=>b.textContent).join(''));
const pretty=s=>fancy?s.replace(/^([A-G])b/,'$1♭').replace(/\/([A-G])b/,'/$1♭').replace('b5','♭5').replace('b9','♭9').replace(/#/g,'♯'):s;
function parseKey(s){
 const m=/^([A-G])([b#]?)(m?)$/.exec(clean(s||''));if(!m)return null;
 const tonic=pitch(m[1],m[2]),minor=!!m[3],major=minor?mod(tonic+3):tonic;
 return {tonic,minor,flat:[5,10,3,8,1].includes(major),scale:[0,2,4,5,7,9,11].map(i=>mod(major+i)),label:pretty(m[1]+m[2]+m[3])};
}
const spell=(pc,key)=>(key?.flat?FLAT:SHARP)[pc];
const tonesOf=c=>c.q.tones.map(i=>mod(c.root+i));
function inKey(c,key){
 if(!key||c.rest)return false;
 if(key.minor&&c.root===mod(key.tonic+7)&&['','7','7sus4','sus4'].includes(c.q.suffix))return true;
 return [...tonesOf(c),c.bass].every(p=>key.scale.includes(p));
}
function transpose(name,n,key){
 const c=parse(name);if(!c||c.rest||!n)return name;
 const r=mod(c.root+n),b=mod(c.bass+n);
 return pretty(spell(r,key)+c.q.suffix+(r===b?'':'/'+spell(b,key)));
}

/* ---------- 按法 ---------- */
const OPEN=[4,9,2,7,11,4];
const fretsOf=f=>[...f].map(x=>x==='x'?-1:+x);
const position=f=>{const p=fretsOf(f).filter(n=>n>0);return !p.length||f.includes('0')?1:Math.min(...p)};
function grip(fr){
 const down=fr.filter(n=>n>0);if(!down.length)return {fingers:0,barre:false};
 const low=Math.min(...down),count=down.filter(n=>n===low).length;
 if(down.length<=4&&count<3)return {fingers:down.length,barre:false};
 const first=fr.indexOf(low),last=fr.lastIndexOf(low);
 if(fr.slice(first,last+1).some(n=>n===0))return down.length<=4?{fingers:down.length,barre:false}:null;
 const fingers=1+down.length-count;
 return fingers<=4?{fingers,barre:true}:null;
}
// 常見按法。可移動的指型寫成相對根音的格數（_ 不彈），開放和弦直接寫六弦到一弦。
const MOVABLE={
 '':['0 2 2 1 0 0','_ 0 2 2 2 0','_ _ 0 2 3 2'],'m':['0 2 2 0 0 0','_ 0 2 2 1 0','_ _ 0 2 3 1'],'7':['0 2 0 1 0 0','_ 0 2 0 2 0','_ _ 0 2 1 2'],
 'm7':['0 2 0 0 0 0','_ 0 2 0 1 0','_ _ 0 2 1 1'],'maj7':['0 _ 1 1 0 _','_ 0 2 1 2 0','_ _ 0 2 2 2'],'sus4':['0 2 2 2 0 0','_ 0 2 2 3 0','_ _ 0 2 3 3'],
 'sus2':['_ 0 2 2 0 0','_ _ 0 2 3 0'],'7sus4':['0 2 0 2 0 0','_ 0 2 0 3 0','_ _ 0 2 1 3'],'6':['0 _ -1 1 0 _','_ 0 2 2 2 2','_ _ 0 2 0 2'],'m6':['0 _ -1 0 0 _','_ 0 2 2 1 2','_ _ 0 2 0 1'],
 '9':['_ 0 -1 0 0 0','0 2 0 1 0 2'],'m9':['_ 0 -2 0 0 _','0 2 0 0 0 2'],'maj9':['_ 0 -1 1 0 _'],'add9':['_ 0 2 4 2 0'],'madd9':['_ 0 2 4 1 0'],
 'dim':['_ 0 1 2 1 _'],'dim7':['_ 0 1 -1 1 _','_ _ 0 1 0 1','0 _ -1 0 -1 _'],'m7b5':['_ 0 1 0 1 _','0 _ 0 0 -1 _','_ _ 0 1 1 1'],'aug':['_ 0 -1 -2 -2 _','_ _ 0 -1 -1 -2'],
 '7#5':['0 _ 0 1 1 _'],'7b9':['_ 0 -1 0 -1 _'],'7#9':['_ 0 -1 0 1 _'],'mM7':['_ 0 2 1 1 0','0 2 1 0 0 0'],'69':['_ 0 -1 -1 0 0'],'9sus4':['_ 0 0 0 0 0'],'11':['_ 0 0 0 0 0'],'13':['0 _ 0 1 2 _'],'5':['0 2 2 _ _ _','_ 0 2 2 _ _']
};
const OPENED={C:'x32010',G:'320003 320033',C7:'x32310',G7:'320001',B7:'x21202',Cmaj7:'x32000',Fmaj7:'xx3210',Gmaj7:'320002',Em7:'022030 022033 020030',Am7:'x02013',Cadd9:'x32033 x32030',Gadd9:'320203',Dadd9:'xx0252',Eadd9:'024100',Aadd9:'x02420',F:'xx3211',G6:'320000',Dsus2:'xx0230',
 'G/B':'x20003 x20033','C/E':'032010','C/G':'332010','D/F#':'200232 2x0232','D/A':'x00232','G/D':'xx0003','A/C#':'x42220','E/G#':'4x2100','E/B':'x22100','F/C':'x33211','F/A':'x03211','Am/G':'302210','Am/C':'x32210','Am/E':'002210','Em/B':'x22000','Em/D':'xx0000','C/D':'xx0010','A/E':'002220','B7/D#':'xx1202','G/F#':'2x0033'};
const opened=Object.entries(OPENED).map(([n,f])=>[parse(n),f.split(' ')]);
function common(c){
 const out=[];
 for(const [n,f] of opened)if(same(n,c))out.push(...f);
 if(c.bass===c.root)for(const t of MOVABLE[c.q.suffix]||[]){
  const rel=t.split(' '),base=mod(c.root-OPEN[rel.findIndex(x=>x!=='_')]),fr=rel.map(x=>x==='_'?-1:base+ +x);
  if(fr.every((n,i)=>rel[i]==='_'||n>=0&&n<=9))out.push(fr.map(n=>n<0?'x':n).join(''));
 }
 return new Set(out);
}
// 調性與前後和弦只影響排序，不改變組成音。空弦多落在調內時偏好開放按法，否則較不排斥封閉。
function costOf(f,c,friendly,near){
 const fr=fretsOf(f),tones=tonesOf(c),fifth=mod(c.root+7),third=mod(c.root+(c.q.tones.includes(3)?3:4));
 const down=fr.filter(n=>n>0),low=down.length?Math.min(...down):1,on=fr.map((n,k)=>n<0?-1:k).filter(k=>k>=0),pcs=on.map(k=>mod(OPEN[k]+fr[k]));
 const g=grip(fr)||{fingers:4,barre:true},opens=fr.filter(n=>n===0).length,span=down.length?Math.max(...down)-low:0;
 let cost=(low-1)*.6+span*.8+g.fingers*.6+(g.barre?.5+3*friendly:0)-opens*.35*friendly+(on[on.length-1]-on[0]+1-on.length)*2+(5-on[on.length-1])*1.3+on[0]*.3;
 cost+=(pcs.includes(fifth)||!tones.includes(fifth)?0:.6)+Math.max(0,pcs.filter(p=>p===third).length-1)*.5+(opens&&low>3?1.5:0);
 for(const p of near)cost+=.2*Math.abs(position(f)-p);
 return cost;
}
// 依序列出：本曲按法、常見按法、其他在 0–9 格內按得到的組合。
function voicings(c,{key,near=[],own=[]}={}){
 if(!c||c.rest)return [];
 const tones=tonesOf(c),fifth=mod(c.root+7),needed=tones.filter(p=>!(c.q.tones.length>3&&p===fifth));
 const friendly=key?[4,9,2,7,11].filter(p=>key.scale.includes(p)).length/5:.8;
 const found=new Set();
 for(let base=1;base<=9;base++){
  const fr=[];
  const walk=i=>{
   if(i===6){
    const down=fr.filter(n=>n>0),low=down.length?Math.min(...down):1;if(low!==base)return;
    const on=fr.map((n,k)=>n<0?-1:k).filter(k=>k>=0);if(on.length<(tones.length<3?3:4))return;
    const pcs=on.map(k=>mod(OPEN[k]+fr[k]));if(pcs[0]!==c.bass||!needed.every(p=>pcs.includes(p)))return;
    if(on[on.length-1]-on[0]+1-on.length>1||!grip(fr))return;
    if(fr.includes(0)&&down.length&&Math.max(...down)>4)return;
    found.add(fr.map(n=>n<0?'x':n).join(''));return;
   }
   for(const n of [-1,0,base,base+1,base+2,base+3]){
    if(n>9)continue;
    if(n>=0){const p=mod(OPEN[i]+n);if(fr.some(x=>x>=0)?!(tones.includes(p)||p===c.bass):p!==c.bass)continue}
    fr.push(n);walk(i+1);fr.pop();
   }
  };walk(0);
 }
 const usual=common(c),rank=set=>[...set].map(f=>({f,cost:costOf(f,c,friendly,near),barre:!!grip(fretsOf(f))?.barre})).sort((a,b)=>a.cost-b.cost);
 const mine=[...new Set(own)].map(f=>({f,own:true,barre:!!grip(fretsOf(f))?.barre}));
 const first=rank(usual).filter(v=>!own.includes(v.f)),shown=[...mine,...first];
 // 只是少彈外側弦的按法不重複列出。
 const trimmed=(a,b)=>{const i=a.search(/[^x]/),j=6-[...a].reverse().join('').search(/[^x]/);return a!==b&&a.slice(i,j)===b.slice(i,j)&&b.replace(/x/g,'').length>a.replace(/x/g,'').length};
 const rest=rank(found).filter((v,i,list)=>(shown.length<2||!/[0-9]x+[0-9]/.test(v.f))&&!shown.some(o=>o.f===v.f||trimmed(v.f,o.f))&&!list.some(o=>trimmed(v.f,o.f)));
 return [...shown,...rest.slice(0,Math.max(4,12-shown.length))];
}
const tag=v=>v.own?'本曲按法':v.barre?'封閉 · '+position(v.f)+' 格':v.f.includes('0')?'開放':position(v.f)+' 格';

/* ---------- 名稱推薦 ---------- */
function keyChords(key){
 if(!key)return [];
 const t=key.tonic,at=(n,q='',b)=>{const r=mod(t+n);return spell(r,key)+q+(b==null?'':'/'+spell(mod(t+b),key))};
 return key.minor?[at(0,'m'),at(3),at(5,'m'),at(7,'m'),at(8),at(10),at(0,'m7'),at(5,'m7'),at(8,'maj7'),at(7,'7'),at(3,'',7)]
  :[at(0),at(2,'m'),at(4,'m'),at(5),at(7),at(9,'m'),at(2,'m7'),at(9,'m7'),at(5,'maj7'),at(7,'7'),at(0,'',4),at(7,'',11)];
}
function suggest(raw,key){
 const s=clean(raw),out=new Map();
 const add=(n,score)=>{const c=parse(n);if(!c)return;const l=pretty(c.label);if(!out.has(l)||out.get(l)>score)out.set(l,score)};
 if(/^n/i.test(s))return ['N.C.'];
 const m=/^([A-G])([b#]?)(.*)$/i.exec(s);if(!m)return keyChords(key).map(pretty);
 const root=m[1].toUpperCase()+m[2],slash=/^(.*)\/([A-G]?[b#]?)$/i.exec(m[3]);
 if(slash&&quality(slash[1])){
  const c=parse(root+slash[1]),want=slash[2].toLowerCase();
  [...tonesOf(c).slice(1),...(key?.scale||[])].forEach((p,i)=>{
   const flat=spell(p,key);if(p!==c.root&&flat.toLowerCase().startsWith(want))add(root+slash[1]+'/'+flat,i);
  });
  add(s,-1);
 }else{
  const rest=m[3],lower=rest.toLowerCase();
  for(const q of QUALITIES){
   const exact=quality(rest)===q;
   if(!exact&&!q.suffix.startsWith(rest)&&!q.alias.some(a=>a.startsWith(rest))&&!(lower.length>1&&q.suffix.toLowerCase().startsWith(lower)))continue;
   const c=parse(root+q.suffix);add(root+q.suffix,exact?-1:q.rank+(inKey(c,key)?0:14));
  }
  if(!rest)for(const n of keyChords(key))if(n.startsWith(root))add(n,n.includes('/')?9:3);
 }
 return [...out].sort((a,b)=>a[1]-b[1]).slice(0,12).map(x=>x[0]);
}

/* ---------- 譜面 ---------- */
let markers=[],shapeMap={};
const originals=new WeakMap();
const capo=()=>+($('#cap')?.textContent||0);
function pageShapes(){
 if(typeof shapes==='object')return shapes;
 return Object.fromEntries([...document.querySelectorAll('#charts figure')].map(f=>[f.firstChild.textContent,f.querySelector('small').textContent]));
}
const timing=(()=>{try{return JSON.parse($('#mp-timeline-fallback').textContent)}catch{return null}})();
const keyList=(cfg.keys||'').split(',').map(x=>x.split(':')).filter(x=>x.length===2).map(([bar,k])=>({bar:+bar,key:parseKey(k)}));
// 略早於小節線的換和弦歸入下一小節，轉調處才會用新調。
const barAt=timing?timing.chords.map(c=>{
 const i=timing.beats.findIndex(b=>b.time>c.time),a=timing.beats[Math.max(0,i<0?timing.beats.length-1:i-1)],b=timing.beats[i];
 return b&&c.time>=(a.time+b.time)/2?b.bar:a.bar;
}):[];
function keyAt(index){
 let found=null;for(const k of keyList)if(k.bar<=(barAt[index]||1))found=k.key;
 return found||parseKey($('#play')?.textContent||(/PLAY[\s　]*([A-G][b#♭♯]?m?)/.exec($('header')?.textContent||'')||[])[1]);
}
const read=()=>{try{const d=JSON.parse(localStorage.getItem(KEY));return d&&typeof d.edits==='object'&&d.edits?d.edits:{}}catch{return {}}};
function write(edits){
 try{if(Object.keys(edits).length)localStorage.setItem(KEY,JSON.stringify({version:1,edits}));else localStorage.removeItem(KEY);return true}catch{return false}
}
const nameOf=m=>m.textContent.trim();
const shapeOf=m=>m.dataset.fret||shapeMap[nameOf(m)]||'';
function ownShapes(c){return Object.entries(shapeMap).filter(([n,f])=>/^[x0-9]{6}$/.test(f)&&same(parse(n),c)).map(x=>x[1])}
function options(c,index){
 const near=[markers[index-1],markers[index+1]].filter(Boolean).map(x=>shapeOf(x.node)).filter(Boolean).map(position);
 return voicings(c,{key:keyAt(index),near,own:ownShapes(c)});
}
function scan(){
 shapeMap=pageShapes();markers=[];let row=0;
 for(const a of score.querySelectorAll('article'))for(const line of a.querySelectorAll('.line,.ly,.bar,.fill')){
  [...line.querySelectorAll('button,b')].forEach((node,i)=>{
   if(!originals.has(node)){
    originals.set(node,nameOf(node));node.classList.add('ce-chord');
    if(node.tagName==='B'){node.tabIndex=0;node.setAttribute('role','button')}
   }
   markers.push({node,id:row+'.'+i,article:a});
  });row++;
 }
}
function paint(node,name,fret){
 const custom=fret!=null;
 if(nameOf(node)!==name)node.textContent=name;
 if(custom&&fret)node.dataset.fret=fret;else delete node.dataset.fret;
 node.classList.toggle('ce-custom',custom);
 if('name' in node.dataset)node.dataset.name=name;
 node.setAttribute('aria-label',name+' 和弦'+(custom?'（自訂）':'')+'，查看或更換');
}
// 保存時記下原和弦。日後譜面若改版而對不上，該筆不套用，但仍保留。
function apply(){
 const edits=read(),now=capo();
 markers.forEach(({node,id},i)=>{
  const original=originals.get(node),e=edits[id];
  if(!e||typeof e.n!=='string'||!parse(e.n)){paint(node,original);return}
  const shift=(e.c||0)-now,key=keyAt(i),was=transpose(e.o,shift,key);
  if(was!==original&&!same(parse(was),parse(original))){paint(node,original);return}
  const name=transpose(e.n,shift,key),c=parse(name);
  paint(node,name,c.rest?'':!shift&&/^[x0-9]{6}$/.test(e.f)?e.f:options(c,i)[0]?.f||'');
 });
 // Made My Night 間奏的「延續」文字跟著前一個和弦。
 for(const fill of score.querySelectorAll('.fill')){
  const text=fill.firstChild,i=markers.findIndex(x=>x.node.parentNode===fill);
  if(text?.nodeType===3&&text.data.startsWith('延續')&&i>0)text.data='延續 '+nameOf(markers[i-1].node)+'　';
 }
 listCustom();
}
const draw=f=>f&&window.mioPractice?window.mioPractice.diagram(f):'';
const box=document.createElement('div');box.className='ce-list';box.hidden=true;
($('#keys')||$('#charts'))?.after(box);
function listCustom(){
 const seen=new Map();
 for(const {node} of markers)if(node.classList.contains('ce-custom')&&node.dataset.fret&&shapeMap[nameOf(node)]!==node.dataset.fret)seen.set(nameOf(node)+node.dataset.fret,node);
 box.hidden=!seen.size;box.replaceChildren();
 if(!seen.size)return;
 const h=document.createElement('small');h.textContent='自訂和弦';box.append(h);
 for(const node of seen.values())box.append(card(nameOf(node),node.dataset.fret,'span'));
}
function card(title,f,el='button',note){
 const b=document.createElement(el);b.className='ce-card';if(el==='button')b.type='button';
 const t=document.createElement('b');t.textContent=title;b.append(t);b.insertAdjacentHTML('beforeend',draw(f));
 if(note){const s=document.createElement('small');s.textContent=note;b.append(s)}
 return b;
}
function sidebar(node){
 const n=nameOf(node),f=shapeOf(node),fig=$('#diagram');if(!fig||!f)return;
 if(shapeMap[n]===f&&typeof window.show==='function'){window.show(n);return}
 fig.replaceChildren();const s=document.createElement('span'),code=document.createElement('code');s.textContent=n;code.textContent=f;
 fig.append(s);fig.insertAdjacentHTML('beforeend',draw(f));fig.lastElementChild.classList.add('ce-svg');fig.append(code);
 document.querySelectorAll('[data-name]').forEach(b=>b.classList.toggle('active',b.dataset.name===n));
}

/* ---------- 編輯面板 ---------- */
const panel=document.createElement('div');panel.className='ce-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','更換和弦');
panel.innerHTML=`<div class="ce-head"><strong data-ce="title"></strong><button type="button" data-ce="close" aria-label="關閉">✕</button></div>
<label class="ce-name">和弦名稱 <input data-ce="input" type="text" maxlength="16" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="例如 Em7、C/G"></label>
<div class="ce-chips" data-ce="chips" role="group" aria-label="推薦和弦"></div>
<p data-ce="hint" role="status"></p>
<div class="ce-cards" data-ce="cards" role="group" aria-label="按法"></div>
<button type="button" class="ce-more" data-ce="more">顯示更多按法</button>
<div class="ce-foot"><label>套用到 <select data-ce="scope"><option value="one">只有這一個</option><option value="section"></option><option value="all"></option></select></label><button type="button" class="ce-apply" data-ce="apply">套用</button><button type="button" data-ce="undo">恢復原本</button><button type="button" data-ce="reset">全部恢復</button></div>`;
document.body.append(panel);
const el=k=>panel.querySelector('[data-ce="'+k+'"]');
let current=-1,chosen=null,fret='',all=false,cards=[];
function targets(scope=el('scope').value){
 const me=markers[current],n=nameOf(me.node);
 return scope==='one'?[me]:markers.filter(x=>nameOf(x.node)===n&&(scope==='all'||x.article===me.article));
}
function chips(){
 const raw=el('input').value,key=keyAt(current),now=nameOf(markers[current].node),c=parse(raw);
 let list=suggest(raw,key);
 // 剛打開時還沒輸入，列出同根音變化與本調常用和弦。
 if(raw===now)list=[...new Set([...(c&&!c.rest?list.filter(n=>n!==now).slice(0,4):[]),...suggest(c&&!c.rest?clean(now).match(/^[A-G][b#]?/)[0]:'',key).slice(0,5),...keyChords(key).map(pretty)])].filter(n=>n!==now).slice(0,14);
 el('chips').replaceChildren(...list.map(n=>{
  const b=document.createElement('button'),p=parse(n);b.type='button';b.textContent=n;b.classList.toggle('ce-in',inKey(p,key));b.setAttribute('aria-pressed',String(same(p,c)));
  b.onclick=()=>{el('input').value=n;update()};return b;
 }));
}
function update(reset=true){
 const node=markers[current].node,key=keyAt(current);chosen=parse(el('input').value);chips();
 cards=chosen&&!chosen.rest?options(chosen,current):[];
 const now=shapeOf(node),isNow=same(chosen,parse(nameOf(node)));
 if(isNow&&now&&!cards.some(v=>v.f===now))cards.unshift({f:now,barre:!!grip(fretsOf(now))?.barre});
 if(reset){all=false;fret=isNow&&now?now:cards[0]?.f||''}
 el('hint').textContent=!el('input').value.trim()?'輸入和弦名稱，或點上方推薦。':!chosen?'認不出這個和弦名稱，請看上方推薦或換個寫法。':chosen.rest?'N.C. 停止刷弦，沒有按法。':cards.length?`${cards.length} 種按法${key?`，依 ${key.label} 調指法與前後和弦排序`:''}。`:'9 格內找不到順手的按法，仍可只換名稱。';
 el('cards').replaceChildren(...cards.slice(0,all?99:8).map((v,i)=>{
  const b=card(v.f,v.f,'button',(isNow&&v.f===now?'目前 · ':!i?'推薦 · ':'')+tag(v));
  b.setAttribute('aria-pressed',String(v.f===fret));b.onclick=()=>{fret=v.f;for(const x of el('cards').children)x.setAttribute('aria-pressed',String(x===b))};return b;
 }));
 el('more').hidden=all||cards.length<=8;el('apply').disabled=!chosen;place();
}
function place(){
 if(panel.hidden)return;
 if(innerWidth<=850){panel.style.left=panel.style.top='';return}
 const r=markers[current].node.getBoundingClientRect(),dock=$('.mp-dock')?.getBoundingClientRect().top??innerHeight,h=panel.offsetHeight;
 const below=r.bottom+8,above=r.top-h-8;
 panel.style.left=Math.max(8,Math.min(r.left,innerWidth-panel.offsetWidth-8))+'px';
 panel.style.top=(below+h<=dock-8?below:above>=8?above:Math.max(8,dock-h-8))+'px';
}
function open(node){
 current=markers.findIndex(x=>x.node===node);if(current<0)return;
 $('.inline')?.remove();score.querySelector('.ce-editing')?.classList.remove('ce-editing');node.classList.add('ce-editing');sidebar(node);
 const key=keyAt(current),n=nameOf(node),was=originals.get(node),edits=read();
 el('title').textContent=(barAt[current]?'第 '+barAt[current]+' 小節　':'')+n+(was!==n?'（原本 '+was+'）':'')+(key?'　'+key.label+' 調指法':'');
 el('scope').value='one';
 el('scope').options[1].text='這一段的 '+n+'（'+targets('section').length+' 個）';el('scope').options[2].text='全曲的 '+n+'（'+targets('all').length+' 個）';
 el('undo').hidden=!edits[markers[current].id];el('reset').hidden=!Object.keys(edits).length;
 el('input').value=n;panel.hidden=false;update();panel.scrollTop=0;
 if(innerWidth<=850){const y=node.getBoundingClientRect().top;if(y<60||y>innerHeight-panel.offsetHeight-40)window.scrollBy({top:y-90,behavior:'instant'})}
 else{el('input').focus({preventScroll:true});el('input').select()}
}
function close(){if(panel.hidden)return;panel.hidden=true;const n=markers[current]?.node;n?.classList.remove('ce-editing');n?.focus({preventScroll:true})}
function commit(change){
 const edits=read();change(edits);const saved=write(edits);
 if(!saved){el('hint').textContent='瀏覽器無法儲存，這次沒有更換。請確認未停用網站資料。';return}
 const node=markers[current].node,top=node.getBoundingClientRect().top;
 apply();sidebar(node);close();
 // 手機版側欄在譜面上方，圖表增減時保持正在看的位置。
 window.scrollBy({top:node.getBoundingClientRect().top-top,behavior:'instant'});
 score.dispatchEvent(new Event('mio:chords'));
}
function save(){
 if(!chosen)return;
 const name=pretty(chosen.label);
 commit(edits=>{for(const {node,id} of targets()){
  const o=originals.get(node);
  if(same(chosen,parse(o))&&(!fret||fret===shapeMap[o]))delete edits[id];else edits[id]={o,n:name,f:fret,c:capo()};
 }});
}
el('input').oninput=()=>update();
el('input').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();save()}};
el('more').onclick=()=>{all=true;update(false)};
el('close').onclick=close;el('apply').onclick=save;
el('undo').onclick=()=>commit(edits=>{for(const x of targets())delete edits[x.id]});
el('reset').onclick=()=>{if(confirm('恢復這首歌的全部原始和弦？自訂和弦將被移除。'))commit(edits=>{for(const k of Object.keys(edits))delete edits[k]})};
// 先於各頁原有的點擊程式處理，避免手機同時跳出兩張指法圖。
score.addEventListener('click',e=>{const n=e.target.closest('.ce-chord');if(!n)return;e.preventDefault();e.stopPropagation();open(n)},true);
score.addEventListener('keydown',e=>{if(e.target.matches('b.ce-chord')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open(e.target)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!e.target.closest('.ce-chord')&&!e.target.closest('.mp-dock'))close()});
window.addEventListener('resize',place);window.addEventListener('scroll',place,{passive:true});
// Made My Night 切換夾法會重畫譜面。此監聽比 practice.js 早註冊，先套回自訂和弦。
new MutationObserver(()=>{close();scan();apply()}).observe(score,{childList:true});
scan();apply();
window.mioChords={parse,voicings,suggest,parseKey,relist:listCustom};
})();

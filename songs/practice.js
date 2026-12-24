/* Mio's Songbook — shared timeline transport, v2. */
(()=>{'use strict';
const cfg=document.currentScript.dataset,score=document.querySelector(cfg.score||'#score');if(!score)return;
const gunjouTiming=cfg.video==='Y4nEEZwckuU'&&['71','72','73'].includes(cfg.timingVersion);
const original=+cfg.bpm||100,defaultLine=+cfg.lineBeats||8,slug=location.pathname.split('/').pop(),prefKey='mio-practice:v1:'+slug,calKey=gunjouTiming?'mio-timeline:v'+cfg.timingVersion+':'+slug:cfg.timingVersion==='62'?'mio-timeline:v62:'+slug:(slug==='Secret-of-my-heart.html'?'mio-timeline:v2:':'mio-timeline:v1:')+slug;
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const clamp=(n,a,b,d=a)=>Number.isFinite(+n)&&String(n).trim()!==''?Math.min(b,Math.max(a,+n)):d,copy=x=>JSON.parse(JSON.stringify(x)),round=x=>Math.round(x*1000)/1000;
let prefs=read(prefKey,{}),bpm=clamp((cfg.video==="ZdgVpnHq70o"&&!prefs.timingVersion&&prefs.bpm===125?original:prefs.bpm)??original,30,240,original),lineBeats=clamp(prefs.lineBeats??defaultLine,1,32,defaultLine),auto=prefs.auto!==false,muted=prefs.muted===true,countIn=prefs.countIn===true;
let delay=clamp((cfg.video==="ZdgVpnHq70o"&&!prefs.timingVersion&&prefs.ytDelay===1?0:prefs.ytDelay)??(+cfg.ytDelay||0),-10,10,0);
const save=()=>write(prefKey,{bpm,lineBeats,auto,muted,countIn,ytDelay:delay,timingVersion:cfg.timingVersion});
document.documentElement.style.setProperty('--mp-accent',cfg.accent||'#6445a5');document.documentElement.style.setProperty('--mp-tint',cfg.tint||'#eee8fa');
const dock=document.createElement('div');dock.className='mp-dock';dock.setAttribute('role','region');dock.setAttribute('aria-label','節拍器與歌曲時間軸');dock.innerHTML=`<div class="mp-inner"><div class="mp-video" data-mp="video" hidden><div class="mp-video-frame" id="mp-youtube"></div><div><a href="https://youtu.be/${cfg.video}" target="_blank" rel="noopener">YouTube 原曲 ↗</a><p data-mp="ytStatus">載入播放器中…</p><label>樂譜延後（秒） <input data-mp="delay" type="number" min="-10" max="10" step="0.1" aria-label="樂譜延後秒數"></label><button type="button" data-mp="delayReset">歸零</button><p>歌詞太快請增加秒數，太慢請減少。</p><label>影片速度 <select data-mp="ytRate" disabled><option value="1">1×</option></select></label></div></div><div class="mp-top"><span class="mp-title">♫ 節拍器 / 歌曲時間軸</span><span data-mp="quality">載入中</span><span class="mp-status" data-mp="status" role="status">載入時間軸</span></div><div class="mp-chords" role="group" aria-label="目前及後續三個小節"></div><div class="mp-transport"><button type="button" class="mp-play" data-mp="play" disabled>▶ 開始</button><button type="button" data-mp="reset" aria-label="回到起點">↺</button><div class="mp-tempo"><button type="button" class="mp-step" data-mp="minus" aria-label="降低五 BPM">−</button><input data-mp="bpm" type="number" inputmode="numeric" min="30" max="240" step="1" aria-label="BPM"><button type="button" class="mp-step" data-mp="plus" aria-label="增加五 BPM">+</button><span>BPM</span></div><div class="mp-beats" data-mp="beats" role="img" aria-label="四四拍"><i class="mp-dot"></i><i class="mp-dot"></i><i class="mp-dot"></i><i class="mp-dot"></i></div><button type="button" data-mp="auto">捲動開</button><button type="button" data-mp="mute">音效開</button><button type="button" data-mp="videoJump" hidden>影片 ↗</button><button type="button" data-mp="settings" aria-expanded="false" aria-controls="mp-options">設定 ▾</button></div><div class="mp-seek"><span data-mp="clock">0:00 / 0:00</span><input type="range" data-mp="seek" min="0" max="1" step="0.05" value="0" aria-label="歌曲時間"><button type="button" data-mp="loop" aria-pressed="false">A–B 關</button></div><div class="mp-options" id="mp-options" hidden><label class="mp-field">模式 <select data-mp="mode"><option value="timeline">歌曲時間軸</option><option value="fixed">固定拍數</option><option value="youtube">YouTube 同步</option></select></label><label class="mp-field">起始段落 <select data-mp="section"></select></label><button type="button" data-mp="visible">從畫面目前行開始</button><label class="mp-field">每行拍數 <input type="number" min="1" max="32" data-mp="lineBeats"></label><label><input type="checkbox" data-mp="countIn">預備四拍（本機）</label><button type="button" data-mp="original">原速 ${original}</button><button type="button" data-mp="lineDefault">預設 ${defaultLine} 拍/行</button><div class="mp-loop-controls"><label>A 秒 <input type="number" min="0" step="0.05" data-mp="a"></label><button type="button" data-mp="markA">設 A</button><label>B 秒 <input type="number" min="0" step="0.05" data-mp="b"></label><button type="button" data-mp="markB">設 B</button></div><button type="button" data-mp="calibrate" aria-expanded="false">校正時間軸 ▾</button><p class="mp-help" data-mp="help"></p><div class="mp-cal" data-mp="cal" hidden><label>校正類型 <select data-mp="kind"><option value="beat">節拍</option><option value="start">歌詞/和弦列開始</option><option value="end">歌詞/和弦列結束</option><option value="chord">換和弦</option><option value="duration">時間軸總長</option></select></label><label>項目 <select data-mp="event"></select></label><label>時間（秒） <input type="number" min="0" step="0.01" data-mp="eventTime"></label><button type="button" data-mp="capture">取目前時間</button><button type="button" data-mp="apply">套用並儲存</button><button type="button" data-mp="export">匯出 JSON</button><label class="mp-import">匯入 JSON <input type="file" accept=".json,application/json" data-mp="import"></label><button type="button" data-mp="restore">恢復原始時間軸</button><p class="mp-help" data-mp="calStatus">可播放影片後暫停，擷取時間並校正。需維持事件順序；每次校正只改所選事件。</p></div></div></div>`;
document.body.append(dock);document.body.classList.add('mp-ready');const videoPanel=dock.querySelector('[data-mp="video"]');videoPanel.id="mp-video-panel";const sidebar=document.querySelector("main aside");(sidebar||document.querySelector("main")||document.body).prepend(videoPanel);const el=k=>dock.querySelector('[data-mp="'+k+'"]')||videoPanel.querySelector('[data-mp="'+k+'"]')||(k==="video"?videoPanel:null),dots=[...el('beats').children];
let nodes=[],sections=[],base=null,timeline=null,data=null,mode='timeline',pos=0,running=false,starting=false,finished=false,needsCountIn=true,anchor=0,anchorPos=0,frame=null,lastBeat=-1,lastRow=-2,lastChord=-2,preUntil=0,preStart=0,loop=false,a=0,b=0,dragging=false;
let player=null,ytReady=false,ytLoading=false,ytTimer=null,ytLooping=false,ytRate=1,ctx=null,master=null,audioTimer=null,nextBeat=0,scheduled=new Set(),generation=0;
const resize=()=>document.documentElement.style.setProperty('--mp-dock-height',dock.getBoundingClientRect().height+'px');if(window.ResizeObserver)new ResizeObserver(resize).observe(dock);window.addEventListener('resize',resize);resize();
function collect(){nodes=[];sections=[];for(const a of score.querySelectorAll('article')){const list=[...a.querySelectorAll('.line,.ly,.bar,.fill')];if(!list.length)continue;const h=a.querySelector('h2,strong');sections.push({name:(h?.childNodes[0]?.textContent||h?.textContent||'段落').trim(),firstRow:nodes.length});for(const n of list)nodes.push({node:n,markers:[...n.querySelectorAll('button,b')],kind:n.matches('.bar,.fill')?'instrumental':'lyric',section:sections.length-1});}}
function syncDerived(d){d.gaps=[];let prev=0;for(const r of d.rows){if(r.start-prev>.01)d.gaps.push({start:prev,end:r.start,kind:'unmapped'});prev=r.end}if(d.duration-prev>.01)d.gaps.push({start:prev,end:d.duration,kind:'unmapped'});d.firstBeat=d.beats[0]?.time??0;d.bars=d.beats.filter(x=>x.beat===1).map(x=>({bar:x.bar,time:x.time}));d.sections.forEach(s=>{s.start=s.firstRow===0?Math.min(s.start,d.rows[s.firstRow].start):d.rows[s.firstRow].start;s.end=d.rows[s.lastRow].end});return d}
// In the new Gunjou timeline, markers anchor the score but their sound can cross a lyric boundary.
function independent(d){return gunjouTiming&&d?.independentChords===true}
function valid(d){if(!d||d.schemaVersion!==1||d.songId!==base?.songId||d.videoId!==cfg.video||d.meter!==4||!Number.isFinite(d.duration)||d.duration<=0||d.duration>3600||!Array.isArray(d.beats)||!d.beats.length||!Array.isArray(d.rows)||d.rows.length!==nodes.length||!Array.isArray(d.chords)||!Array.isArray(d.sections)||d.sections.length!==sections.length)return false;const t=x=>Number.isFinite(x)&&x>=0&&x<=d.duration;return d.beats.every((x,i)=>t(x.time)&&(!i||x.time>d.beats[i-1].time)&&x.beat===i%4+1&&x.bar===Math.floor(i/4)+1)&&d.rows.every((x,i)=>x.id===i&&x.section===nodes[i].section&&x.kind===nodes[i].kind&&t(x.start)&&t(x.end)&&x.start<x.end&&(!i||x.start>=d.rows[i-1].end-.001))&&d.chords.length===nodes.reduce((n,r)=>n+r.markers.length,0)&&d.chords.every((x,i)=>Number.isInteger(x.row)&&Number.isInteger(x.marker)&&nodes[x.row]?.markers[x.marker]&&t(x.time)&&(independent(d)||(x.time>=d.rows[x.row].start-.001&&x.time<d.rows[x.row].end))&&(!i||x.time>=d.chords[i-1].time&& (x.row>d.chords[i-1].row||x.row===d.chords[i-1].row&&x.marker===d.chords[i-1].marker+1)))&&d.sections.every((s,i)=>s.id===i&&s.firstRow===sections[i].firstRow&&s.lastRow===(sections[i+1]?.firstRow??nodes.length)-1)}
function fixed(){let t=0,rows=[],chords=[],ss=sections.map((s,i)=>({...s,id:i,lastRow:(sections[i+1]?.firstRow??nodes.length)-1}));const step=60/original;nodes.forEach((n,i)=>{const len=(n.kind==='instrumental'?Math.max(1,n.markers.length)*4:lineBeats)*step;rows.push({id:i,section:n.section,kind:n.kind,start:round(t),end:round(t+len)});n.markers.forEach((m,k)=>chords.push({row:i,marker:k,name:m.textContent.trim(),time:round(t+len*k/n.markers.length)}));t+=len});const beats=[];for(let i=0;i*step<t-.0001;i++)beats.push({time:round(i*step),bar:Math.floor(i/4)+1,beat:i%4+1});return syncDerived({...base,duration:round(t),rows,chords,sections:ss.map(s=>({...s,start:rows[s.firstRow].start})),beats,status:'Estimated'})}
const upper=(xs,t,key)=>{let l=0,r=xs.length;while(l<r){let m=(l+r)>>1;if(xs[m][key]<=t+0.00001)l=m+1;else r=m}return l-1};
const name=c=>nodes[c?.row]?.markers[c?.marker]?.textContent.trim()||c?.name||'—';
const fmt=t=>`${Math.floor(Math.max(0,t)/60)}:${String(Math.floor(Math.max(0,t)%60)).padStart(2,'0')}`;
function target(n){return Math.max(0,n.getBoundingClientRect().top+scrollY-Math.max(80,innerHeight-dock.getBoundingClientRect().height)*.28)}
function clear(){score.querySelectorAll('.mp-row-current,.mp-chord-current,.mp-chord-next').forEach(n=>n.classList.remove('mp-row-current','mp-paused','mp-chord-current','mp-chord-next'));lastRow=-2;lastChord=-2}
// Read the displayed chord so the diagrams follow capo changes and fixed mode.
const fingerings=typeof shapes==='object'?shapes:{Am7:'x02010',Dm7:'xx0211',G:'320003',Gm7:'353333',C:'x32010'};
// 自訂和弦把所選按法放在譜面標記的 data-fret。
const gripOf=c=>nodes[c?.row]?.markers[c?.marker]?.dataset.fret||fingerings[name(c)];
const sameGrip=(a,b)=>name(a)===name(b)&&gripOf(a)===gripOf(b);
const strip=dock.querySelector('.mp-chords');
let shownBar=-2,beatCells=null,shownBeat=-2;
function sheetClock(t){return mode==='youtube'?t-delay:t}
function displayBeat(bi){
 if(!beatCells||bi===shownBeat)return;
 shownBeat=bi;
 const filled=data.beats[bi]?.beat??0;
 let active=-1;
 for(let i=0;i<filled;i++)if(beatCells[i].firstElementChild)active=i;
 for(let i=0;i<4;i++){
  beatCells[i].classList.toggle('mp-filled',i<filled);
  beatCells[i].classList.toggle('mp-active-hand',i===active);
 }
}
function diagram(f){
 const fretted=[...f].map(Number).filter(n=>n>0);
 const first=Math.max(...fretted)>4?Math.min(...fretted):1;
 const rows=Math.max(4,Math.max(...fretted)-first+1);
 let svg='<svg viewBox="0 0 64 54" role="img" aria-label="六弦到一弦 '+[...f].join(' ')+'">';
 if(first>1)svg+='<text x="5" y="19">'+first+'</text>';
 for(let i=0;i<=rows;i++){
  const y=11+i*40/rows;
  svg+='<path stroke-width="'+(!i&&first===1?2.5:1)+'" d="M13 '+y+'h45"/>';
 }
 for(let i=0;i<6;i++){
  const x=13+i*9;
  svg+='<path d="M'+x+' 11v40"/>';
  if(f[i]==='x'||f[i]==='0')svg+='<text x="'+x+'" y="8">'+(f[i]==='x'?'×':'○')+'</text>';
  else svg+='<circle cx="'+x+'" cy="'+(11+(Number(f[i])-first+.5)*40/rows)+'" r="3.65"/>';
 }
 return svg+'</svg>';
}
// Group anticipations by the nearest downbeat in the preview only.
function previewBoundary(i){
 const bar=data.bars[i];
 if(!bar)return Infinity;
 if(!i)return bar.time;
 const prev=data.beats[upper(data.beats,bar.time,'time')-1];
 return prev?(prev.time+bar.time)/2:bar.time;
}
// The score's lyric cues can be later than the accompaniment downbeat.
function measureSlots(i){
 const bar=data.bars[i],begin=previewBoundary(i),end=previewBoundary(i+1);
 const slots=[null,null,null,null];
 let k=upper(data.chords,begin,'time');
 if(data.chords[k]?.time!==begin)k++;
 const carry=data.chords[k-1];
 const first=upper(data.beats,bar.time,'time');
 const lyricCues=data.songId==='Gunjou'&&mode!=='fixed'&&!independent(data);
 let previous=null;
 for(;k<data.chords.length&&data.chords[k].time<end;k++){
  const event=data.chords[k];
  if(previous&&sameGrip(event,previous))continue;
  let slot=0;
  {
   for(let n=1;n<4;n++){
    const beat=data.beats[first+n];
    if(!beat||beat.bar!==bar.bar)break;
    if(event.time<(data.beats[first+n-1].time+beat.time)/2)break;
    slot=n;
   }
  }
  // In the lyric-timed score, a first cue on beat two represents the opening grip.
  if(previous===null&&lyricCues&&slot===1&&carry)slot=0;
  if(previous===null&&slot>0&&carry&&sameGrip(carry,event))slot=0;
  slots[slot]=event;
  previous=event;
 }
 if(!slots[0]&&carry)slots[0]=carry;
 return slots;
}
function showMeasures(index){
 beatCells=null;shownBeat=-2;
 const fragment=document.createDocumentFragment();
 const start=Math.max(0,index);
 for(let i=start;i<start+4;i++){
  const bar=data.bars[i],cell=document.createElement('div');
  cell.className='mp-measure';
  fragment.append(cell);
  if(!bar){cell.classList.add('mp-empty');continue}
  if(i===index)cell.classList.add('mp-playing');
  const title=document.createElement('div');
  title.className='mp-number';
  title.textContent=String(bar.bar);
  cell.append(title);
  const meter=document.createElement('div');
  meter.className='mp-meter';
  cell.append(meter);
  if(i===index)beatCells=meter.children;
  measureSlots(i).forEach((event,n)=>{
   const label=event&&name(event);
   const hand=document.createElement('div');
   hand.className='mp-hand';
   meter.append(hand);
   if(!label)return;
   hand.setAttribute('aria-label',bar.bar+' 小節第 '+(n+1)+' 拍 '+label);
   const caption=document.createElement('b'),f=gripOf(event);
   caption.textContent=label;
   if(label.length>6)caption.style.fontSize='clamp(6px,'+Math.floor(150/label.length)+'cqw,13px)';
   hand.append(caption);
   if(typeof f==='string'&&/^[x0-9]{6}$/.test(f))hand.insertAdjacentHTML('beforeend',diagram(f));
   else if(label==='N.C.')hand.append('停刷');
  });
 }
 strip.replaceChildren(fragment);
 shownBar=index;
}
function render(t,force=false){if(!data)return;pos=clamp(t,0,data.duration,0);const sheetTime=sheetClock(pos);const ri=upper(data.rows,sheetTime,'start'),r=data.rows[ri],active=r&&sheetTime<r.end?ri:-1,ci=upper(data.chords,sheetTime,'time'),bi=upper(data.beats,sheetTime,'time');if(force||active!==lastRow){score.querySelectorAll('.mp-row-current').forEach(n=>n.classList.remove('mp-row-current','mp-paused'));if(active>=0){const n=nodes[active].node;n.classList.add('mp-row-current');if(!running)n.classList.add('mp-paused');if(auto)window.scrollTo({top:target(n),behavior:'instant'})}lastRow=active}if(force||ci!==lastChord){score.querySelectorAll('.mp-chord-current,.mp-chord-next').forEach(n=>n.classList.remove('mp-chord-current','mp-chord-next'));const c=data.chords[ci],next=data.chords[ci+1];nodes[c?.row]?.markers[c?.marker]?.classList.add('mp-chord-current');nodes[next?.row]?.markers[next?.marker]?.classList.add('mp-chord-next');if(force)shownBar=-2;lastChord=ci}const measure=upper(data.bars,sheetTime,'time');
if(measure!==shownBar)showMeasures(measure);
const beats=data.beats,last=beats.length-1;
const tail=independent(data)&&mode!=='fixed'&&bi===last&&last>0&&sheetTime>=beats[last].time+(beats[last].time-beats[last-1].time);
displayBeat(tail?-1:bi);
dots.forEach((d,i)=>d.classList.toggle('mp-lit',!tail&&bi>=0&&i===beats[bi].beat-1));if(!dragging)el('seek').value=pos;el('clock').textContent=fmt(pos)+' / '+fmt(data.duration);if(r)el('section').value=String(r.section);el('status').textContent=(running?'練習中':finished?'已完成':'已暫停')+' · '+(active>=0?sections[r.section]?.name:'無譜面標記區間');}
function updateControls(){el('bpm').value=bpm;el('lineBeats').value=lineBeats;el('countIn').checked=countIn;el('auto').textContent=auto?'捲動開':'捲動關';el('auto').setAttribute('aria-pressed',auto);el('mute').textContent=muted?'音效關':'音效開';el('mute').setAttribute('aria-pressed',!muted);el('play').textContent=running?'Ⅱ 暫停':pos>0&&!finished?'▶ 繼續':'▶ 開始';el('play').setAttribute('aria-pressed',running);el('play').disabled=!data||starting||(mode==='youtube'&&!ytReady);el('loop').textContent=loop?'A–B 開':'A–B 關';el('loop').setAttribute('aria-pressed',loop);el('a').value=round(a);el('b').value=round(b);el('bpm').disabled=el('minus').disabled=el('plus').disabled=mode==='youtube';el('original').disabled=mode==='youtube';el('lineBeats').disabled=el('lineDefault').disabled=mode!=='fixed';el('calibrate').disabled=mode==='fixed';el('quality').textContent=mode==='fixed'?'固定拍數':(timeline?.status==='Verified'?'✓ 已驗證':timeline?.status==='Calibrated'?'Calibrated · 局部校正，未驗證':'Estimated · 推估，未驗證');el('help').textContent=mode==='fixed'?'固定拍數依舊版練習方式推進。':(timeline?.note||'')+(timeline?.status==='Verified'?' 使用者已實測確認 YouTube 同步。':'');}
// Use the same nearest-beat boundary as the four-cell preview, even for early attacks.
function scoreBar(t){
 const i=upper(data.bars,t,'time');
 if(mode!=='fixed'&&independent(data)&&t>=previewBoundary(i+1))return i+1;
 return i;
}
function markBars(){if(!data)return;for(const n of nodes)for(const m of n.markers){m.classList.remove('mp-bar-start');m.removeAttribute('data-mp-bar')}let prev=-1,prevRow=-1;for(const c of data.chords){const n=nodes[c.row],m=n?.markers[c.marker];if(!m)continue;const bi=scoreBar(c.time),bar=data.bars[bi]?.bar;if(bar!=null&&(bar!==prev||((!cfg.timingVersion||gunjouTiming&&mode==='fixed')&&c.row!==prevRow))){m.classList.add('mp-bar-start');m.dataset.mpBar=String(bar)}prev=bar;prevRow=c.row}}
function useData(reset=false){data=mode==='fixed'?fixed():timeline;markBars();if(reset){pos=0;a=0;b=data.duration;loop=false;needsCountIn=true;finished=false}else{pos=clamp(pos,0,data.duration);a=clamp(a,0,data.duration);b=clamp(b,0,data.duration);if(b<=a){a=0;b=data.duration;loop=false}}el('seek').max=data.duration;el('a').max=el('b').max=data.duration;clear();render(pos,true);updateControls();}
async function audio(){try{if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A();master=ctx.createGain();master.gain.value=muted?0:.3;master.connect(ctx.destination)}if(ctx.state!=='running')await ctx.resume()}catch{}}
function click(t,accent){if(muted||!ctx||ctx.state!=='running')return;try{const o=ctx.createOscillator(),g=ctx.createGain();t=Math.max(t,ctx.currentTime);o.frequency.value=accent?1500:900;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.75,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.055);o.connect(g);g.connect(master);scheduled.add(o);o.onended=()=>{scheduled.delete(o);o.disconnect();g.disconnect()};o.start(t);o.stop(t+.065)}catch{}}
const rate=()=>bpm/original,localTime=()=>anchorPos+Math.max(0,performance.now()-anchor)/1000*rate();
function stopTimers(){if(frame!==null)cancelAnimationFrame(frame);frame=null;if(audioTimer!==null)clearInterval(audioTimer);audioTimer=null;for(const o of scheduled){try{o.stop()}catch{}}scheduled.clear()}
function schedule(){if(!running||mode==='youtube'||performance.now()<preUntil)return;const t=localTime();while(nextBeat<data.beats.length&&data.beats[nextBeat].time<t-.08)nextBeat++;while(nextBeat<data.beats.length){const x=data.beats[nextBeat],delta=(x.time-t)/rate();if(delta>.12||loop&&x.time>=b)break;click((ctx?.currentTime||0)+Math.max(0,delta),x.beat===1);nextBeat++}}
function stop(message){generation++;starting=false;if(running&&mode!=='youtube'&&performance.now()>=preUntil)pos=clamp(localTime(),0,data.duration);running=false;stopTimers();preUntil=0;if(mode==='youtube'&&ytReady)try{player.pauseVideo()}catch{};render(pos,true);updateControls();if(message)el('status').textContent=message;}
function startLocalClock(t){anchor=performance.now();anchorPos=t;nextBeat=Math.max(0,upper(data.beats,t-.001,'time')+1);lastBeat=-1;stopTimers();audioTimer=setInterval(schedule,25);schedule();frame=requestAnimationFrame(tick)}
function tick(){if(!running)return;let t;if(mode==='youtube'){if(!ytReady)return;try{t=player.getCurrentTime()}catch{return}if(!Number.isFinite(t))t=pos;if(loop&&t>=b&&!ytLooping){ytLooping=true;player.seekTo(a,true);t=a;setTimeout(()=>ytLooping=false,350)}const clock=sheetClock(t),bi=upper(data.beats,clock,'time');if(bi!==lastBeat&&bi>=0&&Math.abs(clock-data.beats[bi].time)<.15)click(ctx?.currentTime||0,data.beats[bi].beat===1);lastBeat=bi;}else{if(performance.now()<preUntil){const i=Math.min(3,Math.floor((performance.now()-preStart)/(60000/bpm)));dots.forEach((d,j)=>d.classList.toggle('mp-lit',i===j));el('status').textContent='預備 '+(i+1)+' / 4';frame=requestAnimationFrame(tick);return}t=localTime();if(loop&&t>=b){pos=a;render(a,true);startLocalClock(a);return}if(t>=data.duration){pos=data.duration;finished=true;anchorPos=pos;anchor=performance.now();stop('練習完成');return}}
render(t);frame=requestAnimationFrame(tick)}
async function start(){if(!data||running||starting)return;starting=true;const token=++generation;updateControls();await audio();if(token!==generation)return;starting=false;if(document.hidden){updateControls();return}if(mode==='youtube'){if(ytReady){if(loop&&(pos<a||pos>=b))player.seekTo(a,true);player.playVideo();el('status').textContent='等待 YouTube 播放'}updateControls();return}if(finished||pos>=data.duration){pos=loop?a:0;needsCountIn=true;}if(loop&&(pos<a||pos>=b))pos=a;finished=false;running=true;preUntil=0;anchorPos=pos;anchor=performance.now();if(countIn&&needsCountIn){preStart=performance.now();preUntil=preStart+4*60000/bpm;anchor=preUntil;for(let i=0;i<4;i++)click((ctx?.currentTime||0)+i*60/bpm,i===0);nextBeat=Math.max(0,upper(data.beats,pos-.001,'time')+1);audioTimer=setInterval(schedule,25);frame=requestAnimationFrame(tick)}else startLocalClock(pos);needsCountIn=false;updateControls();render(pos,true)}
function seek(t){stop();finished=false;needsCountIn=true;pos=clamp(t,0,data.duration,0);if(mode==='youtube'&&ytReady)try{player.seekTo(pos,true)}catch{};render(pos,true);updateControls()}
function changeTempo(v){const was=running;stop();bpm=clamp(v,30,240,bpm);save();updateControls();if(was){running=true;startLocalClock(pos);updateControls()}}
function changeLine(v){stop();lineBeats=Math.round(clamp(v,1,32,lineBeats));save();useData(true)}
function ytError(msg){ytReady=false;ytLoading=false;clearTimeout(ytTimer);running=false;stopTimers();el('ytStatus').textContent=msg+'；可改用本機模式。';updateControls()}
function loadYT(){if(ytReady||ytLoading)return;ytLoading=true;el('ytStatus').textContent='載入播放器中…';ytTimer=setTimeout(()=>ytError('YouTube 載入逾時'),15000);const create=()=>{if(!ytLoading)return;try{player=new YT.Player('mp-youtube',{videoId:cfg.video,width:200,height:200,playerVars:{playsinline:1,origin:location.origin==='null'?undefined:location.origin},events:{onReady:()=>{clearTimeout(ytTimer);ytReady=true;ytLoading=false;el('ytStatus').textContent='可直接按影片或練習控制列播放';const rates=player.getAvailablePlaybackRates()||[1];el('ytRate').replaceChildren(...rates.map(r=>new Option(r+'×',r)));el('ytRate').disabled=false;el('ytRate').value=String(player.getPlaybackRate()||1);if(mode==='youtube')player.seekTo(pos,true);updateControls()},onStateChange:e=>{if(mode!=='youtube'){if(e.data===1)player.pauseVideo();return}if(e.data===1){running=true;finished=false;lastBeat=-1;stopTimers();frame=requestAnimationFrame(tick)}else{running=false;stopTimers();try{render(player.getCurrentTime(),true)}catch{};if(e.data===0)finished=true}updateControls()},onPlaybackRateChange:e=>{ytRate=e.data;el('ytRate').value=String(e.data)},onError:e=>ytError('YouTube 無法播放（'+e.data+'）'),onAutoplayBlocked:()=>{el('ytStatus').textContent='請直接點影片播放鍵'}}})}catch{ytError('播放器初始化失敗')}};if(window.YT?.Player){create();return}const prior=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{if(typeof prior==='function')prior();create()};if(!document.querySelector('script[data-mp-youtube]')){const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.dataset.mpYoutube='1';s.onerror=()=>ytError('無法連線 YouTube');document.head.append(s)}}
function setMode(m){stop();mode=m;el('video').hidden=m!=='youtube';el('videoJump').hidden=m!=='youtube';el('cal').hidden=true;el('calibrate').setAttribute('aria-expanded','false');useData(true);if(m==='youtube'){loadYT();if(ytReady)player.seekTo(0,true)}resize()}
function loopInputs(){a=clamp(el('a').value,0,data.duration,a);b=clamp(el('b').value,0,data.duration,b);if(b-a<.25){loop=false;el('status').textContent='B 必須比 A 晚至少 0.25 秒'}updateControls()}
function calOptions(){const k=el('kind').value;const arr=k==='beat'?timeline.beats:k==='chord'?timeline.chords:k==='duration'?[{}]:timeline.rows;el('event').replaceChildren(...arr.map((x,i)=>new Option(k==='beat'?`小節 ${x.bar} · 第 ${x.beat} 拍`:k==='chord'?`第 ${x.row+1} 列 · ${name(x)}`:k==='duration'?'總長':`第 ${i+1} 列 · ${sections[x.section].name}`,i)));calValue()}
function calValue(){const k=el('kind').value,i=+el('event').value;el('eventTime').value=k==='duration'?timeline.duration:k==='beat'?timeline.beats[i]?.time:k==='chord'?timeline.chords[i]?.time:timeline.rows[i]?.[k]}
function applyCal(){const k=el('kind').value,i=+el('event').value,v=round(+el('eventTime').value),d=copy(timeline);if(el('eventTime').value.trim()===''||!Number.isFinite(v))return; if(k==='duration')d.duration=v;else if(k==='beat')d.beats[i].time=v;else if(k==='chord')d.chords[i].time=v;else{const r=d.rows[i],oldStart=r.start,oldEnd=r.end;r[k]=v;if(!independent(d))for(const c of d.chords.filter(c=>c.row===i))c.time=round(r.start+(c.time-oldStart)/(oldEnd-oldStart)*(r.end-r.start))}if(!valid(d)){el('calStatus').textContent='未套用：時間超出範圍、與相鄰事件重疊或順序錯誤。';return}stop();d.status='Calibrated';delete d.verification;d.note=base.note+' 已局部人工校正，不代表全曲驗證。';timeline=syncDerived(d);const saved=write(calKey,timeline);useData();calValue();el('calStatus').textContent=saved?'已套用，儲存在本機。可匯出 JSON 備份。':'已套用，但無法寫入本機，請匯出 JSON。'}
el('videoJump').onclick=()=>videoPanel.scrollIntoView({block:'start',behavior:'smooth'});el('delay').value=delay;function setDelay(v){delay=clamp(v,-10,10,delay);el('delay').value=delay;save();if(mode==='youtube'&&data)render(pos,true)}el('delay').onchange=()=>setDelay(el('delay').value);el('delayReset').onclick=()=>setDelay(0);
el('play').onclick=()=>running?stop():start();el('reset').onclick=()=>seek(0);el('minus').onclick=()=>changeTempo(bpm-5);el('plus').onclick=()=>changeTempo(bpm+5);el('bpm').onchange=()=>changeTempo(el('bpm').value);el('original').onclick=()=>changeTempo(original);el('lineBeats').onchange=()=>changeLine(el('lineBeats').value);el('lineDefault').onclick=()=>changeLine(defaultLine);el('countIn').onchange=()=>{countIn=el('countIn').checked;save()};el('auto').onclick=()=>{auto=!auto;save();updateControls();if(auto)render(pos,true)};el('mute').onclick=()=>{muted=!muted;if(master&&ctx)master.gain.setValueAtTime(muted?0:.3,ctx.currentTime);save();updateControls()};el('settings').onclick=()=>{const p=dock.querySelector('#mp-options');p.hidden=!p.hidden;el('settings').setAttribute('aria-expanded',!p.hidden);el('settings').textContent=p.hidden?'設定 ▾':'設定 ▴';resize()};el('mode').onchange=()=>setMode(el('mode').value);el('section').onchange=()=>seek(data.sections[+el('section').value].start+(mode==='youtube'?delay:0));el('visible').onclick=()=>{let nearest=0,dist=Infinity;nodes.forEach((x,i)=>{const d=Math.abs(x.node.getBoundingClientRect().top-Math.max(80,innerHeight-dock.offsetHeight)*.28);if(d<dist){dist=d;nearest=i}});seek(data.rows[nearest].start+(mode==='youtube'?delay:0))};el('seek').oninput=()=>{dragging=true;el('clock').textContent=fmt(+el('seek').value)+' / '+fmt(data.duration)};el('seek').onchange=()=>{dragging=false;seek(+el('seek').value)};el('a').onchange=el('b').onchange=loopInputs;el('markA').onclick=()=>{el('a').value=round(pos);loopInputs()};el('markB').onclick=()=>{el('b').value=round(pos);loopInputs()};el('loop').onclick=()=>{loopInputs();if(b-a>=.25){loop=!loop;updateControls()}};el('ytRate').onchange=()=>{if(ytReady)player.setPlaybackRate(+el('ytRate').value)};
el('calibrate').onclick=()=>{el('cal').hidden=!el('cal').hidden;el('calibrate').setAttribute('aria-expanded',!el('cal').hidden);if(!el('cal').hidden)calOptions();resize()};el('kind').onchange=calOptions;el('event').onchange=calValue;el('capture').onclick=()=>{el('eventTime').value=round(mode==='youtube'&&ytReady?player.getCurrentTime()-(['start','end','chord'].includes(el('kind').value)?delay:0):pos)};el('apply').onclick=applyCal;el('export').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(timeline,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=timeline.songId+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};el('import').onchange=async()=>{try{const f=el('import').files[0];if(!f)return;const d=JSON.parse(await f.text());if(!valid(d))throw Error('格式或時間順序不符');stop();d.status='Calibrated';delete d.verification;d.note=base.note+' 匯入的人工校正資料，未驗證。';timeline=syncDerived(d);const ok=write(calKey,timeline);useData();calOptions();el('calStatus').textContent=ok?'匯入成功並儲存在本機':'匯入成功，無法本機儲存'}catch(e){el('calStatus').textContent='匯入失敗：'+e.message}finally{el('import').value=''}};el('restore').onclick=()=>{if(!confirm('恢復原始時間軸？本機校正將被移除。'))return;stop();timeline=copy(base);try{localStorage.removeItem(calKey)}catch{}useData(true);calOptions();el('calStatus').textContent='已恢復原始時間軸'};
new MutationObserver(()=>{collect();clear();if(data){markBars();render(pos,true)}}).observe(score,{childList:true});document.addEventListener('visibilitychange',()=>{if(document.hidden&&(running||starting))stop('切換頁面 · 暫停')});window.addEventListener('pagehide',()=>{if(data)stop()});window.addEventListener('beforeprint',()=>{if(data)stop()});
score.addEventListener('mio:chords',()=>{if(!data)return;shownBar=-2;lastChord=-2;render(pos);if(!el('cal').hidden){const i=el('event').value;calOptions();el('event').value=i;calValue()}});
window.mioPractice={diagram};window.mioChords?.relist();
async function init(){collect();try{base=JSON.parse(document.getElementById('mp-timeline-fallback').textContent);if(location.protocol!=='file:'){try{const r=await fetch(cfg.timeline,{cache:'no-cache'});if(r.ok){const x=await r.json();if(valid(x))base=x}}catch{}}if(!valid(base))throw Error('時間軸與樂譜不符');const local=read(calKey,null);timeline=valid(local)?syncDerived(local):syncDerived(copy(base));el('section').replaceChildren(...sections.map((s,i)=>new Option(s.name,i)));const initialAuto=auto;auto=false;useData(true);clear();el('mode').value='youtube';setMode('youtube');auto=initialAuto;updateControls();el('status').textContent='準備練習';}catch(e){el('status').textContent='時間軸載入失敗：'+e.message;console.error(e)}}init();
})();

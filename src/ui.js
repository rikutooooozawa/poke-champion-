// ===== 画面 =====
const LS='pchamp_parties_v1';
function loadParties(){try{const s=localStorage.getItem(LS);if(s){const p=JSON.parse(s);if(Array.isArray(p)&&p.length===3)return p;}}catch(e){}return JSON.parse(JSON.stringify(DEFAULT_PARTIES));}
function saveParties(){try{localStorage.setItem(LS,JSON.stringify(state.parties));}catch(e){}}
const zr=()=>({A:0,B:0,C:0,D:0,S:0});
const state={logs:[],custom:loadCustom(),draft:null,ana:'cmp',spdFilter:'',spdTw:false,judge:'mid',team:null,tab:'match',mode:'single',party:0,meIdx:0,mega:{},oppSp:null,setIdx:0,parties:loadParties(),editParty:0,cmpParty:0,
 c:{weatherSel:'auto',terrainSel:'auto',crit:false,burnMe:false,burnOpp:false,refMe:false,lightMe:false,veilMe:false,refOpp:false,lightOpp:false,veilOpp:false,twMe:false,twOpp:false,tr:false,hhMe:false,hhOpp:false,popMe:false,popOpp:false,disguise:true,glaiveMe:false,glaiveOpp:false,ffMe:false,ffOpp:false,wr:false,hits:3,fainted:0,rkMe:zr(),rkOpp:zr(),hpMe:100,hpOpp:100}};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TCOL={'ノーマル':'#9fa19f','ほのお':'#e62829','みず':'#2980ef','でんき':'#fac000','くさ':'#3fa129','こおり':'#3dcef3','かくとう':'#ff8000','どく':'#9141cb','じめん':'#915121','ひこう':'#81b9ef','エスパー':'#ef4179','むし':'#91a119','いわ':'#afa981','ゴースト':'#704170','ドラゴン':'#5060e1','あく':'#624d4e','はがね':'#60a1b8','フェアリー':'#ef70ef'};
const tb=t=>`<span class="tb" style="background:${TCOL[t]}">${t}</span>`;

function envFrom(c,mode){return {mode,weatherSel:c.weatherSel,terrainSel:c.terrainSel,crit:c.crit,burn:{me:c.burnMe,opp:c.burnOpp},walls:{me:{ref:c.refMe,light:c.lightMe,veil:c.veilMe},opp:{ref:c.refOpp,light:c.lightOpp,veil:c.veilOpp}},tailwind:{me:c.twMe,opp:c.twOpp},tr:c.tr,wr:!!c.wr,ff:{me:!!c.ffMe,opp:!!c.ffOpp},hh:{me:mode==='double'&&c.hhMe,opp:mode==='double'&&c.hhOpp},balloon:{me:!c.popMe,opp:!c.popOpp},disguise:c.disguise,glaive:{me:c.glaiveMe,opp:c.glaiveOpp},hits:c.hits,fainted:c.fainted,ranks:{me:c.rkMe,opp:c.rkOpp},hp:{me:c.hpMe,opp:c.hpOpp}};}
function defaultEnv(mode){return envFrom({weatherSel:'auto',terrainSel:'auto',crit:false,burnMe:false,burnOpp:false,refMe:false,lightMe:false,veilMe:false,refOpp:false,lightOpp:false,veilOpp:false,twMe:false,twOpp:false,tr:false,hhMe:false,hhOpp:false,popMe:false,popOpp:false,disguise:true,glaiveMe:false,glaiveOpp:false,ffMe:false,ffOpp:false,wr:false,hits:3,fainted:0,rkMe:zr(),rkOpp:zr(),hpMe:100,hpOpp:100},mode);}
const oppPool=()=>OPP[state.mode];
const curParty=()=>state.parties[state.party];
const validMon=m=>m&&m.sp&&FORMS[m.sp];
const megaKey=(pi,i)=>pi+'-'+i;
const megaOn=(pi,i)=>state.mega[megaKey(pi,i)]!==false;
function meBattler(pi,i){const m=state.parties[pi].mons[i];return buildBattler(m,'me',megaOn(pi,i));}
function oppBattler(sp,set){return buildBattler(Object.assign({sp},set),'opp');}
const statLine=st=>SK.map(k=>`${k}${st[k]}`).join(' ');
const ptsLine=p=>SK.filter(k=>+p[k]).map(k=>`${k}${p[k]}`).join(' ')||'無振り';
const pctTxt=(d,b)=>(Math.floor(d/b.stats.H*1000)/10).toFixed(1);
const effTxt=e=>e===0?'<span class="e0">無効</span>':e>=4?'<span class="e4">×4</span>':e>=2?'<span class="e2">×2 ばつぐん</span>':e<=0.25?'<span class="eh">×1/4</span>':e<1?'<span class="eh">×1/2 いまひとつ</span>':'';


const kata=s=>s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60)).replace(/\s/g,'');
function pickList(kind,q,i){
 if(kind==='mv'){const k=kata(q||'');if(!k)return '';const L=Object.keys(MOVES).filter(n=>kata(n).includes(k)).sort((a,b)=>(kata(a).startsWith(k)?0:1)-(kata(b).startsWith(k)?0:1)).slice(0,20);
  const raw=String(q).trim();return L.map(n=>`<button class="pi" data-act="pick" data-kind="mv" data-i="${i}" data-v="${esc(n)}"><span>${esc(n)}</span>${MOVES[n].t?tb(MOVES[n].t):''}</button>`).join('')+(raw&&!L.length?`<button class="pi" data-act="pick" data-kind="mv" data-i="${i}" data-v="${esc(raw)}"><span>「${esc(raw)}」をそのまま記録</span> <small class="sub">（計算には使えません）</small></button>`:'');}
 const pool=oppPool();
 let list=(kind==='opp'||kind==='team')?Object.keys(FORMS):Object.keys(FORMS).filter(f=>!FORMS[f].mega);
 const k=kata(q||'');
 if(!k){ list=(kind==='opp'||kind==='team')?Object.keys(pool):[]; }
 else list=list.filter(n=>kata(n).includes(k)).sort((a,b)=>(kata(a).startsWith(k)?0:1)-(kata(b).startsWith(k)?0:1)||(pool[a]?0:1)-(pool[b]?0:1));
 if(!list.length) return `<div class="pe">${k?'見つかりません':''}</div>`;
 const more=list.length>40; list=list.slice(0,40);
 return list.map(n=>{const f=FORMS[n];return `<button class="pi" data-act="pick" data-kind="${kind}" ${i!=null?`data-i="${i}"`:''} data-v="${esc(n)}"><span>${esc(n)}</span>${f.t.map(tb).join('')}${kind!=='ed'&&pool[n]?' <span class="tag">型あり</span>':''}</button>`;}).join('')+(kind==='team'?`<button class="pi" data-act="pick" data-kind="team" data-i="${i}" data-v=""><span>（空きにする）</span></button>`:'')+(kind==='ed'?`<button class="pi" data-act="pick" data-kind="ed" data-i="${i}" data-v=""><span>（空きにする）</span></button>`:'')+(more?'<div class="pe">もっと文字を入れると絞り込めます</div>':'');
}
function saveView(){try{localStorage.setItem('pchamp_view',JSON.stringify({tab:state.tab,mode:state.mode,party:state.party,meIdx:state.meIdx,oppSp:state.oppSp,ana:state.ana}));}catch(e){}}
function loadView(){try{const v=JSON.parse(localStorage.getItem('pchamp_view')||'null');if(v){['tab','mode','ana'].forEach(k=>{if(typeof v[k]==='string')state[k]=v[k];});if(v.party>=0&&v.party<3)state.party=v.party;if(v.meIdx>=0&&v.meIdx<6)state.meIdx=v.meIdx;if(v.oppSp&&FORMS[v.oppSp])state.oppSp=v.oppSp;}}catch(e){}}
function alertMsg(m){let d=document.getElementById('toast');if(!d){d=document.createElement('div');d.id='toast';document.body.appendChild(d);}d.textContent=m;d.classList.add('on');clearTimeout(window._tt);window._tt=setTimeout(()=>d.classList.remove('on'),2500);}
function render(){
 document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===state.tab));
 document.querySelectorAll('.mode button').forEach(b=>b.classList.toggle('on',b.dataset.mode===state.mode));
 const v=$('#view');
 if(state.tab==='match') v.innerHTML=renderMatch();
 else if(state.tab==='cmp') v.innerHTML=renderAna();
 else if(state.tab==='team') v.innerHTML=renderTeam();
 else if(state.tab==='edit') v.innerHTML=renderEdit();
 else v.innerHTML=renderHelp();
 saveView();
}
function partyChips(sel,act){return `<div class="chips">${state.parties.map((p,i)=>`<button class="chip ${i===sel?'on':''}" data-act="${act}" data-i="${i}">${esc(p.name||('パーティー'+(i+1)))}${p.mons.filter(validMon).length?'':'（空）'}</button>`).join('')}</div>`;}

// ---------- 自分で作った相手の型 ----------
const LSC='pchamp_custom_v1';
function loadCustom(){try{const s=localStorage.getItem(LSC);if(s)return JSON.parse(s)||{};}catch(e){}return {};}
function saveCustom(){try{localStorage.setItem(LSC,JSON.stringify(state.custom));}catch(e){}}
function customOf(sp){const c=(state.custom[state.mode]||{})[sp];return c&&FORMS[c.form]?c:null;}
const MEGA_BASE={};Object.keys(MEGA_OF).forEach(b=>MEGA_OF[b].forEach(m=>{MEGA_BASE[m.form]=b;}));
function oppAt(j){const T=state.team;const sp=T.opp[j];const m=(T.oppMega||{})[j];return m&&(MEGA_OF[sp]||[]).some(x=>x.form===m)?m:sp;}
function megaBtns(j){const T=state.team;const sp=T.opp[j];const ms=MEGA_OF[sp]||[];if(!ms.length)return '';const cur=(T.oppMega||{})[j]||'';
 return `<div class="mgb">${ms.map(m=>{const lab=ms.length>1?m.form.replace(sp,'').replace('メガ',''):'';return `<button class="${cur===m.form?'on':''}" data-act="oppMega" data-i="${j}" data-v="${esc(m.form)}">${cur===m.form?'✔ ':''}メガ${esc(lab)}</button>`;}).join('')}</div>`;}
// ---------- 対戦記録（学習） ----------
const LSL='pchamp_logs_v1';
function loadLogs(){try{const s=localStorage.getItem(LSL);const a=s?JSON.parse(s):[];return Array.isArray(a)?a:[];}catch(e){return [];}}
function saveLogs(){try{localStorage.setItem(LSL,JSON.stringify(state.logs));}catch(e){}logCache=null;}
let logCache=null;
const baseOf=sp=>MEGA_BASE[sp]||sp;
function logStats(mode){if(logCache&&logCache.mode===mode)return logCache.s;const s={};
 (state.logs||[]).filter(g=>g.mode===mode).forEach(g=>{g.opp.forEach((sp,j)=>{if(!sp)return;const o=s[sp]=s[sp]||{shown:0,picked:0,lead:0,mega:{},m:{},i:{}};o.shown++;if(g.picked.includes(j))o.picked++;if((g.lead||[]).includes(j))o.lead++;const mg=(g.mega||{})[j];if(mg)o.mega[mg]=(o.mega[mg]||0)+1;
  const r=(g.rev||{})[j];if(r){(r.m||[]).forEach(x=>{o.m[x]=(o.m[x]||0)+1;});(r.i||[]).forEach(x=>{o.i[x]=(o.i[x]||0)+1;});}});});
 logCache={mode,s};return s;}
function logOrder(sp,sets){const L=logStats(state.mode)[baseOf(sp)];if(!L||sets.length<2)return sets;
 const sc=x=>(x.moves||[]).reduce((a,m)=>a+(L.m[m]||0),0)+(L.i[x.item]||0)*2+(x.form&&L.mega[x.form]||0)*3;
 const arr=sets.map((x,k)=>({x,k,v:sc(x)}));if(!arr.some(a=>a.v>0))return sets;
 arr.sort((a,b)=>b.v-a.v||a.k-b.k);return arr.map((a,n)=>n===0?Object.assign({},a.x,{label:'📒'+a.x.label}):a.x);}
function setsFor(sp){let base=getSets(sp,state.mode);
 if(FORMS[sp]&&FORMS[sp].mega&&MEGA_BASE[sp]){const f=getSets(MEGA_BASE[sp],state.mode).filter(s=>s.form===sp);if(f.length&&!OPP[state.mode][sp])base=f;}base=logOrder(sp,base);const c=customOf(sp);return c?[...base,Object.assign({},c,{label:'★自分で作った型',ptsKey:'調整',custom:1})]:base;}
function formsOf(sp){const base=FORMS[sp]&&FORMS[sp].mega?null:sp;const list=[sp];(MEGA_OF[sp]||[]).forEach(m=>list.push(m.form));return [...new Set(list)];}
function renderCustomEditor(){
 const d=state.draft; if(!d) return '';
 const forms=formsOf(state.oppSp);
 const sum=SK.reduce((a,k)=>a+(+d.pts[k]||0),0);
 return `<div class="ced"><h3>✎ ${esc(state.oppSp)} の型を自分で作る</h3>
 <div class="sub">対戦で見えた持ち物や技に合わせて直すと、その型で計算できます（この端末に保存）。</div>
 <div class="grid2"><label>すがた<select data-cd="form">${forms.map(f=>`<option ${f===d.form?'selected':''}>${esc(f)}</option>`).join('')}</select></label>
 <label>性格<select data-cd="nature">${Object.keys(NATURES).map(n=>`<option ${n===d.nature?'selected':''}>${n}</option>`).join('')}</select></label>
 <label>特性<input list="dlAb" data-cd="ab" value="${esc(d.ab||'')}" placeholder="${esc(FORMS[d.form].ab)}"></label>
 <label>持ち物<select data-cd="item">${ITEMS.map(t=>`<option ${t===d.item?'selected':''}>${t}</option>`).join('')}</select></label></div>
 <div class="chips">${Object.keys(PT).map(k=>`<button class="chip" data-act="cdPreset" data-v="${k}">${k}振り</button>`).join('')}</div>
 <div class="pts">${SK.map(k=>`<label>${k}<input type="number" min="0" max="32" inputmode="numeric" data-cd="pt" data-k="${k}" value="${+d.pts[k]||0}"></label>`).join('')}</div>
 <div class="sub ${sum>66?'warn':''}">能力ポイント合計 ${sum}/66</div>
 <div class="grid2">${[0,1,2,3].map(j=>`<label>技${j+1}<input list="dlMv" data-cd="mv" data-j="${j}" value="${esc(d.moves[j]||'')}">${d.moves[j]&&!MOVES[d.moves[j]]?'<small class="warn">未登録の技</small>':''}</label>`).join('')}</div>
 <datalist id="dlAb">${ALL_AB.map(a=>`<option value="${a}">`).join('')}</datalist><datalist id="dlMv">${Object.keys(MOVES).map(a=>`<option value="${a}">`).join('')}</datalist>
 <button class="btn sm2" data-act="cdSave">保存して計算</button> <button class="btn sm2 gray" data-act="cdCancel">やめる</button>${customOf(state.oppSp)?' <button class="btn sm2 red" data-act="cdDelete">この型を消す</button>':''}</div>`;
}
// ---------- 対面 ----------
function renderMatch(){
 const pool=oppPool(); const spList=Object.keys(pool);
 if(!state.oppSp||!FORMS[state.oppSp]) {state.oppSp=spList[0];state.setIdx=0;}
 const sets=setsFor(state.oppSp); if(state.setIdx!=='all'&&!sets[state.setIdx]) state.setIdx=0;
 const P=curParty(); const mons=P.mons;
 if(!validMon(mons[state.meIdx])) state.meIdx=mons.findIndex(validMon);
 const psel=`<select class="psel" data-act="partySel">${state.parties.map((p,i)=>`<option value="${i}" ${i===state.party?'selected':''}>${esc(p.name||('パーティー'+(i+1)))}${p.mons.some(validMon)?'':'（空）'}</option>`).join('')}</select>`;
 let h='';
 if(state.meIdx<0){return `<section class="card"><h2>自分のポケモン ${psel}</h2><p>このパーティーにはまだポケモンがいません。「編集」タブで登録してください。</p></section>`;}
 const me=meBattler(state.party,state.meIdx); const c=state.c;
 const meMon=mons[state.meIdx]; const hasStone=STONES[meMon.item]&&STONES[meMon.item][0].includes(meMon.sp);
 h+=`<section class="card"><h2 class="hrow">自分のポケモン ${psel}</h2><div class="chips">${mons.map((m,i)=>validMon(m)?`<button class="chip ${i===state.meIdx?'on':''}" data-act="me" data-i="${i}">${esc(m.sp)}</button>`:'').join('')}</div>
 <div class="mon"><div class="mn">${esc(me.form)} ${me.types.map(tb).join('')}</div>
 <div class="sub">${esc(me.nature)}／${esc(me.ability)}／${esc(meMon.item)}<br><b>${statLine(me.stats)}</b>（${ptsLine(meMon.pts)}）</div>
 ${hasStone?`<label class="tg"><input type="checkbox" data-mega="1" ${megaOn(state.party,state.meIdx)?'checked':''}> メガシンカする（1試合1体まで）</label>`:''}
 ${hpSlider('hpMe','自分の残りHP',c.hpMe,me)}</div></section>`;
 // 相手
const teamOpp=(state.team&&state.team.opp||[]).map((s,j)=>s&&FORMS[s]?oppAt(j):'').filter(Boolean);
 h+=`<section class="card"><h2>相手のポケモン <small>（${state.mode==='single'?'シングル':'ダブル'}でよく見る型）</small></h2>
 ${teamOpp.length?`<div class="sub">登録した相手のパーティー</div><div class="chips">${teamOpp.map(s=>`<button class="chip ${s===state.oppSp?'on':''}" data-act="pick" data-kind="opp" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>`:''}<div class="pick"><div class="cur">選択中：<b>${esc(state.oppSp)}</b>${pool[state.oppSp]?' <span class="tag">型あり</span>':''}</div><input class="big" data-search="opp" placeholder="🔍 名前を入力して探す（ひらがなOK）" autocomplete="off"><div class="plist"></div></div>
 <div class="chips">${sets.map((s,i)=>`<button class="chip ${state.setIdx===i?'on':''}" data-act="set" data-i="${i}">${esc(s.label)}</button>`).join('')}${sets.length>1?`<button class="chip ${state.setIdx==='all'?'on':''}" data-act="set" data-i="all">全部の型</button>`:''}<button class="chip add" data-act="cdOpen">✎ 型を自分で作る</button></div>${renderCustomEditor()}${usagePanel(state.oppSp)}`;
 const showSets=state.setIdx==='all'?sets.map((s,i)=>[i,s]):[[state.setIdx,sets[state.setIdx]]];
 const opps=showSets.map(([i,s])=>({i,s,b:oppBattler(state.oppSp,s)}));
 opps.forEach(o=>{h+=`<div class="mon"><div class="mn">${esc(o.s.label)}：${esc(o.b.form)} ${o.b.types.map(tb).join('')}</div><div class="sub">${esc(o.s.nature)}／${esc(o.b.ability)}／${esc(o.s.item)}／${o.s.ptsKey}振り<br><b>${statLine(o.b.stats)}</b><br>技：${o.s.moves.map(esc).join('・')}</div></div>`;});
 if(!pool[state.oppSp]) h+=`<div class="adv warn">このポケモンはよく見る型が未登録なので、種族値から自動で作った仮の型（タイプ一致技のみ）で計算しています。</div>`;
 h+=hpSlider('hpOpp','相手の残りHP',c.hpOpp,opps[0].b)+`</section>`;
 // 分析
 const env=envFrom(c,state.mode);
 const res=opps.map(o=>({o,a:analyze(me,o.b,env)}));
 const fieldTxt=r=>{const e=r.a.env;const x=[];if(e.weather!=='なし')x.push('天気:'+e.weather);if(e.terrain!=='なし')x.push(e.terrain+'フィールド');return x.length?`<div class="sub">${x.join('／')}${c.weatherSel==='auto'||c.terrainSel==='auto'?'（特性から自動）':''}</div>`:'';};
 h+=`<section class="card hl"><h2>おすすめ行動</h2>`;
 res.forEach(r=>{
  if(res.length>1) h+=`<h3>vs ${esc(r.o.s.label)}</h3>`;
  h+=fieldTxt(r);
  r.a.advice.forEach(x=>h+=`<div class="adv ${x.lv}">${esc(x.t)}</div>`);
  if(r.a.score===0&&r.a.oppBest){const sw=switchSuggest(r.o.b,env);if(sw) h+=`<div class="adv ok">↪ 交代先の候補：<b>${esc(sw.name)}</b>（相手の技で受けるダメージ 最大${sw.max}%）</div>`;}
  h+=`<div class="adv spd">すばやさ：自分 ${r.a.sMe} ／ 相手 ${r.a.sOp} → ${spdTxt(r.a.sMe,r.a.sOp,env.tr)}</div>`;
  if(r.a.memo.length) h+=`<ul class="memo">${r.a.memo.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`;
 });
 h+=`</section>`;
 h+=renderConditions();
 // 自分の攻撃
 h+=`<section class="card"><h2>自分の攻撃 → 相手</h2>`;
 me.moves.forEach((mv,mi)=>{
  const first=res[0].a.atk.find(r=>r.name===mv);
  const md=MOVES[mv];
  if(!md){h+=`<div class="mv"><div class="mt">${esc(mv)} <span class="warn">未登録の技（計算できません）</span></div></div>`;return;}
  if(md.cat==='X'){h+=`<div class="mv st"><div class="mt">${esc(mv)} <small>変化技</small></div></div>`;return;}
  const isBest=res.length===1&&res[0].a.myBest&&res[0].a.myBest.name===mv;
  h+=`<div class="mv${isBest?' bestmv':''}"><div class="mt">${isBest?'<span class="best">おすすめ</span> ':''}${esc(mv)} ${tb(first?first.type:md.type)} <small>${md.cat==='P'?'物理':'特殊'} 威力${md.pow}${first&&first.prio?` 優先度${first.prio>0?'+':''}${first.prio}`:''}</small></div>`;
  res.forEach(r=>{const x=r.a.atk.find(z=>z.name===mv);if(!x)return;h+=dmgRow(x,r.o.b,res.length>1?r.o.s.label:'',r.a.env,'opp');});
  if(first&&first.notes.length) h+=`<div class="note">${first.notes.map(esc).join('／')}</div>`;
  h+=`</div>`;
 });
 h+=`</section>`;
 // 相手の攻撃
 h+=`<section class="card"><h2>相手の攻撃 → 自分</h2>`;
 res.forEach(r=>{
  if(res.length>1) h+=`<h3>${esc(r.o.s.label)}</h3>`;
  r.o.s.moves.forEach(mv=>{
   const md=MOVES[mv];if(!md||md.cat==='X')return;
   const x=r.a.dfn.find(z=>z.name===mv);if(!x)return;
   h+=`<div class="mv"><div class="mt">${esc(mv)} ${tb(x.type)} <small>${md.cat==='P'?'物理':'特殊'} 威力${md.pow}${x.prio?` 優先度${x.prio>0?'+':''}${x.prio}`:''}</small></div>${dmgRow(x,me,'',r.a.env,'me')}${x.notes.length?`<div class="note">${x.notes.map(esc).join('／')}</div>`:''}</div>`;
  });
 });
 h+=`</section>`;
 if(res.length===1) h+=renderBulk(meMon,me,res[0]);
 return h;
}
function renderBulk(meMon,me,r){
 const dmgMoves=r.o.s.moves.filter(m=>MOVES[m]&&MOVES[m].cat!=='X');
 if(!dmgMoves.length) return '';
 let mv=state.bulkMove; if(!dmgMoves.includes(mv)) mv=r.a.oppBest?r.a.oppBest.name:dmgMoves[0];
 let h=`<section class="card"><h2>耐久調整 <small>（この攻撃を耐えるには？）</small></h2>
 <div class="sub">相手の技を1発確定で耐えるのに必要な、HPと${'ぼうぎょ／とくぼう'}の最小の振り方を探します。こうげき・とくこう・すばやさの振りはそのままです。</div>
 <select class="big" data-act="bulkMove">${dmgMoves.map(m=>`<option ${m===mv?'selected':''}>${esc(m)}</option>`).join('')}</select>`;
 const R=findBulk(meMon,megaOn(state.party,state.meIdx),r.o.b,envFrom(state.c,state.mode),mv);
 if(!R) return h+'</section>';
 const dj=R.dKey==='B'?'B（ぼうぎょ）':'D（とくぼう）';
 const pc=(x)=>Math.round(x.p*1000)/10;
 h+=`<div class="adv spd">今の振り（H${R.nowPts.h}・${R.dKey}${R.nowPts.d}）：被ダメ最大 ${Math.floor(R.now.max/R.now.H*1000)/10}% → ${R.now.p===0?'<b class="g">確定で耐える</b>':R.now.p>=1?'<b class="r">確定で倒される</b>':`<b class="y">${pc(R.now)}%で倒される</b>`}</div>`;
 if(R.sure){
  const same=R.sure.h===R.nowPts.h&&R.sure.d===R.nowPts.d;
  h+=`<div class="adv ok">確定で耐える最小の振り：<b>H${R.sure.h}・${R.dKey}${R.sure.d}</b>（合計${R.sure.t}）<br><small>被ダメ最大 ${Math.floor(R.sure.max/R.sure.H*1000)/10}%</small>${R.now.p===0&&R.sure.t<R.nowPts.h+R.nowPts.d?`<br><small>今より ${R.nowPts.h+R.nowPts.d-R.sure.t} ポイント少なくても耐えられます（余りを他に回せます）</small>`:''}</div>`;
  if(!same) h+=`<button class="btn sm2" data-act="applyBulk" data-h="${R.sure.h}" data-d="${R.sure.d}" data-k="${R.dKey}">この振り方をパーティーに反映</button>`;
 }else{
  h+=`<div class="adv bad">HPと${dj}にいくら振っても、確定では耐えられません（使えるポイント ${R.budget}）。</div>`;
  if(R.half) h+=`<div class="adv warn">50%以上の確率で耐える振り：<b>H${R.half.h}・${R.dKey}${R.half.d}</b>（倒される確率 ${pc(R.half)}%）</div>`;
 }
 h+=`<div class="sub">性格・持ち物・特性は今のままで計算しています。</div></section>`;
 return h;
}
function spdTxt(a,b,tr){if(a===b)return '<b>同速（運次第）</b>';const f=tr?a<b:a>b;return f?'<b class="g">自分が先</b>':'<b class="r">相手が先</b>';}
function hpSlider(key,label,val,b){const hp=Math.max(1,Math.floor(b.stats.H*val/100));return `<div class="hp"><label>${label}：<b>${val}%</b>（${val>=100?b.stats.H:hp}/${b.stats.H}）</label><input type="range" min="1" max="100" value="${val}" data-c="${key}" data-num="1"><div class="qk">${[100,75,50,33,25,10].map(v=>`<button data-act="hp" data-k="${key}" data-v="${v}">${v}%</button>`).join('')}</div></div>`;}
function dmgRow(x,def,label,env,side){
 const H=def.stats.H;
 if(x.zero) return `<div class="row"><span class="lb">${esc(label)}</span><span class="zero">${esc(x.zero)}</span></div>`;
 const lo=x.dmg[0],hi=x.dmg[15]; const pl=pctTxt(lo,def),ph=pctTxt(hi,def);
 const curHP=env.hp[side]>=100?H:Math.max(1,Math.floor(H*env.hp[side]/100));
 const p1=x.ko.p1;
 const isMe=side==='me';
 const now=p1>=0.9999?(isMe?'<b class="r">倒される（確定）</b>':'<b class="g">倒せる（確定）</b>'):p1>0?`<b class="y">${isMe?'倒される':'倒せる'}可能性 ${Math.round(p1*1000)/10}%</b>`:(isMe?'<b class="g">耐える</b>':'<b class="r">倒れない</b>');
 const curPct=curHP/H*100;
 const w1=Math.min(100,lo/H*100), w2=Math.min(100,hi/H*100);
 const who=side==='opp'?'相手':'自分';
 // 目安ライン（タスキ等は除く）
 const th=isMe?`自分の残りHPが <b>${pl}%以下</b>だと確定で倒される、<b>${ph}%以下</b>だと倒される可能性あり`:`相手の残りHPが <b>${pl}%以下</b>なら確定、<b>${ph}%以下</b>なら倒せる可能性あり`;
 return `<div class="row">${label?`<span class="lb">${esc(label)}</span>`:''}
 <div class="nums"><b>${pl}〜${ph}%</b> <small>(${lo}〜${hi})</small> ${effTxt(x.eff)} <span class="ko">${esc(x.ko.label)}</span></div>
 <div class="bar"><div class="cur" style="width:${curPct}%"></div><div class="d2" style="width:${w2}%"></div><div class="d1" style="width:${w1}%"></div></div>
 <div class="sub">今のHP（${Math.round(curPct)}%）なら：${now}<br>${th}</div></div>`;
}
function switchSuggest(oppB,env){
 const P=curParty(); let best=null;
 P.mons.forEach((m,i)=>{ if(!validMon(m)||i===state.meIdx) return;
  const b=meBattler(state.party,i); const e=Object.assign({},env,{hp:Object.assign({},env.hp,{me:100})});
  const a=analyze(b,oppB,e); let mx=0;
  a.dfn.forEach(r=>{if(!r.unknown&&!r.zero)mx=Math.max(mx,r.dmg[15]/b.stats.H*100);});
  if(!best||mx<best.max) best={name:b.form,max:Math.floor(mx*10)/10};
 });
 return best;
}

// ---------- 場の状態（天気・壁など） ----------
function renderFieldBar(){
 const c=state.c; const d=state.mode==='double';
 const ch=(k,l,v)=>{const on=v===undefined?!!c[k]:c[k]===v;return `<button class="fc ${on?'on':''}" data-act="fld" data-k="${k}"${v!==undefined?` data-v="${v}"`:''}>${l}</button>`;};
 const cy=(k,l,mx)=>{const n=c[k]||0;return `<button class="fc ${n?'on':''}" data-act="fldc" data-k="${k}" data-m="${mx}">${l}${n?' ×'+n:''}</button>`;};
 return `<div class="fbar">
 <div class="frow"><span class="fl">天気</span>${ch('weatherSel','自動','auto')}${ch('weatherSel','なし','なし')}${ch('weatherSel','☀はれ','はれ')}${ch('weatherSel','☔あめ','あめ')}${ch('weatherSel','すな','すな')}${ch('weatherSel','❄ゆき','ゆき')}</div>
 <div class="frow"><span class="fl">フィールド</span>${ch('terrainSel','自動','auto')}${ch('terrainSel','なし','なし')}${ch('terrainSel','グラスフィールド','グラス')}${ch('terrainSel','サイコフィールド','サイコ')}${ch('terrainSel','エレキフィールド','エレキ')}${ch('terrainSel','ミストフィールド','ミスト')}</div>
 <div class="frow"><span class="fl">相手側</span>${ch('refOpp','リフレクター')}${ch('lightOpp','ひかりのかべ')}${ch('veilOpp','オーロラベール')}${ch('twOpp','おいかぜ')}${d?ch('hhOpp','てだすけ'):''}</div>
 <div class="frow"><span class="fl">自分側</span>${ch('refMe','リフレクター')}${ch('lightMe','ひかりのかべ')}${ch('veilMe','オーロラベール')}${ch('twMe','おいかぜ')}${d?ch('hhMe','てだすけ'):''}</div>
 <div class="frow"><span class="fl">相手の場に<br>まいた</span>${ch('srOpp','ステロ')}${cy('spkOpp','まきびし',3)}${cy('tspOpp','どくびし',2)}${ch('webOpp','ねばねばネット')}</div>
 <div class="frow"><span class="fl">自分の場に<br>まかれた</span>${ch('srMe','ステロ')}${cy('spkMe','まきびし',3)}${cy('tspMe','どくびし',2)}${ch('webMe','ねばねばネット')}</div>
 <div class="frow"><span class="fl">全体</span>${ch('tr','トリックルーム')}${ch('wr','ワンダールーム')}</div>
 <div class="sub">タップでオン・オフ。いくつでも同時にオンにできます（例：リフレクターとひかりのかべ）。まきびし・どくびしはタップするたびに枚数が増え、最大の次で0に戻ります。設置技は、交代で出てきたときの削りとして試合中ナビの交代先の計算に入ります。</div></div>`;
}
// 設置技（ステロ・まきびし・どくびし・ねばねばネット）：side='Me'は自分の場にまかれたもの
const HZ=['sr','spk','tsp','web'];
function hzOn(side){const c=state.c;return !!(c['sr'+side]||c['spk'+side]||c['tsp'+side]||c['web'+side]);}
function hazardOn(b,side,env){const c=state.c;const r={pct:0,notes:[],st:'',web:false};
 if(!hzOn(side))return r;
 if(b.item==='あつぞこブーツ'){r.notes.push('あつぞこブーツで設置技を受けない');return r;}
 const mg=b.ability==='マジックガード';const gr=grounded(b,env);
 if(c['sr'+side]&&!mg){const p=12.5*typeEff('いわ',b.types);r.pct+=p;r.notes.push(`ステロ${Math.round(p*10)/10}%`);}
 const sp=c['spk'+side]||0; if(sp&&gr&&!mg){const p=[0,12.5,16.7,25][sp];r.pct+=p;r.notes.push(`まきびし${p}%`);}
 const ts=c['tsp'+side]||0; if(ts&&gr){if(b.types.includes('どく'))r.notes.push('どくびしを回収');else if(!b.types.includes('はがね')&&!b.status){r.st=ts>=2?'もうどく':'どく';r.notes.push(`どくびしで${r.st}`);}}
 if(c['web'+side]&&gr){r.web=true;r.notes.push('ねばねばネットで素早さ−1');}
 return r;}
function fieldCount(){const c=state.c;return (c.weatherSel!=='auto'?1:0)+(c.terrainSel!=='auto'?1:0)+['refMe','lightMe','veilMe','twMe','hhMe','refOpp','lightOpp','veilOpp','twOpp','hhOpp','tr','wr',...HZ.map(k=>k+'Me'),...HZ.map(k=>k+'Opp')].filter(k=>c[k]).length;}
function fieldSummary(){const c=state.c;const x=[];
 if(c.weatherSel!=='auto')x.push('天気:'+c.weatherSel);if(c.terrainSel!=='auto')x.push('フィールド:'+c.terrainSel);
 const w=(s)=>[c['ref'+s]&&'リフレクター',c['light'+s]&&'ひかりのかべ',c['veil'+s]&&'オーロラベール',c['tw'+s]&&'おいかぜ',c['hh'+s]&&'てだすけ',c['sr'+s]&&'ステロ',c['spk'+s]&&('まきびし'+c['spk'+s]),c['tsp'+s]&&('どくびし'+c['tsp'+s]),c['web'+s]&&'ねばねばネット'].filter(Boolean);
 const o=w('Opp'),m=w('Me'); if(o.length)x.push('相手側:'+o.join('・')); if(m.length)x.push('自分側:'+m.join('・')); if(c.tr)x.push('トリックルーム'); if(c.wr)x.push('ワンダールーム'); return x;}
function renderConditions(){
 const c=state.c; const d=state.mode==='double';
 const sel=(k,opts)=>`<select data-c="${k}">${opts.map(([v,l])=>`<option value="${v}" ${c[k]===v?'selected':''}>${l}</option>`).join('')}</select>`;
 const ck=(k,l)=>`<label class="tg"><input type="checkbox" data-c="${k}" ${c[k]?'checked':''}> ${l}</label>`;
 const rk=(side)=>['A','B','C','D','S'].map(k=>`<label class="rk">${SKJ[k]}<select data-rk="${side}" data-k="${k}">${[6,5,4,3,2,1,0,-1,-2,-3,-4,-5,-6].map(v=>`<option value="${v}" ${c[side][k]===v?'selected':''}>${v>0?'+':''}${v}</option>`).join('')}</select></label>`).join('');
 const walls=[['','なし'],['リフレクター','リフレクター'],['ひかりのかべ','ひかりのかべ'],['オーロラベール','オーロラベール']];
 const changed=c.crit||c.burnMe||c.burnOpp||c.ffMe||c.ffOpp||c.popMe||c.popOpp||!c.disguise||c.glaiveMe||c.glaiveOpp||Object.values(c.rkMe).some(Boolean)||Object.values(c.rkOpp).some(Boolean);
 const fs=fieldSummary();
 return `<section class="card"><h2>場の状態（天気・壁・おいかぜ など）${fieldCount()?' <span class="badge">'+fieldCount()+'個オン</span>':''}</h2>${renderFieldBar()}</section><details class="card" ${state.condOpen?'open':''} data-cond="1"><summary><h2 style="display:inline">そのほかの条件（ランク・急所・やけど など）${changed?' <span class="badge">変更あり</span>':''}</h2></summary>
 <div class="grid2"> <label>スケイルショット等の回数 ${sel('hits',[[2,'2回'],[3,'3回'],[4,'4回'],[5,'5回']])}</label>
 <label>おはかまいり：相手の倒れた味方 ${sel('fainted',[[0,'0体'],[1,'1体'],[2,'2体'],[3,'3体']])}</label></div>
 <div class="tgs">${ck('crit','急所に当たる')}${ck('burnMe','自分がやけど')}${ck('burnOpp','相手がやけど')}${ck('popMe','自分のふうせん割れた')}${ck('disguise','相手のばけのかわ有効')}${ck('glaiveOpp','相手がきょけんとつげき後')}${ck('glaiveMe','自分がきょけんとつげき後')}${ck('ffMe','自分のもらいび発動中')}${ck('ffOpp','相手のもらいび発動中')}</div>
 <div class="rkw"><div><b>自分のランク</b>${rk('rkMe')}</div><div><b>相手のランク</b>${rk('rkOpp')}</div></div>
 <div class="sub">いかくを受けたら「こうげき -1」にしてください。たたりめは、技を受ける側の「やけど」をオンにすると威力2倍で計算します。サイコファング・かわらわりと特性すりぬけは、相手の壁があっても減らさずに計算します。もらいびは、ほのお技を受けて発動したらオンにすると、ほのお技が1.5倍になります（メガシンカしても続きます）。</div>
 <button class="btn sm" data-act="resetC">条件をリセット</button></details>`;
}


// ---------- 選出 ----------
const LST='pchamp_team_v1';
function loadTeam(){try{const s=localStorage.getItem(LST);if(s){const t=JSON.parse(s);if(t&&Array.isArray(t.opp))return t;}}catch(e){}return {opp:['','','','','',''],seen:[0,0,0,0,0,0],mine:[0,0,0,0,0,0]};}
function saveTeam(){try{localStorage.setItem(LST,JSON.stringify(state.team));}catch(e){}}
const pickN=()=>state.mode==='single'?3:4;
// 自分 i（mega有無）vs 相手 sp の評価：自分目線(min over 型) と 相手目線(max over 型)

const JUDGE={hard:'厳しめ',mid:'ふつう',easy:'優しめ'};
const JUDGE_DESC={hard:'相手の型のうち、一番きつい型で判定',mid:'相手の一番よくある型（リストの一番上の型）で判定',easy:'相手の型のうち、一番楽な型で判定'};
function aggMine(ms){return state.judge==='hard'?Math.min(...ms):state.judge==='easy'?Math.max(...ms):ms[0];}
function aggTheirs(ts){return state.judge==='hard'?Math.max(...ts):state.judge==='easy'?Math.min(...ts):ts[0];}
function judgeBar(){return `<div class="seg">${Object.keys(JUDGE).map(k=>`<button class="${state.judge===k?'on':''}" data-act="judge" data-v="${k}">${JUDGE[k]}</button>`).join('')}</div><div class="sub">判定：${JUDGE_DESC[state.judge]}</div>`;}
let teamCache={};
function pairEval(pi,i,useMega,sp){
 const key=[pi,i,useMega,sp,state.mode,JSON.stringify(state.parties[pi].mons[i])].join('|');
 if(teamCache[key]) return teamCache[key];
 const m=state.parties[pi].mons[i]; const env=defaultEnv(state.mode);
 const me=buildBattler(m,'me',useMega);
 const ms=[],ts=[];
 for(const set of setsFor(sp)){
  const o=buildBattler(Object.assign({sp},set),'opp');
  ms.push(analyze(me,o,env).score);
  const o2=buildBattler(Object.assign({sp},set),'me'); const me2=buildBattler(m,'opp',useMega);
  ts.push(analyze(o2,me2,env).score);
 }
 return teamCache[key]={ms,ts};
}
const hasStoneMon=m=>validMon(m)&&STONES[m.item]&&STONES[m.item][0].includes(m.sp);
function combos(arr,k){const out=[];const rec=(st,cur)=>{if(cur.length===k){out.push(cur.slice());return;}for(let x=st;x<arr.length;x++){cur.push(arr[x]);rec(x+1,cur);cur.pop();}};rec(0,[]);return out;}
function teamAnalysis(){
 const pi=state.party; const mons=state.parties[pi].mons; const T=state.team;
 const myIdx=mons.map((m,i)=>validMon(m)?i:-1).filter(i=>i>=0);
 const opps=T.opp.map((sp,j)=>({sp:sp&&FORMS[sp]?oppAt(j):sp,j})).filter(o=>o.sp&&FORMS[o.sp]);
 const N=pickN();
 if(!myIdx.length||!opps.length) return null;
 // 評価表
 const ev={}; myIdx.forEach(i=>{ev[i]={};opps.forEach(o=>{const cv=r=>r?{mine:aggMine(r.ms),theirs:aggTheirs(r.ts)}:null;ev[i][o.j]={n:cv(pairEval(pi,i,false,o.sp)),m:hasStoneMon(mons[i])?cv(pairEval(pi,i,true,o.sp)):null};});});
 const best=(i,j,mega)=>{const e=ev[i][j];return (mega&&e.m)?e.m:e.n;};
 // 相手の選出予想：自分の6匹（メガは有利な方）への有利度
 const oppRank=opps.map(o=>{let sc=0,beat=0;myIdx.forEach(i=>{const e=ev[i][o.j];const th=Math.min(e.n.theirs,e.m?e.m.theirs:9);const mine=Math.max(e.n.mine,e.m?e.m.mine:-1);sc+=th-mine*0.5;if(th>=2)beat++;});const L=logStats(state.mode)[baseOf(o.sp)];const rate=L&&L.shown>=2?L.picked/L.shown:null;if(rate!=null)sc+=(rate-0.5)*4;const lrate=L&&L.shown>=2?L.lead/L.shown:null;return {...o,sc:sc+(T.seen[o.j]?100:0),beat,rate,lrate,lshown:L?L.shown:0};}).sort((a,b)=>b.sc-a.sc);
 const pred=oppRank.slice(0,Math.min(N,opps.length));
 const leadNo=state.mode==='single'?1:2;
 pred.forEach(o=>{const li=leadInfo(o.sp);o.lv=li.v+(o.lrate!=null?o.lrate*3:0);o.lwhy=li.why;});
 const oppLeadPred=pred.slice().sort((a,b)=>b.lv-a.lv).slice(0,leadNo);
 const oppLeadAlt=pred.slice().sort((a,b)=>b.lv-a.lv)[leadNo]||null;
 // 自分の選出：組み合わせ×メガの選び方
 const forced=myIdx.filter(i=>T.mine[i]);
 let cands=combos(myIdx,Math.min(N,myIdx.length));
 if(forced.length) cands=cands.filter(c=>forced.every(f=>c.includes(f)));
 const results=[];
 for(const c of cands){
  const stones=c.filter(i=>hasStoneMon(mons[i]));
  for(const mg of [-1,...stones]){
   let v=0; const assign={};
   pred.forEach(o=>{let b=-1,bi=-1;c.forEach(i=>{const s=best(i,o.j,i===mg).mine;if(s>b){b=s;bi=i;}});v+=b*3;assign[o.j]={i:bi,s:b};
    let lose=0;c.forEach(i=>{if(best(i,o.j,i===mg).theirs>=2)lose++;});v-=lose*0.6;});
   opps.forEach(o=>{let b=-1;c.forEach(i=>{b=Math.max(b,best(i,o.j,i===mg).mine);});v+=b;});
   results.push({c,mg,v,assign});
  }
 }
 results.sort((a,b)=>b.v-a.v);
 const top=results[0];
 // 先発：予想相手への平均
 const leadN=state.mode==='single'?1:2;
 const lead=top?top.c.slice().sort((a,b)=>{const f=i=>pred.reduce((s,o)=>s+best(i,o.j,i===top.mg).mine-best(i,o.j,i===top.mg).theirs*0.5,0);return f(b)-f(a);}).slice(0,leadN):[];
 return {pi,mons,myIdx,opps,ev,best,oppRank,pred,oppLeadPred,oppLeadAlt,top,alt:results.find(r=>r!==top&&r.c.join()!==top.c.join()),lead,N};
}
function monName(pi,i,mega){const m=state.parties[pi].mons[i];return mega&&hasStoneMon(m)?STONES[m.item][1]:m.sp;}
function renderTeam(){
 const T=state.team; const N=pickN();
 let h=`<section class="card"><h2>パーティー</h2>${partyChips(state.party,'party')}<div class="sub">${state.mode==='single'?'シングル：6匹から3匹':'ダブル：6匹から4匹'}を選ぶ前提で考えます（上のボタンで切替）。</div>${judgeBar()}</section>`;
 {const nOpp=T.opp.filter(s=>s&&FORMS[s]).length;const nMine=(T.mine||[]).filter(Boolean).length;const st=[nOpp>0,nMine>=N,!!(T.bt&&(T.bt.myAct||[]).length&&(T.bt.oppAct||[]).length)];
  h+=`<div class="steps">${['①相手を入力','②出した'+N+'匹','③場の'+(state.mode==='single'?'1':'2')+'匹'].map((x,k)=>`<span class="${st[k]?'done':(k===st.indexOf(false)?'now':'')}">${st[k]?'✔ ':''}${x}</span>`).join('')}</div>`;}
 h+=`<section class="card"><h2>相手のパーティー（見せ合いの6匹）</h2><div class="sub">名前を入れて登録（メガシンカ前の名前でOK）。メガシンカしたら「メガ」ボタンを押すと、メガ後の能力と型に切り替わります。最初に出てきた相手は「先発」を押すと記録に残ります（試合中ナビで最初に選んだ相手は自動で先発になります）。試合中に出てきたら「出た」にチェックすると予想に反映されます。</div>`;
 for(let j=0;j<6;j++){
  const sp=T.opp[j];
  h+=`<div class="trow"><span class="no">${j+1}</span><div class="pick grow"><input data-search="team" data-i="${j}" placeholder="🔍 相手${j+1}匹目" value="${esc(sp||'')}" autocomplete="off"><div class="plist"></div></div>${sp&&!FORMS[sp]?'<div class="sub r">⚠ 未対応の名前です</div>':''}<label class="tg sm"><input type="checkbox" data-seen="${j}" ${T.seen[j]?'checked':''}>出た</label>${sp&&FORMS[sp]?`<div class="mgb"><button class="ld ${(T.oppLead||[]).includes(j)?'on':''}" data-act="oppLeadT" data-i="${j}">${(T.oppLead||[]).includes(j)?'✔ ':''}先発</button>${megaBtns(j).replace(/^<div class="mgb">|<\/div>$/g,'')}</div>${mvRow(j)}`:''}</div>`;
 }
 h+=`<button class="btn sm" data-act="clearTeam">相手をクリア</button></section>`;
 const A=teamAnalysis();
 if(!A){return h+`<section class="card"><p class="sub">相手のポケモンを1匹以上登録すると、選出予想とおすすめ選出が出ます。</p></section>`;}
 const pi=A.pi;
 // 相手の選出予想
 h+=`<section class="card hl"><h2>相手の選出予想（${A.pred.length}匹）</h2>`;
 A.oppRank.forEach((o,r)=>{const inP=r<A.pred.length;
  h+=`<div class="adv ${inP?'warn':''}">${inP?'<b>◆ 出てきそう</b>':'<span class="sub">控えかも</span>'}　${esc(o.sp)}${(T.oppLead||[]).includes(o.j)?' <span class="tag">先発</span>':''}${T.seen[o.j]?' <span class="tag">出た</span>':''}<br><small>あなたのパーティーのうち ${o.beat}匹に有利${o.rate!=null?`／📒記録で選出率${Math.round(o.rate*100)}%・先発率${Math.round(o.lrate*100)}%（${o.lshown}戦）`:''}</small></div>`;});
 h+=`<div class="adv spd">相手の先発予想：<b>${A.oppLeadPred.map(o=>esc(o.sp)).join('・')}</b>${A.oppLeadAlt?`　次点：${esc(A.oppLeadAlt.sp)}`:''}<br><small>${A.oppLeadPred.map(o=>`${esc(o.sp)}：${o.lrate!=null?`📒記録の先発率${Math.round(o.lrate*100)}%`+(o.lwhy.length?'・':''):''}${o.lwhy.length?esc(o.lwhy.join('・')):'特に先発向きの要素なし'}`).join('<br>')}</small></div>`;
 h+=`<div class="sub">「あなたのパーティーに強いポケモンほど選ばれやすい」に加えて、📒対戦記録（同じポケモンを2回以上見たとき）の選出率も使って予想しています。</div></section>`;
 // おすすめ選出
 const top=A.top;
 if(top){
  h+=`<section class="card hl"><h2>おすすめ選出</h2><div class="chips">${top.c.map(i=>`<span class="chip on">${A.lead.includes(i)?'先発 ':''}${esc(monName(pi,i,i===top.mg))}</span>`).join('')}</div>`;
  if(top.mg>=0) h+=`<div class="adv ok">メガシンカは <b>${esc(A.mons[top.mg].sp)}</b> がおすすめ</div>`;
  h+=`<div class="adv ok">先発：<b>${A.lead.map(i=>esc(monName(pi,i,i===top.mg))).join('・')}</b></div>`;
  h+=`<h3>予想される相手への担当</h3>`;
  A.pred.forEach(o=>{const a=top.assign[o.j];h+=`<div class="adv ${a.s>=2?'ok':a.s===1?'warn':'bad'}">${esc(o.sp)} → <b>${esc(monName(pi,a.i,a.i===top.mg))}</b> ${SYM[a.s]}</div>`;});
  if(A.alt) h+=`<div class="sub">別の候補：${A.alt.c.map(i=>esc(monName(pi,i,i===A.alt.mg))).join('・')}</div>`;
  h+=`</section>`;
 }
 // 自分の選出登録 → 対面ごとの出すべきポケモン
 h+=`<section class="card"><h2>自分の選出を登録</h2><div class="sub">実際に選んだポケモンにチェック（チェックすると、それを入れた選出で再計算します）。</div><div class="chips">${A.myIdx.map(i=>`<label class="chip ${T.mine[i]?'on':''}"><input type="checkbox" data-mine="${i}" ${T.mine[i]?'checked':''} style="display:none">${esc(A.mons[i].sp)}</label>`).join('')}</div>`;
 const chosen=A.myIdx.filter(i=>T.mine[i]); const full=chosen.length===A.N; const pool=full?chosen:(top?top.c:A.myIdx);
 if(!full) h+=`<div class="adv warn">実際に出した${A.N}匹をタップして選んでください（今 ${chosen.length}/${A.N}匹）。${A.N}匹そろうと、その${A.N}匹だけで試合中の行動を出します。${chosen.length?'足りない分はおすすめで補って表示しています。':''}</div>`;
 const stoneIn=pool.filter(i=>hasStoneMon(A.mons[i]));
 if(T.megaPick==null||!pool.includes(T.megaPick)) T.megaPick=(top&&pool.includes(top.mg))?top.mg:(stoneIn[0]!=null?stoneIn[0]:-1);
 const mg=T.megaPick;
 if(stoneIn.length>1) h+=`<div class="sub">メガシンカするポケモン：</div><div class="chips">${stoneIn.map(i=>`<button class="chip ${mg===i?'on':''}" data-act="megaPick" data-i="${i}">${esc(A.mons[i].sp)}</button>`).join('')}<button class="chip ${mg===-1?'on':''}" data-act="megaPick" data-i="-1">しない</button></div>`;
 if(full) h+=`</section>`+renderBattle(A,pool,mg)+`<section class="card">`;
 h+=`<h3>相手が出てきたら誰を出す？${full?'（選んだ'+A.N+'匹の中から）':''}</h3>`;
 A.opps.forEach(o=>{
  const arr=pool.map(i=>({i,e:A.best(i,o.j,i===mg)})).sort((x,y)=>(y.e.mine-x.e.mine)||(x.e.theirs-y.e.theirs));
  const b=arr[0]; const bad=arr.filter(x=>x.e.theirs>=2).map(x=>monName(pi,x.i,x.i===mg));
  h+=`<div class="adv ${b.e.mine>=2?'ok':b.e.mine===1?'warn':'bad'}" data-act="goMatch" data-p="${pi}" data-m="${b.i}" data-sp="${esc(o.sp)}">${esc(o.sp)} → <b>${esc(monName(pi,b.i,b.i===mg))}</b> ${SYM[b.e.mine]}${bad.length?`<br><small>出すと危ない：${bad.map(esc).join('・')}</small>`:''}</div>`;});
 h+=`<div class="sub">タップすると対面の詳しい計算に移動します。</div></section>`;
 h+=renderSaveLog(A);
 // 相性表
 h+=`<section class="card"><h2>相性表（自分目線）</h2><div class="tw"><table class="cmp sm"><tr><th>相手</th>${A.myIdx.map(i=>`<th>${esc(A.mons[i].sp)}</th>`).join('')}</tr>`;
 A.opps.forEach(o=>{h+=`<tr><td class="nm">${esc(o.sp)}</td>${A.myIdx.map(i=>{const s=A.best(i,o.j,hasStoneMon(A.mons[i])).mine;return `<td class="s${s}" data-act="goMatch" data-p="${pi}" data-m="${i}" data-sp="${esc(o.sp)}">${SYM[s]}</td>`;}).join('')}</tr>`;});
 h+=`</table></div><div class="sub">メガストーン持ちはメガシンカ後で表示。判定は「${JUDGE[state.judge]}」です。</div></section>`;
 return h;
}



function renderSaveLog(A){const T=state.team;const B=T.bt||{};const rv=Object.values(B.rev||{}).reduce((a,r)=>a+r.m.length+r.i.length,0);
 return `<section class="card"><h2>📒 この試合を記録する</h2><div class="sub">試合が終わったら押してください。相手の6匹・先発（ナビで最初に選んだ相手、または「先発」ボタン）・選出（「出た」やナビで選んだポケモン）・メガ・見えた技/持ち物（今 ${rv}件）を記録して、次から選出予想と型の並び順に使います。記録はこの端末の中だけに保存されます。</div><div class="chips"><button class="chip win" data-act="saveLog" data-v="win">勝ちで記録</button><button class="chip lose" data-act="saveLog" data-v="lose">負けで記録</button><button class="chip" data-act="saveLog" data-v="">勝敗なしで記録</button></div><div class="sub">記録すると相手の入力と試合中ナビはリセットされます。記録の確認は「分析」→「対戦記録」。</div></section>`;}
// ---------- 試合中の行動ナビ ----------
function oppSetForNav(sp,j){const s=setsFor(sp);if(j!=null&&state.team&&state.team.bt){const k=(state.team.bt.oppSet||{})[j];if(k&&k.sp===sp&&s[k.i]){const x=s[k.i];if(!(FORMS[sp]&&FORMS[sp].mega)&&x.form&&FORMS[x.form]&&FORMS[x.form].mega)return Object.assign({},x,{form:sp,label:'メガ前・'+x.label});return x;}}const c=s.find(x=>x.custom);if(c)return c;if(j!=null&&!(FORMS[sp]&&FORMS[sp].mega)){const nm0=s.find(x=>!(x.form&&FORMS[x.form]&&FORMS[x.form].mega));if(nm0)return nm0;const b0=s[0];if(b0&&b0.form&&FORMS[b0.form]&&FORMS[b0.form].mega)return Object.assign({},b0,{form:sp,label:'メガ前・'+b0.label});}return s[0];}
// ---------- 採用率データ（USAGE） ----------
function usageOf(sp,mode){const m=mode||state.mode;const b=(typeof MEGA_BASE!=='undefined'&&MEGA_BASE[sp])||sp;return (USAGE[m]||{})[b]||(USAGE[m]||{})[sp]||null;}
function usageBars(list,n,cls){return list.slice(0,n).map(([k,v])=>`<div class="ub ${cls||''}"><span class="ubn">${esc(k)}</span><span class="ubb"><i style="width:${Math.min(100,v)}%"></i></span><span class="ubv">${v.toFixed(1)}%</span></div>`).join('');}
function usagePanel(sp){const U=usageOf(sp);const other=usageOf(sp,state.mode==='single'?'double':'single');
 const head=`<summary><b>📊 ${esc(MEGA_BASE[sp]||sp)}の採用率</b>（${state.mode==='single'?'シングル':'ダブル'}）</summary>`;
 if(!U) return `<details class="usg" ${state.usgOpen?'open':''} data-uopen="1">${head}<div class="sub">このルールの採用率データはまだありません${other?'（'+(state.mode==='single'?'ダブル':'シングル')+'にはあります。上でルールを切り替えると見られます）':''}。毎日の更新で順番に増やしています。</div></details>`;
 let h=`<details class="usg" ${state.usgOpen!==false?'open':''} data-uopen="1">${head}<div class="ugrid"><div><h4>技</h4>${usageBars(U.w||[],10)}</div><div><h4>持ち物</h4>${usageBars(U.i||[],6,'it')}<h4>特性</h4>${usageBars(U.a||[],3,'ab')}<h4>性格</h4>${usageBars(U.n||[],3,'na')}${(U.p||[]).length?`<h4>一番多い能力ポイントの振り方</h4><div class="sub">${esc(U.p[0][0])}（${U.p[0][1]}%）</div>`:''}</div></div><div class="sub">出典：${esc(USAGE_META.src||'')}・シーズン${esc(USAGE_META.season||'')}（${esc(USAGE_META.date||'')}時点）。技は上位10個までの表示です。</div></details>`;
 return h;}
// 先発の向き不向き（実際の対戦記録で検証：12戦で先発的中 3→7）
const LEAD_MV={'ねこだまし':1.2,'ステルスロック':1,'あくび':0.8,'おいかぜ':1,'リフレクター':0.8,'ひかりのかべ':0.8,'オーロラベール':1,'アンコール':0.5,'ちょうはつ':0.4,'すてゼリフ':0.6,'でんこうせっか':0.4,'まきびし':0.8,'どくびし':0.6,'トリックルーム':0.8,'みちづれ':0.5,'いかりのこな':0.6,'キノコのほうし':0.8,'ねむりごな':0.6,'でんじは':0.5,'とんぼがえり':0.3,'ボルトチェンジ':0.3,'クイックターン':0.2,'ほろびのうた':0.4,'こごえるかぜ':0.3};
const LEAD_AB={'いたずらごころ':0.8,'いかく':0.5,'すなおこし':0.7,'ひでり':0.7,'あめふらし':0.7,'ゆきふらし':0.7,'エレキメイカー':0.5,'グラスメイカー':0.3,'サイコメイカー':0.5,'ミストメイカー':0.5,'おもてなし':0.2};
function leadInfo(sp){const U=usageOf(sp);let mv={},it={},ab={};
 if(U){(U.w||[]).forEach(([m,v])=>mv[m]=v/100);(U.i||[]).forEach(([m,v])=>it[m]=v/100);(U.a||[]).forEach(([m,v])=>ab[m]=v/100);}
 else{const s=getSets(MEGA_BASE[sp]||sp,state.mode);const n=s.length||1;s.forEach(x=>{(x.moves||[]).forEach(m=>mv[m]=(mv[m]||0)+1/n);it[x.item]=(it[x.item]||0)+1/n;ab[x.ability]=(ab[x.ability]||0)+1/n;});}
 let v=0;const why=[];for(const m in LEAD_MV){const x=(mv[m]||0)*LEAD_MV[m];if(x>0){v+=x;if(mv[m]>=0.3)why.push(m);}}
 const ts=(it['きあいのタスキ']||0)*0.8;v+=ts;if((it['きあいのタスキ']||0)>=0.3)why.push('きあいのタスキ');
 for(const a in LEAD_AB){const x=(ab[a]||0)*LEAD_AB[a];if(x>0){v+=x;if(ab[a]>=0.5)why.push(a);}}
 const f=FORMS[sp];const spe=f?f.b[5]:80;if(spe>=120){v+=0.9;why.push('かなり速い');}else if(spe>=100){v+=0.5;why.push('速い');}
 return {v,why:why.slice(0,3)};}
function revOf(j){const B=bState();B.rev=B.rev||{};return B.rev[j]=B.rev[j]||{m:[],i:[]};}
function autoPickSet(j){const T=state.team;const sp=oppAt(j);const s=setsFor(sp);const B=bState();B.oppSet=B.oppSet||{};const cur=B.oppSet[j];if(cur&&cur.sp===sp&&!cur.auto)return;
 const r=revOf(j);let bi=-1,bv=0;s.forEach((x,i)=>{const hit=(x.moves||[]).filter(m=>r.m.includes(m)).length+(r.i.includes(x.item)?2:0);const v=hit?hit+(!!(x.form&&FORMS[x.form]&&FORMS[x.form].mega)===!!(FORMS[sp]&&FORMS[sp].mega)?0.5:0):0;if(v>bv){bv=v;bi=i;}});
 if(bi>=0)B.oppSet[j]={sp,i:bi,auto:1};else if(cur&&cur.auto)delete B.oppSet[j];}
function oppMoves(set,j){if(j==null||!state.team||!state.team.bt)return set.moves;const r=((state.team.bt.rev||{})[j]||{}).m||[];const known=r.filter(m=>MOVES[m]);if(!known.length)return set.moves;return known.concat((set.moves||[]).filter(m=>!known.includes(m))).slice(0,Math.max(4,known.length));}
function mvRow(j){const T=state.team;const r=((T.bt||{}).rev||{})[j]||{m:[],i:[]};const open=state.mvOpen===j;
 return `<div class="mvr">${r.m.map((m,k)=>`<span class="mvc">${esc(m)}<button data-act="delMv" data-i="${j}" data-k="${k}" aria-label="消す">×</button></span>`).join('')}<button class="mvadd" data-act="mvOpen" data-i="${j}">${open?'閉じる':'＋見えた技'}</button>${open?`${(()=>{const U=usageOf(oppAt(j));if(!U)return '';const q=(U.w||[]).filter(([m])=>!r.m.includes(m)).slice(0,10);return q.length?`<div class="qmv"><small>よく採用されている技（タップで記録）</small>${q.map(([m,v])=>`<button data-act="pick" data-kind="mv" data-i="${j}" data-v="${esc(m)}">${esc(m)} <small>${Math.round(v)}%</small></button>`).join('')}</div>`:'';})()}<div class="pick" style="flex-basis:100%"><input data-search="mv" data-i="${j}" placeholder="🔍 一覧にない技は名前で探す" autocomplete="off"><div class="plist"></div></div>`:''}</div>`;}
function setSel(sp,j){const s=setsFor(sp);if(s.length<2)return '';const B=bState();const k=(B.oppSet||{})[j];const cur=k&&k.sp===sp?k.i:-1;
 const mv=[...new Set(s.flatMap(x=>x.moves||[]))].sort();const it=[...new Set(s.map(x=>x.item).filter(x=>x&&x!=='なし'))];
 const shown=oppSetForNav(sp,j);
 return `<div class="ssel"><select data-bset="${j}" data-sp="${esc(sp)}"><option value="">${cur<0?'型：自動（'+esc(shown.label)+'）':'型を自動に戻す'}</option><optgroup label="型を直接えらぶ">${s.map((x,i)=>`<option value="s:${i}" ${cur===i?'selected':''}>${esc(x.label)}（${esc(x.item||'')}）</option>`).join('')}</optgroup><optgroup label="見えた持ち物から">${it.map(x=>`<option value="i:${esc(x)}">${esc(x)}</option>`).join('')}</optgroup><optgroup label="見えた技から">${mv.map(x=>`<option value="m:${esc(x)}">${esc(x)}</option>`).join('')}</optgroup></select>${cur>=0?`<small class="g">計算中：${esc(shown.label)}</small>`:''}</div>`;}
function bState(){const T=state.team;if(!T.bt)T.bt={myHp:{},myDown:{},oppHp:{},oppDown:{},myAct:[],oppAct:[]};return T.bt;}
const CONSUME=it=>it&&(it==='きあいのタスキ'||it==='ふうせん'||it.endsWith('のみ')||['じゃくてんほけん','しろいハーブ','メンタルハーブ','ビビリだま','ものまねハーブ','レッドカード','グラスシード','サイコシード','ノーマルジュエル'].includes(it));
function useItem(b,used){if(used&&b.item&&b.item!=='なし'){b.item='なし';b.usedItem=true;}return b;}
const STATS=['','やけど','まひ','どく','もうどく','ねむり','こおり'];
function statSel(kind,idx,val){return `<select class="stsel ${val?'on':''}" data-bst="${kind}" data-i="${idx}">${STATS.map(s=>`<option value="${s}" ${s===(val||'')?'selected':''}>${s||'状態異常なし'}</option>`).join('')}</select>`;}
function itemBtn(kind,idx,item,used){if(!CONSUME(item))return '';return `<button class="ib ${used?'on':''}" data-act="bitem" data-kind="${kind}" data-i="${idx}">${used?'✔ ':''}${esc(item.replace('きあいのタスキ','タスキ'))}${used?'使用済み':'を使った'}</button>`;}
function rankRow(side,label){const r=state.c[side];return `<div class="rkrow"><span class="fl">${label}</span>${['A','C','B','D','S'].map(k=>`<span class="rkc"><small>${{A:'攻',C:'特攻',B:'防',D:'特防',S:'素早'}[k]}</small><button data-act="brk" data-side="${side}" data-k="${k}" data-d="-1">−</button><b class="${r[k]>0?'g':r[k]<0?'r':''}">${r[k]>0?'+':''}${r[k]||0}</b><button data-act="brk" data-side="${side}" data-k="${k}" data-d="1">＋</button></span>`).join('')}</div>`;}
function hpCtl(kind,idx,val,down){return `<div class="hpc">${[100,75,50,25,10].map(v=>`<button class="${!down&&val===v?'on':''}" data-act="bhp" data-kind="${kind}" data-i="${idx}" data-v="${v}">${v}</button>`).join('')}<button class="dn ${down?'on':''}" data-act="bdown" data-kind="${kind}" data-i="${idx}">ひんし</button></div>`;}
function optionsFor(meM,mi,useMega,oppSp,oHp,myHp,bench,pi,env0,meUsed,oppUsed,meSt,oppSt,oppJ){
 // 行動の候補（攻撃・交代）を点数付けする
 const set0=oppSetForNav(oppSp,oppJ); const set=Object.assign({},set0,{moves:oppMoves(set0,oppJ)}); const o=useItem(buildBattler(Object.assign({sp:oppSp},set),'opp'),oppUsed);
 const me=useItem(buildBattler(meM,'me',useMega),meUsed);
 o.status=oppSt||''; me.status=meSt||'';
 const env=Object.assign({},env0,{hp:{me:myHp,opp:oHp}});
 const a=analyze(me,o,env); const out=[];
 const oppBest=a.oppBest; const oppStop=['ねむり','こおり'].includes(o.status); const oppK1=oppBest&&!oppStop?oppBest.ko.p1*(o.status==='まひ'?0.75:1):0; const meStop=['ねむり','こおり'].includes(me.status);
 a.atk.filter(r=>!r.unknown).forEach(r=>{
  if(r.zero||r.dmg[15]===0){return;}
  const fs=(()=>{const p=r.prio,q=oppBest?oppBest.prio:0;if(p!==q)return p>q;return env.tr?a.sMe<a.sOp:a.sMe>a.sOp;})();
  const avg=r.dmg.reduce((x,y)=>x+y,0)/16/o.stats.H*100; const oppNow=Math.max(1,oHp);
  const ko=r.ko.p1; const surv=fs?1:(1-oppK1);
  let v=surv*(ko*100+(1-ko)*Math.min(1,avg/oppNow)*55)-(fs?0:oppK1*25)+(fs?12:0);
  const sashSave=!fs&&me.item==='きあいのタスキ'&&myHp>=100&&oppBest&&oppBest.dmg[0]>=me.stats.H;
  if(sashSave) v-=10;
  if(MOVES[r.name].sucker) v-=8; if(MOVES[r.name].first) v-=4; if(r.notes.some(n=>n.includes('ためる'))) v-=30;
  const why=ko>=0.9999?(fs?'先に動けて確定で倒せる':'耐えれば確定で倒せる'):ko>0?`倒せる確率${Math.round(ko*100)}%`:`${Math.round(avg)}%くらい削れる（相手の残り${oHp}%）`;
  const risk=(!fs&&oppK1>0?`／先に『${oppBest.name}』で倒される確率${Math.round(oppK1*100)}%`:'')+(sashSave?'／きあいのタスキ頼み':'');
  out.push({type:'atk',v,label:`『${r.name}』で攻撃`,why:why+risk});
 });
 // 積み技
 const setup=me.moves.find(m=>MOVES[m]&&MOVES[m].setup);
 if(setup&&oppBest){const twice=oppStop||oppBest.dmg[15]/me.stats.H*100*2<myHp; if(twice) out.push({type:'setup',v:oppStop?70:45,label:`『${setup}』を積む`,why:oppStop?`相手が${o.status}で動けないうちに積める`:'相手の攻撃を2回以上耐えられる'});}
 // 交代
 bench.forEach(bi=>{const bm=state.parties[pi].mons[bi.i];const b=useItem(buildBattler(bm,'me',bi.mega),bi.used); b.status=bi.st||'';
  const e2=Object.assign({},env0,{hp:{me:bi.hp,opp:oHp}});
  let worst=0,wn='';(o.moves||[]).forEach(mv=>{const r=calc(o,b,mv,resolveField(b,o,e2));if(r&&!r.unknown&&!r.zero){const p=r.dmg[15]/b.stats.H*100;if(p>worst){worst=p;wn=mv;}}});
  const hz=hazardOn(b,'Me',env0); if(hz.st&&!b.status)b.status=hz.st; const hzTxt=hz.notes.length?`／出たとき ${hz.notes.join('・')}`:'';
  const left=bi.hp-hz.pct-worst; if(left<=0){out.push({type:'sw',v:-50,label:`${b.form}に交代`,why:`交代した直後に${hz.pct?'設置技と':''}『${wn}』で倒される可能性が高い${hzTxt}`});return;}
  const e3=Object.assign({},e2,{hp:{me:Math.max(1,Math.floor(left)),opp:oHp}});if(hz.web){const rk=Object.assign({},(e2.ranks||{}).me||{});rk.S=Math.max(-6,(rk.S||0)-1);e3.ranks=Object.assign({},e2.ranks,{me:rk});}
  const a2=analyze(b,o,e3);
  const v=a2.score*22+Math.max(0,left)*0.15-(worst>50?10:0)-8;
  out.push({type:'sw',v,label:`${b.form}に交代`,why:`受けるダメージ最大${Math.round(worst)}%（『${wn}』）${hzTxt}→ 交代後は${SYM[a2.score]}`});
 });
 if(meStop) out.forEach(x=>{if(x.type!=='sw'){x.v-=40;x.why+=`／${me.status}で動けないかもしれない`;}});
 out.sort((x,y)=>y.v-x.v);
 const stNote=[];
 if(oppStop) stNote.push(`相手は${o.status}なので、このターンは攻撃してこない可能性が高い（積むチャンス）`);
 if(o.status==='まひ') stNote.push('相手はまひ：すばやさ半分、25%で動けない');
 if(me.status==='まひ') stNote.push('自分はまひ：すばやさ半分、25%で動けない');
 if(me.status==='やけど') stNote.push('自分はやけど：物理技のダメージ半分、毎ターンHP1/16減る');
 if(o.status==='やけど') stNote.push('相手はやけど：物理技のダメージ半分、毎ターンHP1/16減る');
 if(['どく','もうどく'].includes(o.status)) stNote.push(`相手は${o.status}：毎ターンHPが減る`);
 if(['どく','もうどく'].includes(me.status)) stNote.push(`自分は${me.status}：毎ターンHPが減る`);
 return {opts:out,set,a,me,o,stNote};
}
function renderBattle(A,pool,mg){
 const T=state.team; const B=bState(); const pi=A.pi; const N=A.N; const nAct=state.mode==='single'?1:2;
 const env0=envFrom(state.c,state.mode);
 B.myAct=(B.myAct||[]).filter(i=>pool.includes(i)&&!B.myDown[i]).slice(0,nAct);
 const seenOpp=A.opps.filter(o=>!B.oppDown[o.j]);
 B.oppAct=(B.oppAct||[]).filter(j=>seenOpp.some(o=>o.j===j)).slice(0,nAct);
 const myHp=i=>B.myHp[i]==null?100:B.myHp[i]; const oHp=j=>B.oppHp[j]==null?100:B.oppHp[j];
 let h=`<section class="card hl"><h2>試合中の行動ナビ</h2><div class="sub">場に出ているポケモンをタップして選び、HPが減ったらボタンで合わせてください。選んだ${N}匹の中から、今一番いい行動を出します。</div>`;
 h+=`<h3>自分（場に出ているのを${nAct}匹タップ）</h3>`;
 pool.forEach(i=>{const down=!!B.myDown[i];const on=B.myAct.includes(i);
  h+=`<div class="brow ${on?'act':''} ${down?'down':''}"><button class="bn" data-act="bact" data-kind="me" data-i="${i}">${on?'▶ ':''}${esc(monName(pi,i,i===mg))}</button>${hpCtl('me',i,myHp(i),down)}${statSel('me',i,(B.myStat||{})[i])}${i===mg&&hasStoneMon(A.mons[i])?'':itemBtn('me',i,A.mons[i].item,(B.myUsed||{})[i])}</div>`;});
 h+=`<h3>相手（場に出ているのを${nAct}匹タップ）</h3>`;
 A.opps.forEach(o=>{const down=!!B.oppDown[o.j];const on=B.oppAct.includes(o.j);
  h+=`<div class="brow ${on?'act':''} ${down?'down':''}"><button class="bn" data-act="bact" data-kind="opp" data-i="${o.j}">${on?'▶ ':''}${esc(o.sp)}</button>${hpCtl('opp',o.j,oHp(o.j),down)}${statSel('opp',o.j,(B.oppStat||{})[o.j])}${itemBtn('opp',o.j,oppSetForNav(o.sp,o.j).item,(B.oppUsed||{})[o.j])}${megaBtns(o.j)}${setSel(o.sp,o.j)}${mvRow(o.j)}</div>`;});
 if(hzOn('Opp')){const lines=A.opps.filter(o=>!B.oppDown[o.j]&&!B.oppAct.includes(o.j)).map(o=>{const ob=buildBattler(Object.assign({sp:o.sp},oppSetForNav(o.sp,o.j)),'opp');const hz=hazardOn(ob,'Opp',env0);return hz.notes.length?`${esc(o.sp)}：${esc(hz.notes.join('・'))}`:'';}).filter(Boolean);
  if(lines.length) h+=`<div class="adv ok"><small>相手が交代で出てきたときの削り（相手の場の設置技）<br>${lines.join('<br>')}</small></div>`;}
 h+=`<button class="btn sm2 gray" data-act="bReset">HP・ひんし・持ち物・状態異常をリセット</button>`;
 h+=`<div class="rkbox"><b>能力変化（場のポケモン）</b>${rankRow('rkMe','自分')}${rankRow('rkOpp','相手')}<div class="sub">つるぎのまい・いかく などで変わったら＋−で合わせてください。交代すると0に戻ります。</div></div>`;
 const fs=fieldSummary();
 h+=`<details class="fdet" ${state.fieldOpen?'open':''} data-fopen="1"><summary><b>場の状態</b>（天気・壁・おいかぜ など）${fs.length?'：<span class="g">'+esc(fs.join('／'))+'</span>':'：なし'}</summary>${renderFieldBar()}</details>`;
 if(!B.myAct.length||!B.oppAct.length){h+=`<div class="adv warn">自分と相手の場のポケモンを選ぶと、おすすめの行動が出ます。</div></section>`;return h;}
 h+=`<h3>おすすめの行動</h3>`;
 B.myAct.forEach(mi=>{
  const benchIdx=pool.filter(i=>!B.myAct.includes(i)&&!B.myDown[i]).map(i=>({i,hp:myHp(i),mega:i===mg,used:!!(B.myUsed||{})[i],st:(B.myStat||{})[i]||''}));
  const per=B.oppAct.map(oj=>{const sp=oppAt(oj);return {oj,sp,R:optionsFor(state.parties[pi].mons[mi],mi,mi===mg,sp,oHp(oj),myHp(mi),benchIdx,pi,env0,!!(B.myUsed||{})[mi],!!(B.oppUsed||{})[oj],(B.myStat||{})[mi]||'',(B.oppStat||{})[oj]||'',oj)};});
  if(nAct===1){const R=per[0].R;
   h+=`<div class="sub">${esc(monName(pi,mi,mi===mg))} vs ${esc(per[0].sp)}（相手は「${esc(R.set.label)}」で計算）・すばやさ ${R.a.sMe} 対 ${R.a.sOp}</div>`;
   (R.stNote||[]).forEach(n=>{h+=`<div class="adv spd">⚠ ${esc(n)}</div>`;});
   R.opts.slice(0,4).forEach((x,k)=>{h+=`<div class="adv ${k===0?'good':x.v<0?'bad':'ok'}"><b>${k+1}位</b> ${esc(x.label)}<br><small>${esc(x.why)}</small></div>`;});
   if(!R.opts.length) h+=`<div class="adv bad">有効な行動が見つかりません。交代先もいません。</div>`;
   h+=`<button class="btn sm2" data-act="goMatch" data-p="${pi}" data-m="${mi}" data-sp="${esc(per[0].sp)}">この対面の詳しい計算を見る</button>`;
  }else{
   // ダブル：相手2体それぞれへの一番いい攻撃と、狙う相手
   let best=null;
   per.forEach(p=>{const at=p.R.opts.find(x=>x.type==='atk');if(at&&(!best||at.v>best.v))best={...at,sp:p.sp};});
   h+=`<div class="adv ${best?'good':'bad'}"><b>${esc(monName(pi,mi,mi===mg))}</b>：${best?`${esc(best.sp)}に${esc(best.label)}<br><small>${esc(best.why)}</small>`:'有効な攻撃がありません'}</div>`;
   per.forEach(p=>(p.R.stNote||[]).forEach(n=>{h+=`<div class="adv spd"><small>⚠ ${esc(p.sp)}：${esc(n)}</small></div>`;}));
   per.forEach(p=>{const ob=p.R.a.oppBest; if(ob&&ob.ko.p1>0) h+=`<div class="adv warn"><small>⚠ ${esc(p.sp)}の『${esc(ob.name)}』で倒される確率${Math.round(ob.ko.p1*100)}%</small></div>`;});
   const sw=per.map(p=>p.R.opts.filter(x=>x.type==='sw'&&x.v>0)[0]).filter(Boolean).sort((x,y)=>y.v-x.v)[0];
   if(sw&&(!best||best.v<30)) h+=`<div class="adv ok"><small>交代するなら：${esc(sw.label)}（${esc(sw.why)}）</small></div>`;
  }
 });
 h+=`<div class="sub">計算は「相手は一番ダメージの大きい技を使う」「交代した直後に相手の攻撃を受ける」前提の目安です。</div></section>`;
 return h;
}

// ---------- 分析 ----------
function renderAccuracy(gs){const P=gs.filter(g=>g.pred&&g.pred.length&&g.picked.length);
 let h=`<section class="card"><h2>サイトの予想は当たってる？</h2>`;
 if(!P.length) return h+`<p class="sub">記録すると、記録した時点でのサイトの「相手の選出予想」「先発予想」と、実際の選出・先発を比べてここに出します。</p></section>`;
 let hit=0,tot=0,lh=0,lt=0;const miss={},over={},lmiss={};
 P.forEach(g=>{g.picked.forEach(j=>{tot++;if(g.pred.includes(j))hit++;else miss[g.opp[j]]=(miss[g.opp[j]]||0)+1;});g.pred.forEach(j=>{if(!g.picked.includes(j))over[g.opp[j]]=(over[g.opp[j]]||0)+1;});
  if(g.lead&&g.lead.length&&g.predLead){g.lead.forEach(j=>{lt++;if(g.predLead.includes(j))lh++;else lmiss[g.opp[j]]=(lmiss[g.opp[j]]||0)+1;});}});
 const lst=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>`${esc(k)}（${v}回）`).join('・')||'なし';
 h+=`<div class="adv ${hit/tot>=0.6?'ok':'warn'}">選出予想の的中：<b>${Math.round(hit/tot*100)}%</b>（出てきた${tot}匹のうち${hit}匹を予想できた）</div>`;
 h+=lt?`<div class="adv ${lh/lt>=0.5?'ok':'warn'}">先発予想の的中：<b>${Math.round(lh/lt*100)}%</b>（${lt}回中${lh}回）</div>`:`<div class="sub">先発の記録がまだありません（ナビで最初に選んだ相手、または「先発」ボタンで記録されます）。</div>`;
 h+=`<div class="sub">予想できなかったのに出てきた：${lst(miss)}</div><div class="sub">予想したのに出てこなかった：${lst(over)}</div>${lt?`<div class="sub">先発を外した相手：${lst(lmiss)}</div>`:''}<div class="sub">記録が増えるほど、選出率・先発率を使って予想が自動で合っていきます（同じポケモンを2回以上見たときから反映）。</div></section>`;
 return h;}
function renderLogs(){const mode=state.mode;const G=state.logs.map((g,k)=>({g,k})).filter(x=>x.g.mode===mode);
 let h=`<section class="card"><h2>📒 対戦記録（${mode==='single'?'シングル':'ダブル'}）</h2>`;
 if(!G.length) return h+`<p class="sub">まだ記録がありません。「選出」タブで相手を入力して、試合後に「この試合を記録する」を押すとここにたまっていきます。</p></section>`;
 const w=G.filter(x=>x.g.res==='win').length,l=G.filter(x=>x.g.res==='lose').length;
 h+=`<div class="adv ok">${G.length}戦　勝ち ${w}／負け ${l}${w+l?`（勝率 ${Math.round(w/(w+l)*100)}%）`:''}</div></section>`;
 h+=renderAccuracy(G.map(x=>x.g));
 const S=logStats(mode);const rows=Object.entries(S).sort((a,b)=>b[1].shown-a[1].shown||b[1].picked-a[1].picked);
 const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>`${esc(k)}${v>1?'×'+v:''}`).join('・');
 h+=`<section class="card"><h2>よく当たる相手</h2><div class="tw"><table class="cmp sm"><tr><th>ポケモン</th><th>見た</th><th>選出率</th><th>先発率</th><th>よく使われた技・持ち物・メガ</th></tr>`;
 rows.slice(0,40).forEach(([sp,o])=>{const ex=[top(o.i,3),top(o.m,6),top(o.mega,2)].filter(Boolean).join('／');h+=`<tr><td class="nm">${esc(sp)}</td><td>${o.shown}</td><td>${Math.round(o.picked/o.shown*100)}%</td><td>${Math.round(o.lead/o.shown*100)}%</td><td style="text-align:left">${ex||'<span class="sub">—</span>'}</td></tr>`;});
 h+=`</table></div><div class="sub">選出率は「見せ合いで見た回数」のうち実際に出てきた割合です。見えた技・持ち物が多い型は、型の一覧で先頭（📒マーク）に並びます。</div></section>`;
 h+=`<section class="card"><h2>最近の試合</h2>`;
 G.slice().reverse().slice(0,30).forEach(({g,k})=>{const d=new Date(g.t);const ds=`${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`;
  h+=`<div class="adv ${g.res==='win'?'ok':g.res==='lose'?'bad':''}"><b>${g.res==='win'?'勝ち':g.res==='lose'?'負け':'—'}</b> <small>${ds}${g.party?'／'+esc(g.party):''}</small><br><small>相手：${g.opp.map((s,j)=>s?(g.picked.includes(j)?'<b>'+((g.lead||[]).includes(j)?'🚩':'')+esc((g.mega||{})[j]||s)+'</b>':esc(s)):'').filter(Boolean).join('・')}</small>${g.mine&&g.mine.length?`<br><small>自分：${g.mine.map(esc).join('・')}</small>`:''}<br><button class="btn sm2 gray" data-act="delLog" data-i="${k}">この記録を消す</button></div>`;});
 h+=`<div class="sub">太字＝実際に出てきたポケモン、🚩＝先発</div></section>`;
 h+=`<section class="card"><h2>記録のバックアップ・引っ越し</h2><div class="sub">記録はこの端末のブラウザに保存されています。機種変更や友達と共有するときは、下のコードをコピーして、相手側の「読み込む」欄に貼り付けてください。</div><textarea readonly rows="3" style="width:100%">${esc(JSON.stringify(state.logs))}</textarea><textarea data-login rows="3" style="width:100%" placeholder="ここにコードを貼り付け"></textarea><button class="btn sm2" data-act="impLog">読み込む（重複は自動でスキップ）</button></section>`;
 return h;}
function renderAna(){
 const subs=[['cmp','パーティー比較'],['weak','弱点チェック'],['speed','すばやさ'],['log','📒対戦記録']];
 let h=`<div class="seg top">${subs.map(([k,l])=>`<button class="${state.ana===k?'on':''}" data-act="ana" data-v="${k}">${l}</button>`).join('')}</div>`;
 if(state.ana==='weak') return h+renderWeak();
 if(state.ana==='speed') return h+renderSpeed();
 if(state.ana==='log') return h+renderLogs();
 return h+renderCompare();
}
function renderWeak(){
 const pi=state.party; const mons=state.parties[pi].mons; const idx=mons.map((m,i)=>validMon(m)?i:-1).filter(i=>i>=0);
 let h=`<section class="card"><h2>弱点チェック</h2>${partyChips(pi,'party')}`;
 if(!idx.length) return h+'<p class="sub">パーティーが空です。</p></section>';
 const bs=idx.map(i=>meBattler(pi,i));
 h+=`<div class="sub">各タイプの技を受けた時の倍率です（特性・ふうせん込み、メガストーン持ちはメガ後）。<b class="r">赤</b>＝ばつぐん、<b style="color:#3f6fd0">青</b>＝いまひとつ、灰＝無効。</div>`;
 h+=`<div class="tw"><table class="cmp sm wk"><tr><th>技</th>${bs.map(b=>`<th>${esc(b.form.replace('メガ','M'))}</th>`).join('')}<th>弱</th><th>耐</th></tr>`;
 const warn=[]; const good=[];
 TYPES.forEach(t=>{
  let w=0,r=0;
  const cells=bs.map(b=>{const e=typeEffOn(b,t); if(e>1)w++; if(e<1)r++;
   const txt=e===0?'無':e>=4?'4':e>=2?'2':e===1?'':e<=0.25?'¼':'½'; const cl=e===0?'e0c':e>1?(e>=4?'e4c':'e2c'):e<1?'ehc':'';
   return `<td class="${cl}">${txt}</td>`;}).join('');
  if(w>=3&&r<=1) warn.push(t); if(w===0) good.push(t);
  h+=`<tr><td>${tb(t)}</td>${cells}<td class="${w>=3?'e2c':''}">${w}</td><td>${r}</td></tr>`;
 });
 h+=`</table></div>`;
 h+=warn.length?`<div class="adv bad">⚠ 3匹以上が弱点で、受けられるポケモンが少ないタイプ：${warn.map(tb).join(' ')}</div>`:`<div class="adv good">3匹以上が弱点のタイプはありません</div>`;
 h+=`<div class="sub">弱点のポケモンがいないタイプ：${good.map(tb).join(' ')||'なし'}</div></section>`;
 // 技範囲
 h+=`<section class="card"><h2>攻撃の範囲</h2><div class="sub">パーティーの攻撃技で、どのタイプにばつぐんを取れるか。</div>`;
 const atkTypes=new Set(); bs.forEach(b=>b.moves.forEach(m=>{const md=MOVES[m];if(md&&md.cat!=='X'){let ty=md.type;if(ty==='ノーマル'&&b.ability&&({'スカイスキン':1,'フェアリースキン':1,'フリーズスキン':1,'エレキスキン':1,'ドラゴンスキン':1})[b.ability])ty={'スカイスキン':'ひこう','フェアリースキン':'フェアリー','フリーズスキン':'こおり','エレキスキン':'でんき','ドラゴンスキン':'ドラゴン'}[b.ability];atkTypes.add(ty);}}));
 const noSE=TYPES.filter(d=>![...atkTypes].some(a=>typeEff(a,[d])>1));
 h+=`<div class="sub">持っている攻撃技のタイプ：${[...atkTypes].map(tb).join(' ')}</div>`;
 h+=noSE.length?`<div class="adv warn">ばつぐんを取れない単タイプ：${noSE.map(tb).join(' ')}</div>`:`<div class="adv good">全タイプにばつぐんを取れます</div>`;
 h+=`</section>`;
 return h;
}
function renderSpeed(){
 const pi=state.party; const mode=state.mode; const env=defaultEnv(mode);
 let h=`<section class="card"><h2>すばやさ比較</h2>${partyChips(pi,'party')}
 <div class="sub">自分のパーティーと、よく見る相手の型のすばやさを速い順に並べています。スカーフ・メガシンカ込みです。</div>
 <label class="tg"><input type="checkbox" data-sp="tw" ${state.spdTw?'checked':''}> 自分側おいかぜ（×2）</label>
 <input class="big" data-spfilter="1" placeholder="🔍 相手を名前で絞り込む" value="${esc(state.spdFilter)}" autocomplete="off">`;
 const rows=[];
 state.parties[pi].mons.forEach((m,i)=>{if(!validMon(m))return;const b=meBattler(pi,i);const e=Object.assign({},env,{tailwind:{me:state.spdTw,opp:false}});rows.push({me:1,name:b.form,label:`${b.nature}・S${+m.pts.S||0}${b.item==='こだわりスカーフ'?'・スカーフ':''}`,s:effSpeed(b,e)});});
 const k=kata(state.spdFilter||'');
 for(const sp of Object.keys(OPP[mode])){ if(k&&!kata(sp).includes(k)) continue;
  OPP[mode][sp].forEach(set=>{const b=oppBattler(sp,set);rows.push({me:0,name:b.form,label:set.label+(set.item==='こだわりスカーフ'?'（×1.5）':''),s:effSpeed(b,env)});});}
 rows.sort((a,b)=>b.s-a.s||a.me-b.me);
 h+=`<div class="spdlist">${rows.map(r=>`<div class="sr ${r.me?'me':''}"><span class="sv">${r.s}</span><span class="sn">${r.me?'★ ':''}${esc(r.name)}</span><span class="sl">${esc(r.label)}</span></div>`).join('')}</div>`;
 h+=`<div class="sub">同じ数字は同速（どちらが先かは運）。トリックルーム中は遅い方が先に動きます。</div></section>`;
 return h;
}

// ---------- パーティー比較 ----------
const SYM=['×','△','○','◎'];
function matchScore(pi,i,sp,set,mode){const me=meBattler(pi,i);const o=oppBattler(sp,set);return analyze(me,o,defaultEnv(mode)).score;}
let cmpCache={};
function partyGrid(pi,mode){
 const key=state.judge+'|'+pi+'|'+mode+'|'+JSON.stringify(state.parties[pi])+JSON.stringify(state.mega);
 if(cmpCache[key]) return cmpCache[key];
 const pool=OPP[mode]; const mons=state.parties[pi].mons; const out={};
 for(const sp of Object.keys(pool)){
  out[sp]=mons.map((m,i)=>{ if(!validMon(m)) return null;
   const sc=pool[sp].map(s=>matchScore(pi,i,sp,s,mode)); return aggMine(sc); });
 }
 cmpCache[key]=out; return out;
}
function renderCompare(){
 const mode=state.mode; const pool=OPP[mode]; const sps=Object.keys(pool);
 const filled=state.parties.map((p,i)=>i).filter(i=>state.parties[i].mons.some(validMon));
 const grids={}; filled.forEach(i=>grids[i]=partyGrid(i,mode));
 let h=`<section class="card"><h2>パーティー比較（${mode==='single'?'シングル':'ダブル'}）</h2>
 ${judgeBar()}<div class="sub">相手ごとに、パーティー内で一番うまく戦えるポケモンを出しています。<br>◎＝先手で確定1発　○＝有利に戦える　△＝不利だが削れる　×＝きつい</div>`;
 h+=`<div class="tw"><table class="cmp"><tr><th>相手</th>${filled.map(i=>`<th>${esc(state.parties[i].name)}</th>`).join('')}</tr>`;
 const totals={}; filled.forEach(i=>totals[i]=[0,0,0,0]);
 sps.forEach(sp=>{
  h+=`<tr><td class="nm">${esc(sp)}</td>`;
  filled.forEach(i=>{ const row=grids[i][sp]; let bi=-1,bs=-1; row.forEach((s,j)=>{if(s!=null&&s>bs){bs=s;bi=j;}});
   totals[i][bs]++; const nm=state.parties[i].mons[bi]?meBattler(i,bi).form:'';
   h+=`<td class="s${bs}" data-act="goMatch" data-p="${i}" data-m="${bi}" data-sp="${esc(sp)}"><b>${SYM[bs]}</b><br><small>${esc(nm)}</small></td>`;});
  h+=`</tr>`;
 });
 h+=`<tr class="tot"><td>合計</td>${filled.map(i=>`<td>◎${totals[i][3]} ○${totals[i][2]}<br>△${totals[i][1]} ×${totals[i][0]}</td>`).join('')}</tr></table></div>`;
 filled.forEach(i=>{const weak=sps.filter(sp=>Math.max(...grids[i][sp].filter(v=>v!=null))<=1);
  h+=`<div class="adv ${weak.length?'warn':'good'}"><b>${esc(state.parties[i].name)}</b> の苦手な相手：${weak.length?weak.map(esc).join('、'):'特になし'}</div>`;});
 if(filled.length<3) h+=`<div class="sub">パーティーは「編集」タブで3つまで登録できます。</div>`;
 h+=`</section>`;
 // 詳細
 h+=`<section class="card"><h2>パーティー内の相性表</h2>${partyChips(state.cmpParty,'cmpParty')}`;
 const pi=state.cmpParty; const mons=state.parties[pi].mons;
 if(!mons.some(validMon)) h+=`<p>このパーティーは空です。</p>`;
 else{ const g=grids[pi]||partyGrid(pi,mode);
  h+=`<div class="sub">マスをタップすると、その組み合わせの詳しい計算に移動します。</div><div class="tw"><table class="cmp sm"><tr><th>相手</th>${mons.map((m,i)=>validMon(m)?`<th>${esc(meBattler(pi,i).form.replace('メガ','M'))}</th>`:'').join('')}</tr>`;
  sps.forEach(sp=>{h+=`<tr><td class="nm">${esc(sp)}</td>${g[sp].map((s,j)=>s==null?'':`<td class="s${s}" data-act="goMatch" data-p="${pi}" data-m="${j}" data-sp="${esc(sp)}">${SYM[s]}</td>`).join('')}</tr>`;});
  h+=`</table></div><div class="sub">メガストーンを持っているポケモンはメガシンカ後で計算しています（実際は1試合1体まで）。</div>`;}
 h+=`</section>`;
 return h;
}

// ---------- 編集 ----------
const ALL_AB=[...new Set(Object.values(FORMS).map(f=>f.ab).concat(['がんじょう','すてみ','いかく','ちからもち','テクニシャン','ふゆう','マルチスケイル','かちき','まけんき','てきおうりょく','いたずらごころ','ばけのかわ','もうか','げきりゅう','しんりょく']))];
const BASE_SP=Object.keys(FORMS).filter(f=>!FORMS[f].mega);
const ALL_AB2=null;
function renderEdit(){
 const pi=state.editParty; const P=state.parties[pi];
 let h=`<section class="card"><h2>パーティー編集</h2>${partyChips(pi,'editParty')}
 <label>パーティー名 <input class="big" data-pn="1" value="${esc(P.name)}"></label>
 <div class="sub">変更はこの端末のブラウザに自動保存されます。登録されていないポケモンや技は、スクショを送ってもらえれば追加します。</div></section>`;
 for(let i=0;i<6;i++){
  const m=P.mons[i]||{sp:'',nature:'まじめ',ability:'',item:'なし',pts:{H:0,A:0,B:0,C:0,D:0,S:0},moves:['','','','']};
  const sum=SK.reduce((a,k)=>a+(+m.pts[k]||0),0);
  const st=validMon(m)?calcStats(m.sp,m.nature,m.pts):null;
  h+=`<section class="card ed"><h3>${i+1}匹目</h3>
  <div class="grid2"><label>ポケモン<div class="pick"><input data-search="ed" data-i="${i}" placeholder="🔍 名前で探す" value="${esc(m.sp||'')}" autocomplete="off"><div class="plist"></div></div></label>
  <label>性格<select data-ed="nature" data-i="${i}">${Object.keys(NATURES).map(n=>`<option ${n===m.nature?'selected':''}>${n}</option>`).join('')}</select></label>
  <label>特性<input list="dlAb" data-ed="ability" data-i="${i}" value="${esc(m.ability||'')}"></label>
  <label>持ち物<select data-ed="item" data-i="${i}">${ITEMS.map(t=>`<option ${t===m.item?'selected':''}>${t}</option>`).join('')}</select></label></div>
  <div class="pts">${SK.map(k=>`<label>${k}<input type="number" min="0" max="32" inputmode="numeric" data-ed="pt" data-k="${k}" data-i="${i}" value="${+m.pts[k]||0}">${st?`<small>${st[k]}</small>`:''}</label>`).join('')}</div>
  <div class="sub ${sum>66?'warn':''}">能力ポイント合計 ${sum}/66${sum>66?'（多すぎます）':''}</div>
  <div class="grid2">${[0,1,2,3].map(j=>`<label>技${j+1}<input list="dlMv" data-ed="mv" data-j="${j}" data-i="${i}" value="${esc(m.moves[j]||'')}">${m.moves[j]&&!MOVES[m.moves[j]]?'<small class="warn">未登録</small>':''}</label>`).join('')}</div></section>`;
 }
 h+=`<datalist id="dlAb">${ALL_AB.map(a=>`<option value="${a}">`).join('')}</datalist><datalist id="dlMv">${Object.keys(MOVES).map(a=>`<option value="${a}">`).join('')}</datalist>`;
 let code='';try{code='PC1:'+btoa(unescape(encodeURIComponent(JSON.stringify(P))));}catch(e){}
 h+=`<section class="card"><h2>パーティーを友達と共有</h2><div class="sub">このコードを友達に送ると、友達の「編集」で同じパーティーを読み込めます。</div>
 <textarea class="code" readonly data-codeout="1">${esc(code)}</textarea><button class="btn sm2" data-act="copyCode">コードをコピー</button> <span class="sub" id="copyMsg"></span>
 <h3>コードを読み込む</h3><div class="sub">友達からもらったコードを貼り付けて「読み込む」を押すと、今開いているパーティー（${esc(P.name)}）が置き換わります。</div>
 <textarea class="code" data-codein="1" placeholder="PC1:… を貼り付け"></textarea><button class="btn sm2" data-act="importCode">読み込む</button> <span class="sub" id="impMsg"></span></section>`;
 h+=`<section class="card"><h2>📥 おすすめ構築を読み込む</h2><div class="sub">押すと、今開いているパーティー（${esc(P.name)}）がその構築に置き換わります。ゲーム内では「チームID」を入れると同じ構築をレンタル・育成できます。</div>${TEMPLATE_PARTIES.map((T,k)=>`<div class="adv"><b>${esc(T.name)}</b><br><small>${T.mons.map(m=>esc(m.sp)).join('・')}<br>${esc(T.note)}<br>出典：${esc(T.src)}${T.id?`／チームID <b>${esc(T.id)}</b>`:''}</small><br><button class="btn sm2" data-act="loadTpl" data-i="${k}">このパーティー枠に読み込む</button></div>`).join('')}</section>`;
 h+=`<section class="card"><button class="btn" data-act="resetParty">このパーティーを初期状態に戻す</button></section>`;
 return h;
}
function renderHelp(){
 return `<section class="card"><h2>使い方</h2><ol class="help">
 <li><b>対面</b>：自分のポケモンと相手のポケモン・型を選ぶと、技ごとのダメージ（%）、何発で倒せるか、今の残りHPで倒せるか、おすすめ行動が出ます。</li>
 <li>相手の型が分からない時は「全部の型」を選ぶと、型ごとの結果を並べて比べられます。</li>
 <li>「相手の残りHP」を動かすと、その時点で倒せるか・倒れるかが変わります。</li>
 <li><b>選出</b>：相手の6匹を登録すると、相手の選出予想・おすすめ選出・相手ごとに出すべきポケモンが出ます。</li>
 <li><b>分析</b>：パーティー比較（3パーティーの得意・苦手）、弱点チェック（タイプごとの弱点の数と攻撃範囲）、すばやさ比較（よく見る相手との速さの順番）を見られます。</li>
 <li><b>耐久調整</b>：対面画面の一番下で、相手の技を確定で耐えるのに必要なHPと防御（特防）の振り方を探せます。見つかった振り方はボタン1つでパーティーに反映できます。</li>
 <li><b>📊 採用率</b>：「対面」タブで相手を選ぶと、そのポケモンの技・持ち物・特性・性格の採用率（ポケモンDBの集計）が見られます。「＋見えた技」を押すと、よく採用されている技がボタンで出るので、タップするだけで記録できます。</li>
<li><b>見えた技の記録</b>：「選出」タブの相手の欄や試合中ナビの「＋見えた技」から、相手が使った技を何個でも記録できます（4つ全部じゃなくてOK）。記録した技は、その試合の計算（相手の攻撃）に入り、合う型に自動で切り替わります。試合を記録すると「分析」→「対戦記録」でよく採用されている技として集計されます。</li>
<li><b>設置技</b>：「場の状態」でステロ・まきびし（1〜3枚）・どくびし（1〜2枚）・ねばねばネットを、自分の場／相手の場それぞれに入れられます。交代先の計算に、出てきたときの削り（タイプ相性・浮いているか・あつぞこブーツ・マジックガードも考慮）が入ります。</li>
<li><b>📒対戦記録</b>：相手の先発も記録され、「分析」→「対戦記録」で先発率と、サイトの選出予想・先発予想がどれくらい当たっているか（外れたポケモン）が見られます。試合後に「選出」タブの「この試合を記録する」を押すと、相手の6匹・選出・メガ・見えた技/持ち物がこの端末にたまります。たまった記録は選出予想（選出率）と相手の型の並び順に使われ、「分析」→「対戦記録」で見られます。</li>
<li><b>試合中の行動ナビ</b>：相手の「型」は、見えた技や持ち物を選ぶと合う型に切り替わります。HP・ひんしに加えて、状態異常（やけど・まひ・どく・もうどく・ねむり・こおり）、タスキやふうせんなどの持ち物を使ったか、つるぎのまい・いかく などの能力変化も入れられます。</li>
 <li><b>場の状態</b>：対面画面と、選出タブの試合中の行動ナビで、天気・フィールド・リフレクター・ひかりのかべ・オーロラベール・おいかぜ・トリックルームなどをタップでオン・オフできます。いくつでも同時にオンにでき、ダメージとおすすめ行動にすぐ反映されます。</li>
 <li><b>型を自分で作る</b>：対面の相手の型の横の「✎ 型を自分で作る」で、対戦で見えた持ち物・技・振り方に合わせた型を作って保存できます。選出の判定にも使われます。</li>
 <li><b>共有</b>：編集画面の「パーティーを友達と共有」で、パーティーをコードにして送ったり、もらったコードを読み込んだりできます。</li>
 <li><b>編集</b>：パーティーの持ち物・性格・能力ポイント・技を変えられます。</li>
 <li>スマホがダークモードの時は、自動で暗い画面になります。前回見ていた画面は次に開いた時も残ります。</li></ol></section>
 <section class="card"><h2>計算の前提</h2><ul class="help">
 <li>レベル50。実数値は HP＝種族値＋75＋能力ポイント、その他＝（種族値＋20＋能力ポイント）×性格補正。</li>
 <li>乱数（85〜100%）の16通りすべてで計算しています。</li>
 <li>たべのこし・オボンなどの回復、ステルスロックなどの定数ダメージ、2発目以降のマルチスケイル解除などは考慮していません。</li>
 <li>対応レギュレーション：M-D（2026年12月2日〜）。追加された24匹・メガシンカ4種（メガラティアス・メガラティオス・メガヒードラン・メガシャリタツ）・持ち物（こだわりハチマキなど）に対応しています。</li><li>12月2日のバトルバランス調整に対応：もらいびの「ほのお威力アップ状態」（メガシンカしても続く）は「そのほかの条件」の「もらいび発動中」で、ワンダールームは「場の状態」の「全体」で計算に入れられます。技の命中率の変更（いわなだれ95％など）は、命中率を計算に使っていないので結果は変わりません。</li><li>相手の型は、ランクバトルのシーズンM-9のデータ（使用率の順位は2026年12月17日時点（シングルの51位以下は12月14日時点）、技・持ち物・性格・能力ポイントの採用率は12月3〜17日時点）をもとに作った「よくある型」です。M-Dで追加されたポケモンの型は、まだデータが少ないので仮の型です。実際の相手とは違うことがあります。</li><li>型が未登録のポケモンは、種族値から自動で作った仮の型（タイプ一致技のみ）で計算します。</li><li>チャンピオンズで追加された一部の新しい特性（メガソーラー、かんつうドリルなど）は効果がはっきりしないため、計算に入れていないものがあります。</li>
 <li>おすすめ行動は「相手は一番ダメージの大きい技を使う」と仮定した目安です。交代や読みまでは考えていません。</li></ul></section>`;
}

// ---------- イベント ----------
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-act],[data-tab],[data-mode]'); if(!t) return;
 if(t.dataset.tab){state.tab=t.dataset.tab;render();window.scrollTo(0,0);return;}
 if(t.dataset.mode){state.mode=t.dataset.mode;state.oppSp=null;state.setIdx=0;render();return;}
 const a=t.dataset.act, i=t.dataset.i;
 if(a==='party'){state.party=+i;state.meIdx=0;}
 else if(a==='me'){state.meIdx=+i;state.c.hpMe=100;}
 else if(a==='set'){state.setIdx=i==='all'?'all':+i;}
 else if(a==='hp'){state.c[t.dataset.k]=+t.dataset.v;}
 else if(a==='resetC'){const keep={hpMe:state.c.hpMe,hpOpp:state.c.hpOpp};HZ.forEach(k=>{delete state.c[k+'Me'];delete state.c[k+'Opp'];});state.c=Object.assign({weatherSel:'auto',terrainSel:'auto',crit:false,burnMe:false,burnOpp:false,refMe:false,lightMe:false,veilMe:false,refOpp:false,lightOpp:false,veilOpp:false,twMe:false,twOpp:false,tr:false,hhMe:false,hhOpp:false,popMe:false,popOpp:false,disguise:true,glaiveMe:false,glaiveOpp:false,ffMe:false,ffOpp:false,wr:false,hits:3,fainted:0,rkMe:zr(),rkOpp:zr()},keep);}
 else if(a==='pick'){const v=t.dataset.v;
  if(t.dataset.kind==='opp'){state.oppSp=v;state.setIdx=0;state.c.hpOpp=100;state.draft=null;}
  else if(t.dataset.kind==='mv'){const j=+i;const r=revOf(j);if(v&&!r.m.includes(v)){r.m.push(v);autoPickSet(j);}const s=setsFor(oppAt(j));const hit=s.filter(x=>(x.moves||[]).includes(v)).map(x=>x.label);alertMsg(`${state.team.opp[j]}の技に「${v}」を記録${hit.length?'（合う型：'+hit.join('・')+'）':''}`);saveTeam();}
  else if(t.dataset.kind==='team'){state.team.opp[+i]=v;if(state.team.oppMega)delete state.team.oppMega[+i];if(state.team.bt&&state.team.bt.rev)delete state.team.bt.rev[+i];saveTeam();}
  else{const P=state.parties[state.editParty];const k=+i;while(P.mons.length<=k)P.mons.push(null);
   if(!P.mons[k])P.mons[k]={sp:'',nature:'まじめ',ability:'',item:'なし',pts:{H:0,A:0,B:0,C:0,D:0,S:0},moves:['','','','']};
   P.mons[k].sp=v;if(v)P.mons[k].ability=FORMS[v].ab;saveParties();cmpCache={};}}
 else if(a==='applyBulk'){const m=state.parties[state.party].mons[state.meIdx];m.pts.H=+t.dataset.h;m.pts[t.dataset.k]=+t.dataset.d;saveParties();cmpCache={};teamCache={};}
 else if(a==='copyCode'){const ta=document.querySelector('[data-codeout]');const msg=document.getElementById('copyMsg');
  const ok=()=>{msg.textContent='コピーしました';};const ng=()=>{ta.focus();ta.select();msg.textContent='選択したので長押しでコピーしてください';};
  try{navigator.clipboard.writeText(ta.value).then(ok,ng);}catch(err){ng();} return;}
 else if(a==='loadTpl'){const T=TEMPLATE_PARTIES[+i];if(T){state.parties[state.editParty]={name:T.name,mons:JSON.parse(JSON.stringify(T.mons))};saveParties();cmpCache={};teamCache={};alertMsg(`「${T.name}」を読み込みました`);}}
 else if(a==='importCode'){const v=(document.querySelector('[data-codein]').value||'').trim();const msg=document.getElementById('impMsg');
  try{if(!v.startsWith('PC1:'))throw 0;const P=JSON.parse(decodeURIComponent(escape(atob(v.slice(4)))));if(!P||!Array.isArray(P.mons))throw 0;
   P.mons=P.mons.slice(0,6).map(m=>m&&FORMS[m.sp]?{sp:m.sp,nature:NATURES[m.nature]?m.nature:'まじめ',ability:String(m.ability||FORMS[m.sp].ab),item:String(m.item||'なし'),pts:Object.fromEntries(SK.map(k=>[k,Math.max(0,Math.min(32,+((m.pts||{})[k])||0))])),moves:(m.moves||[]).slice(0,4).map(String)}:null);
   state.parties[state.editParty]={name:String(P.name||'読み込んだパーティー').slice(0,30),mons:P.mons};saveParties();cmpCache={};teamCache={};}
  catch(err){msg.textContent='コードが正しくありません';return;} }
 else if(a==='cdOpen'){const sets=setsFor(state.oppSp);const s=state.setIdx==='all'?sets[0]:sets[state.setIdx];state.draft={form:s.form,nature:s.nature,pts:Object.assign({H:0,A:0,B:0,C:0,D:0,S:0},s.pts),item:s.item||'なし',ab:s.ab||'',moves:[...s.moves,'','','',''].slice(0,4)};}
 else if(a==='cdPreset'){state.draft.pts=Object.assign({H:0,A:0,B:0,C:0,D:0,S:0},PT[t.dataset.v]);}
 else if(a==='cdCancel'){state.draft=null;}
 else if(a==='cdDelete'){if(state.custom[state.mode])delete state.custom[state.mode][state.oppSp];saveCustom();state.draft=null;state.setIdx=0;teamCache={};}
 else if(a==='cdSave'){const d=state.draft;(state.custom[state.mode]=state.custom[state.mode]||{})[state.oppSp]={form:d.form,nature:d.nature,pts:d.pts,item:d.item,ab:d.ab||null,moves:d.moves.map(x=>x.trim()).filter(Boolean)};saveCustom();state.draft=null;state.setIdx=setsFor(state.oppSp).length-1;teamCache={};}
 else if(a==='fldc'){const k=t.dataset.k;const m=+t.dataset.m;state.c[k]=((state.c[k]||0)+1)%(m+1);}
 else if(a==='fld'){const k=t.dataset.k;if(t.dataset.v!==undefined)state.c[k]=t.dataset.v;else state.c[k]=!state.c[k];teamCache={};}
 else if(a==='megaPick'){state.team.megaPick=+i;saveTeam();}
 else if(a==='bact'){const B=bState();const n=state.mode==='single'?1:2;const k=t.dataset.kind==='me'?'myAct':'oppAct';const v=+i;
  if(B[k].includes(v))B[k]=B[k].filter(x=>x!==v);else{B[k].push(v);if(B[k].length>n)B[k].shift();
   if(k==='oppAct'){const T=state.team;T.oppLead=T.oppLead||[];if(!T.leadDone&&T.oppLead.length<n&&!T.oppLead.includes(v)){T.oppLead.push(v);if(T.oppLead.length>=n)T.leadDone=1;}}}
  if(n===1)state.c[t.dataset.kind==='me'?'rkMe':'rkOpp']=zr();
  if(t.dataset.kind==='opp'){state.team.seen[v]=1;} saveTeam();}
 else if(a==='bhp'){const B=bState();const k=t.dataset.kind==='me'?'myHp':'oppHp';const d=t.dataset.kind==='me'?'myDown':'oppDown';B[k][+i]=+t.dataset.v;B[d][+i]=false;saveTeam();}
 else if(a==='bitem'){const B=bState();const k=t.dataset.kind==='me'?'myUsed':'oppUsed';B[k]=B[k]||{};B[k][+i]=!B[k][+i];saveTeam();}
 else if(a==='brk'){const s=t.dataset.side,k=t.dataset.k;state.c[s]=Object.assign({},state.c[s]);state.c[s][k]=Math.max(-6,Math.min(6,(state.c[s][k]||0)+(+t.dataset.d)));}
 else if(a==='bdown'){const B=bState();const d=t.dataset.kind==='me'?'myDown':'oppDown';B[d][+i]=!B[d][+i];saveTeam();}
 else if(a==='bReset'){const T=state.team;T.bt={myHp:{},myDown:{},oppHp:{},oppDown:{},myAct:[],oppAct:[],myUsed:{},oppUsed:{},myStat:{},oppStat:{},oppSet:{},rev:{}};state.c.rkMe=zr();state.c.rkOpp=zr();saveTeam();}
 else if(a==='ana'){state.ana=t.dataset.v;}
 else if(a==='judge'){state.judge=t.dataset.v;try{localStorage.setItem('pchamp_judge',state.judge);}catch(e){}}
 else if(a==='saveLog'){const T=state.team;const B=T.bt||{};const opp=T.opp.map(s=>s&&FORMS[s]?s:'');if(!opp.some(Boolean)){alertMsg('相手のポケモンが登録されていません');return;}
  const picked=opp.map((s,j)=>j).filter(j=>opp[j]&&(T.seen[j]||(B.oppHp||{})[j]!=null||(B.oppDown||{})[j]||(B.oppAct||[]).includes(j)||(B.oppSet||{})[j]||(T.oppMega||{})[j]));
  const A0=teamAnalysis();const lead=(T.oppLead||[]).filter(j=>opp[j]);lead.forEach(j=>{if(!picked.includes(j))picked.push(j);});
  const pi=state.party;const mine=state.parties[pi].mons.map((m,i)=>T.mine[i]&&validMon(m)?m.sp:'').filter(Boolean);
  state.logs.push({t:Date.now(),mode:state.mode,party:state.parties[pi].name||'',opp,mega:Object.assign({},T.oppMega||{}),picked,mine,res:t.dataset.v,lead,pred:A0?A0.pred.map(o=>o.j):[],predLead:A0?A0.oppLeadPred.map(o=>o.j):[],rev:JSON.parse(JSON.stringify(B.rev||{}))});saveLogs();
  state.team={opp:['','','','','',''],seen:[0,0,0,0,0,0],mine:[0,0,0,0,0,0]};state.c.rkMe=zr();state.c.rkOpp=zr();saveTeam();alertMsg(`記録しました（${state.logs.filter(g=>g.mode===state.mode).length}戦目）`);}
 else if(a==='delLog'){const k=+i;if(state.logs[k]){state.logs.splice(k,1);saveLogs();alertMsg('記録を1件消しました');}}
 else if(a==='impLog'){const ta=document.querySelector('[data-login]');try{const arr=JSON.parse(ta.value);if(!Array.isArray(arr))throw 0;const have=new Set(state.logs.map(g=>g.t));let n=0;arr.forEach(g=>{if(g&&g.t&&Array.isArray(g.opp)&&!have.has(g.t)){state.logs.push(g);n++;}});state.logs.sort((a,b)=>a.t-b.t);saveLogs();alertMsg(`${n}件読み込みました`);}catch(e){alertMsg('読み込めませんでした（コードを確認してください）');}}
 else if(a==='mvOpen'){state.mvOpen=state.mvOpen===+i?null:+i;render();setTimeout(()=>{const x=document.querySelector('input[data-search="mv"]');if(x)x.focus();},0);return;}
 else if(a==='delMv'){const j=+i;const r=revOf(j);r.m.splice(+t.dataset.k,1);autoPickSet(j);saveTeam();}
 else if(a==='oppLeadT'){const T=state.team;const n=state.mode==='single'?1:2;T.oppLead=T.oppLead||[];const j=+i;if(T.oppLead.includes(j))T.oppLead=T.oppLead.filter(x=>x!==j);else{T.oppLead.push(j);if(T.oppLead.length>n)T.oppLead.shift();}T.leadDone=1;saveTeam();}
 else if(a==='oppMega'){const T=state.team;T.oppMega=T.oppMega||{};const j=+i;T.oppMega[j]=T.oppMega[j]===t.dataset.v?'':t.dataset.v;saveTeam();alertMsg(T.oppMega[j]?`${T.opp[j]} → ${T.oppMega[j]} に切り替えました`:`${T.opp[j]} に戻しました`);}
 else if(a==='clearTeam'){state.team={opp:['','','','','',''],seen:[0,0,0,0,0,0],mine:[0,0,0,0,0,0]};saveTeam();}
 else if(a==='cmpParty'){state.cmpParty=+i;}
 else if(a==='editParty'){state.editParty=+i;}
 else if(a==='goMatch'){state.party=+t.dataset.p;state.meIdx=+t.dataset.m;state.oppSp=t.dataset.sp;state.setIdx=setsFor(t.dataset.sp).length>1?'all':0;state.tab='match';state.c.hpMe=100;state.c.hpOpp=100;render();window.scrollTo(0,0);return;}
 else if(a==='resetParty'){const pi=state.editParty;state.parties[pi]=JSON.parse(JSON.stringify(DEFAULT_PARTIES[pi]));saveParties();cmpCache={};}
 else return;
 render();
});
document.addEventListener('toggle',e=>{if(e.target.dataset&&e.target.dataset.cond)state.condOpen=e.target.open;if(e.target.dataset&&e.target.dataset.fopen)state.fieldOpen=e.target.open;if(e.target.dataset&&e.target.dataset.uopen)state.usgOpen=e.target.open;},true);
function onInput(e){
 const t=e.target;
 if(t.dataset.bset!=null&&e.type==='change'){const B=bState();B.oppSet=B.oppSet||{};const j=+t.dataset.bset;const sp=t.dataset.sp;const s=setsFor(sp);const v=t.value;
  if(!v){delete B.oppSet[j];}
  else if(v.startsWith('s:')){B.oppSet[j]={sp,i:+v.slice(2)};}
  else{const isI=v.startsWith('i:');const x=v.slice(2);const hit=s.map((z,i)=>i).filter(i=>isI?s[i].item===x:(s[i].moves||[]).includes(x));
   B.rev=B.rev||{};B.rev[j]=B.rev[j]||{m:[],i:[]};const rk=isI?'i':'m';if(!B.rev[j][rk].includes(x))B.rev[j][rk].push(x);
   if(hit.length){B.oppSet[j]={sp,i:hit[0]};alertMsg(`「${x}」に合う型：${hit.map(i=>s[i].label).join('・')}${hit.length>1?'（1つ目で計算）':''}`);}else alertMsg(`「${x}」を持つ型はありません（記録には残します）`);}
  saveTeam();render();return;}
 if(t.dataset.bst&&e.type==='change'){const B=bState();const k=t.dataset.bst==='me'?'myStat':'oppStat';B[k]=B[k]||{};B[k][+t.dataset.i]=t.value;saveTeam();render();return;}
 if(t.dataset.seen!=null&&e.type==='change'){state.team.seen[+t.dataset.seen]=t.checked?1:0;saveTeam();render();return;}
 if(t.dataset.mine!=null&&e.type==='change'){const N=pickN();const cnt=state.team.mine.filter(Boolean).length;if(t.checked&&cnt>=N){t.checked=false;alertMsg(`選べるのは${N}匹までです。先にほかのチェックを外してください`);return;}state.team.mine[+t.dataset.mine]=t.checked?1:0;saveTeam();render();return;}
 if(t.dataset.search){ if(e.type==='input'){const l=t.nextElementSibling;l.innerHTML=pickList(t.dataset.search,t.value,t.dataset.i);l.classList.add('on');} return; }
 if(t.dataset.c){const k=t.dataset.c;let v=t.type==='checkbox'?t.checked:t.value;if(t.dataset.num||k==='hits'||k==='fainted')v=+v;state.c[k]=v;if(e.type==='input'&&t.type==='range'){const lab=t.parentElement.querySelector('label b');if(lab)lab.textContent=v+'%';return;}render();return;}
 if(t.dataset.rk){state.c[t.dataset.rk][t.dataset.k]=+t.value;render();return;}
 if(t.dataset.mega){state.mega[megaKey(state.party,state.meIdx)]=t.checked;cmpCache={};render();return;}
 if(t.dataset.cd){const d=state.draft;const f=t.dataset.cd;
  if(f==='pt')d.pts[t.dataset.k]=Math.max(0,Math.min(32,parseInt(t.value)||0));
  else if(f==='mv')d.moves[+t.dataset.j]=t.value;
  else d[f]=t.value;
  if(f==='form'){const F=FORMS[d.form];if(F.mega)d.item=stoneOf(d.form);else if(STONES[d.item])d.item='なし';}
  if(f==='item'){if(STONES[d.item]&&STONES[d.item][0].includes(state.oppSp))d.form=STONES[d.item][1];else if(FORMS[d.form].mega)d.form=state.oppSp;}
  if(e.type==='change')render();return;}
 if(t.dataset.sp==='tw'){state.spdTw=t.checked;render();return;}
 if(t.dataset.spfilter){state.spdFilter=t.value;if(e.type==='change')render();else{clearTimeout(window._sf);window._sf=setTimeout(()=>{const pos=t.selectionStart;render();const n=document.querySelector('[data-spfilter]');if(n){n.focus();n.setSelectionRange(pos,pos);}},250);}return;}
 if(t.dataset.act==='partySel'){state.party=+t.value;state.meIdx=0;render();return;}
 if(t.dataset.act==='bulkMove'){state.bulkMove=t.value;render();return;}
 if(t.dataset.act==='oppSp'){state.oppSp=t.value;state.setIdx=0;state.c.hpOpp=100;render();return;}
 if(t.dataset.pn){state.parties[state.editParty].name=t.value;saveParties();return;}
 if(t.dataset.ed){
  const P=state.parties[state.editParty]; const i=+t.dataset.i;
  while(P.mons.length<=i)P.mons.push(null);
  if(!P.mons[i])P.mons[i]={sp:'',nature:'まじめ',ability:'',item:'なし',pts:{H:0,A:0,B:0,C:0,D:0,S:0},moves:['','','','']};
  const m=P.mons[i]; const f=t.dataset.ed;
  if(f==='sp'){m.sp=t.value;if(t.value)m.ability=FORMS[t.value].ab;}
  else if(f==='pt'){let v=Math.max(0,Math.min(32,parseInt(t.value)||0));m.pts[t.dataset.k]=v;}
  else if(f==='mv'){m.moves[+t.dataset.j]=t.value.trim();}
  else m[f]=t.value;
  saveParties();cmpCache={};
  if(e.type==='change') render();
 }
}
document.addEventListener('focusin',e=>{const t=e.target;if(t.dataset&&t.dataset.search){const l=t.nextElementSibling;l.innerHTML=pickList(t.dataset.search,t.dataset.search!=='opp'?'':t.value,t.dataset.i);l.classList.add('on');if(t.dataset.search!=='opp')t.select();}});
document.addEventListener('input',onInput);
document.addEventListener('change',onInput);
state.logs=loadLogs();state.team=loadTeam();loadView();try{const j=localStorage.getItem('pchamp_judge');if(JUDGE[j])state.judge=j;}catch(e){}render();
// ?tpl=番号 のリンクで開くと、おすすめ構築を空いているパーティー枠に入れる（空きがなければ上書きしない）
(function(){let k=null;try{k=new URLSearchParams(location.search).get('tpl');}catch(e){}if(k==null)return;const T=TEMPLATE_PARTIES[+k];
 try{history.replaceState(null,'',location.pathname+location.hash);}catch(e){}
 if(!T)return;let msg;const have=state.parties.findIndex(p=>p&&p.name===T.name);
 if(have>=0){state.party=have;msg=`「${T.name}」はパーティー${have+1}に入っています`;}
 else{const e=state.parties.findIndex(p=>!p||!(p.mons||[]).some(m=>m&&m.sp));
  if(e<0)msg='空いているパーティー枠がないので入れませんでした。「編集」で枠を選んで「おすすめ構築を読み込む」から入れてください';
  else{state.parties[e]={name:T.name,mons:JSON.parse(JSON.stringify(T.mons))};saveParties();state.party=e;state.editParty=e;cmpCache={};teamCache={};msg=`「${T.name}」をパーティー${e+1}に入れました`;}}
 render();setTimeout(()=>alertMsg(msg),300);})();


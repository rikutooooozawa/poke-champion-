// データの整合性チェック: node tools/check.js
const fs=require('fs'),path=require('path');
const src=['data.js','engine.js'].map(f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8')).join('\n');
const m={exports:{}}; new Function('module',src)(m); const E=m.exports;
let bad=[];
for(const mode of ['single','double'])for(const sp in E.OPP[mode])for(const s of E.OPP[mode][sp]){
 if(!E.FORMS[s.form])bad.push(`${mode}/${sp}: フォルム不明 ${s.form}`);
 s.moves.forEach(mv=>{if(!E.MOVES[mv])bad.push(`${mode}/${sp}: 技が未登録 ${mv}`);});
 const sum=Object.values(s.pts).reduce((a,b)=>a+b,0); if(sum>66)bad.push(`${mode}/${sp}: 能力ポイント${sum}>66`);
 const o=E.buildBattler(Object.assign({sp},s),'opp'); const me=E.buildBattler(E.DEFAULT_PARTIES[0].mons[0],'me',true);
 E.analyze(me,o,{mode,weatherSel:'auto',terrainSel:'auto',crit:false,burn:{me:0,opp:0},walls:{me:{},opp:{}},tailwind:{me:0,opp:0},tr:0,hh:{me:0,opp:0},balloon:{me:true,opp:true},disguise:true,glaive:{me:0,opp:0},hits:3,ranks:{me:{},opp:{}},hp:{me:100,opp:100}});
}
console.log(bad.length?bad.join('\n'):'OK: 相手の型データに問題なし'); process.exit(bad.length?1:0);

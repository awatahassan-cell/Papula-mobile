// Splits each educational story page into narrator / character segments (voice + emotion tag) for scripts/generate-story-voices.cjs.
// A quoted «…» line after «X گوتی:» is spoken by that character; text without «» stays with the narrator (Papula).
// Splits each story page into narrator / character segments with a voice and an emotion tag.
const path=require('path');
const {createLoader}=require('./story-narration-catalog.cjs');
const {mockStories}=createLoader()(path.resolve(__dirname,'../src/data/mockStories.ts'));
const VOICES={papula:'tkI70vi7ETrk5NakcLUP',boy:'5krdMTA5HonvWAlY2vSx',girl:'cgSgspJ2msm6clMCkdW9',mother:'EXAVITQu4vr4xnSDxMaL',father:'nPczCjzI2devNBz1zQrb',grandma:'pFZP5JQG7iQjIQuC4Bku',grandpa:'pqHfZKP75CvOlQylNhV4',teacher:'Xb7hH8MSUJpSbSDYk0k2',guest:'onwK4e9ZLuTAKqWW03F9'};
const BOYS='دارا ئارام بێوار زانیار کاوە ئاکام شەماڵ لاڤە هەڵۆ میران کاروان ڕێبین شوان ئاراس گەشبین سۆران بەڵێن'.split(' ');
const GIRLS='هێلین ئاڵا ڕۆژین سۆما ژینۆ ئەژین بڕوا نارین سارا پەری لانا کانی هانا دیلان تارا دڵنیا شیلان ئەستێرە'.split(' ');
const ROLES=[['دایک','mother'],['باوک','father'],['داپیر','grandma'],['باپیر','grandpa'],['مامۆستا','teacher'],['میوانەکە','guest'],['پورە','grandma'],['مێروولە زانا','grandpa'],['پەپوولە','papula']];
const find=(text)=>{ // first keyword by position
  let best=null;
  for(const n of BOYS) {const i=text.indexOf(n);if(i>=0&&(!best||i<best.i))best={i,v:'boy'};}
  for(const n of GIRLS){const i=text.indexOf(n);if(i>=0&&(!best||i<best.i))best={i,v:'girl'};}
  for(const [k,v] of ROLES){const i=text.indexOf(k);if(i>=0&&(!best||i<best.i))best={i,v};}
  return best?.v;
};
const SPEECH=/(گوتی|گوت|پرسی|هاواری کرد|هاوار کرد)\s*[:：]?\s*$/u;
function tagFor(voice,text,lead){
  const sad=/(خەمبار|ترسا|دڵتەنگ|گریان|بێزار|تووڕە)/u.test(lead+text);
  if(sad)return '[sad, soft]';
  if(/!/.test(text))return voice==='grandma'||voice==='grandpa'||voice==='mother'||voice==='father'?'[warm, proud, loving]':'[cheerful, excited]';
  if(/[؟?]/.test(text))return '[curious, gentle]';
  return voice==='grandma'||voice==='grandpa'||voice==='mother'||voice==='father'?'[warm, gentle]':'[warmly]';
}
function narratorTag(text,first){
  if(/(خەمبار|ترسا|دڵتەنگ|گریان|سەرمای)/u.test(text))return '[soft, concerned]';
  if(/لەناکاو/u.test(text))return '[curious, hushed]';
  if(/(دڵخۆش|پێکەنی|پێکەنین|زەردەخەنە|شانازی)/u.test(text))return '[smiling, warm]';
  return first?'[softly, warmly]':'[warmly]';
}
function build(story){
  const name=[...BOYS.map(n=>[n,'boy']),...GIRLS.map(n=>[n,'girl'])].find(([n])=>story.titleKu.includes(n));
  const hero=name?name[1]:'girl';
  return story.pages.map((page,pi)=>{
    const t=page.textKu,segs=[];let pos=0,lead='';
    const re=/«([^»]+)»/gu;let m;
    const pushNarr=(s,first)=>{s=s.trim();if(s)segs.push({voice:'papula',tag:narratorTag(s,first&&pi===0),text:s.replace(/[«»]/g,'')});};
    while((m=re.exec(t))){
      const before=t.slice(pos,m.index);
      const clause=before.split(/[.!؟?]/u).pop();
      const isSpeech=SPEECH.test(before.trim())||/[:：]\s*$/u.test(before.trim());
      if(!isSpeech){continue;}
      const q=m[1];
      let voice=/میاو/.test(q)?'papula':(find(clause)||hero);
      // narration up to the quote, minus the trailing colon
      pushNarr(before.replace(/[:：]\s*$/u,'').trim()+'،',segs.length===0);
      segs.push({voice,tag:tagFor(voice,q,before),text:q.replace(/[()]/g,''),quote:true});
      pos=m.index+m[0].length;
    }
    pushNarr(t.slice(pos),segs.length===0);
    return segs;
  });
}
module.exports={build,VOICES,stories:mockStories};
if(require.main===module){
  const stats={};let chars=0,n=0;
  for(const s of mockStories){const pages=build(s);for(const p of pages)for(const g of p){stats[g.voice]=(stats[g.voice]||0)+1;chars+=g.text.length+g.tag.length+1;n++}}
  console.log(stats,'segments',n,'chars',chars);
  for(const id of process.argv.slice(2)){const s=mockStories.find(x=>x.id===id);build(s).forEach((p,i)=>{console.log('-- p'+(i+1));p.forEach(g=>console.log(g.voice,g.tag,'|',g.text))})}
}

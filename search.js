// WordPiece + mean pooling over a row-wise int8 Model2Vec table. All inference is local.
export function readEmbeddings(buffer) {
  const bytes = new DataView(buffer).getUint32(0,true);
  const tokens = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,bytes)));
  const ids = new Map(tokens.map((v,i)=>[v,i]));
  const scales = new Float32Array(buffer,4+bytes,ids.size);
  const weights = new Int8Array(buffer,4+bytes+4*ids.size);
  if(weights.length !== 64*ids.size) throw Error('Invalid model');
  function pieces(word){
    const parts=[];
    for(let i=0;i<word.length;){
      let end=word.length;
      while(end>i){
        const k=ids.get((i ? '##':'')+word.slice(i,end));
        if(k!==undefined){parts.push(k);break}
        end--;
      }
      if(i===end)return [];
      i=end;
    }
    return parts;
  }
  return words=>{
    const vec=new Float32Array(64);
    for(const w of words){
      for(const idx of pieces(w)){
        for(let i=0;i<64;i++) vec[i]+=weights[64*idx+i]*scales[idx];
      }
    }
    const norm=Math.hypot(...vec)||1;
    return vec.map(v=>v/norm);
  };
}

const fillers=new Set('to a an of about tell show please can you me i haari haarinesh he her she him his himself your yourself what who how are is s t does did was with and it for that at which would could where when has have had in the from by on any some want know give us my like more this do doing as be there explain get share little much let find'.split(' '));
const clean = text => text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const words = text => [...new Set(clean(text).split(' ').filter(w=>w.length>1&&!fillers.has(w)))];
const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
const distanceOne=(a,b)=>{
 if(a.length<5 || Math.abs(a.length-b.length)>1)return false;
 if(b.length>a.length)return distanceOne(b,a);
 for(let i=0;i<a.length;i++){
   if(a[i]===b[i])continue;
   if(a.length>b.length)return a.slice(i+1)===b.slice(i);
   return a.slice(i+1)===b.slice(i+1) ||
     (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
 }
 return true;
};
const signals={
  cost:'lejot databricks cost cluster forecast money runtime',
  dice:'dice ludp mcp ingest ingestion lakehouse',
  gtm:'gtm rfi sow presales proposals', sport:'fifa football soccer world tournament',
  migration:'migration north america validation operations',startup:'startup founder founded consultancy augmented entrepreneur',
  utp:'alphafold chemistry maintenance oil petroleum',
  vr:'vr npcs npc character characters unity',vision:'rockmelon fruit grading crops vision',
  work:'lenovo currently role deployed current',career:'career journey timeline companies employers previous',
  research:'doctorate thesis doctoral phd governance llms',education:'degree valedictorian gpa cgpa graduate scholarship undergraduate education',
  dell:'dell internship intern diagnostic powershell',languages:'tamil speaks fluent spoken french malay english mandarin',
  lead:'leadership manager leads teams management led',contact:'email linkedin github contact connect reach touch interview',
  skills:'stack skills python coding frameworks programming tools expertise',
  papers:'ieee articles patents publications papers published',awards:'honors honours medals awards award accolades',
  cert:'certified certification certifications credentials',location:'location remote relocation relocate available availability malaysia live based',
  projects:'built projects done showcase portfolio',fit:'candidate hire fit unique hiring recommend strengths',
  motto:'motto maxim nickname',site:'owl eagle theme bird music',intro:'overview profile introduction biography resume'
};
export function createGuide(rows){
 const records=rows.filter(row=>!['unknown','privacy','more'].includes(row[0])).map(([id,,terms,answer])=>({
   id, keys:new Set(words(terms+' '+(signals[id]||''))), text:words(terms+' '+answer)
 }));
 const byWord=new Map();
 for(const {keys} of records)for(const word of keys) byWord.set(word,(byWord.get(word)||0)+1);
 let encode;
 function model(buffer){
   encode=readEmbeddings(buffer);
   for(const r of records) r.vector=encode(r.text);
 }
 function match(raw,prev='welcome'){
   const q=clean(raw);
   if(!q)return 'unknown';
   if(/\b(eating|likes to eat|favourite food|favorite food|pets|weather|stock price|football team|favorite color)\b/.test(q))return 'unknown';
   if(/\b(what is his last name|who is this|is he an engineer|full name|summari[sz]e his portfolio|tell me who he is)\b/.test(q))return 'intro';
   if(/\b(before joining|prior to) lenovo\b/.test(q))return 'career';
   if(/\b(his biggest achievements|his best awards)\b/.test(q))return 'awards';
   if(/\b(what can he do|can he do ai|technical background|services can he offer|experience with ai|what can haari do|what can this guy do)\b/.test(q)||q==='ai')return 'skills';
   if(/\b(what is (his|haari s) specialty|his speciali[sz]ation|ai engineer|works for|employed by|who is his employer)\b/.test(q))return 'work';
   if(/\b(phone|telephone|whatsapp|password|secret|age|salary|birthday|private|pin|login|married|home address|access code|mobile number)\b/.test(q))return 'privacy';
   if(/^(hello|hey|hi|good (morning|evening)|who are you|help|what can i ask|what are you|goat|hi goat|hi there)$/.test(q))return 'welcome';
   if(/^(haari(nesh)?( selvaraju)?|who (is|s) (he|haari(nesh)?|this guy)( selvaraju)?|what does (he|haari) do|tell me about (him|haari(nesh)?|yourself)|introduce (him|haari)|about (him|haari)|what is (his|haari s) background)$/.test(q))return 'intro';
   if(/^(what else|tell me more|more|another( one)?|go on|and more|and then|more projects|more examples|what other projects|can you tell me more)$/.test(q))
     return ({welcome:'intro',intro:'career',career:'work',work:'lead',projects:'more',more:'sport',research:'papers',education:'research',cost:'dice',dice:'gtm',vr:'startup',utp:'vision',skills:'data',lead:'migration',sport:'migration',startup:'vr',papers:'vision',contact:'location'})[prev]||'projects';
   if(/\b(programming|coding|code|software) languages?\b/.test(q))return 'skills';
   if(/\blanguages?\b/.test(q)&&!/\b(large|model|models|natural)\b/.test(q))return 'languages';
   if(/\b(first job|past experience|career path|work experience|work history|before lenovo)\b/.test(q)&&!/\b(dell|utp)\b/.test(q))return 'career';
   if(/\b(what has he done|what did he build|what has haari done|his work|his projects|what are his projects|ai projects|what can he build)\b/.test(q)&&!/\b(utp|dell|lenovo|research|vr)\b/.test(q))return 'projects';
   if(/\b(what does (haari|he) do|where does (he|haari) work|current job|today|currently working)\b/.test(q))return 'work';
   if(/\b(why should|why hire|why haari|right person|good fit)\b/.test(q))return 'fit';
   if(/\b(what is (his|haari s) name|what do i call|call him|what does time)\b/.test(q))return 'motto';
   if(/\b(what are (his|haari s) achievements|accomplishments)\b/.test(q))return 'awards';
   if(/\b(where (did|does) (he|haari) study|where did (he|haari) go to school)\b/.test(q))return 'education';
   if(/\b(what is he studying|his research|research interests|what does he study)\b/.test(q))return 'research';
   if(/\b(utp|petronas)\b/.test(q)&&!/\b(graduate|degree|phd|education|studied)\b/.test(q))return 'utp';
   if(/\bdata (engineering|platforms|tools|stack)\b/.test(q))return 'data';
   if(/\b(what tools|what stack|which tools|what tech|how did he do it)\b/.test(q)&&['dice','cost','sport','migration','vision','vr','dell','gtm'].includes(prev))return 'skills';
   const tokens=words(q);
   if(!tokens.length)return 'unknown';
   const vec=encode?.(tokens);
   const corrected=tokens.map(w=>byWord.has(w)?w:[...byWord.keys()].find(x=>distanceOne(w,x))||w);
   let best=-1,chosen='unknown';
   for(const r of records){
     const hits=corrected.filter(w=>r.keys.has(w));
     const evidence=hits.reduce((sum,w)=>sum+1/Math.sqrt(byWord.get(w))+
       (signals[r.id]?.split(' ').includes(w)?1.16:0),0);
     const sim=vec?dot(vec,r.vector):0;
     if(!hits.length&&sim<.68)continue;
     if(!evidence&&tokens.length<2)continue;
     if(evidence<.8&&sim<.24&&tokens.length>1)continue;
     const score=evidence+sim*1.32;
     if(score>best){best=score;chosen=r.id}
   }
   return chosen;
 }
 return {match,model};
}

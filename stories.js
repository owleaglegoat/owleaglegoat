// Editorial summaries and source links. No third-party page is framed or scraped.
export const stories = [
  {
    id:'gold', type:'News', date:'24 Nov 2025', art:'medal',
    source:'Astro Awani', language:'Malay',
    title:'UTP’s Chancellor’s Gold Award goes to Haari',
    summary:'At UTP’s 25th convocation, Haari received the Chancellor’s Gold Award in a graduating class of 1,441. He studied computer science.',
    detail:'Astro Awani names Haarinesh Selvaraju as the Gold recipient alongside the Silver and Bronze recipients from engineering. Look for “Anugerah Canselor Emas” in the Malay report.',
    tags:'valedictorian graduation honours awards gold medal university petronas newspaper media press malaysia anugerah canselor emas',
    url:'https://www.astroawani.com/berita-malaysia/utp-terus-unggul-1441-graduan-dirai-gemilang-548905'
  },
  {
    id:'stage', type:'News', date:'28 Oct 2025', art:'stage',
    source:'Bernama', language:'English',
    title:'The moment Haari received the award',
    summary:'Bernama’s photographer captured Haari on stage at Universiti Teknologi PETRONAS, receiving the gold award from Pro-Chancellor Tan Sri Zaharah Ibrahim.',
    detail:'The photographs document the ceremony in Seri Iskandar. Bernama’s English story follows two siblings who graduated together and lists Haari among the three Chancellor’s Award recipients near the end.',
    tags:'utp convocation computer science graduation photo award honours newspaper media press malaysia gold medal',
    url:'https://www.bernama.com/en/general/news.php?id=2484363',
    more:{label:'See the photo in Bernama’s Malay coverage', url:'https://www.bernama.com/bm/news.php?id=2484414'}
  },
  {
    id:'speech', type:'Social', date:'2025', art:'speech',
    source:'Zamri Abdullah', platform:'LinkedIn',
    title:'A name in the graduation speech',
    summary:'Zamri Abdullah was watching Haari’s graduation speech when he heard his own name. For Zamri, that brief mention brought back five years of memories.',
    detail:'In his post, Zamri remembers meeting Haari at an online orientation in 2020. Three years later, Haari joined 17 other founders in Singapore for UTP’s Start Me Up programme. The speech brought those two moments back together.',
    tags:'post utp mentor entrepreneurship startup founder graduation valedictorian award gold chancellor community',
    url:'https://www.linkedin.com/posts/zamri-abdullah_it-was-unexpected-every-convocation-i-activity-7388439838368313344-UtHm'
  },
  {
    id:'vr', type:'Research', date:'2024', art:'vr',
    source:'UTP Press', doi:'10.61762/pjstvol7iss2art003',
    title:'Giving VR characters a memory for conversation',
    summary:'What happens when a trainee asks a question nobody scripted? Haari and his co-authors built a virtual training scene where characters could respond to the conversation so far.',
    detail:'The team compared language models including GPT-4, Claude 3.5 and LLaMA. Participants in the study preferred the LLaMA characters. The paper appears in the 2024 volume of PLATFORM, UTP’s science and technology journal.',
    tags:'papers publications AI NPCs large language model LLM virtual reality artificial intelligence training unity petronas simulation',
    url:'https://pressjournal.utp.edu.my/index.php/PJST/article/view/112'
  },
  {
    id:'scholar', type:'Social', date:'2024', art:'light',
    source:'PETRONAS', platform:'LinkedIn',
    title:'A scholar’s Deepavali, in his own words',
    summary:'In a PETRONAS profile, Haari talks about two things he looked forward to as a final-year student — making sweets with family and one day leading a technology company.',
    detail:'The post introduces Haari as a computer science student at UTP and a recipient of PETRONAS education sponsorship. He reflects on how that support helped him prepare for life after university.',
    tags:'utp scholarship scholar sponsorship power knowledge deepavali culture interview founder entrepreneur post',
    url:'https://www.linkedin.com/posts/petronas_petronas-passionateaboutprogress-petronaspoweringknowledge-activity-7261256272514080768-DMmk'
  },
  {
    id:'harvest', type:'Research', date:'2024', art:'fruit',
    source:'UiTM Repository',
    title:'Can a camera grade a rockmelon?',
    summary:'Two melons can weigh the same and look quite different. Haari’s team combined a scale with a camera so the system could check both measurements together.',
    detail:'The project tackles the inconsistency of sorting fruit by hand. UiTM lists Haari as a co-author of the work for the 13th International Innovation, Invention & Design Competition.',
    tags:'utp publications paper aiot computer vision agriculture rock melon grading fruit agriculture machine learning ai',
    url:'https://ir.uitm.edu.my/id/eprint/105328/'
  },
  {
    id:'data', type:'Research', date:'2023', art:'data',
    source:'ResearchGate',
    title:'What shapes pay in AI and cybersecurity?',
    summary:'An early data analysis project asked how experience, location and responsibilities affect salaries in two technical fields.',
    detail:'Haari and his teammates explored international salary data for cybersecurity and machine learning roles. The student report includes the code and charts they used to compare groups.',
    tags:'utp paper report statistics AI ML salary cyber security data science',
    url:'https://www.researchgate.net/publication/373841757_Analysis_Of_The_Salary_For_Cyber_Security_And_AiMl_Professionals_Worldwide'
  }
];
const lower = value => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
const ignore = new Set('haari haarinesh selvaraju about the me a an in and on his he what who is did does of for was how where which find show tell read can you has'.split(' '));
export function searchStories(query, type='All', items=stories) {
  const terms = lower(query).split(' ').filter(word=>word && !ignore.has(word));
  return items.filter(item=>{
    if(type!=='All' && item.type!==type)return false;
    const haystack=lower([item.title,item.date,item.source,item.platform,item.summary,item.detail,item.tags,item.type].join(' '));
    return terms.every(word=>haystack.includes(word)|| (word.endsWith('s') && haystack.includes(word.slice(0,-1))));
  });
}
export function googleSearch(query, type) {
  const url=new URL('https://www.google.com/search');
  const scope={News:'(site:bernama.com OR site:astroawani.com OR site:thestar.com.my OR site:nst.com.my OR site:malaymail.com)',Social:'site:linkedin.com/posts',Research:'(site:edu.my OR site:researchgate.net OR site:ieee.org OR site:doi.org)'};
  url.searchParams.set('q', ['"Haarinesh Selvaraju"',scope[type],query.trim(),'-site:instagram.com'].filter(Boolean).join(' '));
  return url.href;
}

// Press prompts use the same reviewed text as the reader. Web responses never enter the model.
export function pressAnswer(question) {
  const q=lower(question);
  const specific = [
    [/\b(bernama|award photo)\b/, 'stage'],
    [/\b(deepavali|petronas (profile|feature|post|story|scholarship))\b/, 'scholar'],
    [/\b(zamri|graduation speech|start me up|mentor)\b/, 'speech'],
    [/\b(chancellor|gold award|gold medal|astro awani)\b/, 'gold'],
    [/\b(linkedin|social) posts?\b/, 'scholar']
  ].find(([pattern])=>pattern.test(q));
  if(specific)return stories.find(s=>s.id===specific[1]);
  if(/\b(news|newspaper|newspapers|press|media coverage|articles about|in the media|google haari|on google)\b/.test(q)){
    if(/\b(weather|politics|sport|football|stocks?|election|president|prime minister|war)\b/.test(q))return;
    const match=stories.find(s=>s.id==='gold');
    return {...match,source:'the press archive',summary:'Astro Awani and Bernama both covered Haari’s Chancellor’s Gold Award at UTP in 2025. PETRONAS also profiled him as a computer science scholar. You can browse the original sources here.'};
  }
}

// These URL parameters are fixed. Visitor text filters results locally and is never sent on refresh.
const name='Haarinesh Selvaraju';
const byName=a=>lower([a?.given,a?.family].join(' '))===lower(name);
const knownDOI=new Set(stories.map(s=>s.doi).filter(Boolean));
const publishers=['bernama.com','thestar.com.my','astroawani.com','nst.com.my','theborneopost.com','malaymail.com','utp.edu.my','thesun.my','petronas.com','hmetro.com.my','bharian.com.my','sinarharian.com.my'];
function pressMatch(item) {
  let url;
  try{url=new URL(item.url)}catch{return}
  const host=url.hostname.replace(/^www\./,'');
  if(url.protocol!=='https:'||url.username||url.password||url.port||!publishers.includes(host))return;
  // The exact name is matched in the article body. Headlines often describe the event.
  if(typeof item.title!=='string'||!item.title.trim())return;
  if(stories.some(s=>s.url===url.href||s.more?.url===url.href))return;
  return {title:item.title.slice(0,180),source:host,type:'News',url:url.href,date:item.seendate?.slice(0,4),live:true};
}
function paperMatch(item) {
  if(!Array.isArray(item.author)||!item.author.some(byName)||typeof item.title?.[0]!=='string')return;
  if(typeof item.DOI!=='string'||!/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(item.DOI))return;
  const doi=item.DOI.toLowerCase();
  return {source:'Crossref',title:item.title[0].slice(0,180),type:'Research',date:item.published?.['date-parts']?.[0]?.[0],
    url:'https://doi.org/'+doi,verified:knownDOI.has(doi),live:true};
}
export const indexes=[
  {label:'GDELT',url:'https://api.gdeltproject.org/api/v2/doc/doc?query=%22Haarinesh%20Selvaraju%22&mode=artlist&format=json&maxrecords=25&timespan=90d&sort=datedesc',
    parse:data=>data.articles.map(pressMatch).filter(Boolean)},
  {label:'Crossref',url:'https://api.crossref.org/works?query.author=Haarinesh%20Selvaraju&rows=20&select=title,DOI,author,published',
    parse:data=>data.message.items.map(paperMatch).filter(Boolean)}
];
export async function lookup(index,request=fetch) {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),9500);
  try {
    const response=await request(index.url,{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
    if(!response.ok)throw Error(String(response.status));
    return index.parse(await response.json());
  } finally { clearTimeout(timer) }
}

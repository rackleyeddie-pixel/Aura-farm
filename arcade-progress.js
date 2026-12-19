/* Local Arcade achievements: never use this for league points or trusted rankings. */
(() => {
  'use strict';
  const KEY='aura-arcade-progress-v1';
  const games={
    'showdown':{name:'Final Showdown',file:'aura-final-showdown.html',icon:'⚔️',detail:'Four fighters · Six arenas',unit:'health'},
    'street':{name:'Street Ball',file:'street-ball-v05.html',icon:'🏀',detail:'1v1 · Quick matches · Dunks',unit:'points'},
    'glory':{name:'Fourth & Glory',file:'fourth-glory-v02.html',icon:'🏈',detail:'Pressure kicks · Wind and weather',unit:'goals'},
    'buck':{name:'Buck Fever',file:'buck-fever-season-one-rc4.html',icon:'🦌',detail:'Four-level wild country campaign',unit:'points'},
    'reel':{name:'Reel Legends',file:'reel-legends-v11.html',icon:'🎣',detail:'Rare fish · Bosses · Comedy',unit:'points'},
    'quick':{name:'Quick Draw',file:'aura-quick-draw.html',icon:'🤠',detail:'Reaction duels · Five bounties',unit:'rounds'},
    'quick2':{name:'Quick Draw II',file:'quick-draw-ii.html',icon:'🤠',detail:'The Unpaid Tab · Five duels + robot boss',unit:'chapters'},
    'blood':{name:'Buck Fever II',file:'buck-fever-2-v05.html',icon:'🌕',detail:'Blood Moon · Six creepy levels',unit:'points'}
  };
  const badges=[
    ['first','First Steps','Complete a match, level or catch.',s=>s.events>=1],
    ['win','Victory Lap','Win a match or complete a campaign.',s=>s.wins>=1],
    ['versatile','Jack of All Games','Record results in 3 games.',s=>Object.keys(s.games).length>=3],
    ['all','Arcade Explorer','Record results in all 8 games.',s=>Object.keys(s.games).length>=8],
    ['daily','Daily Grinder','Complete 3 daily missions.',s=>s.dailyWins>=3],
    ['hundred','Aura Rising','Earn 100 Arcade XP.',s=>s.xp>=100],
    ['king','Arcade Royalty','Earn 500 Arcade XP.',s=>s.xp>=500],
    ['streak','Comeback Crew','Record 10 victories.',s=>s.wins>=10],
    ['fish','Reel Deal','Land 10 fish.',s=>(s.games.reel?.catches||0)>=10],
    ['hunter','Wild Country Champion','Finish Buck Fever.',s=>(s.games.buck?.wins||0)>0],
    ['ghost','Deadwood Duelist','Win a Quick Draw duel.',s=>(s.games.quick?.wins||0)>0],
    ['rescue','The Unpaid Tab','Complete Quick Draw II.',s=>(s.games.quick2?.wins||0)>0],
    ['moon','Dawn Survivor','Complete Blood Moon.',s=>(s.games.blood?.wins||0)>0]
  ];
  const dateKey=(now=new Date())=>now.toISOString().slice(0,10);
  const weekKey=(now=new Date())=>{const d=new Date(now);d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return dateKey(d)};
  const fresh=()=>({xp:0,events:0,wins:0,games:{},badges:[],dailyWins:0,day:{key:'',games:{},claimed:false},week:{key:'',games:{},claimed:false},theme:'gold'});
  let fallback=fresh(),storageOK=true;
  function read(){
    let s;try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch{storageOK=false}
    if(!s||typeof s!=='object'||Array.isArray(s)||!Number.isFinite(s.xp)||!s.games||!Array.isArray(s.badges))s=fallback;
    if(s.day?.key!==dateKey())s.day={key:dateKey(),games:{},claimed:false};
    if(s.week?.key!==weekKey())s.week={key:weekKey(),games:{},claimed:false};
    return s;
  }
  function save(s){fallback=s;try{localStorage.setItem(KEY,JSON.stringify(s));storageOK=true}catch{storageOK=false}window.dispatchEvent(new Event('arcade-progress'))}
  const themeOptions={gold:{name:'Gold & violet',xp:0},ice:{name:'Ice blue',xp:100},ember:{name:'Ember red',xp:250},royal:{name:'Royal neon',xp:500}};
  function mission(s=read()){
    const pool=Object.keys(games);const n=Math.floor(Date.parse(s.day.key)/86400000);const game=pool[((n%pool.length)+pool.length)%pool.length];
    const target=game==='reel'?3:1;return {game,target,progress:s.day.games[game]||0,claimed:s.day.claimed};
  }
  function toast(text){
    if(!document.body)return;let el=document.querySelector('#arcade-xp-toast');if(!el){el=document.createElement('div');el.id='arcade-xp-toast';el.setAttribute('role','status');el.style.cssText='position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:9999;max-width:90%;padding:10px 16px;border:1px solid #edc879;border-radius:12px;background:#17112b;color:#ffdf95;font:bold 14px system-ui;box-shadow:0 4px 24px #0009;pointer-events:none';document.body.append(el)}
    el.textContent=text;el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.hidden=true,3200);
  }
  function record(game,{mode='classic',score=0,win=false,kind='match'}={}){
    if(!Object.hasOwn(games,game)||!['match','campaign','catch','boss','level'].includes(kind)||!Number.isFinite(score))return null;
    const s=read(),g=s.games[game]??={events:0,wins:0,catches:0,records:{}};
    mode=String(mode).slice(0,40);score=Math.max(0,Math.min(1e9,Math.floor(score)));
    const old=g.records[mode]||{score:0,plays:0,wins:0};
    g.records[mode]={score:Math.max(old.score,score),plays:old.plays+1,wins:old.wins+Number(!!win)};
    g.events++;g.wins+=Number(!!win);if(kind==='catch')g.catches++;
    s.events++;s.wins+=Number(!!win);
    let xp=kind==='catch'?3:kind==='level'?5:kind==='boss'?15:kind==='campaign'?40:win?20:10;
    s.day.games[game]=(s.day.games[game]||0)+1;s.week.games[game]=true;
    const m=mission(s);let bonus='';
    if(!m.claimed&&m.progress>=m.target){s.day.claimed=true;s.dailyWins++;xp+=25;bonus=' · Daily mission complete!'}
    if(!s.week.claimed&&Object.keys(s.week.games).length>=3){s.week.claimed=true;xp+=50;bonus+=' · Weekly mission complete!'}
    s.xp+=xp;let unlocked=[];
    for(const [id,name,,fn] of badges)if(!s.badges.includes(id)&&fn(s)){s.badges.push(id);unlocked.push(name)}
    save(s);toast('+'+xp+' Arcade XP'+bonus+(unlocked.length?' · 🏆 '+unlocked.join(', '):''));
    return {xp,unlocked};
  }
  function setTheme(theme){const s=read();if(!themeOptions[theme]||s.xp<themeOptions[theme].xp)return false;s.theme=theme;save(s);return true}
  window.AuraArcade={games,badges,themeOptions,read,record,mission,setTheme,level:s=>Math.floor(s.xp/100)+1,storageAvailable:()=>storageOK};
})();

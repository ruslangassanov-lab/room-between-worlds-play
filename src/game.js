Departure.enter((journal,s) => {
  'use strict';
  const $=id=>document.getElementById(id);
  const panel=$('panel'),hud=$('hud'),content=$('content'),heading=$('heading');
  let menus=[],level=0,peek=false,preview=null,voice,swipe,ignoreClick=0;
  let previousFocus=null,currentKey='',tipTimer;
  const stage=Stage.stage($,execute,()=>refresh(),camera=>{
    const next={...s,camera};
    if(Quest.valid(next)){
      s=next;
      if(!journal.write(s))notify(journal.issue);
    }
    return s;
  });
  const mechanism=$('mechanism');
  let activePuzzle=null;
  function playPuzzle(id,practice=false){
    if(activePuzzle||!id||id!==Quest.available(s))return;
    if(practice&&!Quest.reward(s,id))return;
    stage.finish();
    const back=document.activeElement;
    mechanism.showModal();
    try{
      activePuzzle=MathQuests.mount(mechanism,{
        sceneId:id,snapshot:practice?undefined:s.puzzles[id],motion:s.motion,
        onSave(snapshot){
          if(practice)return true;
          const next={...s,puzzles:{...s.puzzles,[id]:snapshot}};
          if(id!==snapshot.sceneId||!Quest.valid(next))return false;
          s=next;
          return journal.write(s);
        },
        onWin(){sound([0,3,1]);},
        onExit(){
          const old=s,result=Quest.reward(s,id);
          activePuzzle=null;mechanism.close();
          if(result&&!practice){
            clear();
            action('view',id==='room.loop'?'stars':result.view);
          }
          saved(old,'puzzle',practice?'Пробная поездка. На билете всё осталось как было.':result?.change);
          if(!result)Array.from(document.querySelectorAll('button[data-go]')).find(b=>
            b.dataset.go===back?.dataset?.go&&b.getClientRects().length)?.focus({preventScroll:true});
        }
      });
    }catch{
      mechanism.close();notify('Не удалось открыть механизм. Остальной путь доступен.');
    }
  }
  mechanism.addEventListener('cancel',e=>{e.preventDefault();activePuzzle?.exit();});
  function sound(seq=[0]){
    if(!s.sound||document.hidden)return;
    try{
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      if(!voice)voice=new Context();
      if(voice.state==='suspended')voice.resume().catch(()=>{});
      seq.forEach((v,i)=>{
        if(v===2)return;
        for(const hz of v===3?[523,659]:[v===1?392:523]){
          const osc=voice.createOscillator(),gain=voice.createGain(),t=voice.currentTime+.036+i*.485;
          const len=v===1?.405:.162;
          osc.type='sine';osc.frequency.value=hz;
          gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.065,t+.021);
          gain.gain.exponentialRampToValueAtTime(.0001,t+len);
          osc.connect(gain);gain.connect(voice.destination);osc.start(t);osc.stop(t+len+.01);
        }
      });
    }catch{notify('Без звука. Ритм можно прочитать по знакам.');}
  }
  function notify(message){
    clearTimeout(tipTimer);
    const target=panel.open?$('feedback'):$('message');
    target.textContent=message;target.hidden=!message;
    if(message)tipTimer=setTimeout(()=>{target.hidden=true;},6800);
  }
  const inPassage=()=>s.scene==='beyond';
  const inGarden=()=>s.scene==='garden';
  const chapter=(a,b)=>{s=Quest.change(s,'chapter',[a,b]);};
  const action=(a,b)=>{s=Quest.change(s,a,b);};
  function clear(){
    menus=[];level=0;peek=false;
    if(inPassage()){if(s.passage.panel)action('late',['back']);}
    else if(inGarden()){
      if(s.garden.drawer)chapter('back');
      if(s.garden.panel)chapter('back');
    }else if(s.focus)action('close');
  }
  function dialogue(){
    const m=menus.at(-1);
    if(m)return UI.menu(s,m,level,journal.backup,preview);
    if(inPassage())return s.passage.panel?Folio.object(s):null;
    if(inGarden()){
      const v=s.garden.panel?Instruments.instrument(s.garden,peek):null;
      if(v&&s.garden.panel==='glass')v.body=UI.extra(s)+v.body;
      return v;
    }
    return s.focus?UI.object(s):null;
  }
  // Only remember what was visible. A result panel may hide the new goal.
  let trailKey='',trailTimer;
  function showTrail(button,open){
    clearTimeout(trailTimer);
    button.setAttribute('aria-expanded',String(open));
    button.closest('.trail').classList.toggle('revealed',open);
  }
  function refreshTrail(view){
    const button=hud.querySelector('[data-go="trail"]');
    clearTimeout(trailTimer);
    if(!button||view){
      if(!button)trailKey='';
      return;
    }
    const key=Libretto.heading(s.passage.zone)+'/'+Passage.task(s.passage);
    if(key===trailKey)return;
    trailKey=key;
    showTrail(button,true);
    trailTimer=setTimeout(()=>showTrail(button,false),8000);
  }
  function refresh(why=''){
    const last=document.activeElement,cmd=last?.dataset?.go,tag=last?.dataset?.tag;
    const view=dialogue(),key=menus.at(-1)||(inPassage()?s.passage.panel:inGarden()?s.garden.panel:s.focus);
    const changed=currentKey!==key;
    if(!panel.open&&view)previousFocus=cmd;
    currentKey=key;
    hud.hidden=stage.transit;
    if(!stage.transit){
      hud.innerHTML=UI.hud(s,stage.problem);
      refreshTrail(view);
    }
    document.body.classList.toggle('moon',s.skin==='moon');
    document.body.classList.toggle('reading',!!view);
    document.body.classList.toggle('text',s.text||!!stage.problem);
    document.body.classList.toggle('reduced',s.motion==='reduced');
    $('feedback').hidden=true;$('message').hidden=true;
    if(view){
      const offset=content.scrollTop;
      heading.textContent=view.name;
      content.innerHTML=view.body;
      $('help').hidden=!!menus.length;
      panel.classList.toggle('large',!!view.large);
      if(!panel.open)panel.showModal();
      let next;
      if(!changed){
        if(cmd)next=Array.from(panel.querySelectorAll('button')).find(b=>b.dataset.go===cmd&&!b.disabled);
        if(tag!==undefined)next=panel.querySelector('[data-tag="'+tag+'"]');
      }
      (next||heading).focus({preventScroll:true});
      content.scrollTop=changed?0:offset;
    }else if(panel.open){
      panel.close();
      content.innerHTML='';
      const back=Array.from(hud.querySelectorAll('button')).find(b=>b.dataset.go===previousFocus);
      (back||hud.querySelector('[data-go="menu items"]'))?.focus({preventScroll:true});
    }else if(cmd&&why!=='dive'){
      Array.from(hud.querySelectorAll('button')).find(b=>b.dataset.go===cmd)?.focus({preventScroll:true});
    }
    if(journal.issue)notify(journal.issue);
  }
  function saved(old,why,msg){
    if(old!==s){
      if(!Quest.valid(s)){s=old;msg='Этот ход недоступен.';}
      else if(!journal.write(s,why==='reset')&&
        (why==='crystal'||why==='turn'&&Crystals.paid(old))){
        s=old;
        msg=journal.issue||'Ход не сохранён. Попробуй ещё раз.';
      }
      if(s!==old&&why==='crystal'&&menus.at(-1)==='assist')menus.pop();
      if(s!==old&&why==='turn'&&!s.focus){msg='Мост сомкнулся. В башне вспыхнули окна.';sound([0,3,1]);}
    }
    refresh(why);
    stage.update(s,why);
    hud.hidden=stage.transit;
    if(stage.transit)$('skip').focus({preventScroll:true});
    if(msg)notify(msg);
  }
  function exportFile(){
    const data=Quest.exportSave(s);
    if(!data)return;
    const a=document.createElement('a');
    const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));
    a.href=url;a.download='night-line-v'+Quest.version+'.json';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),40000);
  }
  function execute(command){
    if(stage.transit){if(command==='skip')stage.finish();return;}
    if(activePuzzle)return;
    stage.pause();
    const old=s;
    let [cmd,arg,value]=command.split(' '),msg='';
    const menu=k=>{menus.push(k);level=0;};
    switch(cmd){
      case 'practice':playPuzzle(arg,true);return;
      case 'puzzle':playPuzzle(arg);return;
      case 'menu':
        if(arg==='letter'&&!Crystals.pending(s)||arg==='assist'&&!Crystals.canHelp(s))return;
        menu(arg);break;
      case 'crystal':
        if(arg==='pay'){
          if(menus.at(-1)!=='assist')return;
        }else if(arg==='rebuild'){
          if(menus.length)return;
        }else{
          if(menus.at(-1)!=='letter'||!Crystals.pending(s))return;
          if(arg!=='window'){notify('Кролика здесь нет. Посмотри, откуда тянется мишура.');return;}
        }
        action(cmd,arg);
        break;
      case 'back':if(menus.length){menus.pop();level=0;}else clear();break;
      case 'close':clear();break;
      case 'dismiss':action('line');action('line');break;
      case 'view':clear();action('view',arg);break;
      case 'open':
        clear();
        if(inPassage()){
          action('late',['open',arg]);
          if(Passage.docs.includes(arg))sound([0]);
        }else if(inGarden()){
          chapter('open',arg);
          const x=Scenes.markers[s.garden.zone][arg][0];
          action('view',x>1.3?'east':x< -1.3?'west':'garden');
          if(arg==='call')sound(Garden.calls[Garden.callHere(s.garden)].beats);
        }else{
          action('open',arg);
          action('view',Stage.focus[arg]);
          if(arg==='ice'||arg==='radio')sound([0,3,1]);
        }
        break;
      case 'hint':level++;break;
      case 'peek':peek=!peek;break;
      case 'g': {
        const g=s.garden;
        if(!inGarden())return;
        if(arg==='go'||arg==='map'){
          clear();
          if(arg==='go')chapter('go',value);
          else{chapter('drawer','map');chapter('jump',value);}
          if(g.zone===s.garden.zone)msg='Дорога пока закрыта.';
        }else{
          chapter(arg,value);
          if(arg==='beat')sound([Number(value)]);
          if(arg==='test')sound([0,1]);
          if(arg==='solve'){
            if(s.garden.done[g.panel]){msg=Garden.response[g.panel];sound([0,3,1]);}
            else msg=({
              shade:'Стекло дрогнуло. Сравни боковые листья и острия.',
              song:g.heard!==7?'Нужны отклики всех трёх цветов.':'Проверь стыки и направление чтения.',
              tags:g.evidence!==7?'Нужны три свидетельства. Загляни в записи.':'Деревья не узнали себя.',
              choir:'На четвёртом взмахе нужна тишина, на остальных по одному голосу.'
            })[g.panel]||'Попробуй другой путь.';
          }
          if(arg==='sail'&&g.boards.route.length===s.garden.boards.route.length)msg='Здесь так не пройти. Проверь порядок огней и свободные камни.';
          if(arg==='finish'&&s.garden.complete){msg='Семя сада у меня. Карта дюн раскрылась на парусе и в меню «Карта».';sound([3,1]);}
        }
        break;
      }
      case 'late':{
        if(!inPassage()&&arg!=='rewind')return;
        if(['go','map','rewind'].includes(arg))clear();
        action('late',[arg,value]);
        msg=Folio.feedback(old,s,arg);
        if(['go','map','choose','pull','commit','solve'].includes(arg))sound(Folio.chime(s,arg));
        break;
      }
      case 'listen':
        if(!s.sound)notify('Звук выключен. Ритм показан в знаках.');
        else if(inGarden()){
          const b=s.garden.boards;
          sound(s.garden.panel==='choir'?Garden.chorus(b.choir).map(n=>n>1?3:n?0:2):b.song);
        }else sound([0,3,1]);
        return;
      case 'play':
        sound(Garden.calls[Number(arg)].beats);
        if(!s.sound)notify('Звук выключен. Ритм показан в знаках.');
        return;
      case 'export':exportFile();return;
      case 'import':$('file').click();return;
      case 'backup':if(journal.backup){preview=journal.backup;menu('restore');}break;
      case 'restore':
        if(preview){s=preview;preview=null;menus=[];peek=false;}
        break;
      case 'reset':menus=[];preview=null;action(cmd);break;
      case 'beyond':case 'again':case 'home':case 'garden':case 'leave':case 'dive':case 'ride':
        if(inPassage())clear();
        if(cmd==='beyond'||cmd==='again')sound([1,0,3]);
        if(cmd==='dive')sound([0,3,1]);
        menus=[];action(cmd);break;
      default:
        action(cmd,arg);
        if(cmd==='sound'){
          if(s.sound)sound([0,3,1]);
          else if(voice){voice.close().catch(()=>{});voice=null;}
        }
        if(['light','wind','turn','board','wheel'].includes(cmd))sound();
        if(cmd==='couple')msg=s.routed?'Сцепка встала на место.':'Кто-то пропустил свой гудок. Проверь, кто едет вместе.';
        if(cmd==='send'){
          if(s.tuned){sound([0,3,1]);action('view','nose');}
          else msg='Фара осталась тёмной. Проверь маршрут и окна в записях.';
        }
        if(cmd==='deliver')msg=s.sent?'Слово доставлено!':'Почтовый вагон вернулся. Сверь гудки с накладной.';
        if(cmd==='keep')sound([0,3,1]);
    }
    saved(old,cmd,msg);
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-go]');
    if(!button||button.disabled)return;
    if(performance.now()<ignoreClick&&button.classList.contains('wheel'))return;
    if(button.dataset.go==='trail'){
      showTrail(button,button.getAttribute('aria-expanded')!=='true');
      return;
    }
    execute(button.dataset.go);
  });
  content.addEventListener('input',e=>{
    if(e.target.id!=='find')return;
    const words=v=>v.toLowerCase().replaceAll('ё','е').trim();
    const terms=words(e.target.value).split(/\s+/);
    let count=0;
    for(const entry of content.querySelectorAll('[data-entry]')){
      const text=words(entry.textContent);
      entry.hidden=!terms.every(term=>text.includes(term));
      if(!entry.hidden)count++;
    }
    $('found').textContent=count?'Найдено · '+count:'Здесь пока нет такой записи.';
  });
  document.addEventListener('change',e=>{
    if(e.target.dataset.tag!==undefined)execute('g tag '+e.target.dataset.tag+':'+e.target.value);
  });
  content.addEventListener('pointerdown',e=>{
    const wheel=e.target.closest('.wheel');
    if(wheel){swipe=[wheel.dataset.go,e.clientY];try{wheel.setPointerCapture(e.pointerId);}catch{}}
  });
  content.addEventListener('pointercancel',()=>{swipe=null;});
  content.addEventListener('pointerup',e=>{
    if(!swipe)return;
    const [cmd,y]=swipe;swipe=null;
    if(Math.abs(y-e.clientY)>21){
      ignoreClick=performance.now()+360;execute(cmd.slice(0,-1)+(y>e.clientY?'+':'-'));
    }
  });
  $('file').addEventListener('change',async e=>{
    const f=e.target.files?.[0];e.target.value='';
    if(!f)return;
    let parsed;
    try{if(f.size<=65536)parsed=Quest.importSave(await f.text(),s);}catch{}
    if(!parsed){notify('Копия повреждена или от другой версии. Прогресс не изменён.');return;}
    preview=parsed;execute('menu restore');
  });
  document.addEventListener('keydown',e=>{
    if(activePuzzle)return;
    if(e.key==='Escape'&&stage.transit)stage.finish();
    else if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&stage.keyboard(e.key))e.preventDefault();
  });
  panel.addEventListener('cancel',e=>{e.preventDefault();execute('back');});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){swipe=null;stage.finish();voice?.suspend().catch(()=>{});}else stage.resize();
  });
  window.addEventListener('pageshow',stage.resize);
  for(const k of ['blur','orientationchange','resize'])window.addEventListener(k,()=>{swipe=null;});
  refresh();
  stage.update(s,'init');
});

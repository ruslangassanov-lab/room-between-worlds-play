(() => {
  'use strict';
  const labels={
    beyond:'Бумажный архипелаг',room:'Комната между мирами',city:'Медная пристань',market:'Снежный торг',garden:'Сад забытых имён',
    ice:'Серебряная снежинка',floor:'Классики',clock:'Будильник',book:'Тетрадь',castle:'Замок',
    radio:'Кролик',train:'Красный поезд',door:'Белая дверь',gate:'Двери вокзала',tram:'Девятый',
    ferryman:'Канат · паромщик',tea:'Мята · чайная',courier:'Фитиль',tower:'Часовая башня',moth:'Шёлк',customs:'Таможня',post:'Лавка писем',platform:'Перрон',
    settings:'Настройки',reset:'Начать сначала?',restore:'Загрузить копию?',hint:'Подсказка',notes:'Записи',
    items:'Осмотреть',map:'Куда пойти',replay:'Перехваченный разговор',controls:'Как играть'
  };
  const names={entrance:'От порога',center:'На ковёр',reverse:'К окну',desk:'К столу',tape:'К ленте',
    signal:'К арке',overview:'К стене с игрушками',shelf:'К стеллажу',flake:'К снежинке',toys:'К игрушкам',nose:'К рельсам',exit:'К двери',
    stars:'К звёздам',moor:'К канатам',kiosk:'В чайную',postman:'К почтальону',quay:'На пристань',bridge:'На мост',tram:'К трамваю',tower:'К башне',moth:'К Шёлку',station:'К вокзалу',
    market:'На площадь',stall:'К лавке',platform:'К перрону',west:'Налево',east:'Направо',garden:'Назад на настил',root:'Шаг вперёд'};
  const btn=(cmd,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-go="'+cmd+'" '+attrs+'>'+body+'</button>';
  const main=(cmd,text)=>btn(cmd,text,'primary');
  const obj=(key,name)=>btn('open '+key,name||labels[key]);
  const row=(...items)=>'<div class="row">'+items.join('')+'</div>';
  const p=(s,cls='')=>'<p class="'+cls+'">'+s+'</p>';
  const note=text=>p(text,'note');
  const words=text=>p(text,'quote');
  const cap=text=>'<div class="cap">'+text+'</div>';
  const iter=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const panel=(name,body,large=false)=>({name,body,large});
  const garden=s=>s.scene==='garden';
  const places=s=>s.scene==='beyond'?Passage.parts[s.passage.zone]:garden(s)?Garden.spotKeys[s.garden.zone].filter(k=>Garden.visible(s.garden,k)):Quest.targets(s);
  const title=(s,k)=>s.scene==='beyond'?Libretto.title(k):garden(s)?Garden.title(s.garden,k):labels[k];
  const letter=s=>Crystals.pending(s)?btn('menu letter','Письмо у окна · +2 💎','crystal chosen'):'';
  const items=s=>row(...places(s).map(k=>obj(k,title(s,k))),letter(s));
  const spots=s=>row(...Quest.views[s.scene].map(k=>btn('view '+k,names[k],k===s.view?'chosen':'')));
  const lines={
    room:[
      ['Последняя минута','«Не дай наступить Новому году».','Из крошечной трубы поезда доносится мой голос. До полуночи минута. Я успеваю досчитать до ста. Всё ещё минута.'],
      ['Голос из завтра','«Здесь уже завтра. Третий год подряд».','В окне снег застыл на полпути к земле. У снежинки на полке шесть лучей. Почему же тень упирается в седьмой?']
    ],
    city:[
      ['Девятый　·　почтовый трамвай','«Ты поменьше, чем я думал!»','«Вижу тебя каждый год. Обычно одно твоё ухо закрывает весь небосвод».'],
      ['Девятый','«Про огонёк звал я. Про Новый год — нет».','«Я так кричать не могу. У меня от крика двери открываются. Шёлк утащил первый свет города, а я застрял на разводном мосту».']
    ],
    market:[
      ['Сугроб　·　старший таможенник','«Сдайте тёплые слова!»','«Я тут на посту уже на полголовы короче, чем в декабре».'],
      ['Сугроб','«В посылках застряло приглашение».','«Узнай, кому оно. А я постою в тени собственного носа».']
    ]
  };
  const objective={
    ice:'«Не дай наступить Новому году». Мой голос из поезда. У снежинки шесть лучей. А у тени?',floor:'Куда тянутся бирюзовые рельсы?',book:'Нужно расписание. Вчера я оставила тетрадь у окна.',
    clock:'Заведи часы трамвая.',castle:'Зажги три сигнальные башни.',boarding:'Собери пассажиров по сигналам.',train:'Ответь светом из кабины.',
    dive:'Впереди Медная пристань.',tram:'Почини мост Девятого.',tower:'Забери конверт из башни.',moth:'Кому принадлежит огонёк?',
    end:'На билете два места у окна.',radio:'Приёмник кролика поймал ещё один поезд.',home:'Согрелись даже окна замка.',
    post:'Загляни в лавку писем.',customs:'Отправь четыре посылки.',platform:'Сугроб ушёл в гости.'
  };
  const goal=s=>s.scene==='beyond'||s.garden?.complete&&['room','city'].includes(s.scene)?Libretto.aim(s):garden(s)?Garden.aim(s.garden):objective[Quest.task(s)];
  const desc=s=>garden(s)?Garden.describe(s.garden):s.scene==='room'?
    'От белой двери вижу окно. Слева кровать с красным перчиком, справа замок с поездом. Дальше стеллаж и стол. На полу бирюзовая лента.':
    s.scene==='city'?'Слева красный почтовый трамвай, впереди башня, справа почтальон с письмом, за ним над каналом мотылёк. За спиной двери вокзала.':
    'Слева лавка писем, впереди таможня, справа обратный поезд.';
  const nav=s=>garden(s)?Garden.neighbors(s.garden).map(z=>btn('g go '+z,'↗ '+Garden.zones[z])).join(''):
    ({room:['reverse','signal','toys','exit'],city:['bridge','tram','tower','station'],market:['stall','platform']})[s.scene]
    .map(k=>btn('view '+(k===s.view?Quest.views[s.scene][0]:k),names[k===s.view?Quest.views[s.scene][0]:k])).join('');
  function extra(s){
    const id=Quest.available(s);
    if(!id)return '';
    const {title}=MathQuests.scenes.find(row=>row.sceneId===id);
    const win=Quest.reward(s);
    return row(btn('puzzle '+id,(win?'✦ ':s.puzzles[id]?'Продолжить · ':'◇ ')+title,win?'chosen':''),
      win?btn('practice '+id,'Ещё раз · без записи'):'')+
      (win?note(win.change):'');
  }
  function hud(s,problem){
    if(s.scene==='beyond')return Folio.hud(s,problem);
    const text=!!problem||s.text;
    const place=garden(s)?Garden.zones[s.garden.zone]:labels[s.scene];
    const intro=!garden(s)&&s.scene!=='room'&&s.line<2;
    const tools=btn('menu notes','✧ <span>Записи</span>','tool','aria-label="Записи"')+
      btn('menu hint','?','round','aria-label="Подсказка"')+btn('menu settings','⚙','round','aria-label="Настройки"');
    const header='<header><div class="brand">'+cap(s.scene==='room'?Folio.date(s):garden(s)?labels.garden:Folio.date(s).slice(-5)+' · Ночная линия')+
      '<h1>'+place+'</h1></div><nav>'+tools+'</nav></header>';
    const top=text?'<section class="list">'+(problem?note(problem):cap('Текстовая сцена'))+p(desc(s))+p(garden(s)?Garden.sceneLine(s.garden):goal(s),'gold')+items(s)+extra(s)+'</section>':'';
    let footer;
    if(intro){
      const [tag,line,body]=lines[s.scene][s.line];
      footer='<section class="intro">'+cap(tag)+words(line)+p(body)+row(main('line',s.line?'Осмотреться':'Дальше'),s.line?'':btn('dismiss','Пропустить'))+'</section>';
    }else{
      const brief=garden(s)?Garden.sceneLine(s.garden):goal(s);
      const onward=garden(s)&&s.garden.complete?main('beyond',s.passage?'К билету':'В Дюны эха'):'';
      footer=(!text&&brief?p(brief,'cue'):'')+
        '<nav class="dock" aria-label="Перемещение">'+main('menu items','Осмотреть')+nav(s)+onward+btn('menu map',garden(s)?'Карта':'Куда идти')+'</nav>';
    }
    return '<div class="hud'+(text?' textual':'')+'">'+header+top+'<footer>'+footer+'</footer></div>';
  }

  const tape=()=>'<div class="tape" role="img" aria-label="От стола к ковру один, затем два, затем рядом три слева и четыре справа."><b>3</b><b>4</b><b>2</b><b>1</b></div>'+cap('Со стороны стола');
  const rhythm=()=>p('● Короткий　 ·　 ●● Аккорд　 ·　 ━ Долгий','gold')+btn('listen','Повторить гудки');
  const schedule='Короткий забирает ближайший к столу ряд. В два голоса зовут целый парный ряд. Долгий достаётся оставшемуся.';
  const route='Сначала Луна, потом Звезда, в конце Кольцо. За каждое светлое окно своей башни станция ждёт одну вспышку.';
  const towerNames=['○ Кольцо','☾ Луна','✧ Звезда'];
  const windows=[1,3,2];
  const manifest='Чай ждут на втором перроне. Письмо — на последнем по номеру. Шарф едет в одном ряду с письмом. На месте адреса пирога — жирное пятно.';
  function castle(s){
    const lit=i=>!!(s.lights&(1<<i));
    return p(s.hour?'Окна в пяти башнях погасли. На трёх крышах медные знаки. На воротах мелким почерком выведено «Первый рейс в полночь».':
      s.lights===7?'Три станции проснулись. Число окон я запомню.': 'Каждый знак переключает свет в своей башне и у ближайших соседей со знаками. Нужно зажечь все три.')+
      '<div class="thirds">'+iter(3,i=>btn('light '+i,towerNames[i]+'<strong>'+(lit(i)?'▮'.repeat(windows[i]):'—')+'</strong>',
        lit(i)?'lit':'','aria-label="'+towerNames[i]+(lit(i)?', окон '+windows[i]:', темно')+'" '+(s.hour||s.lights===7?'disabled':'')))+'</div>'+
      (s.sent?note('В двух остальных башнях тают снежинки. Из одной торчит кончик шарфа.'):'')+
      row(s.hour?obj('clock'):s.lights===7?obj('train'):'',btn('menu notes','Записи'));
  }
  function train(s){
    if(s.tuned)return words(s.keeper?'«Билет при тебе? Хорошо. Я в прошлый раз вместо него проверил закладку».':
      '«Вижу тебя! Не наступи на дома. Они у нас с пылинку».')+p('Вместо отражения в фаре качается медный фонарь.')+
      row(main('dive',s.keeper?'Снова на пристань':'Войти в арку'),s.keeper?btn('ride','На Снежный торг'):letter(s));
    if(!s.ice||!s.floor||!s.book)return words('Под колёсами что-то шуршит. Четыре билета, три гудка. Двум пассажирам разрешили ехать вместе.')+
      note('Сначала разберусь в тени, найду разметку и расписание.')+row(...['ice','floor','book'].filter(k=>!s[k]).map(k=>obj(k)));
    if(!s.routed){
      const types=['—','Короткий','Аккорд','Долгий'];
      return p('Нажимай на билеты, чтобы назначить каждому пассажиру гудок. Пассажиры стоят на тех же местах, что цифры на полу.')+
        '<div class="pairs">'+iter(4,i=>btn('board '+i,'Билет '+(i+1)+'<strong>'+types[s.boarding[i]]+'</strong>'))+'</div>'+
        row(main('couple','Проверить посадку'),btn('menu notes','Улики'));
    }
    if(!Quest.ready(s))return words('Колёса дрогнули. Теперь нужен ответ светом. Башни ещё не готовы.')+row(s.hour?obj('clock'):obj('castle'));
    return words('Три остановки. Три группы вспышек. В каком порядке отвечать?')+
      '<div class="thirds">'+iter(3,i=>'<div>'+cap('Группа '+(i+1))+
        btn('wheel '+i+'+',s.wheels[i],'wheel','aria-label="Группа '+(i+1)+', вспышек '+s.wheels[i]+'. Прибавить"')+
        btn('wheel '+i+'-','−','wide','aria-label="Убавить в группе '+(i+1)+'"')+'</div>')+'</div>'+
      row(btn('swap 0','1 ⇄ 2'),btn('swap 1','2 ⇄ 3'),btn('menu notes','Записи'))+
      row(main('send','Ответить светом'))+note('Коснись числа или проведи по нему вверх или вниз. Стрелки меняют группы местами.');
  }
  function ticket(s){
    return cap('Билет № 0001　·　Два места у окна')+words('Медная пристань → Сад забытых имён')+
      p(s.keeper==='silk'?'Шёлк прячет огонёк в нить. Она тянется до самой башни. На перроне остывают два стакана чая.':'Первый звонок Девятого впервые за три года звучит до конца. У дверей вагона остывают два стакана чая.')+
      note('На обороте — мой почерк. «На следующей станции не верь моему голосу».')+
      row(main('garden',s.garden?'Продолжить в саду':'В Сад забытых имён'),btn('home','Вернуться в комнату'));
  }
  const memory=[
    ['Шёлк','«Вор, да? Пусть так. Когда часовщик возвращает вчерашний день, всё начинается с первого огонька. Я его выдернул. Только поэтому мы с тобой сейчас разговариваем».','Открыть кокон'],
    ['Первая память города','На кухонном столе мальчик ставит на рельсы первый трамвай. «Когда научишься ездить один, куплю билет и поеду с тобой». Внутри вагона загорается крошечная лампа.','Прислушаться'],
    ['Девятый','«Так вот почему я всегда оставляю ему место у окна. Он обещал поехать со мной. Отнесёшь ему второй билет?»','Взять билеты'],
    ['Шёлк','«Спрячем память там, где стрелки до неё не дотянутся. Где ей будет лучше?»']
  ];
  const crystalPrice=s=>Crystals.price+' 💎 · у меня '+Crystals.balance(s.crystals)+' 💎';
  function assistance(s){
    const paid=Crystals.paid(s),ready=Crystals.prepared(s);
    const hint=btn('menu hint','Бесплатная подсказка','crystal');
    if(paid)return (ready?words('«Я развернул почти все стрелки. Ника, поверни нижнюю правую плитку № 9 один раз. Без тебя я с места не сдвинусь!»'):'')+
      note('Помощь оплачена · '+crystalPrice(s))+
      row(ready?'':btn('crystal rebuild','Снова расставить бесплатно','crystal'),hint);
    return row(btn('menu assist','Девятый, помоги · '+crystalPrice(s),'crystal pay',Crystals.canHelp(s)?'':'disabled'),hint)+
      (ready?note('Остался один поворот. Кристаллы не нужны.'):Crystals.canHelp(s)?'':
        note('Кристаллов не хватает. В подсказках есть все шаги.'));
  }
  const rails=s=>{
    const {path,solved}=Quest.trace(s.rails);
    if(solved)return words('«Вот и конечная! Я раньше боялся этого слова. Тут мне всегда стирали память».')+
      row(s.read?obj('moth','К Шёлку'):obj('tower','Взять письмо'));
    const direction=['вверх','вправо','вниз','влево'];
    const glyph={3:'┗',6:'┏',12:'┓',9:'┛',5:'┃',10:'━'};
    const last=Crystals.paid(s)&&Crystals.prepared(s);
    return assistance(s)+(last?'':p('Поворачивай рельсы. Соедини вход слева вверху с выходом справа внизу через все девять плиток.'))+
      '<div class="railbox">'+cap('Вход →')+'<div class="thirds">'+s.rails.map((mask,i)=>{
        const status=direction.filter((_,k)=>mask&(1<<k)).join(' и '),on=path.includes(i);
        const marked=last&&i===8;
        return btn('turn '+i,glyph[mask]+(s.text?'<small>'+status+'</small>':'')+(marked?'<small>№ 9 · Ход</small>':''),
          'rail'+(on?' lit':'')+(marked?' last-turn':''),
          'aria-label="Плитка '+(i+1)+', '+status+(on?', под током':'')+(marked?', последний ход':'')+'. Повернуть"');
      }).join('')+'</div>'+cap('→ Выход')+'</div>'+
      note(last?'Свет дошёл до последней плитки. Выход справа ещё закрыт.':'Свет на '+path.length+' из 9'+(path.length?'　·　'+path.map(i=>i+1).join(' → '):''))+btn('rewire','Вернуть плитки');
  };
  function customs(s){
    if(s.sent)return words('«Заходи». Сугроб держит слово двумя варежками. «Это мне? Я думал, контрабанда».')+
      note('В лавке открыли форточку. Сугроб занял два места у окна. На втором лежит его шапка.')+obj('platform');
    const goods={tea:'Чай',scarf:'Шарф',pie:'Пирог',letter:'Письмо'},slot=i=>goods[s.parcels[i]]||'…';
    return words('«Перроны как клетки на полу. Отправляй посылки по гудкам. Если пирог доедет целым, я выпишу тебе медаль. Если нет, вилку».')+
      p('● '+slot(0)+'　 ●● '+slot(1)+' + '+slot(2)+'　 ━ '+slot(3),'gold')+
      row(...Object.keys(goods).filter(k=>!s.parcels.includes(k)).map(k=>btn('load '+k,goods[k])))+
      row(s.parcels.length?btn('undo','Шаг назад'):'',s.manifest?s.parcels.length===4?main('deliver','Отправить'):'':obj('post','За накладной'),btn('menu notes','Схема и улики'));
  }
  function object(s){
    const solved=Quest.trace(s.rails).solved;
    const k=s.focus;
    const views={
      ice:()=>words('Шесть лучей из мишуры. А седьмой есть только у тени. Она загибается над рельсами аркой.')+
        p('От стола к ковру по шпалам бежит серебряная дорожка. Сначала одна искра, потом две одновременно, потом длинная полоса.')+
        rhythm()+row(obj('floor','Проследить путь'),obj('radio','К наушникам')),
      floor:()=>tape()+p('Клетки похожи на перроны. Колёсики пересекли два ряда поодиночке и в последнем раздвоились.')+row(obj('book'),obj('train')),
      book:()=>cap('Ночной рейс　·　посадка')+p(schedule)+cap('Ответ со станций')+p(route)+
        note('На полях мелко «В полночь проснутся башни. Часы в комнате можешь не трогать. У поезда свои».')+row(obj('clock'),obj('train'),letter(s)),
      clock:()=>words(s.hour?'Огонёк на '+s.hour+'.':Folio.date(s).startsWith('1 января')?'Наконец оба циферблата показывают полночь.':'Двенадцать. А в комнате всё ещё 23:59.')+
        (s.keeper?note('Кролик оставил под циферблатом карманную обсерваторию. «У меня звёзды в очереди. Никак до пятой станции не доедут».')+extra(s)+(Quest.reward(s)?btn('view stars','Отыскать Кота на потолке'):''):'')+
        (s.hour?p('Нужно перевести будильник трамвая на 12. Один ключ сдвигает стрелку на пять часов вперёд, другой на два назад.')+
        row(btn('wind 5','↻　+5 ч'),btn('wind -2','↺　−2 ч')):p('Из замка донёсся звон. В двух башнях зажглись окна.')+obj('castle')),
      radio:()=>words(s.keeper?(s.sent?'«Сугроб просит добавки. Я про пирог. И немножко про приглашение».':'«Снежная почта конфискует тёплые слова. По-моему, кому-то холодно».'):
        '«Я начальник тишины. Отвечаю за паузы между гудками. Слушай, по-моему, в одной кто-то живёт».')+
        rhythm()+note('«Аккорд — два голоса разом. Тому, кто говорит из завтра, приходится дышать между ними».')+
        row(s.keeper?main('ride','На Снежный торг'):obj('ice'),obj('train')),
      castle:()=>castle(s),train:()=>train(s),
      door:()=>words(s.keeper?'За дверью звенит станционный колокол. В коридор теперь поместилась вся пристань.':'За дверью слышно, как кто-то снова и снова ставит чашку на стол. Время остановилось и там.')+
        row(s.keeper?obj('train','К поезду на пристань'):obj('train'),btn('view entrance','Вернуться к порогу')),
      gate:()=>s.keeper?ticket(s):p('За дверями — моя комната. На ручке висит пустой компостер. Нужен билет Девятого.')+row(obj('tram'),obj('moth')),
      ferryman:()=>cap('У паромного каната')+words(s.keeper?
        '«Сверху просили отправить пустую посылку. А она тяжёлая. Догадываешься? Там все слова, которые он не успел сказать».':
        solved?'«Вон он, Девятый, у башни! А мне теперь что поднимать, кроме настроения?»':
        '«Поднимаю посылку, опускаю посылку. С той стороны кричат, что мост цел. Глянь, в какую сторону у меня рельсы смотрят!»')+
        p(Quest.reward(s)?'С крыльца слышно «Варежка!» Канат смеётся. «Хватит! Я уже разучился мёрзнуть».':
          'Мята кричит из чайной «Подними Фитилю фонарь!» — «Поднял бы. У него в мешке одни булыжники».')+
        row(obj('courier','Что в мешке?'),obj('tea'),obj('tram')),
      tea:()=>words(s.sent?'«Сугроб прислал открытку. После слова “заходи” поставил сугроб восклицательных знаков».':
        s.keeper?'«Проездной на двоих? Тот, кто всё время опаздывает, пьёт с лимоном. Не забудь».':
        '«Я налила две чашки. Одну трамваю, вторую тому, кто обещал с ним поехать. С тех пор научилась заваривать на вчерашней воде».')+
        p(Quest.reward(s)?'На чайнике пара вязаных варежек. Под ними наконец-то закипает вода.':
          '«У почтальона тяжёлая ноша. Почини мост, потом спроси его про парные огни».')+
        row(obj('ferryman','Окликнуть Каната'),obj('courier'),obj('tram')),
      courier:()=>words(Quest.reward(s)?'«Варежка! Моё первое тёплое слово. Будь добра, скажи его ещё раз. У меня две лапы».':
        solved?'«Девятый проехал. Теперь бы фонари зажечь. В мешке два вида колокольчиков. И камни. Это на случай, если письмо захочет улететь».':
        '«Срочная почта! Третий год везу письмо через мост. Не подскажешь, когда у вас кончается слово “срочно”?»')+
        (solved?extra(s):row(obj('tram','Посмотреть пути'))),
      tram:()=>(s.keeper?ticket(s):rails(s))+extra(s),
      tower:()=>cap('Письмо часовщика　·　без даты')+words('«Девятый, ты уже умеешь ездить без меня. Завтра тебя отправят на дальнюю линию. Я собрал тебе чемодан, дошёл до перрона и…')+
        p('Снова перевёл стрелки. Всего на день назад. Хотел ещё раз позавтракать с тобой».')+
        note('Под письмом пачка точно таких же. На нижнем конверте вышито «Тысяча девяносто пять завтраков».')+row(solved?obj('moth'):obj('tram')),
      moth:()=>{
        if(s.keeper)return ticket(s);
        if(!solved)return words('«Не подходи. Я его не отдам». На нитке под крыльями дрожит крошечная искра. Между нами разведён мост.')+obj('tram','К Девятому');
        if(!s.read)return words('«Сначала прочти письмо. Я больше не хочу врать за него».')+obj('tower');
        const [who,what,next]=memory[s.memory];
        return cap(who)+words(what)+(next?main('remember',next):note('Этот выбор останется на билете.')+row(main('keep bell','В звонке Девятого'),btn('keep silk','В нити Шёлка')));
      },
      customs:()=>customs(s),
      post:()=>cap('Накладная')+words(s.sent?'Фитиль шепчет «На перроне ждут билеты для одной очень плоской пассажирки».':'Фитиль машет накладной. «Сугроб, распишись!» — «У меня почерк тает. Давай я поставлю отпечаток морковки».')+p(manifest)+note(s.sent?'На двери мелом «Сугроб дома».':'«Как увижу его, кричу “Заходи!”. На границе слово отбирают».')+row(obj('customs'),obj('platform')),
      platform:()=>words(Quest.reward(s)?'«Тень умчалась! Оставила две крошки и целый закат. Дёрни за звонок, и я вытяну тебя домой за гудок».':
        '«Кролик на связи. Слышишь звонок у рельсов? Он всегда ведёт домой. Даже если поезд отправится без тебя».')+
        (s.sent?note('Фитиль развернул расписание. «Проверь, всё ли на месте. Только не штампуй дважды, мне за каждый билет ставят по печати на лоб».')+extra(s):'')+
        row(main('home','Позвонить домой'),obj('customs'))
    };
    return panel(labels[k],Folio.signal(s,k)+views[k]());
  }


  function pathTo(start,goal,steps){
    const todo=[[start,[]]], seen=new Set();
    while(todo.length){
      const [x,path]=todo.shift();
      if(x===goal)return path.join(' → ');
      if(!seen.has(x)){
        seen.add(x);
        for(const [next,key] of steps(x))todo.push([next,path.concat(key)]);
      }
    }
  }
  function hint(s,level){
    if(s.garden?.complete&&['room','city'].includes(s.scene))return words(goal(s))+Folio.ticket(s);
    if(garden(s))return Instruments.hint(s.garden,level)+Folio.ticket(s);
    const task=s.focus==='clock'&&s.hour?'clock':s.focus==='castle'&&!s.hour&&s.lights!==7?'castle':Quest.task(s);
    const dest=({boarding:'train',dive:'train',end:'moth',home:'radio'})[task]||task;
    const steps={
      ice:['Тень лежит над игрушечной кухней. Посмотри, откуда она падает.','Осмотри серебряную снежинку на стеллаже.'],
      floor:['Серебряная дорожка заканчивается рядом с ковром.','Осмотри клетки со стороны стола.'],
      book:['Найди тетрадь рядом с красным будильником.'],
      boarding:['Номер на билете соответствует клетке. В записях остались подсказки из тетради и тени.',
        'Посмотри, какие две клетки делят ряд. Их заберёт один и тот же гудок.',
        'Билету 1 назначь короткий, билету 2 долгий, билетам 3 и 4 аккорд. Проверь посадку.'],
      clock:['После 12 стрелка возвращается к 1.','С нечётного часа перейди на чётный. Затем шагай назад по два.',
        'Отсюда можно так — '+pathTo(s.hour,0,x=>[[(x+5)%12,'+5'],[(x+10)%12,'−2']])],
      castle:['Средний знак меняет все три башни. Крайний задевает только одну соседнюю.',
        'Дважды нажать на одну башню — всё равно что ни разу.',
        'Сейчас подойдёт такой порядок — '+pathTo(s.lights,7,x=>[3,7,6].map((m,i)=>[m^x,towerNames[i]]))],
      train:['Сопоставь маршрут из тетради с окнами замка.','Первой едет Луна. Посмотри, сколько у неё окон.',
        'Для Луны, Звезды и Кольца выставь 3, 2, 1. Ответь светом.'],
      dive:['Открой красный поезд и войди в арку.'],
      tram:['Начни с верхней левой плитки. Дорога должна пройти через все девять.','Весь средний ряд идёт вертикально.',
        'От входа вниз, вниз, вправо, вверх, вверх, вправо, вниз, вниз. Выход направо.',
        'Нажми «Вернуть плитки». Считай слева направо, сверху вниз. Нажимай по порядку 1, 1, 2, 2, 2, 3, 3, 3, 4, 5, 6, 7, 7, 7, 8, 9.'],
      tower:['В часах над каналом торчит конверт.'],moth:['Подойди к мотыльку справа от башни.','Отдай свет звонку или нити. Оба сохранят память.'],
      end:['Открой билет у Шёлка. Можно идти в сад или вернуться в комнату.'],
      radio:['Осмотри кролика в наушниках. Он поймал сигнал с торга.'],home:['Через поезд можно вернуться на пристань и продолжить в саду.'],
      post:['Накладная лежит в лавке слева.'],platform:['Поезд справа довезёт до дома.'],
      customs:['Сопоставь перроны из накладной с клетками на полу.','У письма есть ровно один сосед. На первом перроне остаётся посылка с пятном.',
        'Пирог, шарф с письмом, чай. Средние две посылки можно поменять местами.']
    }[task];
    return words(objective[task])+steps.slice(0,level+1).map(t=>p(t)).join('')+
      row(level+1<steps.length?btn('hint',level+2===steps.length?'Показать решение':'Ещё подсказка'):'',obj(dest));
  }
  const settings=(s,backup)=>row(...[['sound','Звук',s.sound],['motion','Меньше движения',s.motion==='reduced'],['text','Текстовая сцена',s.text]].map(([k,t,on])=>
    btn(k,t+' · '+(on?'вкл':'выкл'),on?'chosen':'','aria-pressed="'+on+'"')))+
    row(btn('skin',s.skin==='moon'?'Свет · лунный':'Свет · вечерний','chosen'))+
    note('Системное ограничение движения действует всегда. Мелодии можно прочесть по знакам.')+
    row(btn('menu controls','Как играть'))+cap('Сохранение на устройстве')+
    p('Прогресс записывается после действий. При очистке браузера данные могут исчезнуть. Скачай копию, чтобы перенести игру.')+
    row(btn('export','Скачать сохранение'),btn('import','Загрузить файл'),backup?btn('backup','Предыдущий шаг'):'')+
    row(btn('menu reset','Начать заново'),main('close','Готово'));
  function menu(s,key,level,backup,preview){
    if(key==='search'){
      // Index the places, clues and conversations already available on this ticket.
      const pages=[];
      const add=(name,body)=>pages.push('<article data-entry>'+cap(name)+body+'</article>');
      add('Сейчас',words(goal(s))+row(btn('menu map','Карта'),btn('menu items','Осмотреть')));
      if(s.ice)add('Снежинка · гудки',rhythm());
      if(s.floor)add('Классики · перроны',tape());
      if(s.book)add('Тетрадь · расписание',p(schedule)+p(route));
      if(s.read)add('Из башни',p('Часовщик повторяет последний день перед отъездом Девятого.'));
      if(s.keeper)add('Первый огонёк',p(s.keeper==='silk'?'В нити Шёлка.':'В звонке Девятого.'));
      if(s.manifest)add('Лавка писем · накладная',p(manifest));
      for(const meta of MathQuests.scenes){
        const r=Quest.reward(s,meta.sceneId);
        if(r)add(r.title,p(r.change));
      }
      if(s.garden){
        const g=s.garden;
        for(const z of g.visited)add(Garden.zones[z],p(Garden.describe({...g,zone:z}))+
          (garden(s)&&z!==g.zone?btn('g map '+z,'На настил'):''));
        for(const [k,done] of Object.entries(g.done))if(done)add(Garden.locks[k],p(Garden.response[k]));
      }
      if(s.passage){
        const t=s.passage;
        for(const z of t.visited)add(Passage.zones[z],p(Libretto.cue({...t,zone:z}))+
          (s.scene==='beyond'&&z!==t.zone?btn('late map '+z,'По билету'):''));
        for(const doc of t.read)add(Libretto.title(doc),Folio.paper(doc,true));
        for(const [k,done] of Object.entries(t.done))if(done)add(Libretto.title(k),p(Libretto.wins[k]));
      }
      return panel('Поиск по записям','<input id="find" type="search" autocomplete="off" placeholder="Имя, место, находка…" aria-label="Поиск по записям">'+
        '<small id="found" role="status">Всего записей · '+pages.length+'</small>'+pages.join(''));
    }
    const late=Folio.menu(s,key,level);
    if(late)return late;
    switch(key){
      case 'letter':return panel('Письмо у окна',Crystals.pending(s)?
        cap('Необязательно · награда 2 кристалла')+words('«Ника, куда отнести письмо Кролика? Снег размыл адрес!»')+
        p('К конверту прилипла серебряная нитка. Такая же мишура свисает с подоконника.')+
        row(btn('crystal books','К книжной полке','crystal'),btn('crystal train','К поезду','crystal'),btn('crystal window','Под окно','crystal'))+
        btn('back','Отложить','crystal'):
        words('«Как раз вовремя! Это приглашение на чай. Держи два кристалла за доставку!»')+
        p('Письмо у Кролика · у меня '+Crystals.balance(s.crystals)+' 💎','gold')+main('back','Вернуться'));
      case 'assist':return panel('Помощь Девятого',
        words('«Я поставлю стрелки по местам, а ты повернёшь последнюю. Договорились?»')+
        p('Девятый переставит плитки. Кристаллы спишутся сразу, вернуть их нельзя.')+
        btn('back','Не сейчас','crystal')+
        btn('crystal pay','Потратить '+crystalPrice(s),'crystal pay',Crystals.canHelp(s)?'':'disabled'));
      case 'items':return panel(labels.items,p(desc(s))+items(s)+extra(s)+(garden(s)?row(btn('leave','К билету на пристани')):'')+row(btn('menu map','Куда пойти'),btn('menu controls','Управление')));
      case 'map':return panel(labels.map,Folio.ticket(s)+spots(s)+(garden(s)?Instruments.map(s.garden):'')+items(s));
      case 'controls':return panel(labels.controls,p('Веди левый круг для ходьбы. Другим пальцем поворачивай вид. Коснись пола, чтобы подойти, или выбери место внизу. Касайся предметов и огоньков на них.')+
        p('До поездки открой «Осмотреть» → «Письмо у окна». За доставку Кролик один раз даст 2 кристалла. На мосту за них можно попросить Девятого расставить рельсы. Последний поворот за тобой. Подсказки до полного решения бесплатны.')+
        p('«Осмотреть» открывает список. Стрелки поворачивают камеру, W, A, S, D двигают, Tab и Enter выбирают, Escape возвращает. Масштаб страницы можно менять двумя пальцами.')+
        note('Последняя минута не закончится, пока ты решаешь загадки.')+btn('menu items','Осмотреть'));
      case 'notes':return panel(labels.notes,btn('menu search','Найти в записях')+words(goal(s))+Folio.ticket(s)+['city.bells','garden.voices','room.loop','market.tickets'].map(id=>Quest.reward(s,id)).filter(Boolean)
        .map(r=>cap(r.title)+p(r.change)).join('')+(garden(s)?Instruments.notes(s.garden):
        (s.ice?cap('В тени')+rhythm():'')+(s.floor?tape():'')+(s.book?p(schedule)+p(route):'')+
        (s.lights===7?p('Кольцо — одно окно. Луна — три. Звезда — два.'):'')+
        (s.read?p('Часовщик повторяет последний день перед отъездом Девятого.'):'')+
        (s.keeper?p('Первый огонёк хранится '+(s.keeper==='silk'?'в нити Шёлка.':'в звонке Девятого.')):'')+
        (s.manifest?cap('Накладная')+p(manifest):'')+row(btn('menu replay','Повторить разговор')))+items(s));
      case 'replay':return panel(labels.replay,lines[s.scene].map(([a,b,c])=>cap(a)+words(b)+p(c)).join(''));
      case 'hint':return panel(labels.hint,hint(s,level));
      case 'settings':return panel(labels.settings,settings(s,backup));
      case 'reset':return panel(labels.reset,p('Заменить прогресс всей поездки, включая собранные финалы? Настройки останутся.')+row(btn('menu settings','Отмена'),main('reset','Сбросить прогресс')));
      case 'restore':return panel(labels.restore,cap(labels[preview.scene])+p(goal(preview))+note('Текущий прогресс и настройки заменятся данными копии.')+row(btn('menu settings','Отмена'),main('restore','Загрузить')));
    }
  }
  globalThis.UI={extra,labels,btn,main,row,p,note,words,cap,iter,panel,places,title,hud,object,menu};
})();

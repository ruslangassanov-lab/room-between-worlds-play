// HTML instruments over the live world. No scene image or sound is needed to solve them.
(() => {
'use strict';
const P=Passage,L=Libretto,{btn,main,p,note,cap,words,row,panel,iter}=UI;
const b=(cmd,t,cls='',attrs='')=>btn('late '+cmd,t,cls,attrs);
const move=(n,t,cls='',a='')=>b('move '+n,t,cls,a?'aria-label="'+a+'"':'');
const gold=t=>p(t,'gold'),help=()=>btn('menu notes','Записи');
const addr=(n,w=5)=>'АБВГДЕ'[n%w]+(1+Math.floor(n/w));
const grid=(w,t)=>'<div class="scroll"><div class="folio grid'+w+'">'+t+'</div></div>';
const cell=(t,cls='')=>'<span class="'+cls+'">'+t+'</span>';
const arrow=['↑','→','↓','←'],calls=['Капля','Свист','Чих'];
const times=['Лист','Соль','Пых','Клин','Мел'];
const clues={
  survey:['Как меняется путь, если отойти на клетку вниз от обоих ушей?','Сначала сравни два числа одного звука. Разница зависит только от того, насколько точка левее или правее центра.','Сложи показания, убери четыре горизонтальных шага. Каждая строка вниз даёт ещё четыре доли в сумме.'],
  relay:['Что меняется при добавлении петли? Посмотри на разницу двух приходов.','Глашатаю на мост надо прийти раньше площади на две доли. Поищи развилку с этой разницей.','Петли не меняют разницы. Когда каждая развилка на месте, дотяни первые числа до общей доли аккорда.'],
  press:['Начни с мест у штифтов, куда трудно завести длинную сторону.','Попробуй положить перекладину Т под соседними штифтами. Нижняя ножка уйдёт между краем и одиноким штифтом.','Верх слева принимает длинную сторону первого осколка. Если в рамке слева сверху пусто, клеймо всё равно ставят в угол рамки.'],
  cross:['За двоих платишь один раз. Кому особенно выгодно идти вместе?','Сначала попробуй оставить быстрого на том берегу, чтобы он вернул фонарь после перехода медленных.','Самая быстрая пара умеет работать с разных сторон. До переправы двух медленных передай фонарь назад с Листом.'],
  kite:['Скалы останавливают кита с любой стороны. Ищи точку перед звездой, а не только саму звезду.','Чтобы попасть наверх слева, придётся подняться из середины. Крайний левый столбец перекрыт.','Сначала оттолкнись вправо от нижнего левого угла, затем вверх. Вернись к левому краю выше первой преграды.'],
  case:['Свидетели путаются. У западного уха верят только счётчику.','Сначала исключи один дом по времени свиста. Среди оставшихся проверь обе версии отдельно.','Если свистела Соль, сколько человек сказали правду? Помни, что Мел тоже мог говорить правду.'],
  lights:['Начни с фонаря, которому нужно пять концов. Сколько соседей у него есть?','Ему обязательно понадобится горизонтальный провод через центр. Что теперь запрещено?','Два дома с единицей нельзя соединить друг с другом. У них не останется выхода в остальную сеть.'],
  sight:['Представь, что смотришь на улицу с края с единицей. Что стоит ближе всего?','Расставь четвёрки, начиная от единиц. Проверь, где ещё четвёрка обязана стоять по правилам строк и столбцов.','Слева в третьем ряду скрыты все башни, кроме одной. В первой строке четвёрка стоит прямо под верхней единицей.'],
  registry:['Около каждого номера живут и имя, и вещь. Перечитай все три записи в тетради.','Сначала расставь тень, соль и узел. Какие два места на расстоянии двух ещё свободны?','Когда нашлась чашка, ищи её владельца. Соседка слева указана в листке из переулка.'],
  sort:['Временное хранение разрешено даже в чужом ящике. Цель написана над каждым.','Сначала освободи один из трёх ящиков. Смотри, что должно лечь на дно.','Не бойся полностью перенести столбик наверх ногами. Карман вмещает столько же, сколько ящик.'],
  film:['Смотри на насечки по краям, одно и то же клеймо должно встретиться дважды.','Начни от круглого отверстия. Если оно справа, возьми обратную сторону этой полосы.','После пустого круга идёт знакомый убывающий счёт. Дальше ищи чашку.'],
  cat:['Поворот дважды ничего не меняет. Порядок тоже не важен.','Подбери первую строку, потом чини тёмные окна в ней, касаясь прямо под ними. Повтори для второй.','Перебирай только верхний ряд. Начни с двух углов без среднего окна и дальше спускайся вниз.'],
  post:['Конверт остался в щели переулка. Что написано на нём?','В записке пять строк после надписи про начала.','Прочти только первую букву каждой строки, даже если строка начинается с продолжения фразы.'],
  seed:['Чьим голосом обратиться к тому, кто когда-то сдал имя? Ищи первый огонёк и карточку чашки.','Мороз оставил на семени хвою. В записях есть дерево, которому она принадлежит, и его голос.','Зови человека по имени с чашки. Возьми свой первый огонёк с билета и голос Инея.'],
  wire:['Перечитай осколок минуты и печать. Приход слова и приход ответа измеряются от одного нуля.','Первая жила включает путь от огонька. Обратная начинается в момент прибытия и включает право ответа.','Дотяни вызов до четвёртой доли. Для пути обратно остаётся три доли, одна или две уйдут на печать.'],
  point:['Перед отправкой можно взглянуть, куда лягут рельсы, и отменить пробу.','Чем ответ отличается от моего приказа? В саду дорога появлялась только после отклика.','Осмотри семя и обратную жилу, вспомни первый свет. Если слышны оба голоса, попробуй дать времени идти вперёд.']
};
function paper(k,gloss=false){
  const [,sub,t,en,ru]=L.papers[k];
  return cap(sub)+t.split('\n').map(v=>p(v)).join('')+(gloss?
    '<details class="gloss"><summary><span lang="en">'+en+'</span> · перевод</summary>'+note(ru)+'</details>':'');
}
function survey(a){
  return p('Отметь три колодца в порядке звуков. Верхний ряд у обоих ушей. Вдоль строки одна доля, по столбцу две.')+
    grid(5,iter(25,i=>move(i,a.includes(i)?'①②③'[a.indexOf(i)]:addr(i),a.includes(i)?'lit':'',addr(i)+(a.includes(i)?', '+calls[a.indexOf(i)]:''))))+
    cap('Запад / восток · замеры')+iter(3,i=>note(calls[i]+'　'+P.gauges.map(r=>r[i]).join(' / ')+'　'+(i<a.length?'→ '+addr(a[i]):'…')));
}
function relay(a){
  const times=P.relay(a);
  return p('Одновременный старт. Поверни развилки и добавь петли перед ними. С = 1, П = 2. Левая ветвь на площадь, правая на мост.')+
    iter(3,i=>cap(['Глашатай','Пекарь','Ветер'][i]+' · нужно 7 / '+P.second[i])+
      row(move(2*i,'↻ '+P.forks[a[2*i]].join(' / ')),move(2*i+1,'Петли +'+a[2*i+1]),gold('→ '+times[i].join(' / '))));
}
const smallShape=(i,r)=>{
  const points=P.shape(i,r);
  return '<span class="tile" aria-hidden="true">'+iter(9,j=>'<i class="'+(points.some(([x,y])=>x+3*y===j)?'ink':'')+'"></i>')+'</span>';
};
function press(a){
  const [i,r]=a,c=P.mould(a);
  return note('Выбери форму, поверни и отметь угол её рамки на поле. Штифты × остаются пустыми. Можно переставлять.')+
    grid(5,iter(5,j=>move(j+27,smallShape(j,i===j?r:0)+(j+1),i===j?'lit':a[j+2]>=0?'chosen':'','Форма '+(j+1)+', клетки в рамке '+P.shape(j,i===j?r:0).map(([x,y])=>addr(x+3*y,3)).join(', '))))+
    row(move(25,'↻ '+(r*90)+'°'),move(26,'Поднять '+(i+1)))+
    grid(5,c.map((v,n)=>move(n,v<0?'×':v||'·',v===i+1?'lit':v?'placed':'',addr(n)+(v<0?', штифт':v?', форма '+v:', пусто'))).join(''));
}
function cross(a){
  const {bank,time,far}=P.crossing(a),name=i=>times[i]+' '+P.costs[i];
  const shore=side=>times.map((_,j)=>j).filter(j=>!!(bank>>j&1)===side);
  const here=shore(far);
  return p('У фонаря 23 доли дыхания. Несут один или двое, тратят столько, сколько нужно более медленному. Пустой фонарь не вернётся. Переправь всех.')+
    cap('Осталось '+(23-time)+' · '+(far?'← назад':'туда →'))+
    note('Здесь　'+shore(false).map(name).join(' · '))+note('Там　'+shore(true).map(name).join(' · '))+
    row(...here.flatMap((i,n)=>here.slice(n).map(j=>move((1<<i)|(1<<j),name(i)+(i===j?'':' + '+name(j))))))+
    note('Расход　'+(a.map(mask=>Math.max(...P.costs.filter((_,i)=>mask>>i&1))).join(' + ')||'—'));
}
function kite(a){
  const {at,seen}=P.flight(a);
  return words('«В море я не умею. В небе, может, получится?»')+p('Лети до скалы × или края. Собери три звезды на лету и остановись у причала ⚑.')+
    grid(6,iter(36,i=>cell(i===at?'◆':P.cliffs.includes(i)?'×':i===5?'⚑':P.stars.includes(i)&&!(seen>>P.stars.indexOf(i)&1)?'✧':'·',i===at?'lit':'')))+
    row(...arrow.map((t,i)=>move(i,t,'', ['Вверх','Вправо','Вниз','Влево'][i])))+
    note('Кит '+addr(at,6)+' · звёзды '+P.stars.filter((_,i)=>!(seen>>i&1)).map(n=>addr(n,6)).join(' ')+' · причал Е1. Скалы '+P.cliffs.map(n=>addr(n,6)).join(' '));
}
function trial(a){
  const suspect=['…','Пых','Соль','Мел'];
  return words('Кто поднял тесто свистом?')+p('Один из троих свистнул из дома. Ровно одно из этих показаний правдиво. Есть ещё показания счётчика.')+
    note('Пых «Я не свистел». Соль «Это Пых». Мел «Это Соль».')+
    row(move(0,'Свистел · '+suspect[a[0]]),move(1,'Правда · '+suspect[a[1]]));
}
function lights(a){
  const r=P.network(a),slots=[1,3,5,9,11,7,15,19,21,23];
  return p('Проведи ток от А1 ко всем домам. Показаны концы провода сейчас / нужно. Касайся промежутков. Провода не пересекаются.')+
    grid(5,iter(25,i=>{
      const j=P.houses.indexOf(i),k=slots.indexOf(i),vertical=[2,3,5,6,7].includes(k);
      if(j>=0)return cell(r.sum[j]+'/'+P.demand[j],r.sum[j]===P.demand[j]?'lit':'');
      if(k>=0)return move(k,(vertical?['┊','┃','║']:['┈','━','═'])[a[k]],'link',
        P.edges[k].map(h=>addr(P.houses[h])).join(' до ')+', проводов '+a[k]);
      return cell(i===12?(r.cross?'×':a[4]?'━':a[5]?'┃':'·'):i===13&&a[4]?'━':i===17&&a[5]?'┃':'');
    }))+note('Под током '+r.count+' / 8. '+(r.cross?'Провода касаются в центре!':'Пунктир — провода нет. В центре по одному переключателю на всю линию.'));
}
function sight(a){
  const r=P.skyline(a);
  function ruler(side,i){
    return cell(P.sights[side][i],r[side][i]===P.sights[side][i]?'lit':'gold');
  }
  return p('По одной башне высоты 1, 2, 3 и 4 в каждой строке и столбце. Золото — сколько башен видно с края. Более высокая заслоняет все меньшие за собой.')+
    grid(6,cell('')+iter(4,i=>ruler(2,i))+cell('')+
      iter(4,i=>ruler(0,i)+iter(4,j=>move(4*i+j,a[4*i+j]||'·','',addr(4*i+j,4)+', высота '+a[4*i+j]))+ruler(1,i))+
      cell('')+iter(4,i=>ruler(3,i))+cell(''));
}
function registry(a){
  return p('По одному имени и одной вещи на крючок. Крючки пронумерованы слева направо. Повторов нет.')+
    iter(4,i=>row(cap('№ '+(i+1)),move(i,P.people[a[i]]),move(4+i,P.things[a[4+i]])))+
    note('В записях есть листок из переулка, афиша и корешок.');
}
function sort(a,s){
  const {bins,goal}=P.stacks(a,s.names),marks=['·','Зов','Вдох','Да'];
  return p('Разложи голоса по печатям. Можно двигать верхний свиток в любой неполный ящик. Вместимость три. Карман в конце пуст.')+
    grid(4,iter(4,i=>cell((i+1)+' · '+(marks[goal[i]]||'Карман'),'gold'))+
      iter(12,i=>cell(marks[bins[i%4][2-Math.floor(i/4)]||0],bins[i%4].length===3-Math.floor(i/4)?'chosen':'')))+
    row(...bins.flatMap((v,i)=>!v.length?[]:bins.map((w,j)=>j===i||w.length===3?'':move(4*i+j,(i+1)+' → '+(j+1)))))+
    note('Переносов '+a.length+' / 160. Отмена возвращает ход.');
}
function film(a,s){
  return p('Склей от ○ до ∞. Соедини одинаковые метки на стыках. Слева лицевая сторона полоски, справа обратная.')+
    gold('○　'+a.map(n=>P.strip(n).join(' – ')).join('　')+'　∞')+
    iter(7,i=>a.some(n=>n>>1===i)?'':row(...[2*i,2*i+1].map(n=>move(n,P.strip(n).join('　—　')))))+
    (!s.heard?note('Сперва стоит выслушать часовщика под циферблатом.'):'');
}
function cat(a){
  return words('«Это силуэт Сажи! Чтобы выманить его, нужно осветить все окна сразу».')+
    p('Каждая ручка переключает своё окно и соседей по сторонам. По диагонали свет не проходит.')+
    grid(3,P.windows(a).map((v,i)=>move(i,v?'☀':'·',v?'lit':'',addr(i,3)+(v?' свет':' темно'))).join(''));
}
function post(a){
  return words('«Можно я просто посижу рядом?» Подписи нет. На марке надпись «Согрей».')+
    p('Разложи пять букв из письма у ставен. В каком порядке их написали?')+
    gold(a.map(i=>P.letters[i]).join('　')||'·　·　·　·　·')+row(...P.letters.map((v,i)=>a.includes(i)?'':move(i,v)));
}
function seed(a){
  return p('Пустое место у окна. На билете росчерк первого огня. Семя покрылось инеем. У него три гнезда.')+
    row(move(0,'Свет · '+P.origin[a[0]]),move(1,'Позвать · '+P.address[a[1]]),move(2,'Голос · '+P.tree[a[2]]))+
    note('Сад открывал дорогу между тем, кто зовёт, и тем, кто отвечает. Настройка останется, когда закроешь семя.');
}
function wire(a,s,h){
  const r=P.pulse(s,h.keeper),source=s.boards.seed[0];
  return p('Задержка до перрона и обратно. С — одна доля, П — две. Начало в нуле. Оба прихода считаются от него.')+
    row(move(0,'От семени · '+P.paths[0][a[0]]),move(1,'Обратно · '+P.paths[1][a[1]]))+
    note('Свет　'+['—','С','П'][source]+'　•　Печать　'+(s.names==='sign'?'С':'П'))+
    (source?gold('Туда　'+r.there+'　→　Обратно　'+r.back):note('Семя ждёт света.'))+
    note('Риски на стекле　Ⅰ Ⅱ Ⅲ ◇ Ⅴ Ⅵ ◇. Крупные риски на 4 и 7. Провода остаются на месте.');
}
const preview={
  stay:'Свет делает круг и возвращается на кухонный стол. Завтрак уцелеет. За окном так и не наступит утро.',
  dawn:'Впереди первое января. Бумажные острова сворачиваются в мою тетрадь. У поезда горит одно окно.',
  ride:'Из-под пальцев вдруг выдвигается ещё одна рельса. «Лев, поедешь?» На седьмой доле из-за стекла приходит чужое, совершенно живое «Да». В вагоне загораются два окна.'
};
function point(a,s,h){
  if(s.preview)return words(preview[s.preview])+note('Это проба. Отправление запишет финал. К этому мгновению можно вернуться у поезда.')+
    row(b('cancel','Отпустить рычаг'),b('commit','Дать гудок','primary'));
  const r=P.pulse(s,h.keeper);
  return words('«Который путь?» Девятый не смотрит на часы.')+
    row(move(1,'↶ К завтраку',a[0]===1?'chosen':''),move(2,'→ Через полночь',a[0]===2?'chosen':''))+
    note(!r.lives?'Вторая лампа темна.':!r.known?'В проводе шорох. Никто не обернулся.':
      r.there!==4?'На вдохе только обрывок имени.':r.back!==7?'Кто-то откликнулся, но щёлкнул замок.':'Обе лампы горят. Ручка дрожит у меня в ладони.')+
    (a[0]?b('pull','Пробный ход','primary'):'');
}
const instruments={survey,relay,press,cross,kite,case:trial,lights,sight,registry,sort,film,cat,post,seed,wire,point};
function decision(s,key){
  const opts={
    wind:['Последнее эхо','До города хватает на один раструб. Голоса пропавших долетят до всех островов, но рынок лишится сна. Или я спрячу звук под навесами. Соль придётся искать сестру самой.',
      ['fair','Объявить имена','Глашатаи протянули дорогу к причалу.'],['rest','Подарить тишину','Спящие отдали нам теневой путь от плёса к печи.']],
    names:['Как звать из города','Скоба может вернуть имена согласившихся на вывески или вручить их каждому в личном конверте. Согласие на ответ остаётся у владельца.',
      ['sign','Открыть вывески','Появилась улица с площади к ставням.'],['seal','Запечатать','Конверты ходят с площади прямо на галёрку.']],
    reply:['Без подписи','Лада сидит рядом. У неё в руках такой же конверт. Я могу впустить свой голос в город или просто побыть с ней.',
      ['send','Написать «Я здесь»','У каждого порога теперь есть часть тёплого письма.'],['keep','Сесть рядом','Лада оставила для меня стул у воды.']]
  }[key];
  const chosen=opts.slice(2).find(([v])=>v===s[key]);
  return panel(opts[0],chosen?words(chosen[2])+btn('close','Дальше'):words(opts[1])+
    note('Этот выбор останется на билете до повтора глав.')+row(...opts.slice(2).map(([v,t])=>b('choose '+v,t))));
}
const mapBtn=()=>btn('menu map','Карта');
const obj=k=>btn('open '+k,L.title(k));
const items=s=>row(...P.parts[s.zone].map(obj));
const route=(s,z)=>z===s.zone?gold(P.zones[z]+' · здесь'):
  P.exits(s).includes(z)?b('go '+z,'→ '+P.zones[z]):s.visited.includes(z)?b('map '+z,'↗ '+P.zones[z]):note(P.zones[z]+' · ещё не была');
function missing(s,k){
  return (P.needs[k]||[]).filter(v=>!s.read.includes(v)).map(v=>note(L.title(v)+' · '+P.zones[P.location(v)])).join('');
}
function object(h){
  const s=h.passage,k=s.panel,t=L.title(k);
  if(P.docs.includes(k))return panel(t,paper(k,true)+note('Скопировано в записи.')+row(btn('close','Закрыть'),help()));
  if(P.speakers.includes(k)){
    const a=L.talk(h);
    return panel(a[0],words(a[1+2*s.line])+row(...[1,2].filter(i=>i!==s.line).map(i=>b('talk '+i,a[2*i])),
      s.line?b('talk 0','С начала'):'',btn('close','До встречи')));
  }
  if(k==='horn'||k==='ledger'){
    const need=k==='horn'?'cross':'registry';
    return s.done[need]?decision(s,k==='horn'?'wind':'names'):
      panel(t,words(k==='horn'?'Внутри эхо заперлось на пять засовов.':'Книга прочно закрыта чужими корешками.')+obj(need));
  }
  if(k==='post'&&s.done.post)return decision(s,'reply');
  if(s.done[k])return panel(t,words(L.wins[k])+(k==='film'?L.tape.map(v=>p(v)).join(''):'')+row(btn('close','Дальше'),mapBtn()));
  if(s.ending&&!P.works[k])return panel(t,words('Этот рейс уже в альбоме. Можно вернуть стрелку к моменту отправления.')+row(b('rewind','К стрелке'),main('home','Домой')));
  const a=s.boards[k],long=['kite','cross','sort'].includes(k);
  const first=P.prerequisite(s,k);
  if(first)return panel(t,words(first==='survey'?'Сюда можно прилететь на ките. Но крыши подхватят только звук найденных колодцев.':'Кот привёл нас коротким путём. Сначала нужно подать свет с улицы в зал.')+
    note(P.titles[first]+' · '+P.zones[P.location(first)])+row(route(s,P.location(first)),mapBtn()));
  if(!P.ready(s,k))return panel(t,words('В пазах не хватает калек. Найденные листы копируются сюда сами.')+missing(s,k)+row(mapBtn(),help()));
  return panel(t,instruments[k](a,s,h)+(s.preview?'':row(P.works[k]?b('solve',k==='film'?'Прочесть плёнку':'Проверить','primary'):btn('close','Оставить'),
    b('undo','Назад на ход','',(long?a.length:s.undo[k].length)?'':'disabled'),b('reset','Сначала'),help())+
    (s.hints[k]<3?b('hint',s.hints[k]?'Ещё намёк':'Нужен намёк'):'')+clues[k].slice(0,s.hints[k]).map(v=>note(v)).join('')),true);
}
function ticket(h){
  if(!h.garden?.complete||h.scene==='beyond')return '';
  return row(main('beyond',h.passage?'На билет · '+P.zones[h.passage.zone]:'По парусу в Дюны эха'),
    h.passage?.ending?btn('menu coda','Альбом финалов'):'');
}
function signal(h,k){
  const s=h.passage;
  if(!h.garden?.complete)return '';
  if(h.scene==='city'&&['tram','gate','moth'].includes(k))return ticket(h);
  if(h.scene!=='room')return '';
  if(k==='ice'&&s?.done.survey)return gold('Между лучами тёплое стекло. Три крупинки отвечают засыпанным колодцам.');
  if(k==='book'&&s?.names)return gold(s.names==='sign'?'На полях появились чужие подписи. Среди них аккуратное «Лев».':'В тетради закрытый конверт. Внутри имя. На клапане след от чашки.');
  if(k!=='train')return '';
  if(s?.ending)return cap('Конец · '+L.endings[s.ending][0])+words(L.coda(h)[0])+p(L.coda(h)[1])+p(L.coda(h)[2])+
    row(main('menu coda','Что стало с остальными'),b('rewind','Снова к стрелке'))+ticket(h)+cap('Рейсы в памяти билета');
  return ticket(h);
}
const date=h=>h.passage?.ending&&h.passage.ending!=='stay'?'1 января · 00:00':'31 декабря · 23:59';
function notes(h){
  const s=h.passage;
  return words(L.aim(h))+row(mapBtn(),btn('menu side','Частные истории'))+
    (s.done.film?cap('Полная запись')+L.tape.map(t=>p(t)).join(''):'')+
    cap('Из моего билета')+note('Первый огонь · '+(h.keeper==='bell'?'звонок Девятого':'нить Шёлка')+'. Шесть лучей и седьмой в тени. Ступени 3, 2, 1. В саду оклик и ответ создают дорогу.')+
    Instruments.notes(h.garden)+cap('Кальки и улики')+[...s.read].reverse().map(k=>paper(k,true)).join('')+
    (s.wind?note(decision(s,'wind').name+' · '+(s.wind==='fair'?'общий голос':'тишина на рынке')):'')+
    (s.names?note('Право ответа · '+(s.names==='sign'?'вывеска':'личный конверт')):'')+items(s);
}
function menu(h,key,level){
  const s=h.passage;
  if(!s)return null;
  if(key==='coda'&&s.ending)return panel(L.endings[s.ending][0],L.coda(h).map(t=>p(t)).join('')+
    cap('Мои финалы')+s.album.map(e=>'<details class="gloss"><summary>'+L.endings[e][0]+'</summary>'+
      L.endings[e].slice(1).map(v=>p(v)).join('')+'</details>').join('')+
    row(b('rewind','Снова к стрелке'),btn('menu again','Повторить от семени'),btn('close','К окну')));
  if(key==='again')return panel('Развернуть новый парус?',p('Сбросить Дюны, город и альбом финалов? Пристань, торг и сад останутся. Копию можно скачать в настройках.')+
    row(btn('back','Отмена'),main('again','Сыграть заново')));
  if(h.scene!=='beyond')return null;
  const z=s.zone,k=P.titles[s.panel]?s.panel:P.task(s);
  switch(key){
    case 'items':return panel(P.zones[z],p(L.cue(s))+items(s)+row(mapBtn(),btn('menu side','Частные истории'),btn('home','К поезду')));
    case 'map':return panel('Бумажный архипелаг',words(L.aim(h))+
      row(...['Оглядеться','По ступеням','К левому краю','К правому краю','Назад к входу',Atlas.extra(s)].filter(Boolean).map((v,i)=>btn('view '+Quest.views.beyond[i],v)))+
      [true,false].map(d=>cap(d?'Дюны эха':'Город фонарей')+row(...Object.keys(P.zones).filter(a=>P.desert(a)===d).map(a=>route(s,a)))).join('')+
      row(btn('menu side','Частные истории'),btn('garden','К саду'),btn('home','Комната'),s.ending?btn('menu coda','Альбом'):'',btn('menu again','Повторить от семени')));
    case 'side':return panel('Частные истории',['kite','case','cat','post'].map(t=>cap(L.title(t))+
      note(t==='post'&&s.done.post&&!s.reply?'Открытка ждёт меня у воды.':s.done[t]?L.wins[t]:
        ({kite:'Кит на рынке не решается взлететь.',case:'В булочной только один свидетель сказал правду.',cat:'Лада потеряла кота вместе с памятью. Присмотреться к ставням.',post:'У пристани свечей кто-то ждёт письма.'})[t])+
      (z===P.location(t)?obj(t):route(s,P.location(t)))).join('')+mapBtn());
    case 'notes':return panel('Записи',btn('menu search','Найти в записях')+notes(h));
    case 'hint':{
      const list=clues[k]||[];
      return panel('Подсказка',words(L.aim(h))+missing(s,k)+
        (list.length?cap(L.title(k))+list.slice(0,level+1).map(t=>p(t)).join(''):'')+
        row(level+1<list.length?btn('hint','Ещё намёк'):'',mapBtn()));
    }
  }
  return null;
}
function trail(h){
  return '<div class="cue trail"><div aria-live="polite" aria-atomic="true">'+
    '<span>'+L.cue(h.passage)+'</span><span id="trail-aim">'+L.aim(h)+'</span></div>'+
    btn('trail','След','','aria-controls="trail-aim" aria-expanded="false"')+'</div>';
}
function hud(h,problem){
  const s=h.passage,text=h.text||problem;
  const tools=btn('menu notes','✧ <span>Записи</span>','tool','aria-label="Записи"')+
    btn('menu hint','?','round','aria-label="Подсказка"')+btn('menu settings','⚙','round','aria-label="Настройки"');
  return '<div class="hud'+(text?' textual':'')+'"><header><div class="brand">'+cap(L.heading(s.zone))+
    '<h1>'+P.zones[s.zone]+'</h1></div><nav>'+tools+'</nav></header>'+
    (text?'<section class="list">'+note(problem||'Текстовая сцена')+words(L.cue(s))+p(L.aim(h))+items(s)+'</section>':'')+
    '<footer>'+(text?'':trail(h))+'<nav class="dock" aria-label="Перемещение">'+main('menu items','Осмотреть')+
    P.exits(s).map(z=>b('go '+z,'↗ '+P.zones[z])).join('')+(Atlas.extra(s)?btn('view '+(h.view==='pass'?'approach':'pass'),h.view==='pass'?'Обратно':Atlas.extra(s)):'')+mapBtn()+'</nav></footer></div>';
}
function feedback(old,h,cmd){
  const s=h.passage,k=old.passage?.panel;
  if(cmd==='solve'){
    if(s.done[k])return L.wins[k];
    if(k==='film'&&!s.heard)return 'Часовщик ещё не рассказал свою часть.';
    return ({survey:'Две цифры у каждого звука. Проверь обе.',relay:'Время на площади и на мосту не совпадает с партитурой.',
      press:'В форме просветы.',cross:'На этом берегу ещё есть пассажиры.',kite:'Нужны три звезды и остановка у флага.',
      case:'Сосчитай правдивые показания и проверь расстояние.',lights:'Проверь концы у каждого дома и общий ток.',
      sight:'Подсвеченные поля уже совпали. Проверь остальные направления.',registry:'Квитанции не сходятся. Проверь соседей и повторы.',
      sort:'Проверь метки над ящиками.',film:'Края не сходятся.',cat:'В окне осталась тень.',post:'Бумага всё ещё холодная.'})[k];
  }
  if(cmd==='choose')return ({horn:s.wind==='rest'?'Открыт теневой путь к печи.':'Открыт путь глашатаев к причалу.',
    ledger:s.names==='sign'?'Новая улица связала площадь с переулком.':'С площади можно ехать на галёрку в конверте.',
    post:s.reply==='send'?'Ответ разлетелся по городу.':'Рядом с Ладой теперь стоит стул.'})[k];
  if(cmd==='move'&&JSON.stringify(old.passage.boards[k])===JSON.stringify(s.boards[k]))
    return ({press:'Форма задевает край, штифт или другой осколок.',cross:'Дыхания не хватит. Отмени ход и попробуй другую пару.',kite:'Дальше не пролететь. Попробуй другое направление.'})[k]||'Попробуй другой ход или отмени последний.';
}
const chime=(h,k)=>k==='commit'?[3,0,1,3]:k==='solve'||k==='choose'?[0,3]:P.desert(h.passage.zone)?[0,2,1]:[1,0];
globalThis.Folio={hud,paper,ticket,menu,object,feedback,signal,date,chime};
})();

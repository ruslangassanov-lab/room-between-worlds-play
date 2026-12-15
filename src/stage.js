(() => {
  'use strict';
  const {look,frame,tween,poses,ease}=View;
  const {sin,cos,hypot}=Math;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  const move=s=>RoomGLB.motion(s).train[2];
  const moving=z=>RoomGLB.motion({},-z);
  const focus={
    ice:'signal',floor:'tape',book:'desk',clock:'desk',train:'toys',castle:'toys',radio:'toys',door:'exit',
    ferryman:'moor',tea:'kiosk',courier:'postman',gate:'station',tram:'tram',tower:'tower',moth:'moth',post:'stall',customs:'market',platform:'platform'
  };
  function targets(s){
    // Position, followed by three picking radii. All are in scene units.
    if(s.scene==='beyond')return Atlas.targets(s.passage);
    if(s.scene==='garden')return Object.fromEntries(UI.places(s).map(k=>
      [k,[...Scenes.markers[s.garden.zone][k],.48,.5,.49]]));
    if(s.scene==='market')return {customs:[s.sent?-1.596:0,1.24,s.sent?.41:-.848,.77,1.17,.65],
      post:[-2.773,1.45,-1.03,1.61,1.24,.7],platform:Quest.reward(s,'market.tickets')?[2.42,1.58,.24,.315,.45,.28]:[3.378,1.352,-.537,1,1.4,1.1]};
    if(s.scene==='city')return {courier:[2.172,.786,2.335,.435,.684,.37],
      ferryman:[2.24,1.397,1.08,.42,.71,.39],tea:[2.951,1.21,4.118,.388,.68,.33],
      tram:Quest.trace(s.rails).solved?[0,1.366,-5.06,1,1.26,1.49]:[-1.933,1.366,.801,1,1.26,1.4],
      tower:[.25,6.14,-9.6,2.07,5.9,1.5],moth:[2.106,2.01,-1.62,.92,.79,.41],gate:[0,1.44,7.67,1.69,1.49,.34]};
    const {safe,shadow,...active}=RoomGLB.targets(RoomPlan,s);
    return active;
  }
  function intersection({eye},ray,box){
    let lo=0,hi=100;
    for(let i=0;i<3;i++){
      const delta=box[i]-eye[i],r=box[i+3];
      if(Math.abs(ray[i])<1e-6){if(Math.abs(delta)>r)return Infinity;continue;}
      const a=(delta-r)/ray[i],b=(delta+r)/ray[i];
      lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    }
    return hi>lo&&lo>.022?lo:Infinity;
  }
  function boxes(s){
    const hits=targets(s);
    if(s.scene==='room'){
      hits.shadow=RoomGLB.targets(RoomPlan,s).shadow;
      hits.leaf=RoomPlan.collision[12].map((v,i)=>i<3?v:v/2);
    }
    return hits;
  }
  function pick(f,x,y,s){
    const ray=f.ray(x,y);
    let depth=Infinity,nearest='',margin=23,nearHit='';
    for(const [id,b] of Object.entries(boxes(s))){
      const d=intersection(f,ray,b);
      if(d<depth){nearest=id;depth=d;}
      if(s.scene!=='room')continue;
      const [u,v,z]=f.project(b.slice(0,3)),dist=hypot(u-x,v-y);
      if(z>.11&&dist<margin){margin=dist;nearHit=id;}
    }
    const key=nearest||nearHit;
    if(key==='leaf')return 'door';
    return key==='shadow'?'ice':key;
  }
  const limits={
    city:[-.71,1.025,-5.084,7.148], market:[-2.85,1.891,1.356,6.85], garden:[-3.369,3.369,1.82,5.782]
  };
  function walk(s,cam,x,z){
    if(s.scene==='room')return RoomGLB.walk(RoomPlan,cam,x,z);
    if(s.scene==='beyond')return Atlas.walk(s.passage,cam,x,z);
    const [u,v,a,b]=limits[s.scene],out=cam.slice();
    // Wings of the boardwalk clear the ends of the tram and the postboxes.
    // A continuous aisle through the centre preserves old camera positions.
    if(s.scene==='market')z=Math.max(z,Math.abs(x)<.89?.514:1.467);
    if(s.scene==='garden')z=Math.max(z,Math.abs(x)<.54?1.646:1.82);
    out[0]=clamp(x,u,v);out[2]=clamp(z,s.scene==='city'&&Quest.trace(s.rails).solved?-3.155:s.scene==='market'?.514:s.scene==='garden'?1.646:a,b);
    return out;
  }
  function safeCamera(s,cam){
    if(!Array.isArray(cam)||cam.length!==6||!cam.every(Number.isFinite)||
       Math.abs(cam[3])>Math.PI+.00001||Math.abs(cam[4])>1.41||cam[5]<35||cam[5]>75)return false;
    if(s.scene==='beyond'){
      const [x,y,z]=Atlas.walk(s.passage,cam,cam[0],cam[2]);
      return x===cam[0]&&z===cam[2]&&Math.abs(y-cam[1])<.0001;
    }
    if(cam[1]<.93||cam[1]>1.69)return false;
    if(s.scene==='room')return Room.clear(cam[0],cam[2]);
    const pos=walk(s,cam,cam[0],cam[2]);
    return cam[0]===pos[0]&&cam[2]===pos[2];
  }
  // This is the only cinematic approach above the cabinet. No cinematic poses enter a save.
  function ride(t,initial=-.063){
    const lamp=Mesh.sub(RoomPlan.hotspots.headlight,[0,0,RoomPlan.safeTravel]);
    const lens=look(Mesh.sub(lamp,[0,0,.075]),lamp,43);
    if(t<.35){
      const k=Math.min(1,t/.324);
      const motion=moving(initial+(-RoomPlan.safeTravel-initial)*ease(k));
      const cam=tween(poses.nose,lens,k);
      const target=Mesh.mix(RoomPlan.hotspots.red,Mesh.plus(RoomPlan.hotspots.headlight,motion.train),
        ease(Math.min(1,k*1.36)));
      return ['room',look(cam.slice(0,3),target,cam[5]),motion];
    }
    if(t<.8){
      const k=(t-.35)/.45;
      return ['tunnel',look([0,1.16,6.29-26.49*k],[0,1.16,-24],62),{}];
    }
    return ['city',tween(look([0,2.523,7.527],[0,2.625,6.942],61),poses.quay,(t-.8)/.2),{}];
  }
  const sceneKey=s=>s.scene==='beyond'?Atlas.key(s.passage):
    s.scene==='room'?['room',s.passage&&Atlas.key(s.passage),!!Quest.reward(s,'room.loop'),s.lights,s.ice,s.tuned,s.sent,s.hour,!s.ice&&s.focus==='clock'].join():
    s.scene==='city'?['city',Quest.trace(s.rails).solved,!!s.keeper,!!Quest.reward(s)].join():
    s.scene==='market'?['market',s.sent,!!Quest.reward(s,'market.tickets')].join():
    ['garden',s.garden.zone,JSON.stringify(s.garden.done),s.garden.complete,!!Quest.reward(s,'garden.voices')].join();
  const build=s=>s.scene==='beyond'?Atlas.build(s):
    s.scene==='room'&&s.passage?Atlas.signals(s,Scenes.room(s)):
    s.scene==='market'?Scenes.market({...s,dispatched:!!Quest.reward(s,'market.tickets')}):
    s.scene==='garden'?Scenes.garden(s.garden,!!Quest.reward(s,'garden.voices')):
    s.scene==='city'?Scenes.city({...s,connected:Quest.trace(s.rails).solved,wordBridge:!!Quest.reward(s)}):
    Scenes[s.scene](s);
  // One clock for environmental motion. No timers participate in the quest.
  function motionAt(s,ms){
    if(s.scene==='room')return moving(move(s));
    const t=ms*.001,phase=s.keeper==='silk'?2.29:s.keeper?1.04:.46;
    const wave=sin(t*1.77+phase);
    let offsets;
    if(s.scene==='city'){
      offsets=Scenes.quayMotion(t);
      offsets.mail=[0,-.139-.129*sin(1.63*t+phase),0];
      offsets.porter=[.06*sin(1.28*t),.055*Math.abs(sin(t*3.1)),.16*sin(t*1.29)];
    }else if(s.scene==='market'){
      offsets={flurries:[.27*sin(t*.71),.35*sin(t*.46),.13*sin(t*.51)],
        parcel:[.33*wave,.17*Math.cos(t*2.39),0]};
    }else if(s.scene==='garden'){
      const swarm=[sin(t*1.1)*.52,.46*sin(t*.82),.46*cos(t*.62)];
      offsets={silk:[.06*wave,.13*sin(t*2.26),0],snail:[.21*sin(t*.66),0,0],
        ferry:[.43*sin(t*.52),.082*cos(t*1.72),0],fireflies:swarm,firefliesglow:swarm};
    }else offsets=Atlas.motion(ms);
    const v=(t+phase)%5.1;
    for(let i=0;i<3;i++)offsets['relay'+i+'glow']=v<i*.59||v>i*.59+1.47?false:[0,0,0];
    return offsets;
  }
  function stage(el,callback,report,remember){
    const canvas=el('world'),pins=el('pins'),root=el('stage'),skip=el('skip');
    const stick=el('stick'),thumb=stick.querySelector('i');
    let pad=null,drag=null,prevTime=0,live=0,pending=false,trail=null,autoGoal=null;
    // Keep only the next crossing in CPU memory. Never rebuild a mesh for each camera step.
    const queued=new Map();
    let warmup;
    function prepare(){
      clearTimeout(warmup);
      if(!enabled()||state.scene!=='room'||!state.tuned||slow()){
        if(!transition)queued.clear();
        return;
      }
      const city={...state,scene:'city'};
      const key=sceneKey(city);
      const warm=()=>{
        if(transition||state.scene!=='room'||!state.tuned||!enabled()||slow())return;
        if(document.hidden)return;
        if(request){warmup=setTimeout(warm,450);return;}
        if(!queued.has('tunnel')){
          queued.set('tunnel',Scenes.tunnel());
          warmup=setTimeout(warm,130);
        }else if(!queued.has(key))queued.set(key,build(city));
      };
      warmup=setTimeout(warm,210);
    }
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let gl,renderer,problem='',camera,sceneID='',state,request=0,transition=false;
    const slow=()=>state.motion==='reduced'||reduced.matches;
    const enabled=()=>!problem&&!state.text;
    function init(){
      gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,stencil:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
      if(!gl||!gl.getContextAttributes()?.depth)throw Error('WebGL');
      renderer=Render.create(gl);sceneID='';problem='';
    }
    let ambient=0,until=0;
    function idleScene(){
      return enabled()&&state.scene!=='room'&&!slow()&&!transition&&!document.hidden&&
        !el('panel').open&&!el('mechanism').open;
    }
    function schedule(){
      if(ambient||!idleScene()||pad||drag)return;
      ambient=setTimeout(()=>{
        ambient=0;
        if(!idleScene()||pad||drag||request||live||performance.now()>=until)return;
        try{paint(camera,undefined,true);}catch{fail();}
      },80);
    }
    function stop(){
      clearTimeout(ambient);ambient=0;
      if(request)cancelAnimationFrame(request);
      request=0;transition=false;skip.hidden=true;
    }
    function fail(){
      cancelInput(false);stop();
      problem='WebGL недоступен. Открыта текстовая версия без 3D.';
      pins.innerHTML='';root.hidden=true;
      if(state)report();
    }
    try{init();}catch{fail();}
    const size=()=>[root.clientWidth,root.clientHeight];
    function fit(){
      const [w,h]=size();
      if(!w||!h)return false;
      const scale=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(1480000/(w*h)));
      const width=Math.round(w*scale),height=Math.round(h*scale);
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      return true;
    }
    function preload(key,make){
      if(key===sceneID)return;
      const data=queued.get(key)||make();
      queued.delete(key);
      renderer.upload(data);trail=data.path;
      sceneID=key;
      canvas.dataset.geometry=key.split(',')[0];
      canvas.dataset.triangles=String(Object.values(data.data).reduce((v,a)=>v+a.length/30,0));
      canvas.dataset.batches=String(Object.keys(data.data).length);
    }
    function paint(cam=camera,offsets=moving(move(state)),idle=false){
      if(!enabled()||!fit())return;
      camera=cam;
      if(state.scene!=='room'&&!transition&&!slow())offsets=motionAt(state,performance.now());
      renderer.draw(camera,canvas.width,canvas.height,offsets,false,state.skin==='moon');
      // After a short cycle, leave the GPU idle until the next interaction.
      if(!idle)until=performance.now()+4300;
      schedule();
    }
    function markers(){
      stick.hidden=!enabled()||transition||el('panel').open||el('mechanism').open;
      if(stick.hidden||pad||drag){pins.innerHTML='';return;}
      const [w,h]=size(), f=frame(camera,w,h),used=[];
      // Allow for wrapping, large text and the tablet's safe areas at rest.
      const hud=el('hud');
      const head=hud.querySelector('header')?.getBoundingClientRect();
      const dock=hud.querySelector('footer')?.getBoundingClientRect();
      const top=head?.height?Math.max(78,head.bottom+25):78;
      const bottom=dock?.height?Math.min(h-108,dock.top-25):h-108;
      stick.style.setProperty('--stick-base',Math.max(14,Math.min(h*.43,h-bottom-7))+'px');
      const ctl=stick.getBoundingClientRect();
      const content=[],marked=new Set();
      for(const [id,box] of Object.entries(boxes(state))){
        if(id==='leaf')continue;
        const key=id==='shadow'?'ice':id;
        const [x,y,z]=f.project(box.slice(0,3));
        if(z<.13||x<25||x>w-25||y<top||y>bottom||used.some(([a,b])=>Math.abs(x-a)<48&&Math.abs(y-b)<48))continue;
        if(x<ctl.right+26&&y>ctl.top-26&&y<ctl.bottom+26)continue;
        if(marked.has(key)||pick(f,x,y,state)!==key)continue;
        marked.add(key);
        used.push([x,y]);
        content.push(UI.btn('open '+key,'<i></i>',key==='ice'&&!state.ice?'pin signal':'pin','style="left:'+x+'px;top:'+y+'px" aria-label="'+UI.title(state,key)+'"'));
      }
      pins.innerHTML=content.join('');
    }
    function animate(ms,fn,done,keepPins=false){
      const start=performance.now();
      if(!keepPins)pins.innerHTML='';
      function tick(now){
        request=0;
        const t=slow()?1:clamp((now-start)/ms,0,1);
        try{
          if(t<1){fn(t);request=requestAnimationFrame(tick);}else done();
        }catch{fail();}
      }
      request=requestAnimationFrame(tick);
    }
    function preset(){
      if(state.camera)return state.camera;
      if(state.scene==='beyond')return Atlas.pose(state.passage,state.view);
      if(state.scene==='city'&&state.view==='tram'&&Quest.trace(state.rails).solved)
        return look([.61,1.494,-1.034],[0,1.44,-4.48],58);
      return poses[state.view];
    }
    function settle(){
      stop();
      if(!enabled())return;
      preload(sceneKey(state),()=>build(state));
      queued.clear();paint(preset());markers();
    }
    function update(s,why){
      cancelInput(false);autoGoal=null;
      const old=state,from=camera;
      state=s;stop();
      root.hidden=!enabled();
      if(!enabled()){stick.hidden=true;pins.innerHTML='';queued.clear();return;}
      try{
        if(why==='dive'&&old?.scene==='room'&&!slow()&&!old.text){
          transition=true;stick.hidden=true;skip.hidden=false;
          animate(2890,t=>{
            const [where,cam,motion]=ride(t,move(old));
            const curr=where==='room'?old:state;
            if(where==='tunnel')preload('tunnel',Scenes.tunnel);
            else preload(sceneKey(curr),()=>build(curr));
            paint(cam,motion);
          },()=>{settle();report();markers();});
          return;
        }
        preload(sceneKey(state),()=>build(state));
        prepare();
        const same=old?.scene===s.scene&&!old.text&&old.garden?.zone===s.garden?.zone&&old.passage?.zone===s.passage?.zone;
        const to=preset(),shift=same?move(old)!==move(s):false;
        const change=same&&from&&from.some((v,i)=>Math.abs(v-to[i])>1e-6);
        const cameraAt=change?along(from,to):()=>to;
        const wake=from&&same&&s.scene==='room'&&s.ice&&!old.ice;
        markersForInput();
        if(from&&same&&!slow()&&(change||shift||wake)){
          animate(wake?1100:shift?630:490,t=>{
            const offsets=moving(move(old)+(move(s)-move(old))*ease(t));
            if(wake)offsets.sparkglow=spark(Math.max(0,(t-.19)/.81));
            paint(cameraAt(wake?Math.min(1,t*2.15):t),offsets);
          },()=>{paint(to);markers();});
        }else{
          paint(to);markers();
          if(why==='init'&&!slow()&&!s.ice&&!s.camera&&!s.focus&&s.scene==='room'){
            // A short glint only. Do not take control of the camera or block the first tap.
            animate(1730,t=>paint(to,{...moving(0),sparkglow:spark(t)}),()=>{paint(to);markers();},true);
          }
        }
      }catch{fail();}
    }
    function markersForInput(){
      stick.hidden=transition||el('panel').open||el('mechanism').open;
    }
    function spark(t){
      const n=t*(trail.length-1),i=Math.min(Math.floor(n),trail.length-2);
      return Mesh.mix(trail[i],trail[i+1],n-i);
    }
    function storePosition(){
      if(!camera||!state||transition)return;
      const c=camera.slice();
      c[3]=Math.atan2(sin(c[3]),cos(c[3]));
      if(!safeCamera(state,c))return;
      camera=c;
      state=remember(c);
    }
    function along(from,to){
      if(state.scene==='room')return Room.route(from,to);
      if(state.scene!=='beyond')return t=>tween(from,to,t);
      return t=>{
        const eye=tween(from,to,t);
        // Follow the stepped street even during a long floor tap or a map approach.
        const ground=Atlas.walk(state.passage,eye,eye[0],eye[2]);
        return [...ground.slice(0,3),...eye.slice(3)];
      };
    }
    function step(x,z){
      stop();
      const from=camera,to=walk(state,camera,x,z);
      const path=along(from,to);
      autoGoal=to;
      const end=()=>{paint(to);autoGoal=null;storePosition();markers();};
      if(slow()){end();return;}
      animate(343,t=>paint(path(t)),end);
    }
    function tap(x,y){
      const f=frame(camera,...size()),k=pick(f,x,y,state);
      if(k){callback('open '+k);return;}
      const ray=f.ray(x,y);
      if(ray[1]<-.04){
        const dist=state.scene==='beyond'?Atlas.floorHit(state.passage,camera,ray):Math.min(12,-camera[1]/ray[1]);
        step(camera[0]+ray[0]*dist,camera[2]+ray[2]*dist);
      }else markers();
    }
    const accepts=()=>state&&enabled()&&!transition&&!el('panel').open&&!el('mechanism').open;
    function tick(now){
      live=0;
      if(!accepts())return;
      if(pad&&(pad.x||pad.f)){
        const dt=clamp((now-prevTime)/1000,0,.065),a=camera[3],k=dt*(state.scene==='room'?1.21:2.31);
        const next=walk(state,camera,camera[0]+k*(pad.x*cos(a)+pad.f*sin(a)),
          camera[2]+k*(pad.x*sin(a)-pad.f*cos(a)));
        if(state.scene!=='beyond')next[1]+=clamp((state.scene==='room'?1.42:1.55)-next[1],-dt*.66,dt*.66);
        camera=next;pending=true;
        live=requestAnimationFrame(tick);
      }
      prevTime=now;paint();
    }
    function queue(){
      if(!live){prevTime=performance.now();live=requestAnimationFrame(tick);}
    }
    function axes(e){
      const dx=(e.clientX-pad.cx)/pad.r,df=(pad.cy-e.clientY)/pad.r;
      const n=hypot(dx,df),gain=clamp((n-.14)/.86,0,1)/(n||1);
      pad.x=dx*gain;pad.f=df*gain;
      thumb.style.transform='translate('+pad.x*pad.r+'px,'+-pad.f*pad.r+'px)';
      queue();
    }
    function releasePad(){
      pad=null;stick.classList.toggle('active',false);
      thumb.style.transform='';
    }
    function cancelInput(save=true){
      if(live)cancelAnimationFrame(live);
      live=0;
      const pointers=[pad,drag];
      drag=null;releasePad();
      for(const p of pointers)if(p)try{p.el.releasePointerCapture(p.id);}catch{}
      if(save&&pending)storePosition();
      pending=false;
    }
    function down(e,el){
      const left=el===stick;
      if(!accepts()||e.button!==0||(left?pad:drag))return;
      if(autoGoal){storePosition();autoGoal=null;}
      stop();
      try{el.setPointerCapture(e.pointerId);}catch{}
      const pointer={el,id:e.pointerId};
      if(left){
        const r=stick.getBoundingClientRect();
        pad={...pointer,cx:r.left+r.width/2,cy:r.top+r.height/2,r:r.width*.31};
        stick.classList.toggle('active',true);
        pins.innerHTML='';axes(e);
      }else drag={...pointer,x:e.clientX,y:e.clientY,moved:false};
    }
    function motion(e){
      if(e.pointerId===pad?.id){axes(e);return;}
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved&&hypot(dx,dy)<7)return;
      drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;
      camera=camera.slice();
      camera[3]-=dx*.0042;camera[4]=clamp(camera[4]+dy*.0037,-1.39,1.23);
      pending=true;pins.innerHTML='';queue();
    }
    function up(e,cancel){
      let hit=false;
      if(e.pointerId===pad?.id)releasePad();
      else if(e.pointerId===drag?.id){hit=!cancel&&!drag.moved&&!pad;drag=null;}
      else return;
      if(!pad&&!drag){
        if(live)cancelAnimationFrame(live);
        live=0;
        if(pending){paint();storePosition();pending=false;}
        if(hit){
          const rect=canvas.getBoundingClientRect();
          tap(e.clientX-rect.left,e.clientY-rect.top);
        }else markers();
      }
    }
    for(const el of [canvas,stick]){
      el.addEventListener('pointerdown',e=>down(e,el));
      el.addEventListener('pointermove',motion);
      el.addEventListener('pointerup',e=>up(e,false));
      for(const name of ['pointercancel','lostpointercapture'])el.addEventListener(name,e=>up(e,true));
    }
    function keyboard(key){
      if(!accepts()||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','w','s','a','d'].includes(key.length===1?key.toLowerCase():key))return;
      cancelInput();stop();autoGoal=null;
      const c=camera.slice();
      if(/^[wasd]$/i.test(key)){
        const k=key.toLowerCase(),a=c[3]+({w:0,a:-1,d:1,s:2})[k]*Math.PI/2;
        step(c[0]+sin(a)*.56,c[2]-cos(a)*.56);
      }else{
        if(key==='ArrowLeft'||key==='ArrowRight')c[3]+=key==='ArrowLeft'?-.21:.21;
        else c[4]=clamp(c[4]+(key==='ArrowUp'?.163:-.163),-1.39,1.23);
        paint(c);storePosition();markers();
      }
      return true;
    }
    function resize(){
      if(!state||!enabled()||!camera||request)return;
      paint();markers();
    }
    function pause(){
      if(!pad&&!drag&&!autoGoal&&!live)return;
      cancelInput();
      if(autoGoal){stop();autoGoal=null;storePosition();}
      resize();
    }
    reduced.addEventListener?.('change',()=>{if(reduced.matches)finish();else resize();});
    if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(root);
    for(const event of ['resize','orientationchange','blur','pagehide'])window.addEventListener(event,()=>{pause();resize();});
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail();});
    canvas.addEventListener('webglcontextrestored',()=>{
      try{init();update(state,'restore');report();markers();}catch{fail();}
    });
    function finish(){
      if(!state||!enabled())return;
      cancelInput();
      if(autoGoal){stop();paint(autoGoal);autoGoal=null;storePosition();markers();}
      else if(request||transition){settle();report();markers();}else resize();
    }
    return {update,keyboard,finish,resize,pause,get problem(){return problem;},get transit(){return transition;}};
  }
  globalThis.Stage={stage,motionAt,sceneKey,ride,focus,targets,walk,pick,build,moving,move,safeCamera};
})();

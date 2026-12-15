// One optional letter and one tram dialogue. The two receipts live on the ticket.
(() => {
  'use strict';
  const letter='room.window-map', help='help.switchyard', price=2;
  const empty=()=>({earned:[],spent:[]});
  const receipt=(ids,id)=>Array.isArray(ids)&&(ids.length===0||ids.length===1&&ids[0]===id);
  function valid(c){
    return !!c&&Object.keys(c).length===2&&receipt(c.earned,letter)&&receipt(c.spent,help)&&
      c.spent.length<=c.earned.length;
  }
  const balance=c=>2*c.earned.length-price*c.spent.length;
  const pending=s=>s.scene==='room'&&!s.keeper&&!s.crystals.earned.length;
  const paid=s=>s.crystals.spent.includes(help);
  // W→S at the entrance. The final bend still points north and west.
  const near=[12,6,12,5,5,5,3,9,9];
  const prepared=s=>near.every((mask,i)=>s.rails[i]===mask);
  const atTram=s=>s.scene==='city'&&s.focus==='tram'&&Quest.task(s)==='tram'&&!prepared(s);
  const canHelp=s=>atTram(s)&&!paid(s)&&balance(s.crystals)>=price;

  function change(s,choice){
    if(choice==='window'&&pending(s))
      return {...s,crystals:{earned:[letter],spent:[]}};
    const rebuild=choice==='rebuild'&&paid(s)&&atTram(s);
    if(!rebuild&&!(choice==='pay'&&canHelp(s)))return s;
    const crystals=rebuild?s.crystals:{...s.crystals,spent:[help]};
    const next={...s,rails:[...near],crystals};
    return Quest.valid(next)&&!Quest.trace(next.rails).solved?next:s;
  }
  globalThis.Crystals=Object.freeze({empty,valid,balance,pending,paid,price,prepared,canHelp,change});
})();

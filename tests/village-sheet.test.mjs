import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.ActorSheet=class { static get defaultOptions(){return {};} async getData(){return {};}
 async _updateObject(event,data){this.saved??=[];this.saved.push(structuredClone(data));return data;} };
globalThis.ItemSheet=ActorSheet;
globalThis.foundry={utils:{mergeObject:(a,b)=>({...a,...b}),expandObject:data=>{
 const expanded={};for(const [path,value] of Object.entries(data)) {
  const parts=path.split('.');let target=expanded;for(const part of parts.slice(0,-1))target=target[part]??={};target[parts.at(-1)]=value;
 }return expanded;
}}};
globalThis.TextEditor={enrichHTML:async text=>text};
const {CrowsVillageSheet}=await import('../module/sheets/village-sheet.mjs');
const {CrowsVillageEntrySheet}=await import('../module/sheets/village-entry-sheet.mjs');
const doc=(id,name,system)=>({id,name,type:'villageEntry',system:{npcName:'',...system},toObject(){return {name,type:this.type,system:this.system};}});

test('village sheet combines local NPCs and connections, resolves references, and retains missing actors',async()=>{
 const members=[doc('crow','Old Crow name',{kind:'crow',status:'resident',actorId:'crow',npcName:'Friend',relationship:'Line 1\n<script>'}),
 doc('lost','Missing Crow',{kind:'crow',status:'away',actorId:'deleted',npcName:'Neighbour'}),
 doc('npc','Steward',{kind:'npc',status:'resident'}),
 doc('inn','Inn',{kind:'institution',status:'active',npcId:'npc',pendingLevel:2,readyCycle:3}),
 doc('quest','Quest',{kind:'quest',status:'open',npcId:'crow'})];
 const crow={name:'Current Crow',visible:true,isOwner:true,flags:{'fvtt-crows-system':{homeVillageId:'home'}}};
 globalThis.game={actors:{get:id=>id==='crow'?crow:undefined}};
 const sheet=new CrowsVillageSheet();sheet.isEditable=false;
 sheet.actor={id:'home',items:members,toObject:()=>({system:{prosperity:0,cycle:3}})};
 const data=await sheet.getData();
 assert.equal(data.editable,false);assert.equal(data.people.length,3);
 assert.equal(data.cycleDays,20);
 assert.equal(data.crows[0].displayName,'Current Crow');assert.equal(data.crows[0].isHome,true);
 assert.equal(data.crows[1].missingActor,true);assert.equal(data.crows[1].canOpenActor,false);
 assert.equal(data.institutions[0].stewardName,'Steward');assert.equal(data.institutions[0].ready,true);
 assert.equal(data.quests[0].issuerName,'Friend');assert.equal(data.activeQuests,1);
 assert.match(data.people.find(p=>p.id==='crow').relationshipHTML,/Line 1<br>&lt;script&gt;/);
});

test('calendar form accepts days 1, 10, 11 and 20, rejecting invalid saves without converting time',async()=>{
 const sheet=new CrowsVillageSheet();sheet.isEditable=true;
 const system={cycle:7,day:10,prosperity:2,treasury:300,notes:'Keep custom notes'};
 sheet.actor={isOwner:true,toObject:()=>({system:structuredClone(system)})};
 for(const day of [1,10,11,20])await sheet._updateObject(null,{'system.day':day});
 assert.deepEqual(sheet.saved,[1,10,11,20].map(day=>({'system.day':day})));
 for(const day of [0,21,1.5])await assert.rejects(sheet._updateObject(null,{'system.day':day}),/1 to 20/);
 assert.equal(sheet.saved.length,4);
 await sheet._updateObject(null,{'system.notes':'New note'});
 assert.deepEqual(sheet.saved.at(-1),{'system.notes':'New note'});
 assert.deepEqual(system,{cycle:7,day:10,prosperity:2,treasury:300,notes:'Keep custom notes'});
 sheet.isEditable=false;
 await assert.rejects(sheet._updateObject(null,{'system.day':11}),/permission/);
 assert.equal(sheet.saved.length,5);
});

test('pending institution levels remain manual, preserve custom fields, and only apply when due',async()=>{
 const sheet=new CrowsVillageSheet();sheet.isEditable=true;sheet.submit=async()=>{};
 const system={kind:'institution',status:'planned',level:1,maxLevel:6,pendingLevel:4,readyCycle:8,
  category:'Clockmaker',services:'Local price: 31 gc',description:'Custom project notes'};
 const updates=[];
 const institution={type:'villageEntry',system,update:async patch=>updates.push(patch)};
 sheet.actor={isOwner:true,system:{cycle:7,day:20,treasury:45},items:{get:()=>institution},
  update:()=>assert.fail('Applying a level must not change gold, prosperity, or calendar counters')};
 const before=structuredClone(system);
 await assert.rejects(sheet._handleAction({villageAction:'apply-level',entryId:'custom'}),/not due/);
 assert.deepEqual(system,before);assert.equal(updates.length,0);
 sheet.actor.system.cycle=8;
 await sheet._handleAction({villageAction:'apply-level',entryId:'custom'});
 assert.deepEqual(updates,[{'system.level':4,'system.pendingLevel':0,'system.readyCycle':0,'system.status':'active'}]);
 assert.deepEqual(system,before);
 system.pendingLevel=7;
 await assert.rejects(sheet._handleAction({villageAction:'apply-level',entryId:'custom'}),/Institution levels/);
 assert.equal(updates.length,1);
});

test('observer village sheets reject mutations before submitting or writing',async()=>{
 const sheet=new CrowsVillageSheet();sheet.isEditable=false;sheet.actor={items:{get:()=>null},isOwner:false};
 sheet.submit=()=>assert.fail('must not submit');
 await assert.rejects(sheet._handleAction({villageAction:'add',kind:'npc'}),/permission/);
});

test('record editor retains unavailable NPC and actor links instead of clearing them',async()=>{
 globalThis.game={actors:{filter:()=>[]}};
 const sheet=new CrowsVillageEntrySheet();sheet.isEditable=true;
 sheet.item=doc('record','NPC',{kind:'npc',status:'resident',npcId:'missing-person',actorId:'missing-actor'});
 const data=await sheet.getData();
 assert.deepEqual(data.npcOptions,[{id:'missing-person',name:'Linked NPC unavailable',selected:true}]);
 assert.deepEqual(data.actorOptions,[{id:'missing-actor',name:'Linked actor unavailable',selected:true}]);
});

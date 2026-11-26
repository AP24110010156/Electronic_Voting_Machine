'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'evm-assembly-test-'));const port=Number(process.env.EVM_TEST_PORT||18086);let child,logs='';
async function start(){child=spawn(process.execPath,[path.join(__dirname,'../backend/server.js')],{env:{...process.env,PORT:String(port),EVM_DATA_DIR:temp},stdio:['ignore','pipe','pipe']});child.stdout.on('data',x=>logs+=x);child.stderr.on('data',x=>logs+=x);for(let i=0;i<100;i++){try{await fetch('http://127.0.0.1:'+port);return}catch{}await new Promise(r=>setTimeout(r,50));}throw Error('Server did not start: '+logs)}
async function stop(){if(child&&child.exitCode===null){const done=once(child,'exit');child.kill();await done}}
async function call(route,data,cookie=''){const r=await fetch('http://127.0.0.1:'+port+'/api/'+route,{method:data?'POST':'GET',headers:{'Content-Type':'application/json',cookie},body:data?JSON.stringify(data):undefined});return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]}}
async function login(name,password){const r=await call('login',{username:name,password});assert.equal(r.status,200);return r.cookie}
async function voter(name){assert.equal((await call('register',{username:name,name,password:'Password123'})).status,200);return login(name,'Password123')}
(async()=>{await start();let admin=await login('admin','Admin@12345');let users=[];for(const name of ['voter1','voter2','voter3','voter4'])users.push(await voter(name));
assert.equal((await call('candidate',{name:'X',party:'X',slogan:'X'},users[0])).status,403);
const symbol='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aFZkAAAAASUVORK5CYII=';
for(let i=0;i<6;i++)assert.equal((await call('candidate',{name:'Candidate '+i,party:'Party '+i,slogan:'Future '+i,image:symbol},admin)).status,200);
let s=(await call('state',null,admin)).data;assert.equal(s.candidates.length,6);assert.equal(s.candidates[0].image,symbol);const ids=s.candidates.map(c=>c.id);
assert.equal((await call('vote',{candidate:ids[0]},users[0])).status,400);assert.equal((await call('start',{},admin)).status,200);assert.equal((await call('remove',{id:ids[0]},admin)).status,400);
const attempts=await Promise.all([call('vote',{candidate:ids[0]},users[0]),call('vote',{candidate:ids[1]},users[0])]);assert.equal(attempts.filter(r=>r.status===200).length,1);const first=attempts[0].status===200?0:1;
assert.equal((await call('vote',{candidate:ids[first]},users[1])).status,200);assert.equal((await call('vote',{candidate:ids[5]},users[2])).status,200);
for(const u of users){const v=(await call('state',null,u)).data;for(const key of ['results','total','maximum','winnerIds','tieCount'])assert.equal(key in v,false)}
s=(await call('state',null,admin)).data;assert.equal(s.total,3);assert.equal(s.maximum,2);assert.deepEqual(s.winnerIds,[ids[first]]);assert.equal(s.results.find(r=>r.id===ids[first]).votes,2);
console.log('PASS roles, image upload, six candidates, assembly votes, concurrent duplicate prevention, result privacy and assembly leader');
await stop();await start();admin=await login('admin','Admin@12345');users=await Promise.all(['voter1','voter2','voter3','voter4'].map(n=>login(n,'Password123')));s=(await call('state',null,admin)).data;assert.equal(s.total,3);assert.equal((await call('state',null,users[0])).data.voted,true);
assert.equal((await call('vote',{candidate:ids[5]},users[3])).status,200);s=(await call('state',null,admin)).data;assert.equal(s.tieCount,2);assert.deepEqual(s.winnerIds,[ids[first],ids[5]].sort((a,b)=>a-b));await call('close',{},admin);
for(const u of users){s=(await call('state',null,u)).data;assert.equal(s.total,4);assert.equal(s.tieCount,2);assert.equal(s.election.status,'closed')}
assert.equal((await call('vote',{candidate:ids[0]},users[0])).status,400);console.log('PASS restart persistence, assembly tie flags, closure and final voter results');
// Force migration from the previous format by dropping only the new assembly table.
await stop();const init=require('../backend/vendor/sql-wasm');const SQL=await init({locateFile:f=>path.join(__dirname,'../backend/vendor',f)});const file=path.join(temp,'elections.sqlite');const db=new SQL.Database(fs.readFileSync(file));db.run('DROP TABLE assembly_state');fs.writeFileSync(file,Buffer.from(db.export()));db.close();await start();admin=await login('admin','Admin@12345');s=(await call('state',null,admin)).data;assert.equal(s.total,4);assert.equal(s.tieCount,2);console.log('PASS previous-format migration replays saved ballots through the assembly core');
await call('new',{title:'Next Election'},admin);s=(await call('state',null,admin)).data;assert.equal(s.total,0);assert.equal(s.candidates.length,0);assert.equal(s.election.status,'draft');assert.equal((await call('start',{},admin)).status,400);console.log('PASS new election resets the assembly state');
await stop();fs.rmSync(temp,{recursive:true,force:true});console.log('All integration tests passed on '+process.version);
})().catch(async e=>{console.error(e,logs);await stop();process.exitCode=1});

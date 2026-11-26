'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const initSqlJs=require('./vendor/sql-wasm.js');
const {AssemblyCore}=require('./assembly-core');
(async()=>{
const root=__dirname;const dataDir=process.env.EVM_DATA_DIR||path.join(root,'data');fs.mkdirSync(dataDir,{recursive:true});
const databasePath=path.join(dataDir,'elections.sqlite');
const SQL=await initSqlJs({locateFile:f=>path.join(root,'vendor',f)});
let raw=fs.existsSync(databasePath)?new SQL.Database(fs.readFileSync(databasePath)):new SQL.Database();
let inTransaction=false;
function persist(){if(inTransaction)return;const temp=databasePath+'.tmp';fs.writeFileSync(temp,Buffer.from(raw.export()));fs.renameSync(temp,databasePath)}
const db={exec(sql){raw.run(sql);persist()},prepare(sql){return {
 all(...args){const stmt=raw.prepare(sql);try{stmt.bind(args);const rows=[];while(stmt.step())rows.push(stmt.getAsObject());return rows}finally{stmt.free()}},
 get(...args){return this.all(...args)[0]},
 run(...args){raw.run(sql,args);persist();return {changes:raw.getRowsModified()}}
}}};
db.exec(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT,username TEXT UNIQUE,password TEXT,role TEXT);CREATE TABLE IF NOT EXISTS election(id INTEGER PRIMARY KEY,title TEXT,status TEXT);CREATE TABLE IF NOT EXISTS candidates(id INTEGER PRIMARY KEY,election INTEGER,name TEXT,party TEXT,slogan TEXT,image TEXT);CREATE TABLE IF NOT EXISTS ballots(election INTEGER,user INTEGER,candidate INTEGER,UNIQUE(election,user));`);
db.exec('CREATE TABLE IF NOT EXISTS assembly_state(election INTEGER PRIMARY KEY, candidate_ids TEXT NOT NULL, memory TEXT NOT NULL)');
function atomic(fn){
 const before=raw.export();raw.run('BEGIN IMMEDIATE');inTransaction=true;
 try{const value=fn();raw.run('COMMIT');inTransaction=false;persist();return value;}
 catch(error){try{raw.run('ROLLBACK')}catch{}inTransaction=false;raw.close();raw=new SQL.Database(before);throw error;}
}
function candidateIds(e){return db.prepare('SELECT id FROM candidates WHERE election=? ORDER BY id').all(e.id).map(c=>c.id)}
function saveCore(e,ids,core){db.prepare('INSERT OR REPLACE INTO assembly_state(election,candidate_ids,memory) VALUES(?,?,?)').run(e.id,JSON.stringify(ids),core.snapshot())}
function runCore(core,command,index=0){const code=core.execute(command,index);if(code!==0)fail(({1:'Invalid candidate or election configuration.',2:'This operation is not allowed in the current voting phase.',3:'The 16-bit total is full (65,535 votes).'})[code]||'Assembly operation failed.');}
function loadCore(e){
 const ids=candidateIds(e),saved=db.prepare('SELECT * FROM assembly_state WHERE election=?').get(e.id);
 if(saved){if(saved.candidate_ids!==JSON.stringify(ids))throw Error('Candidate mapping differs from assembly state');return {ids,core:new AssemblyCore(saved.memory)}}
 // Existing databases are migrated by executing each historical ballot in the assembly core.
 const core=new AssemblyCore(null,ids.length);
 if(e.status!=='draft'){
 runCore(core,4);
 for(const b of db.prepare('SELECT candidate FROM ballots WHERE election=? ORDER BY rowid').all(e.id))runCore(core,1,ids.indexOf(b.candidate));
 if(e.status==='closed')runCore(core,3);
 }
 saveCore(e,ids,core);return {ids,core};
}
function resetDraft(e){const ids=candidateIds(e);saveCore(e,ids,new AssemblyCore(null,ids.length));}
function hash(p,s=crypto.randomBytes(16).toString('hex')){return s+':'+crypto.scryptSync(p,s,32).toString('hex')}
function verify(p,h){const [s,d]=h.split(':');return crypto.timingSafeEqual(Buffer.from(d,'hex'),Buffer.from(hash(p,s).split(':')[1],'hex'))}
if(!db.prepare("SELECT id FROM users WHERE role='admin'").get())db.prepare('INSERT INTO users(name,username,password,role) VALUES(?,?,?,?)').run('Election Administrator','admin',hash('Admin@12345'),'admin');
if(!db.prepare('SELECT id FROM election').get())db.prepare('INSERT INTO election(title,status) VALUES(?,?)').run('Municipal Council Election','draft');
const sessions=new Map(); const current=()=>db.prepare('SELECT * FROM election ORDER BY id DESC LIMIT 1').get();
function fail(message,status=400){throw Object.assign(new Error(message),{status})}
function text(v,max=100){if(typeof v!=='string'||!v.trim()||v.trim().length>max)fail('Please enter valid details.');return v.trim()}
const server=http.createServer(async(req,res)=>{
 const json=(obj,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))};
 try{
 const url=new URL(req.url,'http://localhost');
 if(!url.pathname.startsWith('/api/')){const files={'/':'index.html','/app.js':'app.js','/style.css':'style.css','/ballot.svg':'ballot.svg'};const f=files[url.pathname];if(!f){res.writeHead(404);return res.end('Not found')}res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.svg')?'image/svg+xml':'text/html');return res.end(fs.readFileSync(path.join(root,'../frontend',f)))}
 let b={};if(req.method==='POST'){if(req.headers.origin&&req.headers.origin!==`http://${req.headers.host}`)fail('Invalid request origin',403);let chunks=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>3000000)fail('Image/request too large');chunks.push(chunk)}try{b=JSON.parse(Buffer.concat(chunks).toString()||'{}')}catch{fail('Invalid request')}}
 const token=(req.headers.cookie||'').match(/(?:^|; )session=([a-f0-9]+)/)?.[1];const session=sessions.get(token);let user=session&&session.expires>Date.now()?db.prepare('SELECT id,name,username,role FROM users WHERE id=?').get(session.id):null;
 const route=url.pathname;
 if(route==='/api/register'&&req.method==='POST'){const name=text(b.name,50),username=text(b.username,40).toLowerCase(),password=text(b.password,128);if(!/^[a-z0-9_.-]{3,40}$/.test(username))fail('Username: use 3–40 letters, numbers, dots or underscores.');if(password.length<8)fail('Use a password of at least 8 characters.');try{db.prepare('INSERT INTO users(name,username,password,role) VALUES(?,?,?,?)').run(name,username,hash(password),'voter')}catch{fail('That username is already registered.')}return json({ok:true})}
 if(route==='/api/login'&&req.method==='POST'){const u=db.prepare('SELECT * FROM users WHERE username=?').get(String(b.username).toLowerCase());if(!u||typeof b.password!=='string'||!verify(b.password,u.password))fail('Incorrect username or password.',401);const t=crypto.randomBytes(32).toString('hex');sessions.set(t,{id:u.id,expires:Date.now()+8*3600000});res.setHeader('Set-Cookie',`session=${t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`);return json({ok:true})}
 if(route==='/api/logout'&&req.method==='POST'){sessions.delete(token);res.setHeader('Set-Cookie','session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return json({ok:true})}
 if(!user)fail('Please log in.',401);
 const e=current();
 if(route==='/api/state'&&req.method==='GET'){
 const candidates=db.prepare('SELECT id,name,party,slogan,image FROM candidates WHERE election=? ORDER BY id').all(e.id);
 const voted=!!db.prepare('SELECT 1 FROM ballots WHERE election=? AND user=?').get(e.id,user.id);
 const out={user,election:e,candidates,voted};
 if(user.role==='admin'||e.status==='closed'){
 const {core,ids}=loadCore(e);runCore(core,2);const result=core.state();
 out.results=ids.map((id,i)=>({id,votes:result.votes[i]}));out.total=result.total;
 out.maximum=result.maximum;out.tieCount=result.ties;out.winnerIds=result.winners.map(i=>ids[i]);
 }
 if(user.role==='admin')out.voters=db.prepare("SELECT COUNT(*) n FROM users WHERE role='voter'").get().n;
 return json(out);
 }
 if(req.method!=='POST')fail('Unknown endpoint',404);
 if(route==='/api/vote'){
 if(user.role!=='voter')fail('Only voter accounts can cast ballots.',403);
 if(!Number.isSafeInteger(b.candidate))fail('Invalid candidate.');
 atomic(()=>{
 if(db.prepare('SELECT 1 FROM ballots WHERE election=? AND user=?').get(e.id,user.id))fail('You have already voted in this election.');
 const {ids,core}=loadCore(e);const index=ids.indexOf(b.candidate);if(index<0)fail('Invalid candidate.');
 runCore(core,1,index);
 db.prepare('INSERT INTO ballots VALUES(?,?,?)').run(e.id,user.id,b.candidate);
 saveCore(e,ids,core);
 });return json({ok:true});
 }
 if(user.role!=='admin')fail('Administrator access required.',403);
 if(route==='/api/candidate'){if(e.status!=='draft')fail('Candidate changes are allowed before voting starts.');const name=text(b.name,60),party=text(b.party,60),slogan=text(b.slogan,160);let image=b.image||'';if(image&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image))fail('Upload a PNG, JPEG or WebP image.');if(image.length>2800000)fail('Choose a smaller image.');if(db.prepare('SELECT COUNT(*) n FROM candidates WHERE election=?').get(e.id).n>=100)fail('Maximum 100 candidates per election.');atomic(()=>{db.prepare('INSERT INTO candidates(election,name,party,slogan,image) VALUES(?,?,?,?,?)').run(e.id,name,party,slogan,image);resetDraft(e)});return json({ok:true})}
 if(route==='/api/remove'){if(e.status!=='draft')fail('Candidate changes are allowed before voting starts.');atomic(()=>{db.prepare('DELETE FROM candidates WHERE id=? AND election=?').run(b.id,e.id);resetDraft(e)});return json({ok:true})}
 if(route==='/api/start'){if(e.status!=='draft')fail('Only a draft election can start.');if(db.prepare('SELECT COUNT(*) n FROM candidates WHERE election=?').get(e.id).n<2)fail('Add at least two candidates.');atomic(()=>{const {ids,core}=loadCore(e);runCore(core,4);saveCore(e,ids,core);db.prepare("UPDATE election SET status='open' WHERE id=?").run(e.id)});return json({ok:true})}
 if(route==='/api/close'){if(e.status!=='open')fail('Voting must be open to close it.');atomic(()=>{const {ids,core}=loadCore(e);runCore(core,3);saveCore(e,ids,core);db.prepare("UPDATE election SET status='closed' WHERE id=?").run(e.id)});return json({ok:true})}
 if(route==='/api/new'){if(e.status==='open')fail('Close the current election first.');atomic(()=>{db.prepare("INSERT INTO election(title,status) VALUES(?,'draft')").run(text(b.title,80));resetDraft(current())});return json({ok:true})}
 if(route==='/api/password'){if(typeof b.old!=='string'||!verify(b.old,db.prepare('SELECT password FROM users WHERE id=?').get(user.id).password))fail('Current password is incorrect.');if(typeof b.password!=='string'||b.password.length<8||b.password.length>128)fail('Use 8–128 characters.');db.prepare('UPDATE users SET password=? WHERE id=?').run(hash(b.password),user.id);return json({ok:true})}
 fail('Unknown endpoint',404);
 }catch(err){json({error:err.status?err.message:'The server could not complete the request.'},err.status||500)}
});
for(const election of db.prepare('SELECT * FROM election ORDER BY id').all())atomic(()=>loadCore(election));
const port=Number(process.env.PORT||8080);server.listen(port,'0.0.0.0',()=>{console.log(`Electronic Voting Machine Simulator: http://localhost:${port}\n8086 assembly voting core loaded: 290 bytes.\nAdmin: admin / Admin@12345 (change after login)\nKeep this window open. Ctrl+C stops the server.`);
if(process.env.EVM_OPEN_BROWSER==='1'&&process.platform==='win32')require('node:child_process').spawn('cmd.exe',['/d','/s','/c','start "" "http://localhost:'+port+'"'],{windowsHide:true});
});
server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'Port '+port+' is already in use. Stop your previous voting server and run START.bat again.':error.message);process.exitCode=1});

})().catch(err=>{console.error(err.message);process.exitCode=1});

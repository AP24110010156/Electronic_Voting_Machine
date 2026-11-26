'use strict';
// This bridge marshals bytes only. Arithmetic and result selection run in 8086 code.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {CPU8086}=require('./cpu8086');
const program=require('./machine-code');
const BASE=0x1000,SIZE=712;
const A={total:0x10c8,status:0x10ca,maximum:0x10cc,winner:0x10ce,ties:0x10d0,count:0x10d2,flags:0x1200};
const binary=fs.readFileSync(path.join(__dirname,'assembly/voting_core.bin'));
if(!binary.equals(Buffer.from(program.bytes)))throw Error('Assembly binary and embedded code differ. Rebuild the assembly.');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'assembly/build.json')));
for(const [file,expected] of Object.entries(manifest)){
 const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'assembly',file))).digest('hex');
 if(actual!==expected)throw Error('Assembly source or binary changed: run tools/rebuild.cjs before starting.');
}
class AssemblyCore{
 constructor(snapshot,count=0){this.cpu=new CPU8086(program);this.last=null;if(snapshot){const bytes=Buffer.from(snapshot,'base64');if(bytes.length!==SIZE)throw Error('Invalid saved assembly state');this.cpu.memory.set(bytes,BASE);const s=this.state();if(s.count>100||s.status>2||s.votes.reduce((a,b)=>a+b,0)>65535)throw Error('Invalid saved assembly counters');}else this.execute(0,count);}
 execute(command,candidate=0){if(!Number.isInteger(command)||!Number.isInteger(candidate)||candidate<0||candidate>65535)throw Error('Invalid assembly input');this.last=this.cpu.run(command,candidate);return this.last.code;}
 snapshot(){return Buffer.from(this.cpu.memory.slice(BASE,BASE+SIZE)).toString('base64');}
 state(){const word=a=>this.cpu.word(a),count=word(A.count);return {count,status:word(A.status),total:word(A.total),maximum:word(A.maximum),winner:word(A.winner),ties:word(A.ties),votes:Array.from({length:count},(_,i)=>word(BASE+2*i)),winners:Array.from({length:count},(_,i)=>i).filter(i=>word(A.flags+2*i)===1)};}
}
module.exports={AssemblyCore,A,program};

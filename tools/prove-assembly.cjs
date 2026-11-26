'use strict';
// A separate terminal demonstration. Nothing is added to either dashboard.
const {AssemblyCore}=require('../backend/assembly-core');
const c=new AssemblyCore(null,6);c.execute(4);
for(const i of [0,1,0,5])c.execute(1,i);
console.log('Executed backend/assembly/voting_core.bin (8086 machine code).');
console.log('Example: 6 candidates, votes for indices 0, 1, 0, 5.');
console.log('Trace from the last vote:');
for(const t of c.last.trace){
 if(t.writes.some(w=>w.address===0x100a)||t.instruction==='cmp dx, [MAXIMUM]'||t.instruction==='hlt'){
  console.log(t.address.toString(16).padStart(4,'0')+'h | '+t.bytes+' | '+t.instruction);
  for(const w of t.writes)console.log('  ['+w.address.toString(16)+'h] '+w.before+' -> '+w.after);
 }
}
c.execute(3);console.log('Assembly outputs after closing:',c.state());
console.log('These example votes do not touch your election database.');

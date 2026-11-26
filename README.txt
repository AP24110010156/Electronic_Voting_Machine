ELECTRONIC VOTING MACHINE SIMULATOR - FINAL ASSEMBLY EDITION

HOW TO RUN ON YOUR WINDOWS LAPTOP
1. Stop the previous project server: press Ctrl+C in its terminal.
2. Right-click this ZIP and select Extract All.
3. Open the extracted EVM_Final folder.
4. Double-click START.bat. Keep the command window open.
5. The browser opens once the server is ready.
   Address: http://localhost:8080

Your existing Node.js 20.18.0 is supported and was tested.
Node.js 24 also works. No npm install, Python, NASM installation or PATH
change is needed for normal use. All required runtime files are included.
The launcher accepts Node 20 or newer and can fall back to the Node installed
in C:\Program Files\nodejs if the normal node command is unavailable/too old.

MANUAL START (OPTIONAL)
Open a terminal in EVM_Final and run:
    node backend/server.js
Then open http://localhost:8080 yourself.

ADMIN LOGIN
Username: admin
Initial password: Admin@12345
Use Change password after login.

FEATURES PRESERVED
- Original dark interface, navigation and layout.
- Separate admin and voter dashboards.
- One administrator and multiple registered voter accounts.
- Candidate name, party name, slogan and uploaded party symbol.
- Up to 100 candidates; add/remove before voting starts.
- Admin start, close, new election, live counts and final result.
- One vote per account per election; confirmation before voting.
- Voter success message while voting is open; no live results exposed.
- Winner/party/symbol after closing; ties and no-vote elections handled.
- Existing profile image upload and admin password change.
- No assembly code, instruction trace, project overview or guide in the GUI.

WHAT ACTUALLY RUNS IN ASSEMBLY
backend/assembly/voting_core.asm is the main voting algorithm.
NASM assembled it into backend/assembly/voting_core.bin (290 bytes).
backend/cpu8086.js executes those real bytes using a limited 8086 emulator.
On an accepted vote the server loads saved emulated memory, sets AX=1 and
BX=candidate index, runs the assembly, and checks its return code.
The assembly checks election phase and candidate bounds, prevents 16-bit
overflow, increments the candidate counter, totals votes, compares counts,
and sets maximum, winner index, tie count and per-candidate winner flags.
Start and close also execute assembly commands. Result requests execute
assembly tallying. No SQL GROUP BY/COUNT query calculates candidate votes.
The GUI formats the assembly outputs; it does not choose the winning maximum.
The ballot record and assembly memory snapshot are saved as one operation.

OTHER LANGUAGES STILL HAVE SUPPORTING ROLES
HTML/CSS render the existing browser interface. JavaScript handles sessions,
permissions, image upload, database access and instruction emulation.
SQLite saves accounts, ballot records and assembly memory snapshots.
This is an assembly-driven voting core with a web GUI, not a GUI or operating
system written entirely in assembly. No physical 8086 or DOS is required.

MAIN ASSEMBLY FILE IN VS CODE
File > Open File > EVM_Final/backend/assembly/voting_core.asm
Or open EVM_Final as a folder, then expand backend > assembly.
It is a normal text file. No extension is needed to read it.

A SEPARATE TERMINAL DEMONSTRATION (DOES NOT ALTER YOUR ELECTION)
    node tools/prove-assembly.cjs
It prints a small instruction trace and the assembly outputs for sample votes.
This demonstration is never shown on the admin or voter pages.
For a quick automated correctness check:
    node tests/assembly.test.cjs
For full API, persistence and migration tests:
    node tests/integration.test.cjs
The integration test uses a temporary database and port 18086.

EXISTING DATA - OPTIONAL
This ZIP starts with a fresh database. To use your previous accounts/votes:
1. Stop the OLD server and keep a backup of its database.
2. Create EVM_Final/backend/data if it does not yet exist.
3. COPY the old backend/data/elections.sqlite into that folder.
4. Start the new server. It converts earlier elections by replaying each
   existing ballot through the assembly routine and saves the memory state.
Do not copy a live database while the old server is running.
Elections exceeding the new 16-bit capacity cannot be imported.

LIMITS
100 candidates and a total of 65,535 votes per election.
Candidate changes lock after starting. A new election keeps old database
records and resets the currently displayed poll.
One vote per account is enforced; self-registration does not verify a real
person. Use on a trusted demo network; this is an educational simulator.
Browser profile images retain the previous browser-local behavior.
Use private windows/separate browser profiles to test different accounts.
For another device on the same private Wi-Fi use http://YOUR-PC-LAN-IP:8080.

DEVELOPER REBUILD - ONLY IF YOU EDIT ASSEMBLY
The preassembled core is included. Ordinary users skip this step.
With NASM on PATH:
    node tools/rebuild.cjs
    node tests/assembly.test.cjs
Restart the server after rebuilding. The server checks assembly source and
binary hashes and refuses to start with an out-of-date build.
NASM syntax: BITS 16, CPU 8086, ORG 0. The binary is a host-executed core,
not a standalone DOS .COM program. CS=DS=0, flat 64 KiB teaching memory.
HLT yields to the host. The emulator implements the instructions required
by this core; it is not a full PC emulator or a cycle-accurate 8086.

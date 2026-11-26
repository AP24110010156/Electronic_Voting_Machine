; Electronic Voting Machine Simulator - executable 8086 voting core.
; NASM syntax. CS=DS=0. Executes in backend/cpu8086.js, not DOS.
; AX command: 0 reset (BX=candidate count 0..100), 1 vote (BX=index),
; 2 tally, 3 close, 4 start. HLT yields to the emulator host.
; AX return: 0 success, 1 invalid input, 2 wrong election phase,
; 3 counter full. STATUS: 0 draft, 1 open, 2 closed.
; Votes, totals, phase, maximum, ties and winner flags are assembly outputs.
BITS 16
CPU 8086
ORG 0
VOTES equ 0x1000
TOTAL equ 0x10C8
STATUS equ 0x10CA
MAXIMUM equ 0x10CC
WINNER equ 0x10CE
TIES equ 0x10D0
COUNT equ 0x10D2
WIN_FLAGS equ 0x1200
entry:
    cmp ax, 0
    je reset
    cmp ax, 1
    je vote
    cmp ax, 2
    je tally_jump
    cmp ax, 3
    je close
    cmp ax, 4
    je start
invalid:
    mov ax, 1
    hlt
wrong_phase:
    mov ax, 2
    hlt
full:
    mov ax, 3
    hlt
tally_jump:
    jmp tally
reset:
    cmp bx, 100
    ja invalid
    mov si, VOTES
    mov cx, 356
.clear:
    mov word [si], 0
    add si, 2
    loop .clear
    mov [COUNT], bx
    mov word [WINNER], 0xFFFF
    xor ax, ax
    hlt
start:
    cmp word [STATUS], 0
    jne wrong_phase
    cmp word [COUNT], 2
    jb invalid
    mov word [STATUS], 1
    xor ax, ax
    hlt
vote:
    cmp word [STATUS], 1
    jne wrong_phase
    cmp bx, [COUNT]
    jae invalid
    cmp word [TOTAL], 0xFFFF
    je full
    add bx, bx
    inc word [VOTES + bx]
    inc word [TOTAL]
    jmp tally
close:
    cmp word [STATUS], 1
    jne wrong_phase
    mov word [STATUS], 2
    jmp tally
tally:
    mov word [TOTAL], 0
    mov word [MAXIMUM], 0
    mov word [WINNER], 0xFFFF
    mov word [TIES], 0
    mov si, WIN_FLAGS
    mov cx, 100
.clear_flags:
    mov word [si], 0
    add si, 2
    loop .clear_flags
    mov cx, [COUNT]
    cmp cx, 0
    je .done
    mov si, VOTES
    xor bx, bx
.next:
    mov dx, [si]
    add [TOTAL], dx
    cmp dx, [MAXIMUM]
    ja .new_max
    jb .continue
    inc word [TIES]
    jmp .continue
.new_max:
    mov [MAXIMUM], dx
    mov [WINNER], bx
    mov word [TIES], 1
.continue:
    add si, 2
    inc bx
    loop .next
    cmp word [TOTAL], 0
    jne .mark_winners
    mov word [WINNER], 0xFFFF
    mov word [TIES], 0
    jmp .done
.mark_winners:
    mov cx, [COUNT]
    mov si, VOTES
    xor bx, bx
.mark_next:
    mov dx, [si]
    cmp dx, [MAXIMUM]
    jne .mark_continue
    mov word [WIN_FLAGS + bx], 1
.mark_continue:
    add si, 2
    add bx, 2
    loop .mark_next
.done:
    xor ax, ax
    hlt

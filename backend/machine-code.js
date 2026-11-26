/* Generated from backend/assembly/voting_core.asm by tools/rebuild.cjs. */
(function(root){ const program = {
  "bytes": [
    131,
    248,
    0,
    116,
    34,
    131,
    248,
    1,
    116,
    85,
    131,
    248,
    2,
    116,
    22,
    131,
    248,
    3,
    116,
    107,
    131,
    248,
    4,
    116,
    47,
    184,
    1,
    0,
    244,
    184,
    2,
    0,
    244,
    184,
    3,
    0,
    244,
    235,
    103,
    131,
    251,
    100,
    119,
    237,
    190,
    0,
    16,
    185,
    100,
    1,
    199,
    4,
    0,
    0,
    131,
    198,
    2,
    226,
    247,
    137,
    30,
    210,
    16,
    199,
    6,
    206,
    16,
    255,
    255,
    49,
    192,
    244,
    131,
    62,
    202,
    16,
    0,
    117,
    206,
    131,
    62,
    210,
    16,
    2,
    114,
    195,
    199,
    6,
    202,
    16,
    1,
    0,
    49,
    192,
    244,
    131,
    62,
    202,
    16,
    1,
    117,
    183,
    59,
    30,
    210,
    16,
    115,
    173,
    131,
    62,
    200,
    16,
    255,
    116,
    174,
    1,
    219,
    255,
    135,
    0,
    16,
    255,
    6,
    200,
    16,
    235,
    15,
    131,
    62,
    202,
    16,
    1,
    117,
    151,
    199,
    6,
    202,
    16,
    2,
    0,
    235,
    0,
    199,
    6,
    200,
    16,
    0,
    0,
    199,
    6,
    204,
    16,
    0,
    0,
    199,
    6,
    206,
    16,
    255,
    255,
    199,
    6,
    208,
    16,
    0,
    0,
    190,
    0,
    18,
    185,
    100,
    0,
    199,
    4,
    0,
    0,
    131,
    198,
    2,
    226,
    247,
    139,
    14,
    210,
    16,
    131,
    249,
    0,
    116,
    97,
    190,
    0,
    16,
    49,
    219,
    139,
    20,
    1,
    22,
    200,
    16,
    59,
    22,
    204,
    16,
    119,
    8,
    114,
    20,
    255,
    6,
    208,
    16,
    235,
    14,
    137,
    22,
    204,
    16,
    137,
    30,
    206,
    16,
    199,
    6,
    208,
    16,
    1,
    0,
    131,
    198,
    2,
    67,
    226,
    216,
    131,
    62,
    200,
    16,
    0,
    117,
    14,
    199,
    6,
    206,
    16,
    255,
    255,
    199,
    6,
    208,
    16,
    0,
    0,
    235,
    31,
    139,
    14,
    210,
    16,
    190,
    0,
    16,
    49,
    219,
    139,
    20,
    59,
    22,
    204,
    16,
    117,
    6,
    199,
    135,
    0,
    18,
    1,
    0,
    131,
    198,
    2,
    131,
    195,
    2,
    226,
    234,
    49,
    192,
    244
  ],
  "listing": {
    "0": {
      "line": 20,
      "bytes": "83 F8 00",
      "instruction": "cmp ax, 0"
    },
    "3": {
      "line": 21,
      "bytes": "74 22",
      "instruction": "je reset"
    },
    "5": {
      "line": 22,
      "bytes": "83 F8 01",
      "instruction": "cmp ax, 1"
    },
    "8": {
      "line": 23,
      "bytes": "74 55",
      "instruction": "je vote"
    },
    "10": {
      "line": 24,
      "bytes": "83 F8 02",
      "instruction": "cmp ax, 2"
    },
    "13": {
      "line": 25,
      "bytes": "74 16",
      "instruction": "je tally_jump"
    },
    "15": {
      "line": 26,
      "bytes": "83 F8 03",
      "instruction": "cmp ax, 3"
    },
    "18": {
      "line": 27,
      "bytes": "74 6B",
      "instruction": "je close"
    },
    "20": {
      "line": 28,
      "bytes": "83 F8 04",
      "instruction": "cmp ax, 4"
    },
    "23": {
      "line": 29,
      "bytes": "74 2F",
      "instruction": "je start"
    },
    "25": {
      "line": 31,
      "bytes": "B8 01 00",
      "instruction": "mov ax, 1"
    },
    "28": {
      "line": 32,
      "bytes": "F4",
      "instruction": "hlt"
    },
    "29": {
      "line": 34,
      "bytes": "B8 02 00",
      "instruction": "mov ax, 2"
    },
    "32": {
      "line": 35,
      "bytes": "F4",
      "instruction": "hlt"
    },
    "33": {
      "line": 37,
      "bytes": "B8 03 00",
      "instruction": "mov ax, 3"
    },
    "36": {
      "line": 38,
      "bytes": "F4",
      "instruction": "hlt"
    },
    "37": {
      "line": 40,
      "bytes": "EB 67",
      "instruction": "jmp tally"
    },
    "39": {
      "line": 42,
      "bytes": "83 FB 64",
      "instruction": "cmp bx, 100"
    },
    "42": {
      "line": 43,
      "bytes": "77 ED",
      "instruction": "ja invalid"
    },
    "44": {
      "line": 44,
      "bytes": "BE 00 10",
      "instruction": "mov si, VOTES"
    },
    "47": {
      "line": 45,
      "bytes": "B9 64 01",
      "instruction": "mov cx, 356"
    },
    "50": {
      "line": 47,
      "bytes": "C7 04 00 00",
      "instruction": "mov word [si], 0"
    },
    "54": {
      "line": 48,
      "bytes": "83 C6 02",
      "instruction": "add si, 2"
    },
    "57": {
      "line": 49,
      "bytes": "E2 F7",
      "instruction": "loop .clear"
    },
    "59": {
      "line": 50,
      "bytes": "89 1E D2 10",
      "instruction": "mov [COUNT], bx"
    },
    "63": {
      "line": 51,
      "bytes": "C7 06 CE 10 FF FF",
      "instruction": "mov word [WINNER], 0xFFFF"
    },
    "69": {
      "line": 52,
      "bytes": "31 C0",
      "instruction": "xor ax, ax"
    },
    "71": {
      "line": 53,
      "bytes": "F4",
      "instruction": "hlt"
    },
    "72": {
      "line": 55,
      "bytes": "83 3E CA 10 00",
      "instruction": "cmp word [STATUS], 0"
    },
    "77": {
      "line": 56,
      "bytes": "75 CE",
      "instruction": "jne wrong_phase"
    },
    "79": {
      "line": 57,
      "bytes": "83 3E D2 10 02",
      "instruction": "cmp word [COUNT], 2"
    },
    "84": {
      "line": 58,
      "bytes": "72 C3",
      "instruction": "jb invalid"
    },
    "86": {
      "line": 59,
      "bytes": "C7 06 CA 10 01 00",
      "instruction": "mov word [STATUS], 1"
    },
    "92": {
      "line": 60,
      "bytes": "31 C0",
      "instruction": "xor ax, ax"
    },
    "94": {
      "line": 61,
      "bytes": "F4",
      "instruction": "hlt"
    },
    "95": {
      "line": 63,
      "bytes": "83 3E CA 10 01",
      "instruction": "cmp word [STATUS], 1"
    },
    "100": {
      "line": 64,
      "bytes": "75 B7",
      "instruction": "jne wrong_phase"
    },
    "102": {
      "line": 65,
      "bytes": "3B 1E D2 10",
      "instruction": "cmp bx, [COUNT]"
    },
    "106": {
      "line": 66,
      "bytes": "73 AD",
      "instruction": "jae invalid"
    },
    "108": {
      "line": 67,
      "bytes": "83 3E C8 10 FF",
      "instruction": "cmp word [TOTAL], 0xFFFF"
    },
    "113": {
      "line": 68,
      "bytes": "74 AE",
      "instruction": "je full"
    },
    "115": {
      "line": 69,
      "bytes": "01 DB",
      "instruction": "add bx, bx"
    },
    "117": {
      "line": 70,
      "bytes": "FF 87 00 10",
      "instruction": "inc word [VOTES + bx]"
    },
    "121": {
      "line": 71,
      "bytes": "FF 06 C8 10",
      "instruction": "inc word [TOTAL]"
    },
    "125": {
      "line": 72,
      "bytes": "EB 0F",
      "instruction": "jmp tally"
    },
    "127": {
      "line": 74,
      "bytes": "83 3E CA 10 01",
      "instruction": "cmp word [STATUS], 1"
    },
    "132": {
      "line": 75,
      "bytes": "75 97",
      "instruction": "jne wrong_phase"
    },
    "134": {
      "line": 76,
      "bytes": "C7 06 CA 10 02 00",
      "instruction": "mov word [STATUS], 2"
    },
    "140": {
      "line": 77,
      "bytes": "EB 00",
      "instruction": "jmp tally"
    },
    "142": {
      "line": 79,
      "bytes": "C7 06 C8 10 00 00",
      "instruction": "mov word [TOTAL], 0"
    },
    "148": {
      "line": 80,
      "bytes": "C7 06 CC 10 00 00",
      "instruction": "mov word [MAXIMUM], 0"
    },
    "154": {
      "line": 81,
      "bytes": "C7 06 CE 10 FF FF",
      "instruction": "mov word [WINNER], 0xFFFF"
    },
    "160": {
      "line": 82,
      "bytes": "C7 06 D0 10 00 00",
      "instruction": "mov word [TIES], 0"
    },
    "166": {
      "line": 83,
      "bytes": "BE 00 12",
      "instruction": "mov si, WIN_FLAGS"
    },
    "169": {
      "line": 84,
      "bytes": "B9 64 00",
      "instruction": "mov cx, 100"
    },
    "172": {
      "line": 86,
      "bytes": "C7 04 00 00",
      "instruction": "mov word [si], 0"
    },
    "176": {
      "line": 87,
      "bytes": "83 C6 02",
      "instruction": "add si, 2"
    },
    "179": {
      "line": 88,
      "bytes": "E2 F7",
      "instruction": "loop .clear_flags"
    },
    "181": {
      "line": 89,
      "bytes": "8B 0E D2 10",
      "instruction": "mov cx, [COUNT]"
    },
    "185": {
      "line": 90,
      "bytes": "83 F9 00",
      "instruction": "cmp cx, 0"
    },
    "188": {
      "line": 91,
      "bytes": "74 61",
      "instruction": "je .done"
    },
    "190": {
      "line": 92,
      "bytes": "BE 00 10",
      "instruction": "mov si, VOTES"
    },
    "193": {
      "line": 93,
      "bytes": "31 DB",
      "instruction": "xor bx, bx"
    },
    "195": {
      "line": 95,
      "bytes": "8B 14",
      "instruction": "mov dx, [si]"
    },
    "197": {
      "line": 96,
      "bytes": "01 16 C8 10",
      "instruction": "add [TOTAL], dx"
    },
    "201": {
      "line": 97,
      "bytes": "3B 16 CC 10",
      "instruction": "cmp dx, [MAXIMUM]"
    },
    "205": {
      "line": 98,
      "bytes": "77 08",
      "instruction": "ja .new_max"
    },
    "207": {
      "line": 99,
      "bytes": "72 14",
      "instruction": "jb .continue"
    },
    "209": {
      "line": 100,
      "bytes": "FF 06 D0 10",
      "instruction": "inc word [TIES]"
    },
    "213": {
      "line": 101,
      "bytes": "EB 0E",
      "instruction": "jmp .continue"
    },
    "215": {
      "line": 103,
      "bytes": "89 16 CC 10",
      "instruction": "mov [MAXIMUM], dx"
    },
    "219": {
      "line": 104,
      "bytes": "89 1E CE 10",
      "instruction": "mov [WINNER], bx"
    },
    "223": {
      "line": 105,
      "bytes": "C7 06 D0 10 01 00",
      "instruction": "mov word [TIES], 1"
    },
    "229": {
      "line": 107,
      "bytes": "83 C6 02",
      "instruction": "add si, 2"
    },
    "232": {
      "line": 108,
      "bytes": "43",
      "instruction": "inc bx"
    },
    "233": {
      "line": 109,
      "bytes": "E2 D8",
      "instruction": "loop .next"
    },
    "235": {
      "line": 110,
      "bytes": "83 3E C8 10 00",
      "instruction": "cmp word [TOTAL], 0"
    },
    "240": {
      "line": 111,
      "bytes": "75 0E",
      "instruction": "jne .mark_winners"
    },
    "242": {
      "line": 112,
      "bytes": "C7 06 CE 10 FF FF",
      "instruction": "mov word [WINNER], 0xFFFF"
    },
    "248": {
      "line": 113,
      "bytes": "C7 06 D0 10 00 00",
      "instruction": "mov word [TIES], 0"
    },
    "254": {
      "line": 114,
      "bytes": "EB 1F",
      "instruction": "jmp .done"
    },
    "256": {
      "line": 116,
      "bytes": "8B 0E D2 10",
      "instruction": "mov cx, [COUNT]"
    },
    "260": {
      "line": 117,
      "bytes": "BE 00 10",
      "instruction": "mov si, VOTES"
    },
    "263": {
      "line": 118,
      "bytes": "31 DB",
      "instruction": "xor bx, bx"
    },
    "265": {
      "line": 120,
      "bytes": "8B 14",
      "instruction": "mov dx, [si]"
    },
    "267": {
      "line": 121,
      "bytes": "3B 16 CC 10",
      "instruction": "cmp dx, [MAXIMUM]"
    },
    "271": {
      "line": 122,
      "bytes": "75 06",
      "instruction": "jne .mark_continue"
    },
    "273": {
      "line": 123,
      "bytes": "C7 87 00 12 01 00",
      "instruction": "mov word [WIN_FLAGS + bx], 1"
    },
    "279": {
      "line": 125,
      "bytes": "83 C6 02",
      "instruction": "add si, 2"
    },
    "282": {
      "line": 126,
      "bytes": "83 C3 02",
      "instruction": "add bx, 2"
    },
    "285": {
      "line": 127,
      "bytes": "E2 EA",
      "instruction": "loop .mark_next"
    },
    "287": {
      "line": 129,
      "bytes": "31 C0",
      "instruction": "xor ax, ax"
    },
    "289": {
      "line": 130,
      "bytes": "F4",
      "instruction": "hlt"
    }
  }
};
if(typeof module!=="undefined" && module.exports) module.exports=program;
root.VOTING_PROGRAM=program;
})(typeof globalThis!=="undefined"?globalThis:this);

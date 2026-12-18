/* Level layouts. Texts are in config.js (levels[i]); this file is geometry.
   x positions in world units (the screen is 320 wide), floor at y = 150.
   Entity types:
     desk {x,w} · box {x,w,h} · counter {x,w} · table {x,w} · printer {x}   solid, you can stand on them
     chair {x,range} rolling hazard · cables {x,w} trip hazard
     zombie {x,range,sit,variant} · pickup {kind,x,y}
     coffeeMachine {x} · fiveMinutes {x} · deco {kind,x}
     trigger {x,event}  starts an office event when the player passes x
     alert {x,alert}    a short alert banner (config.alerts) when the player passes x
     door {x,type2,needs}  the end of the level ('badge' | 'supplies'); type2 'elevator' = finale
     Publicis Sapient office: elevator {x,display} · sofa {x,final} (E = sit: energy + checkpoint)
       logo {x,y} sign with the original logo · glasslogo {x,y} · foorban {x} fridge (E: supplies) · reception {x} · eotm {x,y} · postits {x,y}
       mug {x,y} · laptop {x,y} · laptopLow {x,y} · badges {x} · meetingSign {x,y} · egg {x,egg,r} (easter egg line, config.office.eggs)
     start: the player's x at the beginning of the level                               */
(function () {
  const TLC = window.TLC;
  TLC.LEVELS = [
    {
      room: 'openspace', width: 1450, music: 'office', start: 140,
      entities: [
        // reception: elevator (out of service), the yellow sofa, the logo sign
        { type: 'wall', x: -10, w: 250 },
        { type: 'elevator', x: 12, display: 'out' },
        { type: 'egg', x: 70, egg: 'elevatorOutQuip', r: 40 },
        { type: 'sofa', x: 62, sleeper: true },
        { type: 'reception', x: 168 },
        { type: 'logo', x: 167, y: 40 },
        { type: 'deco', kind: 'plant', x: 236 },
        { type: 'eotm', x: 262, y: 56 },
        { type: 'egg', x: 275, egg: 'eotm', r: 18 },
        { type: 'trigger', x: 222, event: 'meeting0900' },
        { type: 'desk', x: 300 },
        { type: 'zombie', x: 325, sit: true, variant: 2 },
        { type: 'egg', x: 330, egg: 'worker', r: 20 },
        { type: 'pickup', kind: 'coffee', x: 390, y: 118 },
        { type: 'cables', x: 412, w: 26 },
        { type: 'desk', x: 480 }, { type: 'desk', x: 526, bare: true },
        { type: 'mug', x: 520, y: 131 },
        { type: 'egg', x: 520, egg: 'mug', r: 16 },
        { type: 'laptopLow', x: 538, y: 131 },
        { type: 'egg', x: 546, egg: 'laptop', r: 12 },
        { type: 'postits', x: 487, y: 108 },
        { type: 'pickup', kind: 'snack', x: 548, y: 104 },
        { type: 'zombie', x: 650, range: 50, variant: 0 },
        { type: 'glasslogo', x: 590, y: 40 },
        { type: 'badges', x: 612 },
        { type: 'egg', x: 612, egg: 'badges', r: 14 },
        { type: 'alert', x: 700, alert: 'wifi' },
        { type: 'chair', x: 730, range: 40 },
        { type: 'box', x: 790, w: 18, h: 14 }, { type: 'box', x: 808, w: 18, h: 28 },
        { type: 'pickup', kind: 'coffee', x: 817, y: 98 },
        // the secret: double jump from the top of the boxes
        { type: 'pickup', kind: 'golden', x: 830, y: 16 },
        { type: 'trigger', x: 840, event: 'printer', at: 910 },
        { type: 'printer', x: 910 },
        { type: 'coffeeMachine', x: 952 },
        { type: 'deco', kind: 'watercooler', x: 985 },
        { type: 'zombie', x: 1010, range: 40, variant: 4 },
        { type: 'desk', x: 1080, screenColor: '#7a3c3c' },
        { type: 'pickup', kind: 'badge', x: 1103, y: 112 },
        { type: 'cables', x: 1160, w: 24 },
        { type: 'zombie', x: 1230, sit: true, variant: 1 },
        { type: 'deco', kind: 'plant', x: 1340 },
        { type: 'door', x: 1390, type2: 'office', needs: 'badge' }
      ]
    },
    {
      room: 'meeting', width: 1120, music: 'office',
      entities: [
        { type: 'meetingSign', x: 14, y: 92 },
        { type: 'egg', x: 120, egg: 'meeting', r: 30 },
        { type: 'table', x: 110, w: 130 },
        { type: 'zombie', x: 140, sit: true, variant: 3 },
        { type: 'zombie', x: 215, sit: true, variant: 0 },
        { type: 'pickup', kind: 'coffee', x: 175, y: 116 },
        { type: 'laptop', x: 194, y: 134 },
        { type: 'egg', x: 205, egg: 'camoff', r: 22 },
        { type: 'trigger', x: 290, event: 'call' },
        { type: 'chair', x: 400, range: 45 },
        { type: 'alert', x: 480, alert: 'replyAll' },
        { type: 'zombie', x: 520, range: 40, variant: 1 },
        { type: 'box', x: 590, w: 20, h: 16 },
        { type: 'pickup', kind: 'snack', x: 600, y: 112 },
        { type: 'table', x: 660, w: 90 },
        { type: 'trigger', x: 690, event: 'feedback' },
        { type: 'zombie', x: 800, range: 50, variant: 4 },
        { type: 'cables', x: 870, w: 26 },
        { type: 'pickup', kind: 'coffee', x: 930, y: 120 },
        { type: 'zombie', x: 990, range: 30, variant: 2 },
        { type: 'door', x: 1070, type2: 'meeting' }
      ]
    },
    {
      room: 'kitchen', width: 1240, music: 'office',
      entities: [
        { type: 'desk', x: 90, w: 80, bare: true },
        { type: 'pickup', kind: 'supplies', x: 130, y: 118 },
        { type: 'foorban', x: 186 },
        { type: 'zombie', x: 270, range: 30, variant: 3 },
        { type: 'trigger', x: 300, event: 'coffee' },
        { type: 'coffeeMachine', x: 370 },
        { type: 'cables', x: 430, w: 24 },
        { type: 'box', x: 490, w: 20, h: 18 }, { type: 'box', x: 510, w: 20, h: 36 },
        { type: 'pickup', kind: 'supplies', x: 520, y: 98 },
        { type: 'zombie', x: 600, range: 45, variant: 0 },
        { type: 'alert', x: 560, alert: 'slides' },
        { type: 'chair', x: 680, range: 40 },
        { type: 'trigger', x: 720, event: 'battery' },
        { type: 'desk', x: 760, w: 64, bare: true },
        { type: 'pickup', kind: 'charger', x: 792, y: 116 },
        { type: 'zombie', x: 880, range: 40, variant: 1 },
        { type: 'pickup', kind: 'supplies', x: 960, y: 120 },
        { type: 'deco', kind: 'watercooler', x: 1020 },
        { type: 'zombie', x: 1060, sit: true, variant: 4 },
        { type: 'pickup', kind: 'supplies', x: 1110, y: 120 },
        { type: 'deco', kind: 'plant', x: 1140 },
        { type: 'door', x: 1180, type2: 'office', needs: 'supplies', noReader: true }
      ]
    },
    {
      room: 'escape', width: 1620, music: 'escape', horde: true,
      entities: [
        { type: 'box', x: 210, w: 20, h: 18 },
        { type: 'cables', x: 300, w: 26 },
        { type: 'pickup', kind: 'coffee', x: 380, y: 120 },
        { type: 'chair', x: 450, range: 35 },
        { type: 'desk', x: 540, bare: true },
        { type: 'zombie', x: 640, range: 30, variant: 2 },
        { type: 'box', x: 720, w: 20, h: 16 }, { type: 'box', x: 740, w: 20, h: 32 },
        { type: 'pickup', kind: 'snack', x: 750, y: 102 },
        { type: 'cables', x: 840, w: 24 },
        { type: 'badges', x: 880 },
        { type: 'zombie', x: 930, range: 35, variant: 0 },
        { type: 'alert', x: 980, alert: 'ooo' },
        { type: 'chair', x: 1020, range: 30 },
        { type: 'pickup', kind: 'coffee', x: 1090, y: 120 },
        { type: 'box', x: 1150, w: 22, h: 18 },
        { type: 'fiveMinutes', x: 1300 },
        // the lobby: the yellow sofa next to the elevator, the way out
        { type: 'wall', x: 1384, w: 250 },
        { type: 'deco', kind: 'plant', x: 1404 },
        { type: 'sofa', x: 1440, final: true },
        { type: 'logo', x: 1439, y: 56 },
        { type: 'door', x: 1540, type2: 'elevator' }
      ]
    }
  ];
})();

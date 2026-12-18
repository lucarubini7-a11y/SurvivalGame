/* Level layouts. Texts are in config.js (levels[i]); this file is geometry.
   x positions in world units (the screen is 320 wide), floor at y = 150.
   Entity types:
     desk {x,w} · box {x,w,h} · counter {x,w} · table {x,w} · printer {x}   solid, you can stand on them
     chair {x,range} rolling hazard · cables {x,w} trip hazard
     zombie {x,range,sit,variant} · pickup {kind,x,y}
     coffeeMachine {x} · fiveMinutes {x} · deco {kind,x}
     trigger {x,event}  starts an office event when the player passes x
     door {x,type,needs}  the end of the level ('badge' | 'supplies')            */
(function () {
  const TLC = window.TLC;
  TLC.LEVELS = [
    {
      room: 'openspace', width: 1300, music: 'office',
      entities: [
        { type: 'deco', kind: 'plant', x: 40 },
        { type: 'trigger', x: 70, event: 'meeting0900' },
        { type: 'desk', x: 150 },
        { type: 'zombie', x: 175, sit: true, variant: 2 },
        { type: 'pickup', kind: 'coffee', x: 240, y: 118 },
        { type: 'cables', x: 262, w: 26 },
        { type: 'desk', x: 330 }, { type: 'desk', x: 376, bare: true },
        { type: 'pickup', kind: 'snack', x: 398, y: 104 },
        { type: 'zombie', x: 500, range: 50, variant: 0 },
        { type: 'chair', x: 580, range: 40 },
        { type: 'box', x: 640, w: 18, h: 14 }, { type: 'box', x: 658, w: 18, h: 28 },
        { type: 'pickup', kind: 'coffee', x: 667, y: 98 },
        { type: 'trigger', x: 690, event: 'printer', at: 760 },
        { type: 'printer', x: 760 },
        { type: 'deco', kind: 'watercooler', x: 820 },
        { type: 'zombie', x: 860, range: 40, variant: 4 },
        { type: 'desk', x: 930, screenColor: '#7a3c3c' },
        { type: 'pickup', kind: 'badge', x: 953, y: 112 },
        { type: 'cables', x: 1010, w: 24 },
        { type: 'zombie', x: 1080, sit: true, variant: 1 },
        { type: 'deco', kind: 'plant', x: 1190 },
        { type: 'door', x: 1240, type2: 'office', needs: 'badge' }
      ]
    },
    {
      room: 'meeting', width: 1120, music: 'office',
      entities: [
        { type: 'table', x: 110, w: 130 },
        { type: 'zombie', x: 140, sit: true, variant: 3 },
        { type: 'zombie', x: 215, sit: true, variant: 0 },
        { type: 'pickup', kind: 'coffee', x: 175, y: 116 },
        { type: 'trigger', x: 290, event: 'call' },
        { type: 'chair', x: 400, range: 45 },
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
        { type: 'counter', x: 90, w: 80 },
        { type: 'pickup', kind: 'supplies', x: 130, y: 118 },
        { type: 'deco', kind: 'fridge', x: 190 },
        { type: 'zombie', x: 270, range: 30, variant: 3 },
        { type: 'trigger', x: 300, event: 'coffee' },
        { type: 'coffeeMachine', x: 370 },
        { type: 'cables', x: 430, w: 24 },
        { type: 'box', x: 490, w: 20, h: 18 }, { type: 'box', x: 510, w: 20, h: 36 },
        { type: 'pickup', kind: 'supplies', x: 520, y: 98 },
        { type: 'zombie', x: 600, range: 45, variant: 0 },
        { type: 'chair', x: 680, range: 40 },
        { type: 'trigger', x: 720, event: 'battery' },
        { type: 'counter', x: 760, w: 64 },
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
      room: 'escape', width: 1500, music: 'escape', horde: true,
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
        { type: 'zombie', x: 930, range: 35, variant: 0 },
        { type: 'chair', x: 1020, range: 30 },
        { type: 'pickup', kind: 'coffee', x: 1090, y: 120 },
        { type: 'box', x: 1150, w: 22, h: 18 },
        { type: 'fiveMinutes', x: 1300 },
        { type: 'door', x: 1440, type2: 'exit' }
      ]
    }
  ];
})();

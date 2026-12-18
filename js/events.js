/* Office events: each one is a small module with the same shape.
     start(G, ev)            show the notification, play the sound, set things up
     update(G, ev, dt)       return true when the event is over
     choose(G, ev, i)        (optional) the player picked choice i
     interact(G, ev)         (optional) action key pressed while the event runs
   G is the play scene (see js/scenes/play.js). Texts come from config.events. */
(function () {
  const TLC = window.TLC;
  const S = () => TLC.Audio.sfx;
  const E = id => TLC.config.events[id];

  TLC.Events = {
    call: {
      start(G, ev) {
        const T = E('call');
        G.toast(ev, { app: T.app, title: T.title, body: T.body, choices: T.choices, icon: 'call' });
        TLC.Audio.ring(true);
        ev.deadline = 7;
      },
      choose(G, ev, i) {
        const T = E('call');
        G.closeToast(ev);
        ev.choice = i; ev.at = ev.t;
        if (i === 0) {
          TLC.Audio.ring(false); S().pickup();
          G.freeze(3.2, 'phone');
          G.say(T.acceptQuip, 3.2);
        } else {
          G.say(T.ignoreQuip, 3);
          G.effects.zombieMul = 1.9;
          G.wakeZombies(240);
        }
      },
      update(G, ev) {
        if (ev.choice === undefined) { if (ev.t > ev.deadline) this.choose(G, ev, 1); return false; }
        if (ev.choice === 0 && ev.t > ev.at + 3.25 && !ev.rewarded) {
          ev.rewarded = true; G.addEnergy(40); G.float(E('call').acceptReward, G.player.x, G.player.y - 44, TLC.C.lime);
          S().coin(30);
        }
        if (ev.choice === 1 && ev.t > ev.at + 4.5) { TLC.Audio.ring(false); G.effects.zombieMul = 1; return true; }
        return ev.choice === 0 && ev.t > ev.at + 3.6;
      },
      end() { TLC.Audio.ring(false); }
    },

    meeting0900: {
      start(G, ev) {
        const T = E('meeting0900');
        G.toast(ev, { app: T.app, title: T.title, body: T.body, choices: T.choices, icon: 'calendar' });
        S().ding();
        ev.deadline = 8;
      },
      choose(G, ev, i) {
        const T = E('meeting0900');
        G.closeToast(ev);
        ev.choice = i; ev.at = ev.t;
        if (i === 0) {
          G.freeze(2, 'idle');
          G.say(T.joinQuip, 3);
          G.spawnPickup('snack', G.player.x + 26, 120);
        } else {
          G.say(T.declineQuip, 3);
          G.spawnZombie(G.cam - 24, { chase: true, variant: 4 });
        }
      },
      update(G, ev) {
        if (ev.choice === undefined) { if (ev.t > ev.deadline) this.choose(G, ev, 1); return false; }
        return ev.t > ev.at + 2.2;
      }
    },

    feedback: {
      start(G, ev) {
        const T = E('feedback');
        G.toast(ev, { app: T.app, title: T.title, body: T.body, choices: T.choices, icon: 'mail' });
        S().mail();
        ev.deadline = 7;
      },
      choose(G, ev, i) {
        const T = E('feedback');
        G.closeToast(ev);
        ev.choice = i; ev.at = ev.t;
        if (i === 0) { G.addEnergy(-25); G.say(T.replyQuip, 3); S().bonk(); }
        else { G.say(T.readQuip, 3); G.spawnZombie(G.cam - 24, { chase: true, variant: 3 }); }
      },
      update(G, ev) {
        if (ev.choice === undefined) { if (ev.t > ev.deadline) this.choose(G, ev, 1); return false; }
        return ev.t > ev.at + 0.5;
      }
    },

    printer: {
      start(G, ev) {
        const T = E('printer');
        G.toast(ev, { app: T.app, title: T.title, body: T.body, icon: 'printer', duration: 3.2 });
        G.say(T.quip, 3);
        ev.printer = G.entities.find(e => e.type === 'printer' && Math.abs(e.x - (ev.def.at || e.x)) < 5);
        if (ev.printer) ev.printer.state = 'jam';
        ev.next = 0.4; ev.n = 0;
        S().printer();
      },
      update(G, ev) {
        if (!ev.printer) return true;
        if (ev.t > ev.next && ev.n < 7) {
          ev.next += 0.7; ev.n++;
          const high = ev.n % 3 === 0;
          G.spawnPaper(ev.printer.x + 2, high ? 128 : 142, -105 - ev.n * 4);
          S().paper();
        }
        if (ev.n >= 7 && ev.t > ev.next + 0.5) { ev.printer.state = 'ok'; return true; }
        return false;
      }
    },

    coffee: {
      start(G, ev) {
        const T = E('coffee');
        G.toast(ev, { app: T.app, title: T.title, body: T.body, icon: 'coffee', duration: 3.5 });
        S().clunk();
        ev.machine = G.entities.find(e => e.type === 'coffeeMachine');
        if (ev.machine) ev.machine.state = 'broken';
        G.effects.drain = TLC.config.difficulty.energyDrainNoCoffee;
        ev.hits = 0;
      },
      near(G, ev) { return ev.machine && Math.abs(G.player.x - (ev.machine.x + 12)) < 22 && G.player.y > 120; },
      prompt(G, ev) { return this.near(G, ev) && ev.machine.state !== 'fixed' ? { text: E('coffee').hint, x: ev.machine.x + 12, y: 104 } : null; },
      interact(G, ev) {
        if (!this.near(G, ev) || ev.machine.state === 'fixed') return false;
        ev.hits++;
        ev.machine.state = 'hit'; ev.hitAt = ev.t;
        G.player.bangT = 0.35;
        TLC.shake(1.5, 0.15); S().clunk();
        if (ev.hits >= 3) {
          ev.machine.state = 'fixed';
          G.effects.drain = null;
          G.addEnergy(100);
          G.say(E('coffee').fixedQuip, 3);
          G.float('FULL ENERGY!', ev.machine.x + 12, 96, TLC.C.lime);
          S().gurgle();
        }
        return true;
      },
      update(G, ev) {
        if (ev.machine && ev.machine.state === 'hit' && ev.t > ev.hitAt + 0.3) ev.machine.state = 'broken';
        return ev.machine ? ev.machine.state === 'fixed' && ev.t > ev.hitAt + 1 : true;
      },
      end(G) { G.effects.drain = null; }
    },

    battery: {
      start(G, ev) {
        const T = E('battery');
        G.toast(ev, { app: T.app, title: T.title, body: T.body, icon: 'battery', duration: 3.5 });
        S().battery();
        G.effects.battery = true;
      },
      update(G, ev, dt) {
        if (G.effects.charged) {
          G.dark = Math.max(0, G.dark - dt * 2);
          if (!ev.done) { ev.done = true; G.say(E('battery').quip, 3); }
          return G.dark <= 0;
        }
        if (ev.t > 13) {
          G.dark = Math.max(0, G.dark - dt * 1.5);
          if (!ev.failed) { ev.failed = true; G.say(E('battery').failQuip, 3); }
          return G.dark <= 0;
        }
        G.dark = Math.min(1, G.dark + dt * 0.6);
        return false;
      },
      end(G) { G.effects.battery = false; G.dark = 0; }
    },

    fiveMinutes: {
      // started by the colleague entity when the player gets close
      start(G, ev) {
        const T = E('fiveMinutes');
        ev.who = G.entities.find(e => e.type === 'fiveMinutes');
        G.bubble(ev, T.body.replace(/"/g, ''), ev.who);
        S().knock();
      },
      near(G, ev) { return ev.who && !ev.who.gone && Math.abs(G.player.x - ev.who.x) < 34; },
      prompt(G, ev) { return this.near(G, ev) && !ev.resolved ? { text: E('fiveMinutes').hint, x: ev.who.x, y: 92 } : null; },
      interact(G, ev) {
        if (!this.near(G, ev) || ev.resolved) return false;
        this.resolve(G, ev, true);
        return true;
      },
      resolve(G, ev, ok) {
        const T = E('fiveMinutes');
        ev.resolved = true; ev.at = ev.t;
        ev.who.leaving = true;
        G.closeToast(ev);
        G.say(ok ? T.okQuip : T.failQuip, 3);
        if (ok) { G.player.pushT = 0.4; S().pop(); G.float('NOT NOW!', G.player.x, G.player.y - 46, TLC.C.lime); }
      },
      update(G, ev) {
        // touching him without saying no: he grabs you for a while
        if (!ev.resolved && ev.who && Math.abs(G.player.x - ev.who.x) < 12) {
          G.hurt('A 5-MINUTE QUESTION', true);
          G.freeze(1.4, 'idle');
          this.resolve(G, ev, false);
        }
        return ev.resolved && ev.t > ev.at + 1;
      }
    }
  };
})();

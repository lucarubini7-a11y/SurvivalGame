/* =====================================================================
   THE LAST COLLEAGUE – CONFIGURATION
   ---------------------------------------------------------------------
   Everything you may want to personalise lives in this file:
   name, portrait, stats, jokes, office events, levels and the ending.
   All texts are real text: write them as you like, accents included.
   Tip: you can also override the name from the URL: index.html?name=Marco
   ===================================================================== */
window.GAME_CONFIG = {

  /* ---------------- The unlucky protagonist ---------------- */
  player: {
    name: "ALEX",

    // Optional photo of the colleague (face roughly centred, upper half).
    // Put the file in /assets and write its path, e.g. "assets/colleague.jpg".
    // It becomes the character's face and the portrait in the profile.
    // Leave "" to use the illustrated face below.
    // You can also test a photo by dragging it onto the game window:
    // it stays in your browser and is never uploaded anywhere.
    avatarPhoto: "",

    // Illustrated look, used when there is no photo (and for the clothes).
    // hairStyle: "short" | "spiky" | "long" | "bun" | "curly" | "bald"
    look: {
      skin: "#f2b58a",
      hair: "#5a3a22", hairStyle: "spiky",
      shirt: "#2f5fa8", tee: true, jacket: "#3a3f4b", pants: "#4f7fa8", shoes: "#f5f5f2",
      glasses: false
    },

    survivalRating: "CRITICALLY LOW",

    // value: 0-10 shows an animated bar. Use "text" instead of "value"
    // to show a sentence instead of a bar.
    stats: [
      { label: "SURVIVAL SKILLS",  value: 1 },
      { label: "RUNNING SPEED",    value: 3 },
      { label: "COURAGE",          value: 2 },
      { label: "PANIC MANAGEMENT", value: 0 },
      { label: "LUCK",             text: "HOPEFULLY ENOUGH." }
    ]
  },

  /* ---------------- Screens ---------------- */
  text: {
    title1: "THE LAST",
    title2: "COLLEAGUE",
    subtitle: "ZOMBIE APOCALYPSE SURVIVAL TEST",
    tagline: "SURVIVE. OR DIE.",
    workday: "YOUR WORKDAY STARTS NOW.",
    intro: "Zombies have invaded the office. Your mission: get out of the building alive. The meetings, sadly, are still on.",
    startButton: "SURVIVE",
    startHint: "PRESS SPACE OR TAP TO START",
    titleStamp: "CRITICALLY UNPREPARED",
    titleSticker: "100% DOOMED",

    profileHeader: "SUBJECT PROFILE",
    profileEotm: "Employee of the month?",
    profileEotmAnswer: "NO.",
    profileAnalyzing: "Analyzing subject…",
    readyButton: "I'm ready (not really)",

    controlsKeys: "← → move · Space jump (twice to double jump) · E interact",
    controlsTouch: "Left pads move · ⤒ jump · ✋ interact",

    levelLabel: "LEVEL",
    checkpoint: "CHECKPOINT SAVED",
    locked: "LOCKED",

    gameOverTitle: "GAME OVER.",
    gameOverSub: "YOUR DAY COULD HAVE BEEN WORSE.",
    survivalChances: "SURVIVAL CHANCES:",
    gameOverQuotes: [
      "You didn't make it. But honestly, we saw it coming.",
      "Cause of death: corporate culture.",
      "Your out-of-office is now permanent."
    ],
    retryButton: "RETRY FROM CHECKPOINT",
    titleButton: "BACK TO TITLE",

    transmissionWait: "WAIT...",
    transmissionTitle: "INCOMING TRANSMISSION",
    transmissionLines: [
      "The team has received your distress call.",
      "We've organized a special rescue operation with emergency supplies."
    ],

    vanLabel: "SUPPLIES",
    rescueBanner: "SPECIAL RESCUE OPERATION",

    missionTitle: "MISSION COMPLETED",
    // The final message, shown one line at a time.
    finalLines: [
      "YOU MAY NOT BE BUILT FOR THE APOCALYPSE.",
      "BUT YOU'RE OUR FIRST PRIORITY FOR EMERGENCY SUPPLIES.",
      "STAY ALIVE. WE'RE COMING."
    ],
    signature: "— Your team",
    playAgain: "PLAY AGAIN",
    startOver: "START OVER",

    // After SURVIVE: 1) your name, 2) your character
    nameTitle: "WHAT'S YOUR NAME?",
    selectTitle: "CHOOSE YOUR SURVIVOR",
    nameLabel: "YOUR NAME",
    namePlaceholder: "TYPE NAME",
    selectHint: "◀ ▶ CHOOSE",
    nextButton: "NEXT",

    // Shared leaderboard (TOP 5 online; this browser only when offline)
    rankingTitle: "TOP 5 SURVIVORS",
    rankingButton: "TOP 5",
    rankingEmpty: "NO SURVIVORS YET.",
    rankingLoading: "LOADING…",
    rankingOffline: "OFFLINE · THIS DEVICE ONLY",
    sendButton: "SEND SCORE",
    sendNote: "Your name and score will be public.",
    sendDone: "SCORE SENT!",
    paused: "Paused · tap to continue"
  },

  /* ---------------- Playable characters ---------------- */
  // Picked on the "CHOOSE YOUR SURVIVOR" screen. Only the look changes, not the gameplay.
  // The first one has no "look": it is the colleague above (player.look and photo).
  // Order: him (the colleague), her, him, her: four different styles.
  characters: [
    {},
    // she: blonde, mustard tee, denim jacket, office badge
    { look: { skin: "#f2c09a", hair: "#d8a656", hairStyle: "long", shirt: "#e8b33a", tee: true, jacket: "#4f7fa8", badge: "#e52b2b", pants: "#2b2f3a", shoes: "#f5f5f2", earring: "#e8c25a" } },
    // he: streetwear, green hoodie, headphones, beard
    { look: { skin: "#f0b98f", hair: "#2a1d16", hairStyle: "short", headphones: "#e52b2b", shirt: "#3f7a52", hoodie: true, beard: "#2a1d16", pants: "#2b2f3a", shoes: "#e52b2b" } },
    // she: red hair in a bun, glasses, red tee, black jeans
    { look: { skin: "#f5c9a8", hair: "#b8452a", hairStyle: "bun", glasses: true, shirt: "#141414", tee: true, jacket: "#e52b2b", pants: "#141414", shoes: "#f5f5f2", earring: "#f5f5f2" } }
  ],

  /* ---------------- The four levels ---------------- */
  levels: [
    { name: "OPEN SPACE",    tagline: "Hot desking, cold bodies.",        objective: "Find your badge and reach the door" },
    { name: "MEETING ROOM",  tagline: "This meeting could have been an email.", objective: "Get out of the meeting room" },
    { name: "COFFEE CORNER", tagline: "Coffee. Water. Foorban. That's it.", objective: "Grab 3 supplies" },
    { name: "THE ESCAPE",    tagline: "The elevator works again. Allegedly.", objective: "Reach the elevator by the yellow sofa" }
  ],

  /* ---------------- Office events ---------------- */
  // Texts of the interruptions. "choices" are the buttons (keys 1 / 2).
  events: {
    call: {
      app: "CALL", title: "INCOMING CALL.", body: "\"QUICK CALL? 2 MIN.\"",
      choices: ["ACCEPT", "IGNORE"],
      acceptQuip: "ON MUTE. AGAIN.",
      acceptReward: "+ENERGY",
      ignoreQuip: "RINGTONE. THEY HEARD IT."
    },
    meeting0900: {
      app: "CALENDAR", title: "MEETING AT 18:00.", body: "ATTENDANCE MANDATORY.",
      choices: ["JOIN", "DECLINE"],
      joinQuip: "FREE DONUTS. +ENERGY",
      declineQuip: "YOUR MANAGER IS FOLLOWING YOU."
    },
    feedback: {
      app: "MAIL", title: "URGENT DELIVERY.", body: "DEADLINE: 5 MINUTES AGO.",
      choices: ["ON IT", "LATER"],
      replyQuip: "STRESS. -ENERGY",
      readQuip: "THEY'RE COMING FOR IT."
    },
    printer: {
      app: "SYSTEM", title: "PAPER JAM. WORLD ENDING.", body: "PAPER NOT FOUND.",
      quip: "IT'S PRINTING EVERYTHING."
    },
    coffee: {
      app: "ALERT", title: "NO COFFEE. NO SURVIVAL.", body: "ENERGY DRAINS FASTER.",
      hint: "HIT IT! [E]",
      fixedQuip: "FIXED. BY HITTING IT."
    },
    battery: {
      app: "SYSTEM", title: "BATTERY CRITICAL.", body: "1% LEFT. FIND A CHARGER.",
      quip: "CHARGED. LIGHTS ON.",
      failQuip: "BATTERY DEAD."
    },
    fiveMinutes: {
      app: "ALERT", title: "UNEXPECTED VISITOR!", body: "\"DO YOU HAVE 5 MINUTES?\"",
      hint: "NOT NOW! [E]",
      okQuip: "\"NOT NOW!\"",
      failQuip: "STUCK IN A 5-MIN CHAT."
    },
    invite: {
      app: "CALENDAR", title: "ONE LAST MEETING.", subtitle: "Zombie Apocalypse Recovery — Quick Sync",
      when: "Today, 18:00", where: "Parking lot · Building B", organizer: "The Team",
      body: "Agenda: 1. Rescue you. 2. Supplies. 3. Group hug (optional).",
      choices: ["ACCEPT", "TENTATIVE", "DECLINE"],
      answers: ["See you there!", "Typical.", "Declined… the team is coming anyway."]
    }
  },

  /* ---------------- Jokes shown while playing ---------------- */
  quips: [
    "Your survival skills are questionable.",
    "Per my last email: RUN.",
    "Have you tried turning the apocalypse off and on again?",
    "Remember: you only need to outrun HR.",
    "Out of office: forever.",
    "Let's take this offline. Far offline."
  ],
  hitQuips: [
    "Ouch. That's going in your performance review.",
    "Even the zombies are faster.",
    "Walk it off. Quickly. Please.",
    "That's not the kind of bite-size update we wanted."
  ],
  pickupLabels: { coffee: "+COFFEE", snack: "+SNACK", badge: "BADGE!", charger: "CHARGER!", supplies: "SUPPLIES!", golden: "SECRET!" },

  // small office mishaps: short alerts when you walk past (levels.js: { type: 'alert', x, alert })
  alerts: {
    wifi:    { tag: "SYSTEM",   title: "WI-FI DOWN." },
    replyAll:{ tag: "MAIL",     title: "REPLY-ALL STORM." },
    slides:  { tag: "CALENDAR", title: "SLIDES DUE TODAY." },
    ooo:     { tag: "STATUS",   title: "OUT OF OFFICE: FOREVER." }
  },

  /* ---------------- The office (Publicis Sapient) ---------------- */
  // {name} is replaced with the player's name.
  office: {
    elevatorOut: "OUT OF SERVICE",
    elevatorOutQuip: "ELEVATOR OUT OF SERVICE.",
    sofaPrompt: "[E] SIT ON THE YELLOW SOFA",
    meetingSign: "IN MEETING",
    sofaSit: "+30 ENERGY · CHECKPOINT",
    sofaBusy: "FIVE MORE MINUTES…",
    sofaSleeper: "+30 ENERGY · SHH, HE'S ASLEEP",
    elevatorMarquee: "ELEVATOR OUT OF SERVICE · MEETING IN PROGRESS · FLOOR 09 — NO SURVIVORS ·",
    liftTitle: "ESCAPE? NOT SO FAST.",
    visitor: "UNEXPECTED VISITOR!",
    visitorBody: "JUMP ON ITS HEAD.",
    badgeTitle: "BADGE FOUND.",
    badgeBody: "REACH THE DOOR.",
    coffeePrompt: "[E] GRAB A COFFEE",
    coffeeOk: "COFFEE ACQUIRED!",
    coffeeOkBody: "+ENERGY · BOOST",
    coffeeError: "COFFEE MACHINE ERROR",
    coffeeErrorBody: "TRY AGAIN LATER.",
    coffeeBreak: "COFFEE BREAK INTERRUPTED.",
    coffeeBreakBody: "SOMEONE WOKE UP.",
    fridgePrompt: "[E] OPEN THE FOORBAN FRIDGE",
    fridgeEmpty: "FRIDGE EMPTY",
    // what comes out of the Foorban fridge: common 60% · uncommon 30% · rare 10%
    fridgeItems: [
      { rarity: "common",   title: "SUPPLIES DETECTED.",    label: "WATER + SNACK · +ENERGY" },
      { rarity: "uncommon", title: "LUNCH ACQUIRED!",       label: "SANDWICH · +1 LIFE" },
      { rarity: "rare",     title: "EMERGENCY FOOD FOUND.", label: "ENERGY DRINK · FULL ENERGY + BOOST" }
    ],
    liftCalled: "9… 8… 7…",
    hordeSofa: "THEY LOVE THE SOFA TOO.",
    liftOpen: "GOING DOWN.",
    // easter eggs: shown once, when you walk past them
    eggs: {
      eotm: "EMPLOYEE OF THE MONTH: {name}",
      mug: "{name}'S MUG. DON'T.",
      postits: "POST-IT: BRAINS.",
      camoff: "CAMERA OFF. ON MUTE.",
      golden: "SECRET! GOLDEN COFFEE.",
      laptop: "LAPTOP AT 1%.",
      badges: "ABANDONED BADGES.",
      worker: "STILL ANSWERING EMAILS.",
      meeting: "MEETING SINCE 9:00."
    }
  },

  /* ---------------- Opening call (before level 1) ---------------- */
  intro: {
    caller: "ZOMBIE MANAGER",
    calling: "is calling you",
    labels: ["VIDEO", "ANSWER", "DECLINE"],
    hintKeys: "SPACE answer · ← → choose",
    hintTouch: "TAP A BUTTON",
    answered: "\"QUICK SYNC? BRAAAINS.\"",
    auto: "TOO SLOW. HE JOINED ANYWAY.",
    missed: "MISSED CALL ({n})",
    gone: "HE'LL FIND YOU."
  },

  /* ---------------- The rescue team (ending) ---------------- */
  // Up to 4 colleagues arrive with the van. "name" is optional:
  // if you fill the names they are shown in the final credits.
  rescueTeam: [
    { name: "", look: { skin: "#f2b58a", hair: "#e4a672", hairStyle: "long",  shirt: "#e52b2b", pants: "#2b2f3a", shoes: "#141414" } },
    { name: "", look: { skin: "#c58a5c", hair: "#1a1410", hairStyle: "curly", shirt: "#f5f5f2", pants: "#1d2028", shoes: "#141414" } },
    { name: "", look: { skin: "#f2b58a", hair: "#8a867d", hairStyle: "bald",  shirt: "#f5f5f2", pants: "#2b2f3a", shoes: "#141414", glasses: true } },
    { name: "", look: { skin: "#8f563b", hair: "#3e2731", hairStyle: "bun",   shirt: "#3a3f4b", pants: "#1d2028", shoes: "#141414" } }
  ],

  /* ---------------- Difficulty ---------------- */
  // Tuned to be finished in 2–3 minutes and to stay forgiving.
  difficulty: {
    hearts: 3,
    moveSpeed: 92,          // units per second
    energyDrain: 1.6,       // energy lost per second (100 = full)
    energyDrainNoCoffee: 4, // when the coffee corner machine is broken
    tiredSpeed: 0.62,       // speed multiplier with 0 energy
    invulnSeconds: 1.5,
    zombieSpeed: 26,
    hordeSpeed: 58,         // level 4 horde behind you
    quipEverySeconds: 11
  }
};

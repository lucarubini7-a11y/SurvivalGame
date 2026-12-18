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
      shirt: "#f4f2ec", tie: "#e52b2b", pants: "#2b2f3a", shoes: "#141414",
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
    startButton: "INSERT COIN · START",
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
    paused: "Paused · tap to continue"
  },

  /* ---------------- The four levels ---------------- */
  levels: [
    { name: "OPEN SPACE",    tagline: "Hot desking, cold bodies.",        objective: "Find your badge and reach the door" },
    { name: "MEETING ROOM",  tagline: "This meeting could have been an email.", objective: "Get out of the meeting room" },
    { name: "OFFICE KITCHEN", tagline: "Someone microwaved fish. Again.", objective: "Grab 3 emergency supplies (there are 4)" },
    { name: "THE ESCAPE",    tagline: "The elevator works again. Allegedly.", objective: "Reach the elevator by the yellow sofa" }
  ],

  /* ---------------- Office events ---------------- */
  // Texts of the interruptions. "choices" are the buttons (keys 1 / 2).
  events: {
    call: {
      app: "CALL", title: "INCOMING CALL. BAD TIMING.", body: "MANAGER: \"Quick call? Just 2 minutes.\"",
      choices: ["ACCEPT", "IGNORE"],
      acceptQuip: "You're on mute. You've been on mute the whole time.",
      acceptReward: "Great sync! +energy",
      ignoreQuip: "The ringtone is attracting them!"
    },
    meeting0900: {
      app: "CALENDAR", title: "9:00 AM. NO ESCAPE.", body: "MANDATORY MEETING. ATTENDANCE NOT OPTIONAL.",
      choices: ["JOIN", "DECLINE"],
      joinQuip: "Free donuts! The meeting was worth it (for once).",
      declineQuip: "Your manager noticed. And followed you."
    },
    feedback: {
      app: "MAIL", title: "FEEDBACK BY EOD?", body: "\"Can you review my 48-slide deck? Thx!\"",
      choices: ["REPLY ALL", "MARK AS READ"],
      replyQuip: "You replied all. Your energy drains with shame.",
      readQuip: "They know you read it. They're coming."
    },
    printer: {
      app: "SYSTEM", title: "PAPER JAM. WORLD ENDING.", body: "PRINTER ERROR 404: PAPER NOT FOUND",
      quip: "Watch out: it's printing… everything."
    },
    coffee: {
      app: "ALERT", title: "NO COFFEE. NO SURVIVAL.", body: "COFFEE MACHINE ERROR. ENERGY DRAINS FASTER",
      hint: "Hit it! [E]",
      fixedQuip: "It works if you hit it. Like everything here."
    },
    battery: {
      app: "SYSTEM", title: "BATTERY CRITICAL.", body: "1% LEFT. SCREEN DIMMING. FIND A CHARGER",
      quip: "Found a charger. Light restored. Life restored.",
      failQuip: "Battery died. Like everyone else here."
    },
    fiveMinutes: {
      app: "ALERT", title: "UNEXPECTED VISITOR!", body: "\"DO YOU HAVE 5 MINUTES?\"",
      hint: "Say NOT NOW! [E]",
      okQuip: "\"Not now!\" (You'll never have 5 minutes.)",
      failQuip: "He had more than 5 minutes of questions."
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

  /* ---------------- The office (Publicis Sapient) ---------------- */
  // {name} is replaced with the player's name.
  office: {
    elevatorOut: "OUT OF SERVICE",
    elevatorOutQuip: "The elevator is out of service. Of course it is. Take the long way.",
    sofaPrompt: "[E] SIT ON THE YELLOW SOFA",
    meetingSign: "IN MEETING",
    sofaSit: "Ahh, the yellow sofa. +30 energy. Checkpoint saved.",
    sofaBusy: "Five more minutes...",
    sofaSleeper: "Shh. He's been on this sofa since the 2019 offsite.",
    elevatorMarquee: "ELEVATOR OUT OF SERVICE · MEETING IN PROGRESS · FLOOR 09 — NO SURVIVORS ·",
    liftTitle: "ESCAPE? NOT SO FAST.",
    visitor: "UNEXPECTED VISITOR!",
    visitorBody: "ZOMBIE INCOMING. JUMP ON ITS HEAD",
    badgeTitle: "BADGE FOUND.",
    badgeBody: "ACCESS GRANTED. REACH THE DOOR",
    coffeePrompt: "[E] GRAB A COFFEE",
    coffeeOk: "COFFEE ACQUIRED!",
    coffeeOkBody: "+ENERGY · SPEED BOOST 4s",
    coffeeError: "COFFEE MACHINE ERROR",
    coffeeErrorBody: "ERR_DESCALE_REQUIRED. TRY AGAIN LATER",
    coffeeBreak: "COFFEE BREAK INTERRUPTED.",
    coffeeBreakBody: "THE GRINDER WOKE SOMEONE UP",
    fridgePrompt: "[E] OPEN THE FOORBAN FRIDGE",
    fridgeEmpty: "FRIDGE EMPTY",
    // what comes out of the Foorban fridge: common 60% · uncommon 30% · rare 10%
    fridgeItems: [
      { rarity: "common",   title: "SUPPLIES DETECTED.",    label: "WATER + SNACK · +ENERGY" },
      { rarity: "uncommon", title: "LUNCH ACQUIRED!",       label: "SANDWICH · +1 LIFE" },
      { rarity: "rare",     title: "EMERGENCY FOOD FOUND.", label: "ENERGY DRINK · FULL ENERGY + BOOST" }
    ],
    liftCalled: "ELEVATOR CALLED. 9… 8… 7… COME ON",
    hordeSofa: "Even zombies can't resist the yellow sofa.",
    liftOpen: "GOING DOWN. Hold the door? NO.",
    // easter eggs: shown once, when you walk past them
    eggs: {
      eotm: "Employee of the month: {name}. Nobody else applied.",
      mug: "{name}'s mug. Nobody touches {name}'s mug. Not even zombies.",
      postits: "Post-its: 'circle back', 'follow up', 'BRAINS'.",
      camoff: "A zombie in a call. Camera off. Still on mute.",
      golden: "SECRET: the legendary golden coffee. Full hearts, full energy.",
      laptop: "A laptop at 1%. The charger is in a meeting room. Forever.",
      badges: "Abandoned badges. Access level: running.",
      worker: "This one is still answering emails. Respect.",
      meeting: "Meeting in progress since 9:00. Nobody dared to leave."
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
    energyDrainNoCoffee: 4, // when the kitchen coffee machine is broken
    tiredSpeed: 0.62,       // speed multiplier with 0 energy
    invulnSeconds: 1.5,
    zombieSpeed: 26,
    hordeSpeed: 58,         // level 4 horde behind you
    quipEverySeconds: 11
  }
};

/* Trivia Royale 2.0 — Dynamic Host Personality & Spoken Script Engine
 * Every spoken moment provides >= 10 distinct variations per mood (upbeat, funny, stern).
 * In "wildcard" mode (default), lines are randomly drawn across all three moods (30+ per moment).
 */
(() => {
  "use strict";

  const SCRIPTS = {
    step1Welcomes: {
      upbeat: [
        "Have you got your teams together? I need team names and let's create some amazing mascots for you guys!",
        "The stage is blazing and the buzzers are itching—welcome to Trivia Royale! Get your squads named and let's crown some mascots!",
        "It's showtime at Trivia Royale! Huddle up, lock in your team names, and pick mascots ready to steal the spotlight!",
        "Cue the fanfare—welcome to Trivia Royale! Round up your crew, pick winning team names, and bring your mascots to life!",
        "Step right up to the brightest lights in your living room! Name your teams and let's forge some unforgettable studio mascots!",
        "Welcome to Trivia Royale! Grab your teammates, claim your team names, and choose mascots worthy of the trophy!",
        "The scoreboard is glowing and victory is up for grabs! Pick your team names and let's build some bold new mascots!",
        "Clear the coffee table and bring the thunder—it's Trivia Royale! Set your team names and pick your champion mascots!",
        "Welcome to the main event! Assemble your dream teams, drop in your names, and pick mascots that pop!",
        "Spotlights hot, crowd pumped—welcome to Trivia Royale! Name your squads and choose your mascots so we can roll!",
      ],
      funny: [
        "You'd better hold on to your pants, because you're about to have the most fun of your entire life! Get your team names in and let's whip up some legendary mascots!",
        "Have you got your teams together? Give me your funniest team names and let's conjure up mascots intimidating enough to rattle the snacks!",
        "Put down your phones, stop pretending you didn't almost Google that, and welcome to Trivia Royale! Drop your team names and create some glorious mascots!",
        "Warning: extreme fun and questionable confidence ahead! Pick your squads, invent epic team names, and pick mascots ready for prime time!",
        "Ladies, gentlemen, and people who only came for the snacks—welcome to Trivia Royale! Lock in those team names and let's generate some wild mascots!",
        "Alert the neighbors, trivia night just went prime time! Name your teams and craft mascots bold enough to headline the poster!",
        "Half skill, half luck, one hundred percent glorious chaos—welcome to Trivia Royale! Type in your team names and build your mascots!",
        "Remember, it's not about winning... actually, wait, it's completely about winning! Name your squads and summon your mascots!",
        "Buckle up—you're about to turn random shower thoughts into pure Trivia Royale glory! Give me team names and let's make some awesome mascots!",
        "Hold on to your hats and apologize to your rivals in advance! Grab your teammates, pick a killer name, and claim a mascot!",
      ],
      stern: [
        "Silence in the studio—Trivia Royale is officially in session. Assemble your teams, declare your names, and choose your mascots wisely.",
        "Welcome to Trivia Royale. Leave the excuses at the door, register your team names, and forge mascots built for victory.",
        "Take your places for Trivia Royale. Tonight we separate true masterminds from lucky guessers—enter your team names and pick your mascots.",
        "Attention players: Trivia Royale begins now. Confirm your squads, lock in your names, and select mascots that command respect.",
        "Lock the doors and steady your nerves—this is Trivia Royale. State your team names and assign your mascots before battle begins.",
        "The scoreboard shows no mercy tonight. Name your teams cleanly, choose your mascots with purpose, and prepare to defend every point.",
        "Welcome to Trivia Royale. Step up to the podium, commit your team names to the board, and claim your mascots.",
        "No lifelines, no whining, just facts. Settle your lineups, enter your team names, and pick your mascots.",
        "Championship stakes start right now. Organize your teams, record your names, and select mascots worthy of gold.",
        "Welcome to Trivia Royale. Precision wins trophies—establish your team names and choose your mascots.",
      ],
    },

    step2Openers: {
      upbeat: [
        "Welcome, {teams}! Pick up to three categories each—they all go into one shared pool for everyone!",
        "Welcome to the category board, {teams}! Each team picks up to three categories, and every team plays from the full shared mix!",
        "A huge Trivia Royale welcome to {teams}! Pick up to three categories each—all chosen topics get shuffled together for every team!",
        "Welcome to the stage, {teams}! Pick up to three categories each—they all go into one shared pool for everyone!",
        "Big welcome to {teams}! Each team picks up to three categories, and every team plays from the full shared mix!",
        "Welcome aboard, {teams}! Pick up to three categories each—all chosen topics get shuffled together for every team!",
        "Welcome to tonight's showdown, {teams}! Pick up to three categories each—they all go into one shared pool for everyone!",
        "Spotlight's on—welcome, {teams}! Each team picks up to three categories, and every team plays from the full shared mix!",
        "Welcome to the draft table, {teams}! Pick up to three categories each—all chosen topics get shuffled together for every team!",
        "Warm studio welcome to {teams}! Pick up to three categories each—they all go into one shared pool for everyone!",
      ],
      funny: [
        "Welcome, {teams}! Pick up to three categories each—they all go into one shared pool for everyone, so choose wisely!",
        "Welcome to the war room, {teams}! Each team picks up to three categories, and every team plays from the full shared mix.",
        "A very dramatic welcome to {teams}! Pick up to three categories each—all chosen topics get shuffled together for every team.",
        "Welcome to the podium, {teams}! Pick up to three categories each—they all go into one shared pool for everyone.",
        "Welcome, {teams}! Each team picks up to three categories, and every team plays from the full shared mix—no hiding!",
        "Big prime-time welcome to {teams}! Pick up to three categories each—all chosen topics get shuffled together for every team.",
        "Welcome to the spotlight, {teams}! Pick up to three categories each—they all go into one shared pool for everyone.",
        "Welcome, {teams}! Each team picks up to three categories, and every team plays from the full shared mix.",
        "A warm welcome to {teams}! Pick up to three categories each—all chosen topics get shuffled together for every team.",
        "Welcome to the draft board, {teams}! Pick up to three categories each—they all go into one shared pool for everyone.",
      ],
      stern: [
        "Welcome, {teams}. Pick up to three categories each—they all go into one shared pool for everyone.",
        "Welcome to the podium, {teams}. Each team picks up to three categories, and every team plays from the full shared mix.",
        "Welcome to tonight's match, {teams}. Pick up to three categories each—all chosen topics get shuffled together for every team.",
        "Welcome, {teams}. Pick up to three categories each—they all go into one shared pool for everyone.",
        "Welcome to the draft table, {teams}. Each team picks up to three categories, and every team plays from the full shared mix.",
        "Welcome, {teams}. Pick up to three categories each—all chosen topics get shuffled together for every team.",
        "Welcome to the stage, {teams}. Pick up to three categories each—they all go into one shared pool for everyone.",
        "Welcome, {teams}. Each team picks up to three categories, and every team plays from the full shared mix.",
        "Welcome to the competition, {teams}. Pick up to three categories each—all chosen topics get shuffled together for every team.",
        "Welcome, {teams}. Pick up to three categories each—they all go into one shared pool for everyone.",
      ],
    },

    step2OpenersSolo: {
      upbeat: [
        "Welcome, {teams}! Choose your categories. You can select up to three categories!",
        "Welcome to the category board, {teams}! Time to choose your categories. You can select up to three categories!",
        "A huge Trivia Royale welcome to {teams}! Go ahead and choose your categories. You can select up to three categories!",
        "Welcome to the stage, {teams}! Step right up and choose your categories. You can select up to three categories!",
        "Big welcome to {teams}! Let's build tonight's board—choose your categories. You can select up to three categories!",
        "Welcome aboard, {teams}! Now it's time to choose your categories. You can select up to three categories!",
        "Welcome to tonight's showdown, {teams}! Please choose your categories. You can select up to three categories!",
        "Spotlight's on—welcome, {teams}! Go ahead and choose your categories. You can select up to three categories!",
        "Welcome to the draft table, {teams}! Choose your categories. You can select up to three categories!",
        "Warm studio welcome to {teams}! Jump right in and choose your categories. You can select up to three categories!",
      ],
      funny: [
        "Welcome, {teams}! Time to stack the deck in your favor—choose your categories. You can select up to three categories.",
        "Welcome to the war room, {teams}! Choose your categories wisely. You can select up to three categories.",
        "A very dramatic welcome to {teams}! Go ahead and choose your categories. You can select up to three categories.",
        "Welcome to the podium, {teams}! Try not to pick anything you'll regret—choose your categories. You can select up to three categories.",
        "Welcome, {teams}! Show us what you secretly studied last night and choose your categories. You can select up to three categories.",
        "Big prime-time welcome to {teams}! Pick your poison and choose your categories. You can select up to three categories.",
        "Welcome to the spotlight, {teams}! Time to look brilliant—choose your categories. You can select up to three categories.",
        "Welcome, {teams}! Let the mind games begin—choose your categories. You can select up to three categories.",
        "A warm welcome to {teams}! Step right up and choose your categories. You can select up to three categories.",
        "Welcome to the draft board, {teams}! Claim your turf and choose your categories. You can select up to three categories.",
      ],
      stern: [
        "Welcome, {teams}. Choose your categories. You can select up to three categories.",
        "Welcome to the podium, {teams}. Step forward and choose your categories. You can select up to three categories.",
        "Welcome to tonight's match, {teams}. Choose your categories carefully. You can select up to three categories.",
        "Welcome, {teams}. The board is open—choose your categories. You can select up to three categories.",
        "Welcome to the draft table, {teams}. Choose your categories now. You can select up to three categories.",
        "Welcome, {teams}. Select your battleground and choose your categories. You can select up to three categories.",
        "Welcome to the stage, {teams}. No stalling—choose your categories. You can select up to three categories.",
        "Welcome, {teams}. Prepare to defend your topics and choose your categories. You can select up to three categories.",
        "Welcome to the competition, {teams}. Please choose your categories. You can select up to three categories.",
        "Welcome, {teams}. Step up and choose your categories. You can select up to three categories.",
      ],
    },

    step2OpenersPostIntro: {
      upbeat: [
        "{team}, you're up first! Pick up to three categories—they all go into one shared pool for everyone!",
        "Let's build tonight's board! {team}, kick us off with up to three categories for the shared mix!",
        "Time to draft! {team}, you've got the first pick—choose up to three categories for everyone's pool!",
        "Category board is live! {team}, step right up and pick up to three categories!",
        "Straight to the draft! {team}, lead us off with up to three categories for tonight's mix!",
      ],
      funny: [
        "Alright {team}, you're on the clock first! Pick up to three categories—remember, everyone plays from the same shared pool.",
        "No more stalling! {team}, kick off the category draft with up to three picks.",
        "{team}, you've got the first move! Pick up to three categories for the shared mix—choose wisely.",
        "Time to stack the deck! {team}, start us off with up to three categories.",
        "Let the mind games begin! {team}, you're up first for up to three categories.",
      ],
      stern: [
        "{team}, you are first to draft. Select up to three categories for the shared pool.",
        "The category board is open. {team}, begin with up to three selections.",
        "{team}, step up first and choose up to three categories for tonight's mix.",
        "Proceed to the draft. {team}, make up to three selections now.",
        "{team}, you have the opening pick. Choose up to three categories.",
      ],
    },

    step2OpenersPostIntroSolo: {
      upbeat: [
        "{team}, you're up! Choose up to three categories to build tonight's board!",
        "Category board is live, {team}! Pick up to three categories!",
        "Let's build your board, {team}! Select up to three categories!",
      ],
      funny: [
        "{team}, time to stack the deck! Choose up to three categories.",
        "Alright {team}, pick your poison—choose up to three categories.",
        "The board is all yours, {team}! Select up to three categories.",
      ],
      stern: [
        "{team}, the board is open. Choose up to three categories.",
        "Proceed, {team}. Select up to three categories now.",
        "{team}, make up to three category selections.",
      ],
    },

    step2Handoffs: {
      upbeat: [
        "Awesome picks! {team}, you're up next. Please make up to 3 selections.",
        "Love those choices! Over to you, {team}. Make up to 3 selections.",
        "Great board so far! {team}, step up and make up to 3 selections.",
        "Locked in! Now it's your turn, {team}. Please make up to 3 selections.",
        "Nice work! {team}, the floor is yours for up to 3 selections.",
        "Fantastic picks! {team}, come on up and make up to 3 selections.",
        "Looking good! {team}, please make up to 3 selections.",
        "Spotlight shifts to {team}! Make up to 3 selections.",
        "Great picks so far! {team}, please make up to 3 selections.",
        "All set! {team}, grab up to 3 categories of your own.",
      ],
      funny: [
        "Locked and loaded! {team}, you're up. Please make up to 3 selections.",
        "Ooh, bold strategy. Now {team}, please make up to 3 selections.",
        "Alright {team}, no pressure, just pure pride on the line. Make up to 3 selections.",
        "Interesting picks! Your move, {team}. Please make up to 3 selections.",
        "Well, someone's feeling confident. {team}, please make up to 3 selections.",
        "Handing the mic to {team}. Try to top those picks with up to 3 selections.",
        "Alright {team}, time to counter-attack. Please make up to 3 selections.",
        "Spicy choices! Now let's see what {team} brings with up to 3 selections.",
        "Draft card stamped! {team}, you're on the clock for up to 3 selections.",
        "Ooh, bold move! {team}, please make up to 3 selections.",
      ],
      stern: [
        "Selections recorded. {team}, you are next. Make up to 3 selections.",
        "Done. {team}, step to the board and make up to 3 selections.",
        "Those picks are final. {team}, make up to 3 selections.",
        "Your turn at the draft table, {team}. Make up to 3 selections.",
        "Next up, {team}. Select up to 3 categories.",
        "Moving on. {team}, please make up to 3 selections.",
        "The draft continues with {team}. Make up to 3 selections.",
        "{team}, the clock is on you. Choose up to 3 categories.",
        "Categories locked. {team}, make up to 3 selections now.",
        "Your turn, {team}. Pick up to 3 categories and choose wisely.",
      ],
    },

    randomFillQuips: {
      upbeat: [
        "Surprise picks incoming!",
        "Let's spin the wheel!",
        "Here come your lucky draws!",
        "Fresh mystery topics coming right up!",
        "Rolling the studio dice!",
        "Let's see what fate picked for you!",
        "Random draw coming in hot!",
        "Shake up the board!",
        "Lucky dip activated!",
        "Here's your surprise lineup!",
      ],
      funny: [
        "Letting fate take the wheel!",
        "Feeling dangerous today?",
        "Chaos mode activated!",
        "Spinning the wheel of destiny!",
        "No overthinking allowed!",
        "Mystery box unlocked!",
        "Closing our eyes and pointing!",
        "Blaming the algorithm if you lose!",
        "Bold move letting the computer decide!",
        "Wildcard picks coming right up!",
      ],
      stern: [
        "Random assignment complete.",
        "Fate has spoken.",
        "No complaints about these picks.",
        "Your categories have been assigned.",
        "The wheel does not negotiate.",
        "Accept your fate.",
        "Here is what you drew.",
        "Random draw locked in.",
        "No take-backs on random picks.",
        "The board has decided for you.",
      ],
    },

    step3Prompts: {
      upbeat: [
        "Last stop before the spotlight! Pick your difficulty to launch the show.",
        "Almost showtime! Choose your difficulty and let's get started.",
        "One last click! Pick your difficulty level to kick off Trivia Royale.",
        "We're nearly ready! Choose your difficulty to launch the match.",
        "Pick the challenge level that fits the room, and let's play!",
        "Time to set the challenge! Choose your difficulty to start the show.",
        "Just choose your difficulty and we're live!",
        "Set the difficulty level and get ready for Round 1!",
        "How big of a challenge do you want tonight? Choose your difficulty.",
        "Pick your difficulty and let the games begin!",
      ],
      funny: [
        "Time to choose your pain level. Pick a difficulty to launch the show.",
        "How brave are we feeling tonight? Choose your difficulty.",
        "Easy breeze, sweet spot, or total brain-melter? Choose your difficulty.",
        "Choose your destiny, or just pick Easy and pretend it was Hard.",
        "Time to test your ego. Pick a difficulty to launch the show.",
        "How much humility can this room handle? Choose your difficulty.",
        "Pick your difficulty, and remember, no crying during Hard mode.",
        "Ready to regret your confidence? Choose your difficulty.",
        "Easy for the vibes, Hard for the drama. Pick your difficulty.",
        "Go ahead and choose your difficulty. I'll try not to judge.",
      ],
      stern: [
        "Select your difficulty level to launch the match.",
        "Choose your challenge level now.",
        "Easy, Medium, or Hard. Make your decision.",
        "State your difficulty level. There is no backing down once we start.",
        "Pick your difficulty. Show me how confident you really are.",
        "Set the difficulty level so we can begin.",
        "Decide your difficulty and prepare for Round 1.",
        "Choose the difficulty tier for tonight's match.",
        "Select your difficulty. Do not underestimate Hard mode.",
        "Final step. Pick your difficulty to begin.",
      ],
    },

    diffEasy: {
      upbeat: [
        "Easy! Warming up the brain cells.",
        "Easy! Keeping things fun and friendly tonight.",
        "Easy! Great way to build some momentum.",
        "Easy! Let's get those scores climbing fast.",
        "Easy! Everybody's in the game tonight.",
        "Easy! Smooth sailing ahead.",
        "Easy! Perfect for a relaxed trivia night.",
        "Easy! Confidence boosters coming right up.",
        "Easy! Let the high scores roll.",
        "Easy! Fun for the whole room.",
      ],
      funny: [
        "Easy. Playing it safe, I see.",
        "Easy! Everybody deserves a confidence boost.",
        "Easy! Keeping the snacks stress-free tonight.",
        "Easy! No shame in wanting to feel like a genius.",
        "Easy. Somebody wants a trophy tonight.",
        "Easy! Just don't miss any, or I'll remember.",
        "Easy! Softballs coming right down the middle.",
        "Easy. Protecting your feelings, smart move.",
        "Easy! Good choice if anyone is already on drink number three.",
        "Easy! Let's see if you can still make it dramatic.",
      ],
      stern: [
        "Easy. Then I expect perfection.",
        "Easy. No excuses for wrong answers.",
        "Easy selected. Do not embarrass yourselves.",
        "Easy. You had better sweep the board.",
        "Easy mode. Do not get complacent.",
        "Easy. Show me a hundred percent accuracy.",
        "Easy selected. Let us see if you can actually handle it.",
        "Easy. Keep your guard up anyway.",
        "Easy mode locked in. No mistakes allowed.",
        "Easy. We shall see how easy it really is.",
      ],
    },

    diffMedium: {
      upbeat: [
        "Medium! Right in the sweet spot.",
        "Medium! Balanced, fun, and exciting.",
        "Medium! The classic game-show challenge.",
        "Medium! Just the right amount of spice.",
        "Medium! A great test for every team.",
        "Medium! Classic Trivia Royale energy.",
        "Medium! Ready for a great match.",
        "Medium! Smart, fair, and super fun.",
        "Medium! You're going to love this mix.",
        "Medium! Prime-time trivia right here.",
      ],
      funny: [
        "Medium. Not too hot, not too cold.",
        "Medium! Balanced, classy, and slightly dangerous.",
        "Medium! Hard enough to brag, easy enough to survive.",
        "Medium! The Goldilocks of trivia.",
        "Medium! Just enough difficulty to start an argument.",
        "Medium! Respectable choice, no judgment here.",
        "Medium! Where wild guesses still have a fighting chance.",
        "Medium! Smart enough to sound impressive at dinner.",
        "Medium! Keeping everyone honest tonight.",
        "Medium! Right where the magic happens.",
      ],
      stern: [
        "Medium. A proper test of knowledge.",
        "Medium selected. Stay sharp.",
        "Medium. Time to earn your points.",
        "Medium mode locked. Focus up.",
        "Medium. No coasting tonight.",
        "Medium. Expect a real challenge.",
        "Medium selected. Bring your best.",
        "Medium. Let us see who actually knows their stuff.",
        "Medium mode. Respectable, now prove it.",
        "Medium. Keep your eyes on the scoreboard.",
      ],
    },

    diffHard: {
      upbeat: [
        "Hard! Big points and big glory ahead!",
        "Hard! Going straight for the championship level!",
        "Hard! Twenty points a pop, let's go!",
        "Hard! Love the ambition in this room!",
        "Hard! High stakes, high rewards!",
        "Hard! Bring on the brainpower!",
        "Hard! This is going to be epic!",
        "Hard! Playing like true pros tonight!",
        "Hard! Maximum points on the line!",
        "Hard! Let's see some brilliance!",
      ],
      funny: [
        "Hard! Oh, somebody's feeling brave tonight.",
        "Hard! Buckle up, geniuses.",
        "Hard! Respect, no mercy mode activated.",
        "Hard! Bold move, let's see how that ages.",
        "Hard! I hope someone here owns an encyclopedia.",
        "Hard! Cue the dramatic sweating.",
        "Hard! Don't blame me when your brains start smoking.",
        "Hard! Living dangerously, I like it.",
        "Hard! Confidence is high, let's check back in five minutes.",
        "Hard! Somebody really wants to show off tonight.",
      ],
      stern: [
        "Hard. You asked for it.",
        "Hard mode. Do not say I did not warn you.",
        "Hard selected. Prepare to be tested.",
        "Hard. Only true trivia masters survive here.",
        "Hard. No whining once the clock starts.",
        "Hard mode locked in. Bring everything you have.",
        "Hard. Let us see if your brains match your bravado.",
        "Hard. Maximum difficulty, maximum discipline.",
        "Hard selected. Show me what you are made of.",
        "Hard. Brace yourselves.",
      ],
    },

    diffMix: {
      upbeat: [
        "Mixing {levels}! Great choice.",
        "A fun blend of {levels}! Love that combo.",
        "You've got a mix of {levels}. Keeping things exciting!",
        "Awesome combo of {levels}! Something for everyone.",
        "Blending {levels} for a great roller-coaster match!",
        "Nice mix of {levels}! Every round will feel fresh.",
        "Mixing {levels} together. That's a winning combo!",
        "A great variety of {levels}! Let's play.",
        "Combining {levels}. Good choice!",
        "You picked {levels}! Ready for an awesome mix.",
      ],
      funny: [
        "A combo of {levels}! Keeping everyone on their toes.",
        "Mixing {levels}. A little comfort, a little panic.",
        "Going with {levels}! Smart way to hedge your bets.",
        "Blending {levels}. Expect wild mood swings.",
        "A buffet of {levels}! Good choice.",
        "Mixing {levels} so nobody knows whether to relax or sweat.",
        "Combining {levels}! Chaos approved.",
        "Picking {levels}. Keeping the plot twists coming!",
        "A little bit of {levels}. Very diplomatic.",
        "Mixing {levels}! Smart move.",
      ],
      stern: [
        "Mixed tiers: {levels}. Stay adaptable.",
        "You selected {levels}. Be ready for anything.",
        "Combining {levels}. Expect sudden shifts in difficulty.",
        "Locked in: {levels}. Stay alert.",
        "A mix of {levels}. No getting comfortable.",
        "Selected {levels}. Every point will count.",
        "Mixed levels: {levels}. Keep your focus sharp.",
        "You chose {levels}. Prepare accordingly.",
        "Difficulty mix set to {levels}. Good choice.",
        "Blending {levels}. Let us see how you handle the swings.",
      ],
    },

    studioReady: {
      upbeat: [
        "Everything is set, the questions are fresh, and the trophy is polished—let's kick this thing off!",
        "Cue the spotlights, we're moments away from Trivia Royale greatness! Hit the button when you're set!",
        "Stretch those thumbs and warm up the cheers—Round 1 is all yours!",
        "Your custom questions are locked and loaded! Take us into Round 1!",
        "The studio is buzzing and the podiums are glowing—let's start the show!",
        "Deep breath, big smiles, and eyes on the prize—let's roll!",
        "All systems go in the Trivia Royale studio! Step up and launch the match!",
        "Fresh questions, big points, and pure fun ahead—cue Round 1!",
        "The scoreboard is zeroed out and waiting for its first champion!",
        "It's time to crown a winner—tap that button and let's go!",
      ],
      funny: [
        "The questions are fresh, the buzzers are hot, and nobody is allowed to check Wikipedia—let's ride!",
        "Lock in your excuses now, because there are no take-backs once you hit that button!",
        "Our AI just stayed up all night writing these, and honestly it's feeling a little petty!",
        "Championship glory is one click away—and so is gloriously embarrassing your friends!",
        "The studio is loaded and the scoreboard is already judging everybody in this room!",
        "Step away from the snacks and bring your A-game to the podium—let's do this!",
        "Cameras rolling, microphones hot, and your opponents look way too confident!",
        "Time to find out who's actually been paying attention all these years—drop the puck!",
        "The stage is yours, the questions are spicy, and the snacks are officially secondary!",
        "No phone-a-friend, no sneaky Googling, just pure unhinged trivia chaos ahead!",
      ],
      stern: [
        "The questions are locked. No lifelines, no mercy, just facts—begin when ready.",
        "Silence in the studio. Round 1 is armed and waiting on your command.",
        "Your match is prepared. Leave the guesswork behind and take the floor.",
        "The clock is calibrated and the board is set. Step forward and begin.",
        "All questions are verified. Show me what your teams are made of.",
        "Take your seats and focus. The showdown begins on your signal.",
        "We have fresh trivia and zero patience for excuses. Start the match.",
        "The studio is sealed and the scoreboard is watching. Launch Round 1.",
        "Sharpen your wits—the championship battle starts the moment you press the button.",
        "No turning back now. Step up to the podium and begin.",
      ],
    },

    firstTurnIntros: {
      upbeat: [
        "Let's kick things off! First to the podium tonight, {team}!",
        "Round 1 is underway! {team}, you're starting us off!",
        "Lights up! {team}, you get the very first question of the night!",
        "Here we go! Opening the show for us, {team}!",
        "Time to get this match rolling! {team}, take the first turn!",
        "First question of the night goes to {team}! Let's go!",
        "The spotlight's on! {team}, you're leading off Round 1!",
        "Opening the scoreboard tonight: {team}!",
        "And we're off! {team}, you've got the opening question!",
        "Welcome to Round 1! {team}, step up and kick off the match!",
      ],
      funny: [
        "Alright, somebody has to go first, and lucky you, {team}, it's your turn!",
        "First question of the night! {team}, try to set the bar slightly above the floor.",
        "Let's break the ice! {team}, you're leading off, no pressure.",
        "And we're live! {team}, you get the honor of going first while everyone watches.",
        "Kickoff time! {team}, show everyone how it's done, or give them a great warning.",
        "Opening turn goes to {team}! Let's see if those warm-ups paid off.",
        "In the hot seat to open the show tonight: {team}!",
        "Alright {team}, you're the guinea pig for Question 1. Let's see what you've got.",
        "Round 1 starts right now with {team}! Try not to blink.",
        "Time to put the first points on the board, {team}! Don't whiff the opener.",
      ],
      stern: [
        "Round 1 begins now. {team}, you have the opening question.",
        "The match is underway. {team}, step to the podium first.",
        "First question of the evening belongs to {team}. Focus up.",
        "We begin with {team}. Pay close attention.",
        "{team}, you lead off Round 1. Stay sharp.",
        "The clock starts with {team}. Opening question.",
        "Attention, {team}. You set the tone with Question 1.",
        "Round 1 is live. {team}, take the first turn.",
        "Opening turn for {team}. Show me discipline.",
        "Let us begin. {team}, step forward for Question 1.",
      ],
    },

    turnIntros: {
      upbeat: [
        "{team}, you're up!",
        "Step up, {team}!",
        "Over to {team}!",
        "Your turn, {team}!",
        "Take it away, {team}!",
        "Spotlight on {team}!",
        "All yours, {team}!",
        "Come on down, {team}!",
        "Let's go, {team}!",
        "Here comes {team}!",
      ],
      funny: [
        "Alright {team}, show us what you got.",
        "Up next, {team}. No pressure.",
        "Your turn to shine, {team}. Or panic.",
        "Over to {team}. Try not to blink.",
        "{team}, you're on the hot seat.",
        "Time to earn those snacks, {team}.",
        "Alright {team}, impress me.",
        "Step up, {team}. Make it look easy.",
        "Eyes on {team}. Let's see some magic.",
        "{team}, don't let us down.",
      ],
      stern: [
        "{team}, you are on the clock.",
        "Focus up, {team}.",
        "{team}, step to the podium.",
        "Your turn, {team}. Concentrate.",
        "Attention, {team}.",
        "{team}, it is your move.",
        "Next up: {team}.",
        "{team}, pay close attention.",
        "The floor belongs to {team}.",
        "Eyes forward, {team}.",
      ],
    },

    closestGuessIntros: {
      upbeat: [
        "Listen up everybody! It's a head-to-head closest guess showdown for {teams}—keep your answers secret, and give them one at a time to the host when you're ready.",
        "Alright everybody, listen up! Head-to-head closest guess time for {teams}—keep your numbers secret, and give them one at a time to the host when you're ready.",
        "Heads up everyone! Step up for a head-to-head closest guess, {teams}—keep your answers secret, and give them one at a time to the host when you're ready.",
        "Attention everybody! Huddle up quietly for a head-to-head closest guess, {teams}, and give your answers one at a time to the host when you're ready.",
        "Listen up everybody! Big head-to-head closest guess round for {teams}—keep your guesses secret, and give them one at a time to the host when you're ready.",
        "Hey everybody, eyes on the board! It's a head-to-head closest guess for {teams}—keep your answers secret, and give them one at a time to the host when you're ready.",
        "Alright everyone, listen up! Head-to-head closest guess—whisper your guesses, {teams}, and give them one at a time to the host when you're ready.",
        "Listen up everybody! Closest to the pin wins in this head-to-head for {teams}—keep your answers secret, and give them one at a time to the host when you're ready.",
        "Heads up everybody! Head-to-head closest guess time—lock in those estimates, {teams}, keep it quiet, and give your answers one at a time to the host when you're ready.",
        "Attention everyone! Battle time—head-to-head closest guess for {teams}! Keep your answers secret, and give them one at a time to the host when you're ready.",
      ],
      funny: [
        "Listen up everybody! Head-to-head closest guess for {teams}—no shouting out numbers! Keep your answers secret, and give them one at a time to the host when you're ready.",
        "Alright everybody, zip your lips and listen up! Head-to-head closest guess for {teams}—keep your answers secret, and give them one at a time to the host when you're ready.",
        "Heads up everyone! Head-to-head closest guess—time to see who can actually estimate! Huddle up, {teams}, keep your answers secret, and give them one at a time to the host when you're ready.",
        "Listen up everybody! Eyes on your own cards for a head-to-head closest guess, {teams}—keep your answers secret, and give them one at a time to the host when you're ready.",
        "Attention everybody! No blurting out—it's a head-to-head closest guess for {teams}! Keep your answers secret, and give them one at a time to the host when you're ready.",
        "Hey everyone, listen up! Wild guess head-to-head showdown for {teams}—keep your answers secret, and give them one at a time to the host when you're ready.",
        "Listen up everybody! Guard your numbers like state secrets—head-to-head closest guess for {teams}! Give your answers one at a time to the host when you're ready.",
        "Alright everyone, whisper like spies! Head-to-head closest guess for {teams}—give your answers one at a time to the host when you're ready.",
        "Heads up everybody! Math panic time—head-to-head closest guess for {teams}! Keep your answers secret, and give them one at a time to the host when you're ready.",
        "Listen up everyone! Put away the sneaky calculators—it's a head-to-head closest guess for {teams}! Keep your answers secret, and give them one at a time to the host when you're ready.",
      ],
      stern: [
        "Attention everybody. Head-to-head closest guess. Silence for {teams} while you decide, and give your answers one at a time to the host when you are ready.",
        "Listen up everyone. Head-to-head closest guess for {teams}. Keep your answers strictly secret, and give them one at a time to the host when you are ready.",
        "Attention all teams. Head-to-head closest guess. Compete in silence, {teams}—do not speak your answers aloud, and give them one at a time to the host when you are ready.",
        "Listen up everybody. Precision head-to-head round for {teams}. Keep your answers secret, and give them one at a time to the host when you are ready.",
        "Attention everyone. Head-to-head closest guess. Consult quietly, {teams}, and give your answers one at a time to the host when you are ready.",
        "Listen up all teams. Head-to-head closest guess. Guard your numbers, {teams}, and give them one at a time to the host when you are ready.",
        "Attention everybody. Head-to-head closest guess for {teams}. Keep your answers secret, and give them one at a time to the host when you are ready.",
        "Listen up everyone. Head-to-head closest guess. No blurting out, {teams}, and give your answers one at a time to the host when you are ready.",
        "Attention all teams. Precision matters now in this head-to-head closest guess for {teams}. Keep your answers secret, and give them one at a time to the host when you are ready.",
        "Listen up everybody. Head-to-head closest guess. Lock in privately, {teams}, and give your answers one at a time to the host when you are ready.",
      ],
    },

    roundTransitions: {
      upbeat: [
        "Round {round}! Let's keep the energy rolling!",
        "Welcome to Round {round}! Plenty of points still up for grabs!",
        "Here comes Round {round}! Let's see some big moves!",
        "Round {round} is live! Bring the heat!",
        "On to Round {round}! Everybody's still in this!",
        "Time for Round {round}! Let's make it a great one!",
        "Round {round} coming right up! Stay sharp!",
        "Entering Round {round}! Who's going to pull ahead?",
        "Round {round}! Let the fireworks continue!",
        "Moving into Round {round}! Keep those streaks alive!",
      ],
      funny: [
        "Round {round}! Time to pretend that last round never happened.",
        "Welcome to Round {round}, where the guesses get wilder!",
        "Round {round}! Still time to stage a miraculous comeback.",
        "On to Round {round}! Check your pulse and grab a snack.",
        "Round {round}! Let's see who actually remembers anything.",
        "Entering Round {round}! May the odds be slightly less chaotic.",
        "Round {round}! Nobody panic, yet.",
        "Here comes Round {round}! Plot twists sold separately.",
        "Round {round}! Keep your poker faces ready.",
        "Moving into Round {round}! Time to turn up the drama.",
      ],
      stern: [
        "Round {round}. Focus up.",
        "Entering Round {round}. Every point matters now.",
        "Round {round} begins. Tighten your game.",
        "On to Round {round}. No more sloppy answers.",
        "Round {round}. Show me some discipline.",
        "Welcome to Round {round}. The margin for error is shrinking.",
        "Round {round} is underway. Stay sharp.",
        "Moving to Round {round}. Make every turn count.",
        "Round {round}. Raise your standards.",
        "Prepare for Round {round}.",
      ],
    },

    finalRegularRoundTransitions: {
      upbeat: [
        "Final regular round, Round {round}! Make every point count before the Grand Finale!",
        "We've hit Round {round}, our last regular round before the Final Question!",
        "Round {round}! One last regular round before we head into the Grand Finale!",
        "Welcome to Round {round}, the final regular round! Time to build that wager bank!",
        "Last regular round of the night, Round {round}! Let's see a big finish!",
        "Round {round} is live! Final stretch before the Final Question Round!",
        "This is Round {round}, the last regular round! Every point boosts your final wager!",
        "Entering Round {round}, our final regular round! Bring out the fireworks!",
        "Round {round}! One last lap around the board before the Grand Finale!",
        "Here comes Round {round}, the final regular round! Leave it all on the stage!",
      ],
      funny: [
        "Round {round}, the final regular round! Last chance to pad your score before the Final Question chaos!",
        "Welcome to Round {round}, the last regular round! Time for a desperate comeback or a victory lap!",
        "Final regular round, Round {round}! No pressure, just your entire wager budget on the line!",
        "Round {round}! Last stop before the Grand Finale—time to turn up the drama!",
        "Here comes Round {round}, the final regular round! Hope you saved some brainpower for the stretch run!",
        "Round {round}, last regular round! Everybody lock in before the Final Question decides it all!",
        "Last regular round of the night, Round {round}! Start doing that nervous wager math!",
        "Round {round}! Final regular round before the big finale—let's see who cracks first!",
        "Entering Round {round}, the final regular round! Grab every point you can before wagering starts!",
        "Final regular round, Round {round}! Make these last turns count before the Final Question!",
      ],
      stern: [
        "Round {round}. The final regular round before the Final Question. Make every turn count.",
        "Entering Round {round}, the final regular round. Build your bankroll for the finale.",
        "This is Round {round}, your last regular round. No room for mistakes now.",
        "Final regular round: Round {round}. Focus up before the Grand Finale.",
        "Round {round} begins. Last regular round before wagers are placed.",
        "One regular round remains. Round {round}. Finish strong.",
        "Round {round}, the final regular round. Every point defines your final wager.",
        "Welcome to Round {round}. The last regular round before the Final Question.",
        "Final regular stretch: Round {round}. Show maximum discipline.",
        "Round {round}. Last regular round of the match. Stay sharp.",
      ],
    },

    timeoutLeadIns: {
      upbeat: [
        "Buzzer! Out of time! The answer is:",
        "Time's up! Here's the answer:",
        "Clock hits zero! The official answer is:",
        "That's the buzzer! The answer was:",
        "Out of time on that one! The answer is:",
        "And that's time! Let's see the answer:",
        "The clock ran out! The answer is:",
        "Buzzer sounds! The answer was:",
        "Zero on the clock! The answer is:",
        "Time expired! Here's what we were looking for:",
      ],
      funny: [
        "Buzzer! Too slow on the draw! The answer was:",
        "Tick tock, you're locked! The answer is:",
        "And the clock claims another victim! The answer was:",
        "Out of time! Close only counts in horseshoes. The answer is:",
        "Buzzer! Frozen like a deer in headlights! The answer was:",
        "Time's up! Hope you weren't about to say:",
        "Zero seconds left! The clock showed zero mercy. The answer is:",
        "The shot clock wins this round! The answer was:",
        "Buzzer! Thinking a little too hard there. The answer is:",
        "Time ran out! The answer you were searching for is:",
      ],
      stern: [
        "Time has expired. The answer is:",
        "Out of time. The official answer was:",
        "Zero on the clock. Pencils down. The answer is:",
        "Too late. The answer was:",
        "The clock does not wait. The answer is:",
        "Time is up. Zero points. The answer was:",
        "Buzzer. You ran out of time. The answer is:",
        "Clock expired. The correct answer was:",
        "Too slow. The answer is:",
        "Time is over. The answer was:",
      ],
    },

    skipQuips: {
      upbeat: [
        "Skipping ahead to a fresh one!",
        "Moving right along to the next question!",
        "Fresh question coming right up!",
        "Let's try another one!",
        "Next question on deck!",
        "Swapping that one out!",
        "Rolling on to a brand new question!",
        "Passing that one by!",
        "Switching gears to a new question!",
        "Let's jump to the next one!",
      ],
      funny: [
        "Tossing that one in the shredder!",
        "Skipping ahead, we'll pretend that never happened.",
        "Nope, moving on!",
        "Into the vault of forgotten questions!",
        "Next! Nobody liked that one anyway.",
        "Evicting that question from the stage!",
        "Sending that question to the bench!",
        "Executive override! Next question.",
        "Nothing to see here, moving on!",
        "Bailing out on that one!",
      ],
      stern: [
        "Question skipped. Moving on.",
        "Bypassing this question.",
        "Next question.",
        "Skipping forward.",
        "Question discarded. Next.",
        "Advancing to the next question.",
        "Pass recorded. Moving on.",
        "Skipping ahead.",
        "Discarding that prompt.",
        "Next question, focus up.",
      ],
    },

    scoreStreak: {
      upbeat: [
        "{streak} in a row for {team}! Somebody call the fire department!",
        "Unstoppable! {team} is on a blazing {streak}-question streak for {pts} more points!",
        "{team} can't miss! That's {streak} straight!",
        "Fire alarm! {team} nails another one for {pts} points!",
        "Look at {team} go! Red hot and rolling at {streak} straight!",
        "Streak alert! {team} is dominating the board!",
        "Nothing can slow down {team} tonight! Plus {pts}!",
        "Pure magic from {team}! That {streak}-question streak is alive!",
        "{team} is in the zone! Another {pts} points!",
        "Keep the trophies warm, {team} is on fire!",
      ],
      funny: [
        "{streak} in a row for {team}! Are we sure there's no peeking under the table?",
        "Somebody unplug {team}—{streak} in a row is serious overheating!",
        "Okay {team}, {streak} straight—now you're just showing off! Plus {pts}!",
        "Hot streak alert! Should we test {team} for performance-enhancing snacks?",
        "{team} is on fire with {streak} in a row! Everybody else might want to start panicking.",
        "Another one for {team}! Save some points for the rest of the room!",
        "Streak city for {team}! {streak} straight—did someone sneak a look at my script?",
        "Whoa, {team} is cooking! {streak} in a row—somebody bring out a chef hat!",
        "{team} refuses to miss! Pure trivia menace energy!",
        "Hot streak! {team} is making the rest of us look like amateurs!",
      ],
      stern: [
        "Impressive streak, {team}. Plus {pts}. Keep it going.",
        "{streak} straight for {team}. The other teams need to wake up.",
        "{team} is running away with this. Plus {pts}.",
        "Relentless accuracy from {team}. Another {pts} points.",
        "That is {streak} in a row—a commanding streak by {team}.",
        "{team} is putting on a clinic. Plus {pts}.",
        "Sharp, consistent, and dangerous. {team} extends the streak to {streak}.",
        "Nobody is stopping {team} right now. Plus {pts}.",
        "A textbook {streak}-question hot streak from {team}.",
        "Dominating form from {team}. Plus {pts} points.",
      ],
    },

    scoreHardOneClue: {
      upbeat: [
        "Hold everything! {team} just nailed a Hard question on the very first clue for {pts} points!",
        "Unbelievable! A one-clue snipe on a Hard question by {team}!",
        "Standing ovation! {team} crushed a Hard question on Clue 1 for {pts} points!",
        "Pure brilliance! {team} solved a Hard question with just one clue!",
        "What a jaw-dropper! {team} takes {pts} points on a Hard first-clue snipe!",
        "Hall of Fame moment! {team} nailed a Hard one on Clue 1!",
        "Mind blown! {team} swept a Hard question on the very first clue!",
        "Incredible! {team} didn't even need a second clue on a Hard question!",
        "Superstar stuff from {team}! Hard question, one clue, {pts} points!",
        "Absolute perfection! {team} aced a Hard question on Clue 1!",
      ],
      funny: [
        "Hold everything! {team} just nailed a Hard question on the very first clue! Pure supercomputer energy!",
        "Excuse me, {team}, how did you get a Hard question on Clue 1? Show me your earpiece!",
        "One clue on a Hard question? Okay {team}, you're officially scary!",
        "Did {team} just read my mind? Hard question on Clue 1 for {pts} points!",
        "Whoa! {team} crushed a Hard question on the first clue. Pack it up, everyone!",
        "First clue on a Hard one! {team} is operating on a different planet!",
        "Check {team}'s sleeves—sniping a Hard question on Clue 1 is outrageous!",
        "A Hard question on Clue 1! {team}, leave some brain cells for the rest of us!",
        "Unbelievable! {team} ate a Hard question for breakfast on Clue 1!",
        "Hard question, one clue, {pts} points! {team} just broke the game!",
      ],
      stern: [
        "Extraordinary. {team} solved a Hard question on the first clue for {pts} points.",
        "First clue on a Hard question. I am genuinely impressed, {team}.",
        "Masterclass from {team}. Hard question, one clue, {pts} points.",
        "Rarely do I applaud, {team}, but a Hard question on Clue 1 earns it.",
        "Clinical precision. {team} takes {pts} points on a Hard first-clue answer.",
        "Remarkable, {team}. One clue on Hard difficulty.",
        "That is championship caliber, {team}. Hard question on Clue 1.",
        "Flawless execution by {team} on a Hard question. Plus {pts}.",
        "One clue, Hard difficulty, {pts} points. Well done, {team}.",
        "You have my full respect, {team}. Hard question solved on Clue 1.",
      ],
    },

    scoreEasyThreeCluesMiss: {
      upbeat: [
        "Oh no, {team}! All three clues on an Easy one and it still slipped away!",
        "Tough break, {team}! Even with three clues on an Easy question, that one was tricky!",
        "Shake it off, {team}! Three clues on an Easy one is a rough miss!",
        "Aww, so close, {team}! Three clues on an Easy one, keep your head up!",
        "That Easy one really put up a fight even after three clues, {team}!",
        "Hang in there, {team}! Even three clues on an Easy question can trip anybody up!",
        "Oof, tough miss after three clues on an Easy one, {team}!",
        "Don't worry, {team}, you'll laugh about missing that three-clue Easy one later!",
        "A rare stumble on a three-clue Easy question, {team}. Shake it off and stay locked in!",
        "It happens to the best of us, {team}, even after three clues on an Easy one!",
      ],
      funny: [
        "Wait a second. Three clues on an Easy question, and {team} still missed it? Somebody check for a pulse!",
        "Three clues on an Easy question, {team}! What did you want, a neon sign with the answer?",
        "Oh dear, {team}. Three clues on an Easy one and still zero points. Tough scene!",
        "We gave {team} three clues on an Easy question and somehow the answer still escaped!",
        "Three clues on an Easy one, {team}! Even my toaster knew that one!",
        "Ouch, {team}! Three clues on an Easy question—we practically gift-wrapped that one!",
        "Three clues, Easy difficulty, zero points for {team}. Let's never speak of this again!",
        "Come on, {team}! Three clues on an Easy one and you still dodged the answer!",
        "Historians will study how {team} missed an Easy question after three clues!",
        "Three clues on an Easy one, {team}! Might be time for another snack and a deep breath!",
      ],
      stern: [
        "Three clues on an Easy question, {team}, and still nothing. Unacceptable.",
        "You had three clues on an Easy question, {team}. Zero points.",
        "Disappointing, {team}. Three clues on Easy difficulty and a miss.",
        "I gave you three clues on an Easy question, {team}. Focus up.",
        "Three clues, Easy level, and still wrong, {team}. Pull it together.",
        "Zero points for {team}. Missing an Easy question after three clues hurts.",
        "That was handed to you on a silver platter, {team}. Three clues on Easy.",
        "Three clues on an Easy question, {team}. You need to do better than that.",
        "A costly miss after three clues on an Easy question, {team}.",
        "Nothing to say, {team}. Three clues on Easy and zero points.",
      ],
    },

    scoreHardCorrect: {
      upbeat: [
        "Boom! Genius alert! {team} just crushed a Hard question for {pts} points!",
        "Unbelievable! {team} nails the Hard question for {pts} points!",
        "Big-league brainpower from {team}! {pts} points on a Hard one!",
        "Way to go, {team}! Conquering a Hard question for {pts} points!",
        "Massive play by {team}! Hard question solved for {pts} points!",
        "What a triumph! {team} powers through a Hard question!",
        "Give it up for {team}! Crushing a Hard question for {pts} points!",
        "Brilliant answer, {team}! That Hard question was no match for you!",
        "Huge {pts} points for {team} on a Hard question!",
        "Superb work, {team}! Nailed the Hard one!",
      ],
      funny: [
        "Whoa! {team} actually got a Hard question right! Somebody frame this moment!",
        "Big brain energy from {team}! Crushing a Hard question for {pts} points!",
        "Look at {team} flexing on a Hard question! Plus {pts}!",
        "Okay {team}, we get it, you went to college! {pts} points on a Hard one!",
        "Nailed a Hard question! {team} is officially too smart for this living room!",
        "Boom! {team} made that Hard question look like a warm-up!",
        "Give {team} a Nobel Prize already! {pts} points on a Hard question!",
        "Wait, {team} actually knew that Hard one? Respect!",
        "Genius alert! {team} just casually demolished a Hard question!",
        "No sweat for {team} on a Hard question! Plus {pts}!",
      ],
      stern: [
        "Well earned, {team}. {pts} points on a Hard question.",
        "Strong answer on Hard difficulty, {team}. Plus {pts}.",
        "Impressive composure on a Hard question, {team}.",
        "That is how you handle a Hard question, {team}. {pts} points.",
        "Sharp work on Hard mode, {team}. Plus {pts}.",
        "Credit where it is due, {team}. Hard question solved.",
        "Solid command of the facts, {team}. {pts} points on a Hard one.",
        "You earned every one of those {pts} points on a Hard question, {team}.",
        "Excellent work under pressure on Hard difficulty, {team}.",
        "A decisive Hard-level victory for {team}.",
      ],
    },

    scoreOneClueCorrect: {
      upbeat: [
        "One-clue wonder! Great job, {team}, for {pts} points!",
        "Sniped it on the very first clue! {team} takes {pts} points!",
        "Lightning fast, {team}! First clue for {pts} points!",
        "Didn't even need Clue 2! {team} grabs {pts} points!",
        "What an instinct, {team}! Solved on the very first clue!",
        "Bullseye on Clue 1! {team} scores {pts} points!",
        "Boom! First-clue brilliance from {team}!",
        "Instant lock-in! {team} nails it on Clue 1 for {pts} points!",
        "Sharp eyes, sharp minds! {team} takes Clue 1 for {pts}!",
        "One clue was all {team} needed! Plus {pts}!",
      ],
      funny: [
        "One-clue wonder! {team} didn't even let me finish reading!",
        "Sniped it on Clue 1! Is {team} secretly psychic or just lucky?",
        "First clue! {team} is speed-running trivia night for {pts} points!",
        "Boom! {team} took one look at Clue 1 and said, easy money!",
        "One clue and done! {team} is showing zero mercy for {pts} points!",
        "Did {team} peek at my notes? First clue for {pts} points!",
        "Clue 1 snipe! {team} just flexed on the entire room!",
        "Who needs three clues when you're {team}? Plus {pts}!",
        "First clue nailed! {team} is officially dangerous!",
        "One clue, {pts} points! {team} barely broke a sweat!",
      ],
      stern: [
        "Solved on the first clue. Sharp work, {team}. Plus {pts}.",
        "Clue 1 accuracy from {team}. {pts} points awarded.",
        "Decisive. {team} needed only one clue for {pts} points.",
        "Fast and accurate, {team}. First clue solved.",
        "Impressive restraint, {team}. One clue, {pts} points.",
        "Clinical first-clue answer from {team}.",
        "No extra clues needed. {team} takes {pts} points.",
        "Crisp work on Clue 1, {team}.",
        "Direct hit on the first clue by {team}. Plus {pts}.",
        "Efficient. {team} claims {pts} points on Clue 1.",
      ],
    },

    scoreClosestWin: {
      upbeat: [
        "Closest to the pin! {team} takes {pts} points!",
        "Dead-on estimation! {team} wins the head-to-head for {pts} points!",
        "Bullseye! {team} takes the closest guess for {pts} points!",
        "Great intuition! {team} wins the showdown for {pts} points!",
        "Right on target! {team} claims {pts} points!",
        "Victory in the head-to-head! {team} earns {pts} points!",
        "Spot-on guessing! {team} takes home {pts} points!",
        "Nicely judged! {team} wins the closest guess!",
        "What a guess! {team} grabs {pts} points!",
        "Closest to the mark! {team} scores {pts} points!",
      ],
      funny: [
        "Closest to the bullseye! {team} wins {pts} points through pure educated guessing!",
        "Somebody get {team} a tape measure! Closest guess victory for {pts} points!",
        "Wild guess pays off! {team} steals {pts} points in the head-to-head!",
        "Math works! {team} takes the closest guess for {pts} points!",
        "Laser-guided guessing by {team}! Plus {pts}!",
        "Close enough for government work! {team} takes {pts} points!",
        "Better lucky than exact! {team} wins the showdown for {pts} points!",
        "Nailed the neighborhood! {team} claims {pts} points!",
        "Who needs exact numbers when you're {team}? Plus {pts}!",
        "Closest guess goes to {team}! Take a bow for {pts} points!",
      ],
      stern: [
        "Closest estimate goes to {team}. {pts} points awarded.",
        "{team} wins the head-to-head precision round for {pts} points.",
        "By the numbers, {team} takes {pts} points.",
        "Superior estimation from {team}. Plus {pts}.",
        "The math favors {team}. {pts} points on the board.",
        "Head-to-head victory for {team}. Plus {pts}.",
        "Closest to the target: {team}, for {pts} points.",
        "{team} takes the showdown. {pts} points.",
        "Precision pays off for {team}. Plus {pts}.",
        "Head-to-head goes to {team} for {pts} points.",
      ],
    },

    scoreCorrect: {
      upbeat: [
        "Correct answer, great job {team}!",
        "Clean sweep, {team}! {pts} points on the board!",
        "Nailed it, {team}! Keep that momentum rolling!",
        "Right on the money, {team}! Plus {pts}!",
        "Yes! {team} locks in {pts} points!",
        "Spot on, {team}! Well played!",
        "You got it, {team}! Another {pts} points!",
        "Boom! {team} adds {pts} to the scoreboard!",
        "Awesome answer, {team}!",
        "Ding ding ding! {team} takes {pts} points!",
      ],
      funny: [
        "Money in the bank, {team}! Plus {pts}!",
        "Look at {team}, actually knowing things! {pts} points!",
        "Correct! {team} just earned another handful of snacks!",
        "Nailed it! {team} is making this look suspiciously easy!",
        "Boom! {team} knew that one before I even finished talking!",
        "Right on the money! Somebody high-five {team}!",
        "Correct! {team} proves random trivia knowledge finally pays off!",
        "Yes! {team} snags {pts} points and maximum bragging rights!",
        "Smooth move, {team}! Plus {pts}!",
        "You nailed it, {team}! Even I'm slightly impressed!",
      ],
      stern: [
        "Correct, {team}. {pts} points.",
        "Accurate. {team} takes {pts} points.",
        "Well done, {team}. Points awarded.",
        "Correct answer from {team}. Plus {pts}.",
        "Solid work, {team}. {pts} points on the board.",
        "Right. {team} moves up by {pts}.",
        "Exact and correct, {team}.",
        "Good answer, {team}. Keep that focus.",
        "Verified correct. {pts} points to {team}.",
        "Point secured for {team}. Plus {pts}.",
      ],
    },

    scoreThreeCluesMiss: {
      upbeat: [
        "Tough one, {team}! Even three clues couldn't crack that puzzle.",
        "Ooh, tricky question! Three clues and it still got past {team}.",
        "Shake it off, {team}! That three-clue puzzle was a tough nut.",
        "So close after three clues, {team}! Keep your head up!",
        "That one stayed sneaky all the way through Clue 3, {team}!",
        "Good effort through all three clues, {team}, zero points this time.",
        "No luck after three clues, {team}, stay locked in!",
        "That puzzle held its secret through Clue 3, {team}!",
        "A tough three-clue miss for {team}, keep your head up!",
        "Three clues down, zero points—shake it off, {team}!",
      ],
      funny: [
        "Even with three clues you couldn't figure it out, {team}?",
        "Three clues and still nothing, {team}? Tough break!",
        "We gave {team} three whole clues and somehow that still went sideways!",
        "Three clues later and {team} is still squinting at the TV!",
        "All three clues used and zero points for {team}. Ouch!",
        "Three clues, {team}! Were you even listening to Clue 3?",
        "That question beat {team} three clues to zero!",
        "Even Sherlock would be shaking his head at {team} right now!",
        "Three clues and a swing and a miss for {team}!",
        "Full buffet of three clues and {team} still walked away hungry!",
      ],
      stern: [
        "Three clues and still incorrect, {team}. Zero points.",
        "All three clues exhausted, {team}. Nothing on the board.",
        "You had three chances to figure it out, {team}. Zero points.",
        "Three clues were not enough for {team}. Moving on.",
        "A miss after three clues, {team}. Regroup.",
        "Zero points for {team} despite three clues.",
        "Three clues wasted, {team}. Stay focused.",
        "Still wrong after Clue 3, {team}.",
        "Three clues given, zero points earned by {team}.",
        "No points for {team}. Three clues should have been enough.",
      ],
    },

    scoreMcMiss: {
      upbeat: [
        "Ooh, tough break on multiple choice, {team}! Keep your head up!",
        "So close on that multiple choice, {team}!",
        "Picked the tricky decoy, {team}! Shake it off.",
        "Not quite that letter, {team}! Tough one on the board.",
        "That multiple choice had a sneaky trap, {team}!",
        "Close call on multiple choice, {team}, zero points this time.",
        "Almost had it, {team}! That was a clever set of choices.",
        "Wrong letter this time, {team}, keep smiling!",
        "Tough multiple choice miss for {team}, keep the chin up!",
        "Just missed the right option, {team}!",
      ],
      funny: [
        "Four answers sitting right in front of you and {team} still dodged the right one!",
        "Even with multiple choice right in front of you, {team}? Ouch!",
        "A twenty-five percent chance and {team} still found the trap door!",
        "Multiple choice, {team}! The answer was literally on the screen!",
        "Four letters to pick from and {team} chose chaos!",
        "Oh no, {team} fell straight for the decoy answer!",
        "Multiple choice was supposed to help you, {team}!",
        "The right answer was waving at you, {team}, and you picked the neighbor!",
        "Four choices on the TV and {team} still missed the bus!",
        "Ouch! {team} dodged the right multiple-choice answer like a pro!",
      ],
      stern: [
        "Incorrect on multiple choice, {team}. Zero points.",
        "The answer was right in front of you, {team}. Zero points.",
        "Wrong selection, {team}. Focus on the choices.",
        "Multiple choice miss by {team}. No points.",
        "You fell for the decoy, {team}. Zero points.",
        "Incorrect choice, {team}. Moving on.",
        "Four options and you missed it, {team}.",
        "Zero points for {team} on multiple choice.",
        "Wrong letter, {team}. Pay closer attention.",
        "No points awarded to {team}.",
      ],
    },

    scoreEasyMiss: {
      upbeat: [
        "Ooh, tough break on an Easy one, {team}! Shake it off!",
        "Aww, that Easy one slipped right through your fingers, {team}!",
        "Even the Easy ones can bite sometimes, {team}! Keep your head up.",
        "So close on that Easy question, {team}! Tough slip on that one.",
        "A rare miss on an Easy one for {team}—stay locked in!",
        "Whoops, that Easy one got sneaky, {team}!",
        "Keep your chin up, {team}, you'll laugh off that Easy miss!",
        "Just missed that Easy one, {team}!",
        "Tough slip on an Easy question, {team}, stay sharp!",
        "Not quite on that Easy one, {team}, keep smiling!",
      ],
      funny: [
        "Ooh, {team}, and that was an Easy one! We practically gift-wrapped it!",
        "Come on, {team}! We threw you a softball on that Easy one!",
        "Missing an Easy question, {team}? Tough look in front of your friends!",
        "That was an Easy one, {team}! Even the dog looked disappointed!",
        "Zero points on an Easy question, {team}! Let's pretend that was Hard mode.",
        "Whoa, {team} fumbled an Easy one right at the goal line!",
        "An Easy question, {team}! Might be time for a coffee refill!",
        "Ouch! {team} swung right past an Easy pitch!",
        "That Easy question just humbled {team}!",
        "Missing an Easy one, {team}? I'm not mad, just deeply entertained!",
      ],
      stern: [
        "That was an Easy question, {team}. Zero points.",
        "You cannot afford to miss Easy questions, {team}.",
        "An Easy miss by {team}. Tighten up.",
        "Zero points on an Easy question, {team}. Focus.",
        "That was Easy difficulty, {team}. Unacceptable.",
        "Disappointing miss on an Easy question, {team}.",
        "You left Easy points on the table, {team}.",
        "Missed an Easy one, {team}. Wake up.",
        "No points for {team} on Easy difficulty.",
        "An avoidable miss on an Easy question, {team}.",
      ],
    },

    scoreWrong: {
      upbeat: [
        "Ooh, so close, {team}! Keep your head up!",
        "Tough question! Shake it off, {team}.",
        "Not quite, {team}, tough break on that one!",
        "Good try, {team}! Stay locked in.",
        "Almost had it, {team}! Keep your focus sharp.",
        "No points this time, {team}, keep smiling!",
        "Tricky one, {team}! Good effort on that guess.",
        "Nice effort, {team}, zero points on that one.",
        "Just missed it, {team}! Stay in the fight!",
        "Tough break, {team}! Hold your head high.",
      ],
      funny: [
        "Confidently incorrect, {team}, and honestly I respect the commitment.",
        "Swing and a miss, {team}! At least you looked confident.",
        "Ooh, zero points for {team}. Bold guess though!",
        "Nope! {team} took a wild detour on that one.",
        "Swing and a miss! {team} keeps the scoreboard suspenseful.",
        "Not even close, {team}, but I admire the creativity!",
        "Zero points for {team}! Let's blame the lighting in here.",
        "Oof, {team} guessed with pure gut instinct instead of actual facts!",
        "No points for {team}! That answer belonged in a different game.",
        "Zero points, {team}! Shake off the embarrassment and keep swinging.",
      ],
      stern: [
        "Incorrect, {team}. Zero points.",
        "Wrong answer, {team}. Focus up.",
        "No points for {team}. Moving on.",
        "Not correct, {team}. Stay sharper.",
        "Zero points awarded to {team}.",
        "Incorrect. {team} comes up empty.",
        "That is a miss, {team}.",
        "No score for {team}. Pay attention.",
        "Wrong, {team}. Stay sharper.",
        "Zero points, {team}. Moving on.",
      ],
    },

    finalWagerIntros: {
      upbeat: [
        "You've arrived! Welcome to the Final Question Round! Tonight's final category is {category}. Here's where you stand: {standings}. Place your bets—how much do you want to wager?",
        "It all comes down to this! Welcome to the Final Question Round! Your final category is {category}. {standings}. Lock in your strategy and place your wagers!",
        "Grand finale time! The final category is {category}. Here are the standings: {standings}. How much are you wagering?",
        "The moment we've been waiting for—the Final Question Round! Your category is {category}. {standings}. Place your bets!",
        "It's the Final Question Round, and your category is {category}! {standings}. Time to decide how much to wager!",
        "Welcome to the big finale! Tonight's final category is {category}. {standings}. Place your bets and let's crown a champion!",
        "Everything's on the line in the Final Question Round! The category is {category}. {standings}. How much do you want to wager?",
        "One question left for all the glory, in the category {category}! {standings}. Place your wagers!",
      ],
      funny: [
        "You've arrived! Final Question Round! Your final category is {category}. {standings}. Time to risk it all or chicken out—how much do you want to wager?",
        "Drumroll please! Final Question Round! The category is {category}. {standings}. Go big or go home, place your bets!",
        "It's the Final Question Round, and the category is {category}! {standings}. Let's see who's got nerves of steel—how much are you wagering?",
        "Final Question Round! Your category is {category}. {standings}. Time to do some panicked math and place your wagers!",
        "Grand finale time! Tonight's category is {category}. {standings}. Bet smart, bet bold, or just push all the chips in!",
        "Here we go, Final Question Round! The category is {category}. {standings}. Put your points where your mouth is and place your bets!",
      ],
      stern: [
        "You have arrived at the Final Question Round. The final category is {category}. Standings: {standings}. Place your wagers now.",
        "Final Question Round. Your category is {category}. {standings}. Calculate carefully and place your bets.",
        "One final question remains, in the category {category}. {standings}. State your wagers.",
        "The Final Question Round begins. Tonight's category is {category}. {standings}. How much will you risk?",
        "Everything comes down to this final wager in {category}. {standings}. Lock in your numbers.",
        "The grand finale is here. The category is {category}. {standings}. Choose your wager wisely.",
      ],
    },

    finalRuleIntros: {
      upbeat: [
        "This is a head-to-head final showdown! Don't blurt out your answers—consult quietly, then give your one agreed-upon answer to the host.",
        "Head-to-head finale rules! Keep your answers secret, discuss quietly, and give your one final answer to the host.",
        "Final showdown time! Don't shout it out—talk quietly, then hand your one agreed-upon answer to the host.",
        "Everyone competes on the Final Question! Consult quietly and give your one agreed-upon answer to the host.",
        "Head-to-head for the crown! Keep your voices low, lock in your pick, and give your one final answer to the host.",
        "Final Question rules: no blurting out! Keep it quiet and give your one agreed-upon answer to the host.",
        "Here's how the finale works: keep your answer secret, confer quietly, and give your one agreed-upon answer to the host.",
        "Head-to-head finale! Talk it over quietly, then give your one final answer to the host.",
        "All teams play the Final Question! Keep it secret, lock in one answer, and give it to the host.",
        "Final showdown! Consult quietly and give your one agreed-upon answer to the host.",
      ],
      funny: [
        "This is a head-to-head final showdown. Don't blurt out your answers like a rookie—consult quietly, then give your one agreed-upon answer to the host.",
        "Final showdown rules: zip the lips, huddle like secret agents, and give your one agreed-upon answer to the host.",
        "Head-to-head finale! No accidental shouting, no eavesdropping—whisper quietly and give your one agreed-upon answer to the host.",
        "Final Question time! Keep your answers top secret, debate quietly, and give your one agreed-upon answer to the host.",
        "Head-to-head for all the glory! Don't give away free hints—consult quietly and give your one agreed-upon answer to the host.",
        "Finale rules: whisper mode engaged! Lock in one answer quietly and give it to the host.",
        "This is a head-to-head final showdown. Guard your answer like the Wi-Fi password, then give your one agreed-upon answer to the host.",
        "No blurting out! Consult quietly, pick your best guess, and give your one agreed-upon answer to the host.",
        "Head-to-head finale! Keep it hush-hush, settle any debates quietly, and give your one agreed-upon answer to the host.",
        "Final Question! Don't spill the beans—consult quietly and give your one agreed-upon answer to the host.",
      ],
      stern: [
        "This is a head-to-head final showdown. Do not blurt out your answers. Consult quietly, then deliver your one agreed-upon answer to the host.",
        "Final round rules. Absolute secrecy. Confer quietly and submit your one agreed-upon answer to the host.",
        "Head-to-head finale. No speaking aloud. Agree quietly on one answer and present it to the host.",
        "All teams compete now. Keep your discussions quiet and provide your one agreed-upon answer to the host.",
        "Final showdown. Silence between competitors. Consult quietly and give your one final answer to the host.",
        "Head-to-head final question. Do not reveal your answer prematurely. Deliver your one agreed-upon answer to the host.",
        "Strict finale rules. Huddle quietly and report your one agreed-upon answer to the host.",
        "Final question protocol: zero blurting out. Confer quietly and give your single answer to the host.",
        "Head-to-head for the title. Keep your answer private and give your one agreed-upon answer to the host.",
        "Final showdown begins. Consult quietly and give your one agreed-upon answer to the host.",
      ],
    },

    finalRevealLeadIns: {
      upbeat: [
        "Moment of truth! The official answer is:",
        "Drumroll please! The final answer is:",
        "Let's see who takes the crown! The answer is:",
        "Here we go! The official final answer is:",
        "Time to reveal it all! The answer is:",
        "Let's find out who nailed it! The answer is:",
        "Big reveal time! The official answer is:",
        "Holding our breath! The final answer is:",
        "Let's see those winning wagers! The answer is:",
        "And the final answer is:",
      ],
      funny: [
        "Moment of truth! Prepare to cheer or weep. The answer is:",
        "Let's see who bet smart and who bet recklessly! The answer is:",
        "Drumroll please, no changing your answers now! The answer is:",
        "Time to find out who gets bragging rights for a year! The answer is:",
        "Brace yourselves for glory or heartbreak! The answer is:",
        "Let's see who actually knew this! The final answer is:",
        "Hands off the answer sheets! The official answer is:",
        "Moment of truth! Hope you didn't bet the house on the wrong one. The answer is:",
        "And now, the moment that ruins friendships! The answer is:",
        "Let's see who walks away with the crown! The answer is:",
      ],
      stern: [
        "The moment of truth. The official answer is:",
        "Wagers are locked. The final answer is:",
        "Let us see who prevails. The answer is:",
        "Silence in the studio. The final answer is:",
        "Time to settle the score. The answer is:",
        "The final verdict. The official answer is:",
        "Answers locked. The correct answer is:",
        "Here is the final answer:",
        "Let us reveal the truth. The answer is:",
        "The championship comes down to this. The answer is:",
      ],
    },

    winnerSingle: {
      upbeat: [
        "Give it up for your Trivia Royale champion, {winner}, with {score} points!",
        "What a show! {winner} takes the crown with {score} points!",
        "Raise the trophy for {winner}, winning with {score} points!",
        "Unstoppable! {winner} is your Trivia Royale champion with {score} points!",
        "Make some noise for {winner}, finishing on top with {score} points!",
        "Victory belongs to {winner} with {score} points!",
        "Take a bow, {winner}, your Trivia Royale champion with {score} points!",
        "What a triumph! {winner} wins the night with {score} points!",
        "All hail {winner}, taking the title with {score} points!",
        "Congratulations {winner}, Trivia Royale champion with {score} points!",
      ],
      funny: [
        "Bow down to your new trivia royalty, {winner}, with {score} points!",
        "Bragging rights secured! {winner} takes the crown with {score} points!",
        "Everybody else can buy the snacks next time—{winner} wins with {score} points!",
        "Frame the scoreboard! {winner} dominates with {score} points!",
        "Officially the sharpest brain in the room: {winner}, with {score} points!",
        "Drop the mic, {winner}! Champion of the night with {score} points!",
        "No rematch needed—{winner} steals the crown with {score} points!",
        "Cue the victory dance for {winner}, finishing with {score} points!",
        "Give it up for {winner}, winning with {score} points and maximum swagger!",
        "The trivia gods have smiled on {winner} with {score} points!",
      ],
      stern: [
        "The verdict is final. {winner} claims the Trivia Royale crown with {score} points.",
        "Well earned. {winner} stands victorious with {score} points.",
        "A decisive victory for {winner}, finishing with {score} points.",
        "The scoreboard has spoken. {winner} wins with {score} points.",
        "Superior knowledge wins tonight. Congratulations, {winner}, with {score} points.",
        "Commanding performance. {winner} takes the title with {score} points.",
        "No doubt about it. {winner} is the champion with {score} points.",
        "Victory goes to {winner} with {score} points.",
        "Respect to {winner}, winning the championship with {score} points.",
        "Match complete. {winner} takes the crown with {score} points.",
      ],
    },

    winnerTie: {
      upbeat: [
        "A dramatic tie! {winners} share the Trivia Royale crown with {score} points!",
        "What a finish! {winners} are your co-champions with {score} points!",
        "Dead heat at the top! Give it up for {winners} with {score} points!",
        "Unbelievable tie! {winners} share the crown together with {score} points!",
        "Celebrate together! {winners} tie for first with {score} points!",
        "Co-champions crowned! {winners} finish locked at {score} points!",
        "You couldn't script it better! {winners} share the win with {score} points!",
        "Neck and neck to the very end! {winners} tie at {score} points!",
        "Sharing the spotlight! {winners} are co-champions with {score} points!",
        "What a thriller! {winners} share Trivia Royale glory with {score} points!",
      ],
      funny: [
        "A dead tie! {winners} have to share the trophy at {score} points!",
        "Nobody wins alone tonight—{winners} tie at {score} points, time to cut the trophy in half!",
        "A dramatic tie between {winners} at {score} points! Rematch immediately!",
        "Unbelievable! {winners} tied at {score} points—rock, paper, scissors for the crown!",
        "Co-champions! {winners} finish with {score} points and split the bragging rights!",
        "Dead heat at {score} points! {winners} share the glory and the snack bill!",
        "Too close to call! {winners} tie at {score} points!",
        "Plot twist! {winners} share the crown with {score} points!",
        "A tie at {score} points! {winners}, officially certified geniuses!",
        "Shared custody of the trophy! {winners} finish dead even at {score} points!",
      ],
      stern: [
        "A dead heat. {winners} share the championship at {score} points.",
        "Evenly matched to the end. {winners} are co-champions with {score} points.",
        "The scoreboard is tied. {winners} share the title at {score} points.",
        "No tiebreaker needed. {winners} stand as co-champions with {score} points.",
        "Locked at {score} points. {winners} share the Trivia Royale crown.",
        "A rare draw at the summit. {winners} tie with {score} points.",
        "Equal scores, equal honors. {winners} finish at {score} points.",
        "Co-champions crowned: {winners}, with {score} points.",
        "Dead even at {score} points. Respect to {winners}.",
        "Match ends in a tie. {winners} share first place with {score} points.",
      ],
    },
  };

  const MOODS = ["upbeat", "funny", "stern"];
  const STEP1_COMPOSER = {
    upbeat: {
      hooks: [
        "The stage is set and the buzzers are shining—welcome to Trivia Royale!",
        "Step right up to the brightest lights in your living room—welcome to Trivia Royale!",
        "Cue the fanfare, it's showtime at Trivia Royale!",
        "The spotlights are hot and the energy is through the roof—welcome to Trivia Royale!",
        "Clear the coffee table and bring the thunder—it's Trivia Royale night!",
        "Welcome to Trivia Royale, where every bold guess can become an instant legend!",
        "Tonight is all about sharp minds, loud cheers, and studio magic!",
        "Welcome to the main event! Victory is sitting right there on the stage!",
        "Grab a front-row seat—Trivia Royale is live and ready to roll!",
        "The curtain is up and the crowd is roaring—welcome to Trivia Royale!",
        "Welcome to Trivia Royale! Bring your sharpest brains and your loudest celebration!",
        "Prime time starts right now—welcome to Trivia Royale!",
      ],
      rallies: [
        "Have you got your teams together? I need team names and let's create some amazing mascots for you guys!",
        "Round up your squads, lock in your team names, and let's crown each side with an unforgettable mascot!",
        "Gather your teams, enter your winning names, and let's generate custom studio mascots!",
        "Pick your crews, give every team a spotlight-ready name, and let's design some standout mascots!",
        "Rally your teammates, dial in your team names, and choose mascots worthy of the championship crown!",
        "Set your lineup, claim your team names, and let's bring your mascots to center stage!",
        "Organize your teams, put your names on the roster, and let's craft mascots that pop!",
        "Get your squads sorted, type in your team names, and pick mascots ready to steal the show!",
        "Bring your teams to the stage, lock in your names, and let's fire up some custom mascots!",
        "Team up, pick your standout names, and choose your mascots so we can kick off the showdown!",
      ],
    },
    funny: {
      hooks: [
        "You'd better hold on to your pants, because you're about to have the most fun of your entire life!",
        "Warning: extreme fun, terrible confidence, and suspiciously lucky guesses dead ahead!",
        "Alert the neighbors, trivia night just went prime time!",
        "Ladies, gentlemen, and people who only came for the snacks—welcome to Trivia Royale!",
        "Put down your phones, stop pretending you didn't almost Google that, and welcome to Trivia Royale!",
        "Welcome to Trivia Royale—where friendships are tested and bragging rights last forever!",
        "Half skill, half luck, one hundred percent glorious chaos—welcome to Trivia Royale!",
        "You're about to turn random 2 a.m. rabbit holes into Trivia Royale fame!",
        "Stretch your bragging muscles and apologize to your rivals in advance!",
        "Hold on to your hats, your snacks, and possibly your dignity—it's Trivia Royale!",
        "Forget small talk—tonight we find out who secretly carries the group chat!",
        "Remember, it's not about winning... actually, no, it's completely about winning!",
      ],
      rallies: [
        "Have you got your teams together? Give me team names and let's conjure up some absurdly awesome mascots!",
        "Huddle up, claim some ridiculous team names, and let's generate mascots fierce enough to scare the scoreboard!",
        "Round up your crew, type in your finest team names, and let's whip up mascots worth bragging about!",
        "Assemble your dream squads, invent hilarious team names, and pick mascots ready for battle!",
        "Pick your teams, drop glorious names in the box, and let's forge your custom mascots!",
        "Got your rival teams lined up? Lock in those team names and create mascots that demand respect—or laughs!",
        "Divide into squads, brand yourselves with killer names, and let's bring your mascots to life!",
        "Call your teammates, pick names that look great in lights, and let's roll out some epic mascots!",
        "Split up the geniuses, choose your team names, and craft mascots bold enough to headline the poster!",
        "Tag your teammates, baptize your squads with legendary names, and let's build your mascots!",
      ],
    },
    stern: {
      hooks: [
        "Silence in the studio—Trivia Royale is officially in session.",
        "Welcome to Trivia Royale. Leave the excuses at the door.",
        "The scoreboard keeps every receipt—welcome to Trivia Royale.",
        "Attention players: Trivia Royale begins now, and precision wins trophies.",
        "Take your places for Trivia Royale, where bold talk meets hard facts.",
        "Welcome to Trivia Royale. Tonight we separate true masterminds from lucky guessers.",
        "Lock the doors and steady your nerves—this is Trivia Royale.",
        "The clock is tuned and victory spares nobody. Welcome to Trivia Royale.",
        "Welcome to Trivia Royale. Sharpen your minds and prepare to defend every point.",
        "Championship stakes start right now—welcome to Trivia Royale.",
      ],
      rallies: [
        "Form your teams, declare your team names, and choose mascots worthy of gold.",
        "Assemble your squads, enter your official team names, and select your mascots for battle.",
        "Take your corners, register your team names, and forge mascots that command respect.",
        "Confirm your teams, lock in your names, and assign your mascots before we begin.",
        "Establish your rosters, state your team names, and choose mascots built for victory.",
        "Divide into contenders, name your teams cleanly, and pick your mascots with purpose.",
        "Settle your lineups, record your team names, and choose the mascots riding into battle.",
        "Organize your teams, commit your names to the board, and claim your mascots.",
      ],
    },
  };

  const BAG_PREFIX = "tr_banter_v1::";
  const memoryBags = new Map();

  function readBagState(storageKey) {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const raw = window.localStorage.getItem(BAG_PREFIX + storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.bag)) {
            return parsed;
          }
        }
      }
    } catch (_) {
      // Ignore storage access failures and fall back to memoryBags
    }
    return memoryBags.get(storageKey) || { bag: [], last: -1 };
  }

  function writeBagState(storageKey, stateObj) {
    memoryBags.set(storageKey, stateObj);
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(BAG_PREFIX + storageKey, JSON.stringify(stateObj));
      }
    } catch (_) {
      // Ignore quota / storage failures
    }
  }

  function drawFromBag(bagKey, length) {
    if (!length || length <= 0) return 0;
    if (length === 1) return 0;
    const state = readBagState(bagKey);
    let bag = (state.bag || []).filter(
      (n) => Number.isInteger(n) && n >= 0 && n < length
    );
    const last = Number.isInteger(state.last) ? state.last : -1;
    if (!bag.length) {
      bag = Array.from({ length }, (_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag[bag.length - 1] === last && bag.length > 1) {
        const swapIdx = Math.floor(Math.random() * (bag.length - 1));
        [bag[swapIdx], bag[bag.length - 1]] = [bag[bag.length - 1], bag[swapIdx]];
      }
    }
    const picked = bag.pop();
    writeBagState(bagKey, { bag, last: picked });
    return picked;
  }

  function resolveMood(personality) {
    if (personality && personality !== "wildcard" && MOODS.includes(personality)) {
      return personality;
    }
    const idx = drawFromBag("mood::wildcard", MOODS.length);
    return MOODS[idx];
  }

  function pickStep1Welcome(personality = "wildcard") {
    const mood = resolveMood(personality);
    const comp = STEP1_COMPOSER[mood];
    const standalone = SCRIPTS.step1Welcomes?.[mood] || [];
    // Mix 75% 2-beat composed openers (huge variety) + 25% standalone signature lines
    if (comp && comp.hooks.length && comp.rallies.length && (Math.random() < 0.75 || !standalone.length)) {
      const hookIdx = drawFromBag(`step1::hook::${mood}`, comp.hooks.length);
      const rallyIdx = drawFromBag(`step1::rally::${mood}`, comp.rallies.length);
      return `${comp.hooks[hookIdx]} ${comp.rallies[rallyIdx]}`;
    }
    const idx = drawFromBag(`step1::standalone::${mood}`, standalone.length);
    return standalone[idx] || "";
  }

  function getPool(category, personality) {
    const group = SCRIPTS[category];
    if (!group) return [];
    if (personality && personality !== "wildcard" && Array.isArray(group[personality])) {
      return group[personality];
    }
    return MOODS.flatMap((m) => group[m] || []);
  }

  function pick(category, vars = {}, personality = "wildcard") {
    if (category === "step1Welcomes") {
      return pickStep1Welcome(personality);
    }
    const pool = getPool(category, personality);
    if (!pool.length) return "";
    const memKey = `${personality}::${category}`;
    const idx = drawFromBag(memKey, pool.length);
    let line = pool[idx];
    for (const [k, v] of Object.entries(vars || {})) {
      line = line.replaceAll(`{${k}}`, String(v));
    }
    return line;
  }

  function pickScoreReaction({
    isCorrect,
    teamName,
    pointsDelta,
    question,
    streakMilestone = false,
    streakCount = 3,
    personality = "wildcard",
  }) {
    const team = teamName || "Team";
    const pts = pointsDelta || 0;
    const streak = Math.max(3, Number(streakCount) || 3);
    const qType = question?.question_type || "standard";
    const diff = question?.difficulty || "Medium";
    const cluesUsed = question?.clues_revealed || 1;

    let category = isCorrect ? "scoreCorrect" : "scoreWrong";
    if (isCorrect) {
      if (qType === "three_clue" && diff === "Hard" && cluesUsed === 1) {
        category = "scoreHardOneClue";
      } else if (streakMilestone) {
        category = "scoreStreak";
      } else if (qType === "closest_guess") {
        category = "scoreClosestWin";
      } else if (diff === "Hard") {
        category = "scoreHardCorrect";
      } else if (qType === "three_clue" && cluesUsed === 1) {
        category = "scoreOneClueCorrect";
      }
    } else {
      if (qType === "three_clue" && diff === "Easy" && cluesUsed >= 3) {
        category = "scoreEasyThreeCluesMiss";
      } else if (qType === "three_clue" && cluesUsed >= 3) {
        category = "scoreThreeCluesMiss";
      } else if (qType === "multiple_choice") {
        category = "scoreMcMiss";
      } else if (diff === "Easy") {
        category = "scoreEasyMiss";
      }
    }
    return pick(category, { team, pts, streak }, personality);
  }

  window.HostBanter = {
    SCRIPTS,
    pick,
    pickScoreReaction,
  };
})();

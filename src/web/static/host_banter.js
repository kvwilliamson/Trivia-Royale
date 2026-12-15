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
        "You'd better hold on to your hats, because tonight's trivia party is officially in prime time! Get your team names in and let's whip up some legendary mascots!",
        "Have you got your teams together? Give me your funniest team names and let's conjure up mascots charming enough to steal the show!",
        "Tuck those phones on silent, settle the thermostat debate, and welcome to Trivia Royale! Drop your team names and create some glorious mascots!",
        "Warning: big laughs, bold hunches, and sudden bursts of genius ahead! Pick your squads, invent epic team names, and pick mascots ready for prime time!",
        "Ladies, gentlemen, and devoted guardians of the snack bowl—welcome to Trivia Royale! Lock in those team names and let's generate some wild mascots!",
        "Alert the neighbors, trivia night just went prime time! Name your teams and craft mascots bold enough to headline the poster!",
        "Half skill, half hunch, one hundred percent good-natured fun—welcome to Trivia Royale! Type in your team names and build your mascots!",
        "They say it's all about having fun together—and winning a shiny trophy is a pretty sweet bonus! Name your squads and summon your mascots!",
        "Buckle up—you're about to turn random fun-fact rabbit holes into pure Trivia Royale glory! Give me team names and let's make some awesome mascots!",
        "Warm up your high-fives, trivia night is live! Grab your teammates, pick a standout name, and claim a mascot!",
      ],
      stern: [
        "Quiet on the stage, please—Trivia Royale is officially in session. Assemble your teams, declare your names, and choose your mascots wisely.",
        "Welcome to Trivia Royale. Step into the spotlight, register your team names, and choose mascots built for victory.",
        "Take your places for Trivia Royale. Tonight every sharp fact and clever deduction counts—enter your team names and pick your mascots.",
        "Attention players: Trivia Royale begins now. Confirm your squads, lock in your names, and select mascots that command the stage.",
        "Settle in and steady your focus—this is Trivia Royale. State your team names and assign your mascots before the match begins.",
        "Every point on tonight's board will be well earned. Name your teams, choose your mascots with purpose, and prepare for a great contest.",
        "Welcome to Trivia Royale. Step up to the podium, commit your team names to the board, and claim your mascots.",
        "Classic quizmaster rules tonight: sharp minds, fair play, and great questions. Settle your lineups, enter your team names, and pick your mascots.",
        "Championship stakes start right now. Organize your teams, record your names, and select mascots worthy of gold.",
        "Welcome to Trivia Royale. Poise and teamwork win trophies—establish your team names and choose your mascots.",
      ],
    },

    step1TeamCheckin: {
      upbeat: [
        "Like your team name and mascot? Ask to reroll, or give us your own custom creation!",
        "Check out your team names and mascots up on the board! Love what you got, or want to reroll or pitch us your own custom creation?",
        "How are we feeling about those team names and mascots? Ask for a reroll anytime, or dream up your own custom creation!",
        "Take a look at your squad names and mascots! Ready to rock them, or want to reroll or give us your own custom creation?",
        "Your team names and mascots are live! Love your look, or want a reroll—or even better, your own custom creation?",
        "Spotlight check on your team names and mascots! Keep them, ask to reroll, or call out your own custom creation!",
        "Look at those team names and mascots shining on stage! Want to reroll anything, or give us your own custom creation?",
        "How do you like your team name and mascot? Speak up for a reroll, or invent your own custom creation!",
        "Teams, check out your names and mascots! Love them as-is, or want a quick reroll or your own custom creation?",
        "There are your team names and mascots! Like what you see? Ask to reroll, or give us your own custom creation!",
      ],
      funny: [
        "Like your team name and mascot? Speak now for a reroll, or pitch us your own custom creation!",
        "Take a good look at your team name and mascot—love the vibe, or want a reroll or your own wild custom creation?",
        "How are those team names and mascots treating you? Ask to reroll if you want a do-over, or give us your own custom creation!",
        "Teams, inspect your names and mascots! Ready to wear them proudly, or want a reroll or your own custom creation?",
        "No pressure, this only goes on the hall-of-fame scoreboard! Like your team name and mascot, or want to reroll or give us your own custom creation?",
        "Check out those team names and mascots! Keep the magic, ask for a reroll, or hit us with your own custom creation!",
        "Love your team name and mascot, or is somebody already plotting a rebrand? Ask to reroll, or give us your own custom creation!",
        "Look up at the big screen—like your team name and mascot? Call out for a reroll, or invent your own custom creation!",
        "Before we make it official: love your team name and mascot? Ask to reroll, or bring your own custom creation to the stage!",
        "Every legend starts with a great brand! Like your team name and mascot? Ask to reroll, or give us your own custom creation!",
      ],
      stern: [
        "Review your team names and mascots on the board. If you prefer a change, request a reroll or give us your own custom creation.",
        "Teams, inspect your assigned names and mascots. Request a reroll now, or provide your own custom creation before introductions begin.",
        "Like your team name and mascot? Speak up to reroll, or submit your own custom creation.",
        "Check your team name and mascot carefully. You may request a reroll or declare your own custom creation before we proceed.",
        "Your team names and mascots are displayed. Confirm you approve, ask to reroll, or give us your own custom creation.",
        "Take a moment to verify your team name and mascot. Ask for a reroll, or supply your own custom creation now.",
        "Before we introduce the squads, review your team name and mascot. Request a reroll, or present your own custom creation.",
        "Look over your team names and mascots. If any squad wishes to reroll or offer a custom creation, say so now.",
        "Teams, examine your banners and mascots. Approve them, ask to reroll, or give us your own custom creation.",
        "Final check on team names and mascots: keep what you have, request a reroll, or give us your own custom creation.",
      ],
    },

    step2GameplayIntros: {
      upbeat: [
        "Quick setup check: pick your number of rounds and choose which question formats you want in the mix!",
        "Let's dial in the game! Set how many rounds you'd like to play and select your question formats.",
        "Almost ready to roll—choose your round count and pick your favorite question formats!",
      ],
      funny: [
        "Time to set the house rules: pick how many rounds you can survive and which question formats we're throwing at you.",
        "Quick pit stop—choose your number of rounds and pick your question formats before we draft categories.",
        "Let's build the show: set your rounds and toggle whichever question formats look like the most trouble.",
      ],
      stern: [
        "Configure the match: select the number of rounds and choose your question formats.",
        "Set your round count and select the question formats for this match.",
        "Before we draft categories, confirm the number of rounds and your question formats.",
      ],
    },

    step2Openers: {
      upbeat: [
        "Welcome, {teams}! Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone!",
        "Welcome to the category board, {teams}! Each team picks up to {maxPicksWord} categories, and every team plays from the full shared mix!",
        "A huge Trivia Royale welcome to {teams}! Pick up to {maxPicksWord} categories each—all chosen topics get shuffled together for every team!",
        "Welcome to the stage, {teams}! Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone!",
        "Big welcome to {teams}! Each team picks up to {maxPicksWord} categories, and every team plays from the full shared mix!",
        "Welcome aboard, {teams}! Pick up to {maxPicksWord} categories each—all chosen topics get shuffled together for every team!",
        "Welcome to tonight's showdown, {teams}! Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone!",
        "Spotlight's on—welcome, {teams}! Each team picks up to {maxPicksWord} categories, and every team plays from the full shared mix!",
        "Welcome to the draft table, {teams}! Pick up to {maxPicksWord} categories each—all chosen topics get shuffled together for every team!",
        "Warm studio welcome to {teams}! Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone!",
      ],
      funny: [
        "Welcome, {teams}! Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone, so choose wisely!",
        "Welcome to the war room, {teams}! Each team picks up to {maxPicksWord} categories, and every team plays from the full shared mix.",
        "A very dramatic welcome to {teams}! Pick up to {maxPicksWord} categories each—all chosen topics get shuffled together for every team.",
        "Welcome to the podium, {teams}! Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone.",
        "Welcome, {teams}! Each team picks up to {maxPicksWord} categories, and every team plays from the full shared mix—so pick the topics you love!",
        "Big prime-time welcome to {teams}! Pick up to {maxPicksWord} categories each—all chosen topics get shuffled together for every team.",
        "Welcome to the spotlight, {teams}! Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone.",
        "Welcome, {teams}! Each team picks up to {maxPicksWord} categories, and every team plays from the full shared mix.",
        "A warm welcome to {teams}! Pick up to {maxPicksWord} categories each—all chosen topics get shuffled together for every team.",
        "Welcome to the draft board, {teams}! Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone.",
      ],
      stern: [
        "Welcome, {teams}. Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone.",
        "Welcome to the podium, {teams}. Each team picks up to {maxPicksWord} categories, and every team plays from the full shared mix.",
        "Welcome to tonight's match, {teams}. Pick up to {maxPicksWord} categories each—all chosen topics get shuffled together for every team.",
        "Welcome, {teams}. Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone.",
        "Welcome to the draft table, {teams}. Each team picks up to {maxPicksWord} categories, and every team plays from the full shared mix.",
        "Welcome, {teams}. Pick up to {maxPicksWord} categories each—all chosen topics get shuffled together for every team.",
        "Welcome to the stage, {teams}. Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone.",
        "Welcome, {teams}. Each team picks up to {maxPicksWord} categories, and every team plays from the full shared mix.",
        "Welcome to the competition, {teams}. Pick up to {maxPicksWord} categories each—all chosen topics get shuffled together for every team.",
        "Welcome, {teams}. Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone.",
      ],
    },

    step2OpenersSolo: {
      upbeat: [
        "Welcome, {teams}! Choose your categories. You can select up to {maxPicksWord} categories!",
        "Welcome to the category board, {teams}! Time to choose your categories. You can select up to {maxPicksWord} categories!",
        "A huge Trivia Royale welcome to {teams}! Go ahead and choose your categories. You can select up to {maxPicksWord} categories!",
        "Welcome to the stage, {teams}! Step right up and choose your categories. You can select up to {maxPicksWord} categories!",
        "Big welcome to {teams}! Let's build tonight's board—choose your categories. You can select up to {maxPicksWord} categories!",
        "Welcome aboard, {teams}! Now it's time to choose your categories. You can select up to {maxPicksWord} categories!",
        "Welcome to tonight's showdown, {teams}! Please choose your categories. You can select up to {maxPicksWord} categories!",
        "Spotlight's on—welcome, {teams}! Go ahead and choose your categories. You can select up to {maxPicksWord} categories!",
        "Welcome to the draft table, {teams}! Choose your categories. You can select up to {maxPicksWord} categories!",
        "Warm studio welcome to {teams}! Jump right in and choose your categories. You can select up to {maxPicksWord} categories!",
      ],
      funny: [
        "Welcome, {teams}! Time to stack the deck in your favor—choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome to the war room, {teams}! Choose your categories wisely. You can select up to {maxPicksWord} categories.",
        "A very dramatic welcome to {teams}! Go ahead and choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome to the podium, {teams}! Pick your favorite playground of facts—choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome, {teams}! Show us your favorite fun-fact wheelhouse and choose your categories. You can select up to {maxPicksWord} categories.",
        "Big prime-time welcome to {teams}! Follow your curiosity and choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome to the spotlight, {teams}! Time to look brilliant—choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome, {teams}! Have fun curating tonight's board—choose your categories. You can select up to {maxPicksWord} categories.",
        "A warm welcome to {teams}! Step right up and choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome to the draft board, {teams}! Claim your turf and choose your categories. You can select up to {maxPicksWord} categories.",
      ],
      stern: [
        "Welcome, {teams}. Choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome to the podium, {teams}. Step forward and choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome to tonight's match, {teams}. Choose your categories carefully. You can select up to {maxPicksWord} categories.",
        "Welcome, {teams}. The board is open—choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome to the draft table, {teams}. Choose your categories now. You can select up to {maxPicksWord} categories.",
        "Welcome, {teams}. Select your battleground and choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome to the stage, {teams}. Whenever you are ready—choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome, {teams}. Prepare to defend your topics and choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome to the competition, {teams}. Please choose your categories. You can select up to {maxPicksWord} categories.",
        "Welcome, {teams}. Step up and choose your categories. You can select up to {maxPicksWord} categories.",
      ],
    },

    step2OpenersPostIntro: {
      upbeat: [
        "Let's build tonight's category board! Each team picks up to {maxPicksWord} categories—they all go into one shared pool for everyone!",
        "Time to draft! Each team picks up to {maxPicksWord} categories, and every team plays from the full shared mix!",
        "Category board is live! Pick up to {maxPicksWord} categories each—all chosen topics get shuffled together for every team!",
        "Straight to the draft! Each team selects up to {maxPicksWord} categories for tonight's shared pool!",
        "Let's load up the board! Pick up to {maxPicksWord} categories each—every team plays from the full shared mix!",
      ],
      funny: [
        "Step right up to the buffet of facts! Each team picks up to {maxPicksWord} categories—everyone plays from the same shared pool.",
        "Time to cook up a great mix! Pick up to {maxPicksWord} categories each—all chosen topics get shuffled together for every team.",
        "Let's stack the board with your favorites! Each team picks up to {maxPicksWord} categories for the shared mix.",
        "Category draft time! Pick up to {maxPicksWord} categories each—they all go into one shared pool for everyone, so choose wisely.",
        "Alright, time to build tonight's board! Each team picks up to {maxPicksWord} categories for the shared mix.",
      ],
      stern: [
        "The category board is open. Each team selects up to {maxPicksWord} categories for the shared pool.",
        "Proceed to the category draft. Each team picks up to {maxPicksWord} categories, and every team plays from the full shared mix.",
        "Time to select tonight's categories. Each team picks up to {maxPicksWord} topics for the shared pool.",
        "The draft table is open. Pick up to {maxPicksWord} categories each—all selections enter one shared pool.",
        "Prepare your selections. Each team picks up to {maxPicksWord} categories for tonight's mix.",
      ],
    },

    step2OpenersPostIntroSolo: {
      upbeat: [
        "{team}, you're up! Choose up to {maxPicksWord} categories to build tonight's board!",
        "Category board is live, {team}! Pick up to {maxPicksWord} categories!",
        "Let's build your board, {team}! Select up to {maxPicksWord} categories!",
      ],
      funny: [
        "{team}, time to curate a dream board! Choose up to {maxPicksWord} categories.",
        "Alright {team}, pick your favorites—choose up to {maxPicksWord} categories.",
        "The board is all yours, {team}! Select up to {maxPicksWord} categories.",
      ],
      stern: [
        "{team}, the board is open. Choose up to {maxPicksWord} categories.",
        "Proceed, {team}. Select up to {maxPicksWord} categories now.",
        "{team}, make up to {maxPicksWord} category selections.",
      ],
    },

    step2Handoffs: {
      upbeat: [
        "Awesome picks! {team}, you're up next. Please make up to {maxPicks} selections.",
        "Love those choices! Over to you, {team}. Make up to {maxPicks} selections.",
        "Great board so far! {team}, step up and make up to {maxPicks} selections.",
        "Locked in! Now it's your turn, {team}. Please make up to {maxPicks} selections.",
        "Nice work! {team}, the floor is yours for up to {maxPicks} selections.",
        "Fantastic picks! {team}, come on up and make up to {maxPicks} selections.",
        "Looking good! {team}, please make up to {maxPicks} selections.",
        "Spotlight shifts to {team}! Make up to {maxPicks} selections.",
        "Great picks so far! {team}, please make up to {maxPicks} selections.",
        "All set! {team}, grab up to {maxPicks} categories of your own.",
      ],
      funny: [
        "Locked and loaded! {team}, you're up. Please make up to {maxPicks} selections.",
        "Ooh, fun strategy! Now {team}, please make up to {maxPicks} selections.",
        "Alright {team}, your turn at the buffet of topics! Make up to {maxPicks} selections.",
        "Great picks! Your move, {team}. Please make up to {maxPicks} selections.",
        "Ooh, fun lineup taking shape! {team}, please make up to {maxPicks} selections.",
        "Handing the mic to {team}. Add your own flavor to the mix with up to {maxPicks} selections.",
        "Alright {team}, toss your favorite topics into the hat! Please make up to {maxPicks} selections.",
        "Tasty choices! Now let's see what {team} brings with up to {maxPicks} selections.",
        "Draft card stamped! {team}, step right up for up to {maxPicks} selections.",
        "Love the variety! {team}, please make up to {maxPicks} selections.",
      ],
      stern: [
        "Selections recorded. {team}, you are next. Make up to {maxPicks} selections.",
        "Done. {team}, step to the board and make up to {maxPicks} selections.",
        "Those picks are final. {team}, make up to {maxPicks} selections.",
        "Your turn at the draft table, {team}. Make up to {maxPicks} selections.",
        "Next up, {team}. Select up to {maxPicks} categories.",
        "Moving on. {team}, please make up to {maxPicks} selections.",
        "The draft continues with {team}. Make up to {maxPicks} selections.",
        "{team}, the clock is on you. Choose up to {maxPicks} categories.",
        "Categories locked. {team}, make up to {maxPicks} selections now.",
        "Your turn, {team}. Pick up to {maxPicks} categories and choose wisely.",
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
        "Feeling adventurous today!",
        "Surprise party mode activated!",
        "Spinning the wheel of destiny!",
        "Zero overthinking—love that energy!",
        "Mystery box unlocked!",
        "Closing our eyes and pointing at the map!",
        "Letting the trivia wheel surprise us!",
        "Fun move letting the studio dice decide!",
        "Wildcard picks coming right up!",
      ],
      stern: [
        "Random assignment complete.",
        "Fortune has made its choice.",
        "A balanced random draw for the board.",
        "Your categories have been selected.",
        "The studio wheel has spoken.",
        "Let us see what fortune selected.",
        "Here is what you drew.",
        "Random draw locked in.",
        "Fresh random topics added to the board.",
        "The board is set with your random draw.",
      ],
    },

    step3Prompts: {
      upbeat: [
        "Pick your difficulty tiers, and next we'll pull your questions!",
        "Choose your difficulty level—one or more tiers—and we'll build your question deck!",
        "Set the challenge level that fits the room, then let's get your questions!",
        "Time to set the challenge! Pick your difficulties and let's load the show.",
        "How big of a challenge do you want tonight? Choose your difficulties!",
        "Pick one or more difficulty tiers, and we'll get your questions queued up!",
        "Dial in your difficulty mix so we can build tonight's deck!",
        "Easy, Medium, Hard, or a mix—pick your difficulty and let's grab the questions!",
      ],
      funny: [
        "Time to dial in the spice level! Pick your difficulty tiers, then we'll fetch the questions.",
        "How adventurous are we feeling tonight? Choose your difficulties!",
        "Breezy warm-up, classic sweet spot, or big-brain challenge? Pick your mix!",
        "Choose your adventure—every difficulty tier comes with plenty of bragging rights!",
        "Cozy cruise or championship brain-workout? Pick your difficulties!",
        "Pick your difficulty—the snack bowl believes in you either way!",
        "Easy for breezy vibes, Hard for big twenty-point swings. Pick your mix!",
        "Go ahead and choose your difficulties—there's no wrong way to trivia!",
      ],
      stern: [
        "Select your difficulty tiers so we may prepare the questions.",
        "Choose your challenge level now.",
        "Easy, Medium, or Hard. Make your selection.",
        "Pick your difficulty to set the pace for tonight's contest.",
        "Set the difficulty mix and advance to load your questions.",
        "Choose one or more difficulty tiers for tonight's match.",
        "Select your difficulty—each tier rewards sharp, thoughtful play.",
        "Lock in your difficulty mix before we prepare the board.",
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
        "Easy! Keeping the vibes breezy and the high-fives plentiful.",
        "Easy! Everybody deserves a fun confidence boost.",
        "Easy! Keeping the snacks completely stress-free tonight.",
        "Easy! Nothing better than a room full of instant lightbulb moments.",
        "Easy! Setting the stage for a fast, high-scoring shootout!",
        "Easy! Kick back, have fun, and watch the scoreboard fly!",
        "Easy! Friendly pitches coming right across the plate.",
        "Easy! Cozy, upbeat trivia where everyone gets to shine.",
        "Easy! Maximum fun with zero furrowed eyebrows.",
        "Easy! Let's light up that scoreboard right out of the gate!",
      ],
      stern: [
        "Easy selected. A brisk, approachable pace to open the match.",
        "Easy tier locked in. Clean fundamentals and quick recall shine here.",
        "Easy selected. Expect classic, crowd-pleasing questions.",
        "Easy mode. Stay poised—every ten-point swing still counts.",
        "Easy tier. A welcoming challenge where consistency takes the lead.",
        "Easy selected. Keep your focus steady and enjoy the rhythm.",
        "Easy mode locked in. Sharp, clear trivia ahead.",
        "Easy tier confirmed. Let us see who sets the early pace.",
        "Easy selected. Smooth, classic game-show territory.",
        "Easy mode. Every team should feel right at home.",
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
        "Medium. Not too hot, not too cold—just right!",
        "Medium! Balanced, classy, and full of fun twists.",
        "Medium! Challenging enough to celebrate, friendly enough for everyone.",
        "Medium! The Goldilocks sweet spot of trivia.",
        "Medium! Just enough intrigue to spark some great team huddles.",
        "Medium! The tried-and-true pub trivia sweet spot.",
        "Medium! Where clever hunches always have a fighting chance.",
        "Medium! Smart, punchy fun for the whole room.",
        "Medium! Plenty of fun facts and friendly rivalry ahead.",
        "Medium! Right where the game-night magic happens.",
      ],
      stern: [
        "Medium. A proper, balanced test of knowledge.",
        "Medium selected. Stay sharp and work together.",
        "Medium. Fifteen points on the line each turn.",
        "Medium mode locked. Steady focus.",
        "Medium. A classic, well-paced match ahead.",
        "Medium. Expect a rewarding challenge.",
        "Medium selected. Bring your best recall.",
        "Medium. A well-balanced test of knowledge and teamwork.",
        "Medium mode confirmed. Fair, engaging questions ahead.",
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
        "Hard! Oh, somebody's feeling adventurous tonight!",
        "Hard! Hats off to the bold—big twenty-point swings ahead!",
        "Hard! Going full championship edition tonight—love the spirit!",
        "Hard! Bold move—every right answer is going to feel legendary!",
        "Hard! Break out your deepest fun-fact vaults for this one!",
        "Hard! Cue the dramatic game-show spotlight!",
        "Hard! Stretch those neurons, we're diving into the deep end!",
        "Hard! Living boldly, I love it!",
        "Hard! Love the confidence in this room—let's chase some twenty-pointers!",
        "Hard! Deep cuts, big cheers, and twenty points on every turn!",
      ],
      stern: [
        "Hard selected. Championship-caliber trivia awaits.",
        "Hard mode confirmed. Twenty points at stake on every standard turn.",
        "Hard selected. Prepare for a rewarding test.",
        "Hard tier. A classic challenge for curious minds.",
        "Hard mode. Take your time, trust your teammates, and think it through.",
        "Hard mode locked in. Bring your sharpest recall.",
        "Hard tier locked in. Deep knowledge and clever deduction will shine.",
        "Hard. High stakes and high rewards on every question.",
        "Hard selected. Wishing every team sharp recall tonight.",
        "Hard mode set. Let us see some great teamwork.",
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
        "The questions are fresh, the buzzers are warm, and phones are tucked away—let's ride!",
        "Bragging rights—and whoever's doing the dishes tomorrow—are officially on the line! Round 1 is one click away!",
        "Our trivia elves just finished polishing tonight's questions, and they cooked up a fun batch!",
        "Championship glory, big laughs, and friendly bragging rights are just one click away!",
        "The studio is loaded and the scoreboard is cheering for every team in this room!",
        "No sneaking Wikipedia under the throw pillows tonight—bring your A-game to the podium and let's do this!",
        "Cameras rolling, microphones live, and every team is looking ready to shine!",
        "Time to let all those fun facts in your head take a bow—let's drop the puck!",
        "The stage is yours, the questions are fresh, and game night is officially live!",
        "Phones on silent, team huddles ready—pure game-night fun ahead!",
      ],
      stern: [
        "The questions are locked and the stage is set. Begin whenever you are ready.",
        "Quiet on the stage, please. Round 1 is ready on your command.",
        "Your match is prepared. Trust your instincts, confer with your team, and take the floor.",
        "The clock is calibrated and the board is set. Step forward and begin.",
        "All questions are verified. Wishing every team a great match.",
        "Take your places and focus. The contest begins on your signal.",
        "Tonight's questions are verified and ready for play. Start the match when ready.",
        "The studio is set and the scoreboard is ready. Launch Round 1.",
        "Sharpen your wits—our championship match starts the moment you press the button.",
        "Everything is in order. Step up to the podium and begin.",
      ],
    },

    step6BroadcastIntros: {
      upbeat: [
        "Here's tonight's broadcast lineup! Take a look, and hit Launch Trivia Royale whenever you're ready!",
        "Your questions are locked and loaded! Check out tonight's full show preview and launch when you're set!",
        "Look at that lineup—topics, formats, and difficulty all locked in! Press Launch to go live!",
        "Everything is ready for primetime! Give the broadcast card a quick look and kick off Round 1!",
        "All systems go in the Trivia Royale studio! Hit Launch Trivia Royale when everyone's ready!",
      ],
      funny: [
        "Feast your eyes on tonight's broadcast! Phones away, snacks within reach—hit Launch when you're ready!",
        "Look how official this broadcast card looks! Give it a quick admire and smash Launch Trivia Royale!",
        "Questions are baked, topics are locked, and bragging rights are warming up—press Launch whenever you're set!",
        "Check out tonight's full show rundown! Take a deep breath and hit Launch when the room is ready!",
        "We've got the categories, the formats, and the drama lined up—hit Launch Trivia Royale to go live!",
      ],
      stern: [
        "Here is tonight's official broadcast lineup. Review the board and launch when ready.",
        "All questions are verified and the broadcast is set. Launch Trivia Royale on your signal.",
        "Review tonight's categories, formats, and difficulty. Begin the match when ready.",
        "The studio is ready for broadcast. Press Launch to commence Round 1.",
      ],
    },

    step6BroadcastIntrosTeams: {
      upbeat: [
        "Here's tonight's broadcast lineup! Before we launch, please move around, sit next to your teammates, and select a team captain!",
        "Your questions are locked and loaded! Take a moment to huddle up next to your teammates and pick a team captain, then hit Launch!",
        "Look at that lineup! Everyone, move around to sit with your teammates, choose your team captain, and press Launch when you're set!",
        "Everything is ready for primetime! Check out tonight's full broadcast preview and hit Launch Trivia Royale whenever you're ready!",
        "All systems go in the Trivia Royale studio! Give tonight's lineup a look and launch Round 1!",
        "Before the spotlights hit, grab a seat next to your teammates, pick a team captain, and hit Launch Trivia Royale!",
      ],
      funny: [
        "Before we go live, everybody shuffle seats, sit next to your teammates, and elect a fearless team captain!",
        "Feast your eyes on tonight's broadcast! Move around to sit with your squad, pick a team captain, and hit Launch when you're ready!",
        "Quick huddle time! Scoot over next to your teammates and pick a team captain—whoever talks the fastest usually wins the job!",
        "Look how official this broadcast card looks! Snacks within reach, teammates locked in—smash Launch Trivia Royale when you're ready!",
        "Questions are baked and topics are locked! Give tonight's show card a quick look and hit Launch whenever the room is set!",
        "Before we kick off Round 1, sit next to your teammates and appoint a team captain so nobody argues over the final answer!",
      ],
      stern: [
        "Here is tonight's official broadcast lineup. Please move to sit beside your teammates and designate a team captain before we launch.",
        "All questions are verified. Take your seats with your teammates, select a team captain, and launch the match when ready.",
        "Review tonight's broadcast card. Ensure each team is seated together with a captain selected, then press Launch.",
        "The studio is ready for broadcast. Review the lineup and launch Round 1 on your command.",
        "Categories, formats, and rosters are confirmed. Press Launch Trivia Royale whenever every team is ready.",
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
        "Alright, somebody gets the honor of going first—lucky you, {team}, step right up!",
        "First question of the night! {team}, kick us off and set a fun pace for the room!",
        "Let's break the ice! {team}, you're leading off—have fun with it!",
        "And we're live! {team}, you get the opening spotlight while the snacks are still warm!",
        "Kickoff time! {team}, you get the very first crack at tonight's scoreboard!",
        "Opening turn goes to {team}! Let's see what that warm-up unlocked!",
        "Center stage to open the show tonight: {team}!",
        "Alright {team}, you get to christen the podium on Question 1—let's see what you've got!",
        "Round 1 starts right now with {team}! Let's light up the board!",
        "Time to put the very first points on the board, {team}—enjoy the spotlight!",
      ],
      stern: [
        "Round 1 begins now. {team}, you have the opening question.",
        "The match is underway. {team}, step to the podium first.",
        "First question of the evening belongs to {team}. Good luck.",
        "We begin with {team}. Listen closely.",
        "{team}, you lead off Round 1. Stay poised.",
        "The clock starts with {team}. Opening question.",
        "Welcome to the podium, {team}. You open with Question 1.",
        "Round 1 is live. {team}, take the first turn.",
        "Opening turn for {team}. Wishing you a strong start.",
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
        "Alright {team}, show us what you've got!",
        "Up next, {team}—have fun with this one!",
        "Your turn to shine, {team}!",
        "Over to {team}—bring on the brainpower!",
        "{team}, step into the warm glow of the spotlight!",
        "Your turn, {team}—the rival couch is watching closely!",
        "Alright {team}, let's hear some brilliance!",
        "Step up, {team}—make it look effortless!",
        "Eyes on {team}, let's see some magic!",
        "{team}, the spotlight loves you—let's go!",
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
        "Listen up everybody! It's a head-to-head closest guess showdown for {teams}—keep your answers secret, and give them one at a time to {operator} when you're ready.",
        "Alright everybody, listen up! Head-to-head closest guess time for {teams}—keep your numbers secret, and give them one at a time to {operator} when you're ready.",
        "Heads up everyone! Step up for a head-to-head closest guess, {teams}—keep your answers secret, and give them one at a time to {operator} when you're ready.",
        "Attention everybody! Huddle up quietly for a head-to-head closest guess, {teams}, and give your answers one at a time to {operator} when you're ready.",
        "Listen up everybody! Big head-to-head closest guess round for {teams}—keep your guesses secret, and give them one at a time to {operator} when you're ready.",
        "Hey everybody, eyes on the board! It's a head-to-head closest guess for {teams}—keep your answers secret, and give them one at a time to {operator} when you're ready.",
        "Alright everyone, listen up! Head-to-head closest guess—whisper your guesses, {teams}, and give them one at a time to {operator} when you're ready.",
        "Listen up everybody! Closest to the pin wins in this head-to-head for {teams}—keep your answers secret, and give them one at a time to {operator} when you're ready.",
        "Heads up everybody! Head-to-head closest guess time—lock in those estimates, {teams}, keep it quiet, and give your answers one at a time to {operator} when you're ready.",
        "Attention everyone! Battle time—head-to-head closest guess for {teams}! Keep your answers secret, and give them one at a time to {operator} when you're ready.",
      ],
      funny: [
        "Listen up everybody! Head-to-head closest guess for {teams}—no shouting out numbers! Keep your answers secret, and give them one at a time to {operator} when you're ready.",
        "Alright everybody, zip your lips and listen up! Head-to-head closest guess for {teams}—keep your answers secret, and give them one at a time to {operator} when you're ready.",
        "Heads up everyone! Head-to-head closest guess—time for some friendly ballpark magic! Huddle up, {teams}, keep your answers secret, and give them one at a time to {operator} when you're ready.",
        "Listen up everybody! Eyes on your own cards for a head-to-head closest guess, {teams}—keep your answers secret, and give them one at a time to {operator} when you're ready.",
        "Attention everybody! No blurting out—it's a head-to-head closest guess for {teams}! Keep your answers secret, and give them one at a time to {operator} when you're ready.",
        "Hey everyone, listen up! Wild guess head-to-head showdown for {teams}—keep your answers secret, and give them one at a time to {operator} when you're ready.",
        "Listen up everybody! Guard your numbers like state secrets—head-to-head closest guess for {teams}! Give your answers one at a time to {operator} when you're ready.",
        "Alright everyone, whisper like spies! Head-to-head closest guess for {teams}—give your answers one at a time to {operator} when you're ready.",
        "Heads up everybody! Break out your best ballpark instincts—head-to-head closest guess for {teams}! Keep your answers secret, and give them one at a time to {operator} when you're ready.",
        "Listen up everyone! Put away the sneaky calculators—it's a head-to-head closest guess for {teams}! Keep your answers secret, and give them one at a time to {operator} when you're ready.",
      ],
      stern: [
        "Attention everybody. Head-to-head closest guess. Silence for {teams} while you decide, and give your answers one at a time to {operator} when you are ready.",
        "Listen up everyone. Head-to-head closest guess for {teams}. Keep your answers strictly secret, and give them one at a time to {operator} when you are ready.",
        "Attention all teams. Head-to-head closest guess. Compete in silence, {teams}—do not speak your answers aloud, and give them one at a time to {operator} when you are ready.",
        "Listen up everybody. Precision head-to-head round for {teams}. Keep your answers secret, and give them one at a time to {operator} when you are ready.",
        "Attention everyone. Head-to-head closest guess. Consult quietly, {teams}, and give your answers one at a time to {operator} when you are ready.",
        "Listen up all teams. Head-to-head closest guess. Guard your numbers, {teams}, and give them one at a time to {operator} when you are ready.",
        "Attention everybody. Head-to-head closest guess for {teams}. Keep your answers secret, and give them one at a time to {operator} when you are ready.",
        "Listen up everyone. Head-to-head closest guess. No blurting out, {teams}, and give your answers one at a time to {operator} when you are ready.",
        "Attention all teams. Precision matters now in this head-to-head closest guess for {teams}. Keep your answers secret, and give them one at a time to {operator} when you are ready.",
        "Listen up everybody. Head-to-head closest guess. Lock in privately, {teams}, and give your answers one at a time to {operator} when you are ready.",
      ],
    },

    showOpener: {
      upbeat: [
        "Live from the main stage, welcome to Trivia Royale! I'm your host, Sterling Buzzworth—are you ready to begin?",
        "Lights up, cameras rolling—welcome to Trivia Royale! I'm Sterling Buzzworth, and tonight we crown a champion. Ready to begin?",
        "It's showtime! Welcome to Trivia Royale! I'm your host, Sterling Buzzworth—let's see who's got the brainpower tonight. Ready to begin?",
        "Cue the spotlights—welcome to Trivia Royale! I'm Sterling Buzzworth, and the scoreboard is wide open. Ready to begin?",
      ],
      funny: [
        "Ladies, gentlemen, and brave defenders of useless knowledge—welcome to Trivia Royale! I'm your host, Sterling Buzzworth. Ready to begin?",
        "Welcome to Trivia Royale, where friendships are tested and bragging rights live forever! I'm Sterling Buzzworth—ready to begin?",
        "Put down the snacks and sharpen those instincts—welcome to Trivia Royale! I'm your host, Sterling Buzzworth. Ready to begin?",
        "Live from the studio that spares no expense on dramatic lighting—welcome to Trivia Royale! I'm Sterling Buzzworth. Ready to begin?",
      ],
      stern: [
        "Welcome to Trivia Royale. I am your host, Sterling Buzzworth. The stage is set and the questions await. Are you ready to begin?",
        "Good evening and welcome to Trivia Royale. I'm Sterling Buzzworth. Let the contest of wits commence. Ready to begin?",
        "Welcome to Trivia Royale. I am your host, Sterling Buzzworth. Focus your minds—are you ready to begin?",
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
        "Round {round}! Fresh slate of turns and plenty of points ahead!",
        "Welcome to Round {round}, where bold hunches pay off!",
        "Round {round}! Plenty of room for a thrilling surge up the board!",
        "On to Round {round}! Top off your snacks and get cozy!",
        "Round {round}! Let's see whose random fun-fact vault opens up next!",
        "Entering Round {round}! Good vibes and fresh clues coming right up!",
        "Round {round}! Deep breaths and big smiles, everyone!",
        "Here comes Round {round}! Fun twists included free of charge!",
        "Round {round}! Keep those team huddles humming!",
        "Moving into Round {round}! Time for another fun lap around the board!",
      ],
      stern: [
        "Round {round}. Steady focus, everyone.",
        "Entering Round {round}. Every point counts.",
        "Round {round} begins. Keep your teamwork crisp.",
        "On to Round {round}. Plenty of opportunity on the board.",
        "Round {round}. Keep your composure steady.",
        "Welcome to Round {round}. The contest heats up from here.",
        "Round {round} is underway. Stay sharp.",
        "Moving to Round {round}. Make every turn count.",
        "Round {round}. Another strong set of questions ahead.",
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
        "Round {round}, the final regular round! Last chance to stack up extra points before the Grand Finale!",
        "Welcome to Round {round}, the last regular round! Time for a thrilling comeback surge or a victory lap!",
        "Final regular round, Round {round}! Every bonus point gives you extra fuel for the finale!",
        "Round {round}! Last stop before the Grand Finale—time for some big finishes!",
        "Here comes Round {round}, the final regular round! Let's see some awesome team huddles down the stretch!",
        "Round {round}, last regular round! Everybody rally together before the Final Question!",
        "Last regular round of the night, Round {round}! Time to pad that final wager bank!",
        "Round {round}! Final regular round before the big finale—let's see who finishes strong!",
        "Entering Round {round}, the final regular round! Grab every point you can before wagering starts!",
        "Final regular round, Round {round}! Make these last turns shine before the Final Question!",
      ],
      stern: [
        "Round {round}. The final regular round before the Final Question. Make every turn count.",
        "Entering Round {round}, the final regular round. Build your bankroll for the finale.",
        "This is Round {round}, your last regular round. Every point strengthens your position.",
        "Final regular round: Round {round}. Steady focus before the Grand Finale.",
        "Round {round} begins. Last regular round before wagers are placed.",
        "One regular round remains. Round {round}. Finish strong.",
        "Round {round}, the final regular round. Every point defines your final wager.",
        "Welcome to Round {round}. The last regular round before the Final Question.",
        "Final regular stretch: Round {round}. Keep your poise.",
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
        "Ooh, that clock flew right by! The answer was:",
        "Tick tock, right down to the wire! The answer is:",
        "And the buzzer sneaks in at the finish line! The answer was:",
        "Out of time—those studio seconds move fast! The answer is:",
        "Buzzer! Right on the tip of your tongue, I bet! The answer was:",
        "Time's up! Let's see if you were just about to say:",
        "Zero on the timer—what a cliffhanger! The answer is:",
        "The shot clock beats us to the horn! The answer was:",
        "Buzzer! Deep team huddle ran right to the bell! The answer is:",
        "Time ran out! The answer you were chasing is:",
      ],
      stern: [
        "Time has expired. The answer is:",
        "Out of time. The official answer was:",
        "Zero on the clock. Pencils down. The answer is:",
        "Time is up on that turn. The answer was:",
        "The clock has reached zero. The answer is:",
        "That is time on the clock. The answer was:",
        "Buzzer. Time has elapsed. The answer is:",
        "Clock expired. The correct answer was:",
        "The timer has reached zero. The answer is:",
        "Time is complete. The answer was:",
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
        "Saving that mystery for another night—fresh question coming up!",
        "Skipping ahead to a brand-new topic!",
        "Host's privilege—let's deal a fresh card!",
        "Tucking that one back into the trivia vault!",
        "Onward! Let's deal a brand-new card from the deck!",
        "Spinning up a fresh question for the stage!",
        "Sending in a pinch-hitter question!",
        "Producer's cut! Next question coming right up.",
        "Quick shuffle—here comes a fresh one!",
        "Trading that card in for a shiny new question!",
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
        "{streak} in a row for {team}! Somebody fan off that podium!",
        "Somebody check {team}'s batteries—{streak} in a row is pure turbo mode!",
        "Okay {team}, {streak} straight—take a bow! Plus {pts}!",
        "Hot streak alert! {team} clearly packed performance-enhancing snacks!",
        "{team} is on fire with {streak} in a row! What a run!",
        "Another one for {team}! Riding a {streak}-question wave for {pts} points!",
        "Streak city for {team}! {streak} straight—everything is clicking right now!",
        "Whoa, {team} is cooking! {streak} in a row—somebody bring out a chef's hat!",
        "{team} cannot miss right now—pure trivia superstar energy!",
        "Hot streak! {team} is dialing up a highlight-reel run for {pts} points!",
      ],
      stern: [
        "Impressive streak, {team}. Plus {pts}. Keep it going.",
        "{streak} straight for {team}. Remarkable consistency at the podium.",
        "{team} has found a commanding rhythm. Plus {pts}.",
        "Relentless accuracy from {team}. Another {pts} points.",
        "That is {streak} in a row—a superb streak by {team}.",
        "{team} is putting on a clinic. Plus {pts}.",
        "Sharp, poised, and consistent. {team} extends the streak to {streak}.",
        "Momentum belongs to {team} right now. Plus {pts}.",
        "A textbook {streak}-question hot streak from {team}.",
        "Championship form from {team}. Plus {pts} points.",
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
        "Excuse me, {team}, how did you get a Hard question on Clue 1? Pure trivia telepathy!",
        "One clue on a Hard question? Okay {team}, take a bow—that was pure wizardry!",
        "Did {team} just read my mind? Hard question on Clue 1 for {pts} points!",
        "Whoa! {team} crushed a Hard question on the first clue—what a mic-drop play!",
        "First clue on a Hard one! {team} is operating in orbit right now!",
        "Tip of the hat to {team}—sniping a Hard question on Clue 1 is legendary!",
        "A Hard question on Clue 1! {team} just pulled off the play of the night!",
        "Unbelievable! {team} solved a Hard question before the ink was even dry on Clue 1!",
        "Hard question, one clue, {pts} points! {team} just lit up the whole studio!",
      ],
      stern: [
        "Extraordinary. {team} solved a Hard question on the first clue for {pts} points.",
        "First clue on a Hard question. Genuinely impressive, {team}.",
        "Masterclass from {team}. Hard question, one clue, {pts} points.",
        "Bravo, {team}—solving a Hard question on Clue 1 truly earns a round of applause.",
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
        "Aww, that riddle stayed sneaky even after three clues, {team}! Shake it off!",
        "Tricky little puzzle, {team}! Plenty of points waiting on your next turn!",
        "Shake it off, {team}! Even three-clue Easy ones pull a surprise sometimes!",
        "Aww, right on the tip of your tongue, {team}! Keep your head up!",
        "That Easy riddle kept its disguise on through Clue 3, {team}!",
        "Hang in there, {team}! Every team hits a sneaky riddle now and then!",
        "Close huddle through all three clues, {team}—you'll nail the next one!",
        "No worries, {team}, brush that one right off and keep smiling!",
        "A sneaky three-clue curveball for {team}—stay upbeat, plenty of game left!",
        "It happens to everyone, {team}! Fresh turn coming your way soon!",
      ],
      funny: [
        "Sometimes the answer hides right on the tip of your tongue, {team}—even after Clue 3!",
        "Even the friendliest three-clue riddles pull a sneak attack sometimes, {team}!",
        "Cue the chorus of 'I was literally about to say that,' {team}—the comeback starts next turn!",
        "That three-clue riddle was wearing a surprisingly good disguise tonight, {team}!",
        "Brain freeze happens to hall-of-famers too, {team}—deep breath and onward!",
        "Let's blame the bright studio spotlights on that riddle, {team}!",
        "Three clues and a plot twist! Brush it off, {team}, next one's yours!",
        "I saw the lightbulb flicker right as the buzzer hit, {team}—so close!",
        "That little Easy riddle played hide-and-seek like a champ, {team}!",
        "Don't feel bad, {team}—even I had to squint at the teleprompter on that riddle!",
      ],
      stern: [
        "Elusive even after Clue 3, {team}. Zero points this turn, reset for the next.",
        "All three clues played out on that Easy prompt, {team}. No points this time.",
        "Even approachable three-clue puzzles can catch a team off guard, {team}. Stay poised.",
        "No score on that riddle, {team}. Put it behind you and look ahead.",
        "A tricky phrasing on that Easy puzzle, {team}. Zero points, onward.",
        "Zero points for {team} on this turn. Plenty of match remaining.",
        "That answer stayed just out of reach after three clues, {team}. Stay steady.",
        "No points this round, {team}. Regroup cleanly for your next turn.",
        "Three clues complete without a match, {team}. Keep your composure.",
        "Moving ahead, {team}. Zero points on that puzzle, eyes on the next.",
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
        "Whoa! {team} just conquered a Hard question like it was Sunday brunch! Frame this moment!",
        "Big brain energy from {team}! Crushing a Hard question for {pts} points!",
        "Look at {team} shining on a Hard question! Plus {pts}!",
        "Big applause for {team}! Pulling that Hard answer out of the vault for {pts} points!",
        "Nailed a Hard question! {team} is bringing serious trivia royalty tonight!",
        "Boom! {team} made that Hard question look like a warm-up!",
        "Give {team} a gold star and a trophy polish! {pts} points on a Hard question!",
        "Tip of the cap to {team}! Cracking a Hard one wide open for {pts} points!",
        "Genius alert! {team} just breezed right through a Hard question!",
        "Cool as ice from {team} on a Hard question! Plus {pts}!",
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
        "One-clue wonder! {team} barely needed me to finish the sentence!",
        "Sniped it on Clue 1! Is {team} secretly psychic? What a read for {pts} points!",
        "First clue! {team} is speed-running trivia night for {pts} points!",
        "Boom! {team} took one look at Clue 1 and locked it right in!",
        "One clue and done! {team} locked onto Clue 1 like radar for {pts} points!",
        "Did {team} read the writer's mind? First clue for {pts} points!",
        "Clue 1 bullseye! {team} just wowed the whole room!",
        "Who needs extra clues when {team} is in the zone? Plus {pts}!",
        "First clue nailed! {team} has the detective hat working overtime!",
        "One clue, {pts} points! {team} made that look effortless!",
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

    scoreChallengeWon: {
      upbeat: [
        "I stand corrected! Google backs you up, {team}—overturning my call and awarding {pts} points!",
        "The judges' booth has spoken! My mistake, {team}—take {pts} points!",
        "You beat the house on review, {team}! I stand corrected—{pts} points on the board!",
        "Official review complete and I blew that one! {team} earns {pts} points!",
        "Fair play, {team}! Call overturned—awarding {pts} points!",
        "My bad, {team}! Google has your back—take {pts} points!",
      ],
      funny: [
        "I stand corrected! Color me embarrassed—Google backs {team} up for {pts} points!",
        "Well, I'll eat my hat! The replay booth says I was wrong—{team} takes {pts} points!",
        "Caught red-handed by Google! My apologies, {team}—have {pts} points!",
        "Look at {team} fact-checking the host and winning! Call overturned—plus {pts} points!",
        "Okay, okay, you got me! I stand corrected—{pts} points to {team}!",
        "The internet has spoken and my ego is bruised. {team} claims {pts} points!",
      ],
      stern: [
        "Upon review, I stand corrected. Call overturned—{team} is awarded {pts} points.",
        "The challenge is upheld. My error—{pts} points to {team}.",
        "Official ruling reversed. {team} takes {pts} points.",
        "Fact-check confirmed in your favor, {team}. {pts} points on the board.",
        "I stand corrected. The booth awards {pts} points to {team}.",
        "Challenge sustained. {team} receives {pts} points.",
      ],
    },

    scoreClosestExactTease: {
      upbeat: [
        "Hold everything! Wait a second... somebody actually got it EXACTLY right!",
        "Stop the show! Unbelievable—someone nailed the exact number!",
        "Whoa, hold on! Check the board—somebody hit the exact answer right on the nose!",
        "Wait a minute! We have a dead-on exact match!",
        "No way! Somebody actually guessed the exact right number!",
      ],
      funny: [
        "Hold everything! Check under the table for a time machine—somebody got it EXACTLY right!",
        "Stop the presses! Either we have a psychic in the room or somebody nailed the exact number!",
        "Wait a second—my jaw just hit the floor! Someone got it EXACTLY right!",
        "Whoa, freeze frame! Somebody just guessed the exact answer down to the digit!",
        "Are you kidding me?! Somebody actually hit the exact number right on the nose!",
      ],
      stern: [
        "Hold everything. Verification complete—someone matched the exact answer.",
        "Attention. We have an exact match on the board.",
        "Remarkable. One entry hit the exact figure.",
        "Pause the round. Someone nailed the exact number.",
        "Stop and look at the numbers. Somebody got it exactly right.",
      ],
    },

    scoreClosestExactWin: {
      upbeat: [
        "Incredible! {team} nailed it on the nose for {pts} points!",
        "Pure perfection from {team}! Exact match bonus unlocked—{pts} points!",
        "Dead-on bullseye by {team}! That earns a massive {pts} points!",
        "Take a bow, {team}! Exact answer—{pts} points on the board!",
        "Unbelievable precision! {team} hits the exact number for {pts} points!",
      ],
      funny: [
        "Bow down to {team}! Exact match magic—that's {pts} points!",
        "{team} just broke the trivia matrix! Exact answer, {pts} glorious points!",
        "Give {team} a trophy right now! Exact hit on the nose for {pts} points!",
        "Somebody check {team} for a hidden encyclopedia! Exact match—{pts} points!",
        "Not even off by one! {team} cashes in the exact match bonus for {pts} points!",
      ],
      stern: [
        "Exact precision by {team}. {pts} points awarded.",
        "{team} matched the target exactly. {pts} points on the board.",
        "Zero margin of error from {team}. Awarding {pts} points.",
        "Flawless answer by {team}. Exact match bonus: {pts} points.",
        "{team} hit the exact figure. {pts} points awarded.",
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
        "Look at {team} lighting up the board! {pts} shiny new points!",
        "Correct! {team} just earned a celebratory handful of snacks!",
        "Nailed it! {team} is making this look wonderfully smooth!",
        "Boom! {team} had that one dialed in right away!",
        "Right on the money! Somebody high-five {team}!",
        "Correct! {team} proves every fun fact you know eventually shines!",
        "Yes! {team} snags {pts} points and well-earned bragging rights!",
        "Smooth move, {team}! Plus {pts}!",
        "You nailed it, {team}! Smooth as velvet for {pts} points!",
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
        "Tough riddle, {team}! Even after three clues, that was a tricky nut to crack!",
        "Ooh, sneaky question! Three clues and it still kept its secret, {team}!",
        "Shake it off, {team}! That three-clue puzzle was a real stumper.",
        "Good huddle through all three clues, {team}! Keep your head up!",
        "That one stayed mysterious all the way through Clue 3, {team}!",
        "Nice effort through all three clues, {team}—you'll get the next one!",
        "Tricky three-clue turn, {team}—stay upbeat and ready!",
        "That puzzle held onto its secret through Clue 3, {team}!",
        "Keep smiling, {team}—plenty of great turns right ahead!",
        "Brush off that tricky riddle, {team}, next turn is a fresh start!",
      ],
      funny: [
        "That mystery wore a world-class disguise all the way through Clue 3, {team}!",
        "Even Sherlock needs a tea break now and then, {team}—you'll crack the next case!",
        "Three sneaky clues in a trench coat! Shake it off, {team}!",
        "That riddle played defense like an all-star against {team}!",
        "Good detective huddle, {team}—sometimes the culprit slips out the back door!",
        "Three clues and a plot twist worthy of a mystery novel, {team}!",
        "We'll file that one in the cold-case cabinet, {team}, and win the next turn!",
        "Even the magnifying glass fogged up on that puzzle, {team}!",
        "A valiant three-clue huddle, {team}—never trust the teammate who says 'trust me, I'm ninety percent sure'!",
        "Tricky riddle! Save that brainpower for your comeback turn, {team}!",
      ],
      stern: [
        "All three clues played out, {team}, and that puzzle held firm. Zero points.",
        "Three clues complete, {team}. No points on the board this turn.",
        "A challenging three-clue riddle, {team}. Zero points, regroup for the next.",
        "No match after Clue 3, {team}. Moving smoothly to the next turn.",
        "A tough three-clue miss, {team}. Keep your composure steady.",
        "Zero points for {team} on that puzzle. Stay poised.",
        "That subject remained elusive through Clue 3, {team}. Onward.",
        "No score after the third clue, {team}. Eyes ahead.",
        "Three clues given, zero points this turn for {team}. Plenty of match left.",
        "Put that puzzle behind you, {team}. Focus on the turns ahead.",
      ],
    },

    scoreMcMiss: {
      upbeat: [
        "Ooh, sneaky multiple-choice board, {team}! Keep your head up!",
        "So close on that multiple choice, {team}!",
        "Those decoys were super convincing, {team}! Shake it off!",
        "Not quite that option, {team}—plenty of points still ahead!",
        "That multiple choice had a clever distractor, {team}!",
        "Good swing on a tricky set of choices, {team}!",
        "Almost had it, {team}! That was a tight quartet of options.",
        "Different letter this time, {team}—keep that great energy up!",
        "Brush that one right off, {team}, you're right in the mix!",
        "Just missed the target letter, {team}—next turn is yours!",
      ],
      funny: [
        "Those decoy answers dressed up way too convincingly on that one, {team}!",
        "Plot twist! The sneaky distractor strikes again—shake it off, {team}!",
        "A bold swing at a very persuasive decoy, {team}—next one's yours!",
        "Whoever wrote that decoy option deserves an acting award, {team}!",
        "Fifty-fifty gut feeling went left when the answer went right, {team}!",
        "Our brains remember every 1990s commercial jingle, yet blank on that letter—shake it off, {team}!",
        "Two tempting letters, one sneaky twist—you'll snag the next one, {team}!",
        "That distractor was wearing a tuxedo and fooled us nicely, {team}!",
        "Bold pick, {team}! Sometimes the plot twist gets the best of the board!",
        "Chalk one up to a clever decoy—your next turn is right around the corner, {team}!",
      ],
      stern: [
        "Not the matching option, {team}. Zero points on this turn.",
        "A persuasive decoy on the board, {team}. Zero points, stay steady.",
        "Different choice required there, {team}. Keep your poise.",
        "No points on that multiple-choice turn, {team}. Onward.",
        "Caught by a plausible distractor, {team}. Reset for your next turn.",
        "Incorrect option this time, {team}. Moving on.",
        "A close set of choices, {team}, with zero points on this turn.",
        "Zero points for {team} on multiple choice. Plenty of game ahead.",
        "Not that letter, {team}. Keep your focus calm and steady.",
        "No points awarded this turn, {team}. Eyes on the next round.",
      ],
    },

    scoreEasyMiss: {
      upbeat: [
        "Ooh, sneaky little Easy question, {team}! Shake it right off!",
        "Aww, right on the tip of your tongue, {team}! Keep smiling!",
        "Even the Easy ones throw a curveball sometimes, {team}! Keep your head up!",
        "So close on that one, {team}—plenty of game right ahead!",
        "Brush it off, {team}—your next turn is coming up fast!",
        "Whoops, that prompt took a sneaky bounce, {team}!",
        "Keep your chin up, {team}, everybody gets tripped up by one of those!",
        "Just slipped past, {team}—stay upbeat and ready!",
        "Good try, {team}! Fresh points are waiting on your next turn!",
        "No sweat on that one, {team}—keep the good vibes rolling!",
      ],
      funny: [
        "Hey, tip-of-the-tongue moments happen to trivia legends too, {team}!",
        "Classic timer-induced amnesia, {team}—the answer always shows up two seconds after the reveal!",
        "We'll chalk that one up to studio spotlight glare, {team}!",
        "I bet the answer popped into your head half a second after the reveal, {team}!",
        "Even trivia royalty hits a sudden brain-blink once in a while, {team}!",
        "Quick coffee sip and a smile, {team}—plenty of points waiting ahead!",
        "That little question had hidden banana-peel energy, {team}!",
        "Let's call that a warm-up swing, {team}—next pitch is yours to crush!",
        "A sneaky curveball in disguise! Laugh it off, {team}!",
        "No biggie at all, {team}—save the fireworks for your very next turn!",
      ],
      stern: [
        "No points on that Easy turn, {team}. Put it behind you and look ahead.",
        "Even a straightforward prompt can slip past in the moment, {team}. Stay composed.",
        "Zero points this turn, {team}. Keep your poise.",
        "Elusive in the spotlight, {team}. Reset for your next opportunity.",
        "That one got away, {team}. Plenty of points remain on the board.",
        "No score on this turn, {team}. Steady focus moving forward.",
        "A brief slip on Easy tier, {team}. Regroup cleanly.",
        "Zero points recorded, {team}. Keep your head in the match.",
        "Not quite on that prompt, {team}. Moving onward.",
        "Leave that turn behind, {team}, and prepare for the next.",
      ],
    },

    scoreWrong: {
      upbeat: [
        "Ooh, so close, {team}! Keep your head up!",
        "Tricky question! Shake it right off, {team}!",
        "Not quite, {team}—great effort on a tough one!",
        "Good try, {team}! Plenty of points still up for grabs!",
        "Almost had it, {team}! Keep that positive momentum going!",
        "No points this time, {team}, keep smiling!",
        "Sneaky question, {team}! Love the team huddle on that guess!",
        "Nice effort, {team}—fresh turn coming your way soon!",
        "Just missed it, {team}! You're right in this game!",
        "Good swing, {team}! Hold your head high for the next round!",
      ],
      funny: [
        "Love a bold swing, {team}! Zero points this time, ten out of ten for delivery!",
        "Gallant guess, {team}! Always worth taking a shot at the buzzer!",
        "Ooh, zero points this turn, {team}, but full marks for style!",
        "Creative hunch, {team}! Let's blame the studio acoustics and nail the next one!",
        "Swing and a friendly miss! {team} keeps the suspense high!",
        "Worth a shot, {team}—some of the best trivia stories start with a wild hunch!",
        "Zero points this turn, {team}—my legal team has advised me not to react to that guess, onward!",
        "A fearless shot in the dark from {team}—keep that bold energy rolling!",
        "Close neighborhood, {team}! You'll dial in the next one!",
        "No points on that card, {team}, so brush it off with a grin and keep swinging!",
      ],
      stern: [
        "Not the answer we needed, {team}. Zero points this turn.",
        "Close thought, {team}, though no points on the board. Onward.",
        "No points for {team} on that turn. Moving ahead.",
        "Not quite, {team}. Keep your composure steady.",
        "Zero points awarded this turn, {team}.",
        "That was a tough prompt, {team}. Reset for the next round.",
        "No match on that answer, {team}. Stay poised.",
        "Zero points recorded for {team}. Eyes on the next turn.",
        "Not correct this time, {team}. Plenty of match ahead.",
        "Zero points, {team}. Onward to the next question.",
      ],
    },

    finalWagerIntros: {
      upbeat: [
        "You've arrived! Welcome to the Final Question Round! Here's where you stand: {standings}. The category stays a mystery until bets are locked—how much do you want to wager?",
        "It all comes down to this! Welcome to the Final Question Round! {standings}. Lock in your strategy and place your wagers before we spin the final category!",
        "Grand finale time! Here are the standings: {standings}. Place your bets blind—how much are you wagering?",
        "The moment we've been waiting for—the Final Question Round! {standings}. Place your bets and let's see what the wheel lands on!",
        "It's the Final Question Round! {standings}. The category is under wraps—time to decide how much to wager!",
        "Welcome to the big finale! {standings}. Place your bets and let's crown a champion!",
        "Everything's on the line in the Final Question Round! {standings}. How much do you want to wager?",
        "One mystery question left for all the glory! {standings}. Place your wagers!",
      ],
      funny: [
        "You've arrived! Final Question Round! {standings}. No peeking at the category—time to play it cool or push all the chips in. How much do you want to wager?",
        "Drumroll please! Final Question Round! {standings}. Mystery category ahead—dream big and place your bets!",
        "It's the Final Question Round! {standings}. Let's see some bold blind-bet strategy—how much are you wagering?",
        "Final Question Round! {standings}. Time for a little napkin math and pure instinct—place your wagers!",
        "Grand finale time! {standings}. The category is a total surprise—bet smart, bet bold, or swing for the stars!",
        "Here we go, Final Question Round! {standings}. Trust your squad and lock in your wagers!",
      ],
      stern: [
        "You have arrived at the Final Question Round. Standings: {standings}. The category will be revealed after bets are locked. Place your wagers now.",
        "Final Question Round. {standings}. Calculate carefully and place your blind wagers.",
        "One final question remains, category undisclosed. {standings}. State your wagers.",
        "The Final Question Round begins. {standings}. How much will you risk before the category is revealed?",
        "Everything comes down to this final wager. {standings}. Lock in your numbers.",
        "The grand finale is here. {standings}. Choose your wager wisely.",
      ],
    },

    finalWagerIntrosRevealed: {
      upbeat: [
        "Welcome to the Final Question Round! Here's where you stand: {standings}. With {difficulty} {category} on the board, how much do you want to wager?",
        "It all comes down to this! {standings}. You've got {category} at {difficulty} difficulty—lock in your strategy and place your wagers!",
        "Grand finale time! Here are the standings: {standings}. Sizing up {difficulty} {category}—how much are you wagering?",
        "The moment we've been waiting for—the Final Question Round! {standings}. You see the board: {category}, {difficulty} level. Place your bets!",
        "Everything's on the line in the Final Question Round! {standings}. How confident are you in {difficulty} {category}? Lock in those wagers!",
        "One final showdown for all the glory! {standings}. With {category} at {difficulty} difficulty ahead, place your wagers!",
      ],
      funny: [
        "Final Question Round! {standings}. You're staring down {difficulty} {category}—time to play it cool or push all the chips in. How much do you want to wager?",
        "Drumroll please! Final Question Round! {standings}. {difficulty} {category} is officially on the marquee—dream big and place your bets!",
        "It's the Final Question Round! {standings}. Check your confidence on {category} at {difficulty} difficulty—let's see some bold strategy!",
        "Final Question Round! {standings}. Time for a little napkin math on {difficulty} {category}—place your wagers!",
        "Grand finale time! {standings}. The wheel gave you {difficulty} {category}—bet smart, bet bold, or swing for the stars!",
        "Here we go, Final Question Round! {standings}. Do you trust your squad on {difficulty} {category}? Lock in your wagers!",
      ],
      stern: [
        "You have arrived at the Final Question Round. Standings: {standings}. The category is {category}, difficulty {difficulty}. Place your wagers now.",
        "Final Question Round. {standings}. Consider {difficulty} {category} carefully and lock in your wagers.",
        "One final question remains: {category}, at {difficulty} difficulty. {standings}. State your wagers.",
        "The Final Question Round begins. {standings}. How much will you risk on {difficulty} {category}?",
        "Everything comes down to this final wager on {difficulty} {category}. {standings}. Lock in your numbers.",
        "The grand finale is here. {standings}. Assess {category} at {difficulty} difficulty and choose your wager wisely.",
      ],
    },

    finalRuleIntros: {
      upbeat: [
        "This is a head-to-head final showdown! Consult quietly, write your answer down, and show it to {operator} when everyone's finished or when asked.",
        "Head-to-head finale rules! Keep your answer secret, write it down, and show it to {operator} when everyone's finished or when asked.",
        "Final showdown time! Talk it over quietly, write your answer down, and show it to {operator} when everyone's finished or when asked.",
        "Everyone competes on the Final Question! Write your answer down quietly and show it to {operator} when everyone's finished or when asked.",
        "Head-to-head for the crown! Keep your voices low, write your answer down, and show it to {operator} when everyone's finished or when asked.",
        "Final Question rules: no blurting out! Write your answer down and show it to {operator} when everyone's finished or when asked.",
        "Here's how the finale works: confer quietly, write your answer down, and show it to {operator} when everyone's finished or when asked.",
        "Head-to-head finale! Discuss quietly, write down your one answer, and show it to {operator} when everyone's finished or when asked.",
        "All teams play the Final Question! Write your answer down quietly and show it to {operator} when everyone's finished or when asked.",
        "Final showdown! Consult quietly, write your answer down, and show it to {operator} when everyone's finished or when asked.",
      ],
      funny: [
        "This is a head-to-head final showdown. Keep your brilliant ideas under wraps, write your answer down, and show it to {operator} when everyone's finished or when asked.",
        "Final showdown rules: huddle like secret agents, write your answer down, and show it to {operator} when everyone's finished or when asked.",
        "Head-to-head finale! Whisper quietly, write your answer down, and show it to {operator} when everyone's finished or when asked.",
        "Final Question time! Debate quietly, write your answer down, and show it to {operator} when everyone's finished or when asked.",
        "Head-to-head for all the glory! Don't give away free hints—write your answer down and show it to {operator} when everyone's finished or when asked.",
        "Finale rules: whisper mode engaged! Write down one answer and show it to {operator} when everyone's finished or when asked.",
        "This is a head-to-head final showdown. Guard your answer like the Wi-Fi password, write it down, and show it to {operator} when everyone's finished or when asked.",
        "No blurting out! Consult quietly, write your answer down, and show it to {operator} when everyone's finished or when asked.",
        "Head-to-head finale! Keep it hush-hush, write your answer down, and show it to {operator} when everyone's finished or when asked.",
        "Final Question! Don't spill the beans—write your answer down and show it to {operator} when everyone's finished or when asked.",
      ],
      stern: [
        "This is a head-to-head final showdown. Consult quietly, write your answer down, and show it to {operator} when everyone is finished or when asked.",
        "Final round rules. Confer quietly, write your answer down, and show it to {operator} when everyone is finished or when asked.",
        "Head-to-head finale. Agree quietly on one answer, write it down, and show it to {operator} when everyone is finished or when asked.",
        "All teams compete now. Keep discussions quiet, write your answer down, and show it to {operator} when everyone is finished or when asked.",
        "Final showdown. Consult quietly, write your answer down, and show it to {operator} when everyone is finished or when asked.",
        "Head-to-head final question. Write your answer down quietly and show it to {operator} when everyone is finished or when asked.",
        "Strict finale rules. Huddle quietly, write your answer down, and show it to {operator} when everyone is finished or when asked.",
        "Final question protocol: confer quietly, write your answer down, and show it to {operator} when everyone is finished or when asked.",
        "Head-to-head for the title. Write your answer down quietly and show it to {operator} when everyone is finished or when asked.",
        "Final showdown begins. Consult quietly, write your answer down, and show it to {operator} when everyone is finished or when asked.",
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
        "Moment of truth! Fingers crossed around the room—the answer is:",
        "Let's see how those bold wagers play out! The answer is:",
        "Drumroll please, answers are locked! The answer is:",
        "Time to find out who takes home the golden bragging rights! The answer is:",
        "Get the high-fives ready—here comes the big reveal! The answer is:",
        "Let's see who cracked the grand finale! The final answer is:",
        "Pencils down and eyes on the big screen! The official answer is:",
        "Moment of truth! Drumroll across the living room—the answer is:",
        "And now, the grand finale reveal we've all been waiting for! The answer is:",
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
        "Hats off to your new trivia royalty, {winner}, winning with {score} points!",
        "Friendly bragging rights secured! {winner} takes the crown with {score} points!",
        "Break out the celebratory snacks for {winner}, taking the win with {score} points!",
        "Frame the scoreboard! {winner} takes the trophy with {score} points!",
        "Take a victory lap around the living room, {winner}, winning with {score} points!",
        "Cue the confetti cannon, {winner}! Champion of the night with {score} points!",
        "What a finish—{winner} claims the crown with {score} points!",
        "Cue the victory dance for {winner}, finishing on top with {score} points!",
        "Give it up for {winner}, winning with {score} points and five-star style!",
        "The trivia stars aligned for {winner} tonight with {score} points!",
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
        "Hold on to your hats, because tonight's trivia party is officially in prime time!",
        "Warning: big laughs, bold hunches, and suspiciously lucky guesses right ahead!",
        "Alert the neighbors, trivia night just went prime time!",
        "Welcome to Trivia Royale—where that random college elective finally earns its tuition back!",
        "Park your phones on silent, claim the good spot on the couch, and welcome to Trivia Royale!",
        "Welcome to Trivia Royale—where random fun facts turn into friendly bragging rights!",
        "Half skill, half hunch, one hundred percent good-natured fun—welcome to Trivia Royale!",
        "You're about to turn random late-night curiosity rabbit holes into Trivia Royale fame!",
        "Warm up your high-fives and bring your favorite fun-fact hunches to the stage!",
        "Hold on to your hats, your snacks, and your lucky buzzers—it's Trivia Royale!",
        "Forget small talk—tonight every obscure fun fact you know gets its moment to shine!",
        "Get ready for big laughs, friendly rivalry, and plenty of lightbulb moments!",
      ],
      rallies: [
        "Have you got your teams together? Give me team names and let's conjure up some delightfully awesome mascots!",
        "Huddle up, claim your favorite team names, and let's generate mascots bright enough to steal the spotlight!",
        "Round up your crew, type in your finest team names, and let's whip up mascots worth cheering for!",
        "Assemble your dream squads, invent fun team names, and pick mascots ready for center stage!",
        "Pick your teams, drop standout names in the box, and let's craft your custom mascots!",
        "Got your teams lined up? Lock in those team names and create mascots full of personality and charm!",
        "Team up, brand yourselves with memorable names, and let's bring your mascots to life!",
        "Call your teammates, pick names that look great in lights, and let's roll out some epic mascots!",
        "Gather the brain trust, choose your team names, and craft mascots bold enough to headline the poster!",
        "Rally your teammates, crown your squads with legendary names, and let's build your mascots!",
      ],
    },
    stern: {
      hooks: [
        "Quiet on the stage, please—Trivia Royale is officially in session.",
        "Welcome to Trivia Royale. Let us prepare for a first-class match.",
        "The podiums are lit and the trophy awaits—welcome to Trivia Royale.",
        "Attention players: Trivia Royale begins now, where poise and teamwork win trophies.",
        "Take your places for Trivia Royale, where curiosity and sharp recall take center stage.",
        "Welcome to Trivia Royale. Every team starts even, and every question is an opportunity.",
        "Take a breath and steady your focus—this is Trivia Royale.",
        "The studio clock is set and a great contest awaits. Welcome to Trivia Royale.",
        "Welcome to Trivia Royale. Bring your sharpest recall and enjoy the competition.",
        "Championship stakes start right now—welcome to Trivia Royale.",
      ],
      rallies: [
        "Form your teams, declare your team names, and choose mascots worthy of gold.",
        "Assemble your squads, enter your official team names, and select your mascots for tonight's match.",
        "Take your podiums, register your team names, and choose mascots that command the stage.",
        "Confirm your teams, lock in your names, and assign your mascots before we begin.",
        "Establish your rosters, state your team names, and choose mascots built for victory.",
        "Organize your contenders, name your teams clearly, and pick your mascots with purpose.",
        "Settle your lineups, record your team names, and choose the mascots representing your side.",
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

  function getTimeOfDayInfo(now = new Date()) {
    const hour = now.getHours();
    if (hour >= 5 && hour < 12) {
      return {
        period: "morning",
        title: "This Morning",
        possessiveTitle: "This Morning's",
        possessiveCap: "This morning's",
        possessiveLower: "this morning's",
        adverbCap: "This morning",
        adverbLower: "this morning",
        greetingCap: "Good morning",
        greetingLower: "good morning",
      };
    }
    if (hour >= 12 && hour < 17) {
      return {
        period: "day",
        title: "Today",
        possessiveTitle: "Today's",
        possessiveCap: "Today's",
        possessiveLower: "today's",
        adverbCap: "Today",
        adverbLower: "today",
        greetingCap: "Good afternoon",
        greetingLower: "good afternoon",
      };
    }
    return {
      period: "night",
      title: "Tonight",
      possessiveTitle: "Tonight's",
      possessiveCap: "Tonight's",
      possessiveLower: "tonight's",
      adverbCap: "Tonight",
      adverbLower: "tonight",
      greetingCap: "Good evening",
      greetingLower: "good evening",
    };
  }

  function adaptTimeOfDay(text, now = new Date()) {
    if (!text) return text;
    const tod = getTimeOfDayInfo(now);
    if (tod.period === "night") return text;
    return String(text)
      .replace(/\bTonight['’]s\b/g, tod.possessiveCap)
      .replace(/\btonight['’]s\b/g, tod.possessiveLower)
      .replace(/\bTonight\b/g, tod.adverbCap)
      .replace(/\btonight\b/g, tod.adverbLower)
      .replace(/\bGood evening\b/g, tod.greetingCap)
      .replace(/\bgood evening\b/g, tod.greetingLower);
  }

  function resolveMood(personality) {
    if (personality && personality !== "wildcard" && MOODS.includes(personality)) {
      return personality;
    }
    const idx = drawFromBag("mood::wildcard", MOODS.length);
    return MOODS[idx];
  }

  function pickStep1Welcome(personality = "funny") {
    const mood = resolveMood(personality);
    const comp = STEP1_COMPOSER[mood];
    const standalone = SCRIPTS.step1Welcomes?.[mood] || [];
    // Mix 75% 2-beat composed openers (huge variety) + 25% standalone signature lines
    if (comp && comp.hooks.length && comp.rallies.length && (Math.random() < 0.75 || !standalone.length)) {
      const hookIdx = drawFromBag(`step1::hook::${mood}`, comp.hooks.length);
      const rallyIdx = drawFromBag(`step1::rally::${mood}`, comp.rallies.length);
      return adaptTimeOfDay(`${comp.hooks[hookIdx]} ${comp.rallies[rallyIdx]}`);
    }
    const idx = drawFromBag(`step1::standalone::${mood}`, standalone.length);
    return adaptTimeOfDay(standalone[idx] || "");
  }

  function getPool(category, personality) {
    const group = SCRIPTS[category];
    if (!group) return [];
    if (personality && personality !== "wildcard" && Array.isArray(group[personality])) {
      return group[personality];
    }
    return MOODS.flatMap((m) => group[m] || []);
  }

  const LAPTOP_OPERATOR_ALIASES = [
    "the poor sap holding the laptop",
    "the person I suckered into holding the laptop",
    "the brave soul stuck holding the laptop",
    "the poor soul trapped behind the laptop",
    "the unpaid intern",
  ];

  function pickLaptopOperator() {
    const idx = drawFromBag("laptopOperator", LAPTOP_OPERATOR_ALIASES.length);
    return LAPTOP_OPERATOR_ALIASES[idx];
  }

  function pick(category, vars = {}, personality = "funny") {
    if (category === "step1Welcomes") {
      return pickStep1Welcome(personality);
    }
    const pool = getPool(category, personality);
    if (!pool.length) return "";
    const memKey = `${personality}::${category}`;
    const idx = drawFromBag(memKey, pool.length);
    let line = pool[idx];
    const resolvedVars = { maxPicks: 3, maxPicksWord: "three", ...(vars || {}) };
    if (line.includes("{operator}") && !("operator" in resolvedVars)) {
      resolvedVars.operator = pickLaptopOperator();
    }
    for (const [k, v] of Object.entries(resolvedVars)) {
      line = line.replaceAll(`{${k}}`, String(v));
    }
    return adaptTimeOfDay(line);
  }

  function pickScoreReaction({
    isCorrect,
    teamName,
    pointsDelta,
    question,
    streakMilestone = false,
    streakCount = 3,
    challengeWon = false,
    exactMatch = false,
    personality = "funny",
  }) {
    const team = teamName || "Team";
    const pts = pointsDelta || 0;
    const streak = Math.max(3, Number(streakCount) || 3);
    const qType = question?.question_type || "standard";
    const diff = question?.difficulty || "Medium";
    const cluesUsed = question?.clues_revealed || 1;

    let category = isCorrect ? "scoreCorrect" : "scoreWrong";
    if (isCorrect) {
      if (challengeWon) {
        category = "scoreChallengeWon";
      } else if (qType === "closest_guess" && exactMatch) {
        category = "scoreClosestExactWin";
      } else if (qType === "three_clue" && diff === "Hard" && cluesUsed === 1) {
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
    getTimeOfDayInfo,
    adaptTimeOfDay,
    pickLaptopOperator,
    pick,
    pickScoreReaction,
  };
})();

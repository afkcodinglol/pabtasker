# pTaskBuilder

A visual task-list planner for Old School RuneScape account builders that read a `TASK:ARGS` list format
(`QUEST:...`, `SKILL:...:LEVEL`, `MINIGAME:...`, `DIARY:...`, `ACQUIRE:...` and so on). Pick goals, and it
builds an ordered, requirement-checked task list you can export straight into the bot.

It is a single HTML file: no install, no server, nothing leaves your browser.

## Using it

Use it online at **https://afkcodinglol.github.io/ptaskbuilder/**, or run it offline:

1. Download `index.html` (from the latest release or this repository) and open it in any modern browser.
2. Pick an account type: Ironman, Hardcore ironman, Main or Pure (a main account with no Defence).
3. To plan for an account you already have, type its levels into the top box of each skill in Stats (Enter or
   Tab moves to the next skill). That adds no tasks: the list is planned from those levels. The bottom number
   is the level at the end of the list; Reset goes back to a fresh account. Or look the account up: above Stats,
   pick its type (Normal, Ironman, Hardcore, Ultimate), type the name and press Enter (clicking a type with a
   name typed searches too), like RuneLite's hiscores panel. Its hiscores levels fill in Stats and the account
   type switches to match (Normal is Main, Ultimate is planned as an Ironman). A 1 Defence pure is found as
   Normal and set to Pure by itself (0 Defence XP with combat trained); Pure is a main account here, so an
   ironman with 1 Defence stays an Ironman. The type is checked: an account that isn't an ironman isn't
   found as one. The
   official hiscores can't be read by a web page on another site, so the lookup goes through
   [Wise Old Man](https://wiseoldman.net), which reads the same hiscores (and starts tracking the account
   there). It updates from the hiscores each time; an account updated in the last minute uses that copy, and
   if the update fails, Wise Old Man's last copy is used and its age shown. Skills that aren't ranked on the
   hiscores are listed so you can set them by hand.
   Under Stats, **Every skill to** has Base 70s, Base 80s, Base 90s and Max cape (99 in every skill, Sailing
   included). Max cape does everything the account can: every quest, diary and milestone not done yet (no
   partner quests with partner off, no imp-bead quests on ironmen, no deep Wilderness on hardcore) and every
   repeating task, as well as the 99s. Each plans every skill to that level from the end of the list, and shows how many skills the
   list already gets there. The skills train side by side rather than one after another, after the quests
   whose XP saves the most training toward all of them. Ironman Farming is left to the farm runs while
   everything else trains, and Herblore goes last so the runs bank herbs first. The repeating tasks
   (birdhouses, Kingdom, Hespori, Tears of Guthix and so on) are started first only when that makes the
   whole plan faster: their unlocks cost time that only a long plan earns back (in testing, Max cape yes,
   Base 70s no). Pures leave Defence at 1 and can't plan a Max cape. With Autofill off, each button adds one
   training task per skill. Slayer comes before combat training in these plans, since it trains combat too
   (see Slayer trains combat below).
4. Click goals in the library (Quests, Skills, Diaries, Milestones, Repeating); the Skills tab adds training
   (planned with your settings: Autofill, questing and the rest).
5. Run **Optimize**, then **Export** and paste the list into your account builder.

Your list and settings are saved in the browser's local storage.

The layout follows the window size. Wide windows show Library, Task plan and Stats side by side. In a
narrower window (a half-screen window, a laptop) the page scrolls instead. Library and Task plan each get
about a screen of height, and Stats goes full width underneath. Very narrow windows stack all three panels.

Buttons sink slightly when pressed. The page makes no sounds.

## Features

- **Goal planning**: clicking a goal (for example Recipe for Disaster) adds every prerequisite quest and skill
  level in a working order, following the OSRS Wiki optimal quest guide (ironman or main order).
- **Requirement checking**: every task is simulated in order; unmet requirements are flagged with a "Fix here"
  button and the task number where each requirement is reached.
- **Quest XP first**: quests that give XP in the skills you are short on are done instead of training, valued
  across every skill they help with (Waterfall Quest for Attack and Strength before Demon Slayer, for example).
  XP lamps from quests and achievement diaries are assigned to a skill automatically; click the lamp on a card
  to pick the skill yourself (Optimize keeps your pick and re-applies the rules to the rest). Every quest and
  diary card shows the XP it gives and the levels it takes you from and to.
- **Recommended Prayer is required**: a quest that recommends 43 Prayer (Protect from Melee) waits until the
  account has it; Prayer lamps and quest Prayer XP get there first (on ironmen, quests in the plan that give
  Prayer XP or lamps, such as One Small Favour after Holy Grail, are pulled forward before any Prayer training),
  so very little Prayer is trained.
- **Lamp priority**: the Lamp priority button opens a window to set which skills XP lamps are redeemed on, in
  order, each with an optional "until" level (default: Prayer until 43, then Herblore, Sailing; no combat skills,
  never Slayer), a Combat lamp priority beside it for lamps limited to combat skills (default: Prayer until 43,
  Ranged, Magic, Strength, Attack, Defence, Hitpoints; pures skip Defence), and a Quest lamps list where any quest or diary that gives lamps can be set to one skill (lamps limited
  to a few skills, like The Tourist Trap's, show just those; defaults: Tourist Trap on Agility, Client of Kourend
  on Magic, Shadow of the Storm on Ranged). The order applies to every lamp on every account (mains too); saving
  updates your list right away: each lamp moves to the skill the new priority gives it, training a lamp no
  longer covers is added and training a lamp now covers is dropped (Undo puts the old list back). Lamps you
  picked with a card's lamp button are never changed.
- **Ironman combat route**: instead of training early combat on crabs, fresh ironmen do X Marks the Spot,
  Client of Kourend, Witch's House, Waterfall Quest, Tree Gnome Village and Fight Arena in that order
  (9 Magic, 30 Strength, 40 Attack) whenever the plan needs combat stats, and otherwise when it is no slower.
- **Slayer trains combat**: a Slayer task gives combat XP as well, like the backend's Slayer task does: about
  4 XP per Slayer XP in the style used (2 for Magic) and 1.33 Hitpoints XP (Slayer XP is the monsters'
  Hitpoints, so one Slayer XP is about one damage). Planner settings has the plugin's Slayer skiller settings
  to match: the main style (the one your style priorities favour) and each skill limit, the level Slayer
  never trains past (-1 never trains it; defaults 99, Defence 1 like the plugin). Melee XP goes to the lowest
  of Attack, Strength and Defence under its limit; once the main style's skills are at their limits the
  other styles get it. Pures never get Defence. When a plan has Slayer and combat goals, Slayer goes first and
  combat training only covers what's left: Max cape from a finished ironman quest list drops from about
  6,400h to about 5,600h with the defaults (Attack and Strength need no training at all). Each Slayer task card
  has a reminder with the limits and style the plan assumes, so the plugin can be set to match; clicking it
  opens Planner settings.
- **Planning overlay**: while a plan or Optimize is being worked out, the task plan shows an animated OSRS-style
  panel ("Planning Animal Magnetism"): skill icons circling a quest icon, XP drops floating up, an inventory
  filling with quest items and the red "Loading - please wait." bar.
- **Early levels from quests**: Fishing below 24 starts with Sea Slug; Slayer below 20 comes from Natural History
  Quiz, A Porcine of Interest and RFD: Freeing the Mountain Dwarf; Thieving below 50 from Hazeel Cult, Biohazard,
  The Queen of Thieves and Tribal Totem; Herblore below 30 from Druidic Ritual, Jungle Potion, Recruitment Drive,
  The Dig Site and A Shell of a Friend; Smithing below 40 from The Knight's Sword, Sleeping
  Giants, Elemental Workshop I and Prince Ali Rescue (smithing is costly on an ironman); Ranged below 30 from Shadow of the Storm's 10,000 XP lamp (after
  the melee stats its boss fight needs: 40 Attack and 30 Strength on ironmen). Each of these quests goes in only
  when it costs no more than 1.25 times the training its XP replaces, counting the quests before it and every
  level they need by the XP table: Sea Slug's 30 Firemaking (13,000 XP) is never planned to skip 10 Fishing
  (1,154 XP), nor RFD: Freeing the Mountain Dwarf's three quests for 1,000 Slayer XP. A skill that can't be trained
  at all yet always takes its route quest (Recruitment Drive's Herblore for The Dig Site's 10 before an ironman
  has herbs). On ironmen, once Prayer is 43, Herblore is brought to 30 before the first
  30+ lamp so those lamps go on Herblore.
- **Ironman farming route**: bagged plants are too expensive on an ironman, so Farming below 34 comes from
  Fairytale I, RFD: Another Cook's Quest and Freeing the Goblin Generals, The Garden of Death and Garden of
  Tranquillity (Farming 33 from level 1), with their prerequisite quests.
- **Farm runs**: repeating tasks (herb, tree and birdhouse runs) earn XP in the background between the other
  tasks, and the plan counts it. Ironmen switch on compost, herb and tree runs as soon as they have Bone Voyage
  and 22 Farming, after Wintertodt for seeds; bagged plants are never used on ironmen. When a quest needs more
  Farming than the runs have earned, the list does more Wintertodt while they catch up. Birdhouse runs on an
  ironman get their seeds gathered first. Mains do bagged plants to 36 Farming, then herb and tree runs up to
  the level the plan needs (bought saplings: fruit trees and hardwood trees too, so they earn faster); any wait
  left over is filled with useful gathering training, never Wintertodt.
- **Training in chunks**: skill training is split at tool, gear and method milestones and sized to the Max task
  time. Max task is a preference, not a hard limit: a chunk ends at the level closest to it (at most a fifth
  over) instead of leaving a short piece, and same-skill chunks left back to back become one (also at most a
  fifth over). A single level that takes longer than Max task (high Thieving, Wintertodt) stays one task. Max task holds for a run
  of one skill too: training tasks of the same skill back to back (coin Thieving included) count as one
  stretch, and where it would pass the Max task the nearest later task that can safely go there (another
  skill's training first, then quests) moves in between, as long as nothing becomes unmet and the list
  stays about as fast. Changing Max task updates the list at once: every training task longer than the
  new Max task is split into pieces that fit, the other skills are woven between them (with Alternate
  training skills on), runs are broken up, and gathers are made again; Undo puts the old list back. The same skill is never trained twice in a row when something else can go between. Training rotates
  through at least three skills in a mixed order (never A B A B while a third skill can come forward).
- **Balanced lists**: quests are spread over the whole list instead of all done as soon as they can be. The
  share of quests placed is kept level with the share of training time placed, so long grinds start early and
  mix with quests all the way through, and the rotation leans toward the skills the next quest needs (no long
  stretch of two or three skills at the end). Training only comes forward where it trains at about the same
  rate; on an ironman the balance starts once the farm runs are going, and Herblore keeps its place (herbs
  come from the herb runs). This can cost a little time (up to about 6%); Optimize makes the list quicker.
- **Sailing early**: Sailing helps a new account (boat travel, coins from cargo tasks), so when a list has
  Sailing training, Pandemonium and that training go as early as they can, even before the farm runs start
  (a quest or two other skills between Sailing tasks, never ahead of a starter or of a quest that gives the
  Sailing XP first). If that leaves a task short or makes the list much slower (an ironman's herbs for
  Herblore come from the runs), Sailing goes right after the runs start instead, then back to the normal order.
- **Autofill off (single tasks)**: requirements are taken as met (you know your account): no missing
  requirements, blocked cards, Fix here buttons, unmet count or pop ups about them, and the library shows Add
  instead of missing counts. Each quest card shows what it gives: quest points (Quest point sprite, with the
  running total down the list) and XP per skill (skill sprite, with the level it takes the account from and
  to). Levels are tallied from the levels set in Stats (a fresh account if none are set), so Stats shows the
  ending levels; the top bar shows the total quest XP instead of unmet. All supported quests still works:
  every quest not already done goes in as single tasks, in the guide's order, with each quest's
  prerequisites ahead of it, and every repeating task right after what it needs (no training is added). With Autofill on, quest cards show their quest points
  the same way.
- **Pop ups don't stack**: a warning flashes its border red once. The same message again (clicking the same
  thing over and over) doesn't add a second card: the one showing flashes red again and stays up longer.
- **No duplicate tasks**: a task already in the list isn't added again (adding it says so), and the same quest,
  diary or milestone counts once whatever skill its lamps go on. Importing a list removes duplicates and keeps
  the earliest copy of each (appending leaves out tasks the list already has). ACQUIRE tasks are exempt: the
  same gather can come before several quests.
- **Undo and Redo**: every change to the list is a step (adding, deleting, moving, shuffling, optimizing,
  clearing, importing, switching account type, saving the lamp priority). Undo (Ctrl+Z) and Redo (Ctrl+Y or
  Ctrl+Shift+Z) walk the steps both ways; undoing an account switch also brings back the old account type
  and its ironman settings. A new change after an undo starts over from there. The steps are kept in the
  browser between visits (up to 500; each task is stored once, and the oldest steps make way if the browser
  runs out of room, never the list itself). The buttons dim when there is nothing to step to, and their
  tooltips say how many steps there are.
- **Quests woven into training**: any quest whose requirements are met can come forward between training
  tasks, spread through the training rather than bunched up, and a quest goes between whenever the rotation
  would otherwise fall back to two skills. Quests that give no XP the rest of the plan needs are held back to
  break up the training later on.
- **Song of the Elves**: the Fragment of Seren setup is required: Magic 80, Prayer 43, Defence 60 and Desert
  Treasure I for Ancient Magicks (with the 60 Ranged from Mourning's End Part I). The wiki's combat 95 is left out:
  no melee stats are needed.
- **Ironman settings follow the account**: switching to Ironman or Hardcore turns the ironman settings on
  (combat quest route, farming quest route, farm runs, gather quest items); switching
  to Main or turning Pure on turns them off. In between, each can be turned off in Planner settings. A neon
  green light sweeps across the Settings button whenever the account type changes.
- **Ironman support**: gp-free methods (Arceuus Library, mess hall, Wintertodt), Motherlode Mine from 30 Mining
  (the coal, gold and mithril ore it banks counts toward later gathering, and Smithing smelts the banked gold
  ore into gold bars at the Blast Furnace as far as it goes), coin quests for steel tools, and
  `ACQUIRE` tasks that gather quest items and training supplies right before they are needed. Gathers are sized
  in whole inventories so the bank never drops below the trigger amount, and the skills needed to gather an item
  are trained first. One gather per item, always: a later need for an item an earlier gather already gets is
  added to that earlier gather's amount, never a second ACQUIRE task for the same item (training in between
  uses only what its levels need, so the extra stays banked; a tool is gathered once). The one exception is
  raw food after a bank cook, which would cook it. An item that is one of several in a gather (seeds for the
  birdhouse runs) counts as gathered there too. No quest, diary or milestone appears twice either. Training
  that nothing needs any more by the time it comes (Hunter levels the birdhouse runs already passed, Woodcutting
  covered by logs chopped for Vale Totems) is left out, except each skill's last task (the goal), the first
  task of each minigame and every cook of banked food. A plan put in the middle of a list gets the whole
  list's gathers and coin tasks made again, so it never brings its own second copies.
  Ironman Crafting is a molten glass gather followed by `SKILL:CRAFTING`, which blows the banked glass (the
  backend crafts from what an ironman owns): the best glass item for each level, beer glass to light orb. Items the bot's ACQUIRE can't get (cooked trout and salmon, whose raw fish isn't in its fish
  shop; leather, which it doesn't tan; bow strings, as it picks flax but can't spin it) get no gather (the quest gets them itself), and an ACQUIRE for one is flagged.
- **Quest past Canifis rooftop** (Planner settings, on by default): Canifis rooftop (40 to 50 Agility) is a
  closely watched course and the plugin's Agility task picks the course itself, so 40 to 50 comes from
  quests instead: before any training there, every quest that gives Agility XP (or The Tourist Trap's lamp
  on Agility) and needs no more Agility than the account has is done, with the levels and earlier quests it
  needs (up to 12 hours each, cheapest per Agility XP first): Cold War, Troll Romance, The Fremennik Trials,
  Icthlarin's Little Helper, Darkness of Hallowvale and the like. Only what quests can't reach (usually the
  last level) is trained there. Off, a quest is done only when it costs at most 4 times the training it saves.
  Any Agility task that trains at Canifis rooftop shows a ban-rate warning.
- **Ironman coins**: coins are tracked through the list (quest costs, approximate shop prices, steel tools,
  coin rewards, and food: swordfish from the Shrimp and Parrot in Brimhaven, about 105 coins each, bought 30
  at a time (about 3,150 coins) when the bank runs low, about 5 eaten per quest that fights, so one batch covers
  an early list's fights). Sailing counts too: the backend's cargo tasks (Sailing
  17 to 34) pay port coin bags, about 1.6 coins per Sailing XP (about 27,000 coins from 17 to 34); sea charting
  and Barracuda Trials pay none. Coin quests go first, then Sailing cargo tasks for the shortfall while stealing
  valuables isn't unlocked yet (Pandemonium first if Sailing isn't unlocked; below 17 the task charts the sea up to
  17 first, about 11 minutes), just enough before each quest that needs the coins; if the plan still needs a lot
  more (over 50,000 coins), money comes before anything else: stealing valuables in Varlamore is unlocked right after the starter
  (Children of the Sun, 50 Thieving in short chunks), then one batch of it covers the coins for
  the quests ahead. A smaller shortfall doesn't unlock it (hours of Thieving for a few thousand coins): the task
  where the coins run out gets a note with how many coins are short. When the plan needs a lot of coins (or reaches 50 Agility anyway), Agility goes to 50
  in short chunks right after the unlock and the rogue outfit comes next: its double house keys make
  stealing valuables about 15% faster, so the coin chunks wait for it (coins needed right away first).
  With "Quest past Canifis rooftop" on, those chunks stop at 40 and the outfit waits for quests to reach 50. Stealing valuables also drops blessed bone statuettes (12/6,250 per valuable, 125
  shards each: Thieving 50 to 60 banks about 920 shards, 4,600 Prayer XP). Ironman Prayer from 30 runs
  on those banked shards: Prayer quests come first (ones already in the plan, then ones worth their
  training), and any Prayer still short gets stealing valuables for the shards it needs. Prayer training
  uses the banked shards up (5 XP each): about 68,000 shards from Thieving 50 to 99 reach Prayer 59 or so,
  and Prayer past that is bones at an altar. Bought supplies
  count toward coins too: molten glass (sand and soda ash, 10 coins), sawmill planks for quests and
  Mahogany Homes (100 / 250 / 500 / 1,500), and big costs are earned ahead at a pace of 60 minutes
  of stealing per 90 minutes of other tasks.
- **Ironman Herblore**: herbs come from herb runs, so Herblore only trains as far as the herbs banked
  so far go, and it is trained late (after the runs have banked herbs). A plan that needs Herblore
  past what quests give sets the herb runs up early; quests that need more Herblore than the banked
  herbs reach wait while other goals are done, and any wait left is filled with useful gp-free
  training (Wintertodt, Agility, Woodcutting, Fishing, Mining, Hunter).
- **Ironman opener and Kharedst's memoirs**: an ironman or hardcore plan opens with X Marks the Spot,
  Client of Kourend (Kharedst's memoirs; its lamps take Magic to 9), Sheep Herder and the Natural History
  Quiz (1,000 Hunter XP each: 12 Hunter for The Ascent of Arceuus, so every other lamp follows your lamp
  settings), Witch's House, Waterfall Quest (with the combat route on: 30 Attack and Strength before any
  combat training) and The Forsaken Tower (a memoirs page worth 20 teleport charges), with no combat
  training (24 Hitpoints from Witch's House).
  The other page quests (The Queen of Thieves, The Depths of Despair, Tale of the Righteous, The Ascent
  of Arceuus) are woven in only on long lists: 20 charges last a long time, so another page goes in about
  every 20 hours of tasks, at the first task where it needs no training. A page is never worth training
  for, so one out of reach is left out. With the ironman starter in the list (it does
  these quests) the opener is left out. Without the opener (the starter in the list) The Ascent of Arceuus
  still gets its 12 Hunter from quests, not training: early quests that give Hunter XP, the Natural History
  Quiz, then the earliest lamps if still short (never Client of Kourend's, which stay on Magic).
- **Hardcore ironman**: deep Wilderness quests (Mage Arena I and II, level 53-56 Wilderness with
  player-killers) are never planned.
- **Recommended stats**: hardcore ironmen always train quests' recommended levels (65 Fishing for Tai Bwo
  Wannai Trio, 70 Ranged for Monkey Madness II), so the bot goes into the fights prepared. Other accounts
  show them as warnings.
- **Ironman Cooking**: up to the highest Cooking level the plan needs (35 at most) on raw fish bought at Frankie's Fishing Emporium (Port Piscarilius), the
  best fish the level allows: sardine, herring from 5, mackerel from 10, cod from 18 to 35. All of it is
  bought in one trip (one `ACQUIRE` with the fish joined by `&`), then cooked in one go with
  `SKILL:COOKING:35:BANK`, which cooks the lowest-level fish first and moves on as Cooking rises until
  every raw fish is cooked. Each fish is sized for its
  level band with a cautious burn rate plus 10% spare. The coin budget counts the burnt fish and the shop's 1% price rise per
  fish; from 35 Cooking is the Mess hall. Cooking the bank cooks every raw food in it, so 1-35 comes
  before the first raw food bought for a quest (raw chicken, sardine, cod), and raw quest food is never
  moved into the gather-everything-first block.
- **Ironman Fletching to 20**: Vale Totems needs 20 Fletching, so ironmen train to 20 with the bot's
  `SKILL:FLETCHING`: `SKILL:FLETCHING:10` cuts arrow shafts from normal logs and feathers them into headless
  arrows. It stops when the feathers run out, so they are gathered at one per XP (about 1,150 from 1 to 10,
  the shafts' own XP left as margin) with a log per 15 feathers (about 77), both in the same gathers as the
  quests' feathers and logs; an `ACQUIRE` for the shafts themselves doesn't work and is flagged. Then
  `SKILL:FLETCHING:20` fletches longbows (u) from normal logs chopped first (10 XP a log, so no bow
  strings or flax are needed). The same log trip also chops the normal logs for Firemaking. An imported
  Vale Totems task below 20 trains to 20 this way first. Strung bows that quests need (the oak longbow for
  Ghosts Ahoy, willow longbows) are bought from an archery shop (Lowe's in Varrock: 160 and 320 coins),
  so they need no Fletching level.
- **Ironman logs (Firemaking and Fletching)**: from 20, Fletching is Vale Totems on logs the account chops
  first (`ACQUIRE` right before each task): the best log the Fletching and Woodcutting levels allow (oak
  from 20, willow 35, maple 50, yew 65, magic 80, redwood 90), sized from the XP each log gives there (5
  logs a totem). Firemaking burns the best log it can chop. One trip chops the logs for every later Firemaking and
  Vale Totems task that uses the same log (and the quests in between), so they don't gather again, and
  each share is rounded up to whole inventories, so no task takes the bank below a gather's kept minimum and
  sets it off again. Quests and training only count on logs banked above that minimum. Chopping those logs
  is Woodcutting training too: a log gather whose Woodcutting XP would come too late or go to waste (redwoods
  for Vale Totems chopped once Woodcutting is already 99) moves earlier, to the Woodcutting training it can
  replace or the first point Woodcutting allows the log, and the Woodcutting tasks it covers drop out.
- **Melee quests**: the bot does most quest fights with magic. Quests whose fight is melee only (Holy
  Grail with Excalibur: 40 Attack and 40 Strength; Shadow of the Storm with Silverlight: 40 Attack and
  30 Strength) need those levels first.
- **Pure**: an account type of its own (a main with no Defence), picked like the others: never trains Defence,
  never puts a lamp on it, and skips quests that give Defence XP.
  With Pure on, nothing that isn't for pures can go on the list: library clicks, inserts, edits and
  imports that train Defence, give or need Defence XP, or fight on the Defence style are refused (an
  import leaves those lines out and says how many).
- **Account views**: Main, Ironman and Hardcore, each with or without Pure, are views of the same list.
  Switching sets aside what the new view can't use (ACQUIRE tasks on a main, Imp Catcher on an ironman,
  Defence tasks on a pure, the tasks the ironman opener replaces) and adds what it needs, and remembers
  both. Switching back restores the list exactly as it was; tasks you added or removed in between are
  kept. The views form a tree with Ironman in the middle, so Hardcore to Main goes through Ironman.
- **Optimize, Shuffle and variety**: optimize rebuilds the list from the tasks you added (everything the planner
  added is planned again with your current settings) and shows a summary of the changes; shuffle
  reorders slightly without breaking requirements or adding time. Shuffle moves big shop buys first (an
  ironman's ACQUIRE of 50 or more of an item an NPC shop sells: bronze bars, feathers, raw fish, molten glass),
  each to a random place 3 to 20 tasks away that keeps the list valid, so accounts running shuffled copies of
  one list reach the shop at different times and don't empty its stock for each other (new autofills do the
  same); the toast names the buys it moved. Variety is always on: every autofill picks
  between near-equal plans (within 4% of the fastest) at random, so two people building the same account get
  different lists.
- **Fixed planner rules**: Wintertodt always trains Firemaking from 50, and quests are done for their XP when
  they save at least 30% of the training time they replace (quest-first).
- **Agility before Canifis**: the Canifis rooftop (40-49 Agility) is a closely watched course, so before any
  training there every quest that gives Agility XP and can be done right away (The Grand Tree, Death on the
  Isle, The Depths of Despair, Recruitment Drive and others) is done first. Shuffle never moves one of them
  after Canifis training.
- **Two ironman starters**: on Ironman and Hardcore the Quests tab starts with two Ironman starter (part 1)
  options. **Custom** (glowing green tag, on top) is pTaskBuilder's own: it is planned as ordinary tasks: its 34 early quests (Children of the Sun, X Marks the Spot, Client
  of Kourend, Plague City, Waterfall Quest, The Feud and the rest) and the levels it ends on (40 Attack, 30
  Strength, 48 Woodcutting, 50 Firemaking, 40 Cooking, 42 Fishing, 54 Thieving and others). Every piece can be
  moved, shuffled and optimized, and the time is the real time of those quests and that training (about 29
  hours on its own). Neither is added on its own: pick one from the Quests tab. **High Ban Risk** (red tag) is the
  original single IRON_STARTER_PART1 task (about 10 hours, the bot runs the whole route), flagged because its
  Firemaking to 50 is a well-known bot pattern.
- **Shopping list**: every item the list needs (quest items and training supplies) as one ACQUIRE task,
  each item as 1-amount (the backend gathers up to the amount when the bank has none; amount-amount doesn't
  run). Copy copies that
  task. Items ACQUIRE can't gather are listed under "Get these yourself" and left out of the copy. The coins
  the list needs (quest coin costs and shop prices) show the way the game shows a stack: the coin stack sprite
  for the amount, in the game's own small font (RuneScape Plain 11 from RuneStar/fonts, CC0, embedded in the
  page), yellow up to 99,999, white K from 100K, green M from 10M. Tools have their own window (Tools
  button): they're gathered once and kept, so copying them (their own ACQUIRE task) is optional. Tools are
  grouped by where they're bought (farming tools, then skilling tools, desert clothing, quest equipment), and
  the tools' ACQUIRE task lists them in that order, so one trip to a shop gets everything it sells.
- **Library tabs**: Quests (with Recipe for Disaster and all supported quests at the top; all supported quests
  also sets up every repeating task: farm runs, birdhouses, Hespori, Tears of Guthix and the Kingdom), Skills,
  Diaries, Milestones (dragon defender, Piety, Rogues' outfit and the like, then unlocks such as Barrows
  gloves, Mithril gloves, Ancient Magicks and Prifddinas) and Repeating (farming and birdhouse runs, Kingdom
  of Miscellania, minigames, and other repeatable tasks). Mithril gloves (worn at 1 Defence, the pure's gloves)
  need 5 RFD subquests, Another Cook's Quest counting as the first: the planner tries every set of freeing
  subquests that gets there from the end of the list and adds the quickest (pures never get one that gives or
  needs Defence XP, so not the Lumbridge Guide or Sir Amik Varze). Buy the gloves from the chest (1,950 coins).
  Mithril gloves heads the Milestones tab's For pures section, the gear and levels pures get from quests with
  no Defence XP: pure starter levels (Waterfall Quest, Fight Arena, Tree Gnome Village, Witch's House),
  climbing boots, the Lost City dragon dagger and longsword, the dragon scimitar, Iban's staff, a god book
  (Horror from the Deep), god spells and cape (Mage Arena I) and the ogre bow. On a pure, the dragon and rune
  defenders (worn at 60 and 40 Defence) and goals that need Defence XP show Not for pures.
- **Sprites**: every task and library entry shows an OSRS Wiki sprite: an item from each quest, each
  diary's reward, the milestone or activity's item (Pest Control: a void helm, Wintertodt: a bruma torch),
  and for ACQUIRE tasks the item being gathered. Skill tasks keep the skill icon.
- **Library sorting and filters**: the quest list sorts A to Z, Z to A, by the wiki's Optimal or Optimal
  Ironman order, by release date (shown on each quest) or by quest points. The XP filter opens a skill picker (the lamp window's stone tablet,
  with the number of quests left for each skill) and shows only quests that give XP in that skill (quest
  rewards, and lamps that can go on it), or in any combat skill. The Order dropdown sorts the filtered list
  too, with two more orders while it's on: fewest missing requirements and most XP.

## Building from source

The app is written as separate files and inlined into one HTML file:

```
src.html        layout, styles and dialogs
js/data.js      skills, quests, diaries, milestones, training methods and XP rates
js/engine.js    state simulation, requirement checks and the planner
js/items.js     quest items, training supplies and ACQUIRE task generation
js/ui.js        the interface
build.py        inlines the scripts into index.html (the whole app in one file)
```

After changing anything, rebuild with Python 3:

```
python build.py
```

Then reload `index.html`. Commit the rebuilt file along with your changes so the download stays current.

The version shown next to the title (top left) is `v1.N`, where N counts the commits since the `v1.0.0`
release tag, including the commit the build goes into, so every pushed update goes up by one. The build
date and time is shown under the title.

## Contributing

Issues and pull requests are welcome, especially corrections to quest requirements, XP rewards, item lists
and training rates. Please keep the interface free of emojis.

## Data sources and disclaimer

Quest requirements, XP rewards, item lists and the optimal quest order are compiled from the
[Old School RuneScape Wiki](https://oldschool.runescape.wiki/), whose content is available under
[CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/).

This is an unofficial fan project. It is not affiliated with or endorsed by Jagex or by the authors of any
account builder plugin. Old School RuneScape and RuneScape are trademarks of Jagex Ltd. Using third-party
automation may break the game's rules; you are responsible for how you use this tool.

## License

The code is released under the [MIT License](LICENSE).

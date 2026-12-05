/* ==========================================================================
   pTaskBuilder - shopping list data
   Quest items: "Items required" from each quest's OSRS Wiki details box (items the
   wiki marks as obtained during the quest are left out).
   Skilling supplies: per training method, XP earned per item used.
   ========================================================================== */
'use strict';

/* ID|Item:qty;Item:qty   (none = no items) */
const QUEST_ITEMS_RAW = `
COOKS_ASSISTANT|Bucket of milk:1;Pot of flour:1;Egg:1
DORICS_QUEST|Clay:6;Copper ore:4;Iron ore:2
DRUIDIC_RITUAL|Raw bear meat:1;Raw rat meat:1;Raw beef:1;Raw chicken:1
IMP_CATCHER|Black bead:1;Yellow bead:1;Red bead:1;White bead:1
DWARF_CANNON|Hammer:1
NATURAL_HISTORY_QUIZ|none
ROMEO_AND_JULIET|none
SEA_SLUG|Swamp paste:1
SHEEP_SHEARER|Ball of wool:20
THE_FEUD|Coins:503;Gloves:1
WITCHS_HOUSE|Cheese:1;Leather gloves:1
WITCHS_POTION|Burnt meat:1;Eye of newt:1;Onion:1
BLACK_KNIGHTS_FORTRESS|Cabbage:1;Iron chainbody:1;Bronze med helm:1
GERTRUDES_CAT|Bucket of milk:1;Coins:100;Raw sardine:1
HORROR_FROM_THE_DEEP|Fire rune:1;Air rune:1;Water rune:1;Earth rune:1;Sword or Longsword:1;Arrow:1;Molten glass:1;Tinderbox:1;Hammer:1;Steel nails:60;Plank:2;Swamp tar:1
ELEMENTAL_WORKSHOP_I|Pickaxe:1;Thread:1;Needle:1;Leather:1;Knife:1;Hammer:1;Coal:4
DEATH_PLATEAU|Coins:60;Bread:10;Cooked trout:10;Iron bar:1;Asgarnian ale:1
TROLL_STRONGHOLD|Climbing boots:1
X_MARKS_THE_SPOT|Spade:1
BARCRAWL|Coins:208
CLIENT_OF_KOUREND|Feather:1
THE_RESTLESS_GHOST|none
RUNE_MYSTERIES|none
VAMPYRE_SLAYER|Hammer:1
WATERFALL_QUEST|Air rune:6;Earth rune:6;Water rune:6;Rope:1
PLAGUE_CITY|Dwellberries:1;Rope:1;Spade:1;Bucket of water:4;Chocolate dust:1;Bucket of milk:1;Snape grass:1
BIOHAZARD|Gas mask:1
THE_KNIGHTS_SWORD|Redberry pie:1;Iron bar:2;Pickaxe:1
ERNEST_THE_CHICKEN|none
MONKS_FRIEND|Jug of water:1;Logs:1
FIGHT_ARENA|Coins:5
TREE_GNOME_VILLAGE|Logs:6
PRIEST_IN_PERIL|Rune essence:50
NATURE_SPIRIT|Silver sickle:1;Ghostspeak amulet:1
RFD_COOK|Eye of newt:1;Greenman's ale:1;Rotten tomato:1;Fruit blast:1;Ashes:1
RFD_DWARF|Bucket of milk:1;Pot of flour:1;Egg:1;Bowl of water:1;Coins:306;Gloves:1
FISHING_CONTEST|Spade:1;Coins:5;Fishing rod:1
A_PORCINE_OF_INTEREST|Rope:1
ANIMAL_MAGNETISM|Mithril axe:1;Iron bar:5;Ghostspeak amulet:1;Ecto-token:20;Hammer:1;Hard leather:1;Holy symbol:1;Polished buttons:1
MERLINS_CRYSTAL|Bread:1;Tinderbox:1
HOLY_GRAIL|Excalibur:1
DRAGON_SLAYER_I|Unfired bowl:1;Wizard's mind bomb:1;Lobster pot:1;Silk:1;Law rune:1;Air rune:1;Hammer:1;Steel nails:90;Plank:3;Coins:2000
LOST_CITY|Knife:1;Axe:1
WHAT_LIES_BELOW|Bowl:1;Chaos rune:15;Chaos talisman:1
THE_DIG_SITE|Pestle and mortar:1;Vial:1;Tinderbox:1;Cup of tea:1;Rope:2;Uncut opal:1
THE_GRAND_TREE|Coins:1000
GOBLIN_DIPLOMACY|Blue dye:1;Orange dye:1
RFD_GOBLINS|Bread:1;Orange slices:1;Blue dye:1;Spice:1;Fishing bait:1;Bucket of water:1;Charcoal:1
FAIRYTALE_I|Secateurs:1;Ghostspeak amulet:1;Dramen staff:1
BONE_VOYAGE|Vodka:2;Marrentill potion (unf):1
JUNGLE_POTION|none
THE_ASCENT_OF_ARCEUUS|none
SHILO_VILLAGE|Spade:1;Candle lantern or torch:1;Rope:1;Bronze wire:1;Chisel:1
ONE_SMALL_FAVOUR|Steel bar:4;Bronze bar:1;Iron bar:1;Guam leaf:2;Marrentill:1;Harralander:1;Hammer:1;Opal:2;Jade:2;Red topaz:2;Sapphire:2
MURDER_MYSTERY|Pot:1
KINGS_RANSOM|Granite:1;Black full helm:1;Black platebody:1;Black platelegs:1;Bronze med helm:1;Iron chainbody:1
THE_TOURIST_TRAP|Desert shirt:1;Desert robe:1;Desert boots:1;Hammer:1;Bronze bar:1;Feather:10;Shantay pass:1
TEMPLE_OF_IKOV|Yew bow or thrown weapon:1;Limpwurt root:20
DESERT_TREASURE_I|Shantay pass:10;Coins:650;Magic logs:12;Steel bar:6;Molten glass:6;Ashes:1;Charcoal:1;Blood rune:1;Bones:1;Silver bar:1;Garlic powder:1;Spice:1;Cake:1;Climbing boots:1;Facemask or Gas mask:1;Tinderbox:1;Lockpick:20
THE_FREMENNIK_TRIALS|Coins:5252;Tinderbox:1;Raw shark:1;Lyre:1
OBSERVATORY_QUEST|Plank:3;Bronze bar:1;Molten glass:1
DEMON_SLAYER|Bones:25;Coins:1
UNDERGROUND_PASS|Rope:1;Bow:1;Arrows:1;Spade:1
THE_GOLEM|Vial:1;Pestle and mortar:1;Papyrus:1;Soft clay:1
SHADOW_OF_THE_STORM|Black dye:1;Silver bar:1
GHOSTS_AHOY|Ecto-token:31;Coins:400;Ghostspeak amulet:1;Bucket of milk:1;Silk:1;Dye:3;Spade:1;Oak longbow:1;Knife:1;Needle:1;Thread:1;Bucket of slime:1;Nettle tea:1
MAKING_HISTORY|Spade:1;Sapphire amulet:1;Ghostspeak amulet:1
MOUNTAIN_DAUGHTER|Rope:1;Pickaxe:1;Axe:1;Plank:1;Staff or pole:1;Gloves:1
HAZEEL_CULT|none
CHILDREN_OF_THE_SUN|none
PRINCE_ALI_RESCUE|Soft clay:1;Ball of wool:3;Yellow dye:1;Redberries:1;Ashes:1;Pot of flour:1;Bronze bar:1;Pink skirt:1;Beer:3;Rope:1
ICTHLARINS_LITTLE_HELPER|Cat or kitten:1;Tinderbox:1;Willow logs:1;Bag of salt:1;Bucket of sap:1;Waterskin:1;Linen:1
ENTER_THE_ABYSS|none
TEMPLE_OF_THE_EYE|Bucket of water:1
CREATURE_OF_FENKENSTRAIN|Ghostspeak amulet:1;Silver bar:1;Bronze wire:3;Needle:1;Thread:5;Spade:1;Law rune:1
THE_DEPTHS_OF_DESPAIR|none
THE_QUEEN_OF_THIEVES|Stew:1
ENLIGHTENED_JOURNEY|Papyrus:3;Ball of wool:1;Potatoes(10):1;Empty sack:8;Unlit candle:1;Yellow dye:1;Red dye:1;Silk:10;Logs:10;Tinderbox:1;Willow branch:12
SHEEP_HERDER|Coins:100
BIG_CHOMPY_BIRD_HUNTING|Axe:1;Feather:100;Knife:1;Chisel:1
RFD_OGRE|Axe:1;Raw chompy:1;Iron spit:1;Tinderbox:1;Pickaxe:1;Ball of wool:1;Ogre bow:1;Ogre arrow:1
RFD_EVIL_DAVE|Cat or kitten:1;Stew:9
RFD_PIRATE|Raw cod:1;Pestle and mortar:1;Bread:1;Knife:1;Fishbowl:1;Needle:1;Bronze wire:3
RFD_GUIDE|Bucket of milk:1;Egg:1;Pot of flour:1;Cake tin:1
RFD_MONKEY|M'speak amulet:1;Karamjan monkey greegree:1;Gorilla greegree:1;Ninja monkey greegree:1;Zombie monkey greegree:1;Rope:1;Knife:1;Pestle and mortar:1
RFD_AMIK_VARZE|Bucket of milk:1;Pot of cream:1;Pot of cornflour:1;Vanilla pod:1;Dramen staff:1;Dramen branch:1;Pestle and mortar:1;Raw chicken:1
RFD_CULINAROMANCER|Ice gloves:1;Restore potion:1
SHIELD_OF_ARRAV|Coins:20
HEROES_QUEST|Smiths gloves (i):1;Harralander potion (unf):1;Pickaxe:1
TOWER_OF_LIFE|Hammer:1;Saw:1;Beer:1
CLOCK_TOWER|Jug of water:1
TRIBAL_TOTEM|none
WATCHTOWER|Coins:20;Gold bar:1;Tinderbox:1;Pickaxe:1;Dragon bones:1;Rope:1;Guam potion (unf):1
GETTING_AHEAD|Bear fur:1;Soft clay:1;Steel nails:6
PIRATES_TREASURE|Coins:60
SCORPION_CATCHER|none
THE_CORSAIR_CURSE|none
FAMILY_CREST|Shrimps:1;Salmon:1;Tuna:1;Bass:1;Swordfish:1;Pickaxe:1;Ruby:2;Ring mould:1;Necklace mould:1;Antipoison:1
THE_GARDEN_OF_DEATH|none
MONKEY_MADNESS_I|Gold bar:1;Ball of wool:1
THE_FORSAKEN_TOWER|none
HAUNTED_MINE|none
TALE_OF_THE_RIGHTEOUS|Pickaxe:1;Rope:1
SLEEPING_GIANTS|Oak logs:3;Wool:1;Steel nails:10;Hammer:1;Chisel:1;Bucket of water:1
TROLL_ROMANCE|Iron bar:1;Maple logs:1;Rope:1;Climbing boots:1;Wax:1
THE_LOST_TRIBE|Pickaxe:1
RECRUITMENT_DRIVE|none
A_KINGDOM_DIVIDED|Axe:1;Defence potion:1;Volcanic sulphur:1;Molten glass:1;Pickaxe:1;Chisel:1
DEATH_ON_THE_ISLE|none
WANTED|Coins:10000;Rune essence:20
TWILIGHTS_PROMISE|none
REGICIDE|Coal:9;Bow:1;Arrows:1;Rope:2;Spade:1;Pickaxe:1;Tinderbox:1;Strip of cloth:1;Pestle and mortar:1;Gloves:1
ROVING_ELVES|Spade:1;Rope:1
MOURNINGS_END_PART_I|Silk:2;Feather:1;Toad crunchies:1;Magic logs:1;Leather:1;Coal:9
MOURNINGS_END_PART_II|Mourner gear:1;Chisel:1;Death talisman:1;Rope:1
ETHICALLY_ACQUIRED_ANTIQUITIES|none
DADDYS_HOME|Plank:10;Bolt of cloth:5;Steel nails:16
LUNAR_DIPLOMACY|Tinderbox:1;Coins:1000;Pestle and mortar:1;Hammer:1;Needle:1;Thread:2;Axe:1;Pickaxe:1;Spade:1;Bullseye lantern:1;Elemental talisman (or air, water, earth and fire talismans):1;Dramen staff:1
IN_SEARCH_OF_THE_MYREQUE|Steel longsword:1;Steel sword:2;Steel mace:1;Steel warhammer:1;Steel dagger:1;Steel nails:225;Druid pouch:1;Mort myre fungus:1;Hammer:1;Plank:6;Coins:10
IN_AID_OF_THE_MYREQUE|Spade:1;Bucket:5;Pickaxe:1;Hammer:1;Plank:11;Steel nails:2;Swamp paste:1;Raw mackerel:10;Bronze axe:10;Tinderbox:4;Steel bar:2;Coal:1;Soft clay:1;Rope:1;Silver bar:1;Mithril bar:1;Sapphire:1;Cosmic rune:1;Water rune:1
THRONE_OF_MISCELLANIA|Iron bar:1;Gold ring:1;Coins:1875
ROYAL_TROUBLE|none
THE_HAND_IN_THE_SAND|Coins:150;Vial:1;White berries:1;Lantern lens:1;Earth rune:5
ZOGRE_FLESH_EATERS|none
RUM_DEAL|none
CABIN_FEVER|none
THE_EYES_OF_GLOUPHRIE|Bucket of sap:1;Mud rune:1;Maple logs:1;Oak logs:1;Hammer:1;Saw:1;Pestle and mortar:1
THE_SLUG_MENACE|Commorb:1;Swamp paste:1;Dead sea slug:1;Rune essence:5;Chisel:1;Elemental talisman (or air, water, earth and fire talismans):1;Mind talisman:1
BELOW_ICE_MOUNTAIN|Cooked meat:1;Bread:1;Knife:1;Beer:1
EADGARS_RUSE|Climbing boots:1;Vodka:1;Pineapple chunks:1;Logs:1;Grain:10;Raw chicken:5;Pestle and mortar:1;Ranarr potion (unf):1
GARDEN_OF_TRANQUILLITY|Ring of charos:1;Rake:1;Seed dibber:1;Spade:1;Secateurs:1;Watering can:1;Gardening trowel:1;Plant cure:2;Marigold seed:1;Cabbage seed:3;Onion seed:3;Hammer:1;Rune essence:1;Filled plant pot:1;Compost:2
A_SOULS_BANE|Rope:1
SHADOWS_OF_CUSTODIA|Willow longbow:4;Maple logs:4;Fishing rod:1;Hammer:1
MONKEY_MADNESS_II|Lemon:1;Grapes:1;Pestle and mortar:1;Logs:1;Hammer:1;Chisel:1;M'speak amulet:1;Monkey talisman:1;Ninja monkey greegree:1;Translation book:1
TAI_BWO_WANNAI_TRIO|Knife:1;Sliced banana:1;Small fishing net:1;Pestle and mortar:1;Logs:2;Iron spear:1;Agility potion(4):1;Jogre bones:1;Seaweed:1;Karamjan rum:1
BARBARIAN_TRAINING|Seed:1;Spade:1;Sapling:1;Axe:1;Bow:1;Oak logs:1;Tinderbox:1;Feather:1;Knife:1;Hammer:1;Metal bar:2;Logs:2;Attack potion:1;Roe:1
THE_FREMENNIK_ISLES|Raw tuna:1;Tin ore:1;Rope:9;Knife:1;Split log:8;Neitiznot shield:1;Yak-hide armour (top):1;Yak-hide armour (legs):1;Silly jester costume:1
PANDEMONIUM|Hammer:1;Saw:1
PRYING_TIMES|Hammer:1;Steel bar:1;Redberry pie:1;Captain's log:1
CURRENT_AFFAIRS|Charcoal:1;Coins:50
MA1|Knife:1
MA2|God staves:3;Air rune:1;Fire rune:1;Blood rune:1;Knife:1
SONG_OF_THE_ELVES|Steel full helm:1;Steel platebody:1;Steel platelegs:1;Red dye:1;Purple dye:1;Mourner gear:1;Gas mask:1;Silk:1;Runite bar:1;Limestone brick:8;Tinderbox:1;Rope:1;Nature rune:1;Irit leaf:1;Adamant chainbody:1;Wine of zamorak:1;Cabbage:1;Black dagger:1;Cadantine seed:1;Seed dibber:1;Vial of water:1;Pestle and mortar:1;Hammer:1;Saw:1;Pickaxe:1;Axe:1;Spade:1
DARKNESS_OF_HALLOWVALE|Steel nails:8;Plank:2;Hammer:1;Knife:1;Air rune:1;Law rune:1
DEVIOUS_MINDS|Mithril 2h sword:1;Bow string:1;Large pouch:1
COLD_WAR|Oak plank:10;Steel nails:10;Hammer:1;Spade:1;Steel bar:1;Plank:1;Silk:1;Raw cod:1;Swamp tar:1;Feather:5;Mahogany plank:1;Leather:1;Cowbells:1
MY_ARMS_BIG_ADVENTURE|Bucket:1;Ugthanki dung:3;Supercompost:7;Spade:1;Rake:1;Seed dibber:1;Plant cure:1;Climbing boots:1
SWAN_SONG|Mist rune:10;Lava rune:10;Blood rune:5;Airtight pot:1;Iron bar:5;Logs:1
EAGLES_PEAK|Yellow dye:1;Swamp tar:1;Coins:50
AT_FIRST_LIGHT|Needle:1
ENAKHRAS_LAMENT|Chisel:1;Bread:1;Tinderbox:1;Lit candle:1;Logs:1;Oak logs:1;Willow logs:1;Maple logs:1;Pickaxe:1
SPIRITS_OF_THE_ELID|Needle:1;Thread:2;Law rune:1;Air rune:1;Knife:1;Rope:1
A_RUFF_SITUATION|Needle:1;Thread:1;Fur:1;Grain:1
CRAB_QUEST|none
RIBBITING_TALE|none
TEARS_OF_GUTHIX|Sapphire lantern:1;Sapphire:1;Tinderbox:1;Chisel:1;Pickaxe:1;Rope:1
RAG_AND_BONE_MAN_I|Coins:8;Pot:8
THE_IDES_OF_MILK|none
TROUBLED_TORTUGANS|none
FALLEN_FROM_GRACE|none
FAIRYTALE_II|Dramen staff:1;Vial of water:1;Pestle and mortar:1
MEAT_AND_GREET|none
A_TAIL_OF_TWO_CATS|Cat or kitten:1;Catspeak amulet:1;Death rune:5;Chocolate cake:1;Logs:1;Tinderbox:1;Bucket of milk:1;Shears:1;Potato seed:4;Rake:1;Seed dibber:1;Vial of water:1;Druid's robe top:1;Druid's robe:1
DEFENDER_OF_VARROCK|Pickaxe:1
MUDFOOTS_BIG_ADVENTURE|none
A_SHELL_OF_A_FRIEND|none
SKIPPY_AND_THE_MOGRES|Bucket of water:1;Nettle tea:1;Hangover cure:1
DEATH_TO_THE_DORGESHUUN|none
GRIM_TALES|Tarromin potion (unf):2;Seed dibber:1;Watering can:1;Axe:1
MAKING_FRIENDS_WITH_MY_ARM|Saw:1;Bolt of cloth:1;Mahogany plank:5;Cadava berries:1
LAIR_OF_TARN_RAZORLOR|none
`;

/* General gear some quests ask you to bring (not counted as items) */
const QUEST_GEAR = {
  TREE_GNOME_VILLAGE:'Combat gear and food', TALE_OF_THE_RIGHTEOUS:'A ranged weapon, a melee weapon and runes',
  A_KINGDOM_DIVIDED:'Normal spellbook and fire spell runes', TWILIGHTS_PROMISE:'Gear for two combat styles, or a poisoned weapon',
  ZOGRE_FLESH_EATERS:'Combat gear', LUNAR_DIPLOMACY:'Combat gear', FALLEN_FROM_GRACE:'Raft or skiff, combat gear and food',
  ENAKHRAS_LAMENT:'Runes for Fire Bolt, Wind Bolt and Crumble Undead (or stronger)', SPIRITS_OF_THE_ELID:'Crush, stab and slash weapons, a light source',
  MA1:'Runes or a powered staff', A_SOULS_BANE:'A weapon', THE_LOST_TRIBE:'A light source', WANTED:'A light source',
  MONKEY_MADNESS_II:'A light source', DRAGON_SLAYER_I:'A magic or ranged weapon', IN_AID_OF_THE_MYREQUE:"Efaritay's aid or silver weaponry, food",
  TAI_BWO_WANNAI_TRIO:'Ranged or magic gear, or a halberd',
  DEATH_TO_THE_DORGESHUUN:'A closed light source (lantern), a weapon and food', GRIM_TALES:'Ranged or magic gear and high healing food',
  MAKING_FRIENDS_WITH_MY_ARM:'Melee or ranged gear', LAIR_OF_TARN_RAZORLOR:'Combat gear and food'
};

/* Tools: needed once, not per quest */
const TOOL_ITEMS = new Set(['Hammer','Pickaxe','Spade','Chisel','Knife','Tinderbox','Saw','Needle','Pestle and mortar','Axe','Rake',
  'Seed dibber','Secateurs','Watering can','Gardening trowel','Shears','Ghostspeak amulet','Dramen staff','Climbing boots','Gas mask',
  'Ice gloves','Lobster pot','Small fishing net','Fishing rod','Fly fishing rod','Barbarian rod',"M'speak amulet",'Catspeak amulet',
  'Bullseye lantern','Ring mould','Necklace mould','Cake tin','Iron spit','Glassblowing pipe','Bird snare','Butterfly net','Silver sickle',
  'Smiths gloves (i)','Mourner gear','Excalibur','Lyre','Candle lantern or torch','Sapphire lantern','Desert shirt','Desert robe','Desert boots',
  'Gloves','Leather gloves','Ring of charos','Lockpick','Fishbowl','Steel pickaxe','Steel axe']);
/* Ironman tool upgrade bought before the first Mining / Woodcutting work */
const STEEL_TOOL = {MINING:'Steel pickaxe', WOODCUTTING:'Steel axe'};
const TOOL_PRICE = {'Steel pickaxe':500, 'Steel axe':200};
/* Coin rewards from quests (OSRS Wiki), and the quick coin quests in the order they are used */
/* coin rewards (OSRS Wiki quest reward sections; Pirate's Treasure's casket holds 450) */
const COIN_REWARDS = {ERNEST_THE_CHICKEN:300, X_MARKS_THE_SPOT:200, DORICS_QUEST:180, SHEEP_SHEARER:60, PRINCE_ALI_RESCUE:700, SHEEP_HERDER:3100,
  HAZEEL_CULT:2000, THE_QUEEN_OF_THIEVES:2000, FIGHT_ARENA:1000, CLOCK_TOWER:500, MURDER_MYSTERY:2000, PIRATES_TREASURE:450,
  SHIELD_OF_ARRAV:600, A_PORCINE_OF_INTEREST:5000, RECRUITMENT_DRIVE:3000};
const COIN_QUESTS = ['ERNEST_THE_CHICKEN', 'X_MARKS_THE_SPOT', 'SHEEP_HERDER'];
/* Approximate shop prices for what an ironman buys (ACQUIRE from NPC shops); items not listed are
   counted as free */
const SHOP_PRICE = {'Air rune':5, 'Water rune':5, 'Earth rune':5, 'Fire rune':5, 'Mind rune':3, 'Chaos rune':90, 'Death rune':180,
  'Law rune':240, 'Nature rune':180, 'Cosmic rune':100, 'Blood rune':400, 'Feather':3, 'Rope':18, 'Silk':30, 'Shantay pass':5,
  'Desert shirt':40, 'Desert robe':40, 'Desert boots':20, 'Bronze med helm':24, 'Iron chainbody':210, 'Karamjan rum':30,
  'Lobster pot':20, 'Saw':13, 'Knife':6, 'Rake':6, 'Seed dibber':6, 'Secateurs':5, 'Watering can':8, 'Gardening trowel':12,
  'Plant cure':25, 'Cake tin':10, 'Steel nails':2, 'Bronze bar':9, 'Fishing rod':5, 'Small fishing net':5,
  /* molten glass: a bucket of sand and soda ash, 5 coins each at the charter ships; planks: the
     sawmill fee (OSRS Wiki), logs gathered */
  'Molten glass':10, 'Swamp paste':42, 'Plank':100, 'Raw shrimps':5, 'Raw herring':10,
  'Bread':12, 'Cake':50, 'Pot of flour':10, 'Cabbage':1, 'Onion':3, 'Lemon':2, 'Raw chicken':1, 'Stew':20, 'Papyrus':10,
  'Bag of salt':10, 'Empty sack':1, 'Seaweed':5, 'Compost':20, 'Raw cod':10, 'Raw sardine':10, 'Raw mackerel':15, 'Raw tuna':40,
  'Raw shark':170, 'Pink skirt':2, 'Fake beard':1, 'Kharidian headpiece':1, 'Bolt of cloth':650, 'Bronze axe':16, 'Steel longsword':500,
  'Steel mace':225, 'Steel warhammer':640, 'Steel dagger':125, 'Black dagger':240, 'Mithril 2h sword':2600, 'Black full helm':1372,
  'Black platebody':3840, 'Black platelegs':1920, 'Steel platebody':2000, 'Steel platelegs':1000, 'Cooked meat':4, 'Cup of tea':10,
  'Spice':230, 'Iron spear':91, 'Mithril axe':520, 'Steel full helm':715, 'Oak plank':250, 'Teak plank':500, 'Mahogany plank':1500,
  'Oak longbow':160, 'Willow longbow':320};
/* Stealing valuables (Civitas illa Fortis, 50 Thieving, Children of the Sun) is the ironman coin
   method: 45 Thieving XP and 55 coins per valuable (OSRS Wiki), so about 1.2 coins per XP. The backend
   uses it for plain SKILL:THIEVING tasks on ironmen from 50. */
const GP_PER_THIEVING_XP = 1.2;
/* Sailing coins: the backend's cargo tasks (Sailing 17-34) pay a port coin bag on 4 tasks in 5, sized by the
   task's XP (tiny 800-1,200 coins under 400 XP up to medium 2,400-3,600 for 1,000-2,499 XP; OSRS Wiki), about
   1.6 coins per Sailing XP. Sea charting and Barracuda Trials pay none. */
const GP_PER_SAILING_XP = 1.6, SAIL_GP_FROM = 17, SAIL_GP_TO = 34;
function sailingCoins(S, L){
  const from = Math.max(S.xp.SAILING, xpFor(SAIL_GP_FROM)), to = Math.min(xpFor(L), xpFor(SAIL_GP_TO));
  return to > from ? Math.round((to - from) * GP_PER_SAILING_XP) : 0;
}
/* Stealing valuables also drops blessed bone statuettes: 12/6,250 from the wardrobe, chest and jewellery
   case loot rolls, one roll per valuable (45 Thieving XP each), and a statuette breaks into 125 blessed
   bone shards (OSRS Wiki): 12/6,250 x 125 / 45 = about 0.0053 shards per Thieving XP, 3 to 4 statuettes
   an hour. Shards give 5 Prayer XP each with blessed wine (30+ Prayer, the Teomat): Thieving 50 to 60
   banks about 920 shards, about 4,600 Prayer XP (42 to 43). */
const SHARDS_PER_THIEVING_XP = 12 / 6250 * 125 / 45;
function valuablesShardsFor(S, target){
  if(!S.done.has('QUEST:CHILDREN_OF_THE_SUN')) return 0;
  const from = Math.max(S.xp.THIEVING, xpFor(50)), to = xpFor(Math.min(99, target));
  return to > from ? Math.floor((to - from) * SHARDS_PER_THIEVING_XP) : 0;
}
function valuablesShards(S, target){
  const n = valuablesShardsFor(S, target);
  if(!n) return 0;
  if(!S.items) S.items = {};
  S.items['blessed bone shards'] = (S.items['blessed bone shards'] || 0) + n;
  return n;
}
/* Food for combat quests: the bot eats swordfish, bought cooked at the Shrimp and Parrot in Brimhaven
   (104 coins each, only 2 in stock, so buying many means hopping worlds and paying a little more: about 105).
   25 to 30 swordfish comfortably cover an early list's fights (Witch's House, Tree Gnome Village, Fight
   Arena, The Grand Tree...): a batch of 30 (about 3,150 coins) is bought when the bank runs low, and each
   quest that fights eats about 5 of it. The coins come from coin quests, then Sailing port (cargo) tasks,
   then stealing valuables if the plan needs a lot (earnCoins). */
const FOOD_PER_FIGHT = 5, FOOD_BATCH = 30, FOOD_PRICE = 105;
const COMBAT_REQ = new Set(['ATTACK', 'STRENGTH', 'DEFENCE', 'RANGED', 'HITPOINTS', 'CB', 'ATTSTR']);
/* quests with a fight that their requirements don't show (Client of Kourend: the bot takes swordfish, so the
   first batch of food is bought right at the start of an ironman list) */
const FIGHT_QUESTS = new Set(['CLIENT_OF_KOUREND', 'WITCHS_HOUSE', 'DEMON_SLAYER', 'VAMPYRE_SLAYER', 'DRAGON_SLAYER_I', 'MONKEY_MADNESS_I', 'MONKEY_MADNESS_II',
  'THE_GRAND_TREE', 'LOST_CITY', 'MERLINS_CRYSTAL', 'HOLY_GRAIL', 'HEROES_QUEST', 'FAMILY_CREST', 'DESERT_TREASURE_I', 'HORROR_FROM_THE_DEEP',
  'THE_FREMENNIK_TRIALS', 'REGICIDE', 'UNDERGROUND_PASS', 'HAUNTED_MINE', 'RFD_CULINAROMANCER', 'RFD_EVIL_DAVE', 'RFD_MONKEY', 'RFD_AMIK_VARZE',
  'SONG_OF_THE_ELVES', 'MOURNINGS_END_PART_I', 'ROVING_ELVES', 'SHILO_VILLAGE', 'KINGS_RANSOM', 'GRIM_TALES', 'FAIRYTALE_I', 'NATURE_SPIRIT']);
/* quests whose combat requirement is only there to survive, with no fight to buy food for: Waterfall
   Quest is safe with the Hitpoints from Witch's House */
const NO_FOOD_QUESTS = new Set(['WATERFALL_QUEST']);
function fightsIn(e){
  if(!e || e.type !== 'QUEST' || NO_FOOD_QUESTS.has(e.id)) return false;
  if(FIGHT_QUESTS.has(e.id)) return true;
  if(/combat|food|weapon|melee|ranged|magic gear/i.test(QUEST_GEAR[e.id] || '')) return true;
  return [e.req, e.rec, e.ireq, e.irec].some(r => Object.keys(r || {}).some(k => COMBAT_REQ.has(k)));
}
const foodCost = e => fightsIn(e) ? FOOD_PER_FIGHT * FOOD_PRICE : 0;
const GP_WHY = 'Coins: ';
const UNLOCK_CHUNK_MIN = 30;
/* Stealing valuables (Children of the Sun, Thieving 1 to 50: hours of work) is unlocked only when the
   plan needs a lot of coins: a small shortfall (a few hundred or thousand coins) is not worth it, so the
   task where the coins run out gets a note instead */
const GP_UNLOCK_MIN = 50000;
const GP_SHORT_RE = / \(about [\d,]+ coins short by here[^)]*\)$/;
/* Coins from stealing valuables come in chunks of 30 to 60 minutes spread through the list (at most
   one per 90 minutes of other tasks) while the tasks coming up soon cost more than the bank holds, so the money is there before each purchase without one long Thieving block. A purchase that
   is still short gets just its shortfall right before it. */
const COIN_CHUNK_MIN = 30, COIN_CHUNK_MAX = 60, COIN_GAP_MIN = 90, COIN_AHEAD_TASKS = 40;   /* chunks earn for the costs of the next 40 tasks */
const THIEF_QUESTS = ['HAZEEL_CULT', 'PLAGUE_CITY', 'BIOHAZARD', 'THE_QUEEN_OF_THIEVES', 'TRIBAL_TOTEM'];   /* longest Thieving task on the way to 50 */
const COIN_WHY = 'Coin quest';
const COIN_WHY_OLD = 'Coins for steel tools';   /* lists saved before the label changed */
const isCoinWhy = w => (w || '').startsWith(COIN_WHY) || (w || '').startsWith(COIN_WHY_OLD);

const QUEST_ITEMS = {};
QUEST_ITEMS_RAW.trim().split('\n').forEach(line => {
  const [id, rest] = line.split('|');
  if(!rest || rest === 'none'){ QUEST_ITEMS[id] = []; return; }
  QUEST_ITEMS[id] = rest.split(';').map(part => {
    const i = part.lastIndexOf(':');
    return {name: part.slice(0, i).trim(), qty: parseInt(part.slice(i + 1), 10) || 1};
  });
});

/* Skilling supplies per training method, keyed "SKILL|method label".
   items: [name, XP per item, from level, to level] (level range optional)
   hourly: [name, amount per hour of training]
   tools: needed once */
const GLASS_XP = [[17.5, 1, 4], [19, 4, 12], [25, 12, 42], [42.5, 42, 46], [52.5, 46, 49], [55, 49, 87], [70, 87, 99]];
const SUPPLIES = {
  'PRAYER|Dragon bones at gilded altar': {items:[['Dragon bones', 252]]},
  'PRAYER|Blessed bone shards': {items:[['Blessed bone shards', 5], ['Jug of sunfire wine', 2000]]},
  'MAGIC|Enchant sapphire jewellery': {items:[['Cosmic rune', 17.5], ['Water rune', 17.5], ['Sapphire ring', 17.5]]},
  'MAGIC|Enchant emerald jewellery': {items:[['Cosmic rune', 37], ['Air rune', 37 / 3], ['Emerald ring', 37]]},
  'MAGIC|Enchant topaz jewellery': {items:[['Cosmic rune', 59], ['Fire rune', 59 / 5], ['Topaz bracelet', 59]]},
  'MAGIC|Tele-alching': {items:[['Nature rune', 120.5], ['Law rune', 120.5], ['Fire rune', 120.5 / 5], ['Air rune', 120.5 / 5], ['Rune arrow (to alch)', 120.5]]},
  'HERBLORE|Attack potions': {items:[['Guam leaf', 25], ['Eye of newt', 25], ['Vial of water', 25]]},
  'HERBLORE|Energy potions': {items:[['Harralander', 67.5], ['Chocolate dust', 67.5], ['Vial of water', 67.5]]},
  'HERBLORE|Prayer potions': {items:[['Ranarr weed', 87.5], ['Snape grass', 87.5], ['Vial of water', 87.5]]},
  'HERBLORE|Super energy potions': {items:[['Avantoe', 117.5], ['Mort myre fungus', 117.5], ['Vial of water', 117.5]]},
  'FISHING|Shrimps and anchovies': {tools:['Small fishing net']},
  'FISHING|Trout and salmon': {items:[['Feather', 60]], tools:['Fly fishing rod']},
  'FISHING|Barbarian fishing': {items:[['Feather', 65]], tools:['Barbarian rod']},
  'COOKING|Regular raw food': {items:[['Raw trout', 70, 15, 25], ['Raw shrimps', 30, 1, 15], ['Raw salmon', 90, 25, 99]]},
  'COOKING|Jugs of wine (GE)': {items:[['Grapes', 200], ['Jug of water', 200]]},
  'FIREMAKING|Normal logs': {items:[['Logs', 40]], tools:['Tinderbox']},
  'FIREMAKING|Oak logs': {items:[['Oak logs', 60]], tools:['Tinderbox']},
  'FIREMAKING|Willow logs': {items:[['Willow logs', 90]], tools:['Tinderbox']},
  'FIREMAKING|Maple and yew logs': {items:[['Maple logs', 135, 45, 60], ['Yew logs', 202.5, 60, 99]], tools:['Tinderbox']},
  'FIREMAKING|Wintertodt': {hourly:[['Food (Wintertodt)', 12]], tools:['Axe', 'Tinderbox', 'Hammer', 'Knife']},
  /* made: XP the gather itself gives per item (the backend makes molten glass at a furnace, 20 XP each) */
  /* glassblowing: the best item the level allows, XP a glass (beer glass, candle lantern, oil lamp, fishbowl,
     unpowered orb, lantern lens, light orb); making the glass gives 20 more */
  'CRAFTING|Glassblowing': {items:GLASS_XP.map(([x, a, b]) => ['Molten glass', x, a, b]), made:{'Molten glass':20}, tools:['Glassblowing pipe']},
  'CRAFTING|Cutting gems': {items:[['Uncut sapphire', 50, 20, 27], ['Uncut emerald', 67.5, 27, 34], ['Uncut ruby', 85, 34, 43], ['Uncut diamond', 107.5, 43, 99]], tools:['Chisel']},
  'FLETCHING|Headless arrows': {items:[['Arrow shaft', 1], ['Feather', 1]]},
  'FLETCHING|Stringing shortbows and longbows': {items:[['Longbow (u)', 10, 10, 20], ['Oak shortbow (u)', 16.5, 20, 25], ['Oak longbow (u)', 25, 25, 35],
    ['Willow shortbow (u)', 33.3, 35, 40], ['Willow longbow (u)', 41.5, 40, 50], ['Bow string', 30]]},
  'FLETCHING|Stringing maple, yew and magic bows': {items:[['Maple shortbow (u)', 50, 50, 55], ['Maple longbow (u)', 58.3, 55, 65], ['Yew shortbow (u)', 67.5, 65, 70],
    ['Yew longbow (u)', 75, 70, 80], ['Magic shortbow (u)', 83.3, 80, 85], ['Magic longbow (u)', 91.5, 85, 99], ['Bow string', 70]]},
  'RUNECRAFT|Air tiaras': {items:[['Tiara', 25], ['Air talisman', 25]]},
  'SMITHING|Anvil smithing (Varrock west)': {items:[['Bronze bar', 12.5, 1, 15], ['Iron bar', 25, 15, 30], ['Steel bar', 37.5, 30, 50],
    ['Mithril bar', 50, 50, 70], ['Adamantite bar', 62.5, 70, 85], ['Runite bar', 75, 85, 99]], tools:['Hammer']},
  "SMITHING|Giant's Foundry": {items:[['Metal bars (steel and mithril, approx.)', 250]], tools:['Hammer']},
  'SMITHING|Steel bars (Blast Furnace)': {items:[['Iron ore', 17.5], ['Coal', 17.5]], hourly:[['Coins (coffer and foreman)', 72000]], tools:['Ice gloves', 'Coal bag']},
  'SMITHING|Gold bars (Blast Furnace)': {items:[['Gold ore', 56.2]], hourly:[['Coins (coffer and foreman)', 72000]], tools:['Goldsmith gauntlets', 'Ice gloves']},
  'CONSTRUCTION|Mahogany Homes': {items:[['Plank', 35, 1, 20], ['Oak plank', 72, 20, 50], ['Teak plank', 108, 50, 70], ['Mahogany plank', 168, 70, 99], ['Steel bar', 2000, 20, 99]], tools:['Hammer', 'Saw']},
  'FARMING|Bagged plants': {items:[['Bagged plant 1', 31.5]], tools:['Rake', 'Spade']},
  'FARMING|Farm runs': {items:[['Seeds and compost (farm runs)', 2500]], tools:['Rake', 'Spade', 'Seed dibber', 'Secateurs']},
  'HUNTER|Crimson swifts (Isle of Souls)': {tools:['Bird snare']},
  'HUNTER|Copper longtails (Isle of Souls)': {tools:['Bird snare']},
  'HUNTER|Ruby harvest and bird snaring (Piscatoris)': {tools:['Bird snare', 'Butterfly net', 'Butterfly jar']},
  'SLAYER|Slayer tasks (point boosting)': {hourly:[['Food and potions (slayer)', 15]]},
  'SLAYER|Slayer tasks': {hourly:[['Food and potions (slayer)', 15]]},
  'SLAYER|Slayer tasks (burst, cannon)': {hourly:[['Cannonballs', 600], ['Food and potions (slayer)', 10]]},
  'THIEVING|Blackjacking': {hourly:[['Jug of wine', 60]], tools:['Blackjack']}
};
/* Gear upgrades worth buying as the plan reaches them */
const TOOL_UPGRADES = {
  WOODCUTTING:[[1,'Bronze axe'],[6,'Steel axe'],[11,'Black axe'],[21,'Mithril axe'],[31,'Adamant axe'],[41,'Rune axe'],[61,'Dragon axe']],
  MINING:[[1,'Bronze pickaxe'],[6,'Steel pickaxe'],[11,'Black pickaxe'],[21,'Mithril pickaxe'],[31,'Adamant pickaxe'],[41,'Rune pickaxe'],[61,'Dragon pickaxe']]
};

/* Unstrung bows (OSRS Wiki, Fletching): [name, Fletching level, XP to fletch, the same again to string] */
const FLETCH_BOWS = [['Longbow (u)',10,10], ['Oak shortbow (u)',20,16.5], ['Oak longbow (u)',25,25], ['Willow shortbow (u)',35,33.3],
  ['Willow longbow (u)',40,41.5], ['Maple shortbow (u)',50,50], ['Maple longbow (u)',55,58.3], ['Yew shortbow (u)',65,67.5],
  ['Yew longbow (u)',70,75], ['Magic shortbow (u)',80,83.3], ['Magic longbow (u)',85,91.5]];
const FLETCH_BOW_IDS = new Set(FLETCH_BOWS.map(b => b[0].toLowerCase()));
/* Quest items the backend's ACQUIRE task can gather on an ironman, with what the account
   needs to gather them itself: [requirements, prerequisite quests]. Supported sources per the
   backend: NPC shops, mining ores and gems (gems need Shilo Village), anvil smithing and bars,
   chopping, molten glass, herbs and potions, jewellery, leather, fletching, cooking shop fish. */
const ACQUIRE_ITEMS = (() => {
  const m = {};
  const add = (names, req, pre) => names.split('|').forEach(n => m[n] = {req:parseKV(req || ''), pre:keyList(pre || '')});
  /* NPC shops */
  add('Hammer|Chisel|Knife|Spade|Pickaxe|Axe|Saw|Needle|Thread|Pestle and mortar|Tinderbox|Rake|Seed dibber|Secateurs|Watering can|Gardening trowel|Shears|Fishing rod|Small fishing net|Lobster pot|Cake tin|Steel pickaxe|Steel axe');
  add('Bucket|Pot|Bowl|Vial|Vial of water|Bucket of water|Jug of water|Rope|Feather|Fishing bait|Eye of newt|Cheese|Silk|Unlit candle|Plant cure');
  add('Air rune|Water rune|Earth rune|Fire rune|Mind rune|Chaos rune|Death rune|Law rune|Nature rune|Cosmic rune|Blood rune');
  /* Greenman's ale is left out: the backend's ACQUIRE can't buy it (RFD: Another Cook's Quest needs one,
     it stays on the shopping list) */
  add("Beer|Asgarnian ale|Wizard's mind bomb|Vodka|Karamjan rum");
  add('Shantay pass|Desert shirt|Desert robe|Desert boots|Bronze med helm|Iron chainbody');
  /* swamp paste: shops (Khazard General Store 42, Seb's Shipyard Supplies 39, charter ship traders 75) */
  add('Swamp paste');
  /* strung bows: archery shops (Lowe's in Varrock, Brian's in Rimmington; OSRS Wiki): oak longbow 160,
     willow longbow 320, so no Fletching level or bow string is needed */
  add('Oak longbow|Willow longbow');
  /* other quest items NPC shops sell (OSRS Wiki shop tables; shops behind a late unlock left out) */
  add('Bread|Cake|Pot of flour|Cabbage|Onion|Lemon|Raw chicken|Stew|Papyrus|Bag of salt|Empty sack|Seaweed|Compost');
  add('Raw cod|Raw sardine|Raw mackerel|Raw tuna|Raw shark');   /* Frankie's Fishing Emporium */
  add('Pink skirt|Fake beard|Kharidian headpiece|Bolt of cloth');
  add('Bronze axe|Steel longsword|Steel mace|Steel warhammer|Steel dagger|Black dagger|Mithril 2h sword');
  add('Black full helm|Black platebody|Black platelegs|Steel platebody|Steel platelegs');
  add('Cooked meat', '', 'PLAGUE_CITY');   /* West Ardougne general store */
  add('Cup of tea|Spice|Iron spear|Mithril axe|Steel full helm', '', 'CHILDREN_OF_THE_SUN');   /* Varlamore shops */
  add('Potato seed|Onion seed|Cabbage seed|Marigold seed');
  /* Mining */
  add('Clay|Copper ore|Tin ore', 'MIN:1');
  add('Iron ore', 'MIN:15');
  add('Coal', 'MIN:30');
  add('Gold ore', 'MIN:40');
  add('Granite', 'MIN:45');
  add('Uncut opal', 'MIN:40', 'SHILO_VILLAGE');
  /* Smelting and anvil smithing */
  /* Bronze bars are bought (Shantay Pass shop: 8 coins, 10 in stock per world, +1% per bar bought):
     Smithing 1 to 15 at the anvil runs on them */
  add('Bronze bar');
  add('Iron bar', 'SMI:15,MIN:15');
  add('Silver bar', 'SMI:20,MIN:20');
  add('Steel bar', 'SMI:30,MIN:30');
  add('Gold bar', 'SMI:40,MIN:40');
  add('Mithril bar', 'SMI:50,MIN:55');
  /* Steel nails are bought from the Varrock sawmill operator (5.28): no Mining or Smithing needed */
  add('Steel nails');
  /* Woodcutting */
  add('Logs', 'WC:1'); add('Oak logs', 'WC:15'); add('Willow logs', 'WC:30');
  add('Maple logs', 'WC:45'); add('Yew logs', 'WC:60'); add('Magic logs', 'WC:75'); add('Redwood logs', 'WC:90');
  /* Crafting */
  add('Molten glass');
  /* leather: not sold, and the backend crafts leather items but doesn't tan hides (NOT_BUYABLE) */
  add('Gold ring', 'CRA:5,SMI:40,MIN:40');
  add('Holy symbol', 'CRA:16,SMI:20,MIN:20');
  add('Sapphire amulet', 'CRA:24,SMI:40,MIN:40');
  /* bow strings: the bot picks flax but can't spin it (NOT_BUYABLE) */
  /* Herblore (cleaning herbs and mixing) */
  add('Guam leaf|Guam potion (unf)|Attack potion', 'HER:3', 'DRUIDIC_RITUAL');
  add('Marrentill|Marrentill potion (unf)|Antipoison', 'HER:5', 'DRUIDIC_RITUAL');
  add('Harralander|Harralander potion (unf)', 'HER:21', 'DRUIDIC_RITUAL');
  add('Restore potion', 'HER:22', 'DRUIDIC_RITUAL');
  add('Ranarr potion (unf)|Defence potion', 'HER:30', 'DRUIDIC_RITUAL');
  add('Agility potion(4)', 'HER:34', 'DRUIDIC_RITUAL');
  /* Fletching */
  /* fletched from logs the backend chops (ironman Fletching below 20 Vale Totems). Not arrow shafts:
     SKILL:FLETCHING makes its own, and an ACQUIRE for them doesn't work (NOT_BUYABLE) */
  FLETCH_BOWS.forEach(([n, l]) => add(n, 'FLE:' + l));
  /* Cooking: the backend cooks raw fish only if it can buy them, and its fish shop (Frankie's Fishing
     Emporium, Port Piscarilius) has shrimps, tuna, bass and swordfish but no trout or salmon (Death
     Plateau's cooked trout stopped it): those two are left to the quest (NOT_BUYABLE) */
  add('Shrimps', 'COO:1'); add('Tuna', 'COO:30'); add('Bass', 'COO:43'); add('Swordfish', 'COO:45');
  add('Raw shrimps|Raw herring');   /* Frankie's Fishing Emporium (raw cod, sardine and others are listed with the shop items) */
  return m;
})();
/* Quest items the backend's ACQUIRE can't get (checked against its supported activities and the OSRS Wiki
   shop tables): it stops on them, so no gather is made (the quest task gets them itself), and an ACQUIRE
   for one already in a list is flagged. Backend item name (lowercase) -> why. */
const NOT_BUYABLE = {
  'trout':"raw trout isn't sold where the bot buys raw fish to cook, and cooked trout is only sold in the Warriors' Guild and Prifddinas",
  'salmon':"raw salmon isn't sold where the bot buys raw fish to cook",
  'leather':"no shop sells it and the bot doesn't tan hides",
  'hard leather':"no shop sells it and the bot doesn't tan hides",
  'bow string':"the bot can pick flax but can't spin it, and no shop it can reach sells bow strings",
  'arrow shaft':"an ACQUIRE for arrow shafts doesn't work: SKILL:FLETCHING makes its own from banked logs on the way to 10"
};
/* The quest item lists use the wiki's wording; the backend needs the exact in-game item name.
   Generic tools become the bronze tool (skipped when a steel one is already owned), and potions
   become the 3-dose potion that Herblore makes. Checked against the full OSRS item list. */
const ACQUIRE_AS = {
  'Pickaxe':'Bronze pickaxe', 'Axe':'Bronze axe', 'Unlit candle':'Candle', 'Granite':'Granite (5kg)', 'Cooked trout':'Trout',
  'Attack potion':'Attack potion(3)', 'Antipoison':'Antipoison(3)', 'Restore potion':'Restore potion(3)',
  'Defence potion':'Defence potion(3)', 'Agility potion(4)':'Agility potion(3)',
  /* lists saved while gathers said Feathers (v1.76): the item is Feather */
  'Feathers':'Feather'
};
/* a generic tool counts as owned once this better version is */
const GENERIC_TOOL = {'Pickaxe':'Steel pickaxe', 'Axe':'Steel axe'};
const cleanName = name => name.replace(/['\u2019]/g, '').trim().replace(/\s+/g, ' ');
/* Backend item name format: exact item name, apostrophes dropped, spaces kept (Axeman's folly -> Axemans folly) */
function acquireName(name){ return cleanName(ACQUIRE_AS[name] || name); }
/* Lists saved before the item names were fixed: rewrite e.g. ACQUIRE:Pickaxe,1-1 to ACQUIRE:Bronze pickaxe,1-1 */
function fixAcquireRaw(raw){
  if(!/^ACQUIRE:/i.test(raw)) return raw;
  return raw.slice(0, 8) + raw.slice(8).split('&').map(part => {
    const i = part.indexOf(',');
    const n = (i < 0 ? part : part.slice(0, i)).trim();
    const old = Object.keys(ACQUIRE_AS).find(k => cleanName(k).toLowerCase() === n.toLowerCase());
    return old ? acquireName(old) + (i < 0 ? '' : part.slice(i)) : part;
  }).join('&');
}
/* Magic logs come from Wintertodt reward carts with only 50 Woodcutting (10-20 per logs roll),
   25 levels before an ironman could chop them. Ironmen take Wintertodt to 75 Firemaking (a quest
   cape requirement anyway), which should give enough reward rolls for the logs. */
ACQUIRE_ITEMS['Magic logs'].wt = {req:parseKV('WC:50,FM:75'), label:'Wintertodt to 75 Firemaking'};
function meetsReq(req, S){ for(const [s, v] of Object.entries(req)) if(lvl(S, s) < v) return false; return true; }
/* Use Wintertodt for this item instead of chopping? */
function viaWintertodt(name, S, o){
  const d = ACQUIRE_ITEMS[name];
  return !!(d && d.wt && !meetsReq(d.req, S));
}
function canAcquire(name, S){
  const d = ACQUIRE_ITEMS[name];
  if(!d) return false;
  for(const [s, v] of Object.entries(d.req)) if(lvl(S, s) < v) return false;
  return d.pre.every(k => S.done.has(k));
}
/* What an ACQUIRE task can't gather yet at state S: [{item, needs}] (oak logs below 15 Woodcutting) */
function acquireBlocked(raw, S){
  const out = [];
  raw.slice(8).split('&').forEach(part => {
    const n = part.replace(/,.*$/, '').trim().toLowerCase();
    if(NOT_BUYABLE[n]){ out.push({item:part.replace(/,.*$/, '').trim(), never:NOT_BUYABLE[n]}); return; }
    const key = Object.keys(ACQUIRE_ITEMS).find(k => acquireName(k).toLowerCase() === n);
    if(!key) return;
    const d = ACQUIRE_ITEMS[key];
    const lv = Object.entries(d.req).filter(([sk, v]) => lvl(S, sk) < v).map(([sk, v]) => `${v} ${SKILL_LABEL(sk)}`);
    const q = d.pre.filter(k => !S.done.has(k)).map(k => DB[k] ? DB[k].name : k);
    if(lv.length || q.length) out.push({item:acquireName(key), needs:lv.concat(q).join(', ')});
  });
  return out;
}
const ACQUIRE_WHY = 'Gather for ';
const BIRDHOUSE_SEEDS = 'ACQUIRE:Potato seed,40-400&Hammerstone seed,40-400&Onion seed,40-400';
/* items per inventory when training uses them: the tool takes a slot (27 logs + tinderbox), cooking
   needs none, two-item recipes use half */
const INV_UNIT = {FIREMAKING:27, SMITHING:27, CRAFTING:27, MAGIC:27, COOKING:28, HERBLORE:14, FLETCHING:14};
/* XP an ironman earns gathering an item itself: [skill, XP each] */
const GATHER_XP = {
  'Logs':['WOODCUTTING',25], 'Oak logs':['WOODCUTTING',37.5], 'Willow logs':['WOODCUTTING',67.5], 'Maple logs':['WOODCUTTING',100],
  'Yew logs':['WOODCUTTING',175], 'Magic logs':['WOODCUTTING',250], 'Redwood logs':['WOODCUTTING',380],
  'Clay':['MINING',5], 'Copper ore':['MINING',17.5], 'Tin ore':['MINING',17.5], 'Iron ore':['MINING',35], 'Coal':['MINING',50],
  'Gold ore':['MINING',65], 'Granite':['MINING',50],
  'Iron bar':['SMITHING',12.5], 'Silver bar':['SMITHING',13.7], 'Steel bar':['SMITHING',17.5],
  'Gold bar':['SMITHING',22.5], 'Mithril bar':['SMITHING',30],
  /* the backend makes molten glass from sand and soda ash at a furnace (it is sold in no shop), and
     glassblows items from banked molten glass */
  /* fletched by the backend's ACQUIRE: arrow shafts 5 XP a log (15 shafts), unstrung bows */
  'Arrow shaft':['FLETCHING',1 / 3], ...Object.fromEntries(FLETCH_BOWS.map(([n, , x]) => [n, ['FLETCHING', x]])),
  'Bow string':['CRAFTING',15],   /* flax spun on a spinning wheel */
  'Molten glass':['CRAFTING',20], 'Empty oil lamp':['CRAFTING',25], 'Empty fishbowl':['CRAFTING',42.5],
  'Unpowered orb':['CRAFTING',52.5], 'Lantern lens':['CRAFTING',55], 'Empty light orb':['CRAFTING',70],
  /* cooked fish: the backend buys the raw fish from a shop and cooks it (XP per fish that comes out cooked) */
  'Shrimps':['COOKING',30], 'Sardine':['COOKING',40], 'Herring':['COOKING',50], 'Mackerel':['COOKING',60], 'Cod':['COOKING',75],
  'Tuna':['COOKING',100], 'Bass':['COOKING',130], 'Swordfish':['COOKING',140]
};
/* Ironman Cooking 1 to 35 (then the Mess hall): raw fish bought at Frankie's Fishing Emporium (Port
   Piscarilius, OSRS Wiki) with ACQUIRE, then cooked with SKILL:COOKING:<level>:BANK (cooks the raw food in
   the bank, stops at the level): [raw name, XP, Cooking from, to, price, stop-burn level on a fire].
   The best fish the level allows: sardine, herring from 5, mackerel from 10, cod from 18 (75 XP for 10
   coins). Each stage buys enough for its level with a cautious burn rate plus 10% spare, so its cook never
   runs out (and restocks) before the level; spares are cooked by the next stage. Prices rise 1% per fish
   bought: about 15% on average with world hops. */
const COOK_FISH = [['Raw sardine', 40, 1, 5, 10, 38], ['Raw herring', 50, 5, 10, 10, 41], ['Raw mackerel', 60, 10, 18, 15, 45], ['Raw cod', 75, 18, 35, 10, 51]];
const COOK_FISH_IDS = new Set(COOK_FISH.map(f => f[0].toLowerCase()));
const COOK_TOP = 35, FISH_PRICE_RISE = 1.15;
/* share of fish cooked (not burnt) at a level: about half at the fish's level, all at its stop-burn level */
const cookSuccess = (l, from, stop) => Math.max(0.45, Math.min(1, 0.45 + 0.55 * (l - from) / Math.max(1, stop - from)));
/* Ironman Crafting past 20: the best glass item to blow per level band [item, XP, from, to] (OSRS Wiki).
   Vials (33) are left out: quests gather vials too. */
const GLASS_TIERS = [['Empty oil lamp', 25, 20, 42], ['Empty fishbowl', 42.5, 42, 46], ['Unpowered orb', 52.5, 46, 49],
  ['Lantern lens', 55, 49, 87], ['Empty light orb', 70, 87, 99]];
const GLASS_IDS = new Set(GLASS_TIERS.map(g => g[0].toLowerCase()));
const GLASS_WHY = 'Crafting (glassblowing): ';
/* earlier builds' unstrung-longbow gathers for Fletching 10-20 (now logs and a Fletching task): dropped */
const UNSTRUNG_WHY = 'Fletching (unstrung bows): ';
/* minutes an ACQUIRE task takes, for the gathers that are training: about 1,500 molten glass made and
   1,750 items blown an hour */
function acquireMinutes(S, raw){
  let t = 0;
  raw.slice(8).split('&').forEach(part => {
    const m = part.match(/^(.*),\s*(\d+)\s*(?:-\s*(\d+))?$/);
    if(!m) return;
    const id = m[1].trim().toLowerCase(), min = parseInt(m[2], 10) || 0, max = Math.max(min, parseInt(m[3] || m[2], 10) || 0);
    const have = (S.items || {})[id] || 0;
    if(have >= min) return;
    if(id === 'molten glass') t += (max - have) / 1500 * 60;
    else if(GLASS_IDS.has(id)) t += (max - have) / 1750 * 60;
    else if(COOK_FISH_IDS.has(id)) t += (max - have) / 2000 * 60;   /* buying (cooking is the Cooking task's time) */
    /* chopping the logs and fletching them: about 4,000 arrow shafts or 250 unstrung bows an hour */
    else if(id === 'arrow shaft') t += (max - have) / 4000 * 60;
    else if(FLETCH_BOW_IDS.has(id)) t += (max - have) / 250 * 60;
  });
  return t;
}
/* Motherlode Mine: every pay-dirt becomes one ore, rolled by Mining level from the best ore down
   (OSRS Wiki pay-dirt chart: [ore, level, low, high, bonus XP]); coal when every roll fails.
   Each pay-dirt gives 60 XP plus the ore's bonus XP. */
const MLM_ORES = [['Runite ore',85,-20,5,75], ['Adamantite ore',70,-90,50,45], ['Mithril ore',55,-19,90,30], ['Gold ore',40,-40,126,15]];
function mlmYield(l){
  const ores = {};
  let rest = 1, bonus = 0;
  for(const [n, req, lo, hi, bx] of MLM_ORES){
    if(l < req) continue;
    const p = Math.max(0, Math.min(1, (1 + Math.floor(lo * (99 - l) / 98 + hi * (l - 1) / 98 + 0.5)) / 256));
    const q = rest * p;
    ores[n] = q; bonus += q * bx; rest -= q;
  }
  ores.Coal = rest; bonus += rest * 15;
  return {ores, xp:60 + bonus};
}
/* Ores Motherlode Mine training to `target` puts in the bank */
function mlmOres(S, target){
  if(!S.items) S.items = {};
  const from = S.xp.MINING, to = xpFor(target), add = {};
  for(let l = lvlOf(from); l < target; l++){
    const gain = Math.min(to, XP[l + 1]) - Math.max(from, XP[l]);
    if(gain <= 0) continue;
    const y = mlmYield(l), dirt = gain / y.xp;
    for(const [n, f] of Object.entries(y.ores)) add[n] = (add[n] || 0) + dirt * f;
  }
  for(const [n, q] of Object.entries(add)){ const id = n.toLowerCase(); S.items[id] = (S.items[id] || 0) + Math.floor(q); }
}
/* Apply an ACQUIRE:Item,min-max(&...) task the way the backend runs it: it only triggers when the
   bank holds less than min, then gathers up to max. Stock is tracked so XP is only counted for what
   is actually gathered. */
function acquireXp(S, raw){
  if(!S.items) S.items = {};
  raw.slice(8).split('&').forEach(part => {
    const m = part.match(/^(.*),\s*(\d+)\s*(?:-\s*(\d+))?$/);
    if(!m) return;
    const id = m[1].trim().toLowerCase();
    const min = parseInt(m[2], 10) || 0, max = Math.max(min, parseInt(m[3] || m[2], 10) || 0);
    const have = S.items[id] || 0;
    if(have >= min) return;   /* enough banked: the task does nothing */
    S.items[id] = max;
    const name = Object.keys(GATHER_XP).find(k => acquireName(k).toLowerCase() === id);
    if(!name) return;
    const [s, x] = GATHER_XP[name];
    S.xp[s] += (max - have) * x;
    /* glassblown items use up banked molten glass */
    if(GLASS_IDS.has(id)) S.items['molten glass'] = Math.max(0, (S.items['molten glass'] || 0) - (max - have));
  });
}
/* A quest uses up its items (tools are kept) */
function consumeQuestItems(S, entry){
  if(!S.items) return;
  for(const it of (QUEST_ITEMS[entry.id] || [])){
    if(it.name === 'Coins' || TOOL_ITEMS.has(it.name)) continue;
    const id = acquireName(it.name).toLowerCase();
    if(S.items[id]) S.items[id] = Math.max(0, S.items[id] - it.qty);
  }
}
/* Training a skill that uses supplies uses up banked ones: gain / XP-each of them. Items worth the
   same XP each are used together (herb + secondary + vial); otherwise the best go first (willow logs
   before leftover oak logs), the way the bot picks them. */
let CONSUMES = null;
function consumesMap(){
  if(!CONSUMES){
    CONSUMES = {};
    const put = (sk, n, x) => { const m = CONSUMES[sk] = CONSUMES[sk] || {}; const id = acquireName(n).toLowerCase(); m[id] = Math.max(m[id] || 0, x); };
    for(const [k, def] of Object.entries(SUPPLIES)) (def.items || []).forEach(([n, per]) => put(k.split('|')[0], n, per));
    FM_LOGS.forEach(l => put('FIREMAKING', l[0], l[3]));
    put('FLETCHING', 'Logs', 10);   /* Fletching 10-20: longbows (u) from logs */
  }
  return CONSUMES;
}
function consumesItem(skill, id){ const m = consumesMap()[skill]; return !!(m && m[id]); }
function consumeTraining(S, skill, gain){
  if(!S.items || !(gain > 0)) return;
  /* ironman Prayer uses up the banked blessed bone shards first (5 XP each): before, the shards were never
     used up, so 68,000 shards (about Prayer 59) looked like enough for :SHARDS tasks all the way to 85 */
  if(skill === 'PRAYER' && S.items['blessed bone shards'] > 0){
    const use = Math.min(S.items['blessed bone shards'], Math.ceil(gain / 5));
    S.items['blessed bone shards'] -= use;
    gain -= use * 5;
    if(gain <= 0) return;
  }
  /* ironman Herblore uses banked herbs: XP per herb by the potion made at each level */
  if(skill === 'HERBLORE' && S.items.herbs){
    let xp = S.xp.HERBLORE, left = gain;
    while(left > 0 && S.items.herbs > 0){
      const l = lvlOf(xp), m = METHODS.HERBLORE.find(x => x.stock && x.from <= l && l < x.to);
      if(!m) break;
      const step = Math.min(left, XP[Math.min(99, l + 1)] - xp || left);
      S.items.herbs = Math.max(0, S.items.herbs - step / m.stockPer);
      xp += step; left -= step;
    }
  }
  const m = Object.assign({}, consumesMap()[skill] || {});
  /* Crafting blows banked molten glass: the best glass item for each level, XP a glass by GLASS_XP */
  if(skill === 'CRAFTING' && S.items['molten glass'] > 0){
    let xp = S.xp.CRAFTING, left = gain;
    while(left > 0 && S.items['molten glass'] > 0){
      const l = lvlOf(xp), g = GLASS_XP.find(([, a, b]) => a <= l && l < b) || GLASS_XP[GLASS_XP.length - 1];
      const step = Math.min(left, (XP[Math.min(99, l + 1)] - xp) || left);
      S.items['molten glass'] = Math.max(0, S.items['molten glass'] - step / g[0]);
      xp += step; left -= step;
    }
    S.items['molten glass'] = Math.floor(S.items['molten glass'] + 1e-9);   /* whole glasses */
    gain = left;
    delete m['molten glass'];
  }
  /* an item is only used with the rest of its recipe in the bank (jugs of water make wine only with grapes) */
  for(const [k, def] of Object.entries(SUPPLIES)){
    if(k.split('|')[0] !== skill || (def.items || []).length < 2) continue;
    const ids = def.items.map(([n]) => acquireName(n).toLowerCase());
    if(ids.some(id => !(S.items[id] > 0))) ids.forEach(id => { if(m[id] && !Object.entries(SUPPLIES).some(([k2, d2]) => k2 !== k && k2.split('|')[0] === skill && (d2.items || []).length === 1 && acquireName(d2.items[0][0]).toLowerCase() === id)) delete m[id]; });
  }
  /* Firemaking can only burn the logs its level allows (oak logs from 15) */
  if(skill === 'FIREMAKING') FM_LOGS.forEach(([n, fl]) => { if(fl > lvl(S, 'FIREMAKING')) delete m[n.toLowerCase()]; });
  /* Fletching by level: headless arrows to 10 (a feather per XP, a log per 15 feathers, counted at the
     sizes gathered so nothing later relies on leftovers), longbows (u) from logs 10-20 (a log per 10 XP),
     stringing bows past 20 (the rest, below) */
  if(skill === 'FLETCHING'){
    const x0 = S.xp.FLETCHING, part = (a, b) => Math.max(0, Math.min(x0 + gain, b) - Math.max(x0, a));
    const use = (id, n) => { if(n > 0 && S.items[id]) S.items[id] = Math.max(0, S.items[id] - Math.ceil(n - 1e-9)); };
    const shafts = part(0, XP[10]), bows = part(XP[10], XP[20]);
    use('feather', shafts); use('logs', shafts / 15 + bows / 10);
    ['arrow shaft', 'feather', 'logs'].forEach(id => delete m[id]);
    gain = part(XP[20], Infinity);
  }
  /* gold bars give 56.2 XP only with goldsmith gauntlets (Family Crest) */
  if(skill === 'SMITHING' && m['gold ore'] && !S.done.has('QUEST:FAMILY_CREST')) m['gold ore'] = 22.5;
  const groups = new Map();
  Object.keys(S.items).filter(id => m[id] && S.items[id] > 0).forEach(id => { const x = m[id]; groups.set(x, (groups.get(x) || []).concat([id])); });
  let left = gain;
  for(const x of [...groups.keys()].sort((a, b) => b - a)){
    if(left <= 0) break;
    const ids = groups.get(x);
    const use = Math.min(Math.ceil(left / x), ...ids.map(id => S.items[id]));
    ids.forEach(id => { S.items[id] -= use; });
    left -= use * x;
  }
}
/* Firemaking logs: [name, Firemaking level, Woodcutting level, Firemaking XP each] */
const FM_LOGS = [['Logs',1,1,40], ['Oak logs',15,15,60], ['Willow logs',30,30,90], ['Maple logs',45,45,135], ['Yew logs',60,60,202.5], ['Magic logs',75,75,303.8]];
/* Vale Totems logs (OSRS Wiki, Vale Totems): [name, Fletching level, Woodcutting level, Fletching XP per log].
   A totem takes 5 logs of one kind (1 to build it, 4 bows to decorate it): oak 254.8 XP a totem, willow
   634.4, maple 1,007.2, yew 1,635.2, magic 3,103.6, redwood 3,787.2. The backend uses the best banked logs
   the level allows (then chops more), so ironmen gather them first. Normal logs can't be used. */
const VALE_LOGS = [['Oak logs',20,15,51], ['Willow logs',35,30,126.9], ['Maple logs',50,45,201.4], ['Yew logs',65,60,327], ['Magic logs',80,75,620.7], ['Redwood logs',90,90,757.4]];
const LOG_NAMES = new Set(FM_LOGS.concat(VALE_LOGS).map(l => l[0]));
/* the logs a training task burns or fletches: Firemaking (SKILL task) or Vale Totems */
const logTable = p => p.methodId === 'VALE' ? VALE_LOGS : p.kind === 'SKILL' && p.skill === 'FIREMAKING' ? FM_LOGS : null;
/* the log used at level l with Woodcutting wc: the best one both allow (Vale Totems below 20 Fletching: oak) */
function logAt(logs, l, wc){
  const ok = logs.filter(([, fl, wl]) => fl <= l && wl <= wc).pop();
  if(ok) return ok;
  return logs === VALE_LOGS && wc >= logs[0][2] ? logs[0] : null;
}
/* Vale Totems uses banked logs up, the best the Fletching level allows first */
function consumeVale(S, target){
  if(!S.items) return;
  let xp = S.xp.FLETCHING;
  const goal = xpFor(target), used = {};
  const left$ = id => (S.items[id] || 0) - (used[id] || 0);
  while(xp < goal){
    const l = lvlOf(xp), hi = Math.min(goal, XP[Math.min(99, l + 1)] || goal);
    let left = Math.max(1, hi - xp);
    const usable = VALE_LOGS.filter(([n, fl]) => (fl <= l || n === VALE_LOGS[0][0]) && left$(n.toLowerCase()) > 0).reverse();
    for(const [n, , , x] of usable){
      if(left <= 0) break;
      const id = n.toLowerCase(), use = Math.min(left$(id), left / x);
      used[id] = (used[id] || 0) + use; left -= use * x;
    }
    xp = hi;
  }
  for(const [id, u] of Object.entries(used)) S.items[id] = Math.max(0, S.items[id] - Math.ceil(u - 1e-9));
}
/* Supplies an ironman gathers for a plain SKILL training task: [{name, qty}].
   Firemaking uses the best log the account can both burn and chop at each point, crediting the
   Woodcutting XP from chopping as it goes. Other skills use the method's supplies that ACQUIRE can gather. */
function trainingSupplies(S, p, o, bridge, all){
  const T = cloneState(S);
  const startXp = T.xp[p.skill];
  if(xpFor(p.level) <= startXp) return [];
  const need = new Map(), madeXp = new Set();
  const add = (n, q) => need.set(n, (need.get(n) || 0) + q);
  const logs = logTable(p);
  for(let l = lvlOf(startXp); l < p.level; l++){
    const lo = Math.max(startXp, XP[l]), hi = XP[l + 1];
    if(hi <= lo) continue;
    const gain = hi - lo;
    const m = logs === VALE_LOGS ? null : bestMethod(p.skill, l, T, o, !!all, true);   /* costs (all): quest unlocks may be re-added later */
    if(logs !== VALE_LOGS && (!m || !m.gp)) continue;   /* gp-free methods need nothing gathered */
    if(p.skill === 'FLETCHING' && p.kind === 'SKILL'){
      /* below 10 the task cuts arrow shafts from banked logs and feathers them into headless arrows
         (SKILL:FLETCHING:10; an ACQUIRE for the shafts themselves doesn't work). It stops when the feathers
         run out (4 to 9 on one account, 7 logs still banked), so the feathers are sized at one per XP
         (the shafts' own XP left over as margin) and the logs at one per 15 feathers (15 shafts a log),
         chopped first with their Woodcutting XP; 10-20 the task fletches chopped logs into longbows (u), 10 XP a log (no bow
         strings); past 20 stringing: the best unstrung bow the level allows, fletched by ACQUIRE (its XP)
         and strung by the task (the same XP again), one bow string each */
      if(l < 10){ add('Feather', gain); add('Logs', gain / 15); T.xp.WOODCUTTING += gain / 15 * GATHER_XP.Logs[1]; }
      else if(l < 20){ add('Logs', gain / 10); T.xp.WOODCUTTING += gain / 10 * GATHER_XP.Logs[1]; }
      else { const b = FLETCH_BOWS.filter(([, fl]) => fl <= l).pop(), n = gain / (2 * b[2]); add(b[0], n); add('Bow string', n); madeXp.add(b[0]); }
      continue;
    }
    if(logs){
      /* logs: the best the level and Woodcutting allow, chopped as it goes (Woodcutting XP) */
      const log = logAt(logs, l, lvl(T, 'WOODCUTTING'));
      if(!log) continue;
      const q = gain / log[3];
      add(log[0], q);
      T.xp.WOODCUTTING += q * GATHER_XP[log[0]][1];
      continue;
    }
    const def = SUPPLIES[p.skill + '|' + m.label];
    if(!def) continue;
    (def.items || []).forEach(([n, per, a, b]) => {
      if(a !== undefined && !(l >= a && l < (b || 99))) return;
      const made = (def.made || {})[n] || 0;
      if(made) madeXp.add(n);
      if(all || canAcquire(n, T)) add(n, gain / (per + made));
    });
  }
  /* Firemaking reaching a better log's level: if Woodcutting is still short of chopping it, chop a
     few extra of the current log so the next task can switch straight away (logs to 15 Woodcutting
     for oaks at 15, not normal logs up to 30). Only when more Firemaking training follows. */
  let br = null;
  if(logs && bridge){
    const wc = lvl(T, 'WOODCUTTING');
    const cur = logs.filter(([, fl, wl]) => fl < p.level && wl <= wc).pop();
    const next = logs.filter(([, fl]) => fl <= p.level).pop();
    if(cur && next && next !== cur && next[2] > wc && need.has(cur[0])){
      const extra = Math.ceil((xpFor(next[2]) - T.xp.WOODCUTTING) / GATHER_XP[cur[0]][1]);
      add(cur[0], extra);
      br = {name:cur[0], extra, wc:next[2], log:next[0]};
    }
  }
  return [...need.entries()].map(([name, q]) => ({name, qty:Math.ceil(q), made:madeXp.has(name), bridge:br && br.name === name ? br : null})).filter(x => x.qty > 0);
}
/* Skill levels an ironman still needs to gather this quest's items itself (ACQUIRE), e.g. 15 Mining
   for Doric's Quest's iron ore. Items behind an unfinished quest (gems need Shilo Village) are left
   to the quest. If the training would take longer than o.gatherMaxMin (default 5h), nothing is
   returned and the quest handles its own items. */
function gatherNeeds(e, S, o){
  if(!o.gatherReqs || !e || e.type !== 'QUEST' || S.done.has(e.key)) return [];
  const need = {}, item = {};
  let viaWt = false;
  for(const it of (QUEST_ITEMS[e.id] || [])){
    const d = ACQUIRE_ITEMS[it.name];
    if(!d || !d.pre.every(k => S.done.has(k))) continue;
    /* ironmen: herbs and potions come from herb runs, so a gather that needs Herblore never pulls
       Herblore training forward before the runs are going (Herblore is trained late on banked herbs) */
    if(o.mode === 'iron' && d.req.HERBLORE && !(S.bg && S.bg['REPEATING:HERB_RUNS'])) continue;
    const wt = viaWintertodt(it.name, S, o);
    let req = wt ? d.wt.req : d.req;
    /* Wintertodt route: get 50 Woodcutting first so every game after it can roll magic logs */
    if(wt && lvl(S, 'WOODCUTTING') < (d.wt.req.WOODCUTTING || 0)) req = {WOODCUTTING:d.wt.req.WOODCUTTING};
    for(const [s, v] of Object.entries(req)) if(lvl(S, s) < v && v > (need[s] || 0)){
      need[s] = v; item[s] = wt ? `${it.name} (${d.wt.label})` : it.name; if(wt) viaWt = true;
    }
  }
  if(o.defPure) delete need.DEFENCE;
  const skills = Object.keys(need);
  if(!skills.length) return [];
  let t = 0;
  for(const s of skills){ const m = reqTrainMinutes(S, s, need[s], o); if(!isFinite(m)) return []; t += m; }
  /* the Wintertodt route is wanted anyway (quest cape Firemaking), so it is not capped */
  if(!viaWt && t > (o.gatherMaxMin || 300)) return [];
  return skills.map(s => ({t:'skill', skill:s, need:need[s], have:lvl(S, s), gather:item[s]}));
}
/* Ironman: put an ACQUIRE task for each gatherable quest item right before its quest.
   min = max = the amount the quest needs, so the bot only gathers what is missing.
   Tools are gathered once. Runs again from scratch each time (earlier auto tasks are removed). */
function addAcquires(list, start, o){
  let birdSeeds = false;
  /* ironman glassblowing tasks go back to the Crafting task they were made from, and are made again */
  const seenGlass = new Set();
  list = list.flatMap(t => {
    if(!t.glass) return [t];
    if(seenGlass.has(t.glass.id)) return [];
    seenGlass.add(t.glass.id);
    return [{raw:t.glass.raw, why:t.glass.why}];
  });
  const base = list.filter(t => !((t.raw.toUpperCase().startsWith('ACQUIRE:') || t.raw.toUpperCase().startsWith('MINIGAME:WINTERTODT:')) && (t.why || '').startsWith(ACQUIRE_WHY))
    && !(t.why || '').startsWith(GP_WHY) && !(t.why || '').startsWith(UNSTRUNG_WHY));
  if(o.mode !== 'iron') return base;
  const S = cloneState(start);
  const out = [];
  /* the coin balance as each task went in (for mergeGather: a gather moved earlier must be affordable there) */
  const balAt = [];
  out.push = (...a) => { a.forEach(() => balAt.push(coins)); return Array.prototype.push.apply(out, a); };
  const gotTool = new Set();
  const userAcq = new Set(base.filter(t => t.raw.toUpperCase().startsWith('ACQUIRE:')).map(t => t.raw.toUpperCase()));
  let wtWithWc = false;
  /* ironman plan that trains Cooking: 1-35 is done before any raw quest food is bought (see cookEarly) */
  const cookPlanned = o.mode === 'iron' && base.some(t => { const q = parseRaw(t.raw); return q.kind === 'SKILL' && q.skill === 'COOKING' && q.mod !== 'BANK' && q.level > lvl(start, 'COOKING'); });
  /* early Cooking goes only as far as the plan needs (35 at most): RFD: Another Cook's Quest's 10 Cooking
     is not worth 470 cod to 35 */
  const cookTo = Math.min(COOK_TOP, Math.max(0, ...base.map(t => { const q = parseRaw(t.raw); return q.kind === 'SKILL' && q.skill === 'COOKING' && q.mod !== 'BANK' ? q.level : 0; })));
  let cookEarlyDone = false;   /* Wintertodt already played at 50+ Woodcutting (reward carts can give magic logs) */
  /* ---- Coins and steel tools ----
     Steel tools are the best value upgrade for an ironman (usable at 6). Coins are tracked through the
     list: a fresh account starts with 25, the iron starter leaves plenty, quests pay their rewards.
     When a tool is due and coins are short, quick coin quests go first: Ernest the Chicken (300, Draynor)
     and X Marks the Spot (200, Lumbridge), then Sheep Herder (3,100, needs 100 coins up front). */
  let coins = o.startCoins === undefined ? 25 : o.startCoins;
  const coinKeys = new Set(base.filter(t => isCoinWhy(t.why)).map(t => parseRaw(t.raw).key));
  /* the same item for the next few quests in the list, so one gathering trip covers them; stops at
     training that would use the item up. Kept to the next LATER_QUESTS quests so an early account is
     not sent to buy or gather for the whole quest list at once. */
  const LATER_QUESTS = 10;
  const laterNeed = (name, from) => {
    const id = acquireName(name).toLowerCase();
    const seenQ = new Set();
    let n = 0;
    for(let j = from; j < base.length; j++){
      const q = parseRaw(base[j].raw);
      if(q.kind === 'SKILL' && q.skill && consumesItem(q.skill, id) && !(q.skill === 'FLETCHING' && id === 'logs' && !(q.level > 10))) break;   /* Fletching to 10 uses no logs */
      if(q.methodId === 'VALE' && VALE_LOGS.some(l => l[0].toLowerCase() === id)) break;
      if(q.kind !== 'QUEST' || !q.entry || S.done.has(q.key) || seenQ.has(q.key)) continue;
      if(seenQ.size >= LATER_QUESTS) break;
      seenQ.add(q.key);
      for(const it of (QUEST_ITEMS[q.entry.id] || [])) if(it.name === name) n += it.qty;
    }
    return n;
  };
  let pos = 0;   /* index in base of the task being placed */
  const stock = name => (S.items || {})[acquireName(name).toLowerCase()] || 0;
  /* the minimum each gather keeps banked (its ACQUIRE fires again below it): quests and training only
     count on what is banked above it */
  const kept = {};
  const spare = name => stock(name) - (kept[acquireName(name).toLowerCase()] || 0);
  const questGather = (p, prefix) => {
    for(const it of (QUEST_ITEMS[p.entry.id] || [])){
      if(it.name === 'Coins') continue;
      if(!canAcquire(it.name, S)){
        /* Magic logs below 75 Woodcutting: a Wintertodt session right before the quest */
        if(viaWintertodt(it.name, S, o) && !wtWithWc && lvl(S, 'WOODCUTTING') >= 50 && lvl(S, 'FIREMAKING') >= 50 && lvl(S, 'FIREMAKING') < 99){
          const cur = lvl(S, 'FIREMAKING');
          let target = cur + 1;
          while(target < 99 && trainMinutes(S, 'FIREMAKING', target, o, 'WT') < 50) target++;
          const raw = `MINIGAME:WINTERTODT:${target}`;
          out.push({raw, why:`${ACQUIRE_WHY}${p.entry.name}: ${it.qty} ${it.name} from Wintertodt rewards (needs 50 Woodcutting, drops are random)`});
          applyTask(S, parseRaw(raw));
          wtWithWc = true;
        }
        continue;
      }
      const tool = TOOL_ITEMS.has(it.name);
      if(tool && (gotTool.has(it.name) || gotTool.has(GENERIC_TOOL[it.name]))) continue;
      /* raw food for a quest: Cooking 1-35 (cooking the bank) comes first, so it never cooks this */
      if(/^Raw /.test(it.name)) cookEarly();
      const q = tool ? 1 : it.qty;
      if(!tool && spare(it.name) >= q) continue;   /* stocked by an earlier gather (above what it keeps) */
      const later = tool ? 0 : laterNeed(it.name, pos + 1);
      /* min sits just above what is banked, so the task fires now and never again: max leaves exactly
         min in the bank once the quests have used theirs */
      const min = tool ? 1 : stock(it.name) + 1, max = tool ? 1 : min + q + later;
      const raw = `ACQUIRE:${acquireName(it.name)},${min}-${max}`;
      if(userAcq.has(raw.toUpperCase())) continue;
      const price = (SHOP_PRICE[it.name] || 0) * (tool ? 1 : max - stock(it.name));
      if(price > coins) earnCoins(price, `${it.name.toLowerCase()} for ${p.entry.name}`);
      coins -= price;
      /* raw food stays right before its quest (never in the gather-everything-first block, which comes
         before the Cooking that cooks the bank) */
      pushGather(raw, `${ACQUIRE_WHY}${p.entry.name}${tool ? '' : `: ${q} needed${later ? `, ${later} more for later quests` : ''}, ${min} kept so it does not trigger again`}`, /^Raw /.test(it.name) ? null : {name:it.name, tool});
      if(tool) gotTool.add(it.name);
    }
  };
  /* Doing a quest: pay its coin costs, gather its items, collect its coin reward */
  let foodLeft = 0;   /* swordfish left from the last batch bought */
  const busy = new Set();   /* quests being placed right now: never started again from inside */
  const doQuest = (t, p) => {
    if(busy.has(p.key) || S.done.has(p.key)) return;
    busy.add(p.key);
    const cost = (QUEST_ITEMS[p.entry.id] || []).filter(it => it.name === 'Coins').reduce((a, it) => a + it.qty, 0)
      + (QUEST_ITEMS[p.entry.id] || []).filter(it => SHOP_PRICE[it.name] && !canAcquire(it.name, S)).reduce((a, it) => a + SHOP_PRICE[it.name] * it.qty, 0);
    /* swordfish: a batch of 30 when what is left won't cover this fight */
    const fights = fightsIn(p.entry);
    const food = fights && foodLeft < FOOD_PER_FIGHT ? FOOD_BATCH * FOOD_PRICE : 0;
    questGather(p);
    /* a quest that costs nothing never sends the plan off to make money (even if earlier costs left the
       balance below zero) */
    if(cost + food > 0 && cost + food > coins){
      const what = [cost ? `${cost.toLocaleString()} coins` : '', food ? 'food' : ''].filter(Boolean).join(' and ');
      earnCoins(cost + food, what ? `${p.entry.name} (${what})` : `food and coins for the quests ahead`);
    }
    out.push(t);
    applyTask(S, p);
    coins += (COIN_REWARDS[p.entry.id] || 0) - cost - food;
    if(food) foodLeft += FOOD_BATCH;
    if(fights) foodLeft = Math.max(0, foodLeft - FOOD_PER_FIGHT);
    busy.delete(p.key);
  };
  const valuablesOn = () => S.done.has('QUEST:CHILDREN_OF_THE_SUN') && lvl(S, 'THIEVING') >= 50;
  /* quests added here come after the lamps were assigned: give them the same defaults (fixed choice,
     otherwise Prayer on an ironman) */
  const lampFor = key => {
    const e = DB[key];
    if(!e || !e.lamps || !e.lamps.length) return key;
    const f = fixedLampSkill(e, o, S);
    return f ? lampRaw(e, f) : key;
  };
  let earning = false;
  const earnCoins = (need, reason) => {
    if(earning) return;
    earning = true;
    try { earnCoinsNow(need, reason); } finally { earning = false; }
  };
  const earnCoinsNow = (need, reason) => {
    for(const id of COIN_QUESTS){
      if(coins >= need) return;
      const key = 'QUEST:' + id;
      if(S.done.has(key) || busy.has(key) || o.defPure && pureBlocked(key, S)) continue;
      const cost = (QUEST_ITEMS[id] || []).filter(it => it.name === 'Coins').reduce((a, it) => a + it.qty, 0);
      if(coins < cost) continue;
      coinKeys.add(key);
      const raw = lampFor(key);
      doQuest({raw, why:`${COIN_WHY}: ${COIN_REWARDS[id].toLocaleString()} coin reward for ${reason || 'steel tools'}`}, parseRaw(raw));
    }
    /* before stealing valuables is unlocked: Sailing cargo tasks (17-34), if the account is in that range */
    if(coins < need && reason && !valuablesOn()) sailCoinTask(need, reason);
    /* then stealing valuables: just enough Thieving XP to cover the shortfall (+10%) */
    if(coins < need && reason) finishUnlock();
    if(coins >= need || !reason || !valuablesOn() || lvl(S, 'THIEVING') >= 99) return;
    /* just this shortfall (+10%), stretched to a normal chunk while the rest of the plan needs more */
    const xpFor$ = c => S.xp.THIEVING + c / GP_PER_THIEVING_XP;
    const lvAt = xp => { let L = lvlOf(xp); if(XP[L] < xp) L++; return Math.min(99, Math.max(lvl(S, 'THIEVING') + 1, L)); };
    let L = lvAt(xpFor$((need - coins) * 1.1));
    /* before the rogue outfit only what is needed right now (50 to 51 already pays about 12,000): the rest
       of the stealing waits for the outfit's faster rate */
    if(!rogueWanted() || !valuablesOn()){ const want = coinsAhead(pos) - coins; L = chunkEnd(L, want); }
    coinTask(L, reason);
  };
  /* coins the next COIN_AHEAD_TASKS tasks spend (quest costs and shop items, food) from task `from` on */
  const coinsAhead = from => base.slice(from, from + COIN_AHEAD_TASKS).reduce((a, t, k) => { const q = parseRaw(t.raw);
    return a + (q.kind === 'QUEST' && q.entry && !S.done.has(q.key) ? questCost(q.entry.id) + foodCost(q.entry) : 0)
      + (q.kind === 'SKILL' && sim0.states[from + k] ? supplyCoins(sim0.states[from + k], q) : 0); }, 0);
  const gpAt = L => Math.round((xpFor(L) - Math.max(S.xp.THIEVING, XP[50])) * GP_PER_THIEVING_XP);
  /* stretch a chunk to at least COIN_CHUNK_MIN, then on while more is wanted, up to COIN_CHUNK_MAX */
  const chunkEnd = (L, want) => {
    const mins = l => trainMinutes(S, 'THIEVING', l, o);
    while(L < 99 && mins(L + 1) <= COIN_CHUNK_MAX && (mins(L) < COIN_CHUNK_MIN || gpAt(L) < want * 1.1)) L++;
    return L;
  };
  /* Sailing port (cargo) tasks for coins: just enough Sailing XP for the shortfall (+10%), up to 34. Below 17
     the same task charts the sea first (17 Sailing is about 11 minutes); Pandemonium unlocks Sailing */
  const sailCoinTask = (need, reason) => {
    const cur = lvl(S, 'SAILING');
    if(cur >= SAIL_GP_TO || o.defPure && pureBlocked('QUEST:PANDEMONIUM', S)) return;
    if(!S.done.has('QUEST:PANDEMONIUM')){
      if(busy.has('QUEST:PANDEMONIUM') || !DB['QUEST:PANDEMONIUM']) return;
      coinKeys.add('QUEST:PANDEMONIUM');
      doQuest({raw:'QUEST:PANDEMONIUM', why:`${GP_WHY}Pandemonium unlocks Sailing, whose port tasks pay coins for ${reason}`}, parseRaw('QUEST:PANDEMONIUM'));
      if(!S.done.has('QUEST:PANDEMONIUM')) return;
    }
    let L = Math.max(cur, SAIL_GP_FROM) + 1;
    while(L < SAIL_GP_TO && sailingCoins(S, L) < (need - coins) * 1.1) L++;
    const got = sailingCoins(S, L);
    if(!got) return;
    const raw = `SKILL:SAILING:${L}`;
    out.push({raw, why:`${GP_WHY}Sailing cargo tasks for ${reason} (port coin bags, about ${got.toLocaleString()} coins)`});
    applyTask(S, parseRaw(raw));
    coins += got;
    sinceCoin = 0;
  };
  let sinceCoin = 0;   /* minutes of other tasks since the last coin chunk */
  const coinTask = (L, reason) => {
    const raw = `SKILL:THIEVING:${L}`;
    const got = gpAt(L), sh = valuablesShardsFor(S, L);
    out.push({raw, why:`${GP_WHY}stealing valuables in Varlamore for ${reason} (about ${got.toLocaleString()} coins${sh ? `, plus about ${sh} blessed bone shards for Prayer` : ''})`});
    applyTask(S, parseRaw(raw));
    coins += got;
    sinceCoin = 0;
  };
  /* The rogue outfit (50 Agility, 50 Thieving) doubles the house keys, so stealing valuables earns about
     15% more an hour: right after the unlock, Agility goes to 50 in short chunks between tasks, then the
     outfit, and only then the ahead-of-time coin chunks (coins needed right away still come first) */
  const OUTFIT = 'MILESTONE:ROGUES_OUTFIT';
  let rogueOk = false;   /* set once the plan's coin needs are known (below) */
  const rogueWanted = () => rogueOk && !S.done.has(OUTFIT) && !!DB[OUTFIT];
  const rogueChunk = () => {
    if(!rogueWanted() || !valuablesOn() || earning) return false;
    const cur = lvl(S, 'AGILITY');
    /* "Quest past Canifis rooftop": Agility is trained only to 40 here; 40 to 50 (Canifis rooftop, a closely
       watched course) comes from quests, and the outfit waits until then */
    const top = o.skipCanifis ? 40 : 50;
    if(cur < 50 && cur >= top) return false;
    if(cur < 50){
      let b = cur + 1;
      while(b < top && trainMinutes(S, 'AGILITY', b + 1, o) <= UNLOCK_CHUNK_MIN) b++;
      const raw = `SKILL:AGILITY:${b}`;
      out.push({raw, why:`${GP_WHY}Agility ${b} toward 50 for the rogue outfit (double house keys: stealing valuables earns more)`});
      applyTask(S, parseRaw(raw));
      return true;
    }
    coinKeys.add(OUTFIT);
    out.push({raw:OUTFIT, why:`${GP_WHY}rogue outfit before stealing valuables for coins (double house keys)`});
    applyTask(S, parseRaw(OUTFIT));
    return true;
  };
  /* a short coin chunk between tasks, ahead of time, while the rest of the plan costs more than the bank */
  /* Big costs further ahead (planks for Construction): earn at a pace the chunks can keep up with.
     With at most COIN_CHUNK_MAX minutes of stealing per COIN_GAP_MIN of other tasks, a chunk is due
     now when some later point's costs could not be made in the plan time left before it. */
  const paceWant = () => {
    const rate = (() => { const m = bestMethod('THIEVING', lvl(S, 'THIEVING'), S, o); return m ? methRate(m, o) * GP_PER_THIEVING_XP / 60 : 0; })();
    if(!rate) return 0;
    const duty = COIN_CHUNK_MAX / (COIN_CHUNK_MAX + COIN_GAP_MIN);
    let cost = 0, time = 0, worst = 0;
    for(let j = pos + 1; j < base.length && j < pos + 400; j++){
      const q = parseRaw(base[j].raw), Sj = sim0.states[j];
      if(q.kind === 'QUEST' && q.entry && !S.done.has(q.key)) cost += questCost(q.entry.id) + foodCost(q.entry);
      if(q.kind === 'SKILL' && Sj) cost += supplyCoins(Sj, q);
      const need = cost - coins;
      if(need > 0 && need > rate * duty * time * 0.8) worst = Math.max(worst, need);
      time += sim0.rows[j] ? sim0.rows[j].minutes || 0 : 0;
    }
    return worst;
  };
  const coinChunk = () => {
    if(rogueChunk()) return;
    if(earning || sinceCoin < COIN_GAP_MIN || !valuablesOn() || lvl(S, 'THIEVING') >= 99) return;
    const want = Math.max(coinsAhead(pos + 1) - coins, paceWant());
    if(want <= 0) return;
    let L = lvl(S, 'THIEVING') + 1;
    L = chunkEnd(L, want);
    coinTask(L, `the costs ahead (about ${want.toLocaleString()} coins still to make)`);
  };
  const placed = (p, mins) => { sinceCoin += mins; };
  /* Does the plan need more coins than the account has and the quests pay? Then stealing valuables
     is unlocked early (Children of the Sun, 50 Thieving), right after the starter / opening route. */
  const questCost = id => (QUEST_ITEMS[id] || []).reduce((a, it) => a + (it.name === 'Coins' ? it.qty : (SHOP_PRICE[it.name] || 0) * (TOOL_ITEMS.has(it.name) ? 1 : it.qty)), 0);
  let income = coins, spend = 0;
  const steelFor = new Set();
  const sim0 = simulate(base, start, o);
  base.forEach((t, bi) => {
    const p = parseRaw(t.raw);
    if(p.kind === 'SKILL' && p.skill && p.level) spend += supplyCoins(sim0.states[bi], p);
    if(p.kind === 'STARTER' && !start.done.has('IRON_STARTER_PART1')) income += 50000;
    if(p.kind === 'SKILL' && p.skill === 'SAILING' && p.level) income += sailingCoins(sim0.states[bi], p.level);
    if(p.kind === 'QUEST' && p.entry && !start.done.has(p.key)){ income += COIN_REWARDS[p.entry.id] || 0; spend += questCost(p.entry.id) + foodCost(p.entry); }
    if(p.skill && STEEL_TOOL[p.skill] && (p.kind === 'SKILL' || p.kind === 'ACTIVITY')) steelFor.add(p.skill);
  });
  steelFor.forEach(sk => spend += TOOL_PRICE[STEEL_TOOL[sk]]);
  /* coin quests not in the list yet can be pulled in before any thieving */
  const inBase = new Set(base.map(t => parseRaw(t.raw).key));
  COIN_QUESTS.forEach(id => { const k = 'QUEST:' + id; if(!start.done.has(k) && !inBase.has(k)) income += COIN_REWARDS[id] - questCost(id); });
  /* and Sailing port tasks up to 34 (about 28,000 coins from 17), before stealing valuables is worth unlocking */
  const sailListed = base.reduce((a, t, bi) => { const q = parseRaw(t.raw); return a + (q.kind === 'SKILL' && q.skill === 'SAILING' && q.level ? sailingCoins(sim0.states[bi], q.level) : 0); }, 0);
  income += Math.max(0, sailingCoins(start, SAIL_GP_TO) - sailListed);
  const short = spend - income;
  const needGp = short > GP_UNLOCK_MIN;
  /* the outfit pays when the plan reaches 50 Agility anyway, or when it needs enough coins that the
     faster stealing (about 14% less time) makes up for half the Agility training */
  if(needGp && o.mode === 'iron'){
    /* (by the plan's requirements, not its Agility tasks: those can be dropped once the outfit's own
       Agility chunks cover them) */
    const agiFree = lvl(sim0.end, 'AGILITY') >= 50 || base.some(t => { const q = parseRaw(t.raw); const r = q.entry && mergedReqs(q.entry, o).AGILITY; return r && !r.rec && r.v >= 50; });
    const stealMins = (spend - income) / (62000 * GP_PER_THIEVING_XP) * 60;
    const agiMins = trainMinutes(start, 'AGILITY', 50, o);
    rogueOk = agiFree || (isFinite(agiMins) && stealMins * 0.14 >= agiMins * 0.5);
  }
  /* a pass that already chose the outfit keeps it (later passes drop the plan's own Agility tasks
     that its chunks made redundant) */
  if(o.mode === 'iron' && list.some(t => (t.why || '').startsWith(GP_WHY) && /rogue outfit/.test(t.why || ''))) rogueOk = true;
  let floorAt = 0;
  /* money comes first: right after the ironman starter / hardcore opener, before the combat route,
     whose quests already need food */
  base.forEach((t, i) => { if(t.hc || parseRaw(t.raw).kind === 'STARTER') floorAt = i + 1; });
  let unlocked = false;
  const unlockValuables = () => {
    unlocked = true;
    const why = `unlock stealing valuables early: the plan needs about ${(spend - income).toLocaleString()} coins more than the account has and quests pay`;
    if(!S.done.has('QUEST:CHILDREN_OF_THE_SUN')){
      coinKeys.add('QUEST:CHILDREN_OF_THE_SUN');
      doQuest({raw:'QUEST:CHILDREN_OF_THE_SUN', why:`${GP_WHY}Children of the Sun, ${why}`}, parseRaw('QUEST:CHILDREN_OF_THE_SUN'));
    }
    /* fruit stalls (25+) need Client of Kourend; without it 25 to 50 is all cake stall */
    if(!S.done.has('QUEST:CLIENT_OF_KOUREND') && lvl(S, 'THIEVING') < 50){
      for(const id of ['X_MARKS_THE_SPOT', 'CLIENT_OF_KOUREND']){
        const k = 'QUEST:' + id;
        if(S.done.has(k)) continue;
        coinKeys.add(k);
        const raw = lampFor(k);
        doQuest({raw, why:`${GP_WHY}${DB[k].name}${id === 'CLIENT_OF_KOUREND' ? ' unlocks fruit stalls for Thieving 25 to 50' : ', needed for Client of Kourend'}`}, parseRaw(raw));
      }
    }
    unlockWhy = why;
    unlockChunk();
  };
  /* The Thieving to 50 comes in short chunks (about half an hour each, split at the cake stall (5) and
     fruit stalls (25)), one after each following task rather than all at once. Whatever is left is
     done right before coins from stealing valuables are first needed. */
  let unlockWhy = '';
  /* easy quests that give Thieving XP come before any Thieving training, as soon as the account can
     do them (Plague City only to open Biohazard) */
  const thiefQuests = () => {
    if(!o.questXp) return;
    for(const id of THIEF_QUESTS){
      const k = 'QUEST:' + id, e = DB[k];
      if(!e || S.done.has(k) || busy.has(k) || (o.defPure && pureBlocked(k, S))) continue;
      if(id === 'PLAGUE_CITY' && S.done.has('QUEST:BIOHAZARD')) continue;
      if(e.pre.some(q => !S.done.has(q)) || missingReqs(e, S, o).some(m => !m.rec)) continue;
      coinKeys.add(k);
      const raw = lampFor(k);
      doQuest({raw, why:`${GP_WHY}${e.name}: ${id === 'PLAGUE_CITY' ? 'opens Biohazard (Thieving XP)' : 'Thieving XP from a quest before training it'}`}, parseRaw(raw));
    }
  };
  const unlockChunk = () => {
    if(!unlockWhy || lvl(S, 'THIEVING') >= 50) return false;
    thiefQuests();
    if(lvl(S, 'THIEVING') >= 50) return false;
    const cur = lvl(S, 'THIEVING');
    /* stop where a Thieving quest opens up (Queen of Thieves 20, Tribal Totem 21), so it comes next */
    const opens = THIEF_QUESTS.map(id => DB['QUEST:' + id]).filter(e => e && !S.done.has(e.key)).map(e => e.req.THIEVING || 0);
    const stop = [5, 25, 50, ...opens].filter(m => m > cur).sort((a, b) => a - b)[0];
    let b = cur + 1;
    while(b < stop && trainMinutes(S, 'THIEVING', b + 1, o) <= UNLOCK_CHUNK_MIN) b++;
    const raw = `SKILL:THIEVING:${b}`;
    out.push({raw, why:`${GP_WHY}Thieving ${b} toward 50 for stealing valuables (${unlockWhy})`});
    applyTask(S, parseRaw(raw));
    return true;
  };
  /* Finishing the unlock all at once (coins are needed before it is done) would put the Thieving
     chunks back to back: a quest from later in the list goes between them when it is ready now, needs
     no coins or food and its items can be gathered (its later copy is then skipped) */
  const fillerQuest = () => {
    for(let j = pos + 1; j < base.length; j++){
      const t = base[j], q = parseRaw(t.raw);
      if(t.hc || q.kind !== 'QUEST' || !q.entry || S.done.has(q.key) || busy.has(q.key)) continue;
      const e = q.entry;
      if(foodCost(e) || questCost(e.id) > coins || e.pre.some(k => !S.done.has(k))) continue;
      if(missingReqs(e, S, o).some(m => !m.rec) || (o.defPure && pureBlocked(q.key, S))) continue;
      if((QUEST_ITEMS[e.id] || []).some(it => it.name !== 'Coins' && !canAcquire(it.name, S))) continue;
      coinKeys.add(q.key);
      doQuest({raw:t.raw, why:t.why}, q);
      return true;
    }
    return false;
  };
  const finishUnlock = () => { for(let g = 0; g < 40 && unlockChunk(); g++) if(lvl(S, 'THIEVING') < 50) fillerQuest(); };
  const ensureSteel = skill => {
    const tool = STEEL_TOOL[skill];
    if(!tool || gotTool.has(tool)) return;
    gotTool.add(tool);
    if(userAcq.has(`ACQUIRE:${acquireName(tool).toUpperCase()},1-1`)) return;
    const price = TOOL_PRICE[tool];
    if(coins < price) earnCoins(price, tool.toLowerCase());
    if(coins < price) return;   /* no way to pay yet: the bot keeps its current tool */
    out.push({raw:`ACQUIRE:${acquireName(tool)},1-1`, why:`${ACQUIRE_WHY}${SKILL_LABEL(skill)}: ${tool.toLowerCase()} (${price} coins, best value tool on an ironman)`});
    coins -= price;
  };
  /* Mining or Woodcutting work coming up (training, Motherlode Mine, or gathering ores and logs) */
  const gatherSkillOf = raw => {
    const m = raw.slice(8).split('&')[0].match(/^(.*),\s*\d+(?:\s*-\s*(\d+))?$/);
    if(!m) return null;
    const name = Object.keys(GATHER_XP).find(k => acquireName(k).toLowerCase() === m[1].trim().toLowerCase());
    const sk = name && GATHER_XP[name][0];
    return sk && STEEL_TOOL[sk] ? sk : null;
  };
  /* One gather per item, always: a later need for an item an earlier single-item gather already gets is
     added to that gather's amount (the earliest one), never a second ACQUIRE task for the same item. The
     earlier task's minimum stays the only trigger. Training in between uses only what its levels need
     (Smithing to 20 smiths to 20, then stops), so the extra is still in the bank for the later need. A tool
     already gathered is not gathered again. Raw food is the one exception: a bank cook in between would
     cook all of it, so raw food after a bank cook gets its own gather. */
  const mergeGather = (raw, why) => {
    const m = raw.match(/^ACQUIRE:([^,&]+),(\d+)-(\d+)$/i);
    if(!m) return false;
    const id = m[1].trim().toLowerCase();
    const wiki = Object.keys(SHOP_PRICE).find(k => acquireName(k).toLowerCase() === id);
    const tool = [...TOOL_ITEMS].some(k => acquireName(k).toLowerCase() === id);
    const have = +m[2] - 1, add = +m[3] - have;
    if(add <= 0) return false;
    const price = (wiki ? SHOP_PRICE[wiki] : 0) * add;
    for(let e = 0; e < out.length; e++){
      const em = out[e].raw.match(/^ACQUIRE:([^,&]+),(\d+)-(\d+)$/i);
      if(!em || em[1].trim().toLowerCase() !== id) continue;
      if(tool) return true;
      if(/^raw /.test(id) && out.slice(e + 1).some(t => /^SKILL:COOKING:\d+:BANK/i.test(t.raw))) continue;
      const what = why.startsWith(ACQUIRE_WHY) ? why.slice(ACQUIRE_WHY.length).split(':')[0] : 'a later task';
      out[e] = Object.assign({}, out[e], {raw:`ACQUIRE:${em[1]},${em[2]}-${+em[3] + add}`, why:`${out[e].why || ''}; +${add} for ${what} (one gather for every use)`});
      for(let j = e; j < balAt.length; j++) balAt[j] -= price;
      applyTask(S, parseRaw(raw));   /* the bank now holds what that later gather would have brought */
      return true;
    }
    return false;
  };
  const pushGather = (raw, why, qi) => {
    if(mergeGather(raw, why)) return;
    raw.slice(8).split('&').forEach(part => { const m = part.match(/^(.*),\s*(\d+)\s*-\s*\d+$/); if(m) kept[m[1].trim().toLowerCase()] = +m[2]; });
    const sk = gatherSkillOf(raw);
    if(sk) ensureSteel(sk);
    out.push(qi ? {raw, why, qi} : {raw, why});
    applyTask(S, parseRaw(raw));
  };
  for(const t of base){
    pos = base.indexOf(t);
    const p = parseRaw(t.raw);
    if(needGp && !unlocked && pos >= floorAt && p.kind !== 'STARTER' && !t.hc) unlockValuables();
    /* a coin quest pulled earlier: skip its later copy */
    if((p.kind === 'QUEST' || p.kind === 'MILESTONE') && coinKeys.has(p.key) && S.done.has(p.key)) continue;
    if(p.kind === 'STARTER' && !S.done.has('IRON_STARTER_PART1')) coins += 50000;
    if(p.kind === 'SKILL' && p.skill === 'SAILING' && p.level) coins += sailingCoins(S, p.level);
    if(p.kind === 'SKILL' && p.skill === 'THIEVING' && p.level && valuablesOn() && lvl(S, 'THIEVING') < p.level)
      coins += Math.round((xpFor(p.level) - Math.max(S.xp.THIEVING, XP[50])) * GP_PER_THIEVING_XP);
    if(p.skill && p.level && STEEL_TOOL[p.skill] && (p.kind === 'SKILL' || p.kind === 'ACTIVITY') && lvl(S, p.skill) < p.level) ensureSteel(p.skill);
    if(p.methodId === 'WT' && lvl(S, 'WOODCUTTING') >= 50 && lvl(S, 'FIREMAKING') < (p.level || 0)) wtWithWc = true;
    if(p.kind === 'QUEST' && p.key === 'QUEST:SHEEP_HERDER' && !S.done.has(p.key) && coins < 100) earnCoins(100, 'Sheep Herder (100 coins)');
    if(p.kind === 'QUEST' && p.entry && !S.done.has(p.key)){ const m = taskMinutes(S, p, o); doQuest(t, p); placed(p, m); if(!unlockChunk()) coinChunk(); continue; }
    /* birdhouse seeds (hops and allotment seeds from shops) before the runs start */
    if(p.kind === 'ACTIVITY' && p.key === 'REPEATING:BIRDHOUSES' && !birdSeeds){
      birdSeeds = true;
      out.push({raw:BIRDHOUSE_SEEDS, why:`${ACQUIRE_WHY}birdhouse runs: seeds`});
    }
    /* ironman Crafting: a molten glass gather, then the Crafting task blows it (gatherSupplies) */
    /* ironman Cooking below 35: raw fish bought at Frankie's and cooked (ACQUIRE tasks), not a plain
       Cooking task; from 35 the Mess hall (its own :MESS tasks) */
    if(p.kind === 'SKILL' && p.skill === 'COOKING' && !p.mod && lvl(S, 'COOKING') < p.level){
      const glass = {id:'f' + pos + '_' + p.level, raw:t.raw, why:t.why || ''};
      if(lvl(S, 'COOKING') < cookTo){ cookEarlyDone = true; fishTasks(cookTo, glass); }
      if(p.level > COOK_TOP){ const pm = parseRaw(`SKILL:COOKING:${p.level}:MESS`); gatherSupplies(pm); out.push({raw:`SKILL:COOKING:${p.level}:MESS`, why:t.why, glass}); applyTask(S, pm); }
      if(!unlockChunk()) coinChunk();
      continue;
    }
    gatherSupplies(p);
    paySupplies(p);
    const m = taskMinutes(S, p, o);
    out.push(t);
    applyTask(S, p);
    if(p.kind === 'SKILL' && p.skill === 'THIEVING' && lvl(S, 'THIEVING') >= 50) sinceCoin = 0; else placed(p, m);
    if(!(t.why || '').startsWith(GP_WHY) && !unlockChunk()) coinChunk();
  }
  finishUnlock();
  oneOfEach();
  /* short, but not by enough to unlock stealing valuables: note it on the task where the coins run out */
  out.forEach((t, i) => { if(GP_SHORT_RE.test(t.why || '')) out[i] = Object.assign({}, t, {why:t.why.replace(GP_SHORT_RE, '')}); });
  const neg = unlocked ? -1 : balAt.findIndex(c => c < 0);
  if(neg >= 0){
    const most = -Math.min(...balAt.slice(neg));
    const t0 = out[neg];
    out[neg] = Object.assign({}, t0, {why:`${(t0.why || '').replace(GP_SHORT_RE, '')} (about ${most.toLocaleString()} coins short by here: too little to unlock stealing valuables for, so the bot needs them from elsewhere)`});
  }
  /* logs for Vale Totems chopped where their Woodcutting XP counts */
  return logsAsWoodcutting(out, start, o);

  /* Last pass, whatever added the tasks: no quest, diary or milestone twice (the earliest stays), and one
     single-item ACQUIRE per item (later ones added to the earliest's amount; a repeated tool dropped; raw
     food after a bank cook kept apart) */
  function oneOfEach(){
    const seenKey = new Set(), first = new Map();
    for(let i = 0; i < out.length; i++){
      const t = out[i], p = parseRaw(t.raw);
      const drop = () => { out.splice(i, 1); balAt.splice(i, 1); i--; };
      if(p.entry && (p.kind === 'QUEST' || p.kind === 'DIARY' || p.kind === 'MILESTONE')){
        if(seenKey.has(p.key)){ drop(); continue; }
        seenKey.add(p.key);
        continue;
      }
      const m = t.raw.match(/^ACQUIRE:([^,&]+),(\d+)-(\d+)$/i);
      /* items in a gather of several (seeds for the birdhouse runs) count as gathered there too */
      if(!m){
        if(/^ACQUIRE:.*&/i.test(t.raw)) t.raw.slice(8).split('&').forEach(part => { const id = part.split(',')[0].trim().toLowerCase(); if(!first.has(id)) first.set(id, i); });
        continue;
      }
      const id = m[1].trim().toLowerCase();
      const e = first.get(id);
      if(e === undefined || (/^raw /.test(id) && out.slice(e + 1, i).some(x => /^SKILL:COOKING:\d+:BANK/i.test(x.raw)))){ first.set(id, i); continue; }
      const tool = [...TOOL_ITEMS].some(k => acquireName(k).toLowerCase() === id);
      const add = +m[3] - (+m[2] - 1);
      if(!tool && add > 0){
        /* the earlier gather's part for this item gets the extra (one item of several, or the only one) */
        const raw = 'ACQUIRE:' + out[e].raw.slice(8).split('&').map(part => {
          const pm = part.match(/^([^,]+),(\d+)-(\d+)$/);
          return pm && pm[1].trim().toLowerCase() === id ? `${pm[1]},${pm[2]}-${+pm[3] + add}` : part;
        }).join('&');
        out[e] = Object.assign({}, out[e], {raw, why:`${out[e].why || ''}; +${add} for a later task (one gather for every use)`});
      }
      drop();
    }
    /* Merged molten glass is all made at the first gather, and its Crafting XP (20 each) can take the
       account past a Crafting task that would have blown some of it (Crafting 20 on banked glass): that
       glass is then never blown and Crafting ends short. The first glassblowing gather blows it instead. */
    const gi = out.findIndex(t => /^ACQUIRE:Molten glass,\d+-\d+$/i.test(t.raw));
    if(gi < 0) return;
    /* (only lists still blowing glass through ACQUIRE tasks, from before the backend blew banked glass) */
    const bi = out.findIndex((t, i) => i > gi && (() => { const m = t.raw.match(/^ACQUIRE:([^,&]+),(\d+)-(\d+)$/i); return m && GLASS_IDS.has(m[1].trim().toLowerCase()); })());
    if(bi < 0) return;
    const keep = +out[gi].raw.match(/,(\d+)-/)[1] - 1;
    const left = Math.floor(((simulate(out, start, o).end.items || {})['molten glass'] || 0) - keep);
    if(left < 5) return;
    const grow = (j, n, note) => { const m = out[j].raw.match(/^ACQUIRE:([^,&]+),(\d+)-(\d+)$/i);
      out[j] = Object.assign({}, out[j], {raw:`ACQUIRE:${m[1]},${m[2]}-${+m[3] + n}`, why:`${out[j].why || ''}; ${note}`}); };
    grow(bi, left, `+${left} to blow the rest of the molten glass`);
    /* the blown glass earns less than that Crafting task would have: a Crafting level still short later gets
       just enough more glass made and blown at this first pair (45 XP a glass) */
    const sm = simulate(out, start, o);
    const k = sm.rows.findIndex((r, i) => i > bi && r.issues.some(x => x.t === 'skill' && x.skill === 'CRAFTING'));
    if(k < 0) return;
    const need = Math.max(...sm.rows[k].issues.filter(x => x.t === 'skill' && x.skill === 'CRAFTING').map(x => x.need));
    const n = Math.ceil((xpFor(need) - sm.states[k].xp.CRAFTING) / 45 * 1.05);
    if(n > 0){ grow(gi, n, `+${n} for Crafting ${need} later`); grow(bi, n, `+${n} for Crafting ${need} later`); }
  }
  /* Crafting `to` from glass: enough molten glass for every band (20 XP each when made), then one
     ACQUIRE per glass item, the amount its band needs (glass XP + blowing XP per item) */
  function glassTasks(to, glass){
    const cur = S.xp.CRAFTING, plan = [];
    for(const [name, x, a, b] of GLASS_TIERS){
      const lo = Math.max(cur, xpFor(a)), hi = Math.min(xpFor(to), xpFor(b));
      if(hi > lo) plan.push([name, Math.ceil((hi - lo) / (x + 20))]);
    }
    const push = (raw, why) => { const m = taskMinutes(S, parseRaw(raw), o); out.push({raw, why, glass}); applyTask(S, parseRaw(raw)); placed(null, m); };
    /* one glass-then-blow pair per band, split so no pair runs past the max task length */
    const maxQ = Math.max(100, Math.floor((o.capMin || 120) / 60 / (1 / 1500 + 1 / 1750)));
    for(const [name, all] of plan){
      for(let left = all; left > 0;){
        const q = Math.min(left, maxQ); left -= q;
        const price = q * SHOP_PRICE['Molten glass'];
        if(price > coins) earnCoins(price, `${q} molten glass for Crafting ${to} (sand and soda ash)`);
        coins -= price;
        const g0 = stock('Molten glass');
        push(`ACQUIRE:Molten glass,${g0 + 1}-${g0 + 1 + q}`, `${GLASS_WHY}Crafting ${to}: make ${q} molten glass for ${name.toLowerCase()} (sand and soda ash at a furnace, 20 XP each), ${g0 + 1} kept so it does not trigger again`);
        const h = stock(name);
        push(`ACQUIRE:${acquireName(name)},${h + 1}-${h + 1 + q}`, `${GLASS_WHY}Crafting ${to}: blow ${q} ${name.toLowerCase()}`);
      }
    }
    if(lvl(S, 'CRAFTING') < to) raise(S, 'CRAFTING', to);
  }
  /* coins a training task's bought supplies cost (planks for Mahogany Homes, molten glass) */
  function supplyCoins(S0, p){
    if(p.kind !== 'SKILL' || !p.skill || !p.level || lvl(S0, p.skill) >= p.level) return 0;
    if(p.skill === 'COOKING' && !p.mod && lvl(S0, 'COOKING') < COOK_TOP){
      let c = 0;
      for(const [, x, a, b, price, stop] of COOK_FISH){
        const lo = Math.max(S0.xp.COOKING, xpFor(a)), hi = Math.min(xpFor(Math.min(p.level, COOK_TOP)), xpFor(b));
        if(hi > lo) c += Math.ceil((hi - lo) / x / ((cookSuccess(lvlOf(lo), a, stop) + cookSuccess(lvlOf(hi), a, stop)) / 2) * 1.1 * price * FISH_PRICE_RISE);
      }
      return c;
    }
    return trainingSupplies(S0, p, o, false, true).reduce((a, it) => a + (SHOP_PRICE[it.name] || 0) * it.qty, 0);
  }
  function paySupplies(p){
    const c = supplyCoins(S, p);
    if(!c) return;
    if(c > coins) earnCoins(c, `${SKILL_LABEL(p.skill)} ${p.level} supplies`);
    coins -= c;
  }
  /* SKILL:COOKING:<level>:BANK cooks every raw food in the bank, raw quest food included (its ACQUIRE would
     then buy it again, and the next bank cook cook it again). So on an ironman whose plan trains Cooking,
     all of 1-35 comes before the first raw food bought for a quest; above 35 is the Mess hall, which does
     not use the bank. */
  function cookEarly(){
    if(cookEarlyDone || o.mode !== 'iron' || !cookPlanned || lvl(S, 'COOKING') >= cookTo) return;
    cookEarlyDone = true;
    fishTasks(cookTo, {id:'cook_early', raw:`SKILL:COOKING:${cookTo}`, why:`Ironman Cooking to ${cookTo} on bought fish, before any raw food is bought for quests (cooking the bank would cook it)`});
  }
  /* Cooking `to` (35 at most) on bought fish: one cooked-fish ACQUIRE per band, enough cooked fish for its
     XP; coins for the raw fish bought (burnt ones included, prices rising as the stock goes down) */
  function fishTasks(to, glass){
    /* every fish in one trip to Frankie's (one ACQUIRE, items from the same shop joined with &), then one
       bank cook to the level: as Cooking rises it moves on to the next fish (herring at 5, mackerel at 10,
       cod at 18). Amounts per level band, with a cautious burn rate plus 10% spare. */
    const parts = [], words = [], left = {};
    let total = 0, cooked = 0;
    for(const [name, x, a, b, price, stop] of COOK_FISH){
      const lo = Math.max(S.xp.COOKING, xpFor(a)), hi = Math.min(xpFor(to), xpFor(b));
      if(hi <= lo) continue;
      const q = Math.ceil((hi - lo) / x);
      const ok = (cookSuccess(lvlOf(lo), a, stop) + cookSuccess(lvlOf(hi), a, stop)) / 2;
      const raw = Math.ceil(q / ok * 1.1), cost = Math.ceil(raw * price * FISH_PRICE_RISE);
      const h = stock(name);
      parts.push(`${acquireName(name)},${h + 1}-${h + 1 + raw}`);
      words.push(`${raw} ${name.toLowerCase().replace('raw ', '')} (${a}+)`);
      left[name.toLowerCase()] = 0;   /* the bank cook goes lowest fish first and cooks everything, spares included */
      total += cost; cooked += q;
    }
    if(!parts.length) return;
    if(total > coins) earnCoins(total, `raw fish for Cooking ${to}`);
    coins -= total;
    const r = `ACQUIRE:${parts.join('&')}`;
    const m = taskMinutes(S, parseRaw(r), o);
    out.push({raw:r, why:`Cooking ${to}: buy every fish in one trip to Frankie's (Port Piscarilius): ${words.join(', ')}, about ${total.toLocaleString()} coins with burns, 10% spare and price rises; each kept 1 so it does not trigger again`, glass});
    applyTask(S, parseRaw(r)); placed(null, m);
    const ck = `SKILL:COOKING:${to}:BANK`, pk = parseRaw(ck), mk = taskMinutes(S, pk, o);
    out.push({raw:ck, why:`Cooking ${to}: cook all the banked fish in one go (about ${cooked} cooked)`, glass});
    applyTask(S, pk); placed(pk, mk);
    /* the bank cook cooks every raw food in the bank, lowest level first, until none is left */
    if(S.items){ for(const id of Object.keys(S.items)) if(/^raw /.test(id)) S.items[id] = 0; Object.assign(S.items, left); }
  }
  function gatherSupplies(p){
    /* ironman training that burns or uses supplies: gather them right before the task */
    const vale = p.methodId === 'VALE';
    if((p.kind === 'SKILL' || vale) && p.skill && p.level && lvl(S, p.skill) < p.level){
      /* Vale Totems needs oak logs at least (15 Woodcutting) */
      if(vale && lvl(S, 'WOODCUTTING') < VALE_LOGS[0][2]){
        const rw = `SKILL:WOODCUTTING:${VALE_LOGS[0][2]}`, pw = parseRaw(rw), mw = taskMinutes(S, pw, o);
        ensureSteel('WOODCUTTING');
        out.push({raw:rw, why:`Woodcutting ${VALE_LOGS[0][2]} to chop oak logs for Vale Totems`}); applyTask(S, pw); placed(pw, mw);
      }
      const label = vale ? `Vale Totems (Fletching ${p.level})` : `${SKILL_LABEL(p.skill)} ${p.level}`;
      const moreSame = base.slice(pos + 1).some(t => { const q = parseRaw(t.raw); return vale ? q.methodId === 'VALE' : q.kind === 'SKILL' && q.skill === p.skill; });
      for(const it of trainingSupplies(S, p, o, moreSame)){
        const have = stock(it.name);
        if(spare(it.name) >= it.qty) continue;   /* stocked by an earlier gather (above what it keeps) */
        /* One gather per goal level. The bot withdraws whole inventories (27 logs + tinderbox or knife),
           so the bank drops by full inventories: max = min + the amount to use rounded up to inventories
           (+ any extra chopped for Woodcutting), which leaves at least min banked once the goal level
           is reached, so the task never re-triggers. */
        let extra = it.bridge ? it.bridge.extra : 0;
        const use = it.qty - extra;
        /* a gather that gives XP itself (molten glass made at a furnace) is exact: rounding it up to
           inventories could reach the goal level on its own and leave the training task empty */
        const unit = it.made ? 1 : vale || LOG_NAMES.has(it.name) ? 27 : INV_UNIT[p.skill] || 27, inv = Math.ceil(use / unit);
        /* logs: the same trip also chops the logs later Firemaking and Vale Totems tasks will use (and
           quests in between), so neither has to gather again; chopping them counts toward the extra
           Woodcutting a better log needs */
        const later = LOG_NAMES.has(it.name) ? laterLogs(p, it.name, it.qty) : null;
        let more = 0;
        if(later && later.qty){ more = Math.max(later.qty, extra); extra = 0; }
        const min = have + 1, max = min + inv * unit + extra + more;
        pushGather(`ACQUIRE:${acquireName(it.name)},${min}-${max}`,
          `${ACQUIRE_WHY}${label}: ${use} to ${it.made ? 'make and use' : `use = ${inv} inventor${inv === 1 ? 'y' : 'ies'} of ${unit}`}`
          + (extra ? `, +${extra} so Woodcutting reaches ${it.bridge.wc} for ${it.bridge.log.toLowerCase()}` : '')
          + (more ? `, +${more} for ${later.what.join(', ')} later (one trip)` : '')
          + `, ${min} kept so it does not trigger again`);
      }
    }
  }
  /* The logs later tasks will use of the same kind: Firemaking and Vale Totems tasks after this one, until
     each moves on to a better log, plus quests in between that need it. Each training task's share is
     rounded up to whole inventories, so the bank never drops below this gather's minimum. */
  function laterLogs(p, name, own){
    const T = cloneState(S), wx = GATHER_XP[name][1];
    T.xp.WOODCUTTING += own * wx;
    applyTask(T, p);
    const open = {fm:true, vale:true, fl:true}, what = [];
    let qty = 0;
    for(const t of base.slice(pos + 1)){
      if(!open.fm && !open.vale && !open.fl) break;
      const q = parseRaw(t.raw);
      const kind = q.methodId === 'VALE' ? 'vale' : q.kind === 'SKILL' && q.skill === 'FIREMAKING' ? 'fm'
        : q.kind === 'SKILL' && q.skill === 'FLETCHING' ? 'fl' : null;   /* Fletching 10-20 fletches logs */
      if(kind && q.level > lvl(T, q.skill) && open[kind]){
        const sup = trainingSupplies(T, q, o, false);
        const mine = sup.find(x => x.name === name);
        if(mine){
          qty += Math.ceil(mine.qty / 27) * 27;
          T.xp.WOODCUTTING += mine.qty * wx;
          what.push(kind === 'vale' ? `Vale Totems to ${q.level}` : kind === 'fl' ? `Fletching to ${q.level}` : `Firemaking to ${q.level}`);
        }
        if(sup.some(x => x.name !== name)) open[kind] = false;   /* moved on to a better log */
      } else if(q.kind === 'QUEST' && q.entry && !T.done.has(q.key)){
        const n = (QUEST_ITEMS[q.entry.id] || []).filter(it => it.name === name).reduce((a, it) => a + it.qty, 0);
        if(n){ qty += n; what.push(q.entry.name); }
      }
      applyTask(T, q);
    }
    return {qty, what};
  }
}

/* The last planning steps, shared by the page and the tests: gathers (ironmen), dropping training that
   gathering XP already covers (chopping for Firemaking, mining for bars) with the gathers rebuilt after
   so none is left behind for a dropped task, the farm-run safety net, and the final lamp check. */
/* The rogue outfit doubles the house keys for stealing valuables: it goes in as soon as the account
   has its 50 Agility and 50 Thieving, not wherever it sat in the list */
function rogueOutfitEarly(list, start, o){
  const at = list.findIndex(t => parseRaw(t.raw).key === 'MILESTONE:ROGUES_OUTFIT');
  if(at < 0 || start.done.has('MILESTONE:ROGUES_OUTFIT')) return list;
  const s = simulate(list, start, o);
  for(let i = 0; i < at; i++){
    const S = s.states[i + 1];
    if(!S || lvl(S, 'AGILITY') < 50 || lvl(S, 'THIEVING') < 50) continue;
    const out = list.slice(), [t] = out.splice(at, 1);
    out.splice(i + 1, 0, t);
    return simulate(out, start, o).issues > s.issues ? list : out;
  }
  return list;
}
/* Logs gathered for Vale Totems or Firemaking give Woodcutting XP as they are chopped. A log gather placed
   where that XP is wasted or comes too late (10,000 redwoods for Vale Totems chopped once Woodcutting was
   already 99: 3.9M Woodcutting XP for nothing) moves earlier: to just before the first Woodcutting training
   it can stand in for, else to the first point Woodcutting allows those logs. The chopping becomes the
   training, and Woodcutting tasks it covers drop out (dropRedundant). Run at the end of addAcquires, so it
   holds whenever the gathers are made again. A move is kept only when it leaves fewer tasks unmet, or as
   many and a quicker list, and nothing in between uses those logs first. */
function logsAsWoodcutting(list, start, o){
  const wcAt = {};
  FM_LOGS.concat(VALE_LOGS).forEach(([n, , w]) => { wcAt[n.toLowerCase()] = w; });
  if(!list.some(t => { const m = t.raw.match(/^ACQUIRE:([^,&]+),\d+-\d+$/i); return m && wcAt[m[1].trim().toLowerCase()] > 1; })) return list;
  let out = list.slice(), s = simulate(out, start, o);
  const lock = out.reduce((a, t, i) => t.hc || parseRaw(t.raw).kind === 'STARTER' ? i : a, -1);
  const tried = new Set();
  for(let guard = 0; guard < 20; guard++){
    let moved = false;
    for(let g = 0; g < out.length && !moved; g++){
      const m = out[g].raw.match(/^ACQUIRE:([^,&]+),(\d+)-(\d+)$/i);
      if(!m || tried.has(out[g])) continue;
      const id = m[1].trim().toLowerCase(), w = wcAt[id];
      if(!(w > 1)) continue;
      tried.add(out[g]);
      let train = -1, first = -1;
      for(let i = lock + 1; i < g; i++){
        if(lvl(s.states[i], 'WOODCUTTING') < w) continue;
        if(first < 0) first = i;
        const r = s.rows[i];
        if(levelTask(r.p) && r.p.skill === 'WOODCUTTING' && !r.redundant){ train = i; break; }
      }
      const stock = st => ((st && st.items) || {})[id] || 0;
      for(const at of [...new Set([train, first])].filter(x => x >= 0)){
        const next = out.slice(0, at).concat([out[g]], out.slice(at, g), out.slice(g + 1));
        const s2 = simulate(next, start, o);
        if(stock(s2.states[g + 1] || s2.end) + 0.5 < stock(s.states[g + 1] || s.end)) continue;
        if(!(s2.issues < s.issues || (s2.issues === s.issues && s2.total < s.total - 1))) continue;
        out = next; s = s2; moved = true;
        break;
      }
    }
    if(!moved) break;
  }
  return out;
}
function finishPlan(list, start, o, acquire){
  list = rogueOutfitEarly(list, start, o);
  if(acquire){
    list = addAcquires(list, start, o);
    for(let g = 0; g < 4; g++){
      const s2 = simulate(list, start, o);
      const keep = list.filter((t, i) => !(levelTask(s2.rows[i].p) && s2.rows[i].redundant && t.why));
      if(keep.length === list.length) break;
      list = addAcquires(keep, start, o);
    }
  }
  return assignOpenLamps(fixFarmWaits(list, start, o), start, o);
}

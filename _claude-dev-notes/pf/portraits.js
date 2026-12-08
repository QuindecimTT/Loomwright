/* ---------- Portraits (painted busts you can pick for a character) ---------- */
const PFB={bg:222,fx:'stars',sk:[28,34,78],hw:54,hr:1.22,ear:0,eye:['n',[210,60,45]],mood:'c',hair:null,beard:null,hat:null,robe:['robe',[220,40,34]],ex:[],aura:null,wings:null,rays:0,tusk:0,fang:0,age:0};
const PFCATS=['Gods and death','Fiends and fae','Seafolk and sky','Races','Magic users','Warriors and rogues','Rulers and society','Young and old','Undead and monsters','Spirits and constructs'];
/* [key, label, category, spec] */
const PFD=[
['god','Sun god','Gods and death',{bg:42,fx:'motes',sk:[30,50,80],ear:0,eye:['n',[45,90,55]],hair:['long',45,60,62],beard:['short',45,60,62],hat:['halo',48,95,62],robe:['robe',[46,70,48]],aura:48,rays:1,mood:'c'}],
['goddess','Moon goddess','Gods and death',{bg:240,fx:'stars',sk:[210,25,86],ear:1,eye:['n',[200,80,70]],hair:['long',230,30,82],hat:['tiara',210,25,82],robe:['robe',[245,45,45]],aura:215,rays:0,ex:['stars']}],
['angel','Angel','Gods and death',{bg:200,fx:'motes',sk:[28,40,86],eye:['n',[200,70,60]],hair:['short',45,70,78],hat:['halo',50,90,70],robe:['robe',[0,0,92]],wings:'angel',aura:50}],
['archangel','Fallen angel','Gods and death',{bg:0,fx:'embers',sk:[25,25,70],eye:['n',[0,80,50]],hair:['long',0,0,12],hat:['halo',0,0,25],robe:['robe',[0,0,14]],wings:'bat',aura:0,mood:'s'}],
['death','Death','Gods and death',{bg:260,fx:'void',sk:[40,10,88],eye:['g',[190,90,70]],hat:['hood',250,25,10],robe:['cloak',[250,25,12]],ex:['skull'],aura:270}],
['reaper','Grim reaper','Gods and death',{bg:140,fx:'void',sk:[60,8,86],eye:['g',[130,90,60]],hat:['hood',0,0,8],robe:['cloak',[0,0,9]],ex:['skull'],aura:140}],
['trickster','Trickster god','Gods and death',{bg:320,fx:'motes',sk:[30,40,76],eye:['y',[320,80,55]],mood:'h',hair:['wild',320,70,42],hat:['horns',45,85,60],robe:['robe',[290,50,28]],aura:320,ex:['stars']}],
['earthmother','Earth mother','Gods and death',{bg:110,fx:'leaves',sk:[22,40,52],eye:['n',[110,60,40]],hair:['long',28,50,22],hat:['leaves',110,55,40],robe:['robe',[95,40,26]],aura:100,age:1}],
['storm','Storm lord','Gods and death',{bg:215,fx:'snow',sk:[215,25,78],eye:['g',[190,90,75]],hair:['wild',210,20,88],beard:['long',210,20,88],hat:['crown',210,15,72],robe:['robe',[215,45,30]],aura:200,rays:1}],
['seergod','All-seeing one','Gods and death',{bg:275,fx:'runes',sk:[275,22,72],eye:['g',[280,90,75]],hat:['hood',275,35,16],robe:['cloak',[275,35,18]],ex:['thirdeye'],aura:285}],
['demon','Demon','Fiends and fae',{bg:5,fx:'embers',sk:[5,62,42],ear:1,eye:['y',[48,95,58]],mood:'a',hat:['horns',30,15,18],robe:['plate',[5,25,18]],fang:1,aura:12}],
['devil','Devil','Fiends and fae',{bg:350,fx:'embers',sk:[350,55,38],ear:1,eye:['y',[50,95,60]],mood:'h',hair:['short',0,0,8],beard:['goat',0,0,8],hat:['horns',20,20,14],robe:['robe',[350,40,16]],fang:1,aura:355}],
['imp','Imp','Fiends and fae',{bg:15,fx:'embers',sk:[18,70,48],hw:46,ear:1,eye:['y',[60,95,60]],mood:'h',hat:['horns',30,15,20],robe:['rags',[15,30,22]],fang:1}],
['succubus','Infernal seducer','Fiends and fae',{bg:330,fx:'embers',sk:[340,45,60],ear:1,eye:['y',[330,90,60]],mood:'h',hair:['long',330,40,10],hat:['horns',340,30,16],robe:['robe',[335,55,28]],fang:1,aura:335}],
['tiefling','Tiefling','Fiends and fae',{bg:285,fx:'stars',sk:[285,38,52],ear:1,eye:['g',[45,95,60]],hair:['long',300,40,20],hat:['horns',280,25,24],robe:['robe',[280,35,24]],fang:0}],
['fae','Fae noble','Fiends and fae',{bg:150,fx:'motes',sk:[150,22,84],ear:2,eye:['n',[150,80,55]],hair:['long',160,40,70],hat:['circlet',150,70,66],robe:['robe',[160,45,32]],wings:'fairy',aura:150}],
['pixie','Pixie','Fiends and fae',{bg:95,fx:'motes',sk:[95,30,78],hw:44,ear:2,eye:['n',[300,80,60]],hair:['wild',320,70,70],robe:['rags',[100,50,34]],wings:'fairy',aura:110}],
['dryad','Dryad','Fiends and fae',{bg:120,fx:'leaves',sk:[95,30,56],ear:1,eye:['n',[120,70,38]],hair:['long',110,40,28],hat:['leaves',120,60,40],robe:['robe',[110,35,24]],ex:['vines'],aura:120}],
['hag','Hag','Fiends and fae',{bg:105,fx:'runes',sk:[95,22,60],ear:1,eye:['n',[60,90,55]],mood:'a',hair:['wild',0,0,70],hat:['witch',270,30,16],robe:['rags',[270,25,16]],ex:['wrinkles','wart'],age:2}],
['genie','Genie','Fiends and fae',{bg:195,fx:'motes',sk:[200,55,56],eye:['n',[45,90,60]],hair:['topknot',230,50,14],beard:['goat',230,50,14],hat:['turban',45,70,52],robe:['bare',[200,55,56]],aura:190,ex:['tattoo']}],
['merfolk','Merfolk','Seafolk and sky',{bg:190,fx:'bubbles',sk:[170,35,68],ear:3,eye:['n',[190,85,50]],hair:['long',175,55,38],hat:['coral',10,70,60],robe:['scales',[170,40,38]],ex:['scales','gills'],aura:185}],
['sirenq','Siren','Seafolk and sky',{bg:205,fx:'bubbles',sk:[185,30,74],ear:3,eye:['g',[190,90,70]],mood:'h',hair:['long',200,60,50],hat:['coral',330,60,66],robe:['scales',[200,50,34]],ex:['scales'],fang:1,aura:195}],
['merking','Sea king','Seafolk and sky',{bg:215,fx:'bubbles',sk:[185,32,56],ear:3,eye:['n',[45,90,55]],hair:['wild',200,30,70],beard:['long',200,30,70],hat:['crown',45,75,55],robe:['scales',[210,50,30]],ex:['scales','gills'],aura:210}],
['naga','Sea serpent folk','Seafolk and sky',{bg:160,fx:'bubbles',sk:[150,45,42],ear:3,hr:1.3,eye:['y',[55,95,58]],mood:'a',hat:['crest',160,60,36],robe:['scales',[160,45,26]],ex:['scales'],fang:1}],
['sailor','Old sailor','Seafolk and sky',{bg:205,fx:'bubbles',sk:[22,45,60],eye:['n',[205,40,40]],hair:['short',0,0,66],beard:['short',0,0,66],hat:['cap',215,35,22],robe:['robe',[215,40,28]],ex:['wrinkles'],age:2}],
['pirate','Pirate captain','Seafolk and sky',{bg:10,fx:'embers',sk:[24,48,62],eye:['n',[25,60,32]],mood:'h',hair:['long',22,45,14],beard:['short',22,45,14],hat:['tricorn',20,20,12],robe:['robe',[355,50,28]],ex:['scar','patch']}],
['kraken','Kraken-touched','Seafolk and sky',{bg:250,fx:'bubbles',sk:[270,28,46],eye:['g',[155,90,60]],hair:['tentacle',275,40,32],robe:['scales',[260,35,22]],ex:['gills'],aura:265}],
['harpy','Harpy','Seafolk and sky',{bg:35,fx:'snow',sk:[25,40,70],ear:1,eye:['y',[48,90,58]],mood:'a',hair:['feather',28,55,42],hat:null,robe:['fur',[28,45,34]],wings:'bat',aura:40}],
['skyfolk','Cloud sage','Seafolk and sky',{bg:200,fx:'snow',sk:[210,25,86],eye:['c',[210,40,50]],hair:['long',0,0,95],beard:['long',0,0,95],hat:['circlet',195,80,70],robe:['robe',[205,50,55]],aura:200,age:1}],
['human','Human villager','Races',{bg:35,fx:'motes',sk:[26,42,72],eye:['n',[28,50,34]],hair:['short',28,50,22],robe:['robe',[30,40,30]]}],
['humanf','Human woman','Races',{bg:20,fx:'motes',sk:[24,45,76],eye:['n',[140,40,34]],hair:['long',18,55,26],robe:['robe',[18,45,34]]}],
['elf','Elf','Races',{bg:140,fx:'leaves',sk:[32,30,86],ear:2,eye:['n',[140,65,45]],hair:['long',48,55,78],hat:['circlet',140,60,60],robe:['robe',[145,38,28]],aura:140}],
['highelf','High elf','Races',{bg:48,fx:'motes',sk:[40,30,90],ear:2,eye:['n',[48,90,58]],hair:['long',50,50,86],hat:['circlet',48,80,62],robe:['robe',[48,45,44]],aura:48}],
['darkelf','Dark elf','Races',{bg:268,fx:'stars',sk:[262,18,50],ear:2,eye:['g',[330,85,64]],hair:['long',0,0,88],hat:['circlet',268,30,50],robe:['robe',[268,35,18]],aura:270}],
['dwarf','Dwarf','Races',{bg:25,fx:'embers',sk:[18,42,62],hw:60,hr:1.05,eye:['n',[25,50,30]],hair:['braid',22,70,40],beard:['braid',22,70,40],hat:['helm',25,25,48],robe:['plate',[25,18,40]]}],
['dwarff','Dwarf matron','Races',{bg:20,fx:'embers',sk:[20,40,66],hw:58,hr:1.05,eye:['n',[200,50,40]],hair:['braid',8,60,36],hat:['circlet',45,70,56],robe:['robe',[10,45,30]]}],
['halfling','Halfling','Races',{bg:90,fx:'leaves',sk:[28,45,76],hw:48,hr:1.12,ear:1,eye:['n',[30,60,38]],hair:['wild',28,55,32],robe:['robe',[95,35,30]],ex:['freckles']}],
['gnome','Gnome','Races',{bg:170,fx:'runes',sk:[10,48,72],hw:50,hr:1.1,eye:['n',[170,70,45]],hair:['wild',310,50,60],beard:['short',310,50,60],hat:['goggles',45,30,40],robe:['robe',[170,40,28]],ex:['freckles']}],
['orc','Orc','Races',{bg:100,fx:'embers',sk:[98,38,40],hw:60,hr:1.1,ear:1,eye:['y',[48,90,55]],mood:'a',hair:['mohawk',0,0,12],robe:['plate',[25,20,22]],tusk:1,ex:['scar']}],
['halforc','Half-orc','Races',{bg:90,fx:'embers',sk:[75,26,52],hw:57,hr:1.1,ear:1,eye:['n',[30,50,32]],mood:'a',hair:['short',28,30,16],robe:['fur',[25,30,22]],tusk:1,ex:['tattoo']}],
['goblin','Goblin','Races',{bg:75,fx:'embers',sk:[82,45,48],hw:46,hr:1.2,ear:1,eye:['y',[55,95,58]],mood:'h',hat:['cap',30,35,20],robe:['rags',[30,30,22]],fang:1}],
['ogre','Ogre','Races',{bg:60,fx:'embers',sk:[70,25,56],hw:66,hr:1.0,eye:['n',[20,60,36]],mood:'a',hair:['bald'],robe:['fur',[28,35,24]],tusk:1,ex:['wart']}],
['troll','Troll','Races',{bg:150,fx:'leaves',sk:[155,20,40],hw:62,hr:1.05,ear:1,eye:['g',[55,95,60]],mood:'a',hair:['wild',150,30,24],robe:['rags',[110,25,22]],tusk:1,ex:['moss']}],
['dragonborn','Dragonborn','Races',{bg:10,fx:'embers',sk:[8,62,44],hr:1.3,eye:['y',[48,95,58]],mood:'a',hat:['crest',8,60,30],robe:['plate',[8,35,22]],ex:['scales'],aura:20}],
['lizard','Lizardfolk','Races',{bg:120,fx:'bubbles',sk:[130,40,40],hr:1.3,ear:3,eye:['y',[50,90,56]],mood:'a',hat:['crest',100,60,40],robe:['bare',[130,40,40]],ex:['scales']}],
['catfolk','Cat-folk','Races',{bg:38,fx:'motes',sk:[35,60,58],ear:5,eye:['y',[100,80,52]],hair:['short',30,70,40],robe:['robe',[35,40,26]],ex:['stripes','whiskers']}],
['wolffolk','Wolf-folk','Races',{bg:215,fx:'snow',sk:[215,10,56],hr:1.3,ear:5,eye:['y',[48,90,56]],mood:'a',hair:['short',215,8,40],robe:['fur',[215,12,34]],ex:['whiskers'],fang:1}],
['bearfolk','Bear-folk','Races',{bg:28,fx:'leaves',sk:[24,45,36],hw:62,hr:1.0,ear:5,eye:['n',[28,60,28]],hair:['short',24,45,26],robe:['fur',[24,45,26]],ex:['whiskers']}],
['foxfolk','Fox-folk','Races',{bg:20,fx:'leaves',sk:[22,85,56],hr:1.25,ear:5,eye:['y',[45,90,55]],mood:'h',hair:['short',20,85,48],robe:['robe',[18,50,26]],ex:['whiskers']}],
['centaurk','Satyr','Races',{bg:90,fx:'leaves',sk:[24,45,60],ear:1,eye:['n',[60,70,40]],mood:'h',hair:['wild',24,50,22],beard:['goat',24,50,22],hat:['horns',30,30,30],robe:['fur',[24,40,24]]}],
['wizard','Wizard','Magic users',{bg:245,fx:'stars',sk:[28,34,78],eye:['n',[215,70,55]],hair:['long',0,0,92],beard:['long',0,0,92],hat:['wizard',245,60,32],robe:['robe',[245,55,34]],ex:['wrinkles'],age:1,aura:250}],
['wizardess','Sorceress','Magic users',{bg:290,fx:'motes',sk:[26,38,80],eye:['g',[290,90,70]],hair:['long',290,60,50],hat:['circlet',290,70,70],robe:['robe',[285,55,30]],aura:290}],
['witch','Witch','Magic users',{bg:130,fx:'runes',sk:[34,28,76],eye:['n',[120,80,48]],hair:['long',28,30,18],hat:['witch',280,35,18],robe:['robe',[280,30,20]],aura:130}],
['warlock','Warlock','Magic users',{bg:330,fx:'runes',sk:[25,20,70],eye:['g',[330,90,62]],hair:['short',0,0,8],beard:['goat',0,0,8],hat:['hood',330,30,14],robe:['cloak',[330,30,16]],ex:['runes'],aura:330}],
['necromancer','Necromancer','Magic users',{bg:150,fx:'runes',sk:[100,12,70],eye:['g',[130,95,60]],hat:['hood',150,25,12],robe:['cloak',[150,25,12]],ex:['runes','skullneck'],aura:150}],
['druid','Druid','Magic users',{bg:115,fx:'leaves',sk:[28,40,64],eye:['n',[110,60,40]],hair:['long',30,45,26],beard:['short',30,45,26],hat:['antlers',30,40,38],robe:['robe',[100,38,26]],ex:['vines'],aura:115}],
['cleric','Priest','Magic users',{bg:48,fx:'motes',sk:[28,40,78],eye:['n',[48,60,46]],hair:['short',28,30,30],hat:['halo',48,80,66],robe:['robe',[0,0,86]],aura:48}],
['shaman','Shaman','Magic users',{bg:20,fx:'embers',sk:[22,45,52],eye:['n',[25,70,40]],hair:['braid',0,0,18],hat:['feathers',20,60,46],robe:['fur',[22,40,26]],ex:['tattoo'],aura:25}],
['alchemist','Alchemist','Magic users',{bg:160,fx:'bubbles',sk:[30,35,76],eye:['n',[160,70,40]],hair:['wild',30,40,30],hat:['goggles',45,40,44],robe:['robe',[160,30,26]],ex:['freckles']}],
['bard','Bard','Magic users',{bg:330,fx:'motes',sk:[28,42,76],eye:['n',[330,60,50]],mood:'h',hair:['short',20,70,40],hat:['feathercap',330,60,40],robe:['robe',[330,50,32]]}],
['oracle','Oracle','Magic users',{bg:195,fx:'runes',sk:[30,22,84],eye:['c',[200,50,60]],hair:['long',195,25,82],hat:['circlet',195,70,64],robe:['robe',[195,40,34]],ex:['thirdeye'],aura:195}],
['enchanter','Illusionist','Magic users',{bg:300,fx:'motes',sk:[25,35,80],eye:['g',[300,85,66]],mood:'h',hair:['short',290,60,60],hat:['mask',300,50,60],robe:['robe',[300,45,30]],aura:300}],
['knight','Knight','Warriors and rogues',{bg:215,fx:'snow',sk:[28,34,76],eye:['n',[215,50,45]],hat:['helm',215,12,62],robe:['plate',[215,14,56]]}],
['paladin','Paladin','Warriors and rogues',{bg:48,fx:'motes',sk:[28,38,80],eye:['n',[48,80,52]],hair:['short',45,60,60],hat:['helmwings',48,45,66],robe:['plate',[48,25,70]],aura:48}],
['barbarian','Barbarian','Warriors and rogues',{bg:10,fx:'embers',sk:[22,42,62],hw:58,eye:['n',[200,60,50]],mood:'a',hair:['wild',22,60,28],beard:['short',22,60,28],robe:['bare',[22,42,62]],ex:['tattoo','scar']}],
['ranger','Ranger','Warriors and rogues',{bg:125,fx:'leaves',sk:[26,38,66],eye:['n',[130,50,36]],hair:['short',28,40,20],hat:['hood',120,30,24],robe:['cloak',[120,30,22]],ex:['stubble']}],
['archer','Archer','Warriors and rogues',{bg:100,fx:'leaves',sk:[30,40,78],ear:1,eye:['n',[100,60,42]],hair:['braid',40,50,50],hat:['circlet',100,45,40],robe:['robe',[100,35,26]]}],
['assassin','Assassin','Warriors and rogues',{bg:270,fx:'void',sk:[28,28,72],eye:['g',[0,85,55]],hat:['hood',270,20,10],robe:['cloak',[270,20,10]],ex:['mask']}],
['rogue','Rogue','Warriors and rogues',{bg:230,fx:'stars',sk:[25,36,72],eye:['n',[230,50,44]],mood:'h',hair:['short',20,30,16],hat:['hood',230,25,20],robe:['cloak',[230,25,18]],ex:['scar']}],
['monk','Monk','Warriors and rogues',{bg:28,fx:'motes',sk:[28,40,66],eye:['c',[28,40,30]],hair:['bald'],robe:['robe',[28,70,48]],ex:['tattoo']}],
['gladiator','Gladiator','Warriors and rogues',{bg:20,fx:'embers',sk:[22,44,58],hw:58,eye:['n',[25,50,30]],mood:'a',hair:['short',22,30,12],hat:['helm',35,60,46],robe:['plate',[30,60,42]],ex:['scar']}],
['samurai','Blade master','Warriors and rogues',{bg:350,fx:'leaves',sk:[32,30,76],eye:['n',[350,30,22]],hair:['topknot',0,0,8],beard:['short',0,0,8],robe:['plate',[350,55,28]],ex:['scar']}],
['mercenary','Mercenary','Warriors and rogues',{bg:30,fx:'embers',sk:[24,38,62],eye:['n',[200,25,40]],mood:'a',hair:['short',30,20,24],beard:['short',30,20,24],robe:['plate',[28,18,36]],ex:['scar','stubble']}],
['guard','Town guard','Warriors and rogues',{bg:210,fx:'snow',sk:[26,38,72],eye:['n',[210,40,40]],hat:['helm',210,15,50],robe:['plate',[210,22,34]]}],
['king','King','Rulers and society',{bg:350,fx:'motes',sk:[28,36,74],eye:['n',[215,55,40]],hair:['short',30,30,40],beard:['short',30,30,40],hat:['crown',46,80,56],robe:['robe',[350,60,28]],ex:['wrinkles'],age:1,aura:46}],
['queen','Queen','Rulers and society',{bg:280,fx:'motes',sk:[26,34,82],eye:['n',[280,50,46]],hair:['long',20,55,22],hat:['crown',46,80,60],robe:['robe',[280,45,30]],aura:46}],
['prince','Young prince','Rulers and society',{bg:215,fx:'motes',sk:[28,40,82],eye:['n',[215,60,50]],hair:['short',40,60,52],hat:['circlet',46,80,60],robe:['robe',[215,50,34]]}],
['princess','Princess','Rulers and society',{bg:330,fx:'motes',sk:[26,38,84],eye:['n',[330,50,50]],hair:['long',45,60,58],hat:['tiara',46,85,64],robe:['robe',[330,45,40]]}],
['noble','Noble','Rulers and society',{bg:265,fx:'motes',sk:[28,30,84],eye:['n',[265,40,46]],mood:'h',hair:['short',0,0,20],hat:['feathercap',265,50,30],robe:['robe',[265,40,26]]}],
['merchant','Merchant','Rulers and society',{bg:45,fx:'motes',sk:[26,44,68],eye:['n',[45,60,36]],mood:'h',hair:['short',20,30,18],beard:['goat',20,30,18],hat:['cap',45,60,34],robe:['robe',[45,55,30]]}],
['scholar','Scholar','Rulers and society',{bg:200,fx:'runes',sk:[28,32,80],eye:['n',[200,50,40]],hair:['short',28,25,30],hat:['glasses',40,60,50],robe:['robe',[200,38,24]]}],
['smith','Blacksmith','Rulers and society',{bg:18,fx:'embers',sk:[20,46,58],hw:58,eye:['n',[20,50,30]],hair:['bald'],beard:['short',20,40,18],robe:['robe',[20,25,22]],ex:['soot']}],
['healer','Healer','Rulers and society',{bg:140,fx:'motes',sk:[28,38,78],eye:['n',[140,45,40]],hair:['bun',28,40,30],hat:['wrap',0,0,90],robe:['robe',[140,35,34]]}],
['innkeeper','Innkeeper','Rulers and society',{bg:30,fx:'motes',sk:[22,48,70],hw:57,eye:['n',[28,55,34]],mood:'h',hair:['bald'],beard:['short',22,30,20],robe:['robe',[28,45,32]],ex:['blush']}],
['farmer','Farmer','Rulers and society',{bg:60,fx:'leaves',sk:[24,45,64],eye:['n',[60,50,34]],hair:['short',36,50,34],hat:['strawhat',45,55,56],robe:['robe',[60,35,32]],ex:['stubble']}],
['jester','Jester','Rulers and society',{bg:300,fx:'motes',sk:[26,36,86],eye:['n',[300,60,46]],mood:'h',hair:['wild',320,70,56],hat:['jester',300,70,48],robe:['robe',[160,60,38]],ex:['diamonds']}],
['executioner','Executioner','Rulers and society',{bg:0,fx:'embers',sk:[24,20,60],hw:58,eye:['g',[0,80,50]],hat:['hood',0,0,6],robe:['plate',[0,5,12]],ex:['mask']}],
['spy','Spymaster','Rulers and society',{bg:250,fx:'void',sk:[28,22,76],eye:['n',[250,30,36]],mood:'h',hair:['short',250,10,16],hat:['mask',250,25,16],robe:['cloak',[250,20,16]]}],
['child','Child','Young and old',{bg:50,fx:'motes',sk:[28,44,86],hw:44,hr:1.1,eye:['n',[30,60,40]],mood:'h',hair:['short',32,60,40],robe:['robe',[200,60,50]],ex:['freckles','blush']}],
['girl','Little girl','Young and old',{bg:330,fx:'motes',sk:[26,44,88],hw:44,hr:1.1,eye:['n',[200,60,50]],mood:'h',hair:['braid',20,70,36],robe:['robe',[330,60,52]],ex:['freckles','blush']}],
['teen','Young adventurer','Young and old',{bg:150,fx:'leaves',sk:[26,40,78],hw:50,eye:['n',[150,50,40]],mood:'h',hair:['wild',20,60,30],robe:['robe',[150,35,30]],ex:['freckles']}],
['elderman','Old man','Young and old',{bg:30,fx:'motes',sk:[24,34,70],eye:['n',[30,30,40]],hair:['bald'],beard:['long',0,0,86],robe:['robe',[30,30,28]],ex:['wrinkles'],age:2}],
['elderwoman','Old woman','Young and old',{bg:290,fx:'motes',sk:[24,32,74],eye:['n',[290,30,46]],hair:['bun',0,0,88],robe:['robe',[290,25,32]],ex:['wrinkles'],age:2}],
['ancient','Ancient one','Young and old',{bg:200,fx:'runes',sk:[30,14,68],eye:['g',[190,80,70]],hair:['long',0,0,96],beard:['long',0,0,96],hat:['hood',200,20,20],robe:['cloak',[200,20,20]],ex:['wrinkles'],age:2,aura:200}],
['skeleton','Skeleton','Undead and monsters',{bg:60,fx:'void',sk:[48,10,90],eye:['d',[0,90,55]],ex:['skull'],robe:['plate',[40,10,30]],aura:60}],
['lich','Lich','Undead and monsters',{bg:170,fx:'runes',sk:[60,10,84],eye:['g',[170,95,62]],ex:['skull'],hat:['crown',170,40,40],robe:['cloak',[170,30,16]],aura:170}],
['zombie','Zombie','Undead and monsters',{bg:90,fx:'void',sk:[85,24,52],eye:['d',[60,80,60]],mood:'s',hair:['wild',85,20,22],robe:['rags',[40,15,20]],ex:['stitches','wart']}],
['vampire','Vampire','Undead and monsters',{bg:350,fx:'stars',sk:[350,8,90],ear:1,eye:['g',[0,90,52]],mood:'h',hair:['slick',0,0,8],fang:1,robe:['cloak',[350,55,14]],aura:350}],
['wraith','Wraith','Undead and monsters',{bg:230,fx:'void',sk:[230,20,70],eye:['g',[190,90,75]],hat:['hood',230,20,14],robe:['cloak',[230,20,14]],ex:['ghost'],aura:230}],
['werewolf','Werewolf','Undead and monsters',{bg:25,fx:'stars',sk:[25,30,38],hr:1.35,ear:5,eye:['y',[48,95,58]],mood:'a',hair:['wild',25,30,28],fang:1,robe:['rags',[25,20,20]],ex:['whiskers']}],
['ghoul','Ghoul','Undead and monsters',{bg:130,fx:'void',sk:[130,12,54],eye:['y',[60,90,58]],mood:'a',hair:['bald'],robe:['rags',[130,10,22]],fang:1,ex:['cracks']}],
['dragon','Dragon','Undead and monsters',{bg:15,fx:'embers',sk:[8,60,40],hr:1.5,hw:58,eye:['y',[48,95,58]],mood:'a',hat:['horns',30,40,70],robe:['scales',[8,55,28]],ex:['scales'],fang:1,aura:20,ear:3}],
['elemental','Fire elemental','Spirits and constructs',{bg:15,fx:'embers',sk:[20,90,50],eye:['g',[55,100,80]],hair:['flame',30,100,58],robe:['flame',[20,90,40]],aura:30,ex:['cracks']}],
['iceel','Frost spirit','Spirits and constructs',{bg:195,fx:'snow',sk:[195,60,80],eye:['g',[200,90,85]],hair:['crystal',195,70,80],robe:['crystal',[195,60,60]],aura:195,ex:['cracks']}],
['golem','Stone golem','Spirits and constructs',{bg:30,fx:'void',sk:[28,8,50],hw:62,hr:1.05,eye:['g',[48,95,62]],hair:['bald'],robe:['plate',[28,8,36]],ex:['cracks','moss','runes']}],
['automaton','Automaton','Spirits and constructs',{bg:195,fx:'runes',sk:[35,45,56],hw:56,hr:1.1,eye:['g',[190,100,65]],hat:['gears',35,50,45],robe:['plate',[35,40,38]],ex:['rivets'],aura:190}],
['spirit','Wandering spirit','Spirits and constructs',{bg:195,fx:'motes',sk:[195,40,86],eye:['g',[195,80,80]],hair:['long',195,40,90],robe:['ghostrobe',[195,40,70]],ex:['ghost'],aura:195}],
['starborn','Starborn','Spirits and constructs',{bg:262,fx:'stars',sk:[262,40,40],eye:['g',[45,100,80]],hair:['crystal',262,50,70],robe:['robe',[262,50,18]],ex:['stars','thirdeye'],aura:268,rays:1}],
['treant','Treefolk','Spirits and constructs',{bg:110,fx:'leaves',sk:[28,35,30],hw:60,hr:1.15,eye:['g',[100,90,60]],hair:['leafy',110,60,38],hat:['antlers',28,35,26],robe:['bark',[28,35,22]],ex:['moss','vines'],aura:110}],
];
const PFI=Object.fromEntries(PFD.map(d=>[d[0],d]));
const PFTINT=[['Original',0],['Ember',-55],['Gold',-30],['Verdant',70],['Ocean',150],['Violet',230],['Rose',290],['Ash',-999]];
let PFN=0;
function pfSvg(k,t){
 const D=PFI[k];if(!D)return'';const s={...PFB,...D[3]};t=t|0;const ash=t===7;const T=ash?0:(PFTINT[t]||[0,0])[1],id='pf'+(++PFN);
 const hh=s.hw*s.hr,cx=200,cy=170,hw=s.hw;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const C=(a,o)=>{let h=a[0]+T,sa=a[1],l=a[2];if(ash){sa*=.12}return`hsl(${(h+720)%360} ${Math.round(sa)}% ${clamp(Math.round(l+(o||0)),2,98)}%)`};
 const F=(a,o)=>`hsl(${a[0]} ${a[1]}% ${clamp(a[2]+(o||0),2,98)}%)`; // untinted
 const sk=s.sk,SK=o=>F(sk,o);
 const bg=(s.bg+T+720)%360,au=s.aura==null?null:(s.aura+T+720)%360,hs=ash?8:60;
 const rnd=(()=>{let a=0;for(const ch of k)a=(a*31+ch.charCodeAt(0))>>>0;return()=>{a=(a+0x6D2B79F5)|0;let q=Math.imul(a^a>>>15,1|a);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296}})();
 const o=[];const add=x=>o.push(x);
 const ell=(x,y,rx,ry,fill,ex)=>add(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${fill}"${ex||''}/>`);
 const pth=(d,fill,ex)=>add(`<path d="${d}" fill="${fill}"${ex||''}/>`);
 const ln=(d,stroke,w,ex)=>add(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ex||''}/>`);
 /* background */
 add(`<defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${bg} ${ash?8:58}% 12%)"/><stop offset="1" stop-color="hsl(${(bg+14)%360} ${ash?6:48}% 34%)"/></linearGradient><radialGradient id="${id}g"><stop offset="0" stop-color="hsl(${au==null?bg:au} ${ash?10:75}% 72%)" stop-opacity=".9"/><stop offset="1" stop-color="hsl(${au==null?bg:au} 70% 60%)" stop-opacity="0"/></radialGradient><radialGradient id="${id}s" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="${SK(9)}"/><stop offset="1" stop-color="${SK(-9)}"/></radialGradient><radialGradient id="${id}v" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient><filter id="${id}f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>`);
 add(`<rect width="400" height="400" fill="url(#${id}b)"/>`);
 const fx=s.fx;
 for(let i=0;i<(fx==='stars'?36:fx==='void'?14:26);i++){const x=rnd()*400,y=rnd()*(fx==='bubbles'||fx==='leaves'||fx==='embers'?400:250),r=.8+rnd()*1.8,a=.35+rnd()*.6;
  if(fx==='stars')add(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${a.toFixed(2)}"/>`);
  else if(fx==='bubbles')add(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(r*3).toFixed(1)}" fill="none" stroke="#fff" stroke-width="1.4" opacity="${(a*.5).toFixed(2)}"/>`);
  else if(fx==='embers')add(`<circle cx="${x.toFixed(0)}" cy="${(400-y*.9).toFixed(0)}" r="${r.toFixed(1)}" fill="hsl(${25+rnd()*25|0} 100% 62%)" opacity="${a.toFixed(2)}"/>`);
  else if(fx==='snow')add(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(r*1.2).toFixed(1)}" fill="#fff" opacity="${(a*.7).toFixed(2)}"/>`);
  else if(fx==='leaves')add(`<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(r*3).toFixed(1)}" ry="${(r*1.4).toFixed(1)}" fill="hsl(${100+rnd()*40|0} 55% 45%)" opacity="${(a*.6).toFixed(2)}" transform="rotate(${rnd()*180|0} ${x.toFixed(0)} ${y.toFixed(0)})"/>`);
  else if(fx==='runes')add(`<path d="M${x.toFixed(0)} ${y.toFixed(0)}l${(r*4).toFixed(0)} ${(r*5).toFixed(0)}m0 -${(r*5).toFixed(0)}l-${(r*4).toFixed(0)} ${(r*5).toFixed(0)}" stroke="hsl(${bg} 80% 75%)" stroke-width="1.2" fill="none" opacity="${(a*.7).toFixed(2)}"/>`);
  else if(fx==='motes')add(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(r*1.2).toFixed(1)}" fill="hsl(${(bg+20)%360} 90% 78%)" opacity="${(a*.8).toFixed(2)}"/>`);
  else add(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(r*14).toFixed(0)}" fill="none" stroke="hsl(${bg} 40% 50%)" stroke-width="1" opacity=".16"/>`)}
 if(au!=null){ell(cx,cy-10,175,175,`url(#${id}g)`,' opacity=".75"');if(s.rays){for(let i=0;i<14;i++){const a=i/14*Math.PI*2;pth(`M${cx} ${cy-10}L${(cx+Math.cos(a-.07)*400).toFixed(0)} ${(cy-10+Math.sin(a-.07)*400).toFixed(0)}L${(cx+Math.cos(a+.07)*400).toFixed(0)} ${(cy-10+Math.sin(a+.07)*400).toFixed(0)}Z`,`hsl(${au} 90% 75%)`,' opacity=".10"')}}}
 /* wings */
 const W=s.wings;
 if(W)for(const sd of[-1,1]){const X=v=>cx+sd*v;
  if(W==='angel'){pth(`M${X(30)} 330C${X(110)} 300 ${X(215)} 220 ${X(190)} 60C${X(150)} 110 ${X(100)} 130 ${X(40)} 200Z`,'hsl(0 0% 94%)',' opacity=".95"');pth(`M${X(30)} 330C${X(100)} 290 ${X(175)} 230 ${X(165)} 110C${X(130)} 150 ${X(90)} 170 ${X(40)} 230Z`,'hsl(0 0% 100%)',' opacity=".9"');for(let i=0;i<5;i++)ln(`M${X(50+i*20)} ${200+i*18}L${X(165-i*8)} ${110+i*40}`,'hsl(215 30% 80%)',1.4,' opacity=".7"')}
  else if(W==='bat'){pth(`M${X(30)} 320L${X(60)} 170L${X(200)} 90L${X(165)} 160L${X(195)} 205L${X(150)} 210L${X(160)} 265L${X(100)} 245L${X(80)} 300Z`,C([270,20,12]),' opacity=".97"');ln(`M${X(40)} 300L${X(200)} 92M${X(60)} 280L${X(195)} 205M${X(60)} 290L${X(158)} 265`,C([270,20,28]),3)}
  else{ell(X(95),235,80,36,'hsl(190 80% 85%)',` opacity=".45" transform="rotate(${sd*-28} ${X(95)} 235)"`);ell(X(85),290,60,26,'hsl(300 80% 85%)',` opacity=".4" transform="rotate(${sd*18} ${X(85)} 290)"`)}}
 /* hood or hair back */
 const hat=s.hat,hr=s.hair,hairC=hr&&hr[0]!=='bald'?C(hr.slice(1)):null;
 const hatN=hat&&typeof hat[0]==='string'?hat[0]:null,hatC=hat?C(hat.slice(1)):null;
 const rb=s.robe,rbC=C(rb[1]),rbD=C(rb[1],-12),rbL=C(rb[1],14);
 if(hatN==='hood'){pth(`M${cx-hw*1.55} 330C${cx-hw*1.7} ${cy-hh*1.0} ${cx-hw*.9} ${cy-hh*1.7} ${cx} ${cy-hh*1.75}C${cx+hw*.9} ${cy-hh*1.7} ${cx+hw*1.7} ${cy-hh*1.0} ${cx+hw*1.55} 330Z`,hatC);ell(cx,cy+8,hw*1.15,hh*1.12,'hsl(250 30% 6%)')}
 if(hairC&&['long','wild','braid','tentacle','flame','crystal','leafy','feather'].includes(hr[0])){
  const st=hr[0];
  if(st==='long'||st==='braid'||st==='tentacle'){pth(`M${cx-hw*1.2} ${cy-hh*.2}C${cx-hw*1.7} ${cy+hh*.9} ${cx-hw*1.5} ${cy+hh*2} ${cx-hw*1.25} 330L${cx+hw*1.25} 330C${cx+hw*1.5} ${cy+hh*2} ${cx+hw*1.7} ${cy+hh*.9} ${cx+hw*1.2} ${cy-hh*.2}Z`,hairC);
   if(st==='tentacle')for(const sd of[-1,1])for(let i=0;i<3;i++)ln(`M${cx+sd*(hw*1.1+i*6)} ${cy+hh*.3+i*30}q${sd*40} 30 ${sd*10} 70t${sd*-20} 50`,hairC,10-i*2)}
  else if(st==='wild'||st==='leafy'||st==='feather'){for(let i=0;i<11;i++){const a=Math.PI*(1.05+i*.09),r=hw*(1.45+rnd()*.5);ell(cx+Math.cos(a)*hw*1.15,cy-hh*.1+Math.sin(a)*hh*1.05,r*.42,r*.28,st==='leafy'?C([hr[1]+rnd()*30,hr[2],hr[3]+rnd()*14]):hairC,` transform="rotate(${(a*57.3+90).toFixed(0)} ${(cx+Math.cos(a)*hw*1.15).toFixed(0)} ${(cy-hh*.1+Math.sin(a)*hh*1.05).toFixed(0)})"`)}}
  else if(st==='flame'){for(let i=0;i<7;i++){const x=cx-hw*1.3+i*hw*.43;pth(`M${x-18} ${cy}Q${x-12} ${cy-hh*1.4-rnd()*50} ${x} ${cy-hh*1.9-rnd()*40}Q${x+14} ${cy-hh*1.2} ${x+20} ${cy}Z`,C([hr[1]-i%3*12,100,55+i%2*10]),' opacity=".92"')}}
  else if(st==='crystal'){for(let i=0;i<7;i++){const x=cx-hw*1.2+i*hw*.4;pth(`M${x-12} ${cy-hh*.3}L${x} ${cy-hh*1.5-rnd()*70}L${x+12} ${cy-hh*.3}Z`,C([hr[1]+i*6,hr[2],hr[3]-i%2*14]),' opacity=".92"')}}}
 /* shoulders */
 const sh=`M8 400C8 340 70 304 ${cx-hw*.85} 292L${cx+hw*.85} 292C330 304 392 340 392 400Z`;
 const rs=rb[0];
 if(rs==='bare'){pth(sh,SK(-4));ln(`M${cx-hw*.5} 300C${cx-30} 360 ${cx-90} 390 ${cx-120} 400M${cx+hw*.5} 300C${cx+30} 360 ${cx+90} 390 ${cx+120} 400`,'hsl(28 40% 22%)',9)}
 else if(rs==='plate'){pth(sh,rbC);pth(`M8 400C8 340 70 304 ${cx-hw*.85} 292L${cx-hw*.85} 330C${cx-120} 335 ${cx-170} 360 ${cx-190} 400Z`,rbL);pth(`M392 400C392 340 330 304 ${cx+hw*.85} 292L${cx+hw*.85} 330C${cx+120} 335 ${cx+170} 360 ${cx+190} 400Z`,rbL);ell(cx-135,330,52,26,rbL,' transform="rotate(-18 '+(cx-135)+' 330)"');ell(cx+135,330,52,26,rbL,' transform="rotate(18 '+(cx+135)+' 330)"');ln(`M${cx-hw*.85} 296C${cx-30} 330 ${cx+30} 330 ${cx+hw*.85} 296`,rbD,6);for(const sd of[-1,1])ln(`M${cx+sd*100} 322C${cx+sd*140} 316 ${cx+sd*170} 330 ${cx+sd*178} 346`,rbD,3,' opacity=".7"')}
 else if(rs==='fur'){pth(sh,rbC);for(let i=0;i<16;i++){const x=cx-hw*1.5+i*hw*.2,y=300+Math.abs(Math.sin(i*1.7))*10;ell(x,y+(i%2)*6,18,14,C([rb[1][0],rb[1][1],rb[1][2]+(i%3)*5]))}}
 else if(rs==='scales'){pth(sh,rbC);for(let r=0;r<5;r++)for(let c=0;c<12;c++){const x=40+c*30+(r%2)*15,y=320+r*20;if(y<398)add(`<path d="M${x-12} ${y}a12 12 0 0 0 24 0" fill="none" stroke="${rbL}" stroke-width="2" opacity=".6"/>`)}}
 else if(rs==='flame'){pth(sh,rbC);for(let i=0;i<8;i++){const x=30+i*48;pth(`M${x-20} 330Q${x-8} ${300-rnd()*30} ${x} ${280-rnd()*30}Q${x+10} 300 ${x+22} 330Z`,C([40,100,55]),' opacity=".85"')}}
 else if(rs==='crystal'){pth(sh,rbC);for(let i=0;i<6;i++){const x=40+i*64;pth(`M${x-18} 340L${x} ${290-rnd()*20}L${x+18} 340Z`,rbL,' opacity=".8"')}}
 else if(rs==='bark'){pth(sh,rbC);for(let i=0;i<9;i++)ln(`M${50+i*38} 400L${60+i*38} 310`,rbD,3,' opacity=".8"')}
 else if(rs==='ghostrobe'){pth(sh,rbC,' opacity=".6"')}
 else if(rs==='rags'){pth(sh,rbC);for(let i=0;i<6;i++)ln(`M${60+i*55} 400l10 -${30+rnd()*30}`,rbD,3,' opacity=".6"')}
 else if(rs==='cloak'){pth(sh,rbC);pth(`M${cx-hw*.85} 292L${cx} 400L${cx+hw*.85} 292Z`,rbD);ell(cx,305,9,9,C([46,70,55]))}
 else{pth(sh,rbC);pth(`M${cx-hw*.75} 292L${cx} 372L${cx+hw*.75} 292Z`,rbD);ln(`M${cx-hw*.75} 292L${cx} 372L${cx+hw*.75} 292`,rbL,4);ln(`M60 400C70 350 110 322 ${cx-hw*.9} 300`,rbL,3,' opacity=".5"')}
 /* neck */
 pth(`M${cx-hw*.4} ${cy+hh*.6}L${cx-hw*.42} 306L${cx+hw*.42} 306L${cx+hw*.4} ${cy+hh*.6}Z`,SK(-14));
 pth(`M${cx-hw*.4} ${cy+hh*.9}Q${cx} ${cy+hh*1.3} ${cx+hw*.4} ${cy+hh*.9}L${cx+hw*.4} ${cy+hh*.6}L${cx-hw*.4} ${cy+hh*.6}Z`,SK(-26),' opacity=".55"');
 if(s.ex.includes('gills'))for(const sd of[-1,1])for(let i=0;i<3;i++)ln(`M${cx+sd*hw*.3} ${cy+hh*.78+i*9}l${sd*hw*.28} 4`,SK(-34),2.5);
 /* beard back / ears */
 const ear=s.ear;
 for(const sd of[-1,1]){const ex=cx+sd*hw;
  if(ear===0||ear===4)ell(ex,cy+hh*.08,hw*.14,hw*.22,SK(-3));
  else if(ear===1)pth(`M${ex-sd*4} ${cy-hh*.08}L${ex+sd*hw*.62} ${cy-hh*.42}L${ex+sd*hw*.08} ${cy+hh*.34}Z`,SK(-2));
  else if(ear===2)pth(`M${ex-sd*4} ${cy-hh*.02}L${ex+sd*hw*1.05} ${cy-hh*.5}L${ex+sd*hw*.1} ${cy+hh*.3}Z`,SK(-2));
  else if(ear===3){pth(`M${ex-sd*3} ${cy-hh*.2}L${ex+sd*hw*.7} ${cy-hh*.5}L${ex+sd*hw*.62} ${cy+hh*.2}L${ex+sd*hw*.2} ${cy+hh*.3}Z`,C([sk[0]+30,70,60]),' opacity=".9"');for(let i=0;i<3;i++)ln(`M${ex+sd*hw*.05} ${cy-hh*.02+i*7}L${ex+sd*hw*.6} ${cy-hh*.35+i*14}`,SK(-30),1.6)}
  else if(ear===5){pth(`M${cx+sd*hw*.2} ${cy-hh*.75}L${cx+sd*hw*.7} ${cy-hh*1.45}L${cx+sd*hw*1.05} ${cy-hh*.5}Z`,SK(-6));pth(`M${cx+sd*hw*.42} ${cy-hh*.8}L${cx+sd*hw*.7} ${cy-hh*1.2}L${cx+sd*hw*.86} ${cy-hh*.62}Z`,'hsl(350 50% 65%)',' opacity=".7"');ell(ex,cy+hh*.08,hw*.12,hw*.2,SK(-3))}}
 /* head */
 ell(cx,cy,hw,hh,`url(#${id}s)`);
 if(s.age){ell(cx,cy,hw,hh,'none',` stroke="${SK(-20)}" stroke-width="1" opacity=".5"`)}
 /* skull overlay */
 const skull=s.ex.includes('skull')||k==='skeleton'||k==='lich';
 if(skull){const sc=skull&&(k==='death'||k==='reaper')?'hsl(45 15% 90%)':SK(8);ell(cx,cy-hh*.02,hw,hh,sc);ell(cx-hw*.4,cy-hh*.02,hw*.26,hw*.3,'hsl(250 30% 5%)');ell(cx+hw*.4,cy-hh*.02,hw*.26,hw*.3,'hsl(250 30% 5%)');pth(`M${cx} ${cy+hh*.12}l-${hw*.1} ${hw*.2}h${hw*.2}Z`,'hsl(250 30% 8%)');for(let i=-3;i<=3;i++)ln(`M${cx+i*hw*.14} ${cy+hh*.58}v${hw*.2}`,'hsl(250 20% 20%)',2);ln(`M${cx-hw*.5} ${cy+hh*.58}H${cx+hw*.5}`,'hsl(250 20% 20%)',2)}
 /* face */
 const ey=cy-hh*.06,exx=hw*.4,mood=s.mood,E=s.eye;
 if(!skull){
  /* extras under features */
  if(s.ex.includes('scales'))for(let r=0;r<5;r++)for(let c=0;c<5;c++){const x=cx-hw*.9+c*hw*.45+(r%2)*hw*.22,y=cy-hh*.5+r*hh*.3;add(`<path d="M${(x-7).toFixed(0)} ${y.toFixed(0)}a7 7 0 0 0 14 0" fill="none" stroke="${SK(-22)}" stroke-width="1.3" opacity=".55"/>`)}
  if(s.ex.includes('stripes'))for(const sd of[-1,1])for(let i=0;i<3;i++)ln(`M${cx+sd*hw*.95} ${cy-hh*.12+i*hh*.16}L${cx+sd*hw*.58} ${cy-hh*.04+i*hh*.14}`,SK(-38),3.2);
  if(s.ex.includes('cracks'))ln(`M${cx-hw*.6} ${cy-hh*.7}l${hw*.2} ${hh*.3}l-${hw*.1} ${hh*.2}M${cx+hw*.5} ${cy+hh*.1}l-${hw*.2} ${hh*.25}l${hw*.1} ${hh*.2}`,SK(-38),2.4);
  if(s.ex.includes('moss'))for(let i=0;i<5;i++)ell(cx-hw*.8+rnd()*hw*1.6,cy-hh*.8+rnd()*hh*.5,hw*.2,hw*.1,'hsl(110 45% 34%)',' opacity=".8"');
  if(s.ex.includes('rivets'))for(const [px,py] of[[-.8,-.5],[.8,-.5],[-.8,.5],[.8,.5]])ell(cx+px*hw,cy+py*hh,3.2,3.2,SK(-30));
  if(s.ex.includes('tattoo'))ln(`M${cx-hw*.7} ${cy-hh*.3}q${hw*.2} ${hh*.4} ${hw*.05} ${hh*.8}M${cx+hw*.7} ${cy-hh*.3}q-${hw*.2} ${hh*.4} -${hw*.05} ${hh*.8}`,'hsl(210 60% 36%)',3,' opacity=".8"');
  if(s.ex.includes('freckles'))for(const sd of[-1,1])for(let i=0;i<5;i++)ell(cx+sd*(hw*.22+(i%3)*hw*.13),cy+hh*.17+Math.floor(i/3)*8,1.7,1.7,SK(-30));
  if(s.ex.includes('blush'))for(const sd of[-1,1])ell(cx+sd*hw*.55,cy+hh*.22,hw*.2,hw*.12,'hsl(355 70% 65%)',' opacity=".35"');
  if(s.ex.includes('stitches'))ln(`M${cx-hw*.7} ${cy-hh*.5}L${cx-hw*.3} ${cy-hh*.25}M${cx-hw*.62} ${cy-hh*.48}l6 8M${cx-hw*.5} ${cy-hh*.4}l6 8`,'hsl(0 0% 14%)',2);
  if(s.ex.includes('thirdeye')){ell(cx,cy-hh*.5,hw*.14,hw*.08,'hsl(250 30% 8%)');ell(cx,cy-hh*.5,hw*.07,hw*.07,`hsl(${(au==null?bg:au)} 100% 72%)`);ell(cx,cy-hh*.5,hw*.26,hw*.2,`hsl(${(au==null?bg:au)} 100% 70%)`,` filter="url(#${id}f)" opacity=".6"`)}
  if(s.ex.includes('runes'))ln(`M${cx-hw*.12} ${cy-hh*.72}v${hh*.16}M${cx-hw*.18} ${cy-hh*.66}h${hw*.12}M${cx+hw*.55} ${cy-hh*.1}l${hw*.12} ${hh*.12}m0 -${hh*.12}l-${hw*.12} ${hh*.12}`,`hsl(${(au==null?bg:au)} 100% 72%)`,2.4);
  /* eyes */
  for(const sd of[-1,1]){const x=cx+sd*exx;
   if(E[0]==='c')ln(`M${x-hw*.2} ${ey}Q${x} ${ey+hw*.12} ${x+hw*.2} ${ey}`,SK(-45),3);
   else if(E[0]==='g'){ell(x,ey,hw*.2,hw*.13,'hsl(250 30% 6%)');ell(x,ey,hw*.17,hw*.1,C(E[1]),` filter="url(#${id}f)" opacity=".95"`);ell(x,ey,hw*.14,hw*.085,C(E[1],14))}
   else if(E[0]==='d'){ell(x,ey,hw*.19,hw*.17,'hsl(250 30% 5%)');ell(x,ey+2,hw*.06,hw*.06,C(E[1]),` filter="url(#${id}f)"`)}
   else if(E[0]==='y'){ell(x,ey,hw*.2,hw*.12,'hsl(40 20% 95%)');ell(x,ey,hw*.11,hw*.11,C(E[1]));ell(x,ey,hw*.035,hw*.11,'hsl(250 30% 6%)')}
   else{ell(x,ey,hw*.19,hw*.115,'hsl(40 20% 97%)');ell(x+sd*-1,ey+1,hw*.095,hw*.095,C(E[1]));ell(x+sd*-1,ey+1,hw*.045,hw*.045,'hsl(250 30% 6%)');ell(x-3,ey-3,hw*.025,hw*.025,'#fff')}
   if(E[0]!=='c'&&E[0]!=='d'&&!['mask'].includes(s.ex[0]))ln(`M${x-hw*.22} ${ey-hw*.19+(mood==='a'?sd*-1*-4:0)}Q${x} ${ey-hw*.3+(mood==='s'?4:0)} ${x+hw*.22} ${ey-hw*.19+(mood==='a'?sd*-4:0)}`,k==='elderman'||k==='elderwoman'||k==='ancient'||s.age>1?'hsl(0 0% 85%)':SK(-42),hw*.07)}
  /* nose + mouth */
  ln(`M${cx} ${ey+hw*.1}q${-hw*.07} ${hw*.28} ${hw*.03} ${hw*.31}`,SK(-30),2.2);
  const my=cy+hh*.46;
  if(mood==='a')ln(`M${cx-hw*.28} ${my+4}Q${cx} ${my-5} ${cx+hw*.28} ${my+4}`,'hsl(0 40% 28%)',3);
  else if(mood==='h')ln(`M${cx-hw*.28} ${my}Q${cx+hw*.08} ${my+hw*.17} ${cx+hw*.3} ${my-hw*.06}`,'hsl(0 40% 30%)',3);
  else if(mood==='s')ln(`M${cx-hw*.2} ${my+3}Q${cx} ${my-2} ${cx+hw*.2} ${my+3}`,'hsl(0 30% 34%)',2.6);
  else ln(`M${cx-hw*.2} ${my}Q${cx} ${my+hw*.08} ${cx+hw*.2} ${my}`,'hsl(0 40% 32%)',2.8);
  if(s.fang)for(const sd of[-1,1])pth(`M${cx+sd*hw*.17} ${my}l${sd*3} ${hw*.2}l${-sd*7} ${-hw*.2}Z`,'#fff');
  if(s.tusk)for(const sd of[-1,1])pth(`M${cx+sd*hw*.26} ${my+3}q${sd*6} ${-hw*.35} ${sd*1} ${-hw*.38}q${sd*-3} ${hw*.2} ${sd*-8} ${hw*.4}Z`,'hsl(45 30% 90%)');
  if(s.ex.includes('whiskers'))for(const sd of[-1,1])for(let i=0;i<2;i++)ln(`M${cx+sd*hw*.3} ${my-hw*.1+i*7}l${sd*hw*.5} ${-6+i*9}`,'hsl(0 0% 92%)',1.3,' opacity=".8"');
  if(s.ex.includes('wrinkles')){ln(`M${cx-hw*.5} ${cy-hh*.5}q${hw*.5} -8 ${hw}  0M${cx-hw*.42} ${cy-hh*.4}q${hw*.42} -7 ${hw*.84} 0`,SK(-30),1.6,' opacity=".7"');for(const sd of[-1,1])ln(`M${cx+sd*hw*.45} ${cy+hh*.12}q${sd*8} ${hh*.2} 0 ${hh*.36}`,SK(-30),1.5,' opacity=".7"')}
  if(s.ex.includes('scar'))ln(`M${cx+hw*.66} ${cy+hh*.0}L${cx+hw*.34} ${cy+hh*.46}M${cx+hw*.6} ${cy+hh*.12}l-9 -5M${cx+hw*.52} ${cy+hh*.24}l-9 -5M${cx+hw*.44} ${cy+hh*.36}l-9 -5`,'hsl(0 40% 48%)',2.4);
  if(s.ex.includes('wart'))ell(cx+hw*.4,cy+hh*.32,3,3,SK(-18));
  if(s.ex.includes('stubble'))for(let i=0;i<30;i++){const a=rnd()*Math.PI,x=cx+Math.cos(a)*hw*.8*rnd(),y=cy+hh*.3+Math.abs(Math.sin(a))*hh*.55*rnd();add(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1" fill="${SK(-30)}" opacity=".6"/>`)}
  if(s.ex.includes('soot'))for(const sd of[-1,1])ell(cx+sd*hw*.5,cy+hh*.2,hw*.22,hw*.1,'hsl(0 0% 12%)',' opacity=".35"');
  if(s.ex.includes('mask')&&(hatN==='hood'||k==='assassin'||k==='executioner'))pth(`M${cx-hw} ${cy-hh*.1}Q${cx} ${cy+hh*.3} ${cx+hw} ${cy-hh*.1}L${cx+hw} ${cy+hh*1.05}Q${cx} ${cy+hh*1.35} ${cx-hw} ${cy+hh*1.05}Z`,'hsl(250 20% 9%)',' opacity=".95"')}
 /* ghost fade */
 if(s.ex.includes('ghost'))add(`<rect x="0" y="250" width="400" height="150" fill="url(#${id}b)" opacity=".55"/>`);
 /* beard */
 if(s.beard&&!skull){const bc=C(s.beard.slice(1)),b=s.beard[0];
  if(b==='short')pth(`M${cx-hw*.98} ${cy-hh*.05}C${cx-hw*1.05} ${cy+hh*.95} ${cx-hw*.4} ${cy+hh*1.22} ${cx} ${cy+hh*1.22}C${cx+hw*.4} ${cy+hh*1.22} ${cx+hw*1.05} ${cy+hh*.95} ${cx+hw*.98} ${cy-hh*.05}C${cx+hw*.9} ${cy+hh*.3} ${cx+hw*.6} ${cy+hh*.36} ${cx} ${cy+hh*.38}C${cx-hw*.6} ${cy+hh*.36} ${cx-hw*.9} ${cy+hh*.3} ${cx-hw*.98} ${cy-hh*.05}Z`,bc);
  else if(b==='long'||b==='braid'){pth(`M${cx-hw*1.0} ${cy-hh*.05}C${cx-hw*1.2} ${cy+hh*1.3} ${cx-hw*.4} ${cy+hh*2} ${cx} ${cy+hh*2.3}C${cx+hw*.4} ${cy+hh*2} ${cx+hw*1.2} ${cy+hh*1.3} ${cx+hw*1.0} ${cy-hh*.05}C${cx+hw*.9} ${cy+hh*.3} ${cx+hw*.6} ${cy+hh*.34} ${cx} ${cy+hh*.36}C${cx-hw*.6} ${cy+hh*.34} ${cx-hw*.9} ${cy+hh*.3} ${cx-hw*1.0} ${cy-hh*.05}Z`,bc);if(b==='braid')for(const sd of[-1,1]){ln(`M${cx+sd*hw*.35} ${cy+hh*1.2}v${hh*.9}`,C([s.beard[1],s.beard[2],s.beard[3]-12]),9);ell(cx+sd*hw*.35,cy+hh*2.2,6,6,C([46,80,56]))}}
  else if(b==='goat')pth(`M${cx-hw*.3} ${cy+hh*.62}Q${cx} ${cy+hh*1.5} ${cx+hw*.3} ${cy+hh*.62}Q${cx} ${cy+hh*.5} ${cx-hw*.3} ${cy+hh*.62}Z`,bc);
  if(b!=='goat')ln(`M${cx-hw*.28} ${cy+hh*.5}Q${cx} ${cy+hh*.38} ${cx+hw*.28} ${cy+hh*.5}`,bc,hw*.1)}
 /* hair front */
 if(hairC&&!skull){const st=hr[0];
  if(['short','long','braid','wild','tentacle','feather','leafy'].includes(st))pth(`M${cx-hw*1.08} ${cy-hh*.1}C${cx-hw*1.2} ${cy-hh*1.15} ${cx-hw*.5} ${cy-hh*1.35} ${cx} ${cy-hh*1.3}C${cx+hw*.5} ${cy-hh*1.35} ${cx+hw*1.2} ${cy-hh*1.15} ${cx+hw*1.08} ${cy-hh*.1}C${cx+hw*.95} ${cy-hh*.65} ${cx+hw*.4} ${cy-hh*.7} ${cx+hw*.05} ${cy-hh*.62}C${cx-hw*.4} ${cy-hh*.78} ${cx-hw*.9} ${cy-hh*.6} ${cx-hw*1.08} ${cy-hh*.1}Z`,hairC);
  else if(st==='mohawk')pth(`M${cx-hw*.2} ${cy-hh*.9}L${cx-hw*.12} ${cy-hh*1.55}L${cx+hw*.05} ${cy-hh*1.3}L${cx+hw*.14} ${cy-hh*1.6}L${cx+hw*.22} ${cy-hh*.9}Z`,hairC);
  else if(st==='slick')pth(`M${cx-hw*1.02} ${cy-hh*.1}C${cx-hw*1.1} ${cy-hh*1.1} ${cx+hw*.4} ${cy-hh*1.4} ${cx+hw*1.02} ${cy-hh*.1}C${cx+hw*.6} ${cy-hh*.62} ${cx} ${cy-hh*.5} ${cx-hw*.5} ${cy-hh*.64}Z`,hairC);
  else if(st==='topknot'){pth(`M${cx-hw*1.02} ${cy-hh*.1}C${cx-hw*1.1} ${cy-hh*1.1} ${cx+hw*1.1} ${cy-hh*1.1} ${cx+hw*1.02} ${cy-hh*.1}C${cx+hw*.7} ${cy-hh*.62} ${cx-hw*.7} ${cy-hh*.62} ${cx-hw*1.02} ${cy-hh*.1}Z`,hairC);ell(cx,cy-hh*1.4,hw*.26,hw*.3,hairC)}
  else if(st==='bun'){pth(`M${cx-hw*1.02} ${cy-hh*.1}C${cx-hw*1.1} ${cy-hh*1.1} ${cx+hw*1.1} ${cy-hh*1.1} ${cx+hw*1.02} ${cy-hh*.1}C${cx+hw*.7} ${cy-hh*.62} ${cx-hw*.7} ${cy-hh*.62} ${cx-hw*1.02} ${cy-hh*.1}Z`,hairC);ell(cx,cy-hh*1.4,hw*.36,hw*.3,hairC)}
  else if(st==='flame'||st==='crystal'){}
  if(st==='braid')for(const sd of[-1,1]){ln(`M${cx+sd*hw*1.1} ${cy+hh*.1}q${sd*10} ${hh*.9} ${sd*-10} ${hh*1.5}`,C([hr[1],hr[2],hr[3]-10]),11);ell(cx+sd*hw*1.0,cy+hh*1.6,6,6,C([46,80,56]))}}
 /* headgear */
 const HT=(hh*1.0);
 if(hatN==='hood'){const rim=C(hat.slice(1),-10);ln(`M${cx-hw*1.2} ${cy+hh*.9}C${cx-hw*1.4} ${cy-hh*.2} ${cx-hw*1.05} ${cy-hh*1.1} ${cx} ${cy-hh*1.22}C${cx+hw*1.05} ${cy-hh*1.1} ${cx+hw*1.4} ${cy-hh*.2} ${cx+hw*1.2} ${cy+hh*.9}`,rim,10);
  pth(`M${cx-hw*1.2} ${cy-hh*.2}C${cx-hw*1.1} ${cy-hh*1.1} ${cx+hw*1.1} ${cy-hh*1.1} ${cx+hw*1.2} ${cy-hh*.2}C${cx+hw*.9} ${cy-hh*.3} ${cx-hw*.9} ${cy-hh*.3} ${cx-hw*1.2} ${cy-hh*.2}Z`,hatC)}
 else if(hatN==='wizard'||hatN==='witch'){const bend=hatN==='witch';pth(`M${cx-hw*1.6} ${cy-hh*.72}Q${cx} ${cy-hh*.5} ${cx+hw*1.6} ${cy-hh*.72}Q${cx} ${cy-hh*.9} ${cx-hw*1.6} ${cy-hh*.72}Z`,C(hat.slice(1),-6));
  pth(bend?`M${cx-hw*.95} ${cy-hh*.76}Q${cx-hw*.5} ${cy-hh*1.9} ${cx+hw*.1} ${cy-hh*2.1}Q${cx+hw*.7} ${cy-hh*2.2} ${cx+hw*.85} ${cy-hh*1.9}Q${cx+hw*.4} ${cy-hh*1.9} ${cx+hw*.9} ${cy-hh*.76}Z`:`M${cx-hw*.95} ${cy-hh*.76}Q${cx-hw*.4} ${cy-hh*1.6} ${cx+hw*.18} ${cy-hh*2.2}Q${cx+hw*.55} ${cy-hh*1.5} ${cx+hw*.95} ${cy-hh*.76}Z`,hatC);
  ln(`M${cx-hw*.97} ${cy-hh*.78}Q${cx} ${cy-hh*.64} ${cx+hw*.97} ${cy-hh*.78}`,C([46,80,56]),6);
  if(!bend){add(`<path d="M${cx-hw*.2} ${cy-hh*1.3}l4 9 9 .5-7 6 2 9-8-5-8 5 2-9-7-6 9-.5z" fill="hsl(48 95% 70%)"/>`)}else ell(cx,cy-hh*.76,9,7,C([46,70,55]))}
 else if(hatN==='crown'||hatN==='tiara'||hatN==='circlet'){const gold=C(hat.slice(1)),tall=hatN==='crown'?1:hatN==='tiara'?.65:.0;
  if(tall){pth(`M${cx-hw*.9} ${cy-hh*.62}L${cx-hw*.95} ${cy-hh*(.62+tall*.75)}L${cx-hw*.5} ${cy-hh*(.62+tall*.4)}L${cx-hw*.2} ${cy-hh*(.62+tall*.95)}L${cx+hw*.2*0} ${cy-hh*(.62+tall*.4)}L${cx+hw*.2} ${cy-hh*(.62+tall*.95)}L${cx+hw*.5} ${cy-hh*(.62+tall*.4)}L${cx+hw*.95} ${cy-hh*(.62+tall*.75)}L${cx+hw*.9} ${cy-hh*.62}Z`,gold);for(const x of[-.95,-.2,.2,.95])ell(cx+x*hw,cy-hh*(.62+tall*(Math.abs(x)>.5?.75:.95)),4,4,'hsl(350 80% 62%)')}
  ln(`M${cx-hw*.92} ${cy-hh*.55}Q${cx} ${cy-hh*.78} ${cx+hw*.92} ${cy-hh*.55}`,gold,hatN==='circlet'?4:7);ell(cx,cy-hh*.67,hatN==='circlet'?5:6,hatN==='circlet'?5:6,hatN==='circlet'?C([hat[1]+120,80,60]):'hsl(190 80% 65%)')}
 else if(hatN==='helm'||hatN==='helmwings'){const m=C(hat.slice(1));pth(`M${cx-hw*1.12} ${cy+hh*.2}L${cx-hw*1.1} ${cy-hh*.5}C${cx-hw*1.1} ${cy-hh*1.4} ${cx+hw*1.1} ${cy-hh*1.4} ${cx+hw*1.1} ${cy-hh*.5}L${cx+hw*1.12} ${cy+hh*.2}L${cx+hw*.82} ${cy+hh*.1}L${cx+hw*.82} ${cy-hh*.38}L${cx-hw*.82} ${cy-hh*.38}L${cx-hw*.82} ${cy+hh*.1}Z`,m);pth(`M${cx-hw*.12} ${cy-hh*.38}L${cx+hw*.12} ${cy-hh*.38}L${cx+hw*.1} ${cy+hh*.35}L${cx-hw*.1} ${cy+hh*.35}Z`,C(hat.slice(1),-8));ln(`M${cx} ${cy-hh*1.3}V${cy-hh*.5}`,C(hat.slice(1),16),4);
  if(hatN==='helmwings')for(const sd of[-1,1])pth(`M${cx+sd*hw*1.08} ${cy-hh*.6}Q${cx+sd*hw*1.9} ${cy-hh*.9} ${cx+sd*hw*1.6} ${cy-hh*1.4}Q${cx+sd*hw*1.3} ${cy-hh*1.0} ${cx+sd*hw*1.05} ${cy-hh*.9}Z`,'hsl(0 0% 96%)')}
 else if(hatN==='horns'){const hc=C(hat.slice(1));for(const sd of[-1,1])pth(`M${cx+sd*hw*.5} ${cy-hh*.85}C${cx+sd*hw*1.2} ${cy-hh*1.05} ${cx+sd*hw*1.3} ${cy-hh*1.55} ${cx+sd*hw*.95} ${cy-hh*1.8}C${cx+sd*hw*1.0} ${cy-hh*1.4} ${cx+sd*hw*.8} ${cy-hh*1.1} ${cx+sd*hw*.3} ${cy-hh*.95}Z`,hc)}
 else if(hatN==='antlers'){const hc=C(hat.slice(1));for(const sd of[-1,1]){ln(`M${cx+sd*hw*.4} ${cy-hh*.9}Q${cx+sd*hw*1.1} ${cy-hh*1.4} ${cx+sd*hw*.9} ${cy-hh*2.0}M${cx+sd*hw*.85} ${cy-hh*1.3}q${sd*hw*.5} ${-hh*.05} ${sd*hw*.6} ${-hh*.45}M${cx+sd*hw*.95} ${cy-hh*1.6}q${sd*-hw*.3} ${-hh*.1} ${sd*-hw*.3} ${-hh*.35}`,hc,8)}}
 else if(hatN==='halo'){ell(cx,cy-hh*1.45,hw*.95,hw*.28,'none',` stroke="${C(hat.slice(1),10)}" stroke-width="8" filter="url(#${id}f)" opacity=".8"`);ell(cx,cy-hh*1.45,hw*.95,hw*.28,'none',` stroke="${C(hat.slice(1),12)}" stroke-width="5"`)}
 else if(hatN==='cap'){pth(`M${cx-hw*1.1} ${cy-hh*.35}C${cx-hw*1.1} ${cy-hh*1.3} ${cx+hw*1.1} ${cy-hh*1.3} ${cx+hw*1.1} ${cy-hh*.35}Z`,hatC);pth(`M${cx-hw*1.25} ${cy-hh*.35}Q${cx} ${cy-hh*.2} ${cx+hw*1.25} ${cy-hh*.35}L${cx+hw*1.1} ${cy-hh*.5}L${cx-hw*1.1} ${cy-hh*.5}Z`,C(hat.slice(1),-8))}
 else if(hatN==='tricorn'){pth(`M${cx-hw*1.7} ${cy-hh*.55}L${cx-hw*.8} ${cy-hh*1.45}L${cx+hw*.8} ${cy-hh*1.45}L${cx+hw*1.7} ${cy-hh*.55}Q${cx} ${cy-hh*.3} ${cx-hw*1.7} ${cy-hh*.55}Z`,hatC);ln(`M${cx-hw*1.6} ${cy-hh*.55}Q${cx} ${cy-hh*.3} ${cx+hw*1.6} ${cy-hh*.55}`,C([46,80,56]),3);add(`<path d="M${cx+hw*.8} ${cy-hh*1.3}q${hw*.7} -${hh*.3} ${hw*.5} ${hh*.5}" stroke="hsl(0 0% 94%)" stroke-width="7" fill="none" stroke-linecap="round"/>`)}
 else if(hatN==='turban'){pth(`M${cx-hw*1.1} ${cy-hh*.3}C${cx-hw*1.2} ${cy-hh*1.4} ${cx+hw*1.2} ${cy-hh*1.4} ${cx+hw*1.1} ${cy-hh*.3}C${cx+hw*.5} ${cy-hh*.62} ${cx-hw*.5} ${cy-hh*.62} ${cx-hw*1.1} ${cy-hh*.3}Z`,hatC);for(let i=0;i<4;i++)ln(`M${cx-hw*1.05+i*5} ${cy-hh*(.5+i*.2)}Q${cx} ${cy-hh*(.7+i*.2)} ${cx+hw*1.05-i*5} ${cy-hh*(.5+i*.2)}`,C(hat.slice(1),-12),2.6);ell(cx,cy-hh*.62,8,8,'hsl(350 80% 60%)')}
 else if(hatN==='coral'){for(let i=0;i<7;i++){const x=cx-hw*.9+i*hw*.3,h=hh*(.35+rnd()*.5);ln(`M${x} ${cy-hh*.75}q${(rnd()-.5)*20} ${-h*.5} ${(rnd()-.5)*30} ${-h}`,C([hat[1]+i*8,hat[2],hat[3]]),7)}}
 else if(hatN==='leaves'){for(let i=0;i<9;i++){const a=Math.PI*(1.1+i*.1),x=cx+Math.cos(a)*hw*1.05,y=cy+Math.sin(a)*hh*1.0;ell(x,y,13,6,C([hat[1]+(i%3)*12,hat[2],hat[3]+(i%2)*8]),` transform="rotate(${(a*57.3+90).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"`);if(i%3===0)ell(x,y-6,4,4,'hsl(350 70% 62%)')}}
 else if(hatN==='crest'){const hc=C(hat.slice(1));for(let i=0;i<5;i++)pth(`M${cx-hw*.5+i*hw*.25} ${cy-hh*.9}L${cx-hw*.4+i*hw*.25} ${cy-hh*(1.3+(i%2)*.25)}L${cx-hw*.3+i*hw*.25} ${cy-hh*.9}Z`,hc)}
 else if(hatN==='feathers'||hatN==='feathercap'){if(hatN==='feathercap')pth(`M${cx-hw*1.1} ${cy-hh*.35}C${cx-hw*1.1} ${cy-hh*1.1} ${cx+hw*1.1} ${cy-hh*1.1} ${cx+hw*1.1} ${cy-hh*.35}Z`,hatC);for(let i=0;i<4;i++){const a=-.9+i*.45,x=cx+hw*.7;pth(`M${x} ${cy-hh*.95}q${Math.sin(a)*60} ${-hh*.5-Math.cos(a)*30} ${Math.sin(a)*90+10} ${-hh*.8-i*8}q${-20} ${hh*.3} ${-14} ${hh*.8}Z`,C([hat[1]+i*30,70,52]))}}
 else if(hatN==='goggles'){ln(`M${cx-hw*1.1} ${cy-hh*.5}Q${cx} ${cy-hh*.7} ${cx+hw*1.1} ${cy-hh*.5}`,'hsl(28 40% 22%)',9);for(const sd of[-1,1]){ell(cx+sd*hw*.45,cy-hh*.72,hw*.3,hw*.3,'hsl(40 60% 50%)');ell(cx+sd*hw*.45,cy-hh*.72,hw*.22,hw*.22,'hsl(190 70% 70%)',' opacity=".8"')}}
 else if(hatN==='glasses'){for(const sd of[-1,1])ell(cx+sd*exx,ey,hw*.27,hw*.22,'none',' stroke="hsl(45 70% 55%)" stroke-width="3"');ln(`M${cx-hw*.13} ${ey}H${cx+hw*.13}`,'hsl(45 70% 55%)',3)}
 else if(hatN==='mask'){pth(`M${cx-hw*.95} ${ey-hw*.3}Q${cx} ${ey-hw*.6} ${cx+hw*.95} ${ey-hw*.3}L${cx+hw*.85} ${ey+hw*.3}Q${cx} ${ey+hw*.1} ${cx-hw*.85} ${ey+hw*.3}Z`,hatC);for(const sd of[-1,1])ell(cx+sd*exx,ey,hw*.17,hw*.11,'hsl(250 30% 6%)')}
 else if(hatN==='strawhat'){pth(`M${cx-hw*1.9} ${cy-hh*.62}Q${cx} ${cy-hh*.35} ${cx+hw*1.9} ${cy-hh*.62}Q${cx} ${cy-hh*.95} ${cx-hw*1.9} ${cy-hh*.62}Z`,hatC);pth(`M${cx-hw*.95} ${cy-hh*.72}C${cx-hw*.9} ${cy-hh*1.5} ${cx+hw*.9} ${cy-hh*1.5} ${cx+hw*.95} ${cy-hh*.72}Z`,C(hat.slice(1),8));ln(`M${cx-hw*.95} ${cy-hh*.8}Q${cx} ${cy-hh*.62} ${cx+hw*.95} ${cy-hh*.8}`,'hsl(0 50% 40%)',5)}
 else if(hatN==='jester'){const a=C([hat[1],hat[2],hat[3]]),b=C([hat[1]+160,70,48]);pth(`M${cx-hw*1.0} ${cy-hh*.5}Q${cx-hw*2.2} ${cy-hh*1.1} ${cx-hw*1.7} ${cy-hh*1.7}Q${cx-hw*.7} ${cy-hh*1.1} ${cx} ${cy-hh*1.05}Z`,a);pth(`M${cx+hw*1.0} ${cy-hh*.5}Q${cx+hw*2.2} ${cy-hh*1.1} ${cx+hw*1.7} ${cy-hh*1.7}Q${cx+hw*.7} ${cy-hh*1.1} ${cx} ${cy-hh*1.05}Z`,b);pth(`M${cx-hw*1.02} ${cy-hh*.5}Q${cx} ${cy-hh*.7} ${cx+hw*1.02} ${cy-hh*.5}L${cx+hw*1.0} ${cy-hh*.8}Q${cx} ${cy-hh*1.05} ${cx-hw*1.0} ${cy-hh*.8}Z`,C([46,80,56]));ell(cx-hw*1.7,cy-hh*1.7,8,8,'hsl(48 90% 62%)');ell(cx+hw*1.7,cy-hh*1.7,8,8,'hsl(48 90% 62%)')}
 else if(hatN==='wrap'){pth(`M${cx-hw*1.08} ${cy-hh*.1}C${cx-hw*1.1} ${cy-hh*1.1} ${cx+hw*1.1} ${cy-hh*1.1} ${cx+hw*1.08} ${cy-hh*.1}C${cx+hw*.6} ${cy-hh*.62} ${cx-hw*.6} ${cy-hh*.62} ${cx-hw*1.08} ${cy-hh*.1}Z`,hatC)}
 else if(hatN==='gears'){for(const [dx,dy,r] of[[-.7,-1.1,.32],[.55,-1.3,.4],[0,-.95,.22]]){const x=cx+dx*hw,y=cy+dy*hh,R=r*hw;add(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${R.toFixed(0)}" fill="${hatC}" stroke="${C(hat.slice(1),-14)}" stroke-width="${(R*.3).toFixed(0)}" stroke-dasharray="${(R*.5).toFixed(0)} ${(R*.4).toFixed(0)}"/>`);ell(x,y,R*.4,R*.4,'hsl(250 20% 10%)')}}
 else if(hatN==='skullcrown'){}
 /* neck collars for hood/cloak etc skipped */
 /* vines */
 if(s.ex.includes('vines')||s.ex.includes('stars')){for(let i=0;i<(s.ex.includes('stars')?14:8);i++){const x=cx-hw*.9+rnd()*hw*1.8,y=cy-hh*.9+rnd()*hh*1.9;if(s.ex.includes('stars'))ell(x,y,1.8,1.8,'#fff',' opacity=".9"');else ell(x,y,7,3.5,'hsl(110 55% 40%)',` transform="rotate(${rnd()*180|0} ${x.toFixed(0)} ${y.toFixed(0)})" opacity=".9"`)}}
 if(s.ex.includes('diamonds'))for(const sd of[-1,1])pth(`M${cx+sd*hw*.7} ${cy+hh*.05}l${hw*.12} ${hw*.14}l-${hw*.12} ${hw*.14}l-${hw*.12} -${hw*.14}Z`,'hsl(280 70% 50%)',' opacity=".8"');
 if(s.ex.includes('patch'))pth(`M${cx+hw*.2} ${ey-hw*.2}h${hw*.4}v${hw*.35}h-${hw*.4}Z`,'hsl(250 20% 8%)');
 if(s.ex.includes('skullneck'))for(let i=0;i<4;i++)ell(cx-hw*.9+i*hw*.6,308+Math.abs(i-1.5)*-4,7,8,'hsl(45 15% 88%)');
 add(`<rect width="400" height="400" fill="url(#${id}v)"/>`);
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">${o.join('')}</svg>`;
}
const pfGroup=()=>PFCATS.map(c=>[c,PFD.filter(d=>d[2]===c)]);
/* the portrait picker: pick a bust, pick a colour mood, and it becomes the entry's first image */
const PFS={t:0,q:''};
function pfGrid(e){const q=PFS.q.trim().toLowerCase(),cur=e.pf&&e.pf.k;
 const out=pfGroup().map(([c,rows])=>{const m=rows.filter(d=>!q||(d[1]+' '+c+' '+d[0]).toLowerCase().includes(q));
  return m.length?`<h4>${esc(c)}</h4><div class="pfgr">${m.map(d=>`<button type="button" class="pfc${d[0]===cur?' on':''}" data-pf="${d[0]}" title="${esc(d[1])}" aria-label="${esc(d[1])}"><span class="pfi">${pfSvg(d[0],PFS.t)}</span><small>${esc(d[1])}</small></button>`).join('')}</div>`:''}).join('');
 return out||'<p class="icn">No portrait matches that. Try a word like elf, queen, ghost or dragon.</p>'}
function pfPicker(e){if(!e)return;PFS.t=e.pf?e.pf.t|0:0;PFS.q='';
 const tints=()=>PFTINT.map(([n,h],i)=>`<button type="button" class="pft${i===PFS.t?' on':''}" data-pft="${i}" title="${esc(n)}" aria-label="${esc(n)} colours" style="--h:${h===-999?0:(222+h+720)%360};--s:${h===-999?'0%':'60%'}"></button>`).join('');
 mdl(`<h2>Choose a portrait</h2><p>Pick a painted portrait for ${esc(e.name||'this character')}. It becomes their first image, and you can swap it for your own picture at any time.</p><div class="pfbar"><input class="icq" id="pfq" placeholder="Search portraits… (try elf, queen, ghost, dragon)" autocomplete="off" aria-label="Search portraits"><div class="pfts" id="pfts" aria-label="Colour mood">${tints()}</div></div><div class="icg pfscroll" id="pfg">${pfGrid(e)}</div><div class="row"><span class="icc">${PFD.length} portraits, drawn by Loomwright</span><button class="btn" data-mclose>Close</button></div>`,
  ev=>{const b=ev.target.closest('[data-pf]'),t=ev.target.closest('[data-pft]');
   if(b){mclose();pfApply(e,b.dataset.pf,PFS.t)}
   else if(t){PFS.t=+t.dataset.pft;$('#pfg').innerHTML=pfGrid(e);$('#pfts').innerHTML=tints()}},
  ev=>{if(ev.type==='input'&&ev.target.id==='pfq'){PFS.q=ev.target.value;$('#pfg').innerHTML=pfGrid(e)}});
 setTimeout(()=>{const q=$('#pfq');q&&q.focus()},40)}
async function pfApply(e,k,t){const svg=pfSvg(k,t),id='img'+uid();
 try{await IDB.put(id,new Blob([svg],{type:'image/svg+xml'}))}catch(x){toast('Sorry, that portrait could not be saved.');return}
 e.imgs=e.imgs||[];const old=e.pf&&e.pf.id;
 if(old){const i=e.imgs.indexOf(old);if(i>=0)e.imgs.splice(i,1);IDB.del(old).catch(()=>{})}
 e.imgs.unshift(id);e.pf={k,t:t|0,id};save();renderSheet()}

/* ---------- /Portraits ---------- */

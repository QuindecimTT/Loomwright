"""Builds the icon library and writes it into ../index.html between the two markers

    /* ---------- Icons ---------- */   ...   /* ---------- /Icons ---------- */

Run from inside _claude-dev-notes:   python3 scripts/mkicons.py [path-to-fontawesome-free]

Most icons come from Font Awesome Free (https://fontawesome.com, icons licensed CC BY 4.0).
The credit is shown in the icon picker and in README.txt. A few fantasy icons that Font Awesome
Free does not have (sword, axe, bow, castle...) are drawn here and belong to Loomwright.
To add or remove an icon, edit CATS below and run this script again.
"""
import math, os, re, sys

FA = sys.argv[1] if len(sys.argv) > 1 else '/opt/npm-tools/node_modules/@fortawesome/fontawesome-free'
INDEX = '../index.html'

# ---- icons we draw ourselves (512 x 512 grid) ----
def rect(x, y, w, h, hole=False):
    return f'M{x} {y}V{y+h}H{x+w}V{y}Z' if hole else f'M{x} {y}H{x+w}V{y+h}H{x}Z'

def circ(cx, cy, r, hole=False):
    s = 0 if hole else 1
    return f'M{cx-r} {cy}a{r} {r} 0 1 {s} {2*r} 0a{r} {r} 0 1 {s} {-2*r} 0Z'

def poly(pts):
    return 'M' + 'L'.join(f'{round(x,1)} {round(y,1)}' for x, y in pts) + 'Z'

def rot(pts, deg, cx=256, cy=256, s=1.0):
    a = math.radians(deg); c, n = math.cos(a), math.sin(a)
    return [(cx + ((x - cx) * c - (y - cy) * n) * s, cy + ((x - cx) * n + (y - cy) * c) * s) for x, y in pts]

def sword_parts(deg=0, s=1.0):
    blade = [(256, 4), (324, 76), (316, 330), (196, 330), (188, 76)]
    guard = [(104, 330), (408, 330), (408, 378), (104, 378)]
    grip = [(228, 378), (284, 378), (284, 440), (228, 440)]
    out = [poly(rot(p, deg, s=s)) for p in (blade, guard, grip)]
    px, py = rot([(256, 468)], deg, s=s)[0]
    out.append(circ(round(px, 1), round(py, 1), round(36 * s, 1)))
    return out

def custom():
    d = {}
    d['sword'] = (512, ''.join(sword_parts(0, 1.0)) + rect(250, 70, 12, 236, True))
    d['swords'] = (512, ''.join(sword_parts(-45, 1.0) + sword_parts(45, 1.0)))
    # axe: shaft + crescent head
    d['axe'] = (512, rect(236, 24, 48, 456) + circ(260, 478, 26) +
        'M240 48C150 16 62 48 16 112C60 164 60 236 16 288C62 352 150 384 240 352Z')
    # bow with arrow
    d['bow'] = (512,
        'M150 22C396 74 466 414 150 490C268 410 296 118 150 22Z' +
        rect(138, 22, 24, 468) + rect(56, 243, 420, 26) + poly([(508, 256), (448, 216), (448, 296)]) +
        poly([(56, 256), (26, 220), (66, 220), (96, 256)]) + poly([(56, 256), (26, 292), (66, 292), (96, 256)]))
    # castle with gate and windows
    def merlons(x0, w, y, n, h=30):
        m = w / (2 * n - 1)
        return ''.join(rect(round(x0 + 2 * i * m, 1), y - h, round(m, 1), h + 2) for i in range(n))
    castle = (rect(44, 160, 112, 312) + merlons(44, 112, 160, 3) +
              rect(356, 160, 112, 312) + merlons(356, 112, 160, 3) +
              rect(176, 92, 160, 380) + merlons(176, 160, 92, 4) +
              rect(150, 250, 212, 222) +
              rect(86, 250, 28, 56, True) + rect(398, 250, 28, 56, True) + rect(238, 152, 36, 72, True) +
              'M226 472H286V396A30 30 0 0 0 226 396Z')
    d['castle'] = (512, castle)
    # cauldron with bubbles
    d['cauldron'] = (512,
        rect(60, 176, 392, 44) +
        'M84 214H428C436 340 380 420 316 436H196C132 420 76 340 84 214Z' +
        poly([(150, 424), (116, 490), (170, 490), (206, 430)]) + poly([(362, 424), (396, 490), (342, 490), (306, 430)]) +
        circ(190, 118, 30) + circ(276, 74, 22) + circ(334, 128, 18) + circ(250, 142, 12))
    # crystal ball on a stand
    d['crystal-ball'] = (512,
        circ(256, 216, 172) + circ(184, 150, 26, True) + circ(222, 118, 11, True) +
        'M138 372Q256 440 374 372L420 482H92Z')
    return d

# ---- the library: (category, [(key, label, search words)]) ----
CATS = [
 ('People', [
  ('user','Person','villager commoner'),('user-tie','Noble','lord lady official steward'),('user-ninja','Rogue','assassin thief'),
  ('user-secret','Spy','agent hidden shadow'),('user-shield','Guardian','guard knight protector'),('user-graduate','Scholar','student sage mage'),
  ('person-dress','Lady','woman queen'),('child','Child','youth'),('people-group','Folk','race people tribe crowd'),
  ('person-praying','Devout','priest cleric monk'),('person-hiking','Wanderer','traveler ranger scout'),('person-rays','Chosen','hero spirit aura'),
  ('masks-theater','Performer','bard actor drama'),('mask','Masked','disguise'),('user-astronaut','Spacefarer','pilot explorer'),
  ('hat-wizard','Wizard','mage sorcerer witch'),('crown','Crown','king queen ruler royal')]),
 ('Creatures', [
  ('dragon','Dragon','wyrm beast monster'),('paw','Beast','animal wolf bear'),('cat','Cat','feline'),('dog','Dog','hound wolf'),
  ('horse','Horse','steed mount'),('crow','Crow','raven bird omen'),('dove','Dove','bird peace'),('fish','Fish','sea'),
  ('frog','Frog','toad swamp'),('spider','Spider','arachnid'),('bug','Insect','beetle'),('worm','Serpent','worm snake'),
  ('skull','Skull','death undead'),('ghost','Spirit','ghost phantom haunt'),('bone','Bones','remains'),
  ('robot','Automaton','golem construct'),('otter','Otter','river'),('hippo','Hippo','giant')]),
 ('Places', [
  ('castle','Castle','keep fortress'),('chess-rook','Tower','rook stronghold'),('landmark','Great hall','court palace'),
  ('building-columns','Academy','library temple forum'),('house','Home','house cottage'),('city','City','town'),
  ('tent','Tent','camp'),('campground','Camp','campfire'),('igloo','Igloo','ice'),('mountain','Mountain','peak'),
  ('volcano','Volcano','lava'),('tree','Tree','forest wood'),('water','Waters','sea river lake ocean'),('bridge','Bridge','crossing'),
  ('torii-gate','Shrine gate','torii'),('place-of-worship','Temple','shrine holy'),('church','Chapel','church'),
  ('dungeon','Dungeon','prison'),('door-open','Doorway','door portal'),('archway','Archway','gate'),
  ('monument','Monument','obelisk statue'),('tower-observation','Watchtower','lookout'),('anchor','Port','harbor dock'),
  ('ship','Ship','boat vessel'),('signs-post','Crossroads','signpost'),('map','Map','chart'),
  ('map-location-dot','Place','location pin'),('globe','World','globe'),('earth-americas','Planet','earth realm'),
  ('route','Route','road journey'),('store','Market','shop'),('industry','Forge works','factory mill'),
  ('bed','Inn','tavern rest'),('mound','Hill','barrow')]),
 ('Weapons and tools', [
  ('sword','Sword','blade'),('swords','Crossed swords','war battle'),('axe','Axe','chop'),('bow','Bow','arrow archer'),
  ('shield-halved','Shield','defense heraldry'),('vest','Armor','armour mail'),('hammer','Hammer','smith'),
  ('screwdriver-wrench','Tools','craft'),('gavel','Gavel','law judge'),('bomb','Bomb','explosive'),
  ('broom','Broom','witch'),('shoe-prints','Tracks','footprints')]),
 ('Treasure and objects', [
  ('key','Key','lock'),('lock','Lock','sealed'),('gem','Gem','jewel crystal'),('ring','Ring','jewelry'),
  ('scroll','Scroll','document letter'),('book','Book','tome'),('book-open','Open book','lore'),
  ('book-skull','Forbidden tome','grimoire necronomicon'),('feather-pointed','Quill','writing'),('pen-nib','Pen','ink'),
  ('flask','Potion','alchemy'),('vial','Vial','elixir'),('mortar-pestle','Herbalism','herbs'),('bell','Bell','alarm'),
  ('lightbulb','Idea','invention'),('hourglass','Hourglass','time'),('compass','Compass','navigate'),
  ('coins','Coins','gold money'),('sack-dollar','Treasure','loot'),('box-open','Chest','crate'),('vault','Vault','safe'),
  ('trophy','Trophy','prize'),('award','Honor','ribbon medal'),('flag','Banner','flag standard'),('cube','Relic','artifact'),
  ('shirt','Garb','clothing'),('glasses','Spectacles','lenses'),('puzzle-piece','Puzzle','riddle'),
  ('cauldron','Cauldron','brew witch'),('crystal-ball','Crystal ball','seer scrying')]),
 ('Food and music', [
  ('wine-glass','Wine','drink'),('mug-hot','Brew','tea ale'),('utensils','Feast','meal'),('bread-slice','Bread','bakery'),
  ('apple-whole','Fruit','apple orchard'),('carrot','Vegetable','farm'),('wheat-awn','Grain','harvest'),
  ('music','Song','music'),('guitar','Lute','instrument'),('drum','Drum','war drum'),('dice-d20','Fate','dice luck game')]),
 ('Magic and elements', [
  ('wand-magic-sparkles','Wand','spell staff'),('hand-sparkles','Spellcasting','magic'),
  ('atom','Arcane','energy'),('fire','Fire','flame'),('snowflake','Frost','ice cold'),('bolt','Lightning','thunder'),
  ('droplet','Water drop','tide'),('wind','Wind','air'),('tornado','Tornado','storm'),('cloud-bolt','Storm','thunderstorm'),
  ('moon','Moon','night'),('sun','Sun','day'),('star','Star','celestial'),('meteor','Meteor','comet'),
  ('yin-yang','Balance','duality'),('ankh','Life','eternal'),('infinity','Infinity','eternity'),('spiral','Spiral','vortex'),
  ('biohazard','Plague','disease poison'),('radiation','Fallout','radiance'),('explosion','Blast','burst'),
  ('rainbow','Rainbow','bridge'),('leaf','Leaf','nature'),('seedling','Sprout','growth plant'),('spa','Lotus','bloom'),
  ('clover','Clover','luck'),('eye','Eye','sight seer'),('brain','Mind','psionic'),('heart','Heart','love'),
  ('heart-crack','Heartbreak','grief'),('dna','Bloodline','lineage'),('fingerprint','Identity','mark'),
  ('hand','Hand','palm'),('hand-fist','Fist','strength fight'),('skull-crossbones','Danger','death poison')]),
 ('Society and ideas', [
  ('scale-balanced','Justice','law'),('handshake','Alliance','pact treaty'),('peace','Peace','truce'),('link','Bond','chain'),
  ('chain-broken','Freedom','broken chains rebel'),('circle-nodes','Network','web'),('ranking-star','Rank','order'),
  ('timeline','Timeline','history'),('language','Language','tongue'),('sitemap','Hierarchy','order chart')])]

def load(key, mine):
    if key in mine:
        return mine[key]
    p = os.path.join(FA, 'svgs', 'solid', key + '.svg')
    if not os.path.exists(p):
        raise SystemExit('Missing Font Awesome icon: ' + key)
    s = open(p, encoding='utf-8').read()
    w = int(re.search(r'viewBox="0 0 (\d+) 512"', s).group(1))
    d = ''.join(re.findall(r'<path[^>]* d="([^"]+)"', s))
    return (w, d)

def build():
    mine = custom()
    icons, seen = {}, set()
    cats = []
    for cat, items in CATS:
        row = []
        for key, label, words in items:
            if key in seen:
                raise SystemExit('Duplicate icon: ' + key)
            seen.add(key)
            icons[key] = load(key, mine)
            row.append([key, label, words])
        cats.append([cat, row])
    q = lambda v: "'" + v.replace("\\", "\\\\").replace("'", "\\'") + "'"
    js = ["/* ---------- Icons ---------- */",
          "/* Generated by _claude-dev-notes/scripts/mkicons.py. Most icons: Font Awesome Free by Fonticons, Inc. (CC BY 4.0, https://fontawesome.com/license/free). Sword, axe, bow, castle, cauldron and crystal ball: drawn for Loomwright. */",
          "const ICONS={" + ",".join(f"{q(k)}:[{w},{q(d)}]" for k, (w, d) in icons.items()) + "};",
          "const ICON_CATS=" + "[" + ",".join(f"[{q(c)},[" + ",".join(f"[{q(a)},{q(b)},{q(w)}]" for a, b, w in r) + "]]" for c, r in cats) + "];",
          "const icon=(k,cls)=>{const i=ICONS[k];return i?`<svg class=\"ic${cls?' '+cls:''}\" viewBox=\"0 0 ${i[0]} 512\" aria-hidden=\"true\"><path d=\"${i[1]}\"/></svg>`:''};",
          "/* ---------- /Icons ---------- */"]
    return '\n'.join(js), len(icons)

if __name__ == '__main__':
    block, n = build()
    s = open(INDEX, encoding='utf-8').read()
    i = s.index('/* ---------- Icons ---------- */')
    j = s.index('/* ---------- /Icons ---------- */') + len('/* ---------- /Icons ---------- */')
    s = s[:i] + block + s[j:]
    open(INDEX, 'w', encoding='utf-8').write(s)
    print(f'{n} icons written ({len(block)//1024} KB)')

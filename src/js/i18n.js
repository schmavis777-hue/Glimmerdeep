// ---------- Sprachen ----------
const TXT = {
  de: {
    game: 'GLIMMERTIEF',
    title_sub: 'Eine Reise zum erloschenen Licht',
    play: 'Spielen', echo: 'Echohalle', settings: 'Einstellungen', controls: 'Steuerung', quitGame: 'Spiel beenden',
    lang: 'Sprache', langname: 'Deutsch', music: 'Musik', sfx: 'Effekte', shake: 'Bildschirmwackeln',
    rumble: 'Controller-Vibration', timer: 'Spielzeit anzeigen', fullscreen: 'Vollbild', on: 'An', off: 'Aus',
    resume: 'Weiterspielen', map: 'Karte', quitTitle: 'Speichern & zum Titel', leaveEcho: 'Echohalle verlassen',
    back: 'Zurück', paused: 'PAUSE',
    slots: 'Spielstand wählen', slot: 'Platz', empty: '– leer –', delHint: 'Entf / Y-Taste: Spielstand löschen',
    delConfirm: 'Diesen Spielstand wirklich löschen?', yes: 'Ja', no: 'Nein',
    modeTitle: 'Schwierigkeit wählen',
    modes: [
      ['Leicht', 'Weniger Schaden, schwächere Wächter. Für die Geschichte.'],
      ['Normal', 'Die Reise, wie sie gedacht ist.'],
      ['Hardcore', 'Ein Leben. Wer erlischt, verliert den Spielstand für immer.']
    ],
    press: 'Drücke eine beliebige Taste',
    ctl: [
      ['Bewegen', 'Pfeiltasten / WASD', 'Linker Stick / Steuerkreuz'],
      ['Springen (halten = höher)', 'Leertaste / Z', 'A'],
      ['Schlagen', 'X / J  (+▲▼ nach oben/unten)', 'X'],
      ['Glutsprint', 'C / Shift', 'B / RB / RT'],
      ['Lichtschlag', 'V', 'Y'],
      ['Heilen (halten, kostet Glut)', 'F', 'LB / LT'],
      ['Rasten / Lesen / Interagieren', '▲', 'Stick nach oben'],
      ['Karte', 'M / Tab', 'Select / View'],
      ['Pause', 'Esc / P', 'Start / Menu'],
      ['Vollbild', 'F11 / Alt+Enter', '']
    ],
    ctlHead: ['Aktion', 'Tastatur', 'Controller'],
    menuHint: '▲▼ wählen   ◀▶ ändern   Enter / A bestätigen   Esc / B zurück',
    closeHint: 'Esc / B – zurück',
    rest: '▲ Rasten', read: '▲ Lesen', touch: '▲ Berühren', enterEcho: '▲ Echo betreten',
    saved: 'Glut bewahrt – Spiel gespeichert',
    shard1: 'Glutsplitter gefunden (1/2)',
    shard2t: 'Herzglut vervollständigt',
    shard2: ['Drei Splitter verschmelzen zu einer neuen Herzglut.', 'Deine maximale Gesundheit steigt.'],
    core: 'Glutkern erhalten', newab: 'Neue Fähigkeit: ', upgrade: 'Verbesserung: ',
    hint_x: 'Rissiges Gestein. Mit genug Schwung könnte es brechen …',
    hint_t: 'Dornenranken versperren den Weg. Sie scheuen das Licht.',
    hint_d: 'Ein Siegel. Es verlangt nach Glutkernen',
    hint_shaft: 'Der Schacht ist zu hoch und zu glatt …',
    hint_pit: 'Zu weit für einen einzigen Sprung.',
    door_open: 'Das Siegel erkennt deine Glutkerne.',
    intro_t: 'Glimmertief',
    intro: [
      'Einst brannte im Herzen der Tiefe das Urlicht. Es wärmte jeden Hain, jede Werkstatt, jeden Stern im Archiv.',
      'Dann kam die Verlöschende – und das Licht erlosch.',
      'Du bist Funke, die letzte wandernde Glut.',
      'Bezwinge die sieben Wächter, nimm ihre Glutkerne und entzünde das Urlicht neu.'
    ],
    final_t: 'Die Verlöschende ist vergangen',
    final: ['Das Urlicht wartet. Tritt heran und drücke ▲.'],
    end: [
      'Funke trat in das erloschene Herz der Tiefe.',
      'Die sieben Glutkerne erwachten – Asche, Zahnrad, Stern, Blüte, Spiegel, Frost und Sand.',
      'Und das Urlicht atmete wieder.',
      'Licht floss durch die Adern von Glimmertief: durch den Aschenhain, die Gießerei, das Archiv, bis in die tiefsten Dünen.',
      'Die Schwärze wich. Zum ersten Mal seit tausend Jahren drehten sich die Zahnräder im Licht.',
      'Ein einziger kleiner Funke war genug.'
    ],
    end_title: 'ENDE', st_time: 'Spielzeit', st_deaths: 'Erloschen', st_comp: 'Abschluss', st_mode: 'Modus',
    thanks: 'Danke fürs Spielen!', to_title: 'Enter – zum Titel',
    mapt: 'Karte von Glimmertief', map_hint: 'M / Esc – schließen',
    lg_shrine: 'Rastschrein', lg_boss: 'Wächter', lg_shard: 'Glutsplitter', lg_here: 'Du',
    died: 'Erloschen …', hcDied: 'Deine Glut ist für immer erloschen.', hcDied2: 'Der Hardcore-Spielstand wurde gelöscht.',
    glow: 'Glut', cont_key: 'Enter / A – weiter',
    echoTitle: 'Echohalle', echoSub: 'Kämpfe erneut gegen die Echos besiegter Wächter',
    echoLocked: '??? (noch nicht besiegt)', best: 'Bestzeit', marathon: 'Echo-Marathon (alle Wächter)',
    marathonLocked: 'Echo-Marathon – besiege zuerst alle Wächter',
    victory: 'Sieg!', echoTime: 'Zeit', newBest: 'Neue Bestzeit!', echoFail: 'Das Echo hat gesiegt',
    marathonDone: 'Marathon vollendet!', next: 'Nächster Wächter …',
    hp: 'Leben',
    zones: {
      A: ['Aschenhain', 'Wo die Glut zuerst erkaltete'],
      U: ['Uhrwerkgießerei', 'Zahnräder, die nie stillstehen'],
      N: ['Sternenarchiv', 'Jeder Stern ein vergessener Name'],
      B: ['Glasblütengarten', 'Blumen, die wie Glocken klingen'],
      C: ['Spiegelsee', 'Wo du dir selbst begegnest'],
      F: ['Frostgewölbe', 'Die Kälte zwischen den Sternen'],
      Y: ['Versunkene Dünen', 'Sand, der sich an alles erinnert'],
      H: ['Herz der Tiefe', 'Das letzte Licht']
    },
    bosses: [
      ['Brannhorn', 'der Aschenhirsch'],
      ['Kurbelmutter', 'Herrin der Zahnräder'],
      ['Der Sternbinder', 'Hüter des Archivs'],
      ['Liora', 'die Glasblüte'],
      ['Das Spiegelbild', 'dein anderes Ich'],
      ['Hrimgard', 'die Frostwächterin'],
      ['Ossar', 'der Dünenwurm'],
      ['Die Verlöschende', 'Schatten des Urlichts'],
      ['Schwelgeist', 'der Ruhelose'],
      ['Der Uhrmacher', 'der die Zeit verlor']
    ],
    rewards: [
      ['ab', 'Glutsprint', 'Drücke C / Shift (Controller: B), um nach vorn zu schießen – auch in der Luft.', 'Rissiges Gestein zerbricht unter deinem Sprint.'],
      ['ab', 'Rankengriff', 'Halte dich im Sprung an Wänden fest und stoße dich mit Springen ab.', 'Steile Schächte halten dich nicht mehr auf.'],
      ['ab', 'Aschenschwinge', 'Drücke in der Luft erneut Springen.', 'Breite Abgründe lassen sich nun überwinden.'],
      ['ab', 'Lichtschlag', 'Drücke V (Controller: Y), um einen Lichtstrahl zu schleudern. Kostet Glut.', 'Licht verbrennt die Dornenranken.'],
      ['up', 'Spiegelherz', 'Heilen geht deutlich schneller.', ''],
      ['up', 'Frostmantel', 'Nach einem Treffer bleibst du länger unverwundbar.', ''],
      ['up', 'Dünenatem', 'Deine Schläge sammeln mehr Glut.', ''],
      ['end', '', '', ''],
      ['up', 'Glutklinge I', 'Deine Schläge richten mehr Schaden an.', ''],
      ['up', 'Glutklinge II', 'Deine Klinge glüht noch heller und trifft härter.', '']
    ],
    lore: {
      '9,3': '»Wer zum Herzen will, braucht die Glut der sieben Wächter.«',
      '10,3': '»Halte F, wenn du still stehst, und deine Glut schließt deine Wunden.«',
      '7,4': '»Brannhorn wacht im Westen des Hains. Weiche seinem Sprung aus – und schlage zu, wenn er gegen die Wand kracht.«',
      '5,5': '»Die Gießerei stand nie still. Selbst als die Arbeiter gingen, drehten sich die Räder weiter.«',
      '2,4': '»Über der Gießerei liegt das Archiv. Der Schacht dorthin ist glatt – nur wer sich festhält, steigt.«',
      '7,0': '»Jeder Stern hier oben trägt den Namen von jemandem, der vergessen wurde.«',
      '9,1': '»Östlich des Archivs klafft ein Abgrund. Wer ihn überqueren will, braucht Asche unter den Flügeln.«',
      '13,2': '»Die Glasblüten klingen, wenn Licht sie berührt. Seit Jahren sind sie stumm.«',
      '18,3': '»Wer in den See blickt, sieht nicht sich selbst – sondern das, was er fürchtet.«',
      '16,10': '»Hrimgard bewacht die Kälte, damit sie nicht nach oben steigt. Sie hat vergessen, warum.«',
      '8,8': '»Unter dem Sand liegt eine ganze Stadt. Ossar frisst jeden, der nach ihr gräbt.«',
      '4,10': '»Hier schlug das Herz. Hier wird es wieder schlagen.«',
      '3,9': '»Die Verlöschende war einst Licht wie du. Sie vergaß, wofür sie leuchtete.«'
    }
  },
  en: {
    game: 'GLIMMERDEEP',
    title_sub: 'A journey to the extinguished light',
    play: 'Play', echo: 'Hall of Echoes', settings: 'Settings', controls: 'Controls', quitGame: 'Quit game',
    lang: 'Language', langname: 'English', music: 'Music', sfx: 'Effects', shake: 'Screen shake',
    rumble: 'Controller rumble', timer: 'Show play time', fullscreen: 'Fullscreen', on: 'On', off: 'Off',
    resume: 'Resume', map: 'Map', quitTitle: 'Save & return to title', leaveEcho: 'Leave the Hall of Echoes',
    back: 'Back', paused: 'PAUSED',
    slots: 'Choose a save', slot: 'Slot', empty: '– empty –', delHint: 'Del / Y button: delete save',
    delConfirm: 'Really delete this save?', yes: 'Yes', no: 'No',
    modeTitle: 'Choose difficulty',
    modes: [
      ['Easy', 'Less damage, weaker Wardens. For the story.'],
      ['Normal', 'The journey as intended.'],
      ['Hardcore', 'One life. If you are extinguished, the save is lost forever.']
    ],
    press: 'Press any key',
    ctl: [
      ['Move', 'Arrow keys / WASD', 'Left stick / D-pad'],
      ['Jump (hold = higher)', 'Space / Z', 'A'],
      ['Strike', 'X / J  (+▲▼ up/down)', 'X'],
      ['Ember Dash', 'C / Shift', 'B / RB / RT'],
      ['Light Strike', 'V', 'Y'],
      ['Heal (hold, costs Glow)', 'F', 'LB / LT'],
      ['Rest / Read / Interact', '▲', 'Stick up'],
      ['Map', 'M / Tab', 'Select / View'],
      ['Pause', 'Esc / P', 'Start / Menu'],
      ['Fullscreen', 'F11 / Alt+Enter', '']
    ],
    ctlHead: ['Action', 'Keyboard', 'Controller'],
    menuHint: '▲▼ select   ◀▶ change   Enter / A confirm   Esc / B back',
    closeHint: 'Esc / B – back',
    rest: '▲ Rest', read: '▲ Read', touch: '▲ Touch', enterEcho: '▲ Enter the echo',
    saved: 'Glow kept – game saved',
    shard1: 'Ember shard found (1/2)',
    shard2t: 'Heart Ember complete',
    shard2: ['Three shards fuse into a new Heart Ember.', 'Your maximum health increases.'],
    core: 'Core obtained', newab: 'New ability: ', upgrade: 'Upgrade: ',
    hint_x: 'Cracked rock. With enough momentum it might break …',
    hint_t: 'Thorny vines block the way. They fear the light.',
    hint_d: 'A seal. It hungers for cores',
    hint_shaft: 'The shaft is too high and too smooth …',
    hint_pit: 'Too far for a single jump.',
    door_open: 'The seal recognises your cores.',
    intro_t: 'Glimmerdeep',
    intro: [
      'Once, the Primal Light burned in the heart of the deep. It warmed every grove, every workshop, every star in the archive.',
      'Then the Extinguisher came – and the light went out.',
      'You are Ember, the last wandering spark.',
      'Defeat the seven Wardens, claim their cores and rekindle the Primal Light.'
    ],
    final_t: 'The Extinguisher has faded',
    final: ['The Primal Light is waiting. Step closer and press ▲.'],
    end: [
      'Ember stepped into the dead heart of the deep.',
      'The seven cores awoke – ash, gear, star, bloom, mirror, frost and sand.',
      'And the Primal Light breathed again.',
      'Light flowed through the veins of Glimmerdeep: through the Ashen Grove, the Foundry, the Archive, down to the deepest dunes.',
      'The darkness withdrew. For the first time in a thousand years, the gears turned in the light.',
      'A single small spark was enough.'
    ],
    end_title: 'THE END', st_time: 'Play time', st_deaths: 'Extinguished', st_comp: 'Completion', st_mode: 'Mode',
    thanks: 'Thank you for playing!', to_title: 'Enter – to title',
    mapt: 'Map of Glimmerdeep', map_hint: 'M / Esc – close',
    lg_shrine: 'Shrine', lg_boss: 'Warden', lg_shard: 'Ember shard', lg_here: 'You',
    died: 'Extinguished …', hcDied: 'Your glow has gone out for good.', hcDied2: 'The Hardcore save has been deleted.',
    glow: 'Glow', cont_key: 'Enter / A – continue',
    echoTitle: 'Hall of Echoes', echoSub: 'Fight the echoes of defeated Wardens again',
    echoLocked: '??? (not yet defeated)', best: 'Best', marathon: 'Echo Gauntlet (all Wardens)',
    marathonLocked: 'Echo Gauntlet – defeat all Wardens first',
    victory: 'Victory!', echoTime: 'Time', newBest: 'New best time!', echoFail: 'The echo prevailed',
    marathonDone: 'Gauntlet complete!', next: 'Next Warden …',
    hp: 'Health',
    zones: {
      A: ['Ashen Grove', 'Where the embers first went cold'],
      U: ['Clockwork Foundry', 'Gears that never rest'],
      N: ['Star Archive', 'Every star a forgotten name'],
      B: ['Glassbloom Garden', 'Flowers that chime like bells'],
      C: ['Mirror Lake', 'Where you meet yourself'],
      F: ['Frost Vaults', 'The cold between the stars'],
      Y: ['Sunken Dunes', 'Sand that remembers everything'],
      H: ['Heart of the Deep', 'The last light']
    },
    bosses: [
      ['Brannhorn', 'the Ash Stag'],
      ['Mother Crank', 'Mistress of Gears'],
      ['The Starbinder', 'Keeper of the Archive'],
      ['Liora', 'the Glassbloom'],
      ['The Reflection', 'your other self'],
      ['Hrimgard', 'the Frost Warden'],
      ['Ossar', 'the Dune Wyrm'],
      ['The Extinguisher', 'Shadow of the Primal Light'],
      ['Smoulder', 'the Restless'],
      ['The Clockmaker', 'who lost his time']
    ],
    rewards: [
      ['ab', 'Ember Dash', 'Press C / Shift (controller: B) to shoot forward – in the air too.', 'Cracked rock shatters under your dash.'],
      ['ab', 'Vine Grip', 'Cling to walls mid-jump and push off with Jump.', 'Steep shafts no longer stop you.'],
      ['ab', 'Ash Wings', 'Press Jump again in mid-air.', 'Wide chasms can now be crossed.'],
      ['ab', 'Light Strike', 'Press V (controller: Y) to hurl a beam of light. Costs Glow.', 'Light burns away the thorny vines.'],
      ['up', 'Mirror Heart', 'Healing is much faster.', ''],
      ['up', 'Frost Mantle', 'You stay invulnerable longer after being hit.', ''],
      ['up', 'Dune Breath', 'Your strikes gather more Glow.', ''],
      ['end', '', '', ''],
      ['up', 'Ember Blade I', 'Your strikes deal more damage.', ''],
      ['up', 'Ember Blade II', 'Your blade burns even brighter and hits harder.', '']
    ],
    lore: {
      '9,3': '"Whoever seeks the Heart needs the glow of the seven Wardens."',
      '10,3': '"Hold F while standing still, and your glow will close your wounds."',
      '7,4': '"Brannhorn guards the west of the grove. Dodge his leap – and strike when he crashes into the wall."',
      '5,5': '"The foundry never stopped. Even when the workers left, the wheels kept turning."',
      '2,4': '"Above the foundry lies the archive. The shaft is smooth – only those who hold on will rise."',
      '7,0': '"Every star up here bears the name of someone who was forgotten."',
      '9,1': '"East of the archive a chasm gapes. To cross it, you need ash beneath your wings."',
      '13,2': '"The glassblooms chime when light touches them. They have been silent for years."',
      '18,3': '"Whoever looks into the lake does not see themselves – but what they fear."',
      '16,10': '"Hrimgard guards the cold so it cannot rise. She has forgotten why."',
      '8,8': '"Beneath the sand lies a whole city. Ossar devours anyone who digs for it."',
      '4,10': '"Here the Heart once beat. Here it will beat again."',
      '3,9': '"The Extinguisher was once light like you. She forgot what she was shining for."'
    }
  }
};
const L = () => TXT[SET.lang] || TXT.de;

// ----- Erweiterung: weitere Wächter, Talismane, Händler, Prolog -----
TXT.de.bosses.push(
  ['Die Archivarin', 'Hüterin verbotener Seiten'], ['Dornkelch', 'die bittere Blüte'], ['Der Ertrunkene', 'Koloss vom Seegrund'],
  ['Brumm', 'der Eisgolem'], ['Das Glasauge', 'das alles sieht'], ['Der Herzwächter', 'letzte Mauer des Urlichts'],
  ['Aerol', 'der Sturmkönig'], ['Der Wolkenwal', 'Sänger der Höhen'], ['Zephyra', 'die Windblüte'],
  ['Nebelzahn', 'die Moorhexe'], ['Der Schlammkoloss', 'aus dem tiefsten Tümpel'], ['Die Irrlicht-Mutter', 'die Verlockende'],
  ['Der Obsidianwächter', 'Schild der Feste'], ['Das Magmaherz', 'das niemals schläft'], ['Die Schmiedin', 'Herrin der Ambosse'],
  ['Varn', 'der Glutdrache'], ['Echo des Hirschs', 'erinnerte Wut'], ['Echo der Blüte', 'erinnerter Glanz'],
  ['Die Spiegelscherbe', 'zersplittertes Ich'], ['Der Namenlose', 'Uhrwerk ohne Zeit'], ['Der Urschatten', 'was vor dem Licht war']
);
TXT.en.bosses.push(
  ['The Archivist', 'Keeper of forbidden pages'], ['Thornchalice', 'the bitter bloom'], ['The Drowned', 'Colossus of the lakebed'],
  ['Brumm', 'the Ice Golem'], ['The Glass Eye', 'that sees all'], ['The Heartwarden', 'last wall of the Primal Light'],
  ['Aerol', 'the Storm King'], ['The Cloud Whale', 'Singer of the heights'], ['Zephyra', 'the Windbloom'],
  ['Mistfang', 'the Marsh Witch'], ['The Mud Colossus', 'from the deepest pool'], ['The Wisp Mother', 'the Alluring'],
  ['The Obsidian Warden', 'Shield of the Keep'], ['The Magma Heart', 'that never sleeps'], ['The Smith', 'Mistress of Anvils'],
  ['Varn', 'the Ember Drake'], ['Echo of the Stag', 'remembered rage'], ['Echo of the Bloom', 'remembered radiance'],
  ['The Mirror Shard', 'a shattered self'], ['The Nameless', 'clockwork without time'], ['The Primordial Shadow', 'what came before the light']
);
Object.assign(TXT.de.zones, {
  W: ['Wolkenhöhen', 'Wo die Tiefe den Himmel berührt'], M: ['Nebelmoor', 'Nichts hier ist, wie es scheint'],
  O: ['Obsidianfeste', 'Schwarzes Glas und rote Glut'], E: ['Echolabyrinth', 'Alles kehrt zurück']
});
Object.assign(TXT.en.zones, {
  W: ['Cloud Heights', 'Where the deep touches the sky'], M: ['Mist Marsh', 'Nothing here is what it seems'],
  O: ['Obsidian Keep', 'Black glass and red embers'], E: ['Echo Labyrinth', 'Everything returns']
});
Object.assign(TXT.de, {
  charms: [
    ['Glutfänger', 'Schläge sammeln 50 % mehr Glut.'], ['Langklinge', 'Deine Klinge reicht deutlich weiter.'],
    ['Flinker Hieb', 'Du schlägst schneller zu.'], ['Eisenherz', '+2 maximale Gesundheit.'], ['Sturmschritt', 'Du läufst 15 % schneller.'],
    ['Rastlose Glut', 'Der Glutsprint lädt doppelt so schnell.'], ['Heilkern', 'Heilen geht schneller.'],
    ['Dornenpanzer', 'Wirst du getroffen, verletzt eine Glutwelle alle Nahen.'], ['Glimmermagnet', 'Glimmer fliegt dir von weit her zu.'],
    ['Lichtlinse', 'Der Lichtschlag wird größer und stärker.'], ['Schattenmantel', 'Während des Glutsprints bist du unverwundbar.'],
    ['Kraftstein', 'Deine Schläge richten mehr Schaden an.'], ['Ruhige Hand', 'Längere Unverwundbarkeit nach Treffern.'],
    ['Sparflamme', 'Der Lichtschlag kostet weniger Glut.'], ['Kartenkompass', 'Zeigt deinen Standort auf der Karte.'],
    ['Glückstaler', 'Gegner lassen doppelt so viel Glimmer fallen.'], ['Federfall', 'Halte Springen, um langsam zu fallen.'],
    ['Wutglut', 'Doppelter Schaden, solange du nur noch 1 Leben hast.'], ['Sprungfeder', 'Du springst höher.'],
    ['Funkenregen', 'Jeder Hieb verschießt einen kleinen Funken.']
  ],
  charmsT: 'Talismane', notchesT: 'Fassungen', equipHint: 'Enter / A: anlegen / ablegen   Esc / B: zurück', noNotch: 'Nicht genug freie Fassungen',
  restMenu: ['Rasten & speichern', 'Talismane', 'Weiter'],
  glimmer: 'Glimmer', shopT: 'Tolla, die fahrende Händlerin', shopHello: '»Glimmer gegen Glanz. Schau dich um, kleiner Funke.«',
  cartoT: 'Mira, die Kartografin', cartoHello: '»Ich zeichne jede Höhle, die ich finde. Willst du meine Karte von diesem Gebiet?«',
  buy: 'Kaufen', sold: 'Verkauft', tooPoor: 'Nicht genug Glimmer', bought: 'Gekauft!', leave: 'Gehen',
  itemShard: 'Glutsplitter', itemNotch: 'Talisman-Fassung', mapOf: 'Karte: ', haveMap: 'Diese Karte hast du schon.',
  noMap: 'Du hast noch keine Karte von diesem Gebiet. Die Kartografin verkauft sie.',
  shardN: n => 'Glutsplitter gefunden (' + n + '/3)', heartUp: 'Herzglut vervollständigt',
  rw_blade: 'Glutklinge geschärft', rw_bladeD: 'Deine Schläge richten mehr Schaden an.', rw_notch: 'Neue Talisman-Fassung', rw_notchD: 'Du kannst mehr Talismane tragen.',
  rw_heart: 'Herzglut', rw_heartD: 'Deine maximale Gesundheit steigt.', rw_glim: 'Glimmerschatz', rw_title: 'Der Urschatten ist bezwungen',
  rw_titleD: 'Die goldene Flamme ist nun im Titelbildschirm wählbar.', charmGot: 'Talisman gefunden', charmGotD: 'Lege ihn an einem Rastschrein an.',
  customize: 'Titelbildschirm', titleScene: 'Hintergrund', flame: 'Funkenfarbe', flames: ['Glut', 'Eis', 'Moos', 'Amethyst', 'Mondlicht', 'Rubin', 'Gold'],
  locked: 'gesperrt', prologSkip: 'Enter / A – überspringen',
  prolog: [
    'Tief unter der Welt, wo kein Himmel ist, brannte einst das Urlicht.',
    'Es wärmte zwölf Reiche. Hain und Gießerei, Archiv und Garten, See und Feste.',
    'Doch aus dem Schatten des Lichts erhob sich die Verlöschende. Sie wollte, dass alles still wird.',
    'Eine Glut nach der anderen erlosch. Die Wächter der Reiche vergaßen, wen sie schützten.',
    'Nur ein einziger Funke blieb übrig …',
    '… und er erwacht.'
  ],
  playtime: 'Spielzeit', complete: 'abgeschlossen', newgame: 'Neues Spiel', hardcoreTag: 'HARDCORE', deadTag: 'ERLOSCHEN',
  urlichtRelit: 'Das Urlicht brennt wieder.'
});
Object.assign(TXT.en, {
  charms: [
    ['Ember Catcher', 'Strikes gather 50% more Glow.'], ['Long Blade', 'Your blade reaches much further.'],
    ['Swift Strike', 'You strike faster.'], ['Iron Heart', '+2 maximum health.'], ['Storm Step', 'You run 15% faster.'],
    ['Restless Ember', 'Ember Dash recharges twice as fast.'], ['Healing Core', 'Healing is faster.'],
    ['Thorn Shell', 'When hit, a wave of embers hurts everything nearby.'], ['Glimmer Magnet', 'Glimmer flies to you from afar.'],
    ['Light Lens', 'Light Strike grows larger and stronger.'], ['Shadow Cloak', 'You are invulnerable while dashing.'],
    ['Might Stone', 'Your strikes deal more damage.'], ['Steady Hand', 'Longer invulnerability after being hit.'],
    ['Low Flame', 'Light Strike costs less Glow.'], ['Map Compass', 'Shows your position on the map.'],
    ['Lucky Coin', 'Enemies drop twice as much Glimmer.'], ['Featherfall', 'Hold Jump to fall slowly.'],
    ['Fury Ember', 'Double damage while you are down to 1 health.'], ['Spring Coil', 'You jump higher.'],
    ['Spark Rain', 'Every strike fires a small spark.']
  ],
  charmsT: 'Talismans', notchesT: 'Notches', equipHint: 'Enter / A: equip / unequip   Esc / B: back', noNotch: 'Not enough free notches',
  restMenu: ['Rest & save', 'Talismans', 'Continue'],
  glimmer: 'Glimmer', shopT: 'Tolla, the travelling merchant', shopHello: '"Glimmer for glitter. Have a look, little spark."',
  cartoT: 'Mira, the cartographer', cartoHello: '"I draw every cave I find. Want my map of this region?"',
  buy: 'Buy', sold: 'Sold', tooPoor: 'Not enough Glimmer', bought: 'Purchased!', leave: 'Leave',
  itemShard: 'Ember shard', itemNotch: 'Talisman notch', mapOf: 'Map: ', haveMap: 'You already own this map.',
  noMap: 'You have no map of this region yet. The cartographer sells it.',
  shardN: n => 'Ember shard found (' + n + '/3)', heartUp: 'Heart Ember complete',
  rw_blade: 'Ember Blade sharpened', rw_bladeD: 'Your strikes deal more damage.', rw_notch: 'New talisman notch', rw_notchD: 'You can wear more talismans.',
  rw_heart: 'Heart Ember', rw_heartD: 'Your maximum health increases.', rw_glim: 'Glimmer hoard', rw_title: 'The Primordial Shadow is vanquished',
  rw_titleD: 'The golden flame can now be chosen on the title screen.', charmGot: 'Talisman found', charmGotD: 'Equip it at a shrine.',
  customize: 'Title screen', titleScene: 'Background', flame: 'Spark colour', flames: ['Ember', 'Ice', 'Moss', 'Amethyst', 'Moonlight', 'Ruby', 'Gold'],
  locked: 'locked', prologSkip: 'Enter / A – skip',
  prolog: [
    'Deep beneath the world, where there is no sky, the Primal Light once burned.',
    'It warmed twelve realms. Grove and foundry, archive and garden, lake and keep.',
    'But from the shadow of the light rose the Extinguisher. She wanted everything to fall silent.',
    'One ember after another went out. The Wardens of the realms forgot whom they protected.',
    'Only a single spark remained …',
    '… and it awakens.'
  ],
  playtime: 'Play time', complete: 'complete', newgame: 'New game', hardcoreTag: 'HARDCORE', deadTag: 'EXTINGUISHED',
  urlichtRelit: 'The Primal Light burns again.'
});
TXT.de.intro[3] = 'Bezwinge die sieben Wächter des Hauptwegs, nimm ihre Glutkerne und entzünde das Urlicht neu. Mira, die Kartografin, und Tolla, die Händlerin, helfen dir dabei.';
TXT.en.intro[3] = 'Defeat the seven Wardens of the main path, claim their cores and rekindle the Primal Light. Mira the cartographer and Tolla the merchant will help you along the way.';

// ----- Erweiterung 2: Tastenbelegung, Grafik, Fähigkeiten -----
Object.assign(TXT.de, {
  binds: 'Tastenbelegung', bindHead: ['Aktion', 'Taste 1', 'Taste 2', 'Controller'], bindWait: 'Drücke eine Taste … (Esc = abbrechen)',
  bindWaitPad: 'Drücke eine Controller-Taste … (Esc = abbrechen)', bindReset: 'Standard wiederherstellen', bindHint: '▲▼◀▶ wählen   Enter / A ändern   Esc / B zurück',
  actNames: { left: 'Links', right: 'Rechts', up: 'Hoch / Interagieren', down: 'Runter', jump: 'Springen', attack: 'Schlagen', dash: 'Glutsprint', cast: 'Lichtschlag', heal: 'Heilen', map: 'Karte', pause: 'Pause' },
  gfx: 'Grafikqualität', gfxNames: ['Niedrig (720p)', 'Mittel (1080p)', 'Hoch (bis 4K)'],
  abilT: 'Fähigkeiten', abilLocked: 'Gesperrt', abilWhere: 'Besiege ', abilIn: ' in: ', abilUp: 'Verbesserungen', bladeLvl: 'Glutklinge – Stufe ',
  abilDesc: ['Schieß nach vorn, auch in der Luft. Zerbricht rissiges Gestein.', 'Halte dich an Wänden fest und stoße dich ab. Erklimme glatte Schächte.', 'Ein zweiter Sprung mitten in der Luft. Überquere breite Abgründe.', 'Ein Strahl aus Licht. Verbrennt Dornenranken und trifft hart.'],
  unlocked: 'FÄHIGKEIT ERWACHT',
  bindHelp: 'Wähle eine Aktion und Spalte, drücke Enter / A und dann die neue Taste oder den Controller-Knopf.'
});
Object.assign(TXT.en, {
  binds: 'Key bindings', bindHead: ['Action', 'Key 1', 'Key 2', 'Controller'], bindWait: 'Press a key … (Esc = cancel)',
  bindWaitPad: 'Press a controller button … (Esc = cancel)', bindReset: 'Restore defaults', bindHint: '▲▼◀▶ select   Enter / A change   Esc / B back',
  actNames: { left: 'Left', right: 'Right', up: 'Up / Interact', down: 'Down', jump: 'Jump', attack: 'Strike', dash: 'Ember Dash', cast: 'Light Strike', heal: 'Heal', map: 'Map', pause: 'Pause' },
  gfx: 'Graphics quality', gfxNames: ['Low (720p)', 'Medium (1080p)', 'High (up to 4K)'],
  abilT: 'Abilities', abilLocked: 'Locked', abilWhere: 'Defeat ', abilIn: ' in: ', abilUp: 'Upgrades', bladeLvl: 'Ember Blade – level ',
  abilDesc: ['Shoot forward, even in mid-air. Shatters cracked rock.', 'Cling to walls and push off them. Climb smooth shafts.', 'A second jump in mid-air. Cross wide chasms.', 'A beam of light. Burns thorny vines and hits hard.'],
  unlocked: 'ABILITY AWAKENED',
  bindHelp: 'Pick an action and column, press Enter / A, then the new key or controller button.'
});

// ----- Erweiterung 3: neue Wächter, Talismane, Kreaturenbuch -----
TXT.de.bosses.push(['Noctua', 'die Archiveule'], ['Gulp', 'der Krötenkönig'], ['Die Seequalle', 'Licht unter Wasser'], ['Ser Rostig', 'der letzte Gießerei-Ritter'],
  ['Der Aschenbaum', 'Wurzel des Hains'], ['Der Bernsteinkäfer', 'Panzer aus Glas'], ['Schneeauge', 'Eule des ewigen Winters'], ['Ser Obsidian', 'Klinge der Feste'], ['Die Himmelsqualle', 'die in Wolken schwimmt']);
TXT.en.bosses.push(['Noctua', 'the Archive Owl'], ['Gulp', 'the Toad King'], ['The Lake Jelly', 'light beneath the water'], ['Sir Rust', 'last knight of the Foundry'],
  ['The Ash Tree', 'root of the grove'], ['The Amber Beetle', 'armour of glass'], ['Snoweye', 'owl of the endless winter'], ['Sir Obsidian', 'blade of the Keep'], ['The Sky Jelly', 'who swims in clouds']);
TXT.de.charms.push(['Blutglut', 'Alle 12 Treffer heilt dich ein Leben.'], ['Funkenschild', 'Blockt einen Treffer. Lädt sich in 30 Sekunden wieder auf.'],
  ['Weitblick', 'Dein Licht reicht viel weiter in die Dunkelheit.'], ['Glutspur', 'Dein Glutsprint hinterlässt eine brennende Spur.']);
TXT.en.charms.push(['Blood Ember', 'Every 12 hits restore one health.'], ['Spark Shield', 'Blocks one hit. Recharges after 30 seconds.'],
  ['Farsight', 'Your light reaches much further into the dark.'], ['Ember Trail', 'Your Ember Dash leaves a burning trail.']);
Object.assign(TXT.de, {
  bestT: 'Kreaturenbuch', bestKills: 'Besiegt: ', bestNeed: n => 'Besiege noch ' + n + ' für die Notiz.', bestLocked: '???', bestBoss: 'Wächter', bestCreat: 'Kreaturen', bestZone: 'Heimat: ', bestAttacks: 'Angriffe: ',
  bestCount: (a, b) => a + ' / ' + b + ' Einträge',
  pats: { leap: 'Sprung', charge: 'Ansturm', rain: 'Steinregen', dive: 'Sturzflug', fan: 'Fächerschuss', burst: 'Ring aus Licht', teleport: 'Verschwinden', spikes: 'Bodenstacheln', beam: 'Strahl', sweep: 'Bodenwelle', orbit: 'Kreisende Funken', summon: 'Gefolge rufen', burrow: 'Eingraben' },
  creatures: {
    crawler: ['Panzerschnecke', 'Kriecht stur ihren Weg entlang und dreht an jeder Kante um. Ihr Haus ist hart, ihr Fuß nicht.', 'Springe einfach darüber oder schlage von oben zu.'],
    hopper: ['Glutkröte', 'Sammelt Kraft und springt dann weit auf ihre Beute zu.', 'Warte, bis sie landet. Dann ist sie kurz wehrlos.'],
    flyer: ['Rußfledermaus', 'Flattert unruhig umher und stürzt sich auf alles, was leuchtet.', 'Schlage nach oben, wenn sie über dir kreist.'],
    diver: ['Klingenfalke', 'Kreist hoch über dir, zielt, und stürzt dann wie ein Pfeil herab.', 'Wenn das Auge rot wird: zur Seite sprinten.'],
    spitter: ['Speiknospe', 'Eine Pflanze, die bitteren Saft im Bogen spuckt. Bewegt sich nie.', 'Ihr Schuss fliegt im Bogen. Lauf darunter durch.'],
    turret: ['Wachwerk', 'Ein vergessener Wächter der Gießerei, der noch immer auf Befehle wartet.', 'Es schießt nur geradeaus. Spring über die Kugeln.'],
    charger: ['Hornbock', 'Senkt den Kopf, scharrt und rast dann los, bis ihn eine Wand stoppt.', 'Wenn er scharrt, spring hoch. Danach ist er verwundbar.'],
    jelly: ['Glimmqualle', 'Schwebt langsam heran und pulsiert im Takt eines längst vergessenen Liedes.', 'Langsam, aber zäh. Bleib in Bewegung.'],
    ghost: ['Irrgeist', 'Gleitet durch Wände. Nur wenn er sichtbar ist, kann er dich berühren – und du ihn.', 'Warte, bis er sich zeigt, dann schlag zu.'],
    shield: ['Schildträger', 'Hält seinen Schild immer der Gefahr entgegen und sticht dann blitzschnell zu.', 'Von vorn blockt er. Spring über ihn und schlag von oben oder hinten.']
  }
});
Object.assign(TXT.en, {
  bestT: 'Creature Book', bestKills: 'Defeated: ', bestNeed: n => 'Defeat ' + n + ' more for the note.', bestLocked: '???', bestBoss: 'Wardens', bestCreat: 'Creatures', bestZone: 'Home: ', bestAttacks: 'Attacks: ',
  bestCount: (a, b) => a + ' / ' + b + ' entries',
  pats: { leap: 'Leap', charge: 'Charge', rain: 'Falling rocks', dive: 'Dive', fan: 'Fan shot', burst: 'Ring of light', teleport: 'Vanish', spikes: 'Ground spikes', beam: 'Beam', sweep: 'Ground wave', orbit: 'Orbiting sparks', summon: 'Call minions', burrow: 'Burrow' },
  creatures: {
    crawler: ['Shell Snail', 'Crawls stubbornly along and turns at every edge. Its shell is hard, its foot is not.', 'Just jump over it or strike from above.'],
    hopper: ['Ember Toad', 'Gathers strength, then leaps far towards its prey.', 'Wait for it to land. It is briefly defenceless.'],
    flyer: ['Soot Bat', 'Flutters restlessly and dives at anything that glows.', 'Strike upwards when it circles above you.'],
    diver: ['Blade Falcon', 'Circles high above you, takes aim, then plunges like an arrow.', 'When its eye turns red: dash aside.'],
    spitter: ['Spit Bud', 'A plant that spits bitter sap in an arc. Never moves.', 'Its shot flies in an arc. Run underneath it.'],
    turret: ['Sentry Works', 'A forgotten guard of the Foundry, still waiting for orders.', 'It only fires straight ahead. Jump over the bolts.'],
    charger: ['Horn Buck', 'Lowers its head, scrapes the ground, then charges until a wall stops it.', 'When it scrapes, jump. Afterwards it is vulnerable.'],
    jelly: ['Glimmer Jelly', 'Drifts slowly closer, pulsing to a long-forgotten song.', 'Slow but tough. Keep moving.'],
    ghost: ['Wanderwisp', 'Glides through walls. Only when visible can it touch you – and you it.', 'Wait until it shows itself, then strike.'],
    shield: ['Shield Bearer', 'Always faces danger with its shield, then strikes lightning-fast.', 'It blocks from the front. Jump over and strike from above or behind.']
  }
});

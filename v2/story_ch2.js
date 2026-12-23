/* Lina Siete Stories v2 — Playable Chapter 2 State Machine (STORY_BIBLE.md)
 * Chapter 2 — The 7:14 Express (roosevelt_7train)
 * Arc: Follow the 78-02 Annex stamp under the elevated 7 Train at 74th St–Broadway
 * & Mango Rico to uncover why multiple buildings received phantom notices.
 * Registers on window.LS_STORY.ch2
 */
(function (root) {
  const CHAPTER_ID = 'ch2';
  const TITLE = 'Chapter 2 — The 7:14 Express';
  const ZONE = 'roosevelt_7train';

  const STEPS = [
    { id: 'c2_timetable', obj: 'Check the 7:14 Express stairs at 74th St–Broadway.' },
    { id: 'c2_mango_rico', obj: 'Ask Tío Héctor at Mango Rico about the morning courier.' },
    { id: 'c2_annex_box', obj: 'Inspect the blue 78-02 Annex drop chute east of the stairs.' },
    { id: 'c2_done', obj: 'Head to Travers Park for Chapter 3 — Market Day Alibi.' },
  ];

  const CLUES = [
    {
      id: 'clue_714_stub',
      title: '7:14 Express Receipt',
      summary: 'A crumpled MetroCard transfer and timed receipt dropped on the 74th St stairs, stamped 7:14 AM.',
    },
    {
      id: 'clue_mango_witness',
      title: 'Tío Héctor’s Note',
      summary: 'A courier in a faded postal windbreaker bought a mango cup and dropped a stack of envelopes toward the Annex chute.',
    },
    {
      id: 'clue_phantom_manifest',
      title: 'Phantom Notice Manifest',
      summary: 'Carbon copy listing 6 Jackson Heights addresses stamped with the retired 78-02 Annex seal.',
    },
  ];

  function getObjective(flags) {
    const f = flags || {};
    if (f.ch2_complete || f.c2_annex_box) return STEPS[3].obj;
    for (const s of STEPS) {
      if (s.id === 'c2_done') return s.obj;
      if (!f[s.id]) return s.obj;
    }
    return STEPS[0].obj;
  }

  function handleHotspot(id, flags, setFlag, openDialog, onCh2Complete) {
    const f = flags || {};

    if (id === 'roosevelt_sign') {
      openDialog('74TH ST · ROOSEVELT AVE', [
        'The elevated 7 Train rumbles overhead, casting moving steel shadows across the avenue.',
        'Jusselia: "We’re right under the 7:14 Express corridor. Time to trace that 78-02 Annex stamp."',
      ]);
      return true;
    }

    if (id === 'c2_bodega_west') {
      openDialog('CORNER BODEGA · 74TH ST', [
        'Neon hums behind stacked plantains and cold sodas.',
        'Cashier: "No mailman here—check with Tío Héctor at Mango Rico if you’re chasing the early train rush."',
      ]);
      return true;
    }

    if (id === 'c2_vendor_churro') {
      openDialog('SIDEWALK VENDOR', [
        'Warm cinnamon sugar drifts across the sidewalk.',
        'Vendor: "The 7:14 Express crowd flies down those stairs like clockwork. Someone dropped papers near the chute earlier!"',
      ]);
      return true;
    }

    if (id === 'c2_timetable') {
      if (!f.c2_timetable) {
        setFlag('c2_timetable', true);
        setFlag('clue_714_stub', true);
        openDialog('7:14 EXPRESS · 74TH ST STAIRS', [
          'Tucked beneath the bottom handrail sits a crumpled receipt stamped 7:14 AM—bound for Roosevelt Ave.',
          'Spencer sniffs the ink and sneezes. It smells faintly of purple stamp-pad dye.',
          'Jusselia: "Whoever carried that 78-02 Annex bundle got off the 7:14 right here. Let’s ask at Mango Rico next."',
        ]);
      } else {
        openDialog('7:14 EXPRESS · 74TH ST STAIRS', [
          'You already logged the 7:14 AM receipt. Check in at Mango Rico just west of the stairs.',
        ]);
      }
      return true;
    }

    if (id === 'c2_mango_rico') {
      if (!f.c2_timetable) {
        openDialog('TÍO HÉCTOR · MANGO RICO', [
          'Tío Héctor: "Morning! Looking for a rush-hour courier? Check the 74th St station stairs first—people drop things there all morning."',
        ]);
      } else if (!f.c2_mango_rico) {
        setFlag('c2_mango_rico', true);
        setFlag('clue_mango_witness', true);
        openDialog('TÍO HÉCTOR · MANGO RICO', [
          'Tío Héctor: "Oh yeah, right after the 7:14 rolled in! Someone in a faded blue windbreaker grabbed a mango cup."',
          'Tío Héctor: "They kept muttering about \'phantom deadlines\' and headed east toward the blue drop chute by the print shop."',
          'Jusselia: "Multiple buildings got those notices—the chute might still have a carbon sheet inside."',
        ]);
      } else {
        openDialog('TÍO HÉCTOR · MANGO RICO', [
          'Tío Héctor: "East past the station stairs, right by the blue Annex drop chute!"',
        ]);
      }
      return true;
    }

    if (id === 'c2_annex_box') {
      if (!f.c2_mango_rico) {
        openDialog('78-02 ANNEX DROP CHUTE', [
          'A weathered blue metal chute bolted beside the brick print shop. Better ask at Mango Rico before digging through it.',
        ]);
      } else if (!f.ch2_complete) {
        setFlag('c2_annex_box', true);
        setFlag('clue_phantom_manifest', true);
        setFlag('ch2_complete', true);
        if (onCh2Complete) onCh2Complete();
        openDialog('78-02 ANNEX CHUTE · ★ CH.2 COMPLETE', [
          'Inside the jammed lip sits a carbon-copy manifest listing six Jackson Heights buildings—all stamped with the retired 78-02 Annex seal.',
          'A margin note reads: "Confirm alibi with Sunday Market table — Travers Park."',
          'Jusselia: "The notices aren’t random mistakes. Someone routed phantom warnings off the 7:14 Express."',
          '★ CHAPTER 2 COMPLETE: The 7:14 Express! Next stop: Travers Park for Chapter 3 — Market Day Alibi.',
        ]);
      } else {
        openDialog('78-02 ANNEX CHUTE', [
          'You already pulled the phantom notice manifest. Head north to Travers Park for Chapter 3!',
        ]);
      }
      return true;
    }

    return false;
  }

  const CH2 = { CHAPTER_ID, TITLE, ZONE, STEPS, CLUES, getObjective, handleHotspot };
  root.LS_STORY = root.LS_STORY || {};
  root.LS_STORY.ch2 = CH2;
})(window);

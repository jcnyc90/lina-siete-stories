/* Lina Siete Stories v2 — Complete Playable Chapter 1 State Machine (CONTRACT_SCHEMA.md)
 * Steps: c1_mailbox -> c1_clerk -> c1_folder (P.S. 69Q) -> c1_parva (Parva Cafe Interior Finale!)
 * Registered on window.LS_STORY.ch1 (preserves window.LinaStoryCh1 legacy alias).
 */
(function (root) {
  const CHAPTER_ID = 'ch1';
  const TITLE = 'Chapter 1 — The Misdirected Notice';
  const ZONE = 'hero_37th';

  const STEPS = [
    { id: 'c1_mailbox', obj: 'Inspect the blue USPS mailbox outside 78-02.' },
    { id: 'c1_clerk',   obj: 'Enter 78-02 Lobby and ask the Postal Clerk.' },
    { id: 'c1_folder',  obj: 'Cross 78th St west to P.S. 69Q for the yellow folder.' },
    { id: 'c1_parva',   obj: 'Enter Parva Cafe east on 79th St & talk to Andrea.' },
    { id: 'c1_done',    obj: 'Explore Jackson Heights' },
  ];

  const CLUES = [
    { id: 'c1_mailbox', label: 'Annex Bundle', desc: 'Tenant notices stamped "78-02 ANNEX" found jammed inside the blue mailbox.' },
    { id: 'c1_clerk',   label: '1940 Postmark', desc: 'Postal Clerk says the 78-02 ANNEX stamp has not been used since the 1940 mural went up.' },
    { id: 'c1_folder',  label: 'Yellow Route Sheet', desc: 'Crumpled 37th Ave delivery list smelling of roasted coffee and warm pandebono.' },
    { id: 'c1_parva',   label: 'Phantom Courier Lead', desc: 'Andrea links the stamp to a courier stepping off the 7:14 Express at 74th St–Broadway.' },
  ];

  function getObjective(flags) {
    const f = flags || {};
    if (f.ch1_complete || f.c1_parva) return 'Explore Jackson Heights';
    for (const s of STEPS) {
      if (s.id === 'c1_done') return s.obj;
      if (!f[s.id]) return s.obj;
    }
    return STEPS[0].obj;
  }

  function handleHotspot(id, flags, setFlag, openDialog, onCh1Complete) {
    const f = flags || {};
    if (id === 'ps69_sign') {
      openDialog('P.S. 69Q · 77-02 37TH AVE', [
        'Historic red-brick Jackson Heights public elementary school on 37th Ave.',
        'Check by the sidewalk tree just east of the entrance if you\'re looking for clues!',
      ]);
      return true;
    }

    if (id === 'c1_mailbox') {
      if (!f.c1_mailbox) {
        setFlag('c1_mailbox', true);
        openDialog('MAILBOX · 78-02', [
          'A rubber-banded bundle of tenant notices sits jammed inside the blue chute.',
          'Jusselia: "Whoa—these are stamped \'78-02 ANNEX\'. That isn\'t a normal postmark!"',
          'Next stop: step through the brass doors and ask the Postal Clerk inside.',
        ]);
      } else {
        openDialog('MAILBOX · 78-02', ['The chute is clear now. Ask the Postal Clerk inside 78-02.']);
      }
      return true;
    }

    if (id === 'c1_clerk') {
      if (!f.c1_mailbox) {
        openDialog('POSTAL CLERK', [
          'Postal Clerk: "Afternoon, Jusselia! Check the blue mailbox outside on 37th Ave—something odd was dropped in this morning."',
        ]);
      } else if (!f.c1_clerk) {
        setFlag('c1_clerk', true);
        openDialog('POSTAL CLERK', [
          'Postal Clerk: "We haven\'t used the \'78-02 ANNEX\' stamp since the 1940 mural went up!"',
          'Postal Clerk: "Whoever dropped those notices crossed 78th St west toward P.S. 69Q—look by the tree for a yellow folder."',
        ]);
      } else {
        openDialog('POSTAL CLERK', ['Postal Clerk: "Cross 78th St west to P.S. 69Q for the yellow folder, then visit Andrea inside Parva Cafe on 79th St!"']);
      }
      return true;
    }

    if (id === 'c1_folder') {
      if (!f.c1_clerk) {
        openDialog('YELLOW FOLDER · P.S. 69Q', ['A bright yellow folder dropped beside the P.S. 69Q tree. Talk to the Postal Clerk inside 78-02 first!']);
      } else if (!f.c1_folder) {
        setFlag('c1_folder', true);
        openDialog('YELLOW FOLDER · P.S. 69Q', [
          'Jusselia pulls out a crumpled route sheet listing buildings across 37th Ave.',
          'Spencer sniffs the corner and barks—it smells like roasted coffee and warm pandebono!',
          'Next stop: cross east past 78-02 Post Office and step inside Parva Cafe on 79th St.',
        ]);
      } else {
        openDialog('YELLOW FOLDER · P.S. 69Q', ['Already logged! Bring the route sheet east inside Parva Cafe to Andrea.']);
      }
      return true;
    }

    if (id === 'c1_parva') {
      if (!f.c1_folder) {
        openDialog('ANDREA · PARVA CAFE', [
          'Andrea: "Grab a warm pandebono! Check the 78-02 mailbox, ask the clerk inside, and grab the yellow folder outside P.S. 69Q first."',
        ]);
      } else if (!f.ch1_complete) {
        setFlag('c1_parva', true);
        setFlag('ch1_complete', true);
        if (onCh1Complete) onCh1Complete();
        openDialog('ANDREA · ★ CH.1 COMPLETE', [
          'Andrea: "Wait a second—this \'78-02 ANNEX\' stamp matches the phantom courier off the 7:14 Express!"',
          '★ CHAPTER 1 COMPLETE: The Misdirected Notice! Progress saved offline.',
          'Next up: free roam across all 3 blocks—Chapter 2 awaits under the 7 Train at 74th St–Broadway!',
        ]);
      } else {
        openDialog('ANDREA · PARVA CAFE', [
          'Andrea: "Cortado\'s on me whenever you want to explore Jackson Heights!"',
        ]);
      }
      return true;
    }
    return false;
  }

  const CH1 = { CHAPTER_ID, TITLE, ZONE, STEPS, CLUES, getObjective, handleHotspot };
  root.LS_STORY = root.LS_STORY || {};
  root.LS_STORY.ch1 = CH1;
  root.LinaStoryCh1 = CH1;
})(window);

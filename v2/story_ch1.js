/* Lina Siete Stories v2 — Playable Chapter 1 State Machine (STORY_BIBLE.md)
 * Steps: c1_mailbox -> c1_clerk -> c1_folder (P.S. 69Q) -> c1_parva
 */
(function (root) {
  const STEPS = [
    { id: 'c1_mailbox', obj: 'Inspect the blue USPS mailbox outside 78-02.' },
    { id: 'c1_clerk',   obj: 'Enter 78-02 Lobby and ask the Postal Clerk.' },
    { id: 'c1_folder',  obj: 'Cross 78th St west to P.S. 69Q for the yellow folder.' },
    { id: 'c1_parva',   obj: 'Meet Andrea east at the Parva Cafe awning.' },
    { id: 'c1_done',    obj: 'Chapter 1 Complete! Free roam unlocked.' },
  ];

  function getObjective(flags) {
    for (const s of STEPS) {
      if (s.id === 'c1_done') return s.obj;
      if (!flags[s.id]) return s.obj;
    }
    return STEPS[0].obj;
  }

  function handleHotspot(id, flags, setFlag, openDialog) {
    if (id === 'ps69_sign') {
      openDialog('P.S. 69Q · 77-02 37TH AVE', [
        'Historic red-brick Jackson Heights public elementary school on 37th Ave.',
        'Check by the sidewalk tree just east of the entrance if you\'re looking for clues!',
      ]);
      return true;
    }

    if (id === 'c1_mailbox') {
      if (!flags.c1_mailbox) {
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
      if (!flags.c1_mailbox) {
        openDialog('POSTAL CLERK', [
          'Postal Clerk: "Afternoon, Jusselia! Check the blue mailbox outside on 37th Ave—something odd was dropped in this morning."',
        ]);
      } else if (!flags.c1_clerk) {
        setFlag('c1_clerk', true);
        openDialog('POSTAL CLERK', [
          'Postal Clerk: "We haven\'t used the \'78-02 ANNEX\' stamp since the 1940 mural went up!"',
          'Postal Clerk: "Whoever dropped those notices crossed 78th St west toward P.S. 69Q—look by the tree for a yellow folder."',
        ]);
      } else {
        openDialog('POSTAL CLERK', ['Postal Clerk: "Cross 78th St west to P.S. 69Q for the yellow folder, then catch Andrea east by Parva Cafe!"']);
      }
      return true;
    }

    if (id === 'c1_folder') {
      if (!flags.c1_clerk) {
        openDialog('YELLOW FOLDER · P.S. 69Q', ['A bright yellow folder dropped beside the P.S. 69Q tree. Talk to the Postal Clerk inside 78-02 first!']);
      } else if (!flags.c1_folder) {
        setFlag('c1_folder', true);
        openDialog('YELLOW FOLDER · P.S. 69Q', [
          'Jusselia pulls out a crumpled route sheet listing buildings across 37th Ave.',
          'Spencer sniffs the corner and barks—it smells like roasted coffee and pandebono!',
          'Next stop: cross back east past 78-02 Post Office to meet Andrea by Parva Cafe.',
        ]);
      } else {
        openDialog('YELLOW FOLDER · P.S. 69Q', ['Already logged! Bring the route sheet east to Andrea.']);
      }
      return true;
    }

    if (id === 'c1_parva') {
      if (!flags.c1_folder) {
        openDialog('ANDREA', ['Andrea: "Hey Jusselia! Grab the mailbox clue, talk to the clerk inside 78-02, and check that yellow folder outside P.S. 69Q first."']);
      } else if (!flags.c1_parva) {
        setFlag('c1_parva', true);
        openDialog('ANDREA · CHAPTER 1 COMPLETE', [
          'Andrea: "Look at this ink stamp—it matches the phantom courier off the 7:14 Express!"',
          '★ CHAPTER 1 COMPLETE: The Misdirected Notice!',
          'Teaser: Next up — Chapter 2 under the elevated 7 Train at 74th St–Broadway.',
        ]);
      } else {
        openDialog('ANDREA', ['Andrea: "Chapter 1 is wrapped! Save your progress in MAP anytime before we head to 74th St."']);
      }
      return true;
    }
    return false;
  }

  root.LinaStoryCh1 = { STEPS, getObjective, handleHotspot };
})(window);

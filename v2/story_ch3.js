/* Lina Siete Stories v2 — Playable Chapter 3 State Machine (STORY_BIBLE.md)
 * Chapter 3 — Market Day Alibi (travers_park)
 * Arc: Piece together a community organizer's missing morning timeline across
 * Travers Park and the Sunday Farmers Market with Sasha & the twins.
 * Registers on window.LS_STORY.ch3
 */
(function (root) {
  const CHAPTER_ID = 'ch3';
  const TITLE = 'Chapter 3 — Market Day Alibi';
  const ZONE = 'travers_park';

  const STEPS = [
    { id: 'c3_sasha_twins', obj: 'Meet Sasha & the twins by the Travers Park playground.' },
    { id: 'c3_market_stall', obj: 'Check the Sunday Farmers Market table for the sign-in sheet.' },
    { id: 'c3_park_bench', obj: 'Piecing it together: inspect the organizer’s bench timeline.' },
    { id: 'c3_done', obj: 'Head to the Garden Courtyard for Chapter 4 — The Quiet Courtyard.' },
  ];

  const CLUES = [
    {
      id: 'clue_twins_drawing',
      title: 'Crayon Market Map',
      summary: 'The twins drew the organizer carrying a canvas tote toward the apple booth before 8:00 AM.',
    },
    {
      id: 'clue_market_ledger',
      title: 'Sunday Market Sign-In',
      summary: 'Shows the organizer checked in at 7:45 AM—proving they couldn’t have dropped the 7:14 AM Annex bundle.',
    },
    {
      id: 'clue_courtyard_keynote',
      title: 'Courtyard Deed Memo',
      summary: 'A scribbled note referencing a 1940s Jackson Heights deed tucked between Lety Bakery and 2nd Story Pilates.',
    },
  ];

  function getObjective(flags) {
    const f = flags || {};
    if (f.ch3_complete || f.c3_park_bench) return STEPS[3].obj;
    for (const s of STEPS) {
      if (s.id === 'c3_done') return s.obj;
      if (!f[s.id]) return s.obj;
    }
    return STEPS[0].obj;
  }

  function handleHotspot(id, flags, setFlag, openDialog, onCh3Complete) {
    const f = flags || {};

    if (id === 'travers_sign') {
      openDialog('TRAVERS PARK · 34TH AVE', [
        'Green canopies line the Open Street while kids laugh across the playground.',
        'Jusselia: "Sunday Farmers Market is the best place to verify a neighborhood alibi."',
      ]);
      return true;
    }

    if (id === 'c3_sasha_twins') {
      if (!f.c3_sasha_twins) {
        setFlag('c3_sasha_twins', true);
        setFlag('clue_twins_drawing', true);
        openDialog('SASHA & THE TWINS', [
          'Sasha: "Jusselia! Spencer! We heard about those weird tenant notices from the Annex."',
          'One of the twins holds up a bright crayon map of the Sunday Farmers Market stalls.',
          'Twin: "We saw the organizer carrying apples BEFORE the big line started!"',
          'Sasha: "Go check the market sign-in table—there’s a timestamp from early this morning."',
        ]);
      } else {
        openDialog('SASHA & THE TWINS', [
          'Sasha: "Check the Farmers Market sign-in sheet—the twins swear they were here before 8:00 AM!"',
        ]);
      }
      return true;
    }

    if (id === 'c3_market_stall') {
      if (!f.c3_sasha_twins) {
        openDialog('FARMERS MARKET SIGN-IN', [
          'A busy clipboard sits beside stacked crates of Honeycrisp apples. Talk to Sasha & the twins first to narrow down the morning timeline.',
        ]);
      } else if (!f.c3_market_stall) {
        setFlag('c3_market_stall', true);
        setFlag('clue_market_ledger', true);
        openDialog('FARMERS MARKET SIGN-IN', [
          'Jusselia flips through the damp clipboard pages and finds the organizer’s initials.',
          'Line 4 reads: "7:45 AM — Setup & coffee run."',
          'Spencer wags furiously—if they were signing in at Travers Park, they couldn’t have stuffed the 7:14 AM Annex chute at 74th St.',
          'Next stop: check the quiet green bench along 34th Ave where the organizer left a notebook.',
        ]);
      } else {
        openDialog('FARMERS MARKET SIGN-IN', [
          'Already logged: 7:45 AM check-in confirmed. Inspect the park bench along 34th Ave next.',
        ]);
      }
      return true;
    }

    if (id === 'c3_park_bench') {
      if (!f.c3_market_stall) {
        openDialog('ORGANIZER’S BENCH', [
          'A sunlit wooden bench dusted with maple seeds. Check the market sign-in sheet first!',
        ]);
      } else if (!f.ch3_complete) {
        setFlag('c3_park_bench', true);
        setFlag('clue_courtyard_keynote', true);
        setFlag('ch3_complete', true);
        if (onCh3Complete) onCh3Complete();
        openDialog('ORGANIZER’S BENCH · ★ CH.3 COMPLETE', [
          'Tucked between the bench slats is a folded memo: "Check the 1940s neighborhood deed — Garden Courtyard, between Lety Bakery & 2nd Story Pilates."',
          'Jusselia: "Alibi confirmed—the community organizer was framed by that phantom notice drop. Our real lead is an old deed!"',
          '★ CHAPTER 3 COMPLETE: Market Day Alibi! Next stop: the Garden Courtyard for Chapter 4 — The Quiet Courtyard.',
        ]);
      } else {
        openDialog('ORGANIZER’S BENCH', [
          'Timeline complete! Follow the 1940s deed clue to the Garden Courtyard for Chapter 4.',
        ]);
      }
      return true;
    }

    return false;
  }

  const CH3 = { CHAPTER_ID, TITLE, ZONE, STEPS, CLUES, getObjective, handleHotspot };
  root.LS_STORY = root.LS_STORY || {};
  root.LS_STORY.ch3 = CH3;
})(window);

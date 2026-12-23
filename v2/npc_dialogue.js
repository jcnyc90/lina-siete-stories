/* Lina Siete Stories v2 — Jackson Heights Ambient Chatter Pool (Task #19)
 * Warm, authentic neighborhood street dialogue across stoop neighbors, dog walkers,
 * bakery regulars, subway commuters, plus playful Spencer bark reactions.
 */
(function (root) {
  'use strict';

  var CHATTER_POOL = {
    stoop_neighbors: [
      { id: 'sn_1', speaker: 'Stoop Neighbor', time: 'any', text: 'Morning, Jusselia! The courtyard roses on 35th Ave finally bloomed after last night\'s rain.' },
      { id: 'sn_2', speaker: 'Abuela on the Stoop', time: 'any', text: 'Keep an eye on that handsome golden pup—he always knows who just brought groceries home.' },
      { id: 'sn_3', speaker: 'Co-op Neighbor', time: 'day', text: 'They\'re sweeping the sidewalk by 78th St today. Nice breeze drifting off 34th Ave Open Streets!' },
      { id: 'sn_4', speaker: 'Stoop Neighbor', time: 'golden', text: 'Look at that sunlight hitting the brick cornice on 37th Ave. Best hour in Jackson Heights.' },
      { id: 'sn_5', speaker: 'Building Captain', time: 'any', text: 'Don\'t forget the tenant bulletin board by the lobby—half the block trades plant cuttings there.' },
      { id: 'sn_6', speaker: 'Window Neighbor', time: 'dusk', text: 'Yellow lights are coming on all down the block. Nothing beats a warm stoop at dusk.' },
      { id: 'sn_7', speaker: 'Stoop Neighbor', time: 'any', text: 'Those pigeons by the P.S. 69Q steps have more attitude than a Monday morning 7 Train.' },
      { id: 'sn_8', speaker: 'Longtime Resident', time: 'any', text: 'My folks walked this exact stretch to the Post Office since the fifties. Still smells like bread.' },
    ],

    dog_walkers: [
      { id: 'dw_1', speaker: 'Dog Walker', time: 'any', text: 'Oh! That purple collar looks sharp, Spencer. Want to say hi before we loop back to Travers Park?' },
      { id: 'dw_2', speaker: 'Terrier Owner', time: 'day', text: 'We\'re heading north to 34th Ave so the pups can stretch their legs on the car-free stretch.' },
      { id: 'dw_3', speaker: 'Dog Walker', time: 'golden', text: 'Every dog on 78th St slows down right in front of the bakery vent. Total strategy.' },
      { id: 'dw_4', speaker: 'Poodle Regular', time: 'any', text: 'Pro tip: watch out for crumbs near the bus stop—dogs find every single empanada flake.' },
      { id: 'dw_5', speaker: 'Dog Walker', time: 'dusk', text: 'Last quick loop before dinner! Even the streetlamps feel cozy when it cools down.' },
      { id: 'dw_6', speaker: 'Neighborhood Walker', time: 'any', text: 'Spencer\'s tail just brushed a whole pile of sycamore leaves. Instant celebration.' },
    ],

    bakery_regulars: [
      { id: 'br_1', speaker: 'Bakery Regular', time: 'any', text: 'If you catch the pandebono tray while it\'s still steaming, you\'ve officially won the day.' },
      { id: 'br_2', speaker: 'Coffee Regular', time: 'day', text: 'One cortado to go and a warm pastry for the walk—my 37th Ave survival kit.' },
      { id: 'br_3', speaker: 'Bakery Regular', time: 'any', text: 'The line moves fast at Parva Cafe because everybody already knows what they\'re ordering.' },
      { id: 'br_4', speaker: 'Pastry Fan', time: 'golden', text: 'Late afternoon is the secret sweet spot—quiet counter, warm lighting, fresh batch coming out.' },
      { id: 'br_5', speaker: 'Bakery Regular', time: 'any', text: 'You can smell toasted sesame and sweet bread half a block west when the door swings open.' },
      { id: 'br_6', speaker: 'Corner Regular', time: 'dusk', text: 'Grabbed a box of conchas for the building stoop. Someone\'s bound to bring out café con leche.' },
    ],

    subway_commuters: [
      { id: 'sc_1', speaker: '7-Train Commuter', time: 'any', text: 'Hear that soft rumble? An Express just rolled past Roosevelt Ave on the elevated track.' },
      { id: 'sc_2', speaker: 'Commuter', time: 'day', text: 'Switched at 74th St–Broadway and saved ten minutes. Still stopped for coffee anyway.' },
      { id: 'sc_3', speaker: 'Evening Commuter', time: 'golden', text: 'Nothing feels like coming home faster than stepping down from the 7 platform into warm sunset air.' },
      { id: 'sc_4', speaker: 'Late Commuter', time: 'dusk', text: 'You can see the glow of the 7 Train windows gliding above Roosevelt from down the avenue.' },
      { id: 'sc_5', speaker: 'Transit Regular', time: 'any', text: 'I keep an old brass token in my jacket pocket for good luck. Still reminds me of the old turnstiles.' },
      { id: 'sc_6', speaker: 'Commuter', time: 'any', text: 'Local or Express, half the car gets off hungry once we hit Jackson Heights.' },
    ],

    spencer_barks: [
      { id: 'sp_1', speaker: 'Spencer', mood: 'happy', time: 'any', text: 'Woof! *Spencer gives a bright little bounce and wags so hard his purple collar jingles.*' },
      { id: 'sp_2', speaker: 'Spencer', mood: 'hungry', time: 'any', text: 'Arf-arf! *Spencer nose-boops the air toward the bakery door—100% detecting warm pandebono.*' },
      { id: 'sp_3', speaker: 'Spencer', mood: 'curious', time: 'any', text: '*Sniff, sniff...* Brrf! *Spencer investigates a crumpled 37th Ave flyer by the curb.*' },
      { id: 'sp_4', speaker: 'Spencer', mood: 'playful', time: 'day', text: 'Yip! *Spencer freezes in a proud play-bow as two pigeons casually hop out of reach.*' },
      { id: 'sp_5', speaker: 'Spencer', mood: 'cozy', time: 'golden', text: '*Happy huff!* *Spencer trots right into a sunny golden patch on the sidewalk and beams up at Jusselia.*' },
      { id: 'sp_6', speaker: 'Spencer', mood: 'cozy', time: 'dusk', text: '*Soft woof!* *Spencer leans against Jusselia\'s sneaker under the warm glow of the streetlamp.*' },
    ],
  };

  var SPOT_TO_CATEGORY = {
    stoop: 'stoop_neighbors',
    ps69: 'stoop_neighbors',
    mailbox: 'stoop_neighbors',
    park: 'dog_walkers',
    dog: 'dog_walkers',
    parva: 'bakery_regulars',
    bakery: 'bakery_regulars',
    roosevelt: 'subway_commuters',
    subway: 'subway_commuters',
    spencer: 'spencer_barks',
  };

  var recentByCategory = {};

  function getCategories() {
    return Object.keys(CHATTER_POOL);
  }

  function getLineCount(category) {
    if (category) {
      return (CHATTER_POOL[category] || []).length;
    }
    var total = 0;
    var keys = getCategories();
    for (var i = 0; i < keys.length; i++) {
      total += CHATTER_POOL[keys[i]].length;
    }
    return total;
  }

  function filterByContext(list, context) {
    if (!context) return list;
    var timePhase = context.timePhase ? String(context.timePhase).toLowerCase() : null;
    var mood = context.mood ? String(context.mood).toLowerCase() : null;

    var filtered = list.filter(function (entry) {
      var timeOk = !timePhase || entry.time === 'any' || entry.time === timePhase;
      var moodOk = !mood || !entry.mood || entry.mood === mood;
      return timeOk && moodOk;
    });

    return filtered.length > 0 ? filtered : list;
  }

  function pick(category, context) {
    var key = CHATTER_POOL[category] ? category : 'stoop_neighbors';
    var pool = filterByContext(CHATTER_POOL[key], context);
    var lastId = recentByCategory[key];

    var candidates = pool.length > 1
      ? pool.filter(function (item) { return item.id !== lastId; })
      : pool;

    var chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    recentByCategory[key] = chosen.id;

    return {
      id: chosen.id,
      category: key,
      speaker: chosen.speaker,
      text: chosen.text,
      time: chosen.time,
      mood: chosen.mood || null,
    };
  }

  function pickRandom(context) {
    var keys = getCategories();
    var category = keys[Math.floor(Math.random() * keys.length)];
    return pick(category, context);
  }

  function pickForSpot(spotId, context) {
    var key = String(spotId || '').toLowerCase();
    var category = SPOT_TO_CATEGORY[key];
    if (!category) {
      if (key.indexOf('bakery') >= 0 || key.indexOf('parva') >= 0 || key.indexOf('cafe') >= 0) {
        category = 'bakery_regulars';
      } else if (key.indexOf('7') >= 0 || key.indexOf('train') >= 0 || key.indexOf('subway') >= 0) {
        category = 'subway_commuters';
      } else if (key.indexOf('dog') >= 0 || key.indexOf('park') >= 0) {
        category = 'dog_walkers';
      } else if (key.indexOf('spencer') >= 0) {
        category = 'spencer_barks';
      } else {
        category = 'stoop_neighbors';
      }
    }
    return pick(category, context);
  }

  function getSpencerReaction(mood, timePhase) {
    return pick('spencer_barks', { mood: mood, timePhase: timePhase });
  }

  function formatForDialog(entry) {
    if (!entry) return [];
    return [entry.speaker + ': "' + entry.text + '"'];
  }

  var api = {
    CHATTER_POOL: CHATTER_POOL,
    getCategories: getCategories,
    getLineCount: getLineCount,
    pick: pick,
    pickRandom: pickRandom,
    pickForSpot: pickForSpot,
    getSpencerReaction: getSpencerReaction,
    formatForDialog: formatForDialog,
  };

  root.LinaNpcDialogue = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

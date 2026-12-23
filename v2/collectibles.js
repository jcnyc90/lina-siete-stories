/* Lina Siete Stories v2 — Optional Neighborhood Keepsake Registry (Task #20)
 * Standalone collectibles helper API with save-flag serialization:
 *   - Vintage 7-Train Token
 *   - Bakery Stamp Card
 *   - Spencer Peanut-Butter Treats
 *   - Old Library Card
 */
(function (root) {
  'use strict';

  var FLAG_PREFIX = 'keepsake_';
  var STORAGE_KEY = 'lina_siete_v2_collectibles';

  var LIST = [
    {
      id: 'token_7_train',
      flag: 'keepsake_token_7_train',
      name: 'Vintage 7-Train Token',
      shortName: '7-Train Token',
      icon: '🪙',
      block: 'Roosevelt Ave / 78th St',
      locationHint: 'Tucked beside the corner grate facing the elevated 7 Train.',
      description: 'A shiny brass subway token worn smooth by decades of Queens commutes.',
      spencerNote: 'Spencer tilted his head at the tiny metallic gleam.',
      optional: true,
    },
    {
      id: 'bakery_stamp_card',
      flag: 'keepsake_bakery_stamp_card',
      name: 'Bakery Stamp Card',
      shortName: 'Stamp Card',
      icon: '☕',
      block: 'Parva Cafe · 79th St Corner',
      locationHint: 'Resting near the sidewalk menu board outside the bakery.',
      description: 'One ink stamp shy of a free warm pandebono and cortado.',
      spencerNote: 'Smells faintly of cinnamon, toasted cheese bread, and good mornings.',
      optional: true,
    },
    {
      id: 'spencer_pb_treats',
      flag: 'keepsake_spencer_pb_treats',
      name: 'Spencer Peanut-Butter Treats',
      shortName: 'PB Treats',
      icon: '🦴',
      block: '37th Ave · P.S. 69Q Tree Bed',
      locationHint: 'A neat little kraft pouch left by the stoop planter.',
      description: 'Crunchy homemade peanut-butter biscuits shaped like tiny bones.',
      spencerNote: 'Spencer instantly sat up straight with maximum tail wag!',
      optional: true,
    },
    {
      id: 'old_library_card',
      flag: 'keepsake_old_library_card',
      name: 'Old Library Card',
      shortName: 'Library Card',
      icon: '📚',
      block: '78-02 Post Office · 37th Ave',
      locationHint: 'Peeking out beneath the community bulletin flyers.',
      description: 'A well-loved Queens Library card with faded purple date stamps.',
      spencerNote: 'Still has a tiny dog-eared corner—obviously Spencer approved.',
      optional: true,
    },
  ];

  var REGISTRY = {};
  for (var i = 0; i < LIST.length; i++) {
    REGISTRY[LIST[i].id] = LIST[i];
  }

  function getAll() {
    return LIST.slice();
  }

  function getById(id) {
    return REGISTRY[id] || null;
  }

  function has(id, flags) {
    var item = getById(id);
    if (!item || !flags) return false;
    return Boolean(flags[item.flag] || flags[item.id]);
  }

  function collect(id, flags, onCollect) {
    var item = getById(id);
    if (!item) return { ok: false, reason: 'unknown_id', item: null };

    var target = flags && typeof flags === 'object' ? flags : {};
    var already = Boolean(target[item.flag] || target[item.id]);
    if (already) {
      return { ok: true, alreadyCollected: true, item: item, progress: getProgress(target) };
    }

    target[item.flag] = true;
    var progress = getProgress(target);

    if (typeof onCollect === 'function') {
      onCollect(item, progress);
    }

    return { ok: true, alreadyCollected: false, item: item, progress: progress };
  }

  function getCollected(flags) {
    var out = [];
    for (var i = 0; i < LIST.length; i++) {
      if (has(LIST[i].id, flags)) {
        out.push(LIST[i]);
      }
    }
    return out;
  }

  function getRemaining(flags) {
    var out = [];
    for (var i = 0; i < LIST.length; i++) {
      if (!has(LIST[i].id, flags)) {
        out.push(LIST[i]);
      }
    }
    return out;
  }

  function getProgress(flags) {
    var found = getCollected(flags);
    var ids = found.map(function (it) { return it.id; });
    return {
      collected: found.length,
      total: LIST.length,
      complete: found.length === LIST.length,
      ids: ids,
    };
  }

  /**
   * Serializes only keepsake save flags into a clean JSON-safe object.
   */
  function serialize(flags) {
    var data = {};
    for (var i = 0; i < LIST.length; i++) {
      var item = LIST[i];
      if (has(item.id, flags)) {
        data[item.flag] = true;
      }
    }
    return data;
  }

  /**
   * Merges serialized keepsake flags back onto a target flags object.
   */
  function deserialize(saved, targetFlags) {
    var target = targetFlags && typeof targetFlags === 'object' ? targetFlags : {};
    if (!saved || typeof saved !== 'object') return target;

    for (var i = 0; i < LIST.length; i++) {
      var item = LIST[i];
      if (saved[item.flag] || saved[item.id]) {
        target[item.flag] = true;
      }
    }
    return target;
  }

  function toStorageString(flags) {
    try {
      return JSON.stringify(serialize(flags));
    } catch (_e) {
      return '{}';
    }
  }

  function fromStorageString(str, targetFlags) {
    var target = targetFlags && typeof targetFlags === 'object' ? targetFlags : {};
    if (!str || typeof str !== 'string') return target;
    try {
      var parsed = JSON.parse(str);
      return deserialize(parsed, target);
    } catch (_e) {
      return target;
    }
  }

  function saveToLocalStorage(flags) {
    try {
      if (root && root.localStorage) {
        root.localStorage.setItem(STORAGE_KEY, toStorageString(flags));
        return true;
      }
    } catch (_e) {
      // Ignore storage access errors.
    }
    return false;
  }

  function loadFromLocalStorage(targetFlags) {
    try {
      if (root && root.localStorage) {
        var raw = root.localStorage.getItem(STORAGE_KEY);
        return fromStorageString(raw, targetFlags);
      }
    } catch (_e) {
      // Ignore storage access errors.
    }
    return targetFlags && typeof targetFlags === 'object' ? targetFlags : {};
  }

  var api = {
    FLAG_PREFIX: FLAG_PREFIX,
    STORAGE_KEY: STORAGE_KEY,
    LIST: LIST,
    REGISTRY: REGISTRY,
    getAll: getAll,
    getById: getById,
    has: has,
    collect: collect,
    getCollected: getCollected,
    getRemaining: getRemaining,
    getProgress: getProgress,
    serialize: serialize,
    deserialize: deserialize,
    toStorageString: toStorageString,
    fromStorageString: fromStorageString,
    saveToLocalStorage: saveToLocalStorage,
    loadFromLocalStorage: loadFromLocalStorage,
  };

  root.LinaCollectibles = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

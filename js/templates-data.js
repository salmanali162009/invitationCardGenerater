/* ============================================
   SendInvite AI - Centralized Template Registry
   15 Categories, 90+ Templates, Search, Tags, Favorites
   ============================================ */
(function (global) {
  'use strict';

  var CATEGORIES = [
    { id: 'birthday', name: 'Birthday', slug: 'birthday-invitations', icon: 'fa-cake-candles', desc: 'Fun, colorful, and milestone birthday party invitations.' },
    { id: 'wedding', name: 'Wedding', slug: 'wedding-invitations', icon: 'fa-heart', desc: 'Elegant floral, royal, and minimalist wedding invites.' },
    { id: 'engagement', name: 'Engagement', slug: 'engagement-invitations', icon: 'fa-gem', desc: 'Romantic engagement party and ring ceremony cards.' },
    { id: 'anniversary', name: 'Anniversary', slug: 'anniversary-invitations', icon: 'fa-ring', desc: 'Celebrate years of love with golden & timeless designs.' },
    { id: 'party', name: 'Party', slug: 'party-invitations', icon: 'fa-champagne-glasses', desc: 'Cocktail, neon, rooftop, and weekend celebration cards.' },
    { id: 'formal', name: 'Formal Dinner', slug: 'formal-dinner-invitations', icon: 'fa-utensils', desc: 'Black-tie, gala, and fine dining dinner invitations.' },
    { id: 'festival', name: 'Festival / Eid', slug: 'festival-invitations', icon: 'fa-moon', desc: 'Eid Mubarak, Diwali, and cultural celebration invites.' },
    { id: 'babyshower', name: 'Baby Shower', slug: 'baby-shower-invitations', icon: 'fa-baby', desc: 'Soft pastel and adorable baby shower & gender reveal cards.' },
    { id: 'graduation', name: 'Graduation', slug: 'graduation-invitations', icon: 'fa-graduation-cap', desc: 'Celebrate academic milestones and graduation parties.' },
    { id: 'business', name: 'Business', slug: 'business-invitations', icon: 'fa-briefcase', desc: 'Corporate events, conferences, product launches & networking.' },
    { id: 'housewarming', name: 'Housewarming', slug: 'housewarming-invitations', icon: 'fa-house-chimney', desc: 'Warm and welcoming new home celebration invitations.' },
    { id: 'bridalshower', name: 'Bridal Shower', slug: 'bridal-shower-invitations', icon: 'fa-champagne-glasses', desc: 'Chic floral and brunch-themed bridal shower invites.' },
    { id: 'christmas', name: 'Christmas', slug: 'christmas-invitations', icon: 'fa-holly-berry', desc: 'Festive winter wonderland and Christmas party cards.' },
    { id: 'newyear', name: 'New Year', slug: 'new-year-invitations', icon: 'fa-sparkles', desc: 'Glamorous New Year’s Eve countdown & party invites.' },
    { id: 'retirement', name: 'Retirement', slug: 'retirement-invitations', icon: 'fa-umbrella-beach', desc: 'Classy farewell and retirement celebration invitations.' }
  ];

  // Metadata registry for all templates (linked by category + index)
  var TEMPLATE_META = {
    birthday: [
      { id: 'bday-01', title: 'Royal Confetti', tags: ['confetti', 'purple', 'gold', 'classic'], trending: true, isNew: false, isPremium: false },
      { id: 'bday-02', title: 'Midnight Gold', tags: ['gold', 'dark', 'luxury', 'milestone'], trending: true, isNew: false, isPremium: false },
      { id: 'bday-03', title: 'Pastel Dreams', tags: ['pastel', 'pink', 'soft', 'kids'], trending: false, isNew: false, isPremium: false },
      { id: 'bday-04', title: 'Neon Party', tags: ['neon', 'glow', 'night', 'teen'], trending: false, isNew: true, isPremium: false },
      { id: 'bday-05', title: 'Floral Garden', tags: ['floral', 'botanical', 'spring'], trending: false, isNew: false, isPremium: true },
      { id: 'bday-06', title: 'Minimalist Chic', tags: ['minimal', 'modern', 'clean'], trending: false, isNew: true, isPremium: false }
    ],
    wedding: [
      { id: 'wed-01', title: 'Ivory & Gold', tags: ['ivory', 'gold', 'classic', 'royal'], trending: true, isNew: false, isPremium: false },
      { id: 'wed-02', title: 'Rosewood Romance', tags: ['rose', 'floral', 'romantic'], trending: true, isNew: false, isPremium: false },
      { id: 'wed-03', title: 'Emerald & Brass', tags: ['emerald', 'green', 'luxury'], trending: false, isNew: true, isPremium: true },
      { id: 'wed-04', title: 'Blush Botanical', tags: ['blush', 'garden', 'boho'], trending: false, isNew: false, isPremium: false },
      { id: 'wed-05', title: 'Midnight Velvet', tags: ['dark', 'velvet', 'evening'], trending: false, isNew: false, isPremium: true },
      { id: 'wed-06', title: 'Modern Monogram', tags: ['modern', 'minimal', 'serif'], trending: true, isNew: true, isPremium: false }
    ],
    engagement: [
      { id: 'eng-01', title: 'Diamond Soiree', tags: ['diamond', 'gold', 'luxury', 'ring'], trending: true, isNew: true, isPremium: false },
      { id: 'eng-02', title: 'Blush Champagne', tags: ['blush', 'champagne', 'romantic'], trending: true, isNew: true, isPremium: false },
      { id: 'eng-03', title: 'Starry Proposal', tags: ['stars', 'night', 'indigo'], trending: false, isNew: true, isPremium: true },
      { id: 'eng-04', title: 'Eucalyptus Wreath', tags: ['greenery', 'botanical', 'minimal'], trending: false, isNew: true, isPremium: false }
    ],
    anniversary: [
      { id: 'ann-01', title: 'Golden Jubilee', tags: ['gold', '50th', 'classic'], trending: true, isNew: false, isPremium: false },
      { id: 'ann-02', title: 'Silver & Pearl', tags: ['silver', '25th', 'elegant'], trending: false, isNew: false, isPremium: false },
      { id: 'ann-03', title: 'Crimson Love', tags: ['red', 'roses', 'romantic'], trending: false, isNew: false, isPremium: true },
      { id: 'ann-04', title: 'Champagne Toast', tags: ['champagne', 'celebration'], trending: false, isNew: true, isPremium: false },
      { id: 'ann-05', title: 'Starlit Years', tags: ['night', 'stars', 'modern'], trending: false, isNew: false, isPremium: false },
      { id: 'ann-06', title: 'Vintage Lace', tags: ['vintage', 'lace', 'cream'], trending: false, isNew: false, isPremium: true }
    ],
    party: [
      { id: 'pty-01', title: 'Disco Fever', tags: ['disco', 'retro', 'dance'], trending: true, isNew: false, isPremium: false },
      { id: 'pty-02', title: 'VIP Lounge', tags: ['vip', 'club', 'dark'], trending: false, isNew: false, isPremium: true },
      { id: 'pty-03', title: 'Tropical Sunset', tags: ['summer', 'beach', 'pool'], trending: true, isNew: false, isPremium: false },
      { id: 'pty-04', title: 'Cocktail Hour', tags: ['cocktail', 'drinks', 'social'], trending: false, isNew: true, isPremium: false },
      { id: 'pty-05', title: 'Rooftop Glow', tags: ['rooftop', 'city', 'night'], trending: false, isNew: false, isPremium: false },
      { id: 'pty-06', title: 'Fiesta Nights', tags: ['colorful', 'fiesta', 'fun'], trending: false, isNew: false, isPremium: false }
    ],
    formal: [
      { id: 'frm-01', title: 'Black Tie Gala', tags: ['black-tie', 'gala', 'formal'], trending: true, isNew: false, isPremium: false },
      { id: 'frm-02', title: 'Candlelit Bistro', tags: ['dinner', 'candle', 'warm'], trending: false, isNew: false, isPremium: false },
      { id: 'frm-03', title: 'Marble & Gold', tags: ['marble', 'gold', 'luxury'], trending: false, isNew: true, isPremium: true },
      { id: 'frm-04', title: 'Grand Banquet', tags: ['banquet', 'classic', 'serif'], trending: false, isNew: false, isPremium: false },
      { id: 'frm-05', title: 'Wine & Dine', tags: ['wine', 'tasting', 'vineyard'], trending: false, isNew: false, isPremium: false },
      { id: 'frm-06', title: 'Velvet Evening', tags: ['velvet', 'evening', 'minimal'], trending: false, isNew: false, isPremium: true }
    ],
    festival: [
      { id: 'fst-01', title: 'Eid Crescent', tags: ['eid', 'moon', 'islamic', 'gold'], trending: true, isNew: false, isPremium: false },
      { id: 'fst-02', title: 'Diwali Lights', tags: ['diwali', 'diya', 'lights'], trending: true, isNew: false, isPremium: false },
      { id: 'fst-03', title: 'Royal Lanterns', tags: ['ramadan', 'iftar', 'lantern'], trending: false, isNew: true, isPremium: false },
      { id: 'fst-04', title: 'Festive Mandala', tags: ['mandala', 'cultural', 'art'], trending: false, isNew: false, isPremium: true },
      { id: 'fst-05', title: 'Golden Spark', tags: ['sparkle', 'celebration'], trending: false, isNew: false, isPremium: false },
      { id: 'fst-06', title: 'Heritage Arch', tags: ['arch', 'traditional', 'emerald'], trending: false, isNew: false, isPremium: false }
    ],
    babyshower: [
      { id: 'bbs-01', title: 'Little Cloud', tags: ['cloud', 'pastel', 'cute'], trending: true, isNew: false, isPremium: false },
      { id: 'bbs-02', title: 'Sweet Bear', tags: ['bear', 'neutral', 'beige'], trending: true, isNew: true, isPremium: false },
      { id: 'bbs-03', title: 'Pink Blossom', tags: ['girl', 'pink', 'floral'], trending: false, isNew: false, isPremium: false },
      { id: 'bbs-04', title: 'Blue Skies', tags: ['boy', 'blue', 'stars'], trending: false, isNew: false, isPremium: false },
      { id: 'bbs-05', title: 'Twinkle Star', tags: ['stars', 'gold', 'gender-reveal'], trending: false, isNew: false, isPremium: true },
      { id: 'bbs-06', title: 'Woodland Welcome', tags: ['woodland', 'botanical', 'green'], trending: false, isNew: false, isPremium: false }
    ],
    graduation: [
      { id: 'grd-01', title: 'Honor Roll Gold', tags: ['gold', 'cap', 'classic'], trending: true, isNew: false, isPremium: false },
      { id: 'grd-02', title: 'Class of 2026', tags: ['2026', 'modern', 'bold'], trending: true, isNew: true, isPremium: false },
      { id: 'grd-03', title: 'Academic Crest', tags: ['crest', 'university', 'navy'], trending: false, isNew: false, isPremium: true },
      { id: 'grd-04', title: 'Future Bright', tags: ['confetti', 'celebration'], trending: false, isNew: false, isPremium: false },
      { id: 'grd-05', title: 'Diploma Chic', tags: ['minimal', 'clean', 'black'], trending: false, isNew: false, isPremium: false },
      { id: 'grd-06', title: 'Tassel & Toast', tags: ['party', 'grad', 'champagne'], trending: false, isNew: false, isPremium: false }
    ],
    business: [
      { id: 'biz-01', title: 'Executive Summit', tags: ['summit', 'conference', 'corporate'], trending: true, isNew: false, isPremium: false },
      { id: 'biz-02', title: 'Tech Launch', tags: ['tech', 'modern', 'gradient'], trending: true, isNew: true, isPremium: false },
      { id: 'biz-03', title: 'Networking Mixer', tags: ['networking', 'after-hours'], trending: false, isNew: false, isPremium: false },
      { id: 'biz-04', title: 'Annual Awards', tags: ['awards', 'gala', 'gold'], trending: false, isNew: false, isPremium: true },
      { id: 'biz-05', title: 'Clean Corporate', tags: ['minimal', 'white', 'professional'], trending: false, isNew: false, isPremium: false },
      { id: 'biz-06', title: 'Ribbon Cutting', tags: ['grand-opening', 'launch'], trending: false, isNew: true, isPremium: false }
    ],
    housewarming: [
      { id: 'hsw-01', title: 'Home Sweet Home', tags: ['warm', 'cozy', 'key'], trending: true, isNew: false, isPremium: false },
      { id: 'hsw-02', title: 'Botanical Door', tags: ['plants', 'modern', 'green'], trending: false, isNew: true, isPremium: false },
      { id: 'hsw-03', title: 'Open House Brunch', tags: ['brunch', 'sunlight', 'casual'], trending: false, isNew: false, isPremium: false },
      { id: 'hsw-04', title: 'Modern Loft', tags: ['minimal', 'loft', 'urban'], trending: false, isNew: false, isPremium: false },
      { id: 'hsw-05', title: 'Garden Patio', tags: ['patio', 'bbq', 'outdoor'], trending: false, isNew: false, isPremium: true },
      { id: 'hsw-06', title: 'Golden Key', tags: ['gold', 'elegant', 'new-home'], trending: false, isNew: false, isPremium: false }
    ],
    bridalshower: [
      { id: 'brd-01', title: 'Tea & Peonies', tags: ['floral', 'brunch', 'pink'], trending: true, isNew: true, isPremium: false },
      { id: 'brd-02', title: 'Bubbly & Bride', tags: ['champagne', 'gold', 'chic'], trending: true, isNew: true, isPremium: false },
      { id: 'brd-03', title: 'Garden Gazebo', tags: ['botanical', 'garden', 'pastel'], trending: false, isNew: true, isPremium: true },
      { id: 'brd-04', title: 'Modern Bride', tags: ['minimal', 'serif', 'clean'], trending: false, isNew: true, isPremium: false }
    ],
    christmas: [
      { id: 'xms-01', title: 'Winter Wonderland', tags: ['snow', 'blue', 'winter'], trending: true, isNew: true, isPremium: false },
      { id: 'xms-02', title: 'Crimson & Pine', tags: ['red', 'green', 'classic'], trending: true, isNew: true, isPremium: false },
      { id: 'xms-03', title: 'Golden Noel', tags: ['gold', 'ornaments', 'luxury'], trending: false, isNew: true, isPremium: true },
      { id: 'xms-04', title: 'Cozy Fireplace', tags: ['warm', 'cocoa', 'family'], trending: false, isNew: true, isPremium: false }
    ],
    newyear: [
      { id: 'nye-01', title: 'Midnight Fireworks', tags: ['fireworks', 'gold', 'midnight'], trending: true, isNew: true, isPremium: false },
      { id: 'nye-02', title: '2027 Gala', tags: ['gala', 'champagne', 'black-gold'], trending: true, isNew: true, isPremium: false },
      { id: 'nye-03', title: 'Neon Countdown', tags: ['neon', 'party', 'club'], trending: false, isNew: true, isPremium: true },
      { id: 'nye-04', title: 'Sparkle & Toast', tags: ['minimal', 'silver', 'glitter'], trending: false, isNew: true, isPremium: false }
    ],
    retirement: [
      { id: 'ret-01', title: 'Cheers to Freedom', tags: ['sunset', 'gold', 'classic'], trending: true, isNew: true, isPremium: false },
      { id: 'ret-02', title: 'Next Chapter', tags: ['modern', 'navy', 'farewell'], trending: false, isNew: true, isPremium: false },
      { id: 'ret-03', title: 'Tropical Escape', tags: ['beach', 'palm', 'relax'], trending: true, isNew: true, isPremium: false },
      { id: 'ret-04', title: 'Golden Years', tags: ['luxury', 'dinner', 'honor'], trending: false, isNew: true, isPremium: true }
    ]
  };

  var FAV_KEY = 'sendinvite_favorites_v1';
  var RECENT_KEY = 'sendinvite_recent_v1';

  function getFavorites() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (e) { return []; }
  }

  function isFavorite(id) {
    return getFavorites().indexOf(id) !== -1;
  }

  function toggleFavorite(id) {
    var favs = getFavorites();
    var idx = favs.indexOf(id);
    if (idx === -1) favs.unshift(id);
    else favs.splice(idx, 1);
    try { localStorage.setItem(FAV_KEY, JSON.stringify(favs.slice(0, 50))); } catch (e) {}
    return idx === -1;
  }

  function addRecentlyViewed(item) {
    if (!item || !item.id) return;
    try {
      var recents = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      recents = recents.filter(function (r) { return r.id !== item.id; });
      recents.unshift({ id: item.id, category: item.category, index: item.index, title: item.title, ts: Date.now() });
      localStorage.setItem(RECENT_KEY, JSON.stringify(recents.slice(0, 12)));
    } catch (e) {}
  }

  function getRecentlyViewed() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch (e) { return []; }
  }

  function getAllTemplatesFlat() {
    var list = [];
    Object.keys(TEMPLATE_META).forEach(function (cat) {
      TEMPLATE_META[cat].forEach(function (t, idx) {
        list.push(Object.assign({}, t, { category: cat, index: idx }));
      });
    });
    return list;
  }

  function searchTemplates(query, categoryFilter, sortBy) {
    var q = (query || '').trim().toLowerCase();
    var all = getAllTemplatesFlat();
    var filtered = all.filter(function (t) {
      if (categoryFilter && categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (!q) return true;
      var hay = (t.title + ' ' + t.category + ' ' + (t.tags || []).join(' ')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    if (sortBy === 'trending') {
      filtered.sort(function (a, b) { return (b.trending ? 1 : 0) - (a.trending ? 1 : 0); });
    } else if (sortBy === 'newest') {
      filtered.sort(function (a, b) { return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0); });
    } else if (sortBy === 'favorites') {
      var favs = getFavorites();
      filtered.sort(function (a, b) { return (favs.indexOf(b.id) !== -1 ? 1 : 0) - (favs.indexOf(a.id) !== -1 ? 1 : 0); });
    }
    return filtered;
  }

  global.SendInviteTemplates = {
    CATEGORIES: CATEGORIES,
    TEMPLATE_META: TEMPLATE_META,
    getFavorites: getFavorites,
    isFavorite: isFavorite,
    toggleFavorite: toggleFavorite,
    addRecentlyViewed: addRecentlyViewed,
    getRecentlyViewed: getRecentlyViewed,
    getAllTemplatesFlat: getAllTemplatesFlat,
    searchTemplates: searchTemplates
  };
})(window);

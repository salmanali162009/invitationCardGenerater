/* ============================================
   SendInvite AI - Storage & Cloud Sync Adapter
   Offline-first local workspace + Pluggable Supabase REST Backend
   ============================================ */
(function (global) {
  'use strict';

  var KEYS = {
    DESIGNS: 'sendinvite_designs_v1',
    DRAFTS: 'sendinvite_draft_autosave_v1',
    DOWNLOADS: 'sendinvite_download_history_v1',
    EVENTS: 'sendinvite_events_v1',
    CLOUD_CFG: 'sendinvite_cloud_config_v1',
    SESSION: 'sendinvite_auth_session_v1'
  };

  function safeParse(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSave(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }

  function generateId(prefix) {
    return (prefix || 'inv') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  /* ---------- Local Designs & Drafts ---------- */
  function getSavedDesigns() {
    return safeParse(KEYS.DESIGNS, []);
  }

  function saveDesign(design) {
    var list = getSavedDesigns();
    var now = new Date().toISOString();
    var record = Object.assign({}, design, {
      id: design.id || generateId('des'),
      updatedAt: now,
      createdAt: design.createdAt || now
    });
    var idx = list.findIndex(function (d) { return d.id === record.id; });
    if (idx >= 0) list[idx] = record;
    else list.unshift(record);
    safeSave(KEYS.DESIGNS, list.slice(0, 100));
    syncDesignToCloud(record);
    return record;
  }

  function deleteDesign(id) {
    var list = getSavedDesigns().filter(function (d) { return d.id !== id; });
    safeSave(KEYS.DESIGNS, list);
    deleteDesignFromCloud(id);
    return list;
  }

  function duplicateDesign(id) {
    var list = getSavedDesigns();
    var found = list.find(function (d) { return d.id === id; });
    if (!found) return null;
    var copy = JSON.parse(JSON.stringify(found));
    copy.id = generateId('des');
    copy.title = (copy.title || 'Untitled Design') + ' (Copy)';
    copy.createdAt = new Date().toISOString();
    copy.updatedAt = copy.createdAt;
    list.unshift(copy);
    safeSave(KEYS.DESIGNS, list);
    return copy;
  }

  function saveAutosaveDraft(editorState) {
    return safeSave(KEYS.DRAFTS, {
      state: editorState,
      savedAt: new Date().toISOString()
    });
  }

  function getAutosaveDraft() {
    return safeParse(KEYS.DRAFTS, null);
  }

  /* ---------- Download History ---------- */
  function recordDownload(entry) {
    var list = safeParse(KEYS.DOWNLOADS, []);
    list.unshift({
      id: generateId('dl'),
      title: entry.title || 'Invitation Card',
      format: (entry.format || 'PNG').toUpperCase(),
      dimensions: entry.dimensions || '800x600',
      timestamp: new Date().toISOString()
    });
    safeSave(KEYS.DOWNLOADS, list.slice(0, 50));
  }

  function getDownloadHistory() {
    return safeParse(KEYS.DOWNLOADS, []);
  }

  /* ---------- Digital Events & RSVPs ---------- */
  function getEvents() {
    return safeParse(KEYS.EVENTS, []);
  }

  function saveEvent(evt) {
    var list = getEvents();
    var now = new Date().toISOString();
    var record = Object.assign({}, evt, {
      id: evt.id || generateId('evt'),
      updatedAt: now,
      createdAt: evt.createdAt || now,
      rsvps: evt.rsvps || []
    });
    var idx = list.findIndex(function (e) { return e.id === record.id; });
    if (idx >= 0) list[idx] = record;
    else list.unshift(record);
    safeSave(KEYS.EVENTS, list);
    return record;
  }

  function getEventById(id) {
    return getEvents().find(function (e) { return e.id === id; }) || null;
  }

  function addRsvp(eventId, rsvp) {
    var list = getEvents();
    var evt = list.find(function (e) { return e.id === eventId; });
    var entry = Object.assign({}, rsvp, {
      id: generateId('rsvp'),
      checkedIn: false,
      submittedAt: new Date().toISOString()
    });
    if (evt) {
      evt.rsvps = evt.rsvps || [];
      evt.rsvps.unshift(entry);
      safeSave(KEYS.EVENTS, list);
    } else {
      // Standalone shared URL RSVP fallback stored per eventId
      var key = 'sendinvite_rsvps_' + eventId;
      var existing = safeParse(key, []);
      existing.unshift(entry);
      safeSave(key, existing);
    }
    return entry;
  }

  function getRsvpsForEvent(eventId) {
    var evt = getEventById(eventId);
    if (evt && evt.rsvps) return evt.rsvps;
    return safeParse('sendinvite_rsvps_' + eventId, []);
  }

  function toggleGuestCheckIn(eventId, rsvpId) {
    var list = getEvents();
    var evt = list.find(function (e) { return e.id === eventId; });
    if (evt && evt.rsvps) {
      var g = evt.rsvps.find(function (r) { return r.id === rsvpId; });
      if (g) {
        g.checkedIn = !g.checkedIn;
        g.checkedInAt = g.checkedIn ? new Date().toISOString() : null;
        safeSave(KEYS.EVENTS, list);
        return g.checkedIn;
      }
    }
    return false;
  }

  /* ---------- Cloud Auth & Sync Adapter (Supabase REST Ready) ---------- */
  function getCloudConfig() {
    return safeParse(KEYS.CLOUD_CFG, { url: '', anonKey: '' });
  }

  function setCloudConfig(url, anonKey) {
    return safeSave(KEYS.CLOUD_CFG, {
      url: (url || '').replace(/\/+$/, ''),
      anonKey: (anonKey || '').trim()
    });
  }

  function isCloudConfigured() {
    var cfg = getCloudConfig();
    return Boolean(cfg && cfg.url && cfg.anonKey);
  }

  function getSession() {
    return safeParse(KEYS.SESSION, null);
  }

  function cloudFetch(path, options) {
    var cfg = getCloudConfig();
    if (!cfg.url || !cfg.anonKey) {
      return Promise.reject(new Error('Cloud backend not configured.'));
    }
    var session = getSession();
    var headers = Object.assign({
      'apikey': cfg.anonKey,
      'Content-Type': 'application/json'
    }, (options && options.headers) || {});
    if (session && session.access_token) {
      headers['Authorization'] = 'Bearer ' + session.access_token;
    }
    return fetch(cfg.url + path, Object.assign({}, options, { headers: headers })).then(function (res) {
      return res.json().then(function (data) {
        if (!res.ok) throw new Error(data.error_description || data.msg || data.message || 'Request failed');
        return data;
      });
    });
  }

  function signUp(email, password, fullName) {
    if (!isCloudConfigured()) {
      return Promise.reject(new Error('Cloud authentication requires a configured Supabase URL & Anon Key in Dashboard Settings.'));
    }
    return cloudFetch('/auth/v1/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: email,
        password: password,
        data: { full_name: fullName || '' }
      })
    }).then(function (data) {
      if (data && data.access_token) safeSave(KEYS.SESSION, data);
      return data;
    });
  }

  function signIn(email, password) {
    if (!isCloudConfigured()) {
      return Promise.reject(new Error('Cloud authentication requires a configured Supabase URL & Anon Key in Dashboard Settings.'));
    }
    return cloudFetch('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email: email, password: password })
    }).then(function (data) {
      if (data && data.access_token) safeSave(KEYS.SESSION, data);
      return data;
    });
  }

  function signOut() {
    localStorage.removeItem(KEYS.SESSION);
    return Promise.resolve();
  }

  function syncDesignToCloud(record) {
    var session = getSession();
    if (!isCloudConfigured() || !session || !session.access_token) return Promise.resolve(null);
    return cloudFetch('/rest/v1/designs', {
      method: 'POST',
      headers: { 'Prefer': 'resolution=merge-duplicates' },
      body: JSON.stringify({
        id: record.id,
        user_id: session.user ? session.user.id : null,
        title: record.title,
        category: record.category || 'custom',
        payload: record,
        updated_at: record.updatedAt
      })
    }).catch(function () { return null; });
  }

  function deleteDesignFromCloud(id) {
    var session = getSession();
    if (!isCloudConfigured() || !session || !session.access_token) return Promise.resolve(null);
    return cloudFetch('/rest/v1/designs?id=eq.' + encodeURIComponent(id), {
      method: 'DELETE'
    }).catch(function () { return null; });
  }

  global.SendInviteStorage = {
    generateId: generateId,
    getSavedDesigns: getSavedDesigns,
    saveDesign: saveDesign,
    deleteDesign: deleteDesign,
    duplicateDesign: duplicateDesign,
    saveAutosaveDraft: saveAutosaveDraft,
    getAutosaveDraft: getAutosaveDraft,
    recordDownload: recordDownload,
    getDownloadHistory: getDownloadHistory,
    getEvents: getEvents,
    saveEvent: saveEvent,
    getEventById: getEventById,
    addRsvp: addRsvp,
    getRsvpsForEvent: getRsvpsForEvent,
    toggleGuestCheckIn: toggleGuestCheckIn,
    getCloudConfig: getCloudConfig,
    setCloudConfig: setCloudConfig,
    isCloudConfigured: isCloudConfigured,
    getSession: getSession,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut
  };
})(window);

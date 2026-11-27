/* ============================================
   SendInvite AI - Advanced Interactive Layer Editor (Pro Studio)
   Centralized State: Templates, Text (weight/spacing/line-height/align),
   Images (upload/replace/crop/opacity/bg), Drag/Drop, Resize, Rotate,
   Undo/Redo, Zoom, Grid, Alignment Guides, Animation & High-Res Export
   ============================================ */
(function (global) {
  'use strict';

  var STICKERS = [
    { id: 'heart', label: 'Heart', char: '❤️' },
    { id: 'sparkles', label: 'Sparkles', char: '✨' },
    { id: 'cake', label: 'Cake', char: '🎂' },
    { id: 'champagne', label: 'Cheers', char: '🥂' },
    { id: 'ring', label: 'Ring', char: '💍' },
    { id: 'flower', label: 'Blossom', char: '🌸' },
    { id: 'star', label: 'Star', char: '⭐' },
    { id: 'party', label: 'Party', char: '🎉' },
    { id: 'balloon', label: 'Balloon', char: '🎈' },
    { id: 'grad', label: 'Grad Cap', char: '🎓' },
    { id: 'baby', label: 'Baby', char: '🍼' },
    { id: 'moon', label: 'Crescent', char: '🌙' },
    { id: 'tree', label: 'Tree', char: '🎄' },
    { id: 'gift', label: 'Gift', char: '🎁' }
  ];

  var DIMENSION_PRESETS = {
    '800x600': { w: 800, h: 600, label: 'Landscape Card (800×600)' },
    '600x800': { w: 600, h: 800, label: 'Portrait Invite (600×800)' },
    '1080x1080': { w: 1080, h: 1080, label: 'Square Post (1080×1080)' },
    '1080x1920': { w: 1080, h: 1920, label: 'Story / WhatsApp Status (1080×1920)' }
  };

  function EditorPro(canvasId, options) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.options = options || {};

    this.state = {
      width: 800,
      height: 600,
      bgType: 'gradient', // solid | gradient | image | template
      templateCategory: 'birthday',
      templateIndex: 0,
      bgColor: '#1e1b4b',
      bgGradStart: '#4c1d95',
      bgGradEnd: '#1e1b4b',
      bgGradAngle: 135,
      bgImageData: null,
      bgOverlay: 0.25,
      borderStyle: 'gold-double', // none | gold-double | minimal | corners | neon
      borderColor: '#d4a853',
      animation: 'none', // none | sparkles | confetti | hearts | snow
      layers: []
    };

    this.bgImageObj = null;
    this.imageCache = {};
    this.selectedId = null;
    this.clipboard = null;
    this.history = [];
    this.historyIndex = -1;
    this.zoom = 1;
    this.showGrid = false;
    this.snapToGuides = true;
    this.activeGuides = { v: false, h: false };

    this.dragMode = null; // move | resize | rotate
    this.dragStart = { x: 0, y: 0 };
    this.origLayer = null;

    this.animFrame = null;
    this.animParticles = [];
    this.isAnimating = false;

    this.initDefaultLayers();
    this.bindCanvasEvents();
    this.pushHistory();
    this.render();
  }

  EditorPro.prototype.uid = function () {
    return 'lyr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  };

  EditorPro.prototype.initDefaultLayers = function () {
    var w = this.state.width;
    this.state.layers = [
      {
        id: this.uid(), type: 'text', name: 'Host / Header',
        text: 'YOU ARE CORDIALLY INVITED TO',
        x: w / 2, y: 120, fontSize: 16, fontFamily: 'Montserrat',
        fontWeight: '600', letterSpacing: 2, lineHeight: 1.3,
        color: '#e2d9f3', align: 'center',
        shadow: false, shadowColor: 'rgba(0,0,0,0.5)', rotation: 0, scale: 1
      },
      {
        id: this.uid(), type: 'text', name: 'Event Title',
        text: "Sarah's 25th Birthday",
        x: w / 2, y: 200, fontSize: 52, fontFamily: 'Playfair Display',
        fontWeight: '700', letterSpacing: 0, lineHeight: 1.2,
        color: '#ffffff', align: 'center',
        shadow: true, shadowColor: 'rgba(0,0,0,0.45)', rotation: 0, scale: 1
      },
      {
        id: this.uid(), type: 'sticker', name: 'Sparkles',
        text: '✨', x: w / 2, y: 270, fontSize: 36, rotation: 0, scale: 1
      },
      {
        id: this.uid(), type: 'text', name: 'Date & Time',
        text: 'Saturday, December 12, 2026 at 7:00 PM',
        x: w / 2, y: 340, fontSize: 20, fontFamily: 'Poppins',
        fontWeight: '500', letterSpacing: 0, lineHeight: 1.3,
        color: '#f3e8ff', align: 'center',
        shadow: false, shadowColor: 'rgba(0,0,0,0.4)', rotation: 0, scale: 1
      },
      {
        id: this.uid(), type: 'text', name: 'Venue',
        text: 'Grand Rosewood Hall, 123 Main Street',
        x: w / 2, y: 390, fontSize: 18, fontFamily: 'Poppins',
        fontWeight: '400', letterSpacing: 0, lineHeight: 1.3,
        color: '#d8b4fe', align: 'center',
        shadow: false, shadowColor: 'rgba(0,0,0,0.4)', rotation: 0, scale: 1
      },
      {
        id: this.uid(), type: 'text', name: 'Description',
        text: 'Join us for an unforgettable evening of joy, dinner & celebration!',
        x: w / 2, y: 460, fontSize: 16, fontFamily: 'Poppins',
        fontWeight: '400', letterSpacing: 0, lineHeight: 1.4,
        color: '#e0e7ff', align: 'center',
        shadow: false, shadowColor: 'rgba(0,0,0,0.4)', rotation: 0, scale: 1
      }
    ];
    this.selectedId = this.state.layers[1].id;
  };

  EditorPro.prototype.loadFromTemplate = function (category, templateIndex, formState) {
    this.state.bgType = 'template';
    this.state.templateCategory = category || 'birthday';
    this.state.templateIndex = templateIndex || 0;
    this.state.borderStyle = 'none'; // Template already draws its own ornate frame

    var w = this.state.width;
    var fs = formState || {};
    var titleText = fs.eventName || (category.charAt(0).toUpperCase() + category.slice(1) + ' Celebration');
    var hostText = fs.hostName ? ('Hosted by ' + fs.hostName) : 'YOU ARE CORDIALLY INVITED';
    var dateText = fs.eventDate ? fs.eventDate.replace('T', ' at ') : 'Saturday, December 12, 2026 at 7:00 PM';
    var venueText = fs.eventVenue || 'Grand Rosewood Hall, 123 Main Street';
    var msgText = fs.eventMessage || 'Join us for a wonderful celebration!';

    this.state.layers = [
      {
        id: this.uid(), type: 'text', name: 'Host / Header',
        text: hostText, x: w / 2, y: 120, fontSize: 18, fontFamily: 'Montserrat',
        fontWeight: '600', letterSpacing: 1.5, lineHeight: 1.3,
        color: '#f3e8ff', align: 'center', shadow: true, shadowColor: 'rgba(0,0,0,0.5)', rotation: 0, scale: 1
      },
      {
        id: this.uid(), type: 'text', name: 'Event Title',
        text: titleText, x: w / 2, y: 205, fontSize: 50, fontFamily: 'Playfair Display',
        fontWeight: '700', letterSpacing: 0, lineHeight: 1.2,
        color: '#ffffff', align: 'center', shadow: true, shadowColor: 'rgba(0,0,0,0.55)', rotation: 0, scale: 1
      },
      {
        id: this.uid(), type: 'text', name: 'Date & Time',
        text: dateText, x: w / 2, y: 315, fontSize: 20, fontFamily: 'Poppins',
        fontWeight: '500', letterSpacing: 0, lineHeight: 1.3,
        color: '#ffffff', align: 'center', shadow: true, shadowColor: 'rgba(0,0,0,0.4)', rotation: 0, scale: 1
      },
      {
        id: this.uid(), type: 'text', name: 'Venue',
        text: venueText, x: w / 2, y: 375, fontSize: 18, fontFamily: 'Poppins',
        fontWeight: '400', letterSpacing: 0, lineHeight: 1.3,
        color: '#f3e8ff', align: 'center', shadow: true, shadowColor: 'rgba(0,0,0,0.4)', rotation: 0, scale: 1
      },
      {
        id: this.uid(), type: 'text', name: 'Description',
        text: msgText, x: w / 2, y: 455, fontSize: 16, fontFamily: 'Poppins',
        fontWeight: '400', letterSpacing: 0, lineHeight: 1.4,
        color: '#e0e7ff', align: 'center', shadow: true, shadowColor: 'rgba(0,0,0,0.4)', rotation: 0, scale: 1
      }
    ];
    this.selectedId = this.state.layers[1].id;
    this.pushHistory();
    this.render();
    if (this.options.onSelect) this.options.onSelect(this.getSelectedLayer());
  };

  EditorPro.prototype.pushHistory = function () {
    var snap = JSON.stringify(this.state);
    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }
    this.history.push(snap);
    if (this.history.length > 40) this.history.shift();
    this.historyIndex = this.history.length - 1;
    this.autosave();
    if (this.options.onChange) this.options.onChange(this);
  };

  EditorPro.prototype.undo = function () {
    if (this.historyIndex <= 0) return false;
    this.historyIndex--;
    this.state = JSON.parse(this.history[this.historyIndex]);
    this.restoreImages();
    this.render();
    if (this.options.onSelect) this.options.onSelect(this.getSelectedLayer());
    if (this.options.onChange) this.options.onChange(this);
    return true;
  };

  EditorPro.prototype.redo = function () {
    if (this.historyIndex >= this.history.length - 1) return false;
    this.historyIndex++;
    this.state = JSON.parse(this.history[this.historyIndex]);
    this.restoreImages();
    this.render();
    if (this.options.onSelect) this.options.onSelect(this.getSelectedLayer());
    if (this.options.onChange) this.options.onChange(this);
    return true;
  };

  EditorPro.prototype.restoreImages = function () {
    var self = this;
    if (this.state.bgImageData) {
      var img = new Image();
      img.onload = function () { self.bgImageObj = img; self.render(); };
      img.src = this.state.bgImageData;
    } else {
      this.bgImageObj = null;
    }
    this.state.layers.forEach(function (l) {
      if (l.type === 'image' && l.src && !self.imageCache[l.id]) {
        var im = new Image();
        im.onload = function () { self.imageCache[l.id] = im; self.render(); };
        im.src = l.src;
      }
    });
  };

  EditorPro.prototype.autosave = function () {
    if (global.SendInviteStorage) {
      global.SendInviteStorage.saveAutosaveDraft(this.state);
    }
  };

  EditorPro.prototype.setZoom = function (z) {
    this.zoom = Math.max(0.5, Math.min(2.0, Number(z.toFixed(2))));
    this.canvas.style.transform = 'scale(' + this.zoom + ')';
    this.canvas.style.transformOrigin = 'center center';
    return this.zoom;
  };

  EditorPro.prototype.setDimensions = function (w, h) {
    var oldW = this.state.width;
    var oldH = this.state.height;
    this.state.width = w;
    this.state.height = h;
    this.canvas.width = w;
    this.canvas.height = h;
    var rx = w / oldW, ry = h / oldH;
    this.state.layers.forEach(function (l) {
      l.x = Math.round(l.x * rx);
      l.y = Math.round(l.y * ry);
    });
    this.pushHistory();
    this.render();
  };

  EditorPro.prototype.getSelectedLayer = function () {
    var id = this.selectedId;
    return this.state.layers.find(function (l) { return l.id === id; }) || null;
  };

  EditorPro.prototype.addText = function (text) {
    var l = {
      id: this.uid(), type: 'text', name: 'Text Layer',
      text: text || 'New Invitation Text',
      x: this.state.width / 2, y: this.state.height / 2,
      fontSize: 32, fontFamily: 'Playfair Display', fontWeight: '600',
      letterSpacing: 0, lineHeight: 1.25,
      color: '#ffffff', align: 'center', shadow: true, shadowColor: 'rgba(0,0,0,0.45)',
      rotation: 0, scale: 1
    };
    this.state.layers.push(l);
    this.selectedId = l.id;
    this.pushHistory();
    this.render();
    if (this.options.onSelect) this.options.onSelect(l);
    return l;
  };

  EditorPro.prototype.addSticker = function (char, label) {
    var l = {
      id: this.uid(), type: 'sticker', name: label || 'Sticker',
      text: char, x: this.state.width / 2, y: this.state.height / 2,
      fontSize: 54, rotation: 0, scale: 1
    };
    this.state.layers.push(l);
    this.selectedId = l.id;
    this.pushHistory();
    this.render();
    if (this.options.onSelect) this.options.onSelect(l);
    return l;
  };

  EditorPro.prototype.addShape = function (shapeType, color) {
    var l = {
      id: this.uid(), type: 'shape', name: 'Shape (' + shapeType + ')',
      shape: shapeType || 'rect',
      x: this.state.width / 2, y: this.state.height / 2,
      w: 180, h: 90, color: color || '#6C63FF', opacity: 0.45,
      strokeColor: '#ffffff', strokeWidth: 2, rotation: 0, scale: 1
    };
    this.state.layers.push(l);
    this.selectedId = l.id;
    this.pushHistory();
    this.render();
    if (this.options.onSelect) this.options.onSelect(l);
    return l;
  };

  EditorPro.prototype.addImageLayer = function (dataUrl, imgObj) {
    var id = this.uid();
    var maxW = this.state.width * 0.45;
    var ratio = imgObj.width / imgObj.height;
    var w = Math.min(maxW, imgObj.width);
    var h = w / ratio;
    var l = {
      id: id, type: 'image', name: 'Uploaded Image',
      src: dataUrl, x: this.state.width / 2, y: this.state.height / 2,
      w: w, h: h, rotation: 0, scale: 1, opacity: 1, cropShape: 'rect'
    };
    this.imageCache[id] = imgObj;
    this.state.layers.push(l);
    this.selectedId = id;
    this.pushHistory();
    this.render();
    if (this.options.onSelect) this.options.onSelect(l);
    return l;
  };

  EditorPro.prototype.replaceSelectedImage = function (dataUrl, imgObj) {
    var l = this.getSelectedLayer();
    if (!l || l.type !== 'image') {
      return this.addImageLayer(dataUrl, imgObj);
    }
    var ratio = imgObj.width / imgObj.height;
    l.src = dataUrl;
    l.h = l.w / ratio;
    this.imageCache[l.id] = imgObj;
    this.pushHistory();
    this.render();
    if (this.options.onSelect) this.options.onSelect(l);
    return l;
  };

  EditorPro.prototype.setBackgroundImage = function (dataUrl, imgObj) {
    this.state.bgType = 'image';
    this.state.bgImageData = dataUrl;
    this.bgImageObj = imgObj;
    this.pushHistory();
    this.render();
  };

  EditorPro.prototype.removeBackgroundImage = function () {
    this.state.bgType = 'gradient';
    this.state.bgImageData = null;
    this.bgImageObj = null;
    this.pushHistory();
    this.render();
  };

  EditorPro.prototype.duplicateSelected = function () {
    var l = this.getSelectedLayer();
    if (!l) return null;
    var copy = JSON.parse(JSON.stringify(l));
    copy.id = this.uid();
    copy.name = (copy.name || 'Layer') + ' Copy';
    copy.x += 24;
    copy.y += 24;
    if (copy.type === 'image' && this.imageCache[l.id]) {
      this.imageCache[copy.id] = this.imageCache[l.id];
    }
    this.state.layers.push(copy);
    this.selectedId = copy.id;
    this.pushHistory();
    this.render();
    if (this.options.onSelect) this.options.onSelect(copy);
    return copy;
  };

  EditorPro.prototype.deleteSelected = function () {
    if (!this.selectedId) return false;
    var id = this.selectedId;
    this.state.layers = this.state.layers.filter(function (l) { return l.id !== id; });
    this.selectedId = this.state.layers.length ? this.state.layers[this.state.layers.length - 1].id : null;
    this.pushHistory();
    this.render();
    if (this.options.onSelect) this.options.onSelect(this.getSelectedLayer());
    return true;
  };

  EditorPro.prototype.moveLayerOrder = function (dir) {
    if (!this.selectedId) return;
    var idx = this.state.layers.findIndex(function (l) { return l.id === this.selectedId; }.bind(this));
    if (idx < 0) return;
    var newIdx = dir === 'up' ? Math.min(this.state.layers.length - 1, idx + 1) : Math.max(0, idx - 1);
    if (idx === newIdx) return;
    var item = this.state.layers.splice(idx, 1)[0];
    this.state.layers.splice(newIdx, 0, item);
    this.pushHistory();
    this.render();
  };

  EditorPro.prototype.resetDesign = function () {
    this.state.bgType = 'gradient';
    this.state.bgGradStart = '#4c1d95';
    this.state.bgGradEnd = '#1e1b4b';
    this.state.bgImageData = null;
    this.bgImageObj = null;
    this.state.borderStyle = 'gold-double';
    this.state.animation = 'none';
    this.stopAnimation();
    this.initDefaultLayers();
    this.pushHistory();
    this.render();
    if (this.options.onSelect) this.options.onSelect(this.getSelectedLayer());
  };

  /* ---------- Hit Testing & Geometry ---------- */
  EditorPro.prototype.getLayerBounds = function (l, ctx) {
    var s = l.scale || 1;
    if (l.type === 'text' || l.type === 'sticker') {
      ctx.save();
      ctx.font = (l.fontWeight || '400') + ' ' + (l.fontSize || 24) + 'px "' + (l.fontFamily || 'Poppins') + '", sans-serif';
      var lines = String(l.text || '').split('\n');
      var maxW = 40;
      var ls = l.letterSpacing || 0;
      lines.forEach(function (line) {
        var m = ctx.measureText(line).width + Math.max(0, line.length - 1) * ls;
        if (m > maxW) maxW = m;
      });
      ctx.restore();
      var lhMult = l.lineHeight || 1.25;
      var h = lines.length * (l.fontSize || 24) * lhMult;
      var offsetX = 0;
      if (l.align === 'left') offsetX = (maxW * s) / 2;
      else if (l.align === 'right') offsetX = -(maxW * s) / 2;
      return { w: (maxW + 20) * s, h: (h + 12) * s, offsetX: offsetX };
    }
    return { w: (l.w || 120) * s, h: (l.h || 80) * s, offsetX: 0 };
  };

  EditorPro.prototype.getCanvasPoint = function (clientX, clientY) {
    var rect = this.canvas.getBoundingClientRect();
    var scaleX = this.canvas.width / rect.width;
    var scaleY = this.canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  EditorPro.prototype.bindCanvasEvents = function () {
    var self = this;

    function onStart(clientX, clientY) {
      var pt = self.getCanvasPoint(clientX, clientY);
      var sel = self.getSelectedLayer();

      if (sel) {
        var b = self.getLayerBounds(sel, self.ctx);
        var rad = (sel.rotation || 0) * Math.PI / 180;
        var dx = pt.x - sel.x, dy = pt.y - sel.y;
        var lx = dx * Math.cos(-rad) - dy * Math.sin(-rad) - b.offsetX;
        var ly = dx * Math.sin(-rad) + dy * Math.cos(-rad);

        if (Math.hypot(lx - 0, ly - (-b.h / 2 - 26)) < 18) {
          self.dragMode = 'rotate';
          self.dragStart = pt;
          self.origLayer = JSON.parse(JSON.stringify(sel));
          return;
        }
        if (Math.hypot(lx - b.w / 2, ly - b.h / 2) < 18) {
          self.dragMode = 'resize';
          self.dragStart = pt;
          self.origLayer = JSON.parse(JSON.stringify(sel));
          return;
        }
      }

      var hit = null;
      for (var i = self.state.layers.length - 1; i >= 0; i--) {
        var l = self.state.layers[i];
        var b2 = self.getLayerBounds(l, self.ctx);
        var rad2 = (l.rotation || 0) * Math.PI / 180;
        var dx2 = pt.x - l.x, dy2 = pt.y - l.y;
        var lx2 = dx2 * Math.cos(-rad2) - dy2 * Math.sin(-rad2) - b2.offsetX;
        var ly2 = dx2 * Math.sin(-rad2) + dy2 * Math.cos(-rad2);
        if (Math.abs(lx2) <= b2.w / 2 + 10 && Math.abs(ly2) <= b2.h / 2 + 10) {
          hit = l;
          break;
        }
      }

      if (hit) {
        self.selectedId = hit.id;
        self.dragMode = 'move';
        self.dragStart = pt;
        self.origLayer = JSON.parse(JSON.stringify(hit));
      } else {
        self.selectedId = null;
        self.dragMode = null;
      }
      self.render();
      if (self.options.onSelect) self.options.onSelect(self.getSelectedLayer());
    }

    function onMove(clientX, clientY) {
      if (!self.dragMode || !self.origLayer) return;
      var l = self.getSelectedLayer();
      if (!l) return;
      var pt = self.getCanvasPoint(clientX, clientY);

      if (self.dragMode === 'move') {
        var nx = self.origLayer.x + (pt.x - self.dragStart.x);
        var ny = self.origLayer.y + (pt.y - self.dragStart.y);
        self.activeGuides.v = false;
        self.activeGuides.h = false;
        if (self.snapToGuides) {
          if (Math.abs(nx - self.state.width / 2) < 10) {
            nx = self.state.width / 2;
            self.activeGuides.v = true;
          }
          if (Math.abs(ny - self.state.height / 2) < 10) {
            ny = self.state.height / 2;
            self.activeGuides.h = true;
          }
        }
        l.x = Math.round(nx);
        l.y = Math.round(ny);
      } else if (self.dragMode === 'resize') {
        var origDist = Math.hypot(self.dragStart.x - l.x, self.dragStart.y - l.y) || 1;
        var curDist = Math.hypot(pt.x - l.x, pt.y - l.y);
        var factor = Math.max(0.25, Math.min(4, (self.origLayer.scale || 1) * (curDist / origDist)));
        l.scale = Number(factor.toFixed(2));
      } else if (self.dragMode === 'rotate') {
        var angle = Math.atan2(pt.y - l.y, pt.x - l.x) * 180 / Math.PI + 90;
        l.rotation = Math.round(angle);
      }
      self.render();
    }

    function onEnd() {
      if (self.dragMode) {
        self.dragMode = null;
        self.origLayer = null;
        self.activeGuides = { v: false, h: false };
        self.pushHistory();
        self.render();
      }
    }

    this.canvas.addEventListener('mousedown', function (e) { onStart(e.clientX, e.clientY); });
    window.addEventListener('mousemove', function (e) { onMove(e.clientX, e.clientY); });
    window.addEventListener('mouseup', onEnd);

    // Double-click text layer to focus & select text editor
    this.canvas.addEventListener('dblclick', function () {
      var sel = self.getSelectedLayer();
      if (sel && sel.type === 'text') {
        var inp = document.getElementById('proLayerText');
        if (inp) { inp.focus(); inp.select(); }
      }
    });

    this.canvas.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) {
        onStart(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    window.addEventListener('touchmove', function (e) {
      if (self.dragMode && e.touches.length === 1) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    window.addEventListener('touchend', onEnd);

    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!document.getElementById('proEditorSection')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault(); self.undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault(); self.redo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        var sel = self.getSelectedLayer();
        if (sel) self.clipboard = JSON.parse(JSON.stringify(sel));
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
        if (self.clipboard) {
          var copy = JSON.parse(JSON.stringify(self.clipboard));
          copy.id = self.uid();
          copy.x += 20; copy.y += 20;
          self.state.layers.push(copy);
          self.selectedId = copy.id;
          self.pushHistory();
          self.render();
        }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (self.selectedId) {
          e.preventDefault();
          self.deleteSelected();
        }
      }
    });
  };

  /* ---------- Rendering ---------- */
  EditorPro.prototype.render = function (forExport, targetCtx, targetW, targetH) {
    var ctx = targetCtx || this.ctx;
    var W = targetW || this.state.width;
    var H = targetH || this.state.height;
    var scaleRatio = W / this.state.width;

    ctx.save();
    ctx.clearRect(0, 0, W, H);
    ctx.scale(scaleRatio, scaleRatio);

    var bw = this.state.width;
    var bh = this.state.height;

    // 1. Background
    if (this.state.bgType === 'template' && global.SendInviteGenerator) {
      var tmpls = global.SendInviteGenerator.getTemplates();
      var catArr = tmpls[this.state.templateCategory];
      var tmpl = catArr && catArr[this.state.templateIndex];
      if (tmpl && tmpl.draw) {
        tmpl.draw(ctx, bw, bh);
      } else {
        ctx.fillStyle = '#1e1b4b'; ctx.fillRect(0, 0, bw, bh);
      }
    } else if (this.state.bgType === 'image' && this.bgImageObj) {
      var img = this.bgImageObj;
      var ir = img.width / img.height, cr = bw / bh;
      var dw, dh, dx, dy;
      if (ir > cr) { dh = bh; dw = bh * ir; dx = (bw - dw) / 2; dy = 0; }
      else { dw = bw; dh = bw / ir; dx = 0; dy = (bh - dh) / 2; }
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.fillStyle = 'rgba(0,0,0,' + (this.state.bgOverlay || 0.25) + ')';
      ctx.fillRect(0, 0, bw, bh);
    } else if (this.state.bgType === 'gradient') {
      var rad = (this.state.bgGradAngle || 135) * Math.PI / 180;
      var x1 = bw / 2 - Math.cos(rad) * bw / 2;
      var y1 = bh / 2 - Math.sin(rad) * bh / 2;
      var x2 = bw / 2 + Math.cos(rad) * bw / 2;
      var y2 = bh / 2 + Math.sin(rad) * bh / 2;
      var grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, this.state.bgGradStart || '#4c1d95');
      grad.addColorStop(1, this.state.bgGradEnd || '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, bw, bh);
    } else {
      ctx.fillStyle = this.state.bgColor || '#1e1b4b';
      ctx.fillRect(0, 0, bw, bh);
    }

    // 2. Decorative Border
    this.drawBorder(ctx, bw, bh);

    // 3. Grid (editor only)
    if (!forExport && this.showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      for (var gx = 40; gx < bw; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, bh); ctx.stroke();
      }
      for (var gy = 40; gy < bh; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(bw, gy); ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Layers
    var self = this;
    this.state.layers.forEach(function (l) {
      self.drawLayer(ctx, l);
    });

    // 5. Animation Particles
    if (this.isAnimating && this.animParticles.length) {
      this.drawParticles(ctx, bw, bh);
    }

    // 6. Alignment Guides & Selection Box (editor only)
    if (!forExport) {
      if (this.activeGuides.v) {
        ctx.save();
        ctx.strokeStyle = '#ff6b9d';
        ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(bw / 2, 0); ctx.lineTo(bw / 2, bh); ctx.stroke();
        ctx.restore();
      }
      if (this.activeGuides.h) {
        ctx.save();
        ctx.strokeStyle = '#ff6b9d';
        ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(0, bh / 2); ctx.lineTo(bw, bh / 2); ctx.stroke();
        ctx.restore();
      }
      var sel = this.getSelectedLayer();
      if (sel) this.drawSelectionBox(ctx, sel);
    }

    ctx.restore();
  };

  EditorPro.prototype.drawBorder = function (ctx, w, h) {
    var style = this.state.borderStyle;
    var color = this.state.borderColor || '#d4a853';
    if (!style || style === 'none') return;
    ctx.save();
    ctx.strokeStyle = color;
    if (style === 'gold-double') {
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 20, w - 40, h - 40);
      ctx.lineWidth = 1;
      ctx.strokeRect(28, 28, w - 56, h - 56);
    } else if (style === 'minimal') {
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(24, 24, w - 48, h - 48);
    } else if (style === 'neon') {
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(22, 22, w - 44, h - 44);
    } else if (style === 'corners') {
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 2.5;
      var len = 36, m = 22;
      [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(function (c) {
        ctx.beginPath();
        ctx.moveTo(c[0], c[1] + c[3] * len);
        ctx.lineTo(c[0], c[1]);
        ctx.lineTo(c[0] + c[2] * len, c[1]);
        ctx.stroke();
      });
    }
    ctx.restore();
  };

  EditorPro.prototype.drawTextWithSpacing = function (ctx, text, x, y, spacing, align) {
    if (!spacing) {
      ctx.fillText(text, x, y);
      return;
    }
    var chars = text.split('');
    var totalW = chars.reduce(function (sum, ch) { return sum + ctx.measureText(ch).width; }, 0) + Math.max(0, chars.length - 1) * spacing;
    var curX = align === 'center' ? x - totalW / 2 : (align === 'right' ? x - totalW : x);
    var origAlign = ctx.textAlign;
    ctx.textAlign = 'left';
    chars.forEach(function (ch) {
      ctx.fillText(ch, curX, y);
      curX += ctx.measureText(ch).width + spacing;
    });
    ctx.textAlign = origAlign;
  };

  EditorPro.prototype.drawLayer = function (ctx, l) {
    var self = this;
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate((l.rotation || 0) * Math.PI / 180);
    ctx.scale(l.scale || 1, l.scale || 1);
    if (l.opacity != null) ctx.globalAlpha = l.opacity;

    if (l.type === 'text' || l.type === 'sticker') {
      ctx.font = (l.fontWeight || '400') + ' ' + (l.fontSize || 24) + 'px "' + (l.fontFamily || 'Poppins') + '", sans-serif';
      ctx.fillStyle = l.color || '#ffffff';
      ctx.textAlign = l.align || 'center';
      ctx.textBaseline = 'middle';
      if (l.shadow) {
        ctx.shadowColor = l.shadowColor || 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 2;
      }
      var lines = String(l.text || '').split('\n');
      var lh = (l.fontSize || 24) * (l.lineHeight || 1.25);
      var startY = -((lines.length - 1) * lh) / 2;
      lines.forEach(function (line, idx) {
        self.drawTextWithSpacing(ctx, line, 0, startY + idx * lh, l.letterSpacing || 0, l.align || 'center');
      });
    } else if (l.type === 'shape') {
      var w = l.w || 160, h = l.h || 80;
      ctx.fillStyle = l.color || '#6C63FF';
      ctx.strokeStyle = l.strokeColor || '#ffffff';
      ctx.lineWidth = l.strokeWidth || 2;
      if (l.shape === 'circle') {
        ctx.beginPath();
        ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        if (l.strokeWidth) ctx.stroke();
      } else if (l.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -h / 2); ctx.lineTo(w / 2, 0); ctx.lineTo(0, h / 2); ctx.lineTo(-w / 2, 0);
        ctx.closePath();
        ctx.fill();
        if (l.strokeWidth) ctx.stroke();
      } else {
        var r = l.shape === 'pill' ? h / 2 : 12;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(-w / 2, -h / 2, w, h, r) : ctx.rect(-w / 2, -h / 2, w, h);
        ctx.fill();
        if (l.strokeWidth) ctx.stroke();
      }
    } else if (l.type === 'image') {
      var img = this.imageCache[l.id];
      if (img) {
        var iw = l.w || 160, ih = l.h || 160;
        if (l.cropShape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, Math.min(iw, ih) / 2, 0, Math.PI * 2);
          ctx.clip();
        } else if (l.cropShape === 'rounded' && ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(-iw / 2, -ih / 2, iw, ih, 18);
          ctx.clip();
        }
        ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
      }
    }
    ctx.restore();
  };

  EditorPro.prototype.drawSelectionBox = function (ctx, l) {
    var b = this.getLayerBounds(l, ctx);
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate((l.rotation || 0) * Math.PI / 180);
    ctx.translate(b.offsetX, 0);
    ctx.strokeStyle = '#8b85ff';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.setLineDash([]);

    // Resize handle (bottom-right)
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#6C63FF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(b.w / 2, b.h / 2, 7, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Rotate handle (top-center)
    ctx.beginPath();
    ctx.moveTo(0, -b.h / 2);
    ctx.lineTo(0, -b.h / 2 - 22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -b.h / 2 - 26, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#FF6B9D';
    ctx.fill(); ctx.stroke();
    ctx.restore();
  };

  /* ---------- Animations ---------- */
  EditorPro.prototype.startAnimation = function (type) {
    this.stopAnimation();
    this.state.animation = type;
    if (!type || type === 'none') {
      this.render();
      return;
    }
    this.isAnimating = true;
    var W = this.state.width, H = this.state.height;
    this.animParticles = Array.from({ length: 32 }, function () {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: 2 + Math.random() * 5,
        vy: 0.6 + Math.random() * 1.4,
        vx: (Math.random() - 0.5) * 0.8,
        alpha: 0.4 + Math.random() * 0.6,
        color: ['#d4a853', '#ff6b9d', '#8b85ff', '#ffffff', '#6ee7b7'][Math.floor(Math.random() * 5)]
      };
    });
    var self = this;
    function tick() {
      if (!self.isAnimating) return;
      self.animParticles.forEach(function (p) {
        p.y += p.vy;
        p.x += p.vx;
        if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; }
      });
      self.render();
      self.animFrame = requestAnimationFrame(tick);
    }
    tick();
  };

  EditorPro.prototype.stopAnimation = function () {
    this.isAnimating = false;
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
    this.animParticles = [];
  };

  EditorPro.prototype.drawParticles = function (ctx) {
    var type = this.state.animation;
    this.animParticles.forEach(function (p) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      if (type === 'hearts') {
        ctx.font = (p.r * 3) + 'px sans-serif';
        ctx.fillText('❤', p.x, p.y);
      } else if (type === 'sparkles') {
        ctx.font = (p.r * 3) + 'px sans-serif';
        ctx.fillText('✨', p.x, p.y);
      } else if (type === 'confetti') {
        ctx.fillRect(p.x, p.y, p.r * 2, p.r * 1.2);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  };

  /* ---------- High-Res Export & WebM Video Export ---------- */
  EditorPro.prototype.exportImage = function (format, scale, quality) {
    scale = scale || 2;
    quality = quality || 0.92;
    var out = document.createElement('canvas');
    out.width = this.state.width * scale;
    out.height = this.state.height * scale;
    var octx = out.getContext('2d');
    this.render(true, octx, out.width, out.height);

    var mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
    var dataUrl = out.toDataURL(mime, quality);
    if (global.SendInviteStorage) {
      var titleLayer = this.state.layers.find(function (l) { return l.type === 'text' && l.name === 'Event Title'; }) || this.state.layers[0];
      global.SendInviteStorage.recordDownload({
        title: (titleLayer && titleLayer.text) || 'Pro Studio Card',
        format: format.toUpperCase(),
        dimensions: out.width + 'x' + out.height
      });
    }
    return { dataUrl: dataUrl, canvas: out };
  };

  EditorPro.prototype.exportPDF = function (scale) {
    var res = this.exportImage('png', scale || 2, 1.0);
    if (typeof global.jspdf === 'undefined') return res;
    var jsPDF = global.jspdf.jsPDF;
    var w = res.canvas.width, h = res.canvas.height;
    var pdf = new jsPDF({
      orientation: w >= h ? 'landscape' : 'portrait',
      unit: 'px',
      format: [w, h],
      hotfixes: ['px_scaling']
    });
    pdf.addImage(res.dataUrl, 'PNG', 0, 0, w, h);
    pdf.save('sendinvite-pro-card.pdf');
    return res;
  };

  EditorPro.prototype.exportAnimatedVideo = function (durationMs, onDone) {
    if (!this.canvas.captureStream || typeof MediaRecorder === 'undefined') {
      if (onDone) onDone(null, 'Video recording is not supported in this browser.');
      return;
    }
    if (this.state.animation === 'none') this.startAnimation('sparkles');
    var stream = this.canvas.captureStream(30);
    var chunks = [];
    var mimeType = '';
    if (typeof MediaRecorder.isTypeSupported === 'function') {
      if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) mimeType = 'video/webm;codecs=vp9';
      else if (MediaRecorder.isTypeSupported('video/webm')) mimeType = 'video/webm';
    }
    var recorder;
    try {
      recorder = mimeType ? new MediaRecorder(stream, { mimeType: mimeType }) : new MediaRecorder(stream);
    } catch (err) {
      if (onDone) onDone(null, 'Video export failed: ' + err.message);
      return;
    }
    recorder.ondataavailable = function (e) { if (e.data.size > 0) chunks.push(e.data); };
    recorder.onstop = function () {
      var blob = new Blob(chunks, { type: 'video/webm' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'sendinvite-animated-card.webm';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      if (onDone) onDone(url, null);
    };
    recorder.start();
    setTimeout(function () { recorder.stop(); }, durationMs || 4000);
  };

  global.SendInviteEditorPro = EditorPro;
  global.SendInviteEditorMeta = { STICKERS: STICKERS, DIMENSION_PRESETS: DIMENSION_PRESETS };
})(window);

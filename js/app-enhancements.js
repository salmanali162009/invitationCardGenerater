/* ============================================
   SendInvite AI - UI Enhancements & Pro Studio Wiring
   Theme Toggle, Template Search/Favorites, Pro Editor Controls,
   High-Res Export Modal & Digital Invite Publisher
   ============================================ */
(function () {
  'use strict';

  function initThemeToggle() {
    var saved = localStorage.getItem('sendinvite_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    function updateIcon(theme) {
      btn.innerHTML = theme === 'light'
        ? '<i class="fa-solid fa-moon"></i>'
        : '<i class="fa-solid fa-sun"></i>';
      btn.setAttribute('title', theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode');
    }
    updateIcon(saved);
    btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || 'dark';
      var next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('sendinvite_theme', next);
      updateIcon(next);
    });
  }

  /* ---------- Template Discovery (Search, Sort, Favorites) ---------- */
  function initTemplateDiscovery() {
    var searchInput = document.getElementById('templateSearchInput');
    var sortSelect = document.getElementById('templateSortSelect');
    var resultsWrap = document.getElementById('discoveryResults');
    var resultsGrid = document.getElementById('discoveryGrid');
    if (!searchInput || !resultsWrap || !resultsGrid || !window.SendInviteTemplates) return;

    var timer = null;
    function runSearch() {
      var q = searchInput.value.trim();
      var sort = sortSelect ? sortSelect.value : 'all';
      if (!q && sort === 'all') {
        resultsWrap.style.display = 'none';
        return;
      }
      var matches = window.SendInviteTemplates.searchTemplates(q, 'all', sort);
      if (sort === 'favorites') {
        var favs = window.SendInviteTemplates.getFavorites();
        matches = matches.filter(function (m) { return favs.indexOf(m.id) !== -1; });
      }
      resultsWrap.style.display = 'block';
      resultsGrid.innerHTML = '';
      if (!matches.length) {
        resultsGrid.innerHTML = '<p style="color:var(--text-muted);font-size:14px;">No templates matched your filter. Try another keyword.</p>';
        return;
      }

      var allTmpls = window.SendInviteGenerator ? window.SendInviteGenerator.getTemplates() : {};
      matches.slice(0, 12).forEach(function (item) {
        var card = document.createElement('div');
        card.className = 'template-thumb';
        card.style.cursor = 'pointer';
        card.setAttribute('title', item.title + ' (' + item.category + ')');

        var mini = document.createElement('canvas');
        mini.width = 200; mini.height = 150;
        var ctx = mini.getContext('2d');
        var catArr = allTmpls[item.category];
        if (catArr && catArr[item.index]) {
          catArr[item.index].draw(ctx, 200, 150);
        } else {
          ctx.fillStyle = '#312e81'; ctx.fillRect(0, 0, 200, 150);
        }
        card.appendChild(mini);

        if (item.isNew) {
          var b = document.createElement('span');
          b.className = 'tmpl-badge new'; b.textContent = 'New';
          card.appendChild(b);
        } else if (item.trending) {
          var b2 = document.createElement('span');
          b2.className = 'tmpl-badge trending'; b2.textContent = 'Hot';
          card.appendChild(b2);
        }

        var favBtn = document.createElement('button');
        favBtn.type = 'button';
        favBtn.className = 'tmpl-fav-btn' + (window.SendInviteTemplates.isFavorite(item.id) ? ' active' : '');
        favBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';
        favBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          var added = window.SendInviteTemplates.toggleFavorite(item.id);
          favBtn.classList.toggle('active', added);
        });
        card.appendChild(favBtn);

        card.addEventListener('click', function () {
          if (window.SendInviteGenerator) {
            window.SendInviteGenerator.selectTemplate(item.category, item.index);
            window.SendInviteTemplates.addRecentlyViewed(item);
            document.getElementById('generator').scrollIntoView({ behavior: 'smooth' });
          }
        });
        resultsGrid.appendChild(card);
      });
    }

    searchInput.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(runSearch, 200);
    });
    if (sortSelect) sortSelect.addEventListener('change', runSearch);
  }

  /* ---------- Pro Studio Editor Wiring ---------- */
  function initProStudio() {
    var canvas = document.getElementById('proEditorCanvas');
    if (!canvas || !window.SendInviteEditorPro) return;

    var layersListEl = document.getElementById('proLayerList');
    var selectedPanel = document.getElementById('proSelectedProps');
    var textPropsEl = document.getElementById('proTextProps');
    var imagePropsEl = document.getElementById('proImageProps');
    var cropGroupEl = document.getElementById('proCropGroup');
    var replaceImgGroupEl = document.getElementById('proReplaceImgGroup');
    var textInput = document.getElementById('proLayerText');
    var fontSelect = document.getElementById('proLayerFont');
    var sizeRange = document.getElementById('proLayerSize');
    var colorInput = document.getElementById('proLayerColor');
    var weightSelect = document.getElementById('proLayerWeight');
    var alignSelect = document.getElementById('proLayerAlign');
    var spacingRange = document.getElementById('proLayerSpacing');
    var lineHeightRange = document.getElementById('proLayerLineHeight');
    var shadowCheck = document.getElementById('proLayerShadow');
    var opacityRange = document.getElementById('proLayerOpacity');
    var cropSelect = document.getElementById('proLayerCrop');

    var editor = new window.SendInviteEditorPro('proEditorCanvas', {
      onSelect: syncSelectedUI,
      onChange: renderLayersList
    });

    function syncSelectedUI(layer) {
      renderLayersList();
      if (!selectedPanel) return;
      if (!layer) {
        selectedPanel.style.opacity = '0.5';
        return;
      }
      selectedPanel.style.opacity = '1';
      var isTextOrSticker = (layer.type === 'text' || layer.type === 'sticker');
      if (textPropsEl) textPropsEl.style.display = isTextOrSticker ? 'block' : 'none';
      if (imagePropsEl) imagePropsEl.style.display = !isTextOrSticker ? 'block' : 'none';
      if (cropGroupEl) cropGroupEl.style.display = (layer.type === 'image') ? 'block' : 'none';
      if (replaceImgGroupEl) replaceImgGroupEl.style.display = (layer.type === 'image') ? 'block' : 'none';

      if (textInput && isTextOrSticker) textInput.value = layer.text || '';
      if (fontSelect && layer.fontFamily) fontSelect.value = layer.fontFamily;
      if (sizeRange && layer.fontSize) sizeRange.value = layer.fontSize;
      if (colorInput && layer.color) colorInput.value = layer.color;
      if (weightSelect && layer.fontWeight) weightSelect.value = layer.fontWeight;
      if (alignSelect && layer.align) alignSelect.value = layer.align;
      if (spacingRange) spacingRange.value = layer.letterSpacing || 0;
      if (lineHeightRange) lineHeightRange.value = layer.lineHeight || 1.25;
      if (shadowCheck) shadowCheck.checked = Boolean(layer.shadow);
      if (opacityRange) opacityRange.value = layer.opacity != null ? layer.opacity : 1;
      if (cropSelect && layer.cropShape) cropSelect.value = layer.cropShape;
    }

    function renderLayersList(instance) {
      var ed = instance || editor;
      if (!layersListEl || !ed || !ed.state) return;
      layersListEl.innerHTML = '';
      var reversed = ed.state.layers.slice().reverse();
      reversed.forEach(function (l) {
        var row = document.createElement('div');
        row.className = 'layer-item' + (l.id === ed.selectedId ? ' active' : '');
        var label = document.createElement('span');
        label.textContent = (l.type === 'text' ? (l.text || 'Text').slice(0, 18) : l.name || l.type);
        var typeTag = document.createElement('small');
        typeTag.style.color = 'var(--text-dim)';
        typeTag.textContent = l.type;
        row.appendChild(label);
        row.appendChild(typeTag);
        row.addEventListener('click', function () {
          ed.selectedId = l.id;
          ed.render();
          syncSelectedUI(l);
        });
        layersListEl.appendChild(row);
      });
    }

    // Bind Stickers
    var stickerGrid = document.getElementById('proStickerGrid');
    if (stickerGrid && window.SendInviteEditorMeta) {
      window.SendInviteEditorMeta.STICKERS.forEach(function (st) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'sticker-item';
        b.textContent = st.char; b.title = st.label;
        b.addEventListener('click', function () { editor.addSticker(st.char, st.label); });
        stickerGrid.appendChild(b);
      });
    }

    // Toolbar Buttons
    var bindClick = function (id, fn) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };
    bindClick('proAddTextBtn', function () { editor.addText('New Text'); syncSelectedUI(editor.getSelectedLayer()); });
    bindClick('proAddRectBtn', function () { editor.addShape('rect'); syncSelectedUI(editor.getSelectedLayer()); });
    bindClick('proAddCircleBtn', function () { editor.addShape('circle'); syncSelectedUI(editor.getSelectedLayer()); });
    bindClick('proUndoBtn', function () { editor.undo(); });
    bindClick('proRedoBtn', function () { editor.redo(); });
    bindClick('proDupBtn', function () { editor.duplicateSelected(); });
    bindClick('proDelBtn', function () { editor.deleteSelected(); });
    bindClick('proBringUpBtn', function () { editor.moveLayerOrder('up'); });
    bindClick('proSendDownBtn', function () { editor.moveLayerOrder('down'); });
    bindClick('proResetBtn', function () {
      if (confirm('Reset the Pro Studio canvas to default?')) editor.resetDesign();
    });
    bindClick('proGridBtn', function () {
      editor.showGrid = !editor.showGrid;
      this.classList.toggle('active', editor.showGrid);
      editor.render();
    });

    // Selected layer live properties
    if (textInput) textInput.addEventListener('input', function () {
      var l = editor.getSelectedLayer();
      if (l && (l.type === 'text' || l.type === 'sticker')) { l.text = textInput.value; editor.render(); }
    });
    if (textInput) textInput.addEventListener('change', function () { editor.pushHistory(); });
    if (fontSelect) fontSelect.addEventListener('change', function () {
      var l = editor.getSelectedLayer();
      if (l) { l.fontFamily = fontSelect.value; editor.pushHistory(); editor.render(); }
    });
    if (sizeRange) sizeRange.addEventListener('input', function () {
      var l = editor.getSelectedLayer();
      if (l) { l.fontSize = parseInt(sizeRange.value, 10); editor.render(); }
    });
    if (sizeRange) sizeRange.addEventListener('change', function () { editor.pushHistory(); });
    if (colorInput) colorInput.addEventListener('input', function () {
      var l = editor.getSelectedLayer();
      if (l) { l.color = colorInput.value; editor.render(); }
    });
    if (colorInput) colorInput.addEventListener('change', function () { editor.pushHistory(); });
    if (weightSelect) weightSelect.addEventListener('change', function () {
      var l = editor.getSelectedLayer();
      if (l) { l.fontWeight = weightSelect.value; editor.pushHistory(); editor.render(); }
    });
    if (alignSelect) alignSelect.addEventListener('change', function () {
      var l = editor.getSelectedLayer();
      if (l) { l.align = alignSelect.value; editor.pushHistory(); editor.render(); }
    });
    if (spacingRange) {
      spacingRange.addEventListener('input', function () {
        var l = editor.getSelectedLayer();
        if (l) { l.letterSpacing = parseFloat(spacingRange.value) || 0; editor.render(); }
      });
      spacingRange.addEventListener('change', function () { editor.pushHistory(); });
    }
    if (lineHeightRange) {
      lineHeightRange.addEventListener('input', function () {
        var l = editor.getSelectedLayer();
        if (l) { l.lineHeight = parseFloat(lineHeightRange.value) || 1.25; editor.render(); }
      });
      lineHeightRange.addEventListener('change', function () { editor.pushHistory(); });
    }
    if (shadowCheck) shadowCheck.addEventListener('change', function () {
      var l = editor.getSelectedLayer();
      if (l) { l.shadow = shadowCheck.checked; editor.pushHistory(); editor.render(); }
    });
    if (opacityRange) {
      opacityRange.addEventListener('input', function () {
        var l = editor.getSelectedLayer();
        if (l) { l.opacity = parseFloat(opacityRange.value); editor.render(); }
      });
      opacityRange.addEventListener('change', function () { editor.pushHistory(); });
    }
    if (cropSelect) cropSelect.addEventListener('change', function () {
      var l = editor.getSelectedLayer();
      if (l && l.type === 'image') { l.cropShape = cropSelect.value; editor.pushHistory(); editor.render(); }
    });

    // Zoom controls
    var zoomLabel = document.getElementById('proZoomLabel');
    bindClick('proZoomInBtn', function () {
      var z = editor.setZoom(editor.zoom + 0.1);
      if (zoomLabel) zoomLabel.textContent = Math.round(z * 100) + '%';
    });
    bindClick('proZoomOutBtn', function () {
      var z = editor.setZoom(editor.zoom - 0.1);
      if (zoomLabel) zoomLabel.textContent = Math.round(z * 100) + '%';
    });

    // Load Saved Design dropdown
    var loadSavedSel = document.getElementById('proLoadSavedSelect');
    function refreshSavedDropdown() {
      if (!loadSavedSel || !window.SendInviteStorage) return;
      var list = window.SendInviteStorage.getSavedDesigns();
      loadSavedSel.innerHTML = '<option value="">Load Saved (' + list.length + ')...</option>';
      list.forEach(function (d) {
        var opt = document.createElement('option');
        opt.value = d.id;
        opt.textContent = (d.title || 'Untitled').slice(0, 24);
        loadSavedSel.appendChild(opt);
      });
    }
    refreshSavedDropdown();
    if (loadSavedSel) loadSavedSel.addEventListener('change', function () {
      var id = loadSavedSel.value;
      if (!id || !window.SendInviteStorage) return;
      var found = window.SendInviteStorage.getSavedDesigns().find(function (d) { return d.id === id; });
      if (found && found.editorState) {
        editor.state = JSON.parse(JSON.stringify(found.editorState));
        editor.canvas.width = editor.state.width || 800;
        editor.canvas.height = editor.state.height || 600;
        editor.selectedId = editor.state.layers[0] ? editor.state.layers[0].id : null;
        editor.restoreImages();
        editor.pushHistory();
        editor.render();
        syncSelectedUI(editor.getSelectedLayer());
        if (window.SendInviteGenerator) window.SendInviteGenerator.showToast('Loaded "' + found.title + '"');
      }
    });

    // Connect #generator -> Pro Studio
    bindClick('openInProStudioBtn', function () {
      if (window.SendInviteGenerator) {
        var st = window.SendInviteGenerator.getState();
        editor.loadFromTemplate(st.category, st.templateIndex, st);
        var studioEl = document.getElementById('pro-studio');
        if (studioEl) studioEl.scrollIntoView({ behavior: 'smooth' });
      }
    });

    // Background & Border & Dimensions & Animation
    var bgStart = document.getElementById('proBgStart');
    var bgEnd = document.getElementById('proBgEnd');
    var borderSel = document.getElementById('proBorderStyle');
    var dimSel = document.getElementById('proDimensionPreset');
    var animSel = document.getElementById('proAnimationSelect');
    var imgUpload = document.getElementById('proImageUpload');
    var replaceImgUpload = document.getElementById('proReplaceImageUpload');
    var bgImgUpload = document.getElementById('proBgImageUpload');
    var removeBgImgBtn = document.getElementById('proRemoveBgImgBtn');
    var bgPreviewThumb = document.getElementById('proBgPreviewThumb');

    function validateAndReadImage(file, cb) {
      if (!file) return;
      if (!file.type || file.type.indexOf('image/') !== 0) {
        if (window.SendInviteGenerator) window.SendInviteGenerator.showToast('Please select a valid image file (PNG, JPG, WebP).');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        if (window.SendInviteGenerator) window.SendInviteGenerator.showToast('Image is too large (max 10 MB).');
        return;
      }
      var reader = new FileReader();
      reader.onload = function (ev) {
        var im = new Image();
        im.onload = function () { cb(ev.target.result, im); };
        im.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    if (bgStart) {
      bgStart.addEventListener('input', function () { editor.state.bgType = 'gradient'; editor.state.bgGradStart = bgStart.value; editor.render(); });
      bgStart.addEventListener('change', function () { editor.pushHistory(); });
    }
    if (bgEnd) {
      bgEnd.addEventListener('input', function () { editor.state.bgType = 'gradient'; editor.state.bgGradEnd = bgEnd.value; editor.render(); });
      bgEnd.addEventListener('change', function () { editor.pushHistory(); });
    }
    if (borderSel) borderSel.addEventListener('change', function () {
      editor.state.borderStyle = borderSel.value;
      editor.pushHistory(); editor.render();
    });
    if (dimSel) dimSel.addEventListener('change', function () {
      var preset = window.SendInviteEditorMeta.DIMENSION_PRESETS[dimSel.value];
      if (preset) editor.setDimensions(preset.w, preset.h);
    });
    if (animSel) animSel.addEventListener('change', function () {
      editor.startAnimation(animSel.value);
    });
    if (imgUpload) imgUpload.addEventListener('change', function (e) {
      validateAndReadImage(e.target.files[0], function (dataUrl, im) {
        editor.addImageLayer(dataUrl, im);
      });
      e.target.value = '';
    });
    if (replaceImgUpload) replaceImgUpload.addEventListener('change', function (e) {
      validateAndReadImage(e.target.files[0], function (dataUrl, im) {
        editor.replaceSelectedImage(dataUrl, im);
      });
      e.target.value = '';
    });
    if (bgImgUpload) bgImgUpload.addEventListener('change', function (e) {
      validateAndReadImage(e.target.files[0], function (dataUrl, im) {
        editor.setBackgroundImage(dataUrl, im);
        if (bgPreviewThumb) { bgPreviewThumb.src = dataUrl; bgPreviewThumb.style.display = 'block'; }
        if (removeBgImgBtn) removeBgImgBtn.style.display = 'inline-flex';
      });
      e.target.value = '';
    });
    if (removeBgImgBtn) removeBgImgBtn.addEventListener('click', function () {
      editor.removeBackgroundImage();
      if (bgPreviewThumb) { bgPreviewThumb.src = ''; bgPreviewThumb.style.display = 'none'; }
      removeBgImgBtn.style.display = 'none';
    });

    // Save to Dashboard
    bindClick('proSaveDashboardBtn', function () {
      if (!window.SendInviteStorage) return;
      var titleLayer = editor.state.layers.find(function (l) { return l.type === 'text' && (l.name === 'Event Title' || l.name === 'Main Heading'); }) || editor.state.layers[0];
      var thumb = editor.exportImage('jpg', 0.35, 0.7).dataUrl;
      window.SendInviteStorage.saveDesign({
        title: (titleLayer && titleLayer.text) || 'Pro Studio Invitation',
        category: 'pro-studio',
        thumbnail: thumb,
        editorState: editor.state
      });
      refreshSavedDropdown();
      if (window.SendInviteGenerator) window.SendInviteGenerator.showToast('Design saved to your Dashboard!');
    });

    // Publish Digital Event Page + QR
    bindClick('proPublishEventBtn', function () {
      var titleLayer = editor.state.layers.find(function (l) { return l.type === 'text' && (l.name === 'Event Title' || l.name === 'Main Heading'); });
      var dateLayer = editor.state.layers.find(function (l) { return l.type === 'text' && l.name === 'Date & Time'; });
      var venueLayer = editor.state.layers.find(function (l) { return l.type === 'text' && l.name === 'Venue'; });
      var msgLayer = editor.state.layers.find(function (l) { return l.type === 'text' && (l.name === 'Description' || l.name === 'Message'); });
      var payload = {
        id: window.SendInviteStorage ? window.SendInviteStorage.generateId('evt') : 'evt_' + Date.now(),
        title: (titleLayer && titleLayer.text) || 'Special Celebration',
        host: 'You are Invited',
        dateText: (dateLayer && dateLayer.text) || '',
        venue: (venueLayer && venueLayer.text) || '',
        description: (msgLayer && msgLayer.text) || ''
      };
      if (window.SendInviteStorage) window.SendInviteStorage.saveEvent(payload);
      var encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
      var shareUrl = window.location.origin + '/invite.html?id=' + encodeURIComponent(payload.id) + '#data=' + encoded;
      openShareModal(shareUrl, payload.title);
    });

    // Export Modal
    bindClick('proExportBtn', function () { openExportModal(editor); });

    // Load saved draft if requested via URL ?loadDraft=1 or ?designId=...
    try {
      var p = new URLSearchParams(window.location.search);
      var designId = p.get('designId');
      if (designId && window.SendInviteStorage) {
        var found = window.SendInviteStorage.getSavedDesigns().find(function (d) { return d.id === designId; });
        if (found && found.editorState) {
          editor.state = found.editorState;
          editor.canvas.width = editor.state.width || 800;
          editor.canvas.height = editor.state.height || 600;
          editor.restoreImages();
          editor.render();
        }
      }
    } catch (e) {}

    renderLayersList();
  }

  function openExportModal(editor) {
    var modal = document.getElementById('exportPreviewModal');
    if (!modal) return;
    var previewImg = document.getElementById('exportPreviewImg');
    var fmtSel = document.getElementById('exportFmtSelect');
    var scaleSel = document.getElementById('exportScaleSelect');
    var qualRange = document.getElementById('exportQualityRange');

    function refreshPreview() {
      var res = editor.exportImage(fmtSel.value === 'jpg' ? 'jpg' : 'png', 1, parseFloat(qualRange.value));
      if (previewImg) previewImg.src = res.dataUrl;
    }

    refreshPreview();
    fmtSel.onchange = refreshPreview;
    qualRange.oninput = refreshPreview;
    modal.classList.add('open');

    var dlBtn = document.getElementById('confirmExportDownloadBtn');
    if (dlBtn) {
      dlBtn.onclick = function () {
        var fmt = fmtSel.value;
        var scale = parseInt(scaleSel.value, 10) || 2;
        var q = parseFloat(qualRange.value) || 0.92;
        if (fmt === 'pdf') {
          editor.exportPDF(scale);
        } else if (fmt === 'webm') {
          editor.exportAnimatedVideo(4000, function (url, err) {
            if (err && window.SendInviteGenerator) window.SendInviteGenerator.showToast(err);
          });
        } else {
          var res = editor.exportImage(fmt, scale, q);
          var a = document.createElement('a');
          a.href = res.dataUrl;
          a.download = 'sendinvite-pro-' + scale + 'x.' + fmt;
          a.click();
        }
        modal.classList.remove('open');
      };
    }
  }

  function openShareModal(url, title) {
    var modal = document.getElementById('shareInviteModal');
    if (!modal) return;
    var urlInput = document.getElementById('sharePublicUrlInput');
    var qrCanvas = document.getElementById('shareQrCanvas');
    var waBtn = document.getElementById('shareModalWaBtn');
    var fbBtn = document.getElementById('shareModalFbBtn');
    var copyBtn = document.getElementById('shareModalCopyBtn');
    var openLink = document.getElementById('shareModalOpenLink');

    if (urlInput) urlInput.value = url;
    if (openLink) openLink.href = url;
    if (qrCanvas && window.SendInviteQR) {
      window.SendInviteQR.renderToCanvas(qrCanvas, url, { size: 180 });
    }
    if (waBtn) waBtn.href = 'https://wa.me/?text=' + encodeURIComponent('You are invited to ' + title + '! RSVP here: ' + url);
    if (fbBtn) fbBtn.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
    if (copyBtn) {
      copyBtn.onclick = function () {
        navigator.clipboard.writeText(url).then(function () {
          if (window.SendInviteGenerator) window.SendInviteGenerator.showToast('Invitation link copied!');
        });
      };
    }
    modal.classList.add('open');
  }

  function initMobileNavFallback() {
    if (window.SendInviteGenerator) return; // script.js already wired mobileToggle
    var toggle = document.getElementById('mobileToggle');
    var nav = document.getElementById('navLinks');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.classList.toggle('active');
      toggle.setAttribute('aria-expanded', open);
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initTemplateDiscovery();
    initProStudio();
    initMobileNavFallback();

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = document.getElementById(btn.getAttribute('data-close-modal'));
        if (target) target.classList.remove('open');
      });
    });

    document.querySelectorAll('.si-modal-backdrop').forEach(function (bd) {
      bd.addEventListener('click', function (e) {
        if (e.target === bd) bd.classList.remove('open');
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('.si-modal-backdrop.open').forEach(function (m) {
          m.classList.remove('open');
        });
      }
    });
  });
})();

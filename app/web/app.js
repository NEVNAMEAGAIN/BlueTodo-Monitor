(function () {
  'use strict';

  var HOST = (window.chrome && window.chrome.webview) ? window.chrome.webview : null;
  var STORAGE_KEY = 'bluetodo.state.v1';
  var COLORS = ['blue', 'teal', 'violet', 'amber', 'rose', 'slate'];
  var WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  var params = new URLSearchParams(window.location.search);
  var DEMO = params.has('demo');

  var DEFAULT_TAGS = [
    { id: 'work', name: '工作', color: 'blue' },
    { id: 'life', name: '生活', color: 'teal' },
    { id: 'study', name: '学习', color: 'violet' }
  ];

  var DEFAULT_TWITTER_ITEMS = [
    { id: 'tw_post', label: '发帖数', count: 0, target: 3 },
    { id: 'tw_reply', label: '评论数', count: 0, target: 5 }
  ];

  var ICONS = {
    check: '<svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    subcheck: '<svg width="7" height="7" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevMini: '<svg class="chev-mini" width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pencil: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M4 20h4L19 9l-4-4L4 16v4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13.5 6.5l4 4" stroke="currentColor" stroke-width="1.8"/></svg>',
    trash: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V5.5A1.5 1.5 0 0110.5 4h3A1.5 1.5 0 0115 5.5V7m-8 0l.8 12.1a1.5 1.5 0 001.5 1.4h5.4a1.5 1.5 0 001.5-1.4L17 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    sublist: '<svg width="9" height="9" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    subadd: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M4 7h9M4 12h7M4 17h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M17 12v7M13.5 15.5h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    image: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="5" width="17" height="14" rx="2.5" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="10" r="1.6" fill="currentColor"/><path d="M5.5 17l4.6-4.6a1.5 1.5 0 012.1 0L19 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    clock: '<svg width="9" height="9" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    plus: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    close: '<svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    lock: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none"><rect x="4.5" y="10.5" width="15" height="9.5" rx="2.2" stroke="currentColor" stroke-width="1.9"/><path d="M8 10.5V7.8a4 4 0 018 0v2.7" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="15.3" r="1.25" fill="currentColor"/></svg>'
  };

  var state = defaultState();
  var topmost = true;
  var hotkeyLabel = 'Ctrl+Alt+L';
  var expanded = {};
  var editor = null;
  var editingSub = null;
  var addingSubFor = null;
  var saveTimer = null;
  var toastTimer = null;
  var popoverAnchor = null;
  var historyOpen = false;
  var histYear = null;
  var histMonth = null;
  var histTab = 'calendar';
  var histDay = 1;
  var histWeekStart = null;
  var compactMode = false;
  var settingsOpen = false;
  var lastFontMode = null;
  var imageViewerOpen = false;
  var dataDir = '';
  var dataDirPending = '';
  var pendingNewImages = [];
  var dragState = null;
  var suppressThumbClickUntil = 0;
  var pendingDeleteImage = null;
  var confirmOpen = false;
  var monTwEditor = null;
  var monPrjEditor = null;
  var rolloverTimer = null;
  var lastObservedDate = '';

  var TAG_COLORS = {
    blue: '#2563EB',
    teal: '#0E9384',
    violet: '#6D5EF6',
    amber: '#B45309',
    rose: '#D1436A',
    slate: '#5B7092'
  };

  var els = {};

  function $(id) { return document.getElementById(id); }

  function uid() {
    return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function parseIsoUtc(iso) {
    if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return NaN;
    var parts = iso.split('-');
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    var ms = Date.UTC(y, m - 1, d);
    var check = new Date(ms);
    if (check.getUTCFullYear() !== y || (check.getUTCMonth() + 1) !== m || check.getUTCDate() !== d) {
      return NaN;
    }
    return ms;
  }

  function isValidIsoDate(iso) {
    return !isNaN(parseIsoUtc(iso));
  }

  function diffDays(aIso, bIso) {
    var aMs = parseIsoUtc(aIso);
    var bMs = parseIsoUtc(bIso);
    if (isNaN(aMs) || isNaN(bMs)) return 0;
    return Math.round((aMs - bMs) / 86400000);
  }

  function addDaysIso(baseIso, deltaDays) {
    var baseMs = parseIsoUtc(baseIso);
    if (isNaN(baseMs)) baseMs = parseIsoUtc(todayIso());
    var d = new Date(baseMs + deltaDays * 86400000);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }

  function isoOffset(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function dateLabel() {
    var d = new Date();
    return (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 · ' + WEEK[d.getDay()];
  }

  function dueLabel(due) {
    if (!due) return '';
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var date = new Date(due + 'T00:00:00');
    if (isNaN(date.getTime())) return '';
    var diff = Math.round((date.getTime() - today.getTime()) / 86400000);
    if (diff === 0) return '今天';
    if (diff === 1) return '明天';
    if (diff === -1) return '昨天';
    if (diff > 1 && diff < 7) return WEEK[date.getDay()];
    return (date.getMonth() + 1) + '月' + date.getDate() + '日';
  }

  function isOverdue(task) {
    return !task.done && !!task.due && task.due < todayIso();
  }

  function dateKeyOfDate(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function dateKeyFromTs(ts) {
    return dateKeyOfDate(new Date(ts));
  }

  function timeLabel(ts) {
    var date = new Date(ts);
    return pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  }

  function fullTimeLabel(ts) {
    var date = new Date(ts);
    return (date.getMonth() + 1) + '月' + date.getDate() + '日 ' +
      pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  }

  function tagById(id) {
    for (var i = 0; i < state.tags.length; i++) {
      if (state.tags[i].id === id) return state.tags[i];
    }
    return null;
  }

  function taskById(id) {
    for (var i = 0; i < state.tasks.length; i++) {
      if (state.tasks[i].id === id) return state.tasks[i];
    }
    return null;
  }

  function defaultState() {
    return {
      v: 1,
      tags: DEFAULT_TAGS.map(function (tag) { return { id: tag.id, name: tag.name, color: tag.color }; }),
      tasks: [],
      filter: 'all',
      locked: true,
      showDone: true,
      addTag: 'work',
      fontSize: 'normal',
      weekReview: false,
      closeAction: 'tray',
      monitorsCollapsed: false,
      twitterMonitor: defaultTwitterMonitor(),
      projectMonitor: defaultProjectMonitor()
    };
  }

  function normalize(input) {
    var out = defaultState();
    if (!input || typeof input !== 'object') return out;

    var tags = [];
    if (Array.isArray(input.tags)) {
      input.tags.forEach(function (tag) {
        if (tag && typeof tag.id === 'string' && typeof tag.name === 'string' && tag.name.trim()) {
          tags.push({
            id: tag.id,
            name: tag.name.trim().slice(0, 20),
            color: COLORS.indexOf(tag.color) >= 0 ? tag.color : 'blue'
          });
        }
      });
      out.tags = tags;
    }

    var tagIds = {};
    out.tags.forEach(function (tag) { tagIds[tag.id] = true; });

    out.tasks = [];
    if (Array.isArray(input.tasks)) {
      input.tasks.forEach(function (task) {
        if (!task || typeof task.title !== 'string') return;
        var title = task.title.trim();
        if (!title) return;
        var rawSubs = Array.isArray(task.subs) ? task.subs : (Array.isArray(task.subtasks) ? task.subtasks : []);
        var subs = [];
        rawSubs.forEach(function (sub) {
          if (!sub || typeof sub.title !== 'string' || !sub.title.trim()) return;
          subs.push({
            id: typeof sub.id === 'string' ? sub.id : uid(),
            title: sub.title.trim().slice(0, 200),
            done: !!sub.done
          });
        });
        var tagsOut = [];
        if (Array.isArray(task.tags)) {
          task.tags.forEach(function (id) {
            if (tagIds[id] && tagsOut.indexOf(id) < 0) tagsOut.push(id);
          });
        }
        var images = [];
        if (Array.isArray(task.images)) {
          task.images.forEach(function (img) {
            if (images.length >= 30) return;
            if (!img || typeof img.file !== 'string') return;
            var file = img.file;
            if (!/^[A-Za-z0-9._-]{1,120}$/.test(file) || file.indexOf('..') >= 0) return;
            images.push({
              id: typeof img.id === 'string' ? img.id : uid(),
              file: file,
              name: typeof img.name === 'string' ? img.name.trim().slice(0, 120) : '',
              w: typeof img.w === 'number' && img.w > 0 ? Math.round(img.w) : 0,
              h: typeof img.h === 'number' && img.h > 0 ? Math.round(img.h) : 0
            });
            if (images.length >= 30) return;
          });
        }
        out.tasks.push({
          id: typeof task.id === 'string' ? task.id : uid(),
          title: title.slice(0, 200),
          done: !!task.done,
          tags: tagsOut,
          subs: subs,
          images: images,
          due: typeof task.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.due) ? task.due : '',
          createdAt: typeof task.createdAt === 'number' ? task.createdAt : Date.now(),
          doneAt: typeof task.doneAt === 'number' && task.doneAt > 0 ? task.doneAt : 0,
          archived: !!task.archived
        });
      });
    }

    out.filter = typeof input.filter === 'string' && (input.filter === 'all' || tagIds[input.filter]) ? input.filter : 'all';
    out.locked = input.locked !== false;
    out.showDone = input.showDone !== false;
    out.addTag = typeof input.addTag === 'string' && tagIds[input.addTag] ? input.addTag : (out.tags[0] ? out.tags[0].id : null);
    out.fontSize = ['small', 'normal', 'large', 'xlarge'].indexOf(input.fontSize) >= 0 ? input.fontSize : 'normal';
    out.weekReview = input.weekReview === true;
    out.closeAction = input.closeAction === 'exit' ? 'exit' : 'tray';
    out.monitorsCollapsed = input.monitorsCollapsed === true;
    out.twitterMonitor = normalizeTwitterMonitor(input.twitterMonitor);
    out.projectMonitor = normalizeProjectMonitor(input.projectMonitor);
    return out;
  }

  function resetExpanded() {
    expanded = {};
    state.tasks.forEach(function (task) {
      if (task.subs.length) expanded[task.id] = true;
    });
  }

  /* ---------------- persistence ---------------- */

  function save() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(persist, 80);
  }

  function flushSave() {
    if (!saveTimer) return;
    clearTimeout(saveTimer);
    persist();
  }

  function persist() {
    saveTimer = null;
    var json;
    try { json = JSON.stringify(state); } catch (err) { return; }
    if (HOST) {
      HOST.postMessage('save:' + json);
    } else {
      try { localStorage.setItem(STORAGE_KEY, json); } catch (err) { }
    }
  }

  function post(message) {
    if (HOST) {
      HOST.postMessage(message);
    }
  }

  /* ---------------- initialisation ---------------- */

  function init() {
    els.app = $('app');
    els.titlebar = $('titlebar');
    els.subtitle = $('subtitle');
    els.compactBtn = $('compactBtn');
    els.compactBar = $('compactBar');
    els.cbTodo = $('cbTodo');
    els.cbDone = $('cbDone');
    els.cbExpand = $('cbExpand');
    els.settingsBtn = $('settingsBtn');
    els.settings = $('settings');
    els.settingsBody = $('settingsBody');
    els.pinBtn = $('pinBtn');
    els.lockBtn = $('lockBtn');
    els.minBtn = $('minBtn');
    els.closeBtn = $('closeBtn');
    els.filters = $('filters');
    els.manageTagsBtn = $('manageTagsBtn');
    els.newTask = $('newTask');
    els.addTagBtn = $('addTagBtn');
    els.addImages = $('addImages');
    els.monitorsPanel = $('monitorsPanel');
    els.list = $('list');
    els.pnum = $('pnum');
    els.pbar = $('pbar');
    els.clearDone = $('clearDone');
    els.lockNoteText = $('lockNoteText');
    els.historyBtn = $('historyBtn');
    els.history = $('history');
    els.histSub = $('histSub');
    els.histMonthLabel = $('histMonthLabel');
    els.histNext = $('histNext');
    els.histToday = $('histToday');
    els.histTabs = $('histTabs');
    els.histBody = $('histBody');
    els.toast = $('toast');
    els.popover = $('popover');
    els.imageViewer = $('imageViewer');
    els.imageViewerImg = $('imageViewerImg');
    els.imageViewerClose = $('imageViewerClose');
    els.confirmDelete = $('confirmDelete');
    els.confirmCancel = $('confirmCancel');
    els.confirmOk = $('confirmOk');

    bindEvents();
    lastObservedDate = todayIso();
    startRolloverWatcher();

    if (HOST) {
      HOST.addEventListener('message', onHostMessage);
      state = defaultState();
      resetExpanded();
      renderAll();
      HOST.postMessage('ready');
    } else {
      loadFromLocal();
      resetExpanded();
      renderAll();
    }
  }

  function loadFromLocal() {
    if (DEMO) {
      state = normalize(demoData());
      state.locked = params.get('locked') === '1';
      syncDailyRollover();
      lastObservedDate = todayIso();
      return;
    }
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) state = normalize(JSON.parse(raw));
    } catch (err) { }
    if (syncDailyRollover()) {
      save();
    }
    lastObservedDate = todayIso();
  }

  function onHostMessage(event) {
    var message = event.data;
    if (typeof message !== 'string') return;

    if (message.indexOf('state:') === 0) {
      var raw = message.slice(6);
      var parsed = null;
      if (raw !== 'null') {
        try { parsed = JSON.parse(raw); } catch (err) { parsed = null; }
      }
      state = normalize(parsed);
      var rolledFromHost = syncDailyRollover();
      lastObservedDate = todayIso();
      monTwEditor = null;
      monPrjEditor = null;
      closeImageViewer();
      closeDeleteConfirm();
      pendingNewImages = [];
      renderAddImages();
      resetExpanded();
      editor = null;
      editingSub = null;
      addingSubFor = null;
      closePopover();
      renderAll();
      var needSchemaInit = (parsed === null) ||
        (parsed && typeof parsed === 'object' && (!parsed.twitterMonitor || !parsed.projectMonitor));
      if (rolledFromHost || needSchemaInit) {
        save();
      }
    } else if (message.indexOf('topmost:') === 0) {
      topmost = message.slice(8) === '1';
      renderPin();
    } else if (message.indexOf('hotkey:') === 0) {
      var nextHotkey = message.slice(7);
      if (nextHotkey !== hotkeyLabel) {
        hotkeyLabel = nextHotkey;
        renderAll();
      } else {
        renderLock();
        renderHotkey();
      }
    } else if (message === 'hotkey-lock') {
      toggleLock();
    } else if (message === 'compact:off') {
      forceExpand();
    } else if (message.indexOf('image-picked|') === 0) {
      handleImagePicked(message);
    } else if (message.indexOf('image-pasted-new|') === 0) {
      handlePastedNew(message);
    } else if (message.indexOf('image-error|') === 0) {
      showToast(message.slice(12) || '添加图片失败');
    } else if (message.indexOf('images-pruned|') === 0) {
      var pruned = parseInt(message.slice(14), 10);
      showToast(pruned > 0 ? ('已清理 ' + pruned + ' 张未使用图片') : '没有需要清理的图片');
    } else if (message.indexOf('datadir-pending|') === 0) {
      dataDirPending = message.slice(16);
      if (settingsOpen) renderSettings();
      showToast('新数据位置已记录 · 重启后生效');
    } else if (message.indexOf('datadir:') === 0) {
      dataDir = message.slice(8);
      if (settingsOpen) renderSettings();
    } else if (message.indexOf('datadir-error|') === 0) {
      showToast(message.slice(14) || '无法设置数据位置');
    } else if (message === 'export-request') {
      post('export:' + JSON.stringify(state));
    }
  }

  function handleImagePicked(message) {
    var rest = message.slice(13);
    var sep = rest.indexOf('|');
    if (sep < 0) return;
    var taskId = rest.slice(0, sep);
    var payload = rest.slice(sep + 1);
    var info = null;
    try { info = JSON.parse(payload); } catch (err) { info = null; }
    if (!info || typeof info.file !== 'string') return;
    var task = taskById(taskId);
    if (!task) {
      post('delete-image:' + info.file);
      showToast('待办已不存在');
      return;
    }
    if (!Array.isArray(task.images)) task.images = [];
    if (!task.images.some(function (img) { return img.file === info.file; }) && task.images.length < 30) {
      task.images.push({
        id: info.id || ('img' + Date.now()),
        file: info.file,
        name: info.name || '',
        w: info.w || 0,
        h: info.h || 0
      });
    }
    save();
    renderAll();
    if (editor && editor.taskId === taskId) {
      var editInput = $('editTitle');
      if (editInput) editInput.focus();
    }
    showToast('已添加图片');
  }

  function clipboardHasImage(event) {
    var clipboard = event.clipboardData;
    if (!clipboard) return false;
    if (clipboard.items) {
      for (var i = 0; i < clipboard.items.length; i++) {
        if (clipboard.items[i].type && clipboard.items[i].type.indexOf('image/') === 0) return true;
      }
    }
    if (clipboard.files) {
      for (var j = 0; j < clipboard.files.length; j++) {
        if (clipboard.files[j].type && clipboard.files[j].type.indexOf('image/') === 0) return true;
      }
    }
    return false;
  }

  function onPaste(event) {
    var target = event.target;
    var targetId = null;
    if (target && target.id === 'newTask') targetId = '__new__';
    else if (target && target.id === 'editTitle' && editor) targetId = editor.taskId;
    else return;
    if (!clipboardHasImage(event)) return;
    event.preventDefault();
    if (!HOST) {
      showToast('粘贴图片需要在桌面版中使用');
      return;
    }
    if (targetId === '__new__' && pendingNewImages.length >= 10) {
      showToast('一次最多先放 10 张图片');
      return;
    }
    post('paste-image:' + targetId);
    showToast('正在读取剪贴板图片…');
  }

  function renderAddImages() {
    if (!els.addImages) return;
    if (!pendingNewImages.length) {
      els.addImages.innerHTML = '';
      els.addImages.classList.remove('show');
      return;
    }
    var html = '<div class="add-img-note">已粘贴 ' + pendingNewImages.length +
      ' 张图片 · 回车保存到新待办</div><div class="add-img-list">';
    pendingNewImages.forEach(function (img, index) {
      html += '<div class="thumb pending-thumb" data-pending-view="' + esc(img.file) + '" data-pending-index="' + index + '" draggable="true" title="查看图片（可拖动排序）">' +
        '<img src="' + imageUrl(img.file) + '" alt="待添加图片" loading="lazy" draggable="false">' +
        '<button class="thumb-del" data-pending-del="' + esc(img.file) + '" title="移除图片">' + ICONS.close + '</button>' +
        '</div>';
    });
    els.addImages.innerHTML = html + '</div>';
    els.addImages.classList.add('show');
  }

  function onAddImagesClick(event) {
    var remove = event.target.closest('[data-pending-del]');
    if (remove) {
      var file = remove.getAttribute('data-pending-del');
      pendingNewImages = pendingNewImages.filter(function (img) { return img.file !== file; });
      renderAddImages();
      post('delete-image:' + file);
      return;
    }
    var view = event.target.closest('[data-pending-view]');
    if (view) {
      if (Date.now() < suppressThumbClickUntil) return;
      openImageViewer(view.getAttribute('data-pending-view'));
    }
  }

  function clearPendingNewImages(removeFiles) {
    if (removeFiles) {
      pendingNewImages.forEach(function (img) { post('delete-image:' + img.file); });
    }
    pendingNewImages = [];
    renderAddImages();
  }

  function handlePastedNew(message) {
    var payload = message.slice(17);
    var info = null;
    try { info = JSON.parse(payload); } catch (err) { info = null; }
    if (!info || typeof info.file !== 'string') return;
    if (pendingNewImages.length >= 10) return;
    if (!pendingNewImages.some(function (img) { return img.file === info.file; })) {
      pendingNewImages.push({
        id: info.id || ('img' + Date.now()),
        file: info.file,
        name: info.name || '粘贴的图片.png',
        w: info.w || 0,
        h: info.h || 0
      });
    }
    renderAddImages();
    showToast('图片已粘贴，回车保存到新待办');
  }

  /* ---------------- demo data ---------------- */

  function demoData() {
    return {
      tags: [
        { id: 'work', name: '工作', color: 'blue' },
        { id: 'life', name: '生活', color: 'teal' },
        { id: 'study', name: '学习', color: 'violet' }
      ],
      tasks: [
        {
          id: 'demo1', title: '完成 Q3 汇报大纲', done: false, tags: ['work'], due: isoOffset(0),
          subs: [
            { id: 'demo1s1', title: '整理 Q2 业务数据', done: true },
            { id: 'demo1s2', title: '写结论与下季度建议', done: false }
          ]
        },
        { id: 'demo2', title: '预约牙医复诊', done: false, tags: ['life'], due: isoOffset(2), subs: [] },
        {
          id: 'demo3', title: '读完《深度工作》第 3 章', done: false, tags: ['study'], due: '',
          subs: [{ id: 'demo3s1', title: '做读书笔记', done: false }]
        },
        { id: 'demo4', title: '给妈妈挑生日礼物', done: false, tags: ['life'], due: isoOffset(3), subs: [] },
        { id: 'demo5', title: '更新作品集首页', done: false, tags: ['study'], due: isoOffset(6), subs: [] },
        { id: 'demo6', title: '回复客户邮件', done: true, tags: ['work'], due: '', subs: [] },
        { id: 'demo7', title: '整理周会纪要发群', done: true, tags: ['work'], due: '', subs: [] }
      ],
      filter: 'all',
      locked: false,
      showDone: true,
      addTag: 'work'
    };
  }

  /* ---------------- events ---------------- */

  function bindEvents() {
    els.titlebar.addEventListener('mousedown', function (event) {
      if (event.button !== 0) return;
      if (event.target.closest('button') || event.target.closest('input')) return;
      post('drag');
    });

    els.compactBtn.addEventListener('click', enterCompact);
    els.cbExpand.addEventListener('click', exitCompact);
    els.compactBar.addEventListener('mousedown', function (event) {
      if (event.button !== 0) return;
      if (event.target.closest('button')) return;
      post('drag');
    });
    els.compactBar.addEventListener('dblclick', function (event) {
      if (event.target.closest('button')) return;
      exitCompact();
    });

    els.settingsBtn.addEventListener('click', openSettings);
    $('settingsBack').addEventListener('click', closeSettings);
    $('settingsClose').addEventListener('click', closeSettings);
    els.settingsBody.addEventListener('click', onSettingsClick);

    els.pinBtn.addEventListener('click', function () {
      topmost = !topmost;
      renderPin();
      post('topmost:' + (topmost ? '1' : '0'));
    });

    els.lockBtn.addEventListener('click', function () {
      toggleLock();
    });

    els.minBtn.addEventListener('click', function () {
      post('min');
    });

    els.closeBtn.addEventListener('click', function () {
      if (state.closeAction === 'exit') post('close');
      else post('min');
    });

    els.newTask.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        addTask();
      } else if (event.key === 'Escape' && pendingNewImages.length) {
        event.preventDefault();
        clearPendingNewImages();
        showToast('已取消待添加的图片');
      }
    });

    document.addEventListener('paste', onPaste);
    els.addImages.addEventListener('click', onAddImagesClick);
    [els.list, els.addImages].forEach(function (container) {
      container.addEventListener('dragstart', onImageDragStart);
      container.addEventListener('dragover', onImageDragOver);
      container.addEventListener('dragleave', onImageDragLeave);
      container.addEventListener('drop', onImageDrop);
      container.addEventListener('dragend', onImageDragEnd);
    });

    els.addTagBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      if (isPopoverOpen() && popoverAnchor === els.addTagBtn) {
        closePopover();
        return;
      }
      popoverAnchor = els.addTagBtn;
      openPopover(addTagPickerHtml(), els.addTagBtn);
    });

    els.filters.addEventListener('click', function (event) {
      var chip = event.target.closest('[data-filter]');
      if (chip) {
        setFilter(chip.getAttribute('data-filter'));
        return;
      }
    });

    els.manageTagsBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      if (isPopoverOpen() && popoverAnchor === els.manageTagsBtn) {
        closePopover();
        return;
      }
      openTagManager();
    });

    els.filters.addEventListener('wheel', function (event) {
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        els.filters.scrollLeft += event.deltaY;
        event.preventDefault();
      }
    }, { passive: false });

    els.list.addEventListener('click', onListClick);
    els.list.addEventListener('dblclick', onListDoubleClick);
    els.list.addEventListener('input', onListInput);
    els.list.addEventListener('keydown', onListKeyDown);
    els.list.addEventListener('focusout', onListFocusOut);

    els.historyBtn.addEventListener('click', function () {
      openHistory();
    });

    $('histBack').addEventListener('click', closeHistory);
    $('histClose').addEventListener('click', closeHistory);
    $('histPrev').addEventListener('click', function () {
      if (histTab === 'week') changeHistWeek(-1);
      else changeHistMonth(-1);
    });
    $('histNext').addEventListener('click', function () {
      if (histTab === 'week') changeHistWeek(1);
      else changeHistMonth(1);
    });
    $('histToday').addEventListener('click', gotoHistToday);
    document.querySelector('.hist-head').addEventListener('mousedown', function (event) {
      if (event.button !== 0) return;
      if (event.target.closest('button') || event.target.closest('input')) return;
      post('drag');
    });
    els.histTabs.addEventListener('click', function (event) {
      var tab = event.target.closest('[data-htab]');
      if (!tab) return;
      histTab = tab.getAttribute('data-htab');
      if (histTab === 'week') ensureWeekStart();
      renderHistory();
    });
    els.histBody.addEventListener('click', onHistoryClick);

    els.clearDone.addEventListener('click', archiveCompleted);

    els.popover.addEventListener('click', onPopoverClick);
    els.popover.addEventListener('change', onPopoverChange);
    els.popover.addEventListener('keydown', onPopoverKeyDown);

    els.imageViewerClose.addEventListener('click', closeImageViewer);
    els.imageViewer.addEventListener('click', function (event) {
      if (event.target === els.imageViewer) closeImageViewer();
    });
    els.confirmCancel.addEventListener('click', closeDeleteConfirm);
    els.confirmOk.addEventListener('click', function () {
      if (!pendingDeleteImage) {
        closeDeleteConfirm();
        return;
      }
      var target = pendingDeleteImage;
      closeDeleteConfirm();
      deleteTaskImage(target.taskId, target.file);
    });
    els.confirmDelete.addEventListener('click', function (event) {
      if (event.target === els.confirmDelete) closeDeleteConfirm();
    });

    document.addEventListener('mousedown', function (event) {
      if (!isPopoverOpen()) return;
      if (els.popover.contains(event.target)) return;
      if (event.target.closest('[data-popover-anchor]')) return;
      closePopover();
    });

    if (els.monitorsPanel) {
      els.monitorsPanel.addEventListener('click', onMonitorsClick);
      els.monitorsPanel.addEventListener('input', onMonitorsInput);
      els.monitorsPanel.addEventListener('keydown', onMonitorsKeyDown);
    }

    document.addEventListener('keydown', onDocumentKeyDown);
    window.addEventListener('beforeunload', flushSave);
    window.addEventListener('focus', checkDateTick);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flushSave();
      else if (document.visibilityState === 'visible') checkDateTick();
    });
  }

  function onDocumentKeyDown(event) {
    var ctrl = event.ctrlKey || event.metaKey;
    if (event.key === 'Escape' && confirmOpen) {
      closeDeleteConfirm();
      return;
    }
    if (event.key === 'Escape' && imageViewerOpen) {
      closeImageViewer();
      return;
    }
    if (event.key === 'Escape' && settingsOpen) {
      closeSettings();
      return;
    }
    if (event.key === 'Escape' && historyOpen) {
      closeHistory();
      return;
    }
    if (ctrl && !event.altKey && event.key.toLowerCase() === 'l') {
      event.preventDefault();
      toggleLock();
      return;
    }
    if (settingsOpen || historyOpen || compactMode) return;
    if (ctrl && !event.altKey && event.key.toLowerCase() === 'n') {
      if (!state.locked) {
        event.preventDefault();
        els.newTask.focus();
      }
      return;
    }
    if (event.key === 'Escape') {
      if (isPopoverOpen()) { closePopover(); return; }
      if (monTwEditor || monPrjEditor) { monTwEditor = null; monPrjEditor = null; renderMonitors(); return; }
      if (editor) { editor = null; renderList(); return; }
      if (editingSub) { editingSub = null; renderList(); return; }
      if (addingSubFor) { addingSubFor = null; renderList(); return; }
    }
  }

  function onListClick(event) {
    var imageDelete = event.target.closest('[data-img-del]');
    if (imageDelete) {
      event.stopPropagation();
      var delTaskEl = imageDelete.closest('.task');
      if (delTaskEl) openDeleteConfirm(delTaskEl.getAttribute('data-id'), imageDelete.getAttribute('data-img-del'));
      return;
    }
    var imageView = event.target.closest('[data-img-view]');
    if (imageView) {
      if (Date.now() < suppressThumbClickUntil) return;
      openImageViewer(imageView.getAttribute('data-img-view'));
      return;
    }
    var actionEl = event.target.closest('[data-act]');
    if (!actionEl) return;
    var action = actionEl.getAttribute('data-act');
    var taskEl = actionEl.closest('.task');
    var subsEl = actionEl.closest('.subs');
    var taskId = taskEl ? taskEl.getAttribute('data-id') : (subsEl ? subsEl.getAttribute('data-task') : null);
    var subEl = actionEl.closest('.subtask');
    var subId = subEl ? subEl.getAttribute('data-sub') : null;

    switch (action) {
      case 'image':
        if (!HOST) {
          showToast('图片功能需要在桌面版中使用');
        } else {
          post('pick-image:' + taskId);
        }
        break;
      case 'toggle':
        toggleTask(taskId);
        break;
      case 'expand':
        toggleExpand(taskId);
        break;
      case 'edit':
        openEditor(taskId);
        break;
      case 'delete':
        deleteTask(taskId);
        break;
      case 'addsub':
        expanded[taskId] = true;
        addingSubFor = taskId;
        renderList();
        focusElement('newSub');
        break;
      case 'subtoggle':
        toggleSub(taskId, subId);
        break;
      case 'collapsesubs':
        expanded[taskId] = false;
        addingSubFor = null;
        editingSub = null;
        renderList();
        break;
      case 'subedit':
        startSubEdit(taskId, subId);
        break;
      case 'subdelete':
        deleteSub(taskId, subId);
        break;
      case 'edit-tag':
        toggleEditorTag(actionEl.getAttribute('data-tag'));
        break;
      case 'editor-save':
        saveEditor();
        break;
      case 'editor-cancel':
        editor = null;
        renderList();
        break;
      case 'toggle-done-group':
        state.showDone = !state.showDone;
        save();
        renderList();
        break;
      case 'show-all':
        setFilter('all');
        break;
      case 'history':
        openHistory();
        break;
      case 'unlock':
        toggleLock();
        break;
      case 'focus-add':
        els.newTask.focus();
        break;
      case 'none':
      default:
        break;
    }
  }

  function onListDoubleClick(event) {
    if (state.locked) return;
    var taskEl = event.target.closest('.task');
    if (taskEl && event.target.closest('.t')) {
      openEditor(taskEl.getAttribute('data-id'));
      return;
    }
    var subEl = event.target.closest('.subtask');
    if (subEl) {
      var subsEl = subEl.closest('.subs');
      if (subsEl) startSubEdit(subsEl.getAttribute('data-task'), subEl.getAttribute('data-sub'));
    }
  }

  function onListInput(event) {
    if (!editor) return;
    if (event.target.id === 'editTitle') editor.title = event.target.value;
    else if (event.target.id === 'editDue') editor.due = event.target.value;
  }

  function onListKeyDown(event) {
    if (event.target.id === 'newSub') {
      if (event.key === 'Enter') {
        event.preventDefault();
        addSub(event.target.value);
      } else if (event.key === 'Escape') {
        addingSubFor = null;
        renderList();
      }
      return;
    }
    if (event.target.id === 'subEdit') {
      if (event.key === 'Enter') {
        event.preventDefault();
        commitSubEdit(event.target.value);
      } else if (event.key === 'Escape') {
        editingSub = null;
        renderList();
      }
      return;
    }
    if (event.target.id === 'editTitle') {
      if (event.key === 'Enter') {
        event.preventDefault();
        saveEditor();
      } else if (event.key === 'Escape') {
        editor = null;
        renderList();
      }
    }
  }

  function onListFocusOut(event) {
    if (event.target.id === 'subEdit' && editingSub) {
      commitSubEdit(event.target.value);
    }
  }

  /* ---------------- rendering ---------------- */

  function renderAll() {
    document.body.classList.toggle('locked', !!state.locked);
    els.app.classList.toggle('locked', !!state.locked);
    if (els.closeBtn) {
      els.closeBtn.title = state.closeAction === 'exit' ? '退出 BlueTodo' : '最小化到托盘';
    }
    applyFontLevel();
    renderHeader();
    renderLock();
    renderPin();
    renderHotkey();
    renderFilters();
    renderAddTag();
    renderMonitors();
    renderList();
    renderFooter();
    if (compactMode) renderCompact();
    if (historyOpen) renderHistory();
    if (settingsOpen) renderSettings();
  }

  function applyFontLevel() {
    document.body.classList.remove('font-small', 'font-normal', 'font-large', 'font-xlarge');
    var mode = state.fontSize || 'normal';
    document.body.classList.add('font-' + mode);
    if (HOST && mode !== lastFontMode) {
      lastFontMode = mode;
      post('fontmode:' + mode);
    }
  }

  function renderHeader() {
    els.subtitle.innerHTML = dateLabel();
  }

  function mainTasks() {
    return state.tasks.filter(function (task) { return !task.archived; });
  }

  function renderCompact() {
    var tasks = mainTasks();
    var todo = 0;
    var done = 0;
    tasks.forEach(function (task) {
      if (task.done) done++;
      else todo++;
    });
    if (els.cbTodo) els.cbTodo.textContent = todo;
    if (els.cbDone) els.cbDone.textContent = done;
  }

  function enterCompact() {
    if (compactMode) return;
    closePopover();
    closeSettings();
    monTwEditor = null;
    monPrjEditor = null;
    editor = null;
    editingSub = null;
    addingSubFor = null;
    compactMode = true;
    document.body.classList.add('compact');
    renderCompact();
    post('compact');
  }

  function exitCompact() {
    if (!compactMode) return;
    post('expand');
    setTimeout(function () {
      forceExpand();
    }, 70);
  }

  function forceExpand() {
    if (!compactMode && !document.body.classList.contains('compact')) return;
    compactMode = false;
    document.body.classList.remove('compact');
    renderAll();
  }

  /* ---------------- settings ---------------- */

  function openSettings() {
    if (settingsOpen) return;
    if (historyOpen) closeHistory();
    settingsOpen = true;
    els.settings.classList.add('open');
    els.settings.setAttribute('aria-hidden', 'false');
    closePopover();
    renderSettings();
  }

  function closeSettings() {
    settingsOpen = false;
    if (els.settings) {
      els.settings.classList.remove('open');
      els.settings.setAttribute('aria-hidden', 'true');
    }
  }

  function renderSettings() {
    if (!settingsOpen || !els.settingsBody) return;
    var fontOptions = [
      { id: 'small', label: '小' },
      { id: 'normal', label: '标准' },
      { id: 'large', label: '大' },
      { id: 'xlarge', label: '视障人士' }
    ];
    var segHtml = fontOptions.map(function (item) {
      return '<button data-font="' + item.id + '"' + (state.fontSize === item.id ? ' class="on"' : '') + '>' + item.label + '</button>';
    }).join('');
    var closeOptions = [
      { id: 'tray', label: '最小化到托盘' },
      { id: 'exit', label: '直接退出' }
    ];
    var closeSegHtml = closeOptions.map(function (item) {
      return '<button data-close="' + item.id + '"' + (state.closeAction === item.id ? ' class="on"' : '') + '>' + item.label + '</button>';
    }).join('');
    var currentPath = dataDir ? esc(dataDir) : '正在读取…';
    var pendingHtml = dataDirPending
      ? '<div class="set-note pending">新位置已记录：<span class="set-path">' + esc(dataDirPending) + '</span><br>重启后生效（若 × 是最小化到托盘，请从托盘菜单退出后重新打开）。请先把旧数据文件夹里的 <b>todos.json</b> 和 <b>images</b> 文件夹复制到新位置。</div>'
      : '<div class="set-note">图片保存在数据文件夹的 <b>images</b> 子文件夹；换位置后请手动迁移 todos.json 和 images。</div>';

    els.settingsBody.innerHTML =
      '<div class="set-card font-card">' +
      '<div class="set-row">' +
      '<div class="set-label"><b>字体大小</b><span>调整待办、回顾和设置里的文字大小；「视障人士」约放大到 2 倍</span></div>' +
      '<div class="seg" id="fontSeg">' + segHtml + '</div>' +
      '</div>' +
      '</div>' +
      '<div class="set-card close-card">' +
      '<div class="set-row">' +
      '<div class="set-label"><b>点击 × 时</b><span>选择关闭按钮的行为；最小化到托盘后可从托盘图标重新打开</span></div>' +
      '<div class="seg" id="closeSeg">' + closeSegHtml + '</div>' +
      '</div>' +
      '</div>' +
      '<div class="set-card week-card">' +
      '<div class="set-row">' +
      '<div class="set-label"><b>周总结</b><span>在「回顾」里增加一个按周查看待办的页面</span></div>' +
      '<button class="switch' + (state.weekReview ? ' on' : '') + '" id="weekSwitch" role="switch" aria-checked="' + (state.weekReview ? 'true' : 'false') + '" title="' + (state.weekReview ? '关闭周总结' : '开启周总结') + '"></button>' +
      '</div>' +
      '<div class="set-note">默认关闭。打开后，「回顾」顶部才会出现「周总结」；不需要时关掉即可，不影响月历和月总结。</div>' +
      '</div>' +
      '<div class="set-card data-card">' +
      '<div class="set-row"><div class="set-label"><b>数据存储位置</b><span class="set-path">' + currentPath + '</span></div></div>' +
      '<div class="set-actions">' +
      '<button class="set-btn" id="openDataDir">打开数据文件夹</button>' +
      '<button class="set-btn" id="chooseDataDir">选择新位置</button>' +
      '<button class="set-btn" id="cleanupImages">清理未使用图片</button>' +
      '</div>' +
      pendingHtml +
      '</div>' +
      '<div class="set-version">BlueTodo 1.3.5 · 本地存储 · 不联网</div>';
  }

  function onSettingsClick(event) {
    var fontBtn = event.target.closest('[data-font]');
    if (fontBtn) {
      state.fontSize = fontBtn.getAttribute('data-font');
      applyFontLevel();
      renderHotkey();
      save();
      renderSettings();
      return;
    }
    var closeBtn = event.target.closest('[data-close]');
    if (closeBtn) {
      state.closeAction = closeBtn.getAttribute('data-close') === 'exit' ? 'exit' : 'tray';
      if (els.closeBtn) els.closeBtn.title = state.closeAction === 'exit' ? '退出 BlueTodo' : '最小化到托盘';
      save();
      renderSettings();
      return;
    }
    if (event.target.closest('#weekSwitch')) {
      state.weekReview = !state.weekReview;
      if (!state.weekReview && histTab === 'week') histTab = 'calendar';
      save();
      renderSettings();
      if (historyOpen) renderHistory();
      return;
    }
    if (event.target.closest('#openDataDir')) {
      post('open-data-dir');
      return;
    }
    if (event.target.closest('#chooseDataDir')) {
      post('choose-data-dir');
      return;
    }
    if (event.target.closest('#cleanupImages')) {
      var used = [];
      state.tasks.forEach(function (task) {
        (task.images || []).forEach(function (img) { used.push(img.file); });
      });
      post('prune-images:' + used.join(','));
      showToast('正在清理未使用图片…');
    }
  }

  function renderLock() {
    els.lockBtn.className = 'lockbtn ' + (state.locked ? 'solid' : 'ghost');
    els.lockBtn.innerHTML = ICONS.lock + '<span>' + (state.locked ? '解锁编辑' : '锁定') + '</span>';
    els.lockBtn.title = state.locked
      ? ('解锁编辑' + (hotkeyLabel ? ' (' + hotkeyLabel + ')' : ''))
      : ('锁定，防止误触' + (hotkeyLabel ? ' (' + hotkeyLabel + ')' : ''));
  }

  function renderHotkey() {
    if (!els.lockNoteText) return;
    if (state.fontSize === 'xlarge') {
      els.lockNoteText.innerHTML = '已锁定 · 点右上角 <b>解锁编辑</b>';
      return;
    }
    if (hotkeyLabel) {
      els.lockNoteText.innerHTML = '已锁定 · <b>勾选 / 筛选</b>可用 · <b>' + esc(hotkeyLabel) + '</b> 解锁';
    } else {
      els.lockNoteText.innerHTML = '已锁定 · <b>勾选 / 筛选</b>可用 · 点右上角解锁';
    }
  }

  function renderPin() {
    els.pinBtn.classList.toggle('active', topmost);
    els.pinBtn.title = topmost ? '已置顶，点击取消置顶' : '未置顶，点击置顶';
  }

  function renderFilters() {
    var counts = {};
    state.tags.forEach(function (tag) { counts[tag.id] = 0; });
    mainTasks().forEach(function (task) {
      task.tags.forEach(function (id) {
        if (counts[id] != null) counts[id]++;
      });
    });
    var html = filterChip('全部', mainTasks().length, 'all');
    state.tags.forEach(function (tag) {
      html += filterChip(tag.name, counts[tag.id] || 0, tag.id);
    });
    els.filters.innerHTML = html;
  }

  function filterChip(name, count, id) {
    return '<button class="fchip' + (state.filter === id ? ' active' : '') + '" data-filter="' + id + '">' +
      esc(name) + ' <span class="n">' + count + '</span></button>';
  }

  function renderAddTag() {
    var tag = state.addTag ? tagById(state.addTag) : null;
    if (!tag) {
      els.addTagBtn.innerHTML = '<span class="sw" style="background:#B7C6DA"></span>标签';
    } else {
      els.addTagBtn.innerHTML = '<span class="sw ' + tag.color + '"></span>' + esc(tag.name);
    }
    els.addTagBtn.title = tag ? '新待办标签：' + tag.name : '选择新待办的标签';
  }

  function renderFooter() {
    var tasks = mainTasks();
    var total = tasks.length;
    var done = 0;
    tasks.forEach(function (task) { if (task.done) done++; });
    els.pnum.innerHTML = '<b>' + done + '</b> / ' + total;
    els.pbar.style.width = (total ? Math.round((done / total) * 100) : 0) + '%';
  }

  function renderList() {
    var filter = state.filter;
    var tasks = mainTasks();
    var visible = tasks.filter(function (task) {
      return filter === 'all' || task.tags.indexOf(filter) >= 0;
    });
    var active = visible.filter(function (task) { return !task.done; });
    var done = visible.filter(function (task) { return task.done; });

    var html = '';
    if (state.tasks.length === 0) {
      html = emptyState();
    } else if (tasks.length === 0) {
      html = archivedEmptyState();
    } else if (visible.length === 0) {
      html = emptyState('filter');
    } else {
      active.forEach(function (task) { html += taskHtml(task); });
      if (done.length) {
        html += '<div class="group-label' + (state.showDone ? '' : ' collapsed') + '" data-act="toggle-done-group" title="显示 / 隐藏已完成">' +
          '<span>已完成</span><span class="cnt">' + done.length + '</span><span class="ln"></span>' + ICONS.chevMini + '</div>';
        if (state.showDone) {
          done.forEach(function (task) { html += taskHtml(task); });
        }
      }
    }

    var scrollTop = els.list.scrollTop;
    els.list.innerHTML = html;
    els.list.scrollTop = scrollTop;
  }

  function imageUrl(file) {
    return 'https://bluetodo.data/' + encodeURIComponent(file);
  }

  function imageStripHtml(task) {
    if (!task.images || !task.images.length) return '';
    var html = '<div class="img-strip">';
    task.images.forEach(function (img, index) {
      html += '<div class="thumb" data-img-view="' + esc(img.file) + '" data-img-index="' + index + '"' +
        (!state.locked ? ' draggable="true"' : '') +
        ' title="查看图片' + (img.name ? '：' + esc(img.name) : '') + (!state.locked ? '（可拖动排序）' : '') + '">' +
        '<img src="' + imageUrl(img.file) + '" alt="' + esc(img.name || '待办图片') + '" loading="lazy" draggable="false">' +
        (!state.locked ? '<button class="thumb-del" data-img-del="' + esc(img.file) + '" title="删除图片">' + ICONS.close + '</button>' : '') +
        '</div>';
    });
    return html + '</div>';
  }

  function openImageViewer(file) {
    if (!els.imageViewer || !els.imageViewerImg) return;
    els.imageViewerImg.src = imageUrl(file);
    els.imageViewer.classList.add('open');
    els.imageViewer.setAttribute('aria-hidden', 'false');
    imageViewerOpen = true;
  }

  function closeImageViewer() {
    if (!els.imageViewer) return;
    imageViewerOpen = false;
    els.imageViewer.classList.remove('open');
    els.imageViewer.setAttribute('aria-hidden', 'true');
    els.imageViewerImg.src = '';
  }

  function deleteTaskImage(taskId, file) {
    if (state.locked) return;
    var task = taskById(taskId);
    if (!task) return;
    task.images = (task.images || []).filter(function (img) { return img.file !== file; });
    save();
    renderAll();
    post('delete-image:' + file);
    showToast('已删除图片');
  }

  function openDeleteConfirm(taskId, file) {
    if (state.locked) return;
    pendingDeleteImage = { taskId: taskId, file: file };
    confirmOpen = true;
    els.confirmDelete.classList.add('open');
    els.confirmDelete.setAttribute('aria-hidden', 'false');
    els.confirmCancel.focus();
  }

  function closeDeleteConfirm() {
    confirmOpen = false;
    pendingDeleteImage = null;
    if (!els.confirmDelete) return;
    els.confirmDelete.classList.remove('open');
    els.confirmDelete.setAttribute('aria-hidden', 'true');
  }

  function getThumbDragInfo(thumb) {
    if (!thumb) return null;
    if (thumb.hasAttribute('data-pending-index')) {
      var pendingIndex = parseInt(thumb.getAttribute('data-pending-index'), 10);
      if (isNaN(pendingIndex)) return null;
      return { scope: 'pending', index: pendingIndex };
    }
    var taskEl = thumb.closest('.task');
    if (!taskEl) return null;
    var index = parseInt(thumb.getAttribute('data-img-index'), 10);
    if (isNaN(index)) return null;
    return { scope: 'task', taskId: taskEl.getAttribute('data-id'), index: index };
  }

  function clearDragVisuals() {
    document.querySelectorAll('.thumb.dragging, .thumb.drag-over').forEach(function (el) {
      el.classList.remove('dragging');
      el.classList.remove('drag-over');
    });
  }

  function moveArrayItem(array, from, to) {
    if (from === to) return;
    var item = array.splice(from, 1)[0];
    array.splice(Math.max(0, Math.min(to, array.length)), 0, item);
  }

  function onImageDragStart(event) {
    var thumb = event.target.closest && event.target.closest('.thumb');
    if (!thumb) return;
    if (event.target.closest('[data-img-del], [data-pending-del]')) {
      event.preventDefault();
      return;
    }
    var info = getThumbDragInfo(thumb);
    if (!info) return;
    if (info.scope === 'task' && state.locked) {
      event.preventDefault();
      return;
    }
    dragState = info;
    thumb.classList.add('dragging');
    try {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', 'bluetodo-image');
    } catch (err) { }
  }

  function onImageDragOver(event) {
    if (!dragState) return;
    var thumb = event.target.closest && event.target.closest('.thumb');
    if (!thumb) return;
    var info = getThumbDragInfo(thumb);
    if (!info || info.scope !== dragState.scope) return;
    if (info.scope === 'task' && info.taskId !== dragState.taskId) return;
    event.preventDefault();
    try { event.dataTransfer.dropEffect = 'move'; } catch (err) { }
    document.querySelectorAll('.thumb.drag-over').forEach(function (el) { el.classList.remove('drag-over'); });
    thumb.classList.add('drag-over');
  }

  function onImageDragLeave(event) {
    var thumb = event.target.closest && event.target.closest('.thumb');
    if (thumb) thumb.classList.remove('drag-over');
  }

  function onImageDrop(event) {
    if (!dragState) return;
    var thumb = event.target.closest && event.target.closest('.thumb');
    if (!thumb) return;
    var info = getThumbDragInfo(thumb);
    if (!info || info.scope !== dragState.scope) return;
    if (info.scope === 'task' && info.taskId !== dragState.taskId) return;
    event.preventDefault();
    var source = dragState;
    dragState = null;
    clearDragVisuals();
    if (source.index === info.index) return;
    if (source.scope === 'task') {
      var task = taskById(source.taskId);
      if (!task || !task.images) return;
      moveArrayItem(task.images, source.index, info.index);
      save();
      renderAll();
    } else {
      moveArrayItem(pendingNewImages, source.index, info.index);
      renderAddImages();
    }
    showToast('图片顺序已调整');
  }

  function onImageDragEnd() {
    dragState = null;
    clearDragVisuals();
    suppressThumbClickUntil = Date.now() + 200;
  }

  function taskHtml(task) {
    var subs = task.subs || [];
    var doneSubs = 0;
    subs.forEach(function (sub) { if (sub.done) doneSubs++; });
    var tagsHtml = '';
    task.tags.forEach(function (id) {
      var tag = tagById(id);
      if (tag) {
        tagsHtml += '<span class="tag tag-' + tag.color + '"><span class="d"></span>' + esc(tag.name) + '</span>';
      }
    });

    var open = !!expanded[task.id];
    var line2 = '';
    if (subs.length) {
      line2 += '<span class="sub">' + ICONS.sublist + '<b>' + doneSubs + '/' + subs.length + '</b> 步骤</span>';
    }
    if (task.due && !task.done) {
      if (line2) line2 += '<span class="sep"></span>';
      line2 += '<span class="due' + (isOverdue(task) ? ' warn' : '') + '">' + ICONS.clock + dueLabel(task.due) + '</span>';
    }
    var line2Html = line2 ? '<div class="line2">' + line2 + '</div>' : '';

    var actions = '';
    if (!state.locked) {
      actions = '<div class="actions">' +
        '<button class="iconbtn" data-act="image" title="添加图片">' + ICONS.image + '</button>' +
        '<button class="iconbtn" data-act="addsub" title="添加步骤">' + ICONS.subadd + '</button>' +
        '<button class="iconbtn" data-act="edit" title="编辑待办">' + ICONS.pencil + '</button>' +
        '<button class="iconbtn" data-act="delete" title="删除待办">' + ICONS.trash + '</button>' +
        '</div>';
    }
    var chev = subs.length ?
      '<button class="chev' + (open ? ' open' : '') + '" data-act="expand" title="展开 / 收起步骤">' + ICONS.chev + '</button>' : '';

    var classes = 'task' + (task.done ? ' done' : '') + (subs.length ? ' expandable' : '') +
      (editor && editor.taskId === task.id ? ' editing' : '');

    var showSubs = expanded[task.id] && (subs.length > 0 || addingSubFor === task.id);

    return '<div class="' + classes + '" data-id="' + task.id + '">' +
      '<button class="check' + (task.done ? ' done' : '') + '" data-act="toggle" title="' + (task.done ? '标记为未完成' : '标记为完成') + '">' +
      (task.done ? ICONS.check : '') + '</button>' +
      '<div class="body">' +
      '<div class="line1"><span class="t" data-act="' + (subs.length ? 'expand' : 'none') + '">' + esc(task.title) + '</span>' + tagsHtml + '</div>' +
      line2Html +
      imageStripHtml(task) +
      '</div>' + actions + chev + '</div>' +
      (showSubs ? subsHtml(task) : '') +
      editorHtml(task);
  }

  function subsHtml(task) {
    if (!expanded[task.id]) return '';
    var html = '<div class="subs" data-task="' + task.id + '">';
    task.subs.forEach(function (sub) {
      var isEditing = editingSub && editingSub.taskId === task.id && editingSub.subId === sub.id;
      html += '<div class="subtask' + (sub.done ? ' done' : '') + '" data-sub="' + sub.id + '">' +
        '<button class="check' + (sub.done ? ' done' : '') + '" data-act="subtoggle" title="' + (sub.done ? '标记为未完成' : '标记为完成') + '">' +
        (sub.done ? ICONS.subcheck : '') + '</button>' +
        (isEditing
          ? '<input class="sub-edit" id="subEdit" maxlength="200" value="' + esc(sub.title) + '">'
          : '<span class="st" data-act="subedit">' + esc(sub.title) + '</span>') +
        '<button class="subdel" data-act="subdelete" title="删除步骤">' + ICONS.close + '</button>' +
        '</div>';
    });
    if (!state.locked) {
      if (addingSubFor === task.id) {
        html += '<div class="subadd editing">' +
          '<input id="newSub" maxlength="200" placeholder="步骤名称，回车添加">' +
          '<button class="subcollapse" data-act="collapsesubs" title="收起步骤">收起</button>' +
          '</div>';
      } else {
        html += '<div class="subs-foot">' +
          '<button class="subadd" data-act="addsub"><span>添加步骤</span></button>' +
          '<button class="subcollapse" data-act="collapsesubs" title="收起步骤">收起</button>' +
          '</div>';
      }
    }
    html += '</div>';
    return html;
  }

  function editorHtml(task) {
    if (!editor || editor.taskId !== task.id) return '';
    var tagOptions = state.tags.map(function (tag) {
      var on = editor.tags.indexOf(tag.id) >= 0;
      return '<button class="tag-opt tag-' + tag.color + (on ? ' on' : '') + '" data-act="edit-tag" data-tag="' + tag.id + '">' +
        '<span class="d"></span>' + esc(tag.name) + '</button>';
    }).join('');
    return '<div class="task-editor" data-editor="' + task.id + '">' +
      '<input type="text" id="editTitle" maxlength="200" placeholder="待办内容" value="' + esc(editor.title) + '">' +
      '<div class="row"><input type="date" id="editDue" value="' + esc(editor.due || '') + '"><span class="hint">截止日期（可选）</span></div>' +
      (state.tags.length ? '<div class="tag-select">' + tagOptions + '</div>' : '') +
      '<div class="editor-actions">' +
      '<button class="btn ghost" data-act="editor-cancel">取消</button>' +
      '<button class="btn primary" data-act="editor-save">保存</button>' +
      '</div></div>';
  }

  function emptyState(kind) {
    var art = '<svg class="art" viewBox="0 0 96 96" fill="none">' +
      '<rect x="18" y="14" width="60" height="70" rx="12" fill="#F2F7FF" stroke="#DCE8FB" stroke-width="2"/>' +
      '<rect x="34" y="8" width="28" height="13" rx="6" fill="#DCE9FF" stroke="#C9DCFA" stroke-width="2"/>' +
      '<circle cx="48" cy="52" r="17" fill="url(#emptyGrad)"/>' +
      '<path d="M40 52l6 6 12-13" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M30 78h36" stroke="#DCE8FB" stroke-width="3" stroke-linecap="round"/>' +
      '<defs><linearGradient id="emptyGrad" x1="34" y1="36" x2="63" y2="69" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#60A5FA"/><stop offset="1" stop-color="#2563EB"/></linearGradient></defs></svg>';

    if (kind === 'filter') {
      return '<div class="empty">' + art +
        '<h2>这个标签下还没有待办</h2>' +
        '<p>换个标签看看，或者在编辑待办时给它加上这个标签。</p>' +
        '<button data-act="show-all">查看全部待办</button></div>';
    }

    if (state.locked) {
      var unlockHint = hotkeyLabel ? ('或按 ' + esc(hotkeyLabel) + ' 解锁') : '或点右上角解锁';
      return '<div class="empty">' + art +
        '<h2>还没有待办</h2>' +
        '<p>点击右上角「解锁编辑」，' + unlockHint + '后，在上方输入框添加第一件事。</p>' +
        '<button data-act="unlock">解锁开始使用</button></div>';
    }

    return '<div class="empty">' + art +
      '<h2>还没有待办</h2>' +
      '<p>在上方输入框写下第一件事，按回车保存。之后可以添加步骤、打标签、设截止日期。</p>' +
      '<button data-act="focus-add">添加第一条待办</button></div>';
  }

  function archivedEmptyState() {
    return '<div class="empty">' +
      '<svg class="art" viewBox="0 0 96 96" fill="none">' +
      '<rect x="18" y="14" width="60" height="70" rx="12" fill="#F2F7FF" stroke="#DCE8FB" stroke-width="2"/>' +
      '<rect x="34" y="8" width="28" height="13" rx="6" fill="#DCE9FF" stroke="#C9DCFA" stroke-width="2"/>' +
      '<path d="M32 48h32M32 58h22M32 68h14" stroke="#C9DCFA" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="64" cy="62" r="13" fill="url(#emptyGrad)"/>' +
      '<path d="M58 62l4 4 8-9" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<defs><linearGradient id="emptyGrad" x1="34" y1="36" x2="63" y2="69" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#60A5FA"/><stop offset="1" stop-color="#2563EB"/></linearGradient></defs></svg>' +
      '<h2>待办都归档了</h2>' +
      '<p>已完成的待办移入了「回顾」，可以按天、按月查看，也可以在那里恢复。</p>' +
      '<button data-act="history">打开回顾</button></div>';
  }

  /* ---------------- operations ---------------- */

  function addTask() {
    if (state.locked) return;
    var title = els.newTask.value.trim();
    var images = pendingNewImages.slice();
    if (!title && !images.length) return;
    if (!title) title = '图片待办';
    var tagIds = state.addTag ? [state.addTag] : [];
    state.tasks.unshift({
      id: uid(),
      title: title.slice(0, 200),
      done: false,
      tags: tagIds,
      subs: [],
      images: images,
      due: '',
      createdAt: Date.now()
    });
    els.newTask.value = '';
    pendingNewImages = [];
    renderAddImages();
    if (state.filter !== 'all' && tagIds.indexOf(state.filter) < 0) {
      state.filter = 'all';
    }
    save();
    renderAll();
    els.list.scrollTop = 0;
    els.newTask.focus();
  }

  function toggleTask(id) {
    var task = taskById(id);
    if (!task) return;
    task.done = !task.done;
    task.doneAt = task.done ? Date.now() : 0;
    save();
    renderAll();
  }

  function toggleSub(taskId, subId) {
    var task = taskById(taskId);
    if (!task) return;
    for (var i = 0; i < task.subs.length; i++) {
      if (task.subs[i].id === subId) {
        task.subs[i].done = !task.subs[i].done;
        save();
        renderList();
        return;
      }
    }
  }

  function toggleExpand(id) {
    if (expanded[id]) delete expanded[id];
    else expanded[id] = true;
    renderList();
  }

  function deleteTask(id) {
    if (state.locked) return;
    var index = -1;
    for (var i = 0; i < state.tasks.length; i++) {
      if (state.tasks[i].id === id) { index = i; break; }
    }
    if (index < 0) return;
    var snapshot = JSON.parse(JSON.stringify(state.tasks[index]));
    state.tasks.splice(index, 1);
    if (editor && editor.taskId === id) editor = null;
    save();
    renderAll();
    showToast('已删除「' + clip(snapshot.title, 14) + '」', '撤销', function () {
      state.tasks.splice(Math.min(index, state.tasks.length), 0, snapshot);
      save();
      renderAll();
    });
  }

  function archiveCompleted() {
    if (state.locked) return;
    var count = 0;
    state.tasks.forEach(function (task) {
      if (task.done && !task.archived) {
        task.archived = true;
        count++;
      }
    });
    if (!count) return;
    save();
    renderAll();
    showToast('已归档 ' + count + ' 条 · 可在「回顾」中查看');
  }

  function addSub(title) {
    var task = taskById(addingSubFor);
    if (!task) return;
    var clean = (title || '').trim();
    if (!clean) return;
    task.subs.push({ id: uid(), title: clean.slice(0, 200), done: false });
    expanded[task.id] = true;
    save();
    renderList();
    addingSubFor = task.id;
    focusElement('newSub');
  }

  function startSubEdit(taskId, subId) {
    if (state.locked) return;
    editingSub = { taskId: taskId, subId: subId };
    renderList();
    var input = $('subEdit');
    if (input) {
      input.focus();
      input.select();
    }
  }

  function commitSubEdit(value) {
    if (!editingSub) return;
    var current = editingSub;
    editingSub = null;
    var task = taskById(current.taskId);
    if (task) {
      for (var i = 0; i < task.subs.length; i++) {
        if (task.subs[i].id === current.subId) {
          var clean = (value || '').trim();
          if (clean) task.subs[i].title = clean.slice(0, 200);
          break;
        }
      }
    }
    save();
    renderList();
  }

  function deleteSub(taskId, subId) {
    if (state.locked) return;
    var task = taskById(taskId);
    if (!task) return;
    task.subs = task.subs.filter(function (sub) { return sub.id !== subId; });
    save();
    renderList();
  }

  function openEditor(id) {
    if (state.locked) return;
    var task = taskById(id);
    if (!task) return;
    editor = {
      taskId: id,
      title: task.title,
      due: task.due || '',
      tags: task.tags.slice()
    };
    closePopover();
    renderList();
    var input = $('editTitle');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
    var editorEl = document.querySelector('.task-editor');
    if (editorEl) editorEl.scrollIntoView({ block: 'nearest' });
  }

  function toggleEditorTag(tagId) {
    if (!editor) return;
    var index = editor.tags.indexOf(tagId);
    if (index >= 0) editor.tags.splice(index, 1);
    else editor.tags.push(tagId);
    renderList();
    if (editor) {
      var input = $('editTitle');
      if (input && document.activeElement && document.activeElement.tagName === 'BODY') {
        input.focus();
      }
    }
  }

  function saveEditor() {
    if (!editor) return;
    var title = (editor.title || '').trim();
    if (!title) {
      editor = null;
      renderList();
      return;
    }
    var task = taskById(editor.taskId);
    if (task) {
      task.title = title.slice(0, 200);
      task.due = /^\d{4}-\d{2}-\d{2}$/.test(editor.due || '') ? editor.due : '';
      task.tags = editor.tags.slice();
    }
    editor = null;
    save();
    renderAll();
  }

  function setFilter(id) {
    state.filter = id;
    if (id !== 'all') state.addTag = id;
    save();
    renderAll();
  }

  function toggleLock() {
    state.locked = !state.locked;
    monTwEditor = null;
    monPrjEditor = null;
    editor = null;
    editingSub = null;
    addingSubFor = null;
    closePopover();
    save();
    renderAll();
    if (!state.locked) {
      setTimeout(function () { els.newTask.focus(); }, 80);
    } else {
      try { document.activeElement.blur(); } catch (err) { }
    }
  }

  /* ---------------- history ---------------- */

  function openHistory() {
    var now = new Date();
    if (histYear === null) {
      histYear = now.getFullYear();
      histMonth = now.getMonth();
    }
    histTab = 'calendar';
    histDay = now.getDate();
    selectDefaultHistDay();
    historyOpen = true;
    document.body.classList.add('history-open');
    els.history.classList.add('open');
    els.history.setAttribute('aria-hidden', 'false');
    closePopover();
    renderHistory();
  }

  function closeHistory() {
    historyOpen = false;
    document.body.classList.remove('history-open');
    els.history.classList.remove('open');
    els.history.setAttribute('aria-hidden', 'true');
  }

  function tasksInHistMonth() {
    return state.tasks.filter(function (task) {
      var date = new Date(task.createdAt);
      return date.getFullYear() === histYear && date.getMonth() === histMonth;
    });
  }

  function startOfWeek(date) {
    var d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    var offset = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - offset);
    return d;
  }

  function ensureWeekStart() {
    if (!histWeekStart) histWeekStart = startOfWeek(new Date());
  }

  function tasksInHistWeek() {
    ensureWeekStart();
    var end = new Date(histWeekStart);
    end.setDate(end.getDate() + 7);
    return state.tasks.filter(function (task) {
      var date = new Date(task.createdAt);
      return date >= histWeekStart && date < end;
    });
  }

  function weekRangeLabel() {
    ensureWeekStart();
    var end = new Date(histWeekStart);
    end.setDate(end.getDate() + 6);
    return (histWeekStart.getMonth() + 1) + '.' + histWeekStart.getDate() +
      ' - ' + (end.getMonth() + 1) + '.' + end.getDate();
  }

  function changeHistWeek(delta) {
    ensureWeekStart();
    var base = new Date(histWeekStart);
    base.setDate(base.getDate() + delta * 7);
    if (base > startOfWeek(new Date())) return;
    histWeekStart = base;
    renderHistory();
  }

  function selectDefaultHistDay() {
    var now = new Date();
    if (histYear === now.getFullYear() && histMonth === now.getMonth()) {
      histDay = now.getDate();
      return;
    }
    var tasks = tasksInHistMonth();
    if (!tasks.length) {
      histDay = 1;
      return;
    }
    var latest = 0;
    tasks.forEach(function (task) {
      if (task.createdAt > latest) latest = task.createdAt;
    });
    histDay = latest ? new Date(latest).getDate() : 1;
  }

  function changeHistMonth(delta) {
    var base = new Date(histYear, histMonth + delta, 1);
    var now = new Date();
    if (base.getFullYear() > now.getFullYear() ||
      (base.getFullYear() === now.getFullYear() && base.getMonth() > now.getMonth())) return;
    histYear = base.getFullYear();
    histMonth = base.getMonth();
    selectDefaultHistDay();
    renderHistory();
  }

  function gotoHistToday() {
    var now = new Date();
    if (histTab === 'week') {
      histWeekStart = startOfWeek(now);
    } else {
      histYear = now.getFullYear();
      histMonth = now.getMonth();
      histDay = now.getDate();
    }
    renderHistory();
  }

  function histTabsHtml() {
    var html = '<button data-htab="calendar">月历</button>';
    if (state.weekReview) html += '<button data-htab="week">周总结</button>';
    html += '<button data-htab="summary">月度总结</button>';
    return html;
  }

  function renderHistory() {
    if (!historyOpen) return;
    if (histTab === 'week' && !state.weekReview) histTab = 'calendar';
    var now = new Date();
    var isWeek = histTab === 'week';
    var tasks = isWeek ? tasksInHistWeek() : tasksInHistMonth();
    var archivedCount = tasks.filter(function (task) { return task.archived; }).length;

    els.histTabs.innerHTML = histTabsHtml();
    var tabs = els.histTabs.querySelectorAll('[data-htab]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle('on', tabs[i].getAttribute('data-htab') === histTab);
    }

    if (isWeek) {
      els.histMonthLabel.textContent = weekRangeLabel();
      els.histNext.classList.toggle('disabled', histWeekStart >= startOfWeek(now));
      els.histToday.textContent = '本周';
      els.histSub.textContent = tasks.length
        ? (histWeekStart.getFullYear() + ' 年 · ' + tasks.length + ' 条记录' +
          (archivedCount ? ' · 含归档 ' + archivedCount + ' 条' : ''))
        : '按时间查看每周填写过的待办';
    } else {
      els.histMonthLabel.textContent = histYear + ' 年 ' + (histMonth + 1) + ' 月';
      els.histNext.classList.toggle('disabled', histYear === now.getFullYear() && histMonth === now.getMonth());
      els.histToday.textContent = '本月';
      els.histSub.textContent = tasks.length
        ? ((histMonth + 1) + ' 月 ' + tasks.length + ' 条记录' +
          (archivedCount ? ' · 含归档 ' + archivedCount + ' 条' : '') +
          ' · 点击日期查看')
        : '按时间查看每天填写过的待办';
    }

    els.histBody.innerHTML = isWeek
      ? histWeekHtml()
      : (histTab === 'calendar' ? histCalendarHtml() : histSummaryHtml());
  }

  function histCalendarHtml() {
    var first = new Date(histYear, histMonth, 1);
    var lead = (first.getDay() + 6) % 7;
    var days = new Date(histYear, histMonth + 1, 0).getDate();
    var now = new Date();
    var counts = {};
    tasksInHistMonth().forEach(function (task) {
      var day = new Date(task.createdAt).getDate();
      if (!counts[day]) counts[day] = { total: 0, done: 0 };
      counts[day].total++;
      if (task.done) counts[day].done++;
    });

    var html = '<div class="hist-calendar">';
    html += '<div class="cal-week">' +
      ['一', '二', '三', '四', '五', '六', '日'].map(function (d) { return '<span>' + d + '</span>'; }).join('') +
      '</div>';
    html += '<div class="cal-grid">';
    for (var i = 0; i < lead; i++) html += '<div class="cal-cell blank"></div>';
    for (var dayNum = 1; dayNum <= days; dayNum++) {
      var classes = 'cal-cell';
      if (dayNum === histDay) classes += ' sel';
      if (histYear === now.getFullYear() && histMonth === now.getMonth() && dayNum === now.getDate()) classes += ' today';
      var entry = counts[dayNum];
      var count = entry ? entry.total : 0;
      if (count && count === entry.done) classes += ' all';
      html += '<button class="' + classes + '" data-day="' + dayNum + '">' +
        '<span class="dnum">' + dayNum + '</span>' +
        (count ? '<span class="dcnt">' + count + '</span>' : '') +
        '</button>';
    }
    var filled = lead + days;
    var trailing = (7 - (filled % 7)) % 7;
    for (var j = 0; j < trailing; j++) html += '<div class="cal-cell blank"></div>';
    html += '</div>';
    html += '<div class="day-pane">' + histDayHtml() + '</div>';
    html += '</div>';
    return html;
  }

  function histDayHtml() {
    var key = histYear + '-' + pad2(histMonth + 1) + '-' + pad2(histDay);
    var created = state.tasks.filter(function (task) {
      var date = new Date(task.createdAt);
      return date.getFullYear() === histYear && date.getMonth() === histMonth && date.getDate() === histDay;
    });
    created.sort(function (a, b) { return a.createdAt - b.createdAt; });
    var createdIds = {};
    created.forEach(function (task) { createdIds[task.id] = true; });
    var due = state.tasks.filter(function (task) {
      return task.due === key && !createdIds[task.id];
    });
    due.sort(function (a, b) {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return a.createdAt - b.createdAt;
    });

    var date = new Date(histYear, histMonth, histDay);
    var html = '<div class="day-head"><b>' + (histMonth + 1) + ' 月 ' + histDay + ' 日 · ' + WEEK[date.getDay()] + '</b>' +
      '<span>新增 ' + created.length + ' 条' + (due.length ? ' · 截止 ' + due.length + ' 条' : '') + '</span></div>';
    if (!created.length && !due.length) {
      html += '<div class="h-empty">这一天还没有记录<br>换个日期看看吧</div>';
    }
    if (created.length) {
      html += '<div class="day-sec">当天新增</div>' + created.map(function (task) { return historyTaskHtml(task); }).join('');
    }
    if (due.length) {
      html += '<div class="day-sec">当天截止</div>' + due.map(function (task) { return historyTaskHtml(task, true); }).join('');
    }
    return html;
  }

  function historyTaskHtml(task, asDue) {
    var tagsHtml = '';
    task.tags.forEach(function (id) {
      var tag = tagById(id);
      if (tag) tagsHtml += '<span class="tag tag-' + tag.color + '"><span class="d"></span>' + esc(tag.name) + '</span>';
    });
    var doneSubs = 0;
    task.subs.forEach(function (sub) { if (sub.done) doneSubs++; });
    var meta = [];
    if (task.subs.length) meta.push('步骤 ' + doneSubs + '/' + task.subs.length);
    if (task.images && task.images.length) meta.push('图片 ' + task.images.length);
    if (task.archived) meta.push('已归档');
    if (!asDue && task.due) meta.push('截止 ' + dueLabel(task.due));
    var metaHtml = meta.map(function (item) {
      return '<span' + (item === '已归档' ? ' class="archived"' : '') + '>' + esc(item) + '</span>';
    }).join('');

    var timeHtml = '<div class="h-time">' +
      '<span class="t-add">添加于 ' + fullTimeLabel(task.createdAt) + '</span>' +
      (task.done
        ? '<span class="t-done">完成于 ' + (task.doneAt ? fullTimeLabel(task.doneAt) : '时间未记录') + '</span>'
        : '<span class="t-pending">未完成</span>') +
      '</div>';

    return '<div class="h-task' + (task.done ? ' done' : '') + '" data-id="' + task.id + '">' +
      '<span class="mini-check' + (task.done ? ' done' : '') + '">' + (task.done ? ICONS.subcheck : '') + '</span>' +
      '<div class="h-body">' +
      '<div class="h-line1"><span class="h-title">' + esc(task.title) + '</span>' + tagsHtml + '</div>' +
      (metaHtml ? '<div class="h-meta">' + metaHtml + '</div>' : '') +
      timeHtml +
      '</div>' +
      (task.archived && !state.locked ? '<button class="h-restore" data-restore="' + task.id + '">恢复</button>' : '') +
      '</div>';
  }

  function statCard(label, value, className) {
    return '<div class="stat ' + (className || '') + '"><span>' + label + '</span><b>' + value + '</b></div>';
  }

  function histSummaryHtml() {
    return summaryHtml(tasksInHistMonth(), 'month');
  }

  function histWeekHtml() {
    return summaryHtml(tasksInHistWeek(), 'week');
  }

  function summaryHtml(tasks, mode) {
    var isWeek = mode === 'week';
    if (!tasks.length) {
      return '<div class="hist-summary"><div class="h-empty">' +
        (isWeek ? '这一周还没有填写过待办<br>换个星期看看' : '这个月还没有填写过待办<br>切到「月历」或上个月看看') +
        '</div></div>';
    }
    var total = tasks.length;
    var done = tasks.filter(function (task) { return task.done; }).length;
    var rate = Math.round((done / total) * 100);
    var activeDays = {};
    tasks.forEach(function (task) { activeDays[dateKeyFromTs(task.createdAt)] = true; });

    var html = '<div class="hist-summary">';
    html += '<div class="sum-stats">' +
      statCard('新增待办', total) +
      statCard('已完成', done) +
      statCard('完成率', rate + '%', 'hl') +
      statCard('活跃天数', Object.keys(activeDays).length) +
      '</div>';

    var tagCounts = [];
    state.tags.forEach(function (tag) {
      var count = 0;
      tasks.forEach(function (task) { if (task.tags.indexOf(tag.id) >= 0) count++; });
      if (count) tagCounts.push({ tag: tag, count: count });
    });
    tagCounts.sort(function (a, b) { return b.count - a.count; });
    var tagRows = '';
    tagCounts.forEach(function (item) {
      var pct = Math.round((item.count / total) * 100);
      tagRows += '<div class="tag-row"><span class="tag-name">' + esc(item.tag.name) + '</span>' +
        '<div class="tbar"><i style="width:' + pct + '%;background:' + (TAG_COLORS[item.tag.color] || '#2563EB') + '"></i></div>' +
        '<span class="cnt">' + item.count + '</span></div>';
    });
    var untagged = tasks.filter(function (task) { return !task.tags.length; }).length;
    if (untagged) {
      tagRows += '<div class="tag-row"><span class="tag-name">无标签</span>' +
        '<div class="tbar"><i style="width:' + Math.round((untagged / total) * 100) + '%;background:#C0CEDF"></i></div>' +
        '<span class="cnt">' + untagged + '</span></div>';
    }
    html += '<div class="sum-sec"><div class="sum-sec-title">标签分布</div>' +
      (tagRows || '<div class="h-empty">' + (isWeek ? '本周' : '本月') + '没有使用标签</div>') + '</div>';

    var groups = {};
    tasks.forEach(function (task) {
      var key = dateKeyFromTs(task.createdAt);
      if (!groups[key]) groups[key] = [];
      groups[key].push(task);
    });
    var keys = Object.keys(groups).sort().reverse();
    html += '<div class="sum-sec"><div class="sum-sec-title">每日填写 ' +
      '<button class="copy-btn" data-copy="' + mode + '">复制总结</button></div>';
    keys.forEach(function (key) {
      var list = groups[key];
      var listDone = list.filter(function (task) { return task.done; }).length;
      var date = new Date(list[0].createdAt);
      html += '<div class="sum-day"><b>' + (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日 · ' + WEEK[date.getDay()] + '</b>' +
        '<span>' + list.length + ' 条 · 完成 ' + listDone + '</span><span class="ln"></span></div>';
      list.sort(function (a, b) { return a.createdAt - b.createdAt; });
      list.forEach(function (task) { html += historyTaskHtml(task); });
    });
    html += '</div></div>';
    return html;
  }

  function weekTitleText() {
    ensureWeekStart();
    var end = new Date(histWeekStart);
    end.setDate(end.getDate() + 6);
    return histWeekStart.getFullYear() + ' 年 ' +
      (histWeekStart.getMonth() + 1) + ' 月 ' + histWeekStart.getDate() + ' 日 - ' +
      (end.getMonth() + 1) + ' 月 ' + end.getDate() + ' 日';
  }

  function summaryText(tasks, mode) {
    if (!tasks.length) return '';
    var isWeek = mode === 'week';
    var total = tasks.length;
    var done = tasks.filter(function (task) { return task.done; }).length;
    var rate = Math.round((done / total) * 100);
    var activeDays = {};
    tasks.forEach(function (task) { activeDays[dateKeyFromTs(task.createdAt)] = true; });
    var title = isWeek
      ? (weekTitleText() + ' 周总结')
      : (histYear + ' 年 ' + (histMonth + 1) + ' 月待办回顾');
    var lines = [
      title,
      '新增 ' + total + ' 条 · 完成 ' + done + ' 条 · 完成率 ' + rate + '% · 活跃 ' + Object.keys(activeDays).length + ' 天'
    ];

    var tagParts = [];
    state.tags.forEach(function (tag) {
      var count = 0;
      tasks.forEach(function (task) { if (task.tags.indexOf(tag.id) >= 0) count++; });
      if (count) tagParts.push(tag.name + ' ' + count);
    });
    var untagged = tasks.filter(function (task) { return !task.tags.length; }).length;
    if (untagged) tagParts.push('无标签 ' + untagged);
    if (tagParts.length) lines.push('标签：' + tagParts.join(' · '));
    lines.push('');

    var groups = {};
    tasks.forEach(function (task) {
      var key = dateKeyFromTs(task.createdAt);
      if (!groups[key]) groups[key] = [];
      groups[key].push(task);
    });
    Object.keys(groups).sort().reverse().forEach(function (key) {
      var list = groups[key];
      var listDone = list.filter(function (task) { return task.done; }).length;
      var date = new Date(list[0].createdAt);
      lines.push('【' + (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日 · ' + WEEK[date.getDay()] + '】' +
        list.length + ' 条 / 完成 ' + listDone);
      list.sort(function (a, b) { return a.createdAt - b.createdAt; });
      list.forEach(function (task) {
        var tagNames = task.tags.map(function (id) {
          var tag = tagById(id);
          return tag ? '#' + tag.name : '';
        }).filter(Boolean);
        lines.push((task.done ? '✓ ' : '○ ') + task.title +
          (tagNames.length ? '  ' + tagNames.join(' ') : '') +
          (task.archived ? '  (已归档)' : ''));
      });
      lines.push('');
    });
    return lines.join('\n');
  }

  function histSummaryText() {
    return summaryText(tasksInHistMonth(), 'month');
  }

  function histWeekSummaryText() {
    return summaryText(tasksInHistWeek(), 'week');
  }

  function copyHistorySummary(mode) {
    var isWeek = mode === 'week';
    var text = isWeek ? histWeekSummaryText() : histSummaryText();
    if (!text) {
      showToast(isWeek ? '本周还没有记录' : '本月还没有记录');
      return;
    }
    var done = function () { showToast(isWeek ? '已复制本周总结' : '已复制本月总结'); };
    var fail = function () { showToast('复制失败，请改用导出数据'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        if (legacyCopy(text)) done(); else fail();
      });
    } else if (legacyCopy(text)) {
      done();
    } else {
      fail();
    }
  }

  function legacyCopy(text) {
    try {
      var area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.focus();
      area.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch (err) {
      return false;
    }
  }

  function restoreHistoryTask(id) {
    if (state.locked) {
      showToast('请先解锁编辑，再恢复归档待办');
      return;
    }
    var task = taskById(id);
    if (!task || !task.archived) return;
    task.archived = false;
    save();
    renderAll();
    showToast('已恢复到待办列表');
  }

  function onHistoryClick(event) {
    var day = event.target.closest('[data-day]');
    if (day) {
      histDay = parseInt(day.getAttribute('data-day'), 10);
      renderHistory();
      return;
    }
    var restore = event.target.closest('[data-restore]');
    if (restore) {
      restoreHistoryTask(restore.getAttribute('data-restore'));
      return;
    }
    var copy = event.target.closest('[data-copy]');
    if (copy) {
      copyHistorySummary(copy.getAttribute('data-copy') || 'month');
    }
  }

  /* ---------------- tag manager ---------------- */

  function addTagPickerHtml() {
    var options = '<button class="pop-opt' + (!state.addTag ? ' on' : '') + '" data-pick-tag="">' +
      '<span class="pop-dot" style="background:#C0CEDF"></span>无标签</button>';
    state.tags.forEach(function (tag) {
      options += '<button class="pop-opt' + (state.addTag === tag.id ? ' on' : '') + '" data-pick-tag="' + tag.id + '">' +
        '<span class="pop-dot ' + tag.color + '"></span>' + esc(tag.name) + '</button>';
    });
    return '<div class="pop-head">新建待办的标签</div>' + options +
      '<p class="pop-hint">稍后也可以在编辑待办时单独修改标签与日期。</p>';
  }

  function openTagManager() {
    var anchor = els.manageTagsBtn;
    if (!anchor) return;
    popoverAnchor = anchor;
    openPopover(tagManagerHtml(), anchor);
    setTimeout(function () {
      var input = $('newTagName');
      if (input) input.focus();
    }, 30);
  }

  function tagManagerHtml() {
    var rows = '';
    if (state.tags.length) {
      state.tags.forEach(function (tag) {
        rows += '<div class="pop-tag">' +
          '<span class="pop-dot ' + tag.color + '"></span>' +
          '<input value="' + esc(tag.name) + '" data-tag-name="' + tag.id + '" maxlength="20" spellcheck="false">' +
          '<button class="pop-del" data-tag-del="' + tag.id + '" title="删除标签">' + ICONS.close + '</button>' +
          '</div>';
      });
    } else {
      rows = '<p class="pop-hint">还没有标签，先创建一个吧。</p>';
    }
    return '<div class="pop-head">管理标签</div>' + rows +
      '<div class="pop-add"><input id="newTagName" maxlength="20" placeholder="新标签名称" spellcheck="false">' +
      '<button data-create-tag="1" title="添加标签">' + ICONS.plus + '</button></div>' +
      '<p class="pop-hint">删除标签只会移除标记，不会删除待办。</p>';
  }

  function createTag() {
    var input = $('newTagName');
    if (!input) return;
    var name = input.value.trim();
    if (!name) return;
    var exists = state.tags.some(function (tag) { return tag.name === name; });
    if (exists) {
      showToast('标签「' + name + '」已存在');
      return;
    }
    var color = COLORS[state.tags.length % COLORS.length];
    state.tags.push({ id: uid(), name: name.slice(0, 20), color: color });
    save();
    renderAll();
    reopenTagManager();
    var next = $('newTagName');
    if (next) next.focus();
  }

  function deleteTag(id) {
    var tag = tagById(id);
    if (!tag) return;
    state.tags = state.tags.filter(function (item) { return item.id !== id; });
    state.tasks.forEach(function (task) {
      task.tags = task.tags.filter(function (tagId) { return tagId !== id; });
    });
    if (state.filter === id) state.filter = 'all';
    if (state.addTag === id) state.addTag = state.tags[0] ? state.tags[0].id : null;
    if (editor) editor.tags = editor.tags.filter(function (tagId) { return tagId !== id; });
    save();
    renderAll();
    reopenTagManager();
  }

  function renameTag(id, name) {
    var tag = tagById(id);
    if (!tag) return;
    var clean = (name || '').trim();
    if (!clean) {
      reopenTagManager();
      return;
    }
    if (clean === tag.name) return;
    var duplicate = state.tags.some(function (item) { return item.id !== id && item.name === clean; });
    if (duplicate) {
      showToast('标签「' + clean + '」已存在');
      reopenTagManager();
      return;
    }
    tag.name = clean.slice(0, 20);
    save();
    renderAll();
  }

  function reopenTagManager() {
    var anchor = els.manageTagsBtn;
    if (!anchor) { closePopover(); return; }
    popoverAnchor = anchor;
    openPopover(tagManagerHtml(), anchor);
  }

  function onPopoverClick(event) {
    var pick = event.target.closest('[data-pick-tag]');
    if (pick) {
      var id = pick.getAttribute('data-pick-tag');
      state.addTag = id || null;
      save();
      renderAddTag();
      closePopover();
      els.newTask.focus();
      return;
    }
    var del = event.target.closest('[data-tag-del]');
    if (del) {
      deleteTag(del.getAttribute('data-tag-del'));
      return;
    }
    if (event.target.closest('[data-create-tag]')) {
      createTag();
    }
  }

  function onPopoverChange(event) {
    if (event.target.hasAttribute('data-tag-name')) {
      renameTag(event.target.getAttribute('data-tag-name'), event.target.value);
    }
  }

  function onPopoverKeyDown(event) {
    if (event.target.id === 'newTagName' && event.key === 'Enter') {
      event.preventDefault();
      createTag();
    } else if (event.key === 'Escape') {
      closePopover();
    }
  }

  /* ---------------- popover ---------------- */

  function isPopoverOpen() {
    return els.popover.classList.contains('show');
  }

  function openPopover(html, anchor) {
    els.popover.innerHTML = html;
    els.popover.classList.add('show');
    var rect = anchor.getBoundingClientRect();
    var width = els.popover.offsetWidth;
    var height = els.popover.offsetHeight;
    var left = rect.left;
    if (left + width > window.innerWidth - 8) left = window.innerWidth - 8 - width;
    if (left < 8) left = 8;
    var top = rect.bottom + 6;
    if (top + height > window.innerHeight - 8) top = Math.max(8, rect.top - height - 6);
    els.popover.style.left = left + 'px';
    els.popover.style.top = top + 'px';
  }

  function closePopover() {
    els.popover.classList.remove('show');
    els.popover.innerHTML = '';
    popoverAnchor = null;
  }

  /* ---------------- toast ---------------- */

  function showToast(message, actionText, action) {
    els.toast.innerHTML = '';
    var span = document.createElement('span');
    span.textContent = message;
    els.toast.appendChild(span);
    if (actionText && action) {
      var button = document.createElement('button');
      button.textContent = actionText;
      button.addEventListener('click', function () {
        hideToast();
        action();
      });
      els.toast.appendChild(button);
    }
    els.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 4500);
  }

  function hideToast() {
    els.toast.classList.remove('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = null;
  }

  function clip(text, length) {
    if (!text) return '';
    return text.length > length ? text.slice(0, length) + '…' : text;
  }

  function focusElement(id) {
    setTimeout(function () {
      var el = $(id);
      if (el) el.focus();
    }, 20);
  }

  /* ---------------- monitors: twitter output & project days ---------------- */

  function defaultTwitterMonitor() {
    return {
      collapsed: false,
      lastDate: todayIso(),
      items: DEFAULT_TWITTER_ITEMS.map(function (it) {
        return { id: it.id, label: it.label, count: 0, target: it.target };
      }),
      history: {}
    };
  }

  function defaultProjectMonitor() {
    return {
      collapsed: false,
      items: []
    };
  }

  function sanitizeTwitterItem(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.label !== 'string') return null;
    var label = raw.label.trim().slice(0, 24);
    if (!label) return null;
    var count = typeof raw.count === 'number' && isFinite(raw.count) ? Math.max(0, Math.floor(raw.count)) : 0;
    var target = typeof raw.target === 'number' && isFinite(raw.target) ? Math.max(1, Math.min(9999, Math.floor(raw.target))) : 1;
    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 40) : uid(),
      label: label,
      count: count,
      target: target
    };
  }

  function pruneTwitterHistory(historyObj) {
    var clean = {};
    if (!historyObj || typeof historyObj !== 'object') return clean;
    var keys = Object.keys(historyObj).filter(function (k) {
      return isValidIsoDate(k) && Array.isArray(historyObj[k]);
    });
    keys.sort();
    if (keys.length > 90) {
      keys = keys.slice(keys.length - 90);
    }
    keys.forEach(function (k) {
      var list = [];
      historyObj[k].forEach(function (entry) {
        var sanitized = sanitizeTwitterItem(entry);
        if (sanitized && list.length < 30) list.push(sanitized);
      });
      clean[k] = list;
    });
    return clean;
  }

  function normalizeTwitterMonitor(raw) {
    var base = defaultTwitterMonitor();
    if (!raw || typeof raw !== 'object') return base;
    base.collapsed = raw.collapsed === true;
    base.lastDate = isValidIsoDate(raw.lastDate) ? raw.lastDate : todayIso();
    if (Array.isArray(raw.items)) {
      var items = [];
      var seen = {};
      raw.items.forEach(function (entry) {
        if (items.length >= 20) return;
        var sanitized = sanitizeTwitterItem(entry);
        if (!sanitized) return;
        if (seen[sanitized.id]) sanitized.id = uid();
        seen[sanitized.id] = true;
        items.push(sanitized);
      });
      base.items = items;
    }
    base.history = pruneTwitterHistory(raw.history);
    return base;
  }

  function normalizeProjectMonitor(raw) {
    var base = defaultProjectMonitor();
    if (!raw || typeof raw !== 'object') return base;
    base.collapsed = raw.collapsed === true;
    if (Array.isArray(raw.items)) {
      var items = [];
      var seen = {};
      var today = todayIso();
      raw.items.forEach(function (entry) {
        if (items.length >= 50) return;
        if (!entry || typeof entry !== 'object' || typeof entry.name !== 'string') return;
        var name = entry.name.trim().slice(0, 40);
        if (!name) return;
        var id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim().slice(0, 40) : uid();
        if (seen[id]) id = uid();
        seen[id] = true;
        var startDate = isValidIsoDate(entry.startDate) ? entry.startDate : today;
        var status = entry.status === 'paused' ? 'paused' : 'active';
        var pausedDays = null;
        if (status === 'paused') {
          if (typeof entry.pausedDays === 'number' && isFinite(entry.pausedDays) && entry.pausedDays >= 0) {
            pausedDays = Math.floor(entry.pausedDays);
          } else {
            var d = diffDays(today, startDate);
            pausedDays = d < 0 ? 0 : (d + 1);
          }
        }
        items.push({
          id: id,
          name: name,
          startDate: startDate,
          status: status,
          pausedDays: pausedDays
        });
      });
      base.items = items;
    }
    return base;
  }

  function syncDailyRollover() {
    if (!state || !state.twitterMonitor) return false;
    var tw = state.twitterMonitor;
    var today = todayIso();
    if (!isValidIsoDate(tw.lastDate)) {
      tw.lastDate = today;
      return true;
    }
    if (tw.lastDate >= today) {
      return false;
    }
    if (!tw.history || typeof tw.history !== 'object') {
      tw.history = {};
    }
    tw.history[tw.lastDate] = tw.items.map(function (it) {
      return {
        id: it.id,
        label: it.label,
        count: it.count,
        target: it.target
      };
    });
    tw.history = pruneTwitterHistory(tw.history);
    tw.items.forEach(function (it) {
      it.count = 0;
    });
    tw.lastDate = today;
    return true;
  }

  function calcProjectDays(proj, today) {
    if (!proj) return 0;
    if (proj.status === 'paused') {
      return (typeof proj.pausedDays === 'number' && isFinite(proj.pausedDays) && proj.pausedDays >= 0)
        ? Math.floor(proj.pausedDays)
        : 0;
    }
    var d = diffDays(today || todayIso(), proj.startDate);
    return d < 0 ? 0 : (d + 1);
  }

  function isMonitorEditingActive() {
    if (!els.monitorsPanel) return false;
    var active = document.activeElement;
    return !!(active && els.monitorsPanel.contains(active) && active.tagName === 'INPUT');
  }

  function checkDateTick() {
    var nowDate = todayIso();
    var rolled = syncDailyRollover();
    if (!rolled && nowDate === lastObservedDate) {
      return;
    }
    lastObservedDate = nowDate;
    if (rolled) {
      save();
    }
    renderHeader();
    if (!isMonitorEditingActive()) {
      renderMonitors();
    }
    if (historyOpen) {
      renderHistory();
    }
  }

  function startRolloverWatcher() {
    if (rolloverTimer) clearInterval(rolloverTimer);
    rolloverTimer = setInterval(checkDateTick, 60000);
  }

  function twitterItemById(id) {
    var items = state.twitterMonitor ? state.twitterMonitor.items : [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  function projectItemById(id) {
    var items = state.projectMonitor ? state.projectMonitor.items : [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  function renderMonitors() {
    if (!els.monitorsPanel) return;
    var prevBody = els.monitorsPanel.querySelector('.bt-mon-body');
    var prevScrollTop = prevBody ? prevBody.scrollTop : 0;
    var tw = state.twitterMonitor || defaultTwitterMonitor();
    var prj = state.projectMonitor || defaultProjectMonitor();
    var today = todayIso();

    els.monitorsPanel.classList.toggle('is-collapsed', !!state.monitorsCollapsed);

    var twDoneCount = 0;
    tw.items.forEach(function (it) {
      if (it.count >= it.target) twDoneCount++;
    });
    var allTwDone = tw.items.length > 0 && twDoneCount === tw.items.length;

    var summaryParts = [];
    if (tw.items.length > 0) {
      var firstParts = [];
      for (var s = 0; s < tw.items.length && s < 2; s++) {
        firstParts.push(esc(tw.items[s].label) + ' ' + tw.items[s].count + '/' + tw.items[s].target);
      }
      if (tw.items.length > 2) firstParts.push('+' + (tw.items.length - 2));
      summaryParts.push('<b class="' + (allTwDone ? 'is-done' : '') + '">' + firstParts.join(' · ') + '</b>');
    } else {
      summaryParts.push('输出 0 项');
    }
    summaryParts.push('项目 <b>' + prj.items.length + '</b>');

    var html = '';
    html += '<div class="bt-mon-bar">' +
      '<button type="button" class="bt-mon-bar-toggle" data-mon-action="toggle-panel" aria-expanded="' + (!state.monitorsCollapsed ? 'true' : 'false') + '" title="' + (state.monitorsCollapsed ? '展开监控面板' : '折叠监控面板') + '">' +
        '<span class="bt-mon-chev' + (state.monitorsCollapsed ? ' is-collapsed' : '') + '">' + ICONS.chevMini + '</span>' +
        '<span class="bt-mon-bar-title">日常监控</span>' +
        '<span class="bt-mon-bar-summary">' + summaryParts.join(' · ') + '</span>' +
      '</button>' +
    '</div>';

    if (!state.monitorsCollapsed) {
      html += '<div class="bt-mon-body">';

      /* Section 1: Twitter Daily Output */
      html += '<div class="bt-mon-sec' + (tw.collapsed ? ' is-collapsed' : '') + '">' +
        '<div class="bt-mon-sec-head">' +
          '<button type="button" class="bt-mon-sec-toggle" data-mon-action="toggle-twitter" aria-expanded="' + (!tw.collapsed ? 'true' : 'false') + '">' +
            '<span class="bt-mon-chev' + (tw.collapsed ? ' is-collapsed' : '') + '">' + ICONS.chevMini + '</span>' +
            '<span>推特每日输出</span>' +
            '<span class="bt-mon-badge' + (allTwDone ? ' is-done' : '') + '">' + twDoneCount + '/' + tw.items.length + ' 达标</span>' +
          '</button>' +
          '<button type="button" class="bt-mon-add-btn bt-mon-edit-only" data-mon-action="tw-open-add" title="新增每日输出目标">' + ICONS.plus + '<span>目标</span></button>' +
        '</div>';

      if (!tw.collapsed) {
        html += '<div class="bt-mon-sec-content">';
        if (tw.items.length === 0 && (!monTwEditor || monTwEditor.mode !== 'add')) {
          html += '<div class="bt-mon-empty">' + (state.locked ? '暂无目标项（解锁后可添加）' : '暂无目标项，点击右上「+ 目标」添加') + '</div>';
        }
        tw.items.forEach(function (it) {
          if (!state.locked && monTwEditor && monTwEditor.mode === 'edit' && monTwEditor.id === it.id) {
            html += renderTwEditorForm(monTwEditor);
            return;
          }
          var reached = it.count >= it.target;
          var decDisabled = it.count <= 0;
          html += '<div class="bt-mon-tw-row' + (reached ? ' is-done' : '') + '">' +
            '<div class="bt-mon-tw-left" title="' + esc(it.label) + '：今日 ' + it.count + ' / 目标 ' + it.target + '">' +
              (reached ? '<span class="bt-mon-tw-check">' + ICONS.subcheck + '</span>' : '') +
              '<span class="bt-mon-tw-label">' + esc(it.label) + '</span>' +
            '</div>' +
            '<div class="bt-mon-tw-right">' +
              '<span class="bt-mon-tw-ratio">' + it.count + ' / ' + it.target + '</span>' +
              '<button type="button" class="bt-mon-step-btn' + (decDisabled ? ' is-disabled' : '') + '" data-mon-action="tw-dec" data-id="' + esc(it.id) + '"' + (decDisabled ? ' disabled aria-disabled="true"' : '') + ' title="减 1（撤回）">−</button>' +
              '<button type="button" class="bt-mon-step-btn plus" data-mon-action="tw-inc" data-id="' + esc(it.id) + '" title="加 1">+</button>' +
              '<button type="button" class="bt-mon-icon-btn bt-mon-edit-only" data-mon-action="tw-open-edit" data-id="' + esc(it.id) + '" title="修改名称或目标数">' + ICONS.pencil + '</button>' +
              '<button type="button" class="bt-mon-icon-btn danger bt-mon-edit-only" data-mon-action="tw-del" data-id="' + esc(it.id) + '" title="删除该目标项">' + ICONS.close + '</button>' +
            '</div>' +
          '</div>';
        });
        if (!state.locked && monTwEditor && monTwEditor.mode === 'add') {
          html += renderTwEditorForm(monTwEditor);
        }
        html += '</div>';
      }
      html += '</div>';

      /* Section 2: Project Development Days */
      html += '<div class="bt-mon-sec' + (prj.collapsed ? ' is-collapsed' : '') + '">' +
        '<div class="bt-mon-sec-head">' +
          '<button type="button" class="bt-mon-sec-toggle" data-mon-action="toggle-project" aria-expanded="' + (!prj.collapsed ? 'true' : 'false') + '">' +
            '<span class="bt-mon-chev' + (prj.collapsed ? ' is-collapsed' : '') + '">' + ICONS.chevMini + '</span>' +
            '<span>项目开发天数</span>' +
            '<span class="bt-mon-badge">' + prj.items.length + '</span>' +
          '</button>' +
          '<button type="button" class="bt-mon-add-btn bt-mon-edit-only" data-mon-action="prj-open-add" title="添加跟踪项目">' + ICONS.plus + '<span>项目</span></button>' +
        '</div>';

      if (!prj.collapsed) {
        html += '<div class="bt-mon-sec-content">';
        if (prj.items.length === 0 && (!monPrjEditor || monPrjEditor.mode !== 'add')) {
          html += '<div class="bt-mon-empty">' + (state.locked ? '暂无跟踪项目（解锁后可添加）' : '暂无跟踪项目，点击右上「+ 项目」添加') + '</div>';
        }
        html += '<div class="bt-mon-prj-list">';
        prj.items.forEach(function (item) {
          if (!state.locked && monPrjEditor && monPrjEditor.mode === 'edit' && monPrjEditor.id === item.id) {
            html += renderPrjEditorForm(monPrjEditor);
            return;
          }
          var days = calcProjectDays(item, today);
          var isPaused = item.status === 'paused';
          var tip = item.name + ' · 开始日期 ' + item.startDate + (isPaused ? '（已暂停）' : '（进行中）');
          html += '<div class="bt-mon-prj-row' + (isPaused ? ' is-paused' : '') + '" title="' + esc(tip) + '">' +
            '<div class="bt-mon-prj-info">' +
              '<span class="bt-mon-prj-dot"></span>' +
              '<span class="bt-mon-prj-name">' + esc(item.name) + '</span>' +
            '</div>' +
            '<div class="bt-mon-prj-right">' +
              '<span class="bt-mon-day-pill">Day ' + days + (isPaused ? ' · 暂停' : '') + '</span>' +
              '<button type="button" class="bt-mon-status-btn bt-mon-edit-only" data-mon-action="prj-toggle-pause" data-id="' + esc(item.id) + '" title="' + (isPaused ? '恢复天数递增' : '暂停并锁定当前天数') + '">' + (isPaused ? '恢复' : '暂停') + '</button>' +
              '<button type="button" class="bt-mon-icon-btn bt-mon-edit-only" data-mon-action="prj-open-edit" data-id="' + esc(item.id) + '" title="编辑项目">' + ICONS.pencil + '</button>' +
              '<button type="button" class="bt-mon-icon-btn danger bt-mon-edit-only" data-mon-action="prj-del" data-id="' + esc(item.id) + '" title="删除项目">' + ICONS.close + '</button>' +
            '</div>' +
          '</div>';
        });
        html += '</div>';
        if (!state.locked && monPrjEditor && monPrjEditor.mode === 'add') {
          html += renderPrjEditorForm(monPrjEditor);
        }
        html += '</div>';
      }
      html += '</div>';

      html += '</div>';
    }

    els.monitorsPanel.innerHTML = html;
    if (prevScrollTop > 0) {
      var nextBody = els.monitorsPanel.querySelector('.bt-mon-body');
      if (nextBody) nextBody.scrollTop = prevScrollTop;
    }
  }

  function renderTwEditorForm(ed) {
    return '<div class="bt-mon-form" data-mon-form="tw">' +
      '<input id="monTwLabelInput" class="bt-mon-input" type="text" maxlength="24" autocomplete="off" placeholder="目标名称，如 发帖数" data-mon-field="tw-label" value="' + esc(ed.label) + '">' +
      '<input id="monTwTargetInput" class="bt-mon-input num" type="number" min="1" max="9999" step="1" placeholder="目标" title="每日目标数值" data-mon-field="tw-target" value="' + esc(ed.target) + '">' +
      '<div class="bt-mon-form-actions">' +
        '<button type="button" class="bt-mon-btn" data-mon-action="tw-cancel">取消</button>' +
        '<button type="button" class="bt-mon-btn primary" data-mon-action="tw-save">保存</button>' +
      '</div>' +
    '</div>';
  }

  function renderPrjEditorForm(ed) {
    return '<div class="bt-mon-form" data-mon-form="prj">' +
      '<input id="monPrjNameInput" class="bt-mon-input" type="text" maxlength="40" autocomplete="off" placeholder="项目名称" data-mon-field="prj-name" value="' + esc(ed.name) + '">' +
      '<input id="monPrjDateInput" class="bt-mon-input date" type="date" title="开始日期" data-mon-field="prj-date" value="' + esc(ed.startDate) + '">' +
      '<div class="bt-mon-form-actions">' +
        '<button type="button" class="bt-mon-btn" data-mon-action="prj-cancel">取消</button>' +
        '<button type="button" class="bt-mon-btn primary" data-mon-action="prj-save">保存</button>' +
      '</div>' +
    '</div>';
  }

  function onMonitorsInput(event) {
    var field = event.target.getAttribute('data-mon-field');
    if (!field) return;
    if (field === 'tw-label' && monTwEditor) {
      monTwEditor.label = event.target.value;
    } else if (field === 'tw-target' && monTwEditor) {
      monTwEditor.target = event.target.value;
    } else if (field === 'prj-name' && monPrjEditor) {
      monPrjEditor.name = event.target.value;
    } else if (field === 'prj-date' && monPrjEditor) {
      monPrjEditor.startDate = event.target.value;
    }
  }

  function onMonitorsKeyDown(event) {
    var form = event.target.closest('[data-mon-form]');
    if (!form) return;
    var kind = form.getAttribute('data-mon-form');
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      if (kind === 'tw') commitTwEditor();
      else if (kind === 'prj') commitPrjEditor();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (kind === 'tw') monTwEditor = null;
      else if (kind === 'prj') monPrjEditor = null;
      renderMonitors();
    }
  }

  function commitTwEditor() {
    if (state.locked || !monTwEditor) return;
    syncDailyRollover();
    var label = String(monTwEditor.label || '').trim().slice(0, 24);
    if (!label) {
      showToast('请输入目标项名称');
      focusElement('monTwLabelInput');
      return;
    }
    var targetNum = parseInt(monTwEditor.target, 10);
    if (isNaN(targetNum) || targetNum < 1) {
      showToast('目标数值需为不小于 1 的整数');
      focusElement('monTwTargetInput');
      return;
    }
    if (targetNum > 9999) targetNum = 9999;

    if (monTwEditor.mode === 'add') {
      if (state.twitterMonitor.items.length >= 20) {
        showToast('最多支持 20 个输出目标项');
        return;
      }
      state.twitterMonitor.items.push({
        id: uid(),
        label: label,
        count: 0,
        target: targetNum
      });
    } else if (monTwEditor.mode === 'edit') {
      var item = twitterItemById(monTwEditor.id);
      if (item) {
        item.label = label;
        item.target = targetNum;
      }
    }
    monTwEditor = null;
    save();
    renderMonitors();
  }

  function commitPrjEditor() {
    if (state.locked || !monPrjEditor) return;
    var name = String(monPrjEditor.name || '').trim().slice(0, 40);
    if (!name) {
      showToast('请输入项目名称');
      focusElement('monPrjNameInput');
      return;
    }
    var startDate = String(monPrjEditor.startDate || '').trim();
    if (!isValidIsoDate(startDate)) {
      showToast('请选择有效的开始日期');
      focusElement('monPrjDateInput');
      return;
    }

    if (monPrjEditor.mode === 'add') {
      if (state.projectMonitor.items.length >= 50) {
        showToast('最多支持 50 个跟踪项目');
        return;
      }
      state.projectMonitor.items.push({
        id: uid(),
        name: name,
        startDate: startDate,
        status: 'active',
        pausedDays: null
      });
    } else if (monPrjEditor.mode === 'edit') {
      var proj = projectItemById(monPrjEditor.id);
      if (proj) {
        var dateChanged = proj.startDate !== startDate;
        proj.name = name;
        proj.startDate = startDate;
        if (proj.status === 'paused' && dateChanged) {
          var d = diffDays(todayIso(), startDate);
          proj.pausedDays = d < 0 ? 0 : (d + 1);
        }
      }
    }
    monPrjEditor = null;
    save();
    renderMonitors();
  }

  function onMonitorsClick(event) {
    var btn = event.target.closest('[data-mon-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-mon-action');
    var id = btn.getAttribute('data-id');

    /* Allowed in both locked & unlocked states */
    if (action === 'toggle-panel') {
      state.monitorsCollapsed = !state.monitorsCollapsed;
      if (state.monitorsCollapsed) {
        monTwEditor = null;
        monPrjEditor = null;
      }
      save();
      renderMonitors();
      return;
    }
    if (action === 'toggle-twitter') {
      state.twitterMonitor.collapsed = !state.twitterMonitor.collapsed;
      if (state.twitterMonitor.collapsed) monTwEditor = null;
      save();
      renderMonitors();
      return;
    }
    if (action === 'toggle-project') {
      state.projectMonitor.collapsed = !state.projectMonitor.collapsed;
      if (state.projectMonitor.collapsed) monPrjEditor = null;
      save();
      renderMonitors();
      return;
    }
    if (action === 'tw-inc') {
      var rolledOnInc = syncDailyRollover();
      lastObservedDate = todayIso();
      if (rolledOnInc) {
        renderHeader();
        if (historyOpen) renderHistory();
      }
      var incItem = twitterItemById(id);
      if (!incItem) {
        if (rolledOnInc) {
          save();
          renderMonitors();
        }
        return;
      }
      incItem.count = Math.min(99999, incItem.count + 1);
      save();
      renderMonitors();
      return;
    }
    if (action === 'tw-dec') {
      var rolledOnDec = syncDailyRollover();
      lastObservedDate = todayIso();
      if (rolledOnDec) {
        renderHeader();
        if (historyOpen) renderHistory();
      }
      var decItem = twitterItemById(id);
      if (!decItem) {
        if (rolledOnDec) {
          save();
          renderMonitors();
        }
        return;
      }
      if (decItem.count <= 0) {
        if (rolledOnDec) {
          save();
          renderMonitors();
        }
        return;
      }
      decItem.count = Math.max(0, decItem.count - 1);
      save();
      renderMonitors();
      return;
    }

    /* Require unlocked state below */
    if (state.locked) return;

    if (action === 'tw-open-add') {
      state.twitterMonitor.collapsed = false;
      monPrjEditor = null;
      monTwEditor = { mode: 'add', label: '', target: '3' };
      renderMonitors();
      focusElement('monTwLabelInput');
      return;
    }
    if (action === 'tw-open-edit') {
      var editItem = twitterItemById(id);
      if (!editItem) return;
      monPrjEditor = null;
      monTwEditor = { mode: 'edit', id: editItem.id, label: editItem.label, target: String(editItem.target) };
      renderMonitors();
      focusElement('monTwLabelInput');
      return;
    }
    if (action === 'tw-cancel') {
      monTwEditor = null;
      renderMonitors();
      return;
    }
    if (action === 'tw-save') {
      commitTwEditor();
      return;
    }
    if (action === 'tw-del') {
      var twList = state.twitterMonitor.items;
      var twIdx = -1;
      for (var ti = 0; ti < twList.length; ti++) {
        if (twList[ti].id === id) { twIdx = ti; break; }
      }
      if (twIdx < 0) return;
      var removedTw = twList.splice(twIdx, 1)[0];
      if (monTwEditor && monTwEditor.id === id) monTwEditor = null;
      save();
      renderMonitors();
      showToast('已删除目标「' + clip(removedTw.label, 14) + '」', '撤销', function () {
        var list = state.twitterMonitor.items;
        if (!twitterItemById(removedTw.id) && list.length < 20) {
          var pos = Math.min(twIdx, list.length);
          list.splice(pos, 0, removedTw);
          save();
          renderMonitors();
        }
      });
      return;
    }

    if (action === 'prj-open-add') {
      state.projectMonitor.collapsed = false;
      monTwEditor = null;
      monPrjEditor = { mode: 'add', name: '', startDate: todayIso() };
      renderMonitors();
      focusElement('monPrjNameInput');
      return;
    }
    if (action === 'prj-open-edit') {
      var editPrj = projectItemById(id);
      if (!editPrj) return;
      monTwEditor = null;
      monPrjEditor = { mode: 'edit', id: editPrj.id, name: editPrj.name, startDate: editPrj.startDate };
      renderMonitors();
      focusElement('monPrjNameInput');
      return;
    }
    if (action === 'prj-cancel') {
      monPrjEditor = null;
      renderMonitors();
      return;
    }
    if (action === 'prj-save') {
      commitPrjEditor();
      return;
    }
    if (action === 'prj-toggle-pause') {
      var targetPrj = projectItemById(id);
      if (!targetPrj) return;
      var today = todayIso();
      if (targetPrj.status === 'paused') {
        var lockedDays = typeof targetPrj.pausedDays === 'number' ? Math.floor(targetPrj.pausedDays) : 0;
        if (lockedDays <= 0) {
          targetPrj.startDate = today;
        } else {
          targetPrj.startDate = addDaysIso(today, -(lockedDays - 1));
        }
        targetPrj.status = 'active';
        targetPrj.pausedDays = null;
      } else {
        targetPrj.pausedDays = calcProjectDays(targetPrj, today);
        targetPrj.status = 'paused';
      }
      save();
      renderMonitors();
      return;
    }
    if (action === 'prj-del') {
      var prjList = state.projectMonitor.items;
      var prjIdx = -1;
      for (var pi = 0; pi < prjList.length; pi++) {
        if (prjList[pi].id === id) { prjIdx = pi; break; }
      }
      if (prjIdx < 0) return;
      var removedPrj = prjList.splice(prjIdx, 1)[0];
      if (monPrjEditor && monPrjEditor.id === id) monPrjEditor = null;
      save();
      renderMonitors();
      showToast('已删除项目「' + clip(removedPrj.name, 14) + '」', '撤销', function () {
        var list = state.projectMonitor.items;
        if (!projectItemById(removedPrj.id) && list.length < 50) {
          var pos = Math.min(prjIdx, list.length);
          list.splice(pos, 0, removedPrj);
          save();
          renderMonitors();
        }
      });
      return;
    }
  }

  init();
})();

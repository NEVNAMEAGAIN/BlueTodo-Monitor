(function () {
  'use strict';

  var HOST = (window.chrome && window.chrome.webview) ? window.chrome.webview : null;
  var STORAGE_KEY = 'bluetodo.state.v1';
  var APP_VERSION = '1.5.1';
  var CHANGELOG_URLS = [
    'https://raw.githubusercontent.com/bray8en-ux/BlueTodo-Monitor/main/CHANGELOG.md',
    'https://cdn.jsdelivr.net/gh/bray8en-ux/BlueTodo-Monitor@main/CHANGELOG.md'
  ];
  var GITHUB_DOWNLOAD_PREFIX = 'https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/';
  var GITHUB_RELEASES_URL = 'https://github.com/bray8en-ux/BlueTodo-Monitor/releases';
  var COLORS = ['blue', 'teal', 'violet', 'amber', 'rose', 'slate'];
  var WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  var params = new URLSearchParams(window.location.search);
  var DEMO = params.has('demo');

  var DEFAULT_TAGS = [
    { id: 'work', name: '工作', color: 'blue' },
    { id: 'life', name: '生活', color: 'teal' },
    { id: 'study', name: '学习', color: 'violet' }
  ];

  var GOAL_CYCLES = ['daily', 'weekly', 'monthly', 'none'];
  var GOAL_CYCLE_LABELS = {
    daily: '每日',
    weekly: '每周',
    monthly: '每月',
    none: '不重置'
  };
  var GOAL_CYCLE_SHORT = {
    daily: '日',
    weekly: '周',
    monthly: '月',
    none: '总'
  };

  var MONITOR_TEMPLATES = [
    {
      id: 'creator',
      name: '自媒体日更',
      desc: '内容输出、互动与账号成长周期',
      goals: [
        { label: '发帖输出', category: '社媒', color: 'blue', unit: '条', step: 1, target: 3, cycle: 'daily' },
        { label: '互动回复', category: '社媒', color: 'teal', unit: '条', step: 1, target: 5, cycle: 'daily' },
        { label: '深度长文', category: '内容', color: 'violet', unit: '篇', step: 1, target: 2, cycle: 'weekly' }
      ],
      trackers: [
        { name: '账号日更挑战', category: '自媒体', color: 'blue', mode: 'up', offsetDays: 0 },
        { name: '月度涨粉冲刺', category: '目标', color: 'amber', mode: 'down', offsetDays: 30 }
      ]
    },
    {
      id: 'indie',
      name: '独立开发',
      desc: '编码投入、提交节奏与上线倒计时',
      goals: [
        { label: '核心开发', category: '编码', color: 'blue', unit: '小时', step: 1, target: 4, cycle: 'daily' },
        { label: '提交 / 修复', category: '交付', color: 'teal', unit: '次', step: 1, target: 3, cycle: 'daily' },
        { label: '开发日志宣发', category: '增长', color: 'amber', unit: '篇', step: 1, target: 3, cycle: 'weekly' }
      ],
      trackers: [
        { name: '当前版本开发', category: '产品', color: 'blue', mode: 'up', offsetDays: 0 },
        { name: '公开上线倒计时', category: '里程碑', color: 'rose', mode: 'down', offsetDays: 14 }
      ]
    },
    {
      id: 'health',
      name: '学习与健康',
      desc: '阅读专注、饮水习惯与运动体能',
      goals: [
        { label: '专注阅读', category: '学习', color: 'violet', unit: '分钟', step: 15, target: 30, cycle: 'daily' },
        { label: '喝水打卡', category: '健康', color: 'teal', unit: '杯', step: 1, target: 8, cycle: 'daily' },
        { label: '有氧 / 力量训练', category: '运动', color: 'rose', unit: '次', step: 1, target: 3, cycle: 'weekly' }
      ],
      trackers: [
        { name: '早睡规律作息', category: '习惯', color: 'teal', mode: 'up', offsetDays: 0 },
        { name: '阶段体能检测', category: '运动', color: 'amber', mode: 'down', offsetDays: 30 }
      ]
    }
  ];

  var ICONS = {
    check: '<svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    subcheck: '<svg width="7" height="7" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevMini: '<svg class="chev-mini" width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pencil: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M4 20h4L19 9l-4-4L4 16v4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13.5 6.5l4 4" stroke="currentColor" stroke-width="1.8"/></svg>',
    archive: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="4.5" width="17" height="4" rx="1.2" stroke="currentColor" stroke-width="1.8"/><path d="M5 8.5v9.5a2 2 0 002 2h10a2 2 0 002-2V8.5M10 12.5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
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
  var monGoalEditor = null;
  var monTrkEditor = null;
  var monTitleEditor = null;
  var onboardingOpen = false;
  var onboardingStep = 0;
  var updateChecking = false;
  var updateResult = null;
  var bootUpdateScheduled = false;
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
      onboardingDone: false,
      autoCheckUpdate: true,
      goalMonitor: defaultGoalMonitor(),
      trackerMonitor: defaultTrackerMonitor(),
      autoArchive: defaultAutoArchive()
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
    out.onboardingDone = input.onboardingDone === true;
    out.autoCheckUpdate = input.autoCheckUpdate !== false;
    out.goalMonitor = input.goalMonitor && typeof input.goalMonitor === 'object'
      ? normalizeGoalMonitor(input.goalMonitor)
      : migrateTwitterMonitor(input.twitterMonitor);
    out.trackerMonitor = input.trackerMonitor && typeof input.trackerMonitor === 'object'
      ? normalizeTrackerMonitor(input.trackerMonitor)
      : migrateProjectMonitor(input.projectMonitor);
    out.autoArchive = normalizeAutoArchive(input.autoArchive);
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
    els.onboardingOverlay = $('onboardingOverlay');
    els.downloadFrame = $('downloadFrame');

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
      maybeOpenOnboarding();
      maybeScheduleBootUpdateCheck();
    }
  }

  function loadFromLocal() {
    if (DEMO) {
      state = normalize(demoData());
      state.locked = params.get('locked') === '1';
      syncGoalRollover();
      lastObservedDate = todayIso();
      return;
    }
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) state = normalize(JSON.parse(raw));
    } catch (err) { }
    var goalRolled = syncGoalRollover();
    var aaRes = syncAutoArchive();
    if (goalRolled || aaRes.changed) {
      save();
    }
    if (aaRes.count > 0) {
      notifyAutoArchiveToast(aaRes);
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
      var rolledFromHost = syncGoalRollover();
      var aaRes = syncAutoArchive();
      lastObservedDate = todayIso();
      monGoalEditor = null;
      monTrkEditor = null;
      monTitleEditor = null;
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
      if (aaRes.count > 0) {
        notifyAutoArchiveToast(aaRes);
      }
      var needSchemaInit = (parsed === null) ||
        (parsed && typeof parsed === 'object' && (!parsed.goalMonitor || !parsed.trackerMonitor || !parsed.autoArchive));
      if (rolledFromHost || aaRes.changed || needSchemaInit) {
        save();
      }
      maybeOpenOnboarding();
      maybeScheduleBootUpdateCheck();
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
    els.settingsBody.addEventListener('change', onSettingsChange);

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
      els.monitorsPanel.addEventListener('change', onMonitorsInput);
      els.monitorsPanel.addEventListener('keydown', onMonitorsKeyDown);
    }

    if (els.onboardingOverlay) {
      els.onboardingOverlay.addEventListener('click', onOnboardingClick);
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
    if (event.key === 'Escape' && onboardingOpen) {
      skipOnboarding();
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
    if (onboardingOpen || settingsOpen || historyOpen || compactMode) return;
    if (ctrl && !event.altKey && event.key.toLowerCase() === 'n') {
      if (!state.locked) {
        event.preventDefault();
        els.newTask.focus();
      }
      return;
    }
    if (event.key === 'Escape') {
      if (isPopoverOpen()) { closePopover(); return; }
      if (monGoalEditor || monTrkEditor || monTitleEditor) {
        monGoalEditor = null;
        monTrkEditor = null;
        monTitleEditor = null;
        renderMonitors();
        return;
      }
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
      case 'archive':
        archiveTask(taskId);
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
    if (onboardingOpen) renderOnboarding();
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
    if (onboardingOpen) closeOnboarding(false);
    monGoalEditor = null;
    monTrkEditor = null;
    monTitleEditor = null;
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

    var aa = state.autoArchive || defaultAutoArchive();
    var dayOpts = '';
    for (var dNum = 1; dNum <= 31; dNum++) {
      dayOpts += '<option value="' + dNum + '"' + (aa.day === dNum ? ' selected' : '') + '>' + dNum + ' 日</option>';
    }
    var nextArchiveText = nextAutoArchiveLabel(aa, new Date());

    var updateCardHtml = renderUpdateCardHtml();

    els.settingsBody.innerHTML =
      '<div class="set-card onboarding-card">' +
      '<div class="set-row">' +
      '<div class="set-label"><b>新手使用教程</b><span>30 秒看懂核心功能</span></div>' +
      '<button class="set-btn" id="replayOnboardingBtn">重新查看</button>' +
      '</div>' +
      '</div>' +
      updateCardHtml +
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
      '<div class="set-card auto-archive-card">' +
      '<div class="set-row">' +
      '<div class="set-label"><b>自动归档</b><span>每月按设定时间自动将已完成待办移入「回顾」（锁定态照常执行）</span></div>' +
      '<button class="switch' + (aa.enabled ? ' on' : '') + '" id="autoArchiveSwitch" role="switch" aria-checked="' + (aa.enabled ? 'true' : 'false') + '" title="' + (aa.enabled ? '关闭自动归档' : '开启自动归档') + '"></button>' +
      '</div>' +
      '<div class="aa-controls">' +
      '<label class="aa-field"><span>每月</span><select class="aa-select" id="autoArchiveDay"' + (!aa.enabled ? ' disabled' : '') + '>' + dayOpts + '</select></label>' +
      '<label class="aa-field"><span>时间</span><input class="aa-time" id="autoArchiveTime" type="time" value="' + esc(aa.time) + '"' + (!aa.enabled ? ' disabled' : '') + '></label>' +
      '</div>' +
      '<div class="set-note aa-next">下次自动归档：<b>' + esc(nextArchiveText) + '</b><br>若当月天数少于所选日期，将按当月最后一天触发。</div>' +
      '<div class="set-actions">' +
      '<button class="set-btn" id="archiveNowBtn">立即归档已完成</button>' +
      '</div>' +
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
      '<div class="set-version">BlueTodo ' + APP_VERSION + ' · 本地存储 · 无账号</div>';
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
    if (event.target.closest('#replayOnboardingBtn')) {
      closeSettings();
      openOnboarding(0);
      return;
    }
    if (event.target.closest('#autoUpdateSwitch')) {
      state.autoCheckUpdate = !state.autoCheckUpdate;
      save();
      renderSettings();
      return;
    }
    if (event.target.closest('#checkUpdateBtn')) {
      checkForUpdates(true);
      return;
    }
    if (event.target.closest('#downloadUpdateBtn')) {
      if (updateResult && updateResult.zipUrl) {
        triggerZipDownload(updateResult.zipUrl);
      }
      return;
    }
    if (event.target.closest('#copyUpdateUrlBtn')) {
      var targetUrl = (updateResult && updateResult.zipUrl) ? updateResult.zipUrl : GITHUB_RELEASES_URL;
      copyPlainText(targetUrl, '已复制下载链接，可粘贴到系统浏览器下载');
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
    if (event.target.closest('#autoArchiveSwitch')) {
      var aa = state.autoArchive || (state.autoArchive = defaultAutoArchive());
      aa.enabled = !aa.enabled;
      if (aa.enabled) {
        aa.lastCycle = baselineLastCycle(aa.day, aa.time, new Date());
      }
      save();
      renderSettings();
      return;
    }
    if (event.target.closest('#archiveNowBtn')) {
      archiveCompleted();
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

  function onSettingsChange(event) {
    var target = event.target;
    if (!target) return;
    var aa = state.autoArchive || (state.autoArchive = defaultAutoArchive());
    if (target.id === 'autoArchiveDay') {
      var dayNum = parseInt(target.value, 10);
      if (isNaN(dayNum) || dayNum < 1 || dayNum > 31) {
        renderSettings();
        return;
      }
      aa.day = dayNum;
      aa.lastCycle = baselineLastCycle(aa.day, aa.time, new Date());
      save();
      renderSettings();
      return;
    }
    if (target.id === 'autoArchiveTime') {
      var nextTime = String(target.value || '').trim();
      if (!isValidTimeHm(nextTime)) {
        showToast('请选择有效时间 (HH:mm)');
        renderSettings();
        return;
      }
      aa.time = nextTime;
      aa.lastCycle = baselineLastCycle(aa.day, aa.time, new Date());
      save();
      renderSettings();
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
      els.lockNoteText.innerHTML = '已锁定 · <b>勾选 / 计数</b>可用 · <b>' + esc(hotkeyLabel) + '</b> 解锁';
    } else {
      els.lockNoteText.innerHTML = '已锁定 · <b>勾选 / 计数</b>可用 · 点右上角解锁';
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
        '<button class="iconbtn" data-act="archive" title="归档到回顾">' + ICONS.archive + '</button>' +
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
      '<div class="task-editor-head">编辑待办内容与截止日期</div>' +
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

  function clearEditingForArchivedIds(idMap) {
    if (!idMap) return;
    if (editor && idMap[editor.taskId]) editor = null;
    if (editingSub && idMap[editingSub.taskId]) editingSub = null;
    if (addingSubFor && idMap[addingSubFor]) addingSubFor = null;
  }

  function archiveTask(id) {
    if (state.locked) {
      showToast('请先解锁编辑后再归档');
      return;
    }
    var task = taskById(id);
    if (!task || task.archived) return;
    task.archived = true;
    var map = {};
    map[id] = true;
    clearEditingForArchivedIds(map);
    save();
    renderAll();
    showToast('已归档「' + clip(task.title, 12) + '」· 点顶部日历「回顾」可随时恢复', '撤销', function () {
      var cur = taskById(id);
      if (cur && cur.archived) {
        cur.archived = false;
        save();
        renderAll();
      }
    });
  }

  function archiveCompleted() {
    if (state.locked) {
      showToast('请先解锁编辑后再归档');
      return;
    }
    var archivedIds = [];
    var idMap = {};
    state.tasks.forEach(function (task) {
      if (task.done && !task.archived) {
        task.archived = true;
        archivedIds.push(task.id);
        idMap[task.id] = true;
      }
    });
    if (!archivedIds.length) {
      showToast('当前没有已完成的待办');
      return;
    }
    clearEditingForArchivedIds(idMap);
    save();
    renderAll();
    showToast('已归档 ' + archivedIds.length + ' 条 · 点顶部日历「回顾」可随时恢复', '撤销', function () {
      var restored = 0;
      archivedIds.forEach(function (id) {
        var cur = taskById(id);
        if (cur && cur.archived) {
          cur.archived = false;
          restored++;
        }
      });
      if (restored > 0) {
        save();
        renderAll();
      }
    });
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
    monGoalEditor = null;
    monTrkEditor = null;
    monTitleEditor = null;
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
    var tplBtn = event.target.closest('[data-mon-tpl]');
    if (tplBtn) {
      applyMonitorTemplate(tplBtn.getAttribute('data-mon-tpl'));
      return;
    }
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

  /* ---------------- monitors: daily goals & cycle trackers ---------------- */

  function isValidCycle(cycle) {
    return GOAL_CYCLES.indexOf(cycle) >= 0;
  }

  function isValidPeriodKey(cycle, key) {
    if (typeof key !== 'string') return false;
    if (cycle === 'daily' || cycle === 'weekly') return isValidIsoDate(key);
    if (cycle === 'monthly') {
      if (!/^\d{4}-\d{2}$/.test(key)) return false;
      var m = parseInt(key.slice(5, 7), 10);
      return m >= 1 && m <= 12;
    }
    return false;
  }

  function periodKeyForCycle(cycle, dateObj) {
    var d = dateObj || new Date();
    if (cycle === 'none') return '';
    if (cycle === 'monthly') {
      return d.getFullYear() + '-' + pad2(d.getMonth() + 1);
    }
    if (cycle === 'weekly') {
      var offset = (d.getDay() + 6) % 7;
      var monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - offset);
      return monday.getFullYear() + '-' + pad2(monday.getMonth() + 1) + '-' + pad2(monday.getDate());
    }
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function cycleSortWeight(cycle) {
    if (cycle === 'daily') return 1;
    if (cycle === 'weekly') return 2;
    if (cycle === 'monthly') return 3;
    return 4;
  }

  function goalHistorySortKey(entry) {
    if (!entry) return '';
    if (entry.cycle === 'monthly' && typeof entry.period === 'string') {
      return entry.period + '-31';
    }
    return String(entry.period || '');
  }

  function defaultGoalMonitor() {
    return {
      title: '每日目标',
      collapsed: false,
      items: [],
      history: []
    };
  }

  function defaultTrackerMonitor() {
    return {
      title: '天数追踪',
      collapsed: false,
      archivedCollapsed: true,
      items: []
    };
  }

  function sanitizeGoalItem(raw, fallbackPeriod) {
    if (!raw || typeof raw !== 'object' || typeof raw.label !== 'string') return null;
    var label = raw.label.trim().slice(0, 24);
    if (!label) return null;
    var cycle = isValidCycle(raw.cycle) ? raw.cycle : 'daily';
    var count = typeof raw.count === 'number' && isFinite(raw.count)
      ? Math.max(0, Math.min(99999, Math.floor(raw.count)))
      : 0;
    var target = typeof raw.target === 'number' && isFinite(raw.target)
      ? Math.max(1, Math.min(99999, Math.floor(raw.target)))
      : 1;
    var step = typeof raw.step === 'number' && isFinite(raw.step)
      ? Math.max(1, Math.min(9999, Math.floor(raw.step)))
      : 1;
    var color = COLORS.indexOf(raw.color) >= 0 ? raw.color : 'blue';
    var category = typeof raw.category === 'string' ? raw.category.trim().slice(0, 16) : '';
    var unit = typeof raw.unit === 'string' ? raw.unit.trim().slice(0, 8) : '';
    var lastPeriod = '';
    if (cycle !== 'none') {
      if (isValidPeriodKey(cycle, raw.lastPeriod)) {
        lastPeriod = raw.lastPeriod;
      } else if (isValidPeriodKey(cycle, fallbackPeriod)) {
        lastPeriod = fallbackPeriod;
      } else {
        lastPeriod = periodKeyForCycle(cycle);
      }
    }
    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 40) : uid(),
      label: label,
      category: category,
      color: color,
      unit: unit,
      step: step,
      count: count,
      target: target,
      cycle: cycle,
      lastPeriod: lastPeriod
    };
  }

  function sanitizeGoalHistoryItem(raw, fallbackCycle) {
    if (!raw || typeof raw !== 'object' || typeof raw.label !== 'string') return null;
    var label = raw.label.trim().slice(0, 24);
    if (!label) return null;
    var cycle = isValidCycle(raw.cycle) ? raw.cycle : (isValidCycle(fallbackCycle) ? fallbackCycle : 'daily');
    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 40) : uid(),
      label: label,
      category: typeof raw.category === 'string' ? raw.category.trim().slice(0, 16) : '',
      color: COLORS.indexOf(raw.color) >= 0 ? raw.color : 'blue',
      unit: typeof raw.unit === 'string' ? raw.unit.trim().slice(0, 8) : '',
      step: typeof raw.step === 'number' && isFinite(raw.step) ? Math.max(1, Math.min(9999, Math.floor(raw.step))) : 1,
      count: typeof raw.count === 'number' && isFinite(raw.count) ? Math.max(0, Math.min(99999, Math.floor(raw.count))) : 0,
      target: typeof raw.target === 'number' && isFinite(raw.target) ? Math.max(1, Math.min(99999, Math.floor(raw.target))) : 1,
      cycle: cycle
    };
  }

  function pruneGoalHistory(historyInput) {
    var map = {};
    var order = [];

    function mergeRecord(cycle, period, rawItems) {
      if (cycle !== 'daily' && cycle !== 'weekly' && cycle !== 'monthly') return;
      if (!isValidPeriodKey(cycle, period) || !Array.isArray(rawItems)) return;
      var mapKey = cycle + '|' + period;
      if (!map[mapKey]) {
        map[mapKey] = { cycle: cycle, period: period, items: [] };
        order.push(map[mapKey]);
      }
      var bucket = map[mapKey].items;
      rawItems.forEach(function (rawItem) {
        if (bucket.length >= 30) return;
        var item = sanitizeGoalHistoryItem(rawItem, cycle);
        if (!item) return;
        var replaced = false;
        for (var i = 0; i < bucket.length; i++) {
          if (bucket[i].id === item.id) {
            bucket[i] = item;
            replaced = true;
            break;
          }
        }
        if (!replaced) bucket.push(item);
      });
    }

    if (Array.isArray(historyInput)) {
      historyInput.forEach(function (entry) {
        if (!entry || typeof entry !== 'object') return;
        mergeRecord(entry.cycle, entry.period, entry.items);
      });
    } else if (historyInput && typeof historyInput === 'object') {
      Object.keys(historyInput).forEach(function (dateKey) {
        if (isValidIsoDate(dateKey) && Array.isArray(historyInput[dateKey])) {
          mergeRecord('daily', dateKey, historyInput[dateKey]);
        }
      });
    }

    order.sort(function (a, b) {
      var ka = goalHistorySortKey(a);
      var kb = goalHistorySortKey(b);
      if (ka < kb) return -1;
      if (ka > kb) return 1;
      return cycleSortWeight(a.cycle) - cycleSortWeight(b.cycle);
    });

    if (order.length > 90) {
      order = order.slice(order.length - 90);
    }
    return order;
  }

  function normalizeGoalMonitor(raw) {
    var base = defaultGoalMonitor();
    if (!raw || typeof raw !== 'object') return base;
    if (typeof raw.title === 'string' && raw.title.trim()) {
      base.title = raw.title.trim().slice(0, 20);
    }
    base.collapsed = raw.collapsed === true;
    if (Array.isArray(raw.items)) {
      var items = [];
      var seen = {};
      raw.items.forEach(function (entry) {
        if (items.length >= 20) return;
        var sanitized = sanitizeGoalItem(entry, '');
        if (!sanitized) return;
        if (seen[sanitized.id]) sanitized.id = uid();
        seen[sanitized.id] = true;
        items.push(sanitized);
      });
      base.items = items;
    }
    base.history = pruneGoalHistory(raw.history);
    return base;
  }

  function migrateTwitterMonitor(raw) {
    var base = defaultGoalMonitor();
    if (!raw || typeof raw !== 'object') return base;
    base.collapsed = raw.collapsed === true;
    var lastDate = isValidIsoDate(raw.lastDate) ? raw.lastDate : todayIso();
    if (Array.isArray(raw.items)) {
      var items = [];
      var seen = {};
      raw.items.forEach(function (entry) {
        if (items.length >= 20) return;
        if (!entry || typeof entry !== 'object') return;
        var migrated = sanitizeGoalItem({
          id: entry.id,
          label: entry.label,
          category: '',
          color: 'blue',
          unit: '',
          step: 1,
          count: entry.count,
          target: entry.target,
          cycle: 'daily',
          lastPeriod: lastDate
        }, lastDate);
        if (!migrated) return;
        if (seen[migrated.id]) migrated.id = uid();
        seen[migrated.id] = true;
        items.push(migrated);
      });
      base.items = items;
    }
    base.history = pruneGoalHistory(raw.history);
    return base;
  }

  function calcUpDaysFromDate(dateStr, todayStr) {
    var d = diffDays(todayStr || todayIso(), dateStr);
    return d < 0 ? 0 : (d + 1);
  }

  function sanitizeTrackerItem(raw, fallbackDate) {
    if (!raw || typeof raw !== 'object' || typeof raw.name !== 'string') return null;
    var name = raw.name.trim().slice(0, 40);
    if (!name) return null;
    var id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 40) : uid();
    var category = typeof raw.category === 'string' ? raw.category.trim().slice(0, 16) : '';
    var color = COLORS.indexOf(raw.color) >= 0 ? raw.color : 'blue';
    var mode = raw.mode === 'down' ? 'down' : 'up';
    var today = fallbackDate || todayIso();
    var date = isValidIsoDate(raw.date) ? raw.date : (isValidIsoDate(raw.startDate) ? raw.startDate : today);
    var status = (mode === 'up' && raw.status === 'paused') ? 'paused' : 'active';
    var pausedDays = null;
    if (mode === 'up' && status === 'paused') {
      if (typeof raw.pausedDays === 'number' && isFinite(raw.pausedDays) && raw.pausedDays >= 0) {
        pausedDays = Math.floor(raw.pausedDays);
      } else {
        pausedDays = calcUpDaysFromDate(date, today);
      }
    }
    var archived = raw.archived === true;
    var archivedDays = null;
    if (archived && mode === 'up') {
      if (typeof raw.archivedDays === 'number' && isFinite(raw.archivedDays) && raw.archivedDays >= 0) {
        archivedDays = Math.floor(raw.archivedDays);
      } else if (status === 'paused' && pausedDays != null) {
        archivedDays = pausedDays;
      } else {
        archivedDays = calcUpDaysFromDate(date, today);
      }
    }
    return {
      id: id,
      name: name,
      category: category,
      color: color,
      mode: mode,
      date: date,
      status: status,
      pausedDays: pausedDays,
      archived: archived,
      archivedDays: archivedDays
    };
  }

  function normalizeTrackerMonitor(raw) {
    var base = defaultTrackerMonitor();
    if (!raw || typeof raw !== 'object') return base;
    if (typeof raw.title === 'string' && raw.title.trim()) {
      base.title = raw.title.trim().slice(0, 20);
    }
    base.collapsed = raw.collapsed === true;
    base.archivedCollapsed = raw.archivedCollapsed !== false;
    if (Array.isArray(raw.items)) {
      var items = [];
      var seen = {};
      var today = todayIso();
      raw.items.forEach(function (entry) {
        if (items.length >= 50) return;
        var item = sanitizeTrackerItem(entry, today);
        if (!item) return;
        if (seen[item.id]) item.id = uid();
        seen[item.id] = true;
        items.push(item);
      });
      base.items = items;
    }
    return base;
  }

  function migrateProjectMonitor(raw) {
    var base = defaultTrackerMonitor();
    if (!raw || typeof raw !== 'object') return base;
    base.collapsed = raw.collapsed === true;
    base.archivedCollapsed = true;
    if (Array.isArray(raw.items)) {
      var items = [];
      var seen = {};
      var today = todayIso();
      raw.items.forEach(function (entry) {
        if (items.length >= 50) return;
        if (!entry || typeof entry !== 'object') return;
        var migrated = sanitizeTrackerItem({
          id: entry.id,
          name: entry.name,
          category: '',
          color: 'blue',
          mode: 'up',
          date: entry.startDate,
          status: entry.status,
          pausedDays: entry.pausedDays,
          archived: false,
          archivedDays: null
        }, today);
        if (!migrated) return;
        if (seen[migrated.id]) migrated.id = uid();
        seen[migrated.id] = true;
        items.push(migrated);
      });
      base.items = items;
    }
    return base;
  }

  function appendGoalHistorySnapshot(historyList, cycle, period, item) {
    if (cycle !== 'daily' && cycle !== 'weekly' && cycle !== 'monthly') return;
    if (!isValidPeriodKey(cycle, period) || !item) return;
    var targetRecord = null;
    for (var i = 0; i < historyList.length; i++) {
      if (historyList[i].cycle === cycle && historyList[i].period === period) {
        targetRecord = historyList[i];
        break;
      }
    }
    if (!targetRecord) {
      targetRecord = { cycle: cycle, period: period, items: [] };
      historyList.push(targetRecord);
    }
    var snap = {
      id: item.id,
      label: item.label,
      category: item.category || '',
      color: item.color || 'blue',
      unit: item.unit || '',
      step: item.step || 1,
      count: item.count || 0,
      target: item.target || 1,
      cycle: cycle
    };
    for (var j = 0; j < targetRecord.items.length; j++) {
      if (targetRecord.items[j].id === snap.id) {
        targetRecord.items[j] = snap;
        return;
      }
    }
    if (targetRecord.items.length < 30) {
      targetRecord.items.push(snap);
    }
  }

  function syncGoalRollover(nowDateObj) {
    if (!state || !state.goalMonitor) return false;
    var gm = state.goalMonitor;
    var now = nowDateObj || new Date();
    var changed = false;
    if (!Array.isArray(gm.history)) {
      gm.history = [];
      changed = true;
    }
    gm.items.forEach(function (it) {
      if (!isValidCycle(it.cycle)) {
        it.cycle = 'daily';
        changed = true;
      }
      if (it.cycle === 'none') {
        if (it.lastPeriod !== '') {
          it.lastPeriod = '';
          changed = true;
        }
        return;
      }
      var curPeriod = periodKeyForCycle(it.cycle, now);
      if (!isValidPeriodKey(it.cycle, it.lastPeriod)) {
        it.lastPeriod = curPeriod;
        changed = true;
        return;
      }
      if (it.lastPeriod < curPeriod) {
        appendGoalHistorySnapshot(gm.history, it.cycle, it.lastPeriod, it);
        it.count = 0;
        it.lastPeriod = curPeriod;
        changed = true;
      }
    });
    if (changed) {
      gm.history = pruneGoalHistory(gm.history);
    }
    return changed;
  }

  function calcTrackerUpDays(item, todayStr) {
    if (!item) return 0;
    if (item.archived && typeof item.archivedDays === 'number' && isFinite(item.archivedDays) && item.archivedDays >= 0) {
      return Math.floor(item.archivedDays);
    }
    if (item.status === 'paused') {
      return (typeof item.pausedDays === 'number' && isFinite(item.pausedDays) && item.pausedDays >= 0)
        ? Math.floor(item.pausedDays)
        : 0;
    }
    return calcUpDaysFromDate(item.date, todayStr);
  }

  function trackerPillInfo(item, todayStr) {
    var today = todayStr || todayIso();
    if (!item) return { text: 'Day 0', stateClass: '' };
    if (item.mode === 'down') {
      if (item.archived) {
        return { text: '目标 ' + item.date, stateClass: '' };
      }
      var diff = diffDays(item.date, today);
      if (diff > 0) return { text: '剩 ' + diff + ' 天', stateClass: '' };
      if (diff === 0) return { text: '就是今天', stateClass: ' is-today' };
      return { text: '已过 ' + Math.abs(diff) + ' 天', stateClass: ' is-overdue' };
    }
    var days = calcTrackerUpDays(item, today);
    var suffix = (!item.archived && item.status === 'paused') ? ' · 暂停' : '';
    return { text: 'Day ' + days + suffix, stateClass: '' };
  }

  /* ---------------- auto-archive (monthly schedule) ---------------- */

  function isValidTimeHm(str) {
    return typeof str === 'string' && /^([01]\d|2[0-3]):([0-5]\d)$/.test(str);
  }

  function isValidYm(str) {
    return typeof str === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(str);
  }

  function scheduledArchiveDate(year, month0, day, timeStr) {
    var daysInMonth = new Date(year, month0 + 1, 0).getDate();
    var actualDay = Math.min(Math.max(1, day), daysInMonth);
    var hh = 0;
    var mm = 0;
    if (isValidTimeHm(timeStr)) {
      hh = parseInt(timeStr.slice(0, 2), 10);
      mm = parseInt(timeStr.slice(3, 5), 10);
    }
    return new Date(year, month0, actualDay, hh, mm, 0, 0);
  }

  function ymOfDate(dateObj) {
    return dateObj.getFullYear() + '-' + pad2(dateObj.getMonth() + 1);
  }

  function prevYmOfDate(dateObj) {
    return ymOfDate(new Date(dateObj.getFullYear(), dateObj.getMonth() - 1, 1));
  }

  function baselineLastCycle(day, timeStr, nowDateObj) {
    var now = nowDateObj || new Date();
    var thisTarget = scheduledArchiveDate(now.getFullYear(), now.getMonth(), day, timeStr);
    return now.getTime() >= thisTarget.getTime() ? ymOfDate(now) : prevYmOfDate(now);
  }

  function defaultAutoArchive(nowDateObj) {
    return {
      enabled: true,
      day: 1,
      time: '00:00',
      lastCycle: baselineLastCycle(1, '00:00', nowDateObj || new Date())
    };
  }

  function normalizeAutoArchive(raw, nowDateObj) {
    var now = nowDateObj || new Date();
    if (!raw || typeof raw !== 'object') {
      return defaultAutoArchive(now);
    }
    var enabled = typeof raw.enabled === 'boolean' ? raw.enabled : true;
    var day = (typeof raw.day === 'number' && isFinite(raw.day))
      ? Math.max(1, Math.min(31, Math.floor(raw.day)))
      : 1;
    var time = isValidTimeHm(raw.time) ? raw.time : '00:00';
    var lastCycle = isValidYm(raw.lastCycle) ? raw.lastCycle : baselineLastCycle(day, time, now);
    return {
      enabled: enabled,
      day: day,
      time: time,
      lastCycle: lastCycle
    };
  }

  function syncAutoArchive(nowDateObj) {
    if (!state || !state.autoArchive) {
      return { changed: false, count: 0, archivedIds: [] };
    }
    var aa = state.autoArchive;
    if (!aa.enabled) {
      return { changed: false, count: 0, archivedIds: [] };
    }
    var now = nowDateObj || new Date();
    var monthTarget = scheduledArchiveDate(now.getFullYear(), now.getMonth(), aa.day, aa.time);
    var dueYm = now.getTime() >= monthTarget.getTime() ? ymOfDate(now) : prevYmOfDate(now);
    if (aa.lastCycle >= dueYm) {
      return { changed: false, count: 0, archivedIds: [] };
    }
    var archivedIds = [];
    state.tasks.forEach(function (task) {
      if (task.done && !task.archived) {
        task.archived = true;
        archivedIds.push(task.id);
      }
    });
    aa.lastCycle = dueYm;
    return { changed: true, count: archivedIds.length, archivedIds: archivedIds };
  }

  function nextAutoArchiveLabel(aa, nowDateObj) {
    if (!aa || !aa.enabled) return '已关闭';
    var now = nowDateObj || new Date();
    var thisTarget = scheduledArchiveDate(now.getFullYear(), now.getMonth(), aa.day, aa.time);
    var nextDate = (aa.lastCycle < ymOfDate(now) && now.getTime() < thisTarget.getTime())
      ? thisTarget
      : scheduledArchiveDate(now.getFullYear(), now.getMonth() + 1, aa.day, aa.time);
    return nextDate.getFullYear() + ' 年 ' + (nextDate.getMonth() + 1) + ' 月 ' +
      nextDate.getDate() + ' 日 ' + pad2(nextDate.getHours()) + ':' + pad2(nextDate.getMinutes());
  }

  function notifyAutoArchiveToast(aaRes) {
    if (!aaRes || !aaRes.count) return;
    var ids = aaRes.archivedIds.slice();
    showToast('已自动归档 ' + ids.length + ' 条 · 点顶部日历「回顾」可随时恢复', '撤销', function () {
      var restored = 0;
      ids.forEach(function (id) {
        var task = taskById(id);
        if (task && task.archived) {
          task.archived = false;
          restored++;
        }
      });
      if (restored > 0) {
        save();
        renderAll();
      }
    });
  }

  function isMonitorEditingActive() {
    if (!els.monitorsPanel) return false;
    var active = document.activeElement;
    return !!(active && els.monitorsPanel.contains(active) && (active.tagName === 'INPUT' || active.tagName === 'SELECT'));
  }

  function isSettingsEditingActive() {
    if (!els.settingsBody) return false;
    var active = document.activeElement;
    return !!(active && els.settingsBody.contains(active) && (active.tagName === 'INPUT' || active.tagName === 'SELECT'));
  }

  function checkDateTick() {
    var now = new Date();
    var nowDate = dateKeyOfDate(now);
    var dateChanged = nowDate !== lastObservedDate;
    var rolled = syncGoalRollover(now);
    var aaRes = syncAutoArchive(now);
    if (!rolled && !aaRes.changed && !dateChanged) {
      return;
    }
    lastObservedDate = nowDate;
    if (aaRes.count > 0) {
      var idMap = {};
      aaRes.archivedIds.forEach(function (id) { idMap[id] = true; });
      clearEditingForArchivedIds(idMap);
    }
    if (rolled || aaRes.changed) {
      save();
    }
    if (dateChanged) {
      renderHeader();
    }
    if ((rolled || dateChanged) && !isMonitorEditingActive()) {
      renderMonitors();
    }
    if (aaRes.count > 0) {
      renderFilters();
      renderList();
      renderFooter();
      if (compactMode) renderCompact();
    }
    if ((rolled || dateChanged || aaRes.count > 0) && historyOpen) {
      renderHistory();
    }
    if ((aaRes.changed || dateChanged) && settingsOpen && !isSettingsEditingActive()) {
      renderSettings();
    }
    if (aaRes.count > 0) {
      notifyAutoArchiveToast(aaRes);
    }
  }

  function startRolloverWatcher() {
    if (rolloverTimer) clearInterval(rolloverTimer);
    rolloverTimer = setInterval(checkDateTick, 60000);
  }

  function goalItemById(id) {
    var items = state.goalMonitor ? state.goalMonitor.items : [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  function trackerItemById(id) {
    var items = state.trackerMonitor ? state.trackerMonitor.items : [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  function colorPickerHtml(selectedColor, fieldName) {
    var html = '<div class="bt-mon-color-pick" role="radiogroup" aria-label="选择颜色">';
    COLORS.forEach(function (c) {
      var on = c === selectedColor;
      html += '<button type="button" class="bt-mon-color-opt c-' + c + (on ? ' is-on' : '') + '" data-mon-action="pick-color" data-field="' + fieldName + '" data-color="' + c + '" title="' + c + '" aria-checked="' + (on ? 'true' : 'false') + '"></button>';
    });
    return html + '</div>';
  }

  function renderMonitorTitleEditHtml(sec, value) {
    var inputId = sec === 'goal' ? 'monGoalTitleInput' : 'monTrkTitleInput';
    return '<div class="bt-mon-sec-title-form" data-mon-form="title">' +
      '<input id="' + inputId + '" class="bt-mon-input title-edit" type="text" maxlength="20" autocomplete="off" placeholder="区块标题" data-mon-field="sec-title" value="' + esc(value) + '">' +
      '<button type="button" class="bt-mon-btn" data-mon-action="title-cancel">取消</button>' +
      '<button type="button" class="bt-mon-btn primary" data-mon-action="title-save">确定</button>' +
    '</div>';
  }

  function renderGoalEditorForm(ed) {
    var cycleOpts = GOAL_CYCLES.map(function (c) {
      return '<option value="' + c + '"' + (ed.cycle === c ? ' selected' : '') + '>' + GOAL_CYCLE_LABELS[c] + '</option>';
    }).join('');
    var extraHtml = '';
    if (ed.expanded) {
      extraHtml = '<div class="bt-mon-form-extra">' +
        '<div class="bt-mon-form-row">' +
          '<input id="monGoalUnitInput" class="bt-mon-input unit" type="text" maxlength="8" autocomplete="off" placeholder="单位(可选)" title="显示单位，如 条 / 分钟" data-mon-field="goal-unit" value="' + esc(ed.unit) + '">' +
          '<input id="monGoalStepInput" class="bt-mon-input step" type="number" min="1" max="9999" step="1" placeholder="步长" title="每次点击 +/- 增减数值" data-mon-field="goal-step" value="' + esc(ed.step) + '">' +
          '<select id="monGoalCycleSelect" class="bt-mon-select" title="重置周期" data-mon-field="goal-cycle">' + cycleOpts + '</select>' +
        '</div>' +
        '<div class="bt-mon-form-row">' +
          '<input id="monGoalCategoryInput" class="bt-mon-input cat" type="text" maxlength="16" autocomplete="off" placeholder="分类(可选)" data-mon-field="goal-category" value="' + esc(ed.category) + '">' +
          colorPickerHtml(ed.color, 'goal') +
        '</div>' +
      '</div>';
    }
    return '<div class="bt-mon-form" data-mon-form="goal">' +
      '<div class="bt-mon-form-main">' +
        '<input id="monGoalLabelInput" class="bt-mon-input" type="text" maxlength="24" autocomplete="off" placeholder="目标名称，如 专注阅读" data-mon-field="goal-label" value="' + esc(ed.label) + '">' +
        '<input id="monGoalTargetInput" class="bt-mon-input num" type="number" min="1" max="99999" step="1" placeholder="目标" title="周期目标数值" data-mon-field="goal-target" value="' + esc(ed.target) + '">' +
        '<button type="button" class="bt-mon-more-btn' + (ed.expanded ? ' is-open' : '') + '" data-mon-action="goal-toggle-more" title="展开或收起更多属性">' + (ed.expanded ? '收起' : '更多') + '</button>' +
        '<div class="bt-mon-form-actions">' +
          '<button type="button" class="bt-mon-btn" data-mon-action="goal-cancel">取消</button>' +
          '<button type="button" class="bt-mon-btn primary" data-mon-action="goal-save">保存</button>' +
        '</div>' +
      '</div>' +
      extraHtml +
    '</div>';
  }

  function renderTrackerEditorForm(ed) {
    var isDown = ed.mode === 'down';
    var extraHtml = '';
    if (ed.expanded) {
      extraHtml = '<div class="bt-mon-form-extra">' +
        '<div class="bt-mon-form-row">' +
          '<input id="monTrkCategoryInput" class="bt-mon-input cat" type="text" maxlength="16" autocomplete="off" placeholder="分类(可选)" data-mon-field="trk-category" value="' + esc(ed.category) + '">' +
          colorPickerHtml(ed.color, 'trk') +
        '</div>' +
      '</div>';
    }
    return '<div class="bt-mon-form" data-mon-form="trk">' +
      '<div class="bt-mon-form-main">' +
        '<input id="monTrkNameInput" class="bt-mon-input" type="text" maxlength="40" autocomplete="off" placeholder="追踪名称" data-mon-field="trk-name" value="' + esc(ed.name) + '">' +
        '<div class="bt-mon-mode-seg" role="group" aria-label="计时模式">' +
          '<button type="button" class="bt-mon-mode-btn' + (!isDown ? ' is-on' : '') + '" data-mon-action="trk-set-mode" data-mode="up">正计时</button>' +
          '<button type="button" class="bt-mon-mode-btn' + (isDown ? ' is-on' : '') + '" data-mon-action="trk-set-mode" data-mode="down">倒计时</button>' +
        '</div>' +
        '<input id="monTrkDateInput" class="bt-mon-input date" type="date" title="' + (isDown ? '目标日期' : '开始日期') + '" data-mon-field="trk-date" value="' + esc(ed.date) + '">' +
        '<button type="button" class="bt-mon-more-btn' + (ed.expanded ? ' is-open' : '') + '" data-mon-action="trk-toggle-more" title="展开或收起更多属性">' + (ed.expanded ? '收起' : '更多') + '</button>' +
        '<div class="bt-mon-form-actions">' +
          '<button type="button" class="bt-mon-btn" data-mon-action="trk-cancel">取消</button>' +
          '<button type="button" class="bt-mon-btn primary" data-mon-action="trk-save">保存</button>' +
        '</div>' +
      '</div>' +
      extraHtml +
    '</div>';
  }

  function renderMonitors() {
    if (!els.monitorsPanel) return;
    var prevBody = els.monitorsPanel.querySelector('.bt-mon-body');
    var prevScrollTop = prevBody ? prevBody.scrollTop : 0;
    var gm = state.goalMonitor || defaultGoalMonitor();
    var trk = state.trackerMonitor || defaultTrackerMonitor();
    var today = todayIso();

    els.monitorsPanel.classList.toggle('is-collapsed', !!state.monitorsCollapsed);

    var goalDoneCount = 0;
    gm.items.forEach(function (it) {
      if (it.count >= it.target) goalDoneCount++;
    });
    var allGoalDone = gm.items.length > 0 && goalDoneCount === gm.items.length;

    var activeTrackers = [];
    var archivedTrackers = [];
    trk.items.forEach(function (item) {
      if (item.archived) archivedTrackers.push(item);
      else activeTrackers.push(item);
    });

    var summaryParts = [];
    if (gm.items.length > 0) {
      var firstParts = [];
      for (var s = 0; s < gm.items.length && s < 2; s++) {
        firstParts.push(esc(gm.items[s].label) + ' ' + gm.items[s].count + '/' + gm.items[s].target);
      }
      if (gm.items.length > 2) firstParts.push('+' + (gm.items.length - 2));
      summaryParts.push('<b class="' + (allGoalDone ? 'is-done' : '') + '">' + firstParts.join(' · ') + '</b>');
    } else {
      summaryParts.push(esc(gm.title) + ' 0 项');
    }
    summaryParts.push(esc(trk.title) + ' <b>' + activeTrackers.length + '</b>');

    var html = '';
    html += '<div class="bt-mon-bar">' +
      '<button type="button" class="bt-mon-bar-toggle" data-mon-action="toggle-panel" aria-expanded="' + (!state.monitorsCollapsed ? 'true' : 'false') + '" title="' + (state.monitorsCollapsed ? '展开监控面板' : '折叠监控面板') + '">' +
        '<span class="bt-mon-chev' + (state.monitorsCollapsed ? ' is-collapsed' : '') + '">' + ICONS.chevMini + '</span>' +
        '<span class="bt-mon-bar-title">日常监控</span>' +
        '<span class="bt-mon-bar-summary">' + summaryParts.join(' · ') + '</span>' +
      '</button>' +
      '<button type="button" id="monTplBtn" class="bt-mon-tpl-btn bt-mon-edit-only" data-mon-action="open-templates" data-popover-anchor="monitorTemplates" title="套用预设监控模板">模板</button>' +
    '</div>';

    if (!state.monitorsCollapsed) {
      var bothEmpty = gm.items.length === 0 && trk.items.length === 0 && !monGoalEditor && !monTrkEditor && !monTitleEditor;
      html += '<div class="bt-mon-body">';

      if (bothEmpty) {
        html += '<div class="bt-mon-empty-guide">' +
          '<p class="bt-mon-guide-text">在这里记录每日打卡与重要天数，不用自己从零配置。</p>' +
          '<div class="bt-mon-guide-actions">' +
            (state.locked
              ? '<button type="button" class="bt-mon-guide-btn" data-mon-action="guide-unlock">解锁并开始配置</button>'
              : '<button type="button" class="bt-mon-guide-btn" data-mon-action="guide-templates" data-popover-anchor="monitorTemplates">一键套用预设模板</button>' +
                '<div class="bt-mon-guide-links">' +
                  '<button type="button" class="bt-mon-guide-link" data-mon-action="goal-open-add">+ 手动加目标</button>' +
                  '<button type="button" class="bt-mon-guide-link" data-mon-action="trk-open-add">+ 手动加天数</button>' +
                '</div>') +
          '</div>' +
        '</div>' +
        '</div>';
        els.monitorsPanel.innerHTML = html;
        if (prevScrollTop > 0) {
          var nextBodyEmpty = els.monitorsPanel.querySelector('.bt-mon-body');
          if (nextBodyEmpty) nextBodyEmpty.scrollTop = prevScrollTop;
        }
        return;
      }

      /* Section 1: Goal Monitor */
      html += '<div class="bt-mon-sec' + (gm.collapsed ? ' is-collapsed' : '') + '">';
      if (!state.locked && monTitleEditor && monTitleEditor.sec === 'goal') {
        html += renderMonitorTitleEditHtml('goal', monTitleEditor.value);
      } else {
        html += '<div class="bt-mon-sec-head">' +
          '<button type="button" class="bt-mon-sec-toggle" data-mon-action="toggle-goal" aria-expanded="' + (!gm.collapsed ? 'true' : 'false') + '">' +
            '<span class="bt-mon-chev' + (gm.collapsed ? ' is-collapsed' : '') + '">' + ICONS.chevMini + '</span>' +
            '<span class="bt-mon-sec-title-text">' + esc(gm.title) + '</span>' +
            '<span class="bt-mon-badge' + (allGoalDone ? ' is-done' : '') + '">' + goalDoneCount + '/' + gm.items.length + ' 达标</span>' +
          '</button>' +
          '<div class="bt-mon-sec-ops bt-mon-edit-only">' +
            '<button type="button" class="bt-mon-icon-btn" data-mon-action="goal-edit-title" title="修改区块标题">' + ICONS.pencil + '</button>' +
            '<button type="button" class="bt-mon-add-btn" data-mon-action="goal-open-add" title="新增目标项">' + ICONS.plus + '<span>目标</span></button>' +
          '</div>' +
        '</div>';
      }

      if (!gm.collapsed) {
        html += '<div class="bt-mon-sec-content">';
        if (gm.items.length === 0 && (!monGoalEditor || monGoalEditor.mode !== 'add')) {
          html += '<div class="bt-mon-empty">' + (state.locked ? '暂无目标项（解锁后可添加或套用右上「模板」）' : '暂无目标项，点「+ 目标」添加或点右上「模板」一键套用') + '</div>';
        }
        gm.items.forEach(function (it) {
          if (!state.locked && monGoalEditor && monGoalEditor.mode === 'edit' && monGoalEditor.id === it.id) {
            html += renderGoalEditorForm(monGoalEditor);
            return;
          }
          var reached = it.count >= it.target;
          var decDisabled = it.count <= 0;
          var unitText = it.unit ? (' ' + it.unit) : '';
          var cycleTag = it.cycle !== 'daily' ? '<span class="bt-mon-cycle-tag">' + GOAL_CYCLE_SHORT[it.cycle] + '</span>' : '';
          var catTag = it.category ? '<span class="bt-mon-cat-pill c-' + it.color + '">' + esc(it.category) + '</span>' : '';
          var stepLabel = it.step > 1 ? ('（步长 ' + it.step + '）') : '';
          var tip = it.label + (it.category ? (' [' + it.category + ']') : '') + ' · ' + GOAL_CYCLE_LABELS[it.cycle] + ' ' + it.count + '/' + it.target + unitText + stepLabel;

          html += '<div class="bt-mon-goal-row' + (reached ? ' is-done' : '') + '">' +
            '<div class="bt-mon-goal-left" title="' + esc(tip) + '">' +
              (reached
                ? '<span class="bt-mon-goal-check c-' + it.color + '">' + ICONS.subcheck + '</span>'
                : '<span class="bt-mon-dot c-' + it.color + '"></span>') +
              '<span class="bt-mon-goal-label">' + esc(it.label) + '</span>' +
              catTag +
              cycleTag +
            '</div>' +
            '<div class="bt-mon-goal-right">' +
              '<span class="bt-mon-goal-ratio">' + it.count + ' / ' + it.target + (it.unit ? '<span class="bt-mon-unit">' + esc(it.unit) + '</span>' : '') + '</span>' +
              '<button type="button" class="bt-mon-step-btn' + (decDisabled ? ' is-disabled' : '') + '" data-mon-action="goal-dec" data-id="' + esc(it.id) + '"' + (decDisabled ? ' disabled aria-disabled="true"' : '') + ' title="减 ' + it.step + '">−</button>' +
              '<button type="button" class="bt-mon-step-btn plus" data-mon-action="goal-inc" data-id="' + esc(it.id) + '" title="加 ' + it.step + '">+</button>' +
              '<button type="button" class="bt-mon-icon-btn bt-mon-edit-only" data-mon-action="goal-open-edit" data-id="' + esc(it.id) + '" title="编辑目标">' + ICONS.pencil + '</button>' +
              '<button type="button" class="bt-mon-icon-btn danger bt-mon-edit-only" data-mon-action="goal-del" data-id="' + esc(it.id) + '" title="删除目标">' + ICONS.close + '</button>' +
            '</div>' +
          '</div>';
        });
        if (!state.locked && monGoalEditor && monGoalEditor.mode === 'add') {
          html += renderGoalEditorForm(monGoalEditor);
        }
        html += '</div>';
      }
      html += '</div>';

      /* Section 2: Cycle Tracker Monitor */
      html += '<div class="bt-mon-sec' + (trk.collapsed ? ' is-collapsed' : '') + '">';
      if (!state.locked && monTitleEditor && monTitleEditor.sec === 'trk') {
        html += renderMonitorTitleEditHtml('trk', monTitleEditor.value);
      } else {
        html += '<div class="bt-mon-sec-head">' +
          '<button type="button" class="bt-mon-sec-toggle" data-mon-action="toggle-tracker" aria-expanded="' + (!trk.collapsed ? 'true' : 'false') + '">' +
            '<span class="bt-mon-chev' + (trk.collapsed ? ' is-collapsed' : '') + '">' + ICONS.chevMini + '</span>' +
            '<span class="bt-mon-sec-title-text">' + esc(trk.title) + '</span>' +
            '<span class="bt-mon-badge">' + activeTrackers.length + '</span>' +
          '</button>' +
          '<div class="bt-mon-sec-ops bt-mon-edit-only">' +
            '<button type="button" class="bt-mon-icon-btn" data-mon-action="trk-edit-title" title="修改区块标题">' + ICONS.pencil + '</button>' +
            '<button type="button" class="bt-mon-add-btn" data-mon-action="trk-open-add" title="添加追踪项">' + ICONS.plus + '<span>追踪</span></button>' +
          '</div>' +
        '</div>';
      }

      if (!trk.collapsed) {
        html += '<div class="bt-mon-sec-content">';
        if (activeTrackers.length === 0 && (!monTrkEditor || monTrkEditor.mode !== 'add')) {
          html += '<div class="bt-mon-empty">' + (state.locked ? '暂无追踪项（解锁后可添加）' : '暂无进行中追踪项，点击右上「+ 追踪」添加') + '</div>';
        }
        html += '<div class="bt-mon-trk-list">';
        activeTrackers.forEach(function (item) {
          if (!state.locked && monTrkEditor && monTrkEditor.mode === 'edit' && monTrkEditor.id === item.id) {
            html += renderTrackerEditorForm(monTrkEditor);
            return;
          }
          var isDown = item.mode === 'down';
          var isPaused = !isDown && item.status === 'paused';
          var pill = trackerPillInfo(item, today);
          var catTag = item.category ? '<span class="bt-mon-cat-pill c-' + item.color + '">' + esc(item.category) + '</span>' : '';
          var tip = item.name + (item.category ? (' [' + item.category + ']') : '') + ' · ' + (isDown ? ('目标日期 ' + item.date) : ('开始日期 ' + item.date + (isPaused ? '（已暂停）' : '（进行中）')));

          html += '<div class="bt-mon-trk-row' + (isPaused ? ' is-paused' : '') + (isDown ? ' is-down' : '') + '" title="' + esc(tip) + '">' +
            '<div class="bt-mon-trk-info">' +
              '<span class="bt-mon-dot c-' + item.color + (isPaused ? ' is-paused' : '') + '"></span>' +
              '<span class="bt-mon-trk-name">' + esc(item.name) + '</span>' +
              catTag +
            '</div>' +
            '<div class="bt-mon-trk-right">' +
              '<span class="bt-mon-day-pill' + pill.stateClass + '">' + esc(pill.text) + '</span>' +
              (!isDown
                ? '<button type="button" class="bt-mon-status-btn bt-mon-edit-only" data-mon-action="trk-toggle-pause" data-id="' + esc(item.id) + '" title="' + (isPaused ? '恢复天数递增' : '暂停并锁定当前天数') + '">' + (isPaused ? '恢复' : '暂停') + '</button>'
                : '') +
              '<button type="button" class="bt-mon-icon-btn bt-mon-edit-only" data-mon-action="trk-open-edit" data-id="' + esc(item.id) + '" title="编辑追踪项">' + ICONS.pencil + '</button>' +
              '<button type="button" class="bt-mon-status-btn bt-mon-edit-only" data-mon-action="trk-archive" data-id="' + esc(item.id) + '" title="归档至底部折叠区">归档</button>' +
              '<button type="button" class="bt-mon-icon-btn danger bt-mon-edit-only" data-mon-action="trk-del" data-id="' + esc(item.id) + '" title="删除追踪项">' + ICONS.close + '</button>' +
            '</div>' +
          '</div>';
        });
        html += '</div>';

        if (!state.locked && monTrkEditor && monTrkEditor.mode === 'add') {
          html += renderTrackerEditorForm(monTrkEditor);
        }

        if (archivedTrackers.length > 0) {
          html += '<div class="bt-mon-archived-sec' + (trk.archivedCollapsed ? ' is-collapsed' : '') + '">' +
            '<button type="button" class="bt-mon-archived-toggle" data-mon-action="toggle-trk-archived" aria-expanded="' + (!trk.archivedCollapsed ? 'true' : 'false') + '">' +
              '<span class="bt-mon-chev' + (trk.archivedCollapsed ? ' is-collapsed' : '') + '">' + ICONS.chevMini + '</span>' +
              '<span>已归档 (' + archivedTrackers.length + ')</span>' +
            '</button>';
          if (!trk.archivedCollapsed) {
            html += '<div class="bt-mon-archived-list">';
            archivedTrackers.forEach(function (ait) {
              var apill = trackerPillInfo(ait, today);
              var acat = ait.category ? '<span class="bt-mon-cat-pill c-' + ait.color + '">' + esc(ait.category) + '</span>' : '';
              html += '<div class="bt-mon-trk-row is-archived">' +
                '<div class="bt-mon-trk-info">' +
                  '<span class="bt-mon-dot c-' + ait.color + '"></span>' +
                  '<span class="bt-mon-trk-name">' + esc(ait.name) + '</span>' +
                  acat +
                '</div>' +
                '<div class="bt-mon-trk-right">' +
                  '<span class="bt-mon-day-pill is-archived">' + esc(apill.text) + '</span>' +
                  '<button type="button" class="bt-mon-status-btn bt-mon-edit-only" data-mon-action="trk-restore" data-id="' + esc(ait.id) + '" title="恢复到活跃追踪">恢复</button>' +
                  '<button type="button" class="bt-mon-icon-btn danger bt-mon-edit-only" data-mon-action="trk-del" data-id="' + esc(ait.id) + '" title="删除已归档项">' + ICONS.close + '</button>' +
                '</div>' +
              '</div>';
            });
            html += '</div>';
          }
          html += '</div>';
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

  function monitorTemplatesPopoverHtml() {
    var html = '<div class="pop-head">套用预设模板</div>';
    MONITOR_TEMPLATES.forEach(function (tpl) {
      html += '<button type="button" class="pop-opt bt-mon-tpl-opt" data-mon-tpl="' + esc(tpl.id) + '">' +
        '<span class="bt-mon-tpl-text"><b>' + esc(tpl.name) + '</b><span>' + esc(tpl.desc) + '</span></span>' +
      '</button>';
    });
    html += '<p class="pop-hint">将同时替换当前目标项与追踪项（支持 4.5 秒内撤销）。</p>';
    return html;
  }

  function applyMonitorTemplate(tplId) {
    if (state.locked) {
      closePopover();
      return;
    }
    var tpl = null;
    for (var i = 0; i < MONITOR_TEMPLATES.length; i++) {
      if (MONITOR_TEMPLATES[i].id === tplId) { tpl = MONITOR_TEMPLATES[i]; break; }
    }
    if (!tpl) return;

    var prevGoals = JSON.parse(JSON.stringify(state.goalMonitor.items));
    var prevTrackers = JSON.parse(JSON.stringify(state.trackerMonitor.items));
    var now = new Date();
    var today = todayIso();

    state.goalMonitor.items = tpl.goals.map(function (g) {
      return {
        id: uid(),
        label: g.label,
        category: g.category || '',
        color: g.color || 'blue',
        unit: g.unit || '',
        step: g.step || 1,
        count: 0,
        target: g.target || 1,
        cycle: g.cycle || 'daily',
        lastPeriod: periodKeyForCycle(g.cycle || 'daily', now)
      };
    });
    state.trackerMonitor.items = tpl.trackers.map(function (t) {
      return {
        id: uid(),
        name: t.name,
        category: t.category || '',
        color: t.color || 'blue',
        mode: t.mode === 'down' ? 'down' : 'up',
        date: addDaysIso(today, t.offsetDays || 0),
        status: 'active',
        pausedDays: null,
        archived: false,
        archivedDays: null
      };
    });

    state.monitorsCollapsed = false;
    state.goalMonitor.collapsed = false;
    state.trackerMonitor.collapsed = false;
    monGoalEditor = null;
    monTrkEditor = null;
    monTitleEditor = null;
    closePopover();
    save();
    renderMonitors();

    showToast('已套用「' + tpl.name + '」模板', '撤销', function () {
      state.goalMonitor.items = prevGoals;
      state.trackerMonitor.items = prevTrackers;
      save();
      renderMonitors();
    });
  }

  function onMonitorsInput(event) {
    var field = event.target.getAttribute('data-mon-field');
    if (!field) return;
    if (field === 'sec-title' && monTitleEditor) {
      monTitleEditor.value = event.target.value;
    } else if (field === 'goal-label' && monGoalEditor) {
      monGoalEditor.label = event.target.value;
    } else if (field === 'goal-target' && monGoalEditor) {
      monGoalEditor.target = event.target.value;
    } else if (field === 'goal-unit' && monGoalEditor) {
      monGoalEditor.unit = event.target.value;
    } else if (field === 'goal-step' && monGoalEditor) {
      monGoalEditor.step = event.target.value;
    } else if (field === 'goal-cycle' && monGoalEditor) {
      monGoalEditor.cycle = isValidCycle(event.target.value) ? event.target.value : 'daily';
    } else if (field === 'goal-category' && monGoalEditor) {
      monGoalEditor.category = event.target.value;
    } else if (field === 'trk-name' && monTrkEditor) {
      monTrkEditor.name = event.target.value;
    } else if (field === 'trk-date' && monTrkEditor) {
      monTrkEditor.date = event.target.value;
    } else if (field === 'trk-category' && monTrkEditor) {
      monTrkEditor.category = event.target.value;
    }
  }

  function onMonitorsKeyDown(event) {
    var form = event.target.closest('[data-mon-form]');
    if (!form) return;
    var kind = form.getAttribute('data-mon-form');
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      if (kind === 'title') commitTitleEditor();
      else if (kind === 'goal') commitGoalEditor();
      else if (kind === 'trk') commitTrackerEditor();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (kind === 'title') monTitleEditor = null;
      else if (kind === 'goal') monGoalEditor = null;
      else if (kind === 'trk') monTrkEditor = null;
      renderMonitors();
    }
  }

  function commitTitleEditor() {
    if (state.locked || !monTitleEditor) return;
    var clean = String(monTitleEditor.value || '').trim().slice(0, 20);
    if (!clean) {
      showToast('请输入区块标题');
      focusElement(monTitleEditor.sec === 'goal' ? 'monGoalTitleInput' : 'monTrkTitleInput');
      return;
    }
    if (monTitleEditor.sec === 'goal') {
      state.goalMonitor.title = clean;
    } else if (monTitleEditor.sec === 'trk') {
      state.trackerMonitor.title = clean;
    }
    monTitleEditor = null;
    save();
    renderMonitors();
  }

  function commitGoalEditor() {
    if (state.locked || !monGoalEditor) return;
    syncGoalRollover();
    var label = String(monGoalEditor.label || '').trim().slice(0, 24);
    if (!label) {
      showToast('请输入目标名称');
      focusElement('monGoalLabelInput');
      return;
    }
    var targetNum = parseInt(monGoalEditor.target, 10);
    if (isNaN(targetNum) || targetNum < 1) {
      showToast('目标数值需为不小于 1 的整数');
      focusElement('monGoalTargetInput');
      return;
    }
    if (targetNum > 99999) targetNum = 99999;

    var stepNum = parseInt(monGoalEditor.step, 10);
    if (isNaN(stepNum) || stepNum < 1) {
      showToast('步长需为不小于 1 的整数');
      monGoalEditor.expanded = true;
      renderMonitors();
      focusElement('monGoalStepInput');
      return;
    }
    if (stepNum > 9999) stepNum = 9999;

    var cycle = isValidCycle(monGoalEditor.cycle) ? monGoalEditor.cycle : 'daily';
    var category = String(monGoalEditor.category || '').trim().slice(0, 16);
    var unit = String(monGoalEditor.unit || '').trim().slice(0, 8);
    var color = COLORS.indexOf(monGoalEditor.color) >= 0 ? monGoalEditor.color : 'blue';
    var now = new Date();

    if (monGoalEditor.mode === 'add') {
      if (state.goalMonitor.items.length >= 20) {
        showToast('最多支持 20 个目标项');
        return;
      }
      state.goalMonitor.items.push({
        id: uid(),
        label: label,
        category: category,
        color: color,
        unit: unit,
        step: stepNum,
        count: 0,
        target: targetNum,
        cycle: cycle,
        lastPeriod: periodKeyForCycle(cycle, now)
      });
    } else if (monGoalEditor.mode === 'edit') {
      var item = goalItemById(monGoalEditor.id);
      if (item) {
        var cycleChanged = item.cycle !== cycle;
        item.label = label;
        item.target = targetNum;
        item.unit = unit;
        item.step = stepNum;
        item.category = category;
        item.color = color;
        item.cycle = cycle;
        if (cycleChanged) {
          item.lastPeriod = periodKeyForCycle(cycle, now);
        }
      }
    }
    monGoalEditor = null;
    save();
    renderMonitors();
  }

  function commitTrackerEditor() {
    if (state.locked || !monTrkEditor) return;
    var name = String(monTrkEditor.name || '').trim().slice(0, 40);
    if (!name) {
      showToast('请输入追踪名称');
      focusElement('monTrkNameInput');
      return;
    }
    var dateVal = String(monTrkEditor.date || '').trim();
    if (!isValidIsoDate(dateVal)) {
      showToast('请选择有效日期');
      focusElement('monTrkDateInput');
      return;
    }
    var nextMode = monTrkEditor.mode === 'down' ? 'down' : 'up';
    var category = String(monTrkEditor.category || '').trim().slice(0, 16);
    var color = COLORS.indexOf(monTrkEditor.color) >= 0 ? monTrkEditor.color : 'blue';

    if (monTrkEditor.modeForm === 'add') {
      if (state.trackerMonitor.items.length >= 50) {
        showToast('最多支持 50 个追踪项');
        return;
      }
      state.trackerMonitor.items.push({
        id: uid(),
        name: name,
        category: category,
        color: color,
        mode: nextMode,
        date: dateVal,
        status: 'active',
        pausedDays: null,
        archived: false,
        archivedDays: null
      });
    } else if (monTrkEditor.modeForm === 'edit') {
      var trk = trackerItemById(monTrkEditor.id);
      if (trk) {
        var modeChanged = trk.mode !== nextMode;
        var dateChanged = trk.date !== dateVal;
        trk.name = name;
        trk.category = category;
        trk.color = color;
        trk.mode = nextMode;
        trk.date = dateVal;
        if (modeChanged || nextMode === 'down') {
          trk.status = 'active';
          trk.pausedDays = null;
        } else if (trk.status === 'paused' && dateChanged) {
          trk.pausedDays = calcUpDaysFromDate(dateVal, todayIso());
        }
      }
    }
    monTrkEditor = null;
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
        monGoalEditor = null;
        monTrkEditor = null;
        monTitleEditor = null;
      }
      save();
      renderMonitors();
      return;
    }
    if (action === 'toggle-goal') {
      state.goalMonitor.collapsed = !state.goalMonitor.collapsed;
      if (state.goalMonitor.collapsed) monGoalEditor = null;
      save();
      renderMonitors();
      return;
    }
    if (action === 'toggle-tracker') {
      state.trackerMonitor.collapsed = !state.trackerMonitor.collapsed;
      if (state.trackerMonitor.collapsed) monTrkEditor = null;
      save();
      renderMonitors();
      return;
    }
    if (action === 'toggle-trk-archived') {
      state.trackerMonitor.archivedCollapsed = !state.trackerMonitor.archivedCollapsed;
      save();
      renderMonitors();
      return;
    }
    if (action === 'goal-inc') {
      var rolledOnInc = syncGoalRollover();
      lastObservedDate = todayIso();
      if (rolledOnInc) {
        renderHeader();
        if (historyOpen) renderHistory();
      }
      var incItem = goalItemById(id);
      if (!incItem) {
        if (rolledOnInc) {
          save();
          renderMonitors();
        }
        return;
      }
      incItem.count = Math.min(99999, incItem.count + (incItem.step || 1));
      save();
      renderMonitors();
      return;
    }
    if (action === 'goal-dec') {
      var rolledOnDec = syncGoalRollover();
      lastObservedDate = todayIso();
      if (rolledOnDec) {
        renderHeader();
        if (historyOpen) renderHistory();
      }
      var decItem = goalItemById(id);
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
      decItem.count = Math.max(0, decItem.count - (decItem.step || 1));
      save();
      renderMonitors();
      return;
    }
    if (action === 'guide-unlock') {
      if (state.locked) toggleLock();
      return;
    }

    /* Require unlocked state below */
    if (state.locked) return;

    if (action === 'open-templates' || action === 'guide-templates') {
      event.stopPropagation();
      var tplAnchor = action === 'guide-templates' ? ($('monTplBtn') || btn) : btn;
      if (isPopoverOpen() && popoverAnchor === tplAnchor) {
        closePopover();
        return;
      }
      popoverAnchor = tplAnchor;
      openPopover(monitorTemplatesPopoverHtml(), tplAnchor);
      return;
    }
    if (action === 'goal-edit-title') {
      monGoalEditor = null;
      monTrkEditor = null;
      monTitleEditor = { sec: 'goal', value: state.goalMonitor.title };
      renderMonitors();
      focusElement('monGoalTitleInput');
      return;
    }
    if (action === 'trk-edit-title') {
      monGoalEditor = null;
      monTrkEditor = null;
      monTitleEditor = { sec: 'trk', value: state.trackerMonitor.title };
      renderMonitors();
      focusElement('monTrkTitleInput');
      return;
    }
    if (action === 'title-cancel') {
      monTitleEditor = null;
      renderMonitors();
      return;
    }
    if (action === 'title-save') {
      commitTitleEditor();
      return;
    }

    if (action === 'goal-open-add') {
      state.goalMonitor.collapsed = false;
      monTrkEditor = null;
      monTitleEditor = null;
      monGoalEditor = {
        mode: 'add',
        label: '',
        target: '1',
        unit: '',
        step: '1',
        cycle: 'daily',
        category: '',
        color: 'blue',
        expanded: false
      };
      renderMonitors();
      focusElement('monGoalLabelInput');
      return;
    }
    if (action === 'goal-open-edit') {
      var editItem = goalItemById(id);
      if (!editItem) return;
      monTrkEditor = null;
      monTitleEditor = null;
      monGoalEditor = {
        mode: 'edit',
        id: editItem.id,
        label: editItem.label,
        target: String(editItem.target),
        unit: editItem.unit || '',
        step: String(editItem.step || 1),
        cycle: editItem.cycle || 'daily',
        category: editItem.category || '',
        color: editItem.color || 'blue',
        expanded: !!(editItem.unit || editItem.step > 1 || editItem.cycle !== 'daily' || editItem.category || editItem.color !== 'blue')
      };
      renderMonitors();
      focusElement('monGoalLabelInput');
      return;
    }
    if (action === 'goal-toggle-more' && monGoalEditor) {
      monGoalEditor.expanded = !monGoalEditor.expanded;
      renderMonitors();
      return;
    }
    if (action === 'goal-cancel') {
      monGoalEditor = null;
      renderMonitors();
      return;
    }
    if (action === 'goal-save') {
      commitGoalEditor();
      return;
    }
    if (action === 'goal-del') {
      var gList = state.goalMonitor.items;
      var gIdx = -1;
      for (var gi = 0; gi < gList.length; gi++) {
        if (gList[gi].id === id) { gIdx = gi; break; }
      }
      if (gIdx < 0) return;
      var removedGoal = gList.splice(gIdx, 1)[0];
      if (monGoalEditor && monGoalEditor.id === id) monGoalEditor = null;
      save();
      renderMonitors();
      showToast('已删除目标「' + clip(removedGoal.label, 14) + '」', '撤销', function () {
        var list = state.goalMonitor.items;
        if (!goalItemById(removedGoal.id) && list.length < 20) {
          var pos = Math.min(gIdx, list.length);
          list.splice(pos, 0, removedGoal);
          save();
          renderMonitors();
        }
      });
      return;
    }

    if (action === 'pick-color') {
      var field = btn.getAttribute('data-field');
      var pickedColor = btn.getAttribute('data-color');
      if (COLORS.indexOf(pickedColor) < 0) return;
      if (field === 'goal' && monGoalEditor) {
        monGoalEditor.color = pickedColor;
        renderMonitors();
      } else if (field === 'trk' && monTrkEditor) {
        monTrkEditor.color = pickedColor;
        renderMonitors();
      }
      return;
    }

    if (action === 'trk-open-add') {
      state.trackerMonitor.collapsed = false;
      monGoalEditor = null;
      monTitleEditor = null;
      monTrkEditor = {
        modeForm: 'add',
        name: '',
        mode: 'up',
        date: todayIso(),
        category: '',
        color: 'blue',
        expanded: false
      };
      renderMonitors();
      focusElement('monTrkNameInput');
      return;
    }
    if (action === 'trk-open-edit') {
      var editTrk = trackerItemById(id);
      if (!editTrk) return;
      monGoalEditor = null;
      monTitleEditor = null;
      monTrkEditor = {
        modeForm: 'edit',
        id: editTrk.id,
        name: editTrk.name,
        mode: editTrk.mode || 'up',
        date: editTrk.date,
        category: editTrk.category || '',
        color: editTrk.color || 'blue',
        expanded: !!(editTrk.category || editTrk.color !== 'blue')
      };
      renderMonitors();
      focusElement('monTrkNameInput');
      return;
    }
    if (action === 'trk-set-mode' && monTrkEditor) {
      var m = btn.getAttribute('data-mode');
      monTrkEditor.mode = m === 'down' ? 'down' : 'up';
      renderMonitors();
      return;
    }
    if (action === 'trk-toggle-more' && monTrkEditor) {
      monTrkEditor.expanded = !monTrkEditor.expanded;
      renderMonitors();
      return;
    }
    if (action === 'trk-cancel') {
      monTrkEditor = null;
      renderMonitors();
      return;
    }
    if (action === 'trk-save') {
      commitTrackerEditor();
      return;
    }
    if (action === 'trk-toggle-pause') {
      var targetTrk = trackerItemById(id);
      if (!targetTrk || targetTrk.mode !== 'up' || targetTrk.archived) return;
      var today = todayIso();
      if (targetTrk.status === 'paused') {
        var lockedDays = typeof targetTrk.pausedDays === 'number' ? Math.floor(targetTrk.pausedDays) : 0;
        if (lockedDays <= 0) {
          targetTrk.date = today;
        } else {
          targetTrk.date = addDaysIso(today, -(lockedDays - 1));
        }
        targetTrk.status = 'active';
        targetTrk.pausedDays = null;
      } else {
        targetTrk.pausedDays = calcTrackerUpDays(targetTrk, today);
        targetTrk.status = 'paused';
      }
      save();
      renderMonitors();
      return;
    }
    if (action === 'trk-archive') {
      var archTrk = trackerItemById(id);
      if (!archTrk || archTrk.archived) return;
      var prevSnap = {
        archived: archTrk.archived,
        archivedDays: archTrk.archivedDays,
        date: archTrk.date,
        status: archTrk.status,
        pausedDays: archTrk.pausedDays
      };
      var nowDay = todayIso();
      if (archTrk.mode === 'up') {
        archTrk.archivedDays = calcTrackerUpDays(archTrk, nowDay);
      } else {
        archTrk.archivedDays = null;
      }
      archTrk.archived = true;
      if (monTrkEditor && monTrkEditor.id === id) monTrkEditor = null;
      save();
      renderMonitors();
      showToast('已归档「' + clip(archTrk.name, 14) + '」', '撤销', function () {
        var cur = trackerItemById(id);
        if (!cur) return;
        cur.archived = prevSnap.archived;
        cur.archivedDays = prevSnap.archivedDays;
        cur.date = prevSnap.date;
        cur.status = prevSnap.status;
        cur.pausedDays = prevSnap.pausedDays;
        save();
        renderMonitors();
      });
      return;
    }
    if (action === 'trk-restore') {
      var resTrk = trackerItemById(id);
      if (!resTrk || !resTrk.archived) return;
      var beforeRestore = {
        archived: resTrk.archived,
        archivedDays: resTrk.archivedDays,
        date: resTrk.date,
        status: resTrk.status,
        pausedDays: resTrk.pausedDays
      };
      var todayStr = todayIso();
      if (resTrk.mode === 'up') {
        var frozen = (typeof resTrk.archivedDays === 'number' && isFinite(resTrk.archivedDays))
          ? Math.floor(resTrk.archivedDays)
          : calcTrackerUpDays(resTrk, todayStr);
        if (resTrk.status === 'paused') {
          resTrk.pausedDays = Math.max(0, frozen);
        } else {
          resTrk.status = 'active';
          resTrk.pausedDays = null;
          if (frozen <= 0) {
            resTrk.date = todayStr;
          } else {
            resTrk.date = addDaysIso(todayStr, -(frozen - 1));
          }
        }
      } else {
        resTrk.status = 'active';
        resTrk.pausedDays = null;
      }
      resTrk.archived = false;
      resTrk.archivedDays = null;
      save();
      renderMonitors();
      showToast('已恢复「' + clip(resTrk.name, 14) + '」', '撤销', function () {
        var cur = trackerItemById(id);
        if (!cur) return;
        cur.archived = beforeRestore.archived;
        cur.archivedDays = beforeRestore.archivedDays;
        cur.date = beforeRestore.date;
        cur.status = beforeRestore.status;
        cur.pausedDays = beforeRestore.pausedDays;
        save();
        renderMonitors();
      });
      return;
    }
    if (action === 'trk-del') {
      var tList = state.trackerMonitor.items;
      var tIdx = -1;
      for (var ti = 0; ti < tList.length; ti++) {
        if (tList[ti].id === id) { tIdx = ti; break; }
      }
      if (tIdx < 0) return;
      var removedTrk = tList.splice(tIdx, 1)[0];
      if (monTrkEditor && monTrkEditor.id === id) monTrkEditor = null;
      save();
      renderMonitors();
      showToast('已删除追踪「' + clip(removedTrk.name, 14) + '」', '撤销', function () {
        var list = state.trackerMonitor.items;
        if (!trackerItemById(removedTrk.id) && list.length < 50) {
          var pos = Math.min(tIdx, list.length);
          list.splice(pos, 0, removedTrk);
          save();
          renderMonitors();
        }
      });
      return;
    }
  }

  /* ---------------- onboarding (3-step guide) ---------------- */

  function onboardingStepsData() {
    var shortcutText = hotkeyLabel ? ('按快捷键 <b>' + esc(hotkeyLabel) + '</b>') : '使用解锁快捷键';
    return [
      {
        title: '先认识锁定和解锁',
        desc: '平时处于锁定状态以防止误触，但你可以直接<b>勾选待办</b>和点击 <b>+/- 计数</b>；需要新增、修改或归档时，只需点击右上角<b>「解锁编辑」</b>或' + shortcutText + '。'
      },
      {
        title: '每日目标与天数追踪',
        desc: '上方监控区可记录日常打卡次数与正/倒计时天数，跨天会自动归档清零；不知道怎么配，解锁后点<b>「模板」</b>即可一键套用常用方案。'
      },
      {
        title: '手动归档与自动归档',
        desc: '解锁后可点待办右侧小盒子图标单条归档，或点底部<b>「归档已完成」</b>批量收起；归档内容全部保存在顶部日历<b>「回顾」</b>中随时可恢复；点右下角齿轮<b>「设置」</b>可开关和修改每月自动归档日。'
      }
    ];
  }

  function maybeOpenOnboarding() {
    if (DEMO || compactMode || state.onboardingDone) return;
    if (!onboardingOpen) {
      openOnboarding(0);
    }
  }

  function openOnboarding(step) {
    if (!els.onboardingOverlay) return;
    onboardingStep = Math.max(0, Math.min(2, step || 0));
    onboardingOpen = true;
    closePopover();
    renderOnboarding();
    els.onboardingOverlay.classList.add('open');
    els.onboardingOverlay.setAttribute('aria-hidden', 'false');
  }

  function closeOnboarding(markDone) {
    onboardingOpen = false;
    if (els.onboardingOverlay) {
      els.onboardingOverlay.classList.remove('open');
      els.onboardingOverlay.setAttribute('aria-hidden', 'true');
      els.onboardingOverlay.innerHTML = '';
    }
    if (markDone && !state.onboardingDone) {
      state.onboardingDone = true;
      save();
      if (settingsOpen) renderSettings();
    }
  }

  function skipOnboarding() {
    closeOnboarding(true);
  }

  function finishOnboarding(unlockAndPickTpl) {
    if (unlockAndPickTpl) {
      closeOnboarding(false);
      state.onboardingDone = true;
      if (state.locked) {
        state.locked = false;
        monGoalEditor = null;
        monTrkEditor = null;
        monTitleEditor = null;
        editor = null;
        editingSub = null;
        addingSubFor = null;
      }
      state.monitorsCollapsed = false;
      save();
      renderAll();
      var tplAnchor = $('monTplBtn');
      if (tplAnchor) {
        popoverAnchor = tplAnchor;
        openPopover(monitorTemplatesPopoverHtml(), tplAnchor);
      }
      return;
    }
    closeOnboarding(true);
  }

  function renderOnboarding() {
    if (!onboardingOpen || !els.onboardingOverlay) return;
    var steps = onboardingStepsData();
    var cur = steps[onboardingStep] || steps[0];
    var dotsHtml = '';
    for (var i = 0; i < steps.length; i++) {
      dotsHtml += '<span class="bt-onb-dot' + (i === onboardingStep ? ' is-on' : '') + '"></span>';
    }
    var actionsHtml = '';
    if (onboardingStep > 0) {
      actionsHtml += '<button type="button" class="bt-onb-btn" data-onb-act="prev">上一步</button>';
    }
    if (onboardingStep < steps.length - 1) {
      actionsHtml += '<button type="button" class="bt-onb-btn primary" data-onb-act="next">下一步</button>';
    } else {
      actionsHtml += '<button type="button" class="bt-onb-btn" data-onb-act="finish">开始使用</button>';
      actionsHtml += '<button type="button" class="bt-onb-btn primary" data-onb-act="unlock-template">解锁并选模板</button>';
    }

    els.onboardingOverlay.innerHTML =
      '<div class="bt-onb-card" role="dialog" aria-modal="true" aria-label="新手使用教程">' +
        '<div class="bt-onb-head">' +
          '<div class="bt-onb-step-info">' +
            '<span class="bt-onb-step-badge">第 ' + (onboardingStep + 1) + ' / ' + steps.length + ' 步</span>' +
            '<div class="bt-onb-dots">' + dotsHtml + '</div>' +
          '</div>' +
          '<button type="button" class="bt-onb-skip" data-onb-act="skip">跳过</button>' +
        '</div>' +
        '<div class="bt-onb-body">' +
          '<h3 class="bt-onb-title">' + esc(cur.title) + '</h3>' +
          '<p class="bt-onb-desc">' + cur.desc + '</p>' +
        '</div>' +
        '<div class="bt-onb-foot">' + actionsHtml + '</div>' +
      '</div>';
  }

  function onOnboardingClick(event) {
    var btn = event.target.closest('[data-onb-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-onb-act');
    if (act === 'skip') {
      skipOnboarding();
    } else if (act === 'prev') {
      if (onboardingStep > 0) {
        onboardingStep--;
        renderOnboarding();
      }
    } else if (act === 'next') {
      if (onboardingStep < 2) {
        onboardingStep++;
        renderOnboarding();
      }
    } else if (act === 'finish') {
      finishOnboarding(false);
    } else if (act === 'unlock-template') {
      finishOnboarding(true);
    }
  }

  /* ---------------- GitHub release update checker ---------------- */

  function parseSemverParts(ver) {
    var clean = String(ver || '').trim().replace(/^[vV]/, '').split('-')[0];
    if (!/^\d+(\.\d+){0,3}$/.test(clean)) return null;
    var raw = clean.split('.');
    return [
      parseInt(raw[0] || '0', 10),
      parseInt(raw[1] || '0', 10),
      parseInt(raw[2] || '0', 10)
    ];
  }

  function compareSemver(remoteVer, localVer) {
    var a = parseSemverParts(remoteVer);
    var b = parseSemverParts(localVer);
    if (!a || !b) return 0;
    for (var i = 0; i < 3; i++) {
      if (a[i] > b[i]) return 1;
      if (a[i] < b[i]) return -1;
    }
    return 0;
  }

  function isSafeReleaseZipUrl(url) {
    return typeof url === 'string' &&
      url.indexOf(GITHUB_DOWNLOAD_PREFIX) === 0 &&
      /\.zip$/i.test(url);
  }

  function extractChangelogLatest(markdown) {
    if (typeof markdown !== 'string' || !markdown.trim()) return null;
    var match = markdown.match(/^##\s+\[([vV]?\d+\.\d+\.\d+)\]/m);
    if (!match || !match[1]) return null;
    var rawTag = match[1].trim();
    if (!parseSemverParts(rawTag)) return null;
    var cleanVer = rawTag.replace(/^[vV]/, '');
    var tag = 'v' + cleanVer;

    var startIdx = markdown.indexOf(match[0]) + match[0].length;
    var rest = markdown.slice(startIdx);
    var nextSec = rest.search(/^##\s+\[/m);
    var block = nextSec >= 0 ? rest.slice(0, nextSec) : rest;
    var lines = block.split(/\r?\n/);
    var picked = [];
    for (var i = 0; i < lines.length && picked.length < 3; i++) {
      var rawLine = lines[i];
      if (!/^\s*-\s+/.test(rawLine) || /^\s{2,}-\s+/.test(rawLine)) continue;
      var text = rawLine.replace(/^\s*-\s+/, '').replace(/\*\*/g, '').replace(/\x60([^\x60]*)\x60/g, '$1').replace(/：$/, '').trim();
      if (text) picked.push(clip(text, 44));
    }

    var zipUrl = GITHUB_DOWNLOAD_PREFIX + tag + '/BlueTodo-Monitor-' + tag + '.zip';
    if (!isSafeReleaseZipUrl(zipUrl)) zipUrl = '';

    return {
      tag: tag,
      version: cleanVer,
      zipUrl: zipUrl,
      summary: picked.join('；')
    };
  }

  function syncSettingsUpdateBadge() {
    if (!els.settingsBtn) return;
    var hasNew = !!(updateResult && updateResult.status === 'available');
    els.settingsBtn.classList.toggle('has-update', hasNew);
    els.settingsBtn.title = hasNew ? ('设置（发现新版本 ' + updateResult.tag + '）') : '设置';
  }

  function copyPlainText(text, successMsg) {
    if (!text) return;
    var done = function () { showToast(successMsg || '已复制链接'); };
    var fail = function () { showToast('复制失败，请手动访问 GitHub Releases'); };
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

  function triggerZipDownload(url) {
    if (!isSafeReleaseZipUrl(url)) {
      showToast('下载链接校验未通过，请复制链接在浏览器打开');
      return;
    }
    if (els.downloadFrame) {
      els.downloadFrame.src = 'about:blank';
      setTimeout(function () {
        if (els.downloadFrame) els.downloadFrame.src = url;
      }, 20);
    }
    showToast('已开始从 GitHub 下载 · 若较慢可点「复制下载链接」用浏览器下载');
  }

  function maybeScheduleBootUpdateCheck() {
    if (DEMO || bootUpdateScheduled || !state.autoCheckUpdate) return;
    bootUpdateScheduled = true;
    setTimeout(function () {
      if (!state.autoCheckUpdate) return;
      checkForUpdates(false);
    }, 1800);
  }

  function checkForUpdates(manual) {
    if (updateChecking) return;
    if (typeof XMLHttpRequest === 'undefined') {
      if (manual) showToast('当前环境不支持联网检测');
      return;
    }
    updateChecking = true;
    if (settingsOpen && !isSettingsEditingActive()) renderSettings();

    function finishWithInfo(info) {
      updateChecking = false;
      if (compareSemver(info.version, APP_VERSION) > 0) {
        updateResult = {
          status: 'available',
          tag: info.tag,
          latestVersion: info.version,
          zipUrl: info.zipUrl,
          summary: info.summary
        };
        syncSettingsUpdateBadge();
        if (manual) {
          showToast('发现新版本 ' + info.tag + ' · 点击卡片下方即可下载');
        } else if (!onboardingOpen && !settingsOpen && !compactMode) {
          showToast('发现新版本 ' + info.tag, '去更新', function () {
            openSettings();
            if (updateResult && updateResult.zipUrl) {
              triggerZipDownload(updateResult.zipUrl);
            }
          });
        }
      } else {
        updateResult = {
          status: 'latest',
          latestVersion: info.version
        };
        syncSettingsUpdateBadge();
        if (manual) {
          showToast('当前已是最新版本 (v' + APP_VERSION + ')');
        }
      }
      if (settingsOpen && !isSettingsEditingActive()) {
        renderSettings();
      }
    }

    function failAll(msg) {
      updateChecking = false;
      updateResult = { status: 'error', errorMsg: msg };
      if (settingsOpen && !isSettingsEditingActive()) renderSettings();
      if (manual) showToast(msg);
    }

    function tryEndpoint(index) {
      if (index >= CHANGELOG_URLS.length) {
        failAll('连接更新源超时，请检查网络或复制链接查看');
        return;
      }
      var url = CHANGELOG_URLS[index];
      var xhr = new XMLHttpRequest();
      try {
        xhr.open('GET', url, true);
        xhr.timeout = 6000;
      } catch (err) {
        tryEndpoint(index + 1);
        return;
      }

      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        if (xhr.status >= 200 && xhr.status < 300) {
          var info = extractChangelogLatest(xhr.responseText);
          if (info) {
            finishWithInfo(info);
          } else {
            tryEndpoint(index + 1);
          }
        } else {
          tryEndpoint(index + 1);
        }
      };

      xhr.ontimeout = function () {
        tryEndpoint(index + 1);
      };

      try {
        xhr.send(null);
      } catch (err) {
        tryEndpoint(index + 1);
      }
    }

    tryEndpoint(0);
  }

  function renderUpdateCardHtml() {
    var autoOn = state.autoCheckUpdate !== false;
    var statusHtml = '';
    if (updateChecking) {
      statusHtml = '<div class="set-note upd-status">正在向 GitHub 检查最新版本…</div>';
    } else if (updateResult && updateResult.status === 'available') {
      statusHtml = '<div class="upd-box is-new">' +
        '<div class="upd-box-title">🎉 发现新版本 <b>' + esc(updateResult.tag) + '</b></div>' +
        (updateResult.summary ? '<div class="upd-box-desc">' + esc(updateResult.summary) + '</div>' : '') +
        '<div class="upd-actions">' +
          (updateResult.zipUrl ? '<button class="set-btn primary" id="downloadUpdateBtn">直接下载新版 (.zip)</button>' : '') +
          '<button class="set-btn" id="copyUpdateUrlBtn">复制下载链接</button>' +
        '</div>' +
        '<div class="upd-tip">下载后关闭软件，解压覆盖程序目录即可（本地 todos.json 数据不会丢失）。</div>' +
      '</div>';
    } else if (updateResult && updateResult.status === 'latest') {
      statusHtml = '<div class="set-note upd-status is-ok">当前已是最新版本（v' + esc(APP_VERSION) + '）。</div>';
    } else if (updateResult && updateResult.status === 'error') {
      statusHtml = '<div class="upd-box is-err">' +
        '<div class="upd-box-desc">' + esc(updateResult.errorMsg || '检查更新失败') + '</div>' +
        '<div class="upd-actions"><button class="set-btn" id="copyUpdateUrlBtn">复制 GitHub 下载页链接</button></div>' +
      '</div>';
    }

    return '<div class="set-card update-card">' +
      '<div class="set-row">' +
        '<div class="set-label"><b>版本与更新</b><span>当前版本 v' + esc(APP_VERSION) + ' · 从 GitHub 检测并下载更新包</span></div>' +
        '<button class="set-btn" id="checkUpdateBtn"' + (updateChecking ? ' disabled' : '') + '>' + (updateChecking ? '检查中…' : '检查更新') + '</button>' +
      '</div>' +
      '<div class="set-row upd-auto-row">' +
        '<div class="set-label"><span>启动时自动检测新版本（关闭后完全不联网）</span></div>' +
        '<button class="switch' + (autoOn ? ' on' : '') + '" id="autoUpdateSwitch" role="switch" aria-checked="' + (autoOn ? 'true' : 'false') + '" title="' + (autoOn ? '关闭启动自动检测' : '开启启动自动检测') + '"></button>' +
      '</div>' +
      statusHtml +
    '</div>';
  }

  init();
})();



(function () {
  var READ_KEY = 'app_read_notifications_v1';
  var SELECTED_KEY = 'selected_notification';

  function log() {
    if (!window.__NOTIF_DEBUG) return;
    console.log.apply(console, arguments);
  }
  window.__NOTIF_DEBUG = true; 

  function loadRead() {
    try { var r = localStorage.getItem(READ_KEY); return r ? JSON.parse(r) : []; } catch (e) { return []; }
  }
  function saveRead(arr) {
    try { localStorage.setItem(READ_KEY, JSON.stringify(arr)); } catch (e) {}
  }

  
  function textOf(el) { return el ? (el.textContent || '').trim() : ''; }


  function findCard(el) {
    if (!el) return null;
    var card = el.closest ? el.closest('.notification-card') : null;
    if (card) return card;
  
    card = el.closest ? el.closest('.rounded-xl') : null;
    if (card) return card;
  
    var cur = el;
    while (cur && cur !== document.body) {
      if (cur.parentElement && cur.parentElement.tagName.toLowerCase() === 'main') return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  function makeId(card, idx) {
    if (!card) return 'notif-' + idx;
    if (card.dataset && card.dataset.notifId) return card.dataset.notifId;
    var titleEl = card.querySelector('p.font-medium, p.text-base, h3, h2') || card.querySelector('p');
    var title = textOf(titleEl);
    var slug = (title || ('notif-' + idx)).toLowerCase().replace(/[^\w\s-]/g,'').trim().replace(/\s+/g,'-');
    var id = slug + '-' + idx;
    try { card.dataset.notifId = id; } catch (e){}
    return id;
  }

  function findDot(card) {
    if (!card) return null;
    var sel = ['.unread-dot', '.size-2.5', '.w-2.h-2.rounded-full', '.dot', '.notif-dot'];
    for (var i=0;i<sel.length;i++){
      var d = card.querySelector(sel[i]);
      if (d) return d;
    }
    var nodes = card.querySelectorAll('*');
    var candidate = null;
    for (var j=0;j<nodes.length;j++){
      var n = nodes[j];
      var cs = window.getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') === 0) continue;
      var w = parseFloat(cs.width) || 0, h = parseFloat(cs.height) || 0;
      if (w > 4 && w <= 24 && h > 4 && h <= 24 && (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)')) {
        candidate = n; break;
      }
    }
    return candidate;
  }

  function applyReadVisual(card) {
    if (!card) return;
    card.classList.remove('bg-primary/10', 'dark:bg-primary/20', 'bg-primary');
    card.classList.add('bg-white', 'dark:bg-background-dark');
    var dot = findDot(card);
    if (dot) {
      try { dot.style.display = 'none'; } catch(e){}
    } else {
   
      try { card.classList.add('dot-hidden'); } catch(e){}
    }
  }

  function initAssignIds() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll('.notification-card'));
    if (!nodes.length) nodes = Array.prototype.slice.call(document.querySelectorAll('.rounded-xl'));
    for (var i=0;i<nodes.length;i++){
      makeId(nodes[i], i);
    }
    log('initAssignedIds for', nodes.length, 'cards');
  }

  function applySavedReadState() {
    var read = loadRead();
    if (!read || !read.length) return;
    var nodes = Array.prototype.slice.call(document.querySelectorAll('.notification-card'));
    if (!nodes.length) nodes = Array.prototype.slice.call(document.querySelectorAll('.rounded-xl'));
    for (var i=0;i<nodes.length;i++){
      var id = nodes[i].dataset && nodes[i].dataset.notifId ? nodes[i].dataset.notifId : makeId(nodes[i], i);
      if (read.indexOf(id) !== -1) applyReadVisual(nodes[i]);
    }
    log('applied saved read state', read.length);
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target;
 
    if (el.closest && el.closest('a,button,input,textarea')) {
     
      if (el.tagName && el.tagName.toLowerCase() === 'button') return;
    }

    var card = findCard(el);
    if (!card) return; 
    var list = Array.prototype.slice.call(document.querySelectorAll('.notification-card'));
    if (!list.length) list = Array.prototype.slice.call(document.querySelectorAll('.rounded-xl'));
    var idx = list.indexOf(card);
    if (idx === -1) idx = 0;

    var id = makeId(card, idx);
    var readList = loadRead();
    if (readList.indexOf(id) === -1) {
      readList.push(id);
      saveRead(readList);
    }
    applyReadVisual(card);

   
    var titleEl = card.querySelector('p.font-medium, p.text-base, h3, h2') || card.querySelector('p');
    var msgEl = card.querySelector('p.text-sm') || (card.querySelectorAll('p')[1] || card.querySelector('p'));
    var payload = { title: textOf(titleEl), message: textOf(msgEl), id: id };

    try { localStorage.setItem(SELECTED_KEY, JSON.stringify(payload)); } catch (e) { log('save selected failed', e); }

    log('card clicked -> id:', id, 'title:', payload.title);

    window.location.href = 'mobilenotification.html';
  }, { passive: true });

  
  function textOf(el) { return el ? (el.textContent || '').trim() : ''; }


  function wireMarkAll() {
    var btn = document.getElementById('markAllBtn') || document.querySelector('header button');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (!confirm('Mark all notifications as read?')) return;
      var list = Array.prototype.slice.call(document.querySelectorAll('.notification-card'));
      if (!list.length) list = Array.prototype.slice.call(document.querySelectorAll('.rounded-xl'));
      var ids = [];
      for (var i=0;i<list.length;i++){
        var c = list[i];
        var id = makeId(c, i);
        ids.push(id);
        applyReadVisual(c);
      }
      saveRead(ids);
      log('markAll saved', ids.length);
    });
  }


  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initAssignIds();
      applySavedReadState();
      wireMarkAll();
    });
  } else {
    initAssignIds();
    applySavedReadState();
    wireMarkAll();
  }

})();


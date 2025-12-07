
function $(s, root) {
  root = root || document;
  if (!s) return null;
  if (s[0] === '#') return root.getElementById(s.slice(1));
  return root.querySelector(s);
}
function $all(s, root) {
  root = root || document;
  return Array.prototype.slice.call(root.querySelectorAll(s));
}

document.addEventListener('DOMContentLoaded', function () {


  try {
    var bottom = $('div.fixed.bottom-0');
    if (bottom) {
      var btns = $all('button', bottom);
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if (/home/i.test(b.textContent || '')) {
          b.classList.add('text-primary');
          b.setAttribute('aria-current', 'page');
          break;
        }
      }
    }
  } catch (e) { }

  (function () {
    var slider = $('.overflow-x-auto');
    if (!slider) return;

    var dotRow = $('.pt-3');
    var dots = [];
    if (dotRow) {
      dots = $all('.w-2.h-2.rounded-full', dotRow);
    }
    if (!dots || dots.length === 0) {
      var allDivs = $all('div');
      for (var j = 0; j < allDivs.length; j++) {
        var el = allDivs[j];
        var cls = el.className || '';
        if (cls.indexOf('w-2') !== -1 && cls.indexOf('h-2') !== -1 && cls.indexOf('rounded-full') !== -1) {
          dots.push(el);
        }
      }
    }
    if (!dots || dots.length === 0) return;

    function updateDots() {
      var totalScrollable = Math.max(1, slider.scrollWidth - slider.clientWidth);
      var frac = slider.scrollLeft / totalScrollable;
      var idx = Math.round(frac * (dots.length - 1));
      if (idx < 0) idx = 0;
      if (idx > dots.length - 1) idx = dots.length - 1;
      for (var k = 0; k < dots.length; k++) {
        var d = dots[k];
        if (k === idx) {
          d.classList.add('bg-primary');
          d.classList.remove('bg-slate-300');
          d.classList.remove('dark:bg-slate-600');
        } else {
          d.classList.remove('bg-primary');
          if (d.className.indexOf('bg-slate-300') === -1) d.classList.add('bg-slate-300');
        }
      }
    }

    updateDots();
    var to = null;
    slider.addEventListener('scroll', function () {
      if (to) clearTimeout(to);
      to = setTimeout(updateDots, 80);
    });
    window.addEventListener('resize', updateDots);
  })();

  (function () {
    var inputs = $all('input');
    var searchInput = null;
    for (var i = 0; i < inputs.length; i++) {
      var ph = (inputs[i].placeholder || '').toLowerCase();
      if (ph.indexOf('search by title') !== -1) { searchInput = inputs[i]; break; }
    }
    if (!searchInput) return;

    var jobsContainer = $('.flex.flex-col.gap-3.px-4.pb-24') || $('.flex.flex-col.gap-3.px-4');
    var jobCards = [];
    if (jobsContainer) {
      var candidates = $all('.rounded-xl', jobsContainer);
      for (var j = 0; j < candidates.length; j++) {
        var c = candidates[j];
        if ((c.textContent || '').trim().length > 10) jobCards.push(c);
      }
      var filtered = [];
      for (var m = 0; m < jobCards.length; m++) {
        var t = jobCards[m].textContent || '';
        if (/\$|\d+k|Intern|Full-time|Internship/i.test(t) || jobCards[m].querySelector('p')) filtered.push(jobCards[m]);
      }
      if (filtered.length) jobCards = filtered;
    }
    if (!jobCards.length) {
      var allRounded = $all('div.rounded-xl');
      for (var a = 0; a < allRounded.length; a++) {
        var el = allRounded[a];
        if ((el.textContent || '').length > 30) jobCards.push(el);
      }
    }
    if (!jobCards.length) return;

    searchInput.addEventListener('input', function () {
      var q = (searchInput.value || '').trim().toLowerCase();
      for (var n = 0; n < jobCards.length; n++) {
        var card = jobCards[n];
        var txt = (card.textContent || '').toLowerCase();
        card.style.display = (q === '' || txt.indexOf(q) !== -1) ? '' : 'none';
      }
    });
  })();


  (function () {
    var bottom = $('div.fixed.bottom-0');
    if (!bottom) return;
    var btns = $all('button', bottom);
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        var txt = (btn.textContent || '').toLowerCase();
        if (/home/.test(txt)) {
          btn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
        } else if (/code/.test(txt)) {
          btn.addEventListener('click', function () {
            window.location.href = '../mobile_code_screen/code.html';
          });
        } else if (/update|notification|updates/.test(txt)) {
          btn.addEventListener('click', function () {
              window.location.href = '../mobile_notification_screen/code.html';
          });
        } else if (/profile|person/.test(txt)) {
          btn.addEventListener('click', function () {
              window.location.href = '../mobile_profile_screen/code.html';
          });
        }
      })(btns[i]);
    }
  })();


  (function () {
    function slugify(s) {
      return (s || '').toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
    }

    var jobCards = $all('.rounded-xl');
    if (!jobCards || jobCards.length === 0) return;

    for (var i = 0; i < jobCards.length; i++) {
      (function (card) {
        if ((card.className || '').indexOf('aspect-video') !== -1) return;

        var titleEl =
          card.querySelector('p.text-base.font-bold') ||
          card.querySelector('p.text-base') ||
          card.querySelector('p.font-bold') ||
          card.querySelector('h3') ||
          card.querySelector('h2') ||
          card.querySelector('p');

        if (!titleEl) return;

        var title = (titleEl.textContent || '').trim();
        var slug = slugify(title);

        card.style.cursor = 'pointer';

        card.addEventListener('click', function () {
          try { localStorage.setItem('selectedJobId', slug); } catch (err) {}
          window.location.href = './mobilescreen.html?job=' + encodeURIComponent(slug);
        });
      })(jobCards[i]);
    }
  })();


  

  (function () {

    function findHeadingNode(text) {
      var ps = $all('p');
      for (var i = 0; i < ps.length; i++) {
        if ((ps[i].textContent || '').trim() === text) return ps[i];
      }
      return null;
    }


    function openModal(title, htmlContent) {
     
      var prev = document.getElementById('home-top-modal');
      if (prev) prev.remove();

      var overlay = document.createElement('div');
      overlay.id = 'home-top-modal';
      Object.assign(overlay.style, {
        position: 'fixed', inset: '0', background: 'rgba(0,0,0,0.45)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px', boxSizing: 'border-box'
      });

      var card = document.createElement('div');
      Object.assign(card.style, {
        width: '100%', maxWidth: '520px', background: '#fff', borderRadius: '12px',
        padding: '18px', boxSizing: 'border-box', fontFamily: 'Inter, system-ui, Arial', maxHeight: '80vh', overflowY: 'auto'
      });

      var h = document.createElement('h3');
      h.textContent = title; h.style.margin = '0 0 8px 0'; h.style.fontSize = '18px'; h.style.fontWeight = '700';

      var body = document.createElement('div');
      body.innerHTML = htmlContent;
      body.style.color = '#333';
      body.style.fontSize = '14px';

      var actions = document.createElement('div');
      actions.style.textAlign = 'right';
      actions.style.marginTop = '12px';

      var close = document.createElement('button');
      close.textContent = 'Close';
      Object.assign(close.style, { padding: '8px 12px', background: '#137fec', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' });
      close.addEventListener('click', function (e) { e.preventDefault(); overlay.remove(); });

      actions.appendChild(close);
      card.appendChild(h);
      card.appendChild(body);
      card.appendChild(actions);
      overlay.appendChild(card);


      overlay.addEventListener('click', function (ev) {
        if (ev.target === overlay) overlay.remove();
      });

    
      function onKey(ev) { if (ev.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onKey); } }
      document.addEventListener('keydown', onKey);

      document.body.appendChild(overlay);
    }

    var mappings = [
      {
        heading: "Featured Companies Hiring Now",
        title: "Featured Companies Hiring Now",
        html: "<p>Discover top tech companies now hiring. Improve your chances by:</p><ul style='margin-top:8px;padding-left:18px;'><li>Customize your resume to the role</li><li>Prepare a short portfolio</li><li>Apply to multiple companies and track applications</li><li>Follow company career pages for new openings</li></ul>"
      },
      {
        heading: "Tips for Your Next Interview",
        title: "Tips for Your Next Interview",
        html: "<p>Short, practical tips you can use today:</p><ul style='margin-top:8px;padding-left:18px;'><li>Practice STAR-format answers</li><li>Research the company and the role</li><li>Prepare concise stories that show impact</li><li>Ask thoughtful questions at the end</li></ul>"
      },
      {
        heading: "Explore New Opportunities",
        title: "Explore New Opportunities",
        html: "<p>Find roles that match your skills by:</p><ul style='margin-top:8px;padding-left:18px;'><li>Using filters (location, experience, salary)</li><li>Saving roles you like</li><li>Applying early and following up</li></ul>"
      }
    ];

   
    mappings.forEach(function (m) {
      var node = findHeadingNode(m.heading);
      if (!node) return;


      var wrapper = node.closest('div') || node.parentElement;
      if (wrapper) {
      
        var candidate = wrapper;
        var depth = 0;
        while (candidate && depth < 6 && candidate !== document.body) {
          var cls = (candidate.className || '') + '';
          if (cls.indexOf('rounded') !== -1 || cls.indexOf('min-w-') !== -1) break;
          candidate = candidate.parentElement;
          depth++;
        }
        var targetEl = candidate || wrapper;

     
        targetEl.style.cursor = 'pointer';
        targetEl.setAttribute('role', 'button');
        targetEl.setAttribute('tabindex', '0');

        if (!targetEl.__topCardWired) {
          targetEl.__topCardWired = true;
          targetEl.addEventListener('click', function () {
            openModal(m.title, m.html);
          });
          targetEl.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openModal(m.title, m.html);
            }
          });
        }
      }
    });

  })();


});



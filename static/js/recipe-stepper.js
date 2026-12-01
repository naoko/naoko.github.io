/* Interactive recipe checklist and step-by-step cook mode.
   Loaded via params.custom_js in hugo.toml. */
(function () {
  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function playChime() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.65);
    } catch (e) {}
  }

  function initStepper(stepper) {
    var recipeId = stepper.getAttribute('data-recipe-id') || 'default';
    var storageKey = 'naoko-recipe-' + recipeId;

    var steps = Array.prototype.slice.call(stepper.querySelectorAll('.rw-step'));
    var total = steps.length;
    if (!total) return;

    var dotsEl = stepper.querySelector('.rw-step-dots');
    var stepCounterEl = stepper.querySelector('.rw-step-counter');
    var doneCounterEl = stepper.querySelector('.rw-progress-sub');
    var barFillEl = stepper.querySelector('.rw-bar-fill');
    var btnPrev = stepper.querySelector('.rw-btn-prev');
    var btnDoneNext = stepper.querySelector('.rw-btn-done-next');
    var btnSingle = stepper.querySelector('.rw-btn-single');
    var btnAll = stepper.querySelector('.rw-btn-all');
    var btnReset = stepper.querySelector('.rw-reset-btn');
    var completeBanner = stepper.querySelector('.rw-complete-banner');

    var ingSelector = '.recipe-ingredients[data-recipe-id="' + recipeId + '"] input[type="checkbox"]';
    var checkboxes = Array.prototype.slice.call(document.querySelectorAll(ingSelector));

    var state = {
      current: 0,
      done: {},
      ingredients: {},
      mode: 'single'
    };

    try {
      var saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved && typeof saved === 'object') {
        if (typeof saved.current === 'number' && saved.current >= 0 && saved.current < total) {
          state.current = saved.current;
        }
        if (saved.done && typeof saved.done === 'object') state.done = saved.done;
        if (saved.ingredients && typeof saved.ingredients === 'object') state.ingredients = saved.ingredients;
        if (saved.mode === 'all' || saved.mode === 'single') state.mode = saved.mode;
      }
    } catch (e) {}

    function saveState() {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state));
      } catch (e) {}
    }

    checkboxes.forEach(function (cb) {
      var key = cb.getAttribute('data-ing');
      if (state.ingredients[key]) {
        cb.checked = true;
        cb.parentElement.classList.add('is-checked');
      }
      cb.addEventListener('change', function () {
        state.ingredients[key] = cb.checked;
        cb.parentElement.classList.toggle('is-checked', cb.checked);
        saveState();
      });
    });

    var dots = steps.map(function (_, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rw-dot';
      btn.textContent = String(idx + 1);
      btn.setAttribute('aria-label', 'Go to step ' + (idx + 1));
      btn.addEventListener('click', function () {
        state.current = idx;
        if (state.mode !== 'single') {
          steps[idx].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        render();
        saveState();
      });
      if (dotsEl) dotsEl.appendChild(btn);
      return btn;
    });

    steps.forEach(function (stepEl) {
      var totalSec = parseInt(stepEl.getAttribute('data-timer-seconds') || '0', 10);
      if (!totalSec) return;
      var label = stepEl.getAttribute('data-timer-label') || formatTime(totalSec);
      var remaining = totalSec;
      var intervalId = null;

      var row = document.createElement('div');
      row.className = 'rw-timer-row';

      var toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'rw-timer-btn';
      toggleBtn.textContent = 'Start ' + label + ' timer';

      var display = document.createElement('span');
      display.className = 'rw-timer-display';
      display.textContent = formatTime(remaining);

      var resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'rw-timer-reset';
      resetBtn.textContent = 'Reset timer';

      function stopTimer() {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
      }

      toggleBtn.addEventListener('click', function () {
        if (intervalId) {
          stopTimer();
          toggleBtn.textContent = 'Resume timer';
        } else {
          if (remaining <= 0) remaining = totalSec;
          toggleBtn.textContent = 'Pause timer';
          intervalId = setInterval(function () {
            remaining -= 1;
            if (remaining <= 0) {
              remaining = 0;
              display.textContent = 'Done!';
              stopTimer();
              toggleBtn.textContent = 'Restart ' + label + ' timer';
              playChime();
            } else {
              display.textContent = formatTime(remaining);
            }
          }, 1000);
        }
      });

      resetBtn.addEventListener('click', function () {
        stopTimer();
        remaining = totalSec;
        display.textContent = formatTime(remaining);
        toggleBtn.textContent = 'Start ' + label + ' timer';
      });

      row.appendChild(toggleBtn);
      row.appendChild(display);
      row.appendChild(resetBtn);

      var inlineToggle = stepEl.querySelector('.rw-step-inline-toggle');
      stepEl.insertBefore(row, inlineToggle);
    });

    steps.forEach(function (stepEl, idx) {
      var inlineBtn = stepEl.querySelector('.rw-step-inline-toggle');
      if (!inlineBtn) return;
      inlineBtn.addEventListener('click', function () {
        state.done[idx] = !state.done[idx];
        render();
        saveState();
      });
    });

    function countDone() {
      var count = 0;
      for (var i = 0; i < total; i++) {
        if (state.done[i]) count++;
      }
      return count;
    }

    function render() {
      var doneCount = countDone();
      var isSingle = state.mode === 'single';

      stepper.classList.toggle('is-single', isSingle);
      if (btnSingle) btnSingle.setAttribute('aria-pressed', String(isSingle));
      if (btnAll) btnAll.setAttribute('aria-pressed', String(!isSingle));

      if (stepCounterEl) {
        stepCounterEl.textContent = isSingle
          ? ('Step ' + (state.current + 1) + ' of ' + total)
          : ('All ' + total + ' steps');
      }
      if (doneCounterEl) {
        doneCounterEl.textContent = '· ' + doneCount + ' of ' + total + ' done';
      }
      if (barFillEl) {
        barFillEl.style.width = Math.round((doneCount / total) * 100) + '%';
      }

      steps.forEach(function (stepEl, idx) {
        var isDone = Boolean(state.done[idx]);
        var isActive = idx === state.current;
        stepEl.classList.toggle('is-active', isActive);
        stepEl.classList.toggle('is-done', isDone);

        var statusEl = stepEl.querySelector('.rw-step-status');
        if (statusEl) {
          statusEl.textContent = isDone
            ? ('✓ Step ' + (idx + 1) + ' done')
            : ('Step ' + (idx + 1) + ' of ' + total);
        }

        var inlineBtn = stepEl.querySelector('.rw-step-inline-toggle');
        if (inlineBtn) {
          inlineBtn.textContent = isDone ? '✓ Done' : 'Mark done';
        }

        dots[idx].classList.toggle('is-active', isSingle && isActive);
        dots[idx].classList.toggle('is-done', isDone);
        dots[idx].textContent = isDone ? '✓' : String(idx + 1);
      });

      if (btnPrev) btnPrev.disabled = state.current === 0;
      if (btnDoneNext) {
        var isLast = state.current === total - 1;
        var currentDone = Boolean(state.done[state.current]);
        if (isLast) {
          btnDoneNext.textContent = currentDone ? '✓ Completed (undo)' : '✓ Mark final step done';
        } else {
          btnDoneNext.textContent = currentDone ? 'Next step →' : '✓ Done — Next step →';
        }
      }

      if (completeBanner) {
        completeBanner.classList.toggle('is-visible', doneCount === total);
      }
    }

    if (btnPrev) {
      btnPrev.addEventListener('click', function () {
        if (state.current > 0) {
          state.current -= 1;
          render();
          saveState();
        }
      });
    }

    if (btnDoneNext) {
      btnDoneNext.addEventListener('click', function () {
        var isLast = state.current === total - 1;
        if (isLast) {
          state.done[state.current] = !state.done[state.current];
        } else {
          state.done[state.current] = true;
          state.current += 1;
        }
        render();
        saveState();
      });
    }

    if (btnSingle) {
      btnSingle.addEventListener('click', function () {
        state.mode = 'single';
        render();
        saveState();
      });
    }

    if (btnAll) {
      btnAll.addEventListener('click', function () {
        state.mode = 'all';
        render();
        saveState();
      });
    }

    if (btnReset) {
      btnReset.addEventListener('click', function () {
        state.current = 0;
        state.done = {};
        state.ingredients = {};
        checkboxes.forEach(function (cb) {
          cb.checked = false;
          cb.parentElement.classList.remove('is-checked');
        });
        render();
        saveState();
      });
    }

    render();
  }

  function initAll() {
    var steppers = document.querySelectorAll('.recipe-stepper');
    for (var i = 0; i < steppers.length; i++) {
      initStepper(steppers[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();

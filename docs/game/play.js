(() => {
  'use strict';
  const { wishes, start, all, count, game, bit } = window.ResearchGame;
  const $ = s => document.querySelector(s);
  const dialog = $('dialog');
  const content = $('#content');
  const feedback = $('.feedback');
  const history = [];
  const defaults = { mask: start, trusted: false, locked: false };
  const hash = /^#v1-([0-9a-f]{1,4})-([01])([01])$/i.exec(location.hash);
  let state = hash && parseInt(hash[1], 16) <= all
    ? { mask: parseInt(hash[1], 16), trusted: hash[2] === '1', locked: hash[3] === '1' }
    : defaults;
  if (state.locked) state.mask |= bit.machine;
  const models = [game(false), game(true), game(false, true), game(true, true)];
  let cases = [];
  let sound = false, ctx;
  const gameModel = () => models[Number(state.trusted) + 2 * Number(state.locked)];
  const names = mask => wishes.filter(w => mask & w.bit).map(w => w.label).join(' + ');
  const active = rows => rows.filter(c => !c.witness);

  function tone(...notes) {
    if (!sound || !window.AudioContext) return;
    ctx ||= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    notes.forEach((n, i) => {
      const oscillator = ctx.createOscillator(), volume = ctx.createGain();
      const t = ctx.currentTime + i * .1;
      oscillator.frequency.setValueAtTime(n, t);
      oscillator.frequency.exponentialRampToValueAtTime(n * .82, t + .11);
      volume.gain.setValueAtTime(.09, t);
      volume.gain.exponentialRampToValueAtTime(.0001, t + .18);
      oscillator.connect(volume).connect(ctx.destination);
      oscillator.start(t);
      oscillator.stop(t + .19);
    });
  }

  function display(message = '') {
    const { mask, trusted, locked } = state;
    const model = gameModel();
    const old = cases;
    cases = model.inspectAll(mask);
    const up = active(cases);
    const popped = up.filter(c => old.some(o => o.id === c.id && o.witness));
    const kept = count(mask);
    $('#score').textContent = kept + ' / ' + wishes.length;
    $('#target').textContent = 'Goal: keep ' + model.target;
    $('#conflicts').textContent = up.length ? up.length + (up.length === 1 ? ' mole' : ' moles') : 'All clear';
    $('#return').textContent = '↑ ' + $('#conflicts').textContent;
    $('#conflicts').classList.toggle('ok', !up.length);
    $('#trusted').checked = trusted;
    $('#locked').checked = locked;
    $('#back').disabled = !history.length;
    $('#nothing').disabled = mask === (locked ? bit.machine : 0);
    $('#everything').disabled = mask === all;
    wishes.forEach(w => {
      const box = $('#w-' + w.id);
      box.checked = !!(mask & w.bit);
      box.disabled = locked && w.id === 'machine';
    });
    cases.forEach((c, i) => {
      const button = $('#case-' + i);
      button.classList.toggle('up', !c.witness);
      button.setAttribute('aria-label', c.title + (c.witness ? ', clear. See one solution' : ', conflict. Choose a repair'));
      button.title = c.witness ? 'See a way to keep these wishes' : 'Whack to investigate';
    });
    highlight();
    $('.win').hidden = !!up.length;
    const perfect = !up.length && kept === model.target;
    $('.win strong').textContent = perfect ? 'Best possible! ' + kept + ' wishes kept' : 'Board clear · ' + kept + ' wishes kept';
    $('.win span').textContent = perfect ? 'Tap an empty hole to see how it works.' : 'Can you keep ' + model.target + ' wishes?';
    if (!up.length) {
      message = $('.win strong').textContent + '. ' + $('.win span').textContent;
      if (active(old).length) tone(440, 554, 659, 880);
    } else if (popped.length) {
      message = 'Up popped ' + popped.map(c => c.title).join(' and ') + '!';
      tone(260, 390);
    } else if (old.length && up.length < active(old).length) {
      tone(510, 310);
    }
    feedback.textContent = message;
    if (old.length) {
      // Preserve a shareable, local-only URL. Some file viewers disable replaceState.
      try { window.history.replaceState(null, '', link()); } catch { /* copy still works */ }
    }
  }

  function link() {
    const fragment = '#v1-' + state.mask.toString(16) + '-' + Number(state.trusted) + Number(state.locked);
    return (location.protocol === 'file:' ? 'https://pure.microprediction.org/whack-a-lemma.html' : location.href.split('#')[0]) + fragment;
  }
  function change(patch, message) {
    const next = { ...state, ...patch };
    if (next.locked) next.mask |= bit.machine;
    if (next.mask === state.mask && next.trusted === state.trusted && next.locked === state.locked) return;
    history.push(state);
    state = next;
    display(message);
  }
  function highlight(c) {
    const relevant = c ? c.repairs.reduce((m, v) => m | v, 0) : 0;
    wishes.forEach(w => $('#w-' + w.id).closest('.wish').classList.toggle('involved', !!(w.bit & relevant)));
  }
  function show(kicker, title, body) {
    content.innerHTML = '<div class="eyebrow">' + kicker + '</div><h2 id="dialogTitle">' + title + '</h2>' + body;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  $('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  dialog.onclose = () => {
    document.querySelectorAll('.hit').forEach(b => b.classList.remove('hit'));
    highlight();
  };
  const detail = w => '<p><b>' + w.label + '.</b> ' + w.detail + '</p>';
  function investigate(i) {
    const c = cases[i];
    const scope = wishes.filter(w => c.scope.includes(w.id));
    const explain = '<details><summary>Wishes tested in this case</summary>' + scope.map(detail).join('') + '</details>';
    if (c.witness) {
      show(c.title + ' · clear', c.headline, '<p>' + c.story + '</p><p class="reason clear"><b>One way to do it.</b> ' + c.witness + '</p>' + explain);
      return;
    }
    $('#case-' + i).classList.add('hit');
    tone(155);
    const swaps = wishes.filter(w => !(state.mask & w.bit));
    show(c.title + ' · conflict', c.headline, '<p>' + c.story + '</p><p class="reason">' + c.why + '</p>' +
      (swaps.length ? '<label>Trade for <select id="swap"><option value="0">Nothing — just drop a wish</option>' +
        swaps.map(w => '<option value="' + w.bit + '">' + w.label + '</option>').join('') + '</select></label>' : '') +
      '<div id="options"></div>' + explain);
    function options() {
      const add = Number($('#swap')?.value || 0);
      const menu = $('#options');
      menu.replaceChildren();
      const expanded = gameModel().inspectAll(state.mask | add)[i];
      for (const drop of expanded.repairs) {
        if ((drop & add) || (state.locked && (drop & bit.machine))) continue;
        const next = (state.mask | add) & ~drop;
        const remaining = active(gameModel().inspectAll(next)).length;
        const b = document.createElement('button');
        b.className = 'choice';
        b.innerHTML = '<span>Drop ' + names(drop) + '</span><span>' +
          (remaining ? remaining + (remaining === 1 ? ' mole' : ' moles') + ' left' : 'All clear') + '</span>';
        b.onclick = () => {
          dialog.close();
          change({ mask: next }, c.title + ' resolved. ' + remaining + ' left.');
        };
        menu.append(b);
      }
      if (!menu.children.length) menu.textContent = 'This trade conflicts with locked discovery credit. Pick another wish.';
    }
    if ($('#swap')) $('#swap').onchange = options;
    options();
  }

  wishes.forEach(w => {
    const row = document.createElement('div');
    row.className = 'wish';
    row.innerHTML = '<label><input type="checkbox" id="w-' + w.id + '">' + w.label + '</label>' +
      '<button aria-label="Explain ' + w.label + '"><svg><use href="#help"/></svg></button>';
    row.querySelector('input').onchange = () => change({ mask: state.mask ^ w.bit }, w.label + (state.mask & w.bit ? ' dropped.' : ' added.'));
    row.querySelector('button').onclick = () => {
      const relevant = cases.filter(c => c.scope.includes(w.id));
      show('My wish list', w.label, '<p>' + w.detail + '</p><p>Tested in ' + relevant.map(c => c.title).join(' and ') + '.</p>' +
        (w.id === 'record' ? '<p><a href="https://paper.stream/about.html">paper.stream</a> automatically timestamps each saved version. You can keep it private. A later audit must still check what that version proved and who deserves credit.</p>' : ''));
    };
    $('#wishes').append(row);
  });
  gameModel().inspectAll(state.mask).forEach((c, i) => {
    const b = document.createElement('button');
    b.id = 'case-' + i;
    b.className = 'burrow';
    b.style.setProperty('--delay', (-i * .72) + 's');
    b.innerHTML = window.burrow(i) + '<span>' + c.title + '</span>';
    b.onclick = () => investigate(i);
    b.onmouseenter = b.onfocus = () => highlight(cases[i]);
    b.onmouseleave = b.onblur = () => highlight();
    $('#board').append(b);
  });
  $('#instructions').onclick = () => show('How to play', 'Keep the most wishes',
    '<p>Each mole has found a contradiction. Tap it, then choose a wish to give up. You can trade it for another wish. That may bring a different mole out of its hole.</p>' +
    '<p>Or edit the list directly. The question marks explain the rules. An unchecked wish is optional. Tap an empty hole for a working example.</p>' +
    '<p>Clear all six holes while keeping as many wishes as possible. The goal comes from trying every list. Each story tests only the wishes it names, and you can choose a different action in each story.</p>' +
    '<p>A private timestamp can settle who had the proof later. A trusted notice can tell you it exists now. Toggle the notice to see what changes.</p>' +
    '<p>No timer. Undo as often as you like. Share list copies a link to your choices.</p>');
  $('#return').onclick = () => {
    $('#play').scrollIntoView({ block: 'start' });
    ($('#board .up') || $('#case-0')).focus({preventScroll: true});
  };
  $('#locked').onchange = e => change({ locked: e.target.checked }, e.target.checked ? 'First to invent is now required.' : 'Discovery credit unlocked.');
  $('#trusted').onchange = e => change({ trusted: e.target.checked }, e.target.checked ? 'A reliable notice can now settle Sunday’s question.' : 'Only a public proof can change Monday’s evidence.');
  $('#everything').onclick = () => change({ mask: all }, 'Every wish selected.');
  $('#nothing').onclick = () => change({ mask: 0 }, 'List cleared.');
  $('#restart').onclick = () => change(defaults, 'Original board restored.');
  $('#back').onclick = () => { if (history.length) { state = history.pop(); display('Last move undone.'); } };
  $('#sound').onclick = () => {
    sound = !sound;
    $('#sound').setAttribute('aria-pressed', sound);
    $('#sound use').setAttribute('href', sound ? '#loud' : '#mute');
    tone(440,660);
  };
  const shareLabel = $('#copy').innerHTML;
  let copiedTimer;
  $('#copy').onclick = async () => {
    const url = link();
    try {
      await navigator.clipboard.writeText(url);
      clearTimeout(copiedTimer);
      $('#copy').textContent = 'Copied!';
      copiedTimer = setTimeout(() => { $('#copy').innerHTML = shareLabel; }, 2000);
      feedback.textContent = 'Link copied. Anyone with it can play this list.';
    } catch {
      show('Share list', 'Copy this link', '<input type="text" aria-label="Link to your list" readonly>');
      const input = content.querySelector('input');
      input.value = url;
      input.select();
    }
  };
  display();
})();

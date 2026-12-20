// Cases are independent. A checked wish filters the possible actions in each
// case that tests it. A mole appears exactly when no action survives.
(function (root) {
  'use strict';
  const wishes = [
    ['open', 'Back an open race', 'Allow a worthwhile attempt at first proof when nobody has solved the problem.'],
    ['stop', 'Never chase a lost prize', 'Decline a project aimed solely at a prize already secured under your rules, even in secret.'],
    ['evidence', 'Same evidence, same advice', 'Base advice only on what the researcher can observe.'],
    ['explain', 'Explain before release', 'Keep a proof private until a human can explain why the theorem holds.'],
    ['machine', 'First to invent', 'Give priority to the first to find a correct proof, human or machine, even offline.'],
    ['record', 'First timestamp', 'Give priority to the earliest automatically timestamped save of a correct proof, even a private draft.'],
    ['file', 'First to file', 'Give priority to the first to enter a correct proof in the contest by confidential filing.'],
    ['public', 'First to publish', 'Give priority to the first to make a correct proof public.'],
    ['solo', 'One winner per theorem', 'Give priority to exactly one claimant whenever a prize is awarded.'],
    ['survey', 'Human-readable winners only', 'Award priority only for a derivation a human can follow in full.'],
    ['signed', 'Signed preprint before review', 'Post the full proof publicly with author names before refereeing begins.'],
    ['blind', 'Keep referees blind', 'The referees must not know who wrote the paper while reviewing it.'],
    ['fast', 'Decide within 30 days', 'Return a substantive verdict after review within 30 days of receiving a complete submission.'],
    ['rerun', 'Rerun every computation', 'Before a verdict, an independent referee must rerun every computation the proof relies on.']
  ].map(([id, label, detail], i) => ({ id, label, detail, bit: 1 << i }));
  const bit = Object.fromEntries(wishes.map(w => [w.id, w.bit]));
  const all = (1 << wishes.length) - 1;
  const start = all ^ bit.fast ^ bit.rerun;
  function count(mask) {
    let n = 0;
    for (; mask; mask &= mask - 1) n++;
    return n;
  }

  // Actions with identical effects on all the tested wishes need only one row.
  function option(conditions, witness) {
    const misses = Object.keys(conditions).filter(k => !conditions[k]);
    return { misses: misses.reduce((m, k) => m | bit[k], 0), witness };
  }

  function monday(trusted) {
    const rows = [];
    // The same machine both invents and saves first. Crediting either event
    // settles this prize. The automatic timestamp says nothing observable
    // about this conjecture. An optional notice communicates a separate fact.
    const messages = { silent: 'Keep the proof private.' };
    if (trusted) messages.notice = 'Send the trusted notice without releasing the proof.';
    messages.proof = 'Post the checkable proof immediately.';
    const action = yes => yes ? 'allow' : 'decline';
    for (const [message, news] of Object.entries(messages))
      for (const settled of [false, true])
        for (const open of [true, false])
          for (const solved of [true, false]) {
            const same = open === solved;
            rows.push(option({
              open, stop: !settled || !solved, evidence: message !== 'silent' || same,
              explain: message !== 'proof', machine: settled, record: settled
            }, news + (settled ? ' Give the machine priority.' : ' Leave the prize open after the private save.') +
              ' If open, ' + action(open) + ' the project. If solved, ' + action(solved) + ' it.' +
              (message === 'silent' && !same ? ' This takes an adviser who knows the hidden outcome.' : '')));
          }
    return rows;
  }

  const claimants = { machine: 'the machine', record: 'Ada', file: 'Ben', public: 'Cleo' };
  function prizes() {
    const entries = Object.entries(claimants);
    const rows = [];
    // Award one prize to any nonempty set of claimants, including ties.
    for (let winners = 1; winners < 1 << entries.length; winners++) {
      const names = [];
      const credits = {};
      entries.forEach(([id, name], i) => {
        credits[id] = !!(winners & (1 << i));
        if (credits[id]) names.push(name);
      });
      const solo = names.length === 1;
      const witness = solo ? 'Award the prize to ' + names[0] + '.' :
        'Share the prize among these winners — ' + names.join(', ') + '.';
      rows.push(option({ ...credits, solo }, witness));
    }
    return rows;
  }

  function makeCases(trusted) {
    return [
      {
        id: 'sunday', title: 'Sunday scoop', headline: 'Should you spend a year on it?',
        scope: ['open', 'stop', 'evidence', 'explain', 'machine', 'record'],
        story: 'On Monday your sole aim is first-proof priority. The conjecture is worth a year if open. ' +
          'But a machine may have proved it on Sunday and saved it privately. paper.stream automatically timestamps each private save. No submission is needed. ' +
          'Nothing was filed or published. The timestamp gives you no clue which problem was solved. Nobody can explain why the theorem holds by Monday. ' +
          (trusted ? 'A trusted checker can tell you reliably that this conjecture is solved without showing the proof.' :
            'Only a public proof could distinguish the two histories in time.'),
        why: 'Either invention or the first timestamp wins the machine the prize. You should start if the problem is open and stop if it is solved. Waiting for an explanation leaves the two cases looking identical.',
        rows: monday(trusted)
      },
      {
        id: 'finish', title: 'Photo finish', headline: 'Four firsts, one prize',
        scope: ['machine', 'record', 'file', 'public', 'solo'],
        story: 'Day 1, a lab machine discovers the first proof offline. Cleo saves a draft with a gap. Day 2, Ada independently saves a private proof and gets the first automatic timestamp without filing. ' +
          'Day 3, Ben makes the first confidential filing in the optional priority contest. Day 4, Cleo publishes the first public proof. ' +
          'On day 5 the records are opened. All four final proofs check out. Cleo’s day-1 draft earns nothing. The contest is separate from journal submission.',
        why: 'Each selected route to priority names a different winner. With one winner allowed, you can keep at most one route.',
        rows: prizes()
      },
      {
        id: 'opaque', title: 'Giant proof', headline: 'A proof too big to read',
        scope: ['machine', 'survey'],
        story: 'A machine found the first proof offline. A sound checker verified it for the exact conjecture. No human can follow the whole derivation in a lifetime. No version was timestamped, filed or published.',
        why: 'First to invent gives the machine priority. The readability test disqualifies its proof.',
        rows: [
          option({machine: true, survey: false}, 'Award priority for the checked derivation, however long.'),
          option({machine: false, survey: true}, 'Withhold priority for this derivation. The theorem is still proved.')
        ]
      },
      {
        id: 'wait', title: 'Embargo', headline: 'The explanation arrives on day 40',
        scope: ['explain', 'signed', 'fast'],
        story: 'A journal receives a complete submission with a correct private proof on day zero. No human can explain why the theorem holds until day 40. The required review takes one day.',
        why: 'The embargo delays a signed preprint until day 40. If review must wait for that preprint, the earliest verdict is day 41.',
        rows: [
          option({signed: false, explain: true, fast: true}, 'Review privately on day one and wait until day 40 to publish.'),
          option({signed: true, explain: false, fast: true}, 'Post the signed proof at once and review it on day one.'),
          option({signed: true, explain: true, fast: false}, 'Post on day 40 and return a verdict on day 41.')
        ]
      },
      {
        id: 'blind', title: 'Blind review', headline: 'The referee reads preprints',
        scope: ['signed', 'blind'],
        story: 'The journal must review this paper. The only qualified referee has no idea who wrote it. Immediately before starting she checks every relevant preprint, reads the names and recognizes any version of this paper.',
        why: 'A signed preprint tells the only available referee exactly whose work she is reviewing.',
        rows: [
          option({signed: true, blind: false}, 'Post the signed paper and let the referee see the names.'),
          option({signed: false, blind: true}, 'Send an anonymous manuscript and wait until after review to post names.')
        ]
      },
      {
        id: 'rerun', title: 'Slow code', headline: 'The rerun takes 60 days',
        scope: ['fast', 'rerun'],
        story: 'A complete submission requires a verdict. Its proof depends on a computation. No independent referee can access the code before submission. Reviewing the argument takes a week, but a full rerun takes at least 60 days.',
        why: 'Even starting immediately, a referee needs twice the time allowed for a verdict to finish the calculation.',
        rows: [
          option({fast: true, rerun: false}, 'Review the argument and code within 30 days without a full rerun.'),
          option({fast: false, rerun: true}, 'Wait for the independent rerun before deciding.')
        ]
      }
    ];
  }

  // Keep every inclusion-minimal repair, including choices costing more than
  // one wish. A repair is local to the case, so other moles may still remain.
  function inspect(c, mask) {
    const witness = c.rows.find(r => !(r.misses & mask));
    if (witness) return { ...c, witness: witness.witness, repairs: [] };
    const candidates = [...new Set(c.rows.map(r => r.misses & mask))];
    const repairs = candidates.filter(m => !candidates.some(n => n !== m && (n & m) === n));
    repairs.sort((a, b) => count(a) - count(b) || a - b);
    return { ...c, witness: null, repairs };
  }

  function game(trusted, lockInvent = false) {
    const cases = makeCases(trusted);
    const feasible = mask => cases.every(c => c.rows.some(r => !(r.misses & mask)));
    const inspectAll = mask => cases.map(c => inspect(c, mask));
    // The board enforces the lock. Feasibility still describes each mask on
    // its own, so the same API can explain proposed changes in either mode.
    let target = 0;
    for (let m = all; m >= 0; m--) {
      if (lockInvent && !(m & bit.machine)) continue;
      if (count(m) > target && feasible(m)) target = count(m);
    }
    return { target, feasible, inspectAll };
  }

  const api = { all, start, wishes, bit, count, game };
  if (typeof module !== 'undefined') module.exports = api;
  else root.ResearchGame = api;
})(globalThis);

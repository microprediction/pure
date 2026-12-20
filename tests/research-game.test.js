'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { all, start, bit, count, game, wishes } = require('../docs/game/rules.js');

const ids = ['open', 'stop', 'evidence', 'explain', 'machine', 'record', 'file',
  'public', 'solo', 'survey', 'signed', 'blind', 'fast', 'rerun'];
const maskOf = list => list.reduce((m, id) => m | bit[id], 0);
const routes = ['machine', 'record', 'file', 'public'];
const scopes = {
  sunday: ['open', 'stop', 'evidence', 'explain', 'machine', 'record'],
  finish: [...routes, 'solo'],
  opaque: ['machine', 'survey'],
  wait: ['explain', 'signed', 'fast'],
  blind: ['signed', 'blind'],
  rerun: ['fast', 'rerun']
};

// Derive conflicts from the stories independently of the game's lists of actions.
function blocked(id, mask, trusted) {
  const on = key => !!(mask & bit[key]);
  if (id === 'sunday') return !trusted && (on('machine') || on('record')) &&
    on('open') && on('stop') && on('evidence') && on('explain');
  if (id === 'finish') return on('solo') && routes.filter(on).length > 1;
  return scopes[id].every(on);
}

// Try all subsets of a case's wishes. A feasible deletion is minimal if
// putting any one of its members back makes the case impossible again.
function oracle(id, trusted) {
  const scope = maskOf(scopes[id]);
  const results = new Map();
  for (let mask = scope; ; mask = (mask - 1) & scope) {
    const repairs = [];
    if (blocked(id, mask, trusted)) {
      for (let drop = mask; drop; drop = (drop - 1) & mask) {
        const kept = mask ^ drop;
        if (!blocked(id, kept, trusted) &&
            scopes[id].every(k => !(drop & bit[k]) || blocked(id, kept | bit[k], trusted)))
          repairs.push(drop);
      }
      assert.ok(repairs.length > 0);
    }
    results.set(mask, repairs.sort((a, b) => a - b));
    if (!mask) break;
  }
  return mask => results.get(mask & scope);
}

test('the initial board has 14 distinct choices, 12 checked, and four conflicts', () => {
  assert.deepEqual(wishes.map(w => w.id), ids);
  assert.deepEqual(wishes.map(w => w.bit), ids.map((_, i) => 2 ** i));
  assert.equal(all, 16383);
  assert.equal(start, all ^ bit.fast ^ bit.rerun);
  assert.equal(count(start), 12);
  const cases = game(false).inspectAll(start);
  assert.deepEqual(cases.map(c => c.id), Object.keys(scopes));
  assert.deepEqual(cases.filter(c => !c.witness).map(c => c.id), ['sunday', 'finish', 'opaque', 'blind']);
  for (const c of cases) {
    assert.deepEqual(c.scope, scopes[c.id]);
    assert.ok(c.rows.every(row => !(row.misses & ~maskOf(c.scope))));
  }
});

for (const trusted of [false, true]) {
  const expected = Object.entries(scopes).map(([id]) => oracle(id, trusted));
  for (const lock of [false, true]) {
    test('all 16,384 masks, trusted=' + trusted + ', lockInvent=' + lock, () => {
      const { target, feasible, inspectAll } = game(trusted, lock);
      let maximum = 0;
      let solutions = 0;
      let optima = 0;
      for (let mask = 0; mask <= all; mask++) {
        const n = ids.filter(id => mask & bit[id]).length;
        assert.equal(count(mask), n);
        const cases = inspectAll(mask);
        assert.equal(cases.length, expected.length);
        let possible = true;
        for (const [i, c] of cases.entries()) {
          const repairs = expected[i](mask);
          const context = c.id + ' at mask ' + mask;
          if (repairs.length) {
            possible = false;
            assert.equal(c.witness, null, context);
            assert.deepEqual([...c.repairs].sort((a, b) => a - b), repairs, context);
          } else {
            assert.equal(c.repairs.length, 0, context);
            assert.ok(c.witness && c.rows.some(r => r.witness === c.witness && !(r.misses & mask)), context);
          }
        }
        assert.equal(feasible(mask), possible, 'mask ' + mask);
        if (!possible || (lock && !(mask & bit.machine))) continue;
        solutions++;
        if (n > maximum) { maximum = n; optima = 0; }
        if (n === maximum) optima++;
      }
      assert.equal(solutions, trusted ? (lock ? 1224 : 4488) : (lock ? 1152 : 4336));
      assert.equal(optima, trusted ? (lock ? 3 : 6) : (lock ? 13 : 35));
      assert.equal(maximum, trusted ? 10 : 9);
      assert.equal(target, maximum);
    });
  }
}

test('a private save can win before either filing or publication', () => {
  const base = maskOf(['open', 'stop', 'evidence', 'explain']);
  const plain = game(false);
  const trusted = game(true);
  assert.ok(plain.inspectAll(base | bit.file | bit.public)[0].witness);
  for (const credit of [bit.machine, bit.record, bit.machine | bit.record]) {
    const mask = base | credit;
    const sunday = plain.inspectAll(mask)[0];
    assert.equal(sunday.witness, null);
    assert.ok(sunday.repairs.includes(credit));
    assert.match(trusted.inspectAll(mask)[0].witness, /trusted notice.*machine priority.*open, allow.*solved, decline/i);
  }
});

test('four firsts allow a four-way tie or any one of four sole winners', () => {
  const { inspectAll } = game(false);
  const claims = maskOf(routes);
  const finish = inspectAll(claims | bit.solo)[1];
  assert.deepEqual(new Set(finish.repairs), new Set([bit.solo, ...routes.map(id => claims ^ bit[id])]));
  assert.match(inspectAll(claims)[1].witness, /machine.*Ada.*Ben.*Cleo/);
  for (const [i, name] of ['machine', 'Ada', 'Ben', 'Cleo'].entries())
    assert.ok(inspectAll(bit.solo | bit[routes[i]])[1].witness.includes(name));
});

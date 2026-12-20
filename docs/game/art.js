// Original vector puppets. A common burrow masks the sliding body. Each
// character has its own costume, expression and animation phase.
(function () {
  const accessories = [
    // Graduation cap
    `<path d="M58 51 56 30l74-9 6 24q-40-12-78 6Z" fill="#304d61"/>
      <path d="M31 34 90 8l68 12-65 20Z" fill="#415974"/>
      <path d="M93 24 46 39v22" stroke="#f1ae35" stroke-width="4"/>
      <path d="M41 68q-1-15 5-14 5 0 5 13Z" fill="#ffbb34"/>`,
    // Laurel
    `<path fill="#f6c14e" d="M63 49 45 23l27 10 6-22 20 18 19-19 8 23 24-13-9 29q-40-12-77 0Z"/>
      <path fill="#df613e" d="m92 33 7-7 7 7-6 7Z"/>`,
    // Unruly hair
    `<path fill="#e9e3cf" d="M47 82Q27 88 37 70 18 66 37 55 18 42 50 41 41 24 65 31 62 8 87 26q9-30 21-3 23-21 26 7 28-6 18 13 30-2 10 13 20 10-2 15 10 17-10 12l-13-24-15 2 4-12-25 3-3-8-19 11-7-7-15 16Z"/>`,
    // Beret & pencil
    `<path fill="#cc5944" d="M53 49C-3 9 132-4 143 55Q92 35 53 49Z"/>
      <path stroke-width="7" d="m86 24 4-11"/>
      <path d="M43 44Q84 30 142 52l-2 7Q88 40 46 51Z" fill="#e98054"/>
      <path d="m150 87 16-46 9 3-18 47-8 9Z" fill="#ffbe39"/>
      <path d="m166 41 2-6 9 3-2 6Z" fill="#ec7a61"/>`,
    // Fedora
    `<path d="m52 47 11-32q3-5 28 2l25-7q10-3 13 5l14 32Z" fill="#407267"/>
      <path d="m56 34 81-7 5 11-88 9Z" fill="#ebad4a"/>
      <path d="M29 50q61-16 134-14 36 9-64 17-84 8-70-3Z" fill="#548b78"/>`,
    // Night cap
    `<path fill="#8794d9" d="M51 53Q100-18 160 35l13 39-31-24-9 4Z"/>
      <circle cx="174" cy="73" r="11" fill="#fff4d9"/>
      <path fill="#fff4d9" d="M45 58Q85 22 145 46l-2 12Q84 37 51 67Z"/>`
  ];
  const glasses = `<g fill="#f8f2d5" fill-opacity=".2" stroke-width="4">
    <circle cx="73" cy="78" r="19"/><circle cx="127" cy="78" r="19"/>
    <path d="M92 77q8-6 16 0M53 75l-10-1M146 75l9-2" fill="none"/></g>`;
  const paws = `<g fill="#dba47e" stroke-width="3"><path d="M32 157q3-18 17-19t22 20q-3 10-11 5-6 7-14 0-14 3-14-6Z"/>
    <path d="M45 163v-9m15 9-3-10" fill="none"/></g>`;
  const wink = `<path d="M66 78q7 7 14 0m40 0q7 7 14 0" stroke-width="5" fill="none"/>`;
  const eyes = `<g class="eyes" fill="#272327" stroke="none">
    <ellipse cx="74" cy="78" rx="5" ry="7"/><ellipse cx="126" cy="78" rx="5" ry="7"/>
    <path stroke="#fff" stroke-width="3" d="M75 75v.4m52-.4v.4"/></g>`;
  const mask = `<path fill="#253443" d="M41 69q10-10 34-4t48-1 36 3l-6 21q-20 19-53-2-36 24-54 3Z"/>
    <path fill="#faf4d6" d="M58 76q7-9 28 3-18 15-28-3Zm84 0q-7-9-28 3 18 15 28-3Z"/>`;
  const soil = `<ellipse cx="100" cy="161" rx="94" ry="24" fill="#729b4f" opacity=".44" stroke="none"/>
    <path d="M15 161q-16-8 1-17 4-11 27-11 32-12 64-8 46-2 64 13 23-1 19 15 6 16-36 19-40 10-91 4-33 1-48-15Z" fill="#b37a50" stroke="#734e38"/>
    <ellipse cx="100" cy="151" rx="81" ry="20" fill="#49352d" stroke="#815034"/>
    <path fill="#302923" stroke="none" d="M21 153q4-22 78-21t80 20q-33-17-80-15-53 0-78 16Z"/>
    <path d="M18 147l4-3m-6 11 3 2m160-13-5-3m-31 30-6 1m-68 1-8-1" stroke="#e0a465" fill="none"/>`;
  window.burrow = function (i) {
    const fur = ['#65433a','#966145','#63565a','#825039','#5d4940','#665053'][i];
    return `<svg viewBox="0 0 200 190" aria-hidden="true" stroke="#352c29" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
      <defs><clipPath id="hole${i}"><path d="M0 0h200v150q-7 20-100 20T0 150Z"/></clipPath></defs>
      ${soil}
      <g clip-path="url(#hole${i})"><g class="pop"><g class="bob">
        <path fill="${fur}" d="M36 185Q30 77 54 54C74 28 131 30 148 56q18 26 16 125Z"/>
        <path fill="#bd8a65" stroke="none" d="M55 177q10-67 45-63 39 2 47 65Z"/>
        ${i === 4 ? mask : ''}${i === 5 ? wink : eyes}
        ${i === 0 || i === 2 ? glasses : ''}
        <ellipse cx="100" cy="104" rx="35" ry="24" fill="#f5c395"/>
        <path fill="none" stroke-width="2.7" d="M61 98 37 93m23 13-26 3m105-11 24-5m-23 13 26 3"/>
        <path fill="#ef8b81" d="M83 94c-5-16 38-16 34 0-2 6-11 12-17 12s-14-7-17-12Z"/>
        <path d="M90 91q2-3 6-3" stroke="#ffd4b1" fill="none"/>
        ${i % 2 ? '<path d="M91 112q7 6 18-1" fill="none"/>' : '<path d="M91 111q9 3 18 0-2 9-9 9t-9-9Z" fill="#fff9df" stroke-width="2.5"/>'}
        ${accessories[i]}
        ${i === 0 || i === 4 ? '<path fill="#e55c43" d="M99 137q-25-18-21 1-2 18 21 4 22 13 22-3t-22-2Z"/><circle fill="#fc9461" cx="99" cy="139" r="5"/>' : ''}
        ${paws}<g transform="translate(200 0) scale(-1 1)">${paws}</g>
      </g></g></g>
      <g class="burst" fill="#fff0aa" stroke="#6e4821"><path d="m28 64-8 14-10-12 3 17-12 2 13 7-4 13 14-8 9 11-1-23 10-9-13 1Z"/>
        <path d="m168 2 6 15 17-3-12 12 8 14-16-7-11 11 2-16-15-9 16-1Z"/></g>
      </svg>`;
  };
})();

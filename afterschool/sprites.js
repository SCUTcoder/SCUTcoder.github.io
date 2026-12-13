// Feet are the origin of each sprite, used both for sorting and collisions.
const art = (() => {
  const ink = '#202739',
    skin = '#ffc083',
    light = '#ffe0a3',
    white = '#fff7df',
    blue = '#298cd6';
  const cuts = [
    [
      '    #######   ',
      '  ##hhhhhhh#  ',
      ' #hhhhhhhhh## ',
      ' #hHHhhhhhhh# ',
      '#hhhhhhhhhhhh#',
      '#h##hhh#hh#hh#',
      '#h# h#  ## #h#',
      ' #          # ',
    ],
    [
      '    #####     ',
      '  ##hhhhh##   ',
      ' ##hhhhhhhh#  ',
      ' #hHHhhhhhhh# ',
      '#hhhhhhhhhhh##',
      '#h#hh#hh##hh##',
      '##  #    ####h',
      ' #          #h',
    ],
    [
      '    ######    ',
      '  ##hhhhhh##  ',
      ' #hhHHHhhhhh# ',
      ' #hhhhhhhhhh# ',
      '##hhhhhhhhhh##',
      '#hhhhhhhhhhhh#',
      '##h#hhh##h#hh#',
      ' ##    #   ## ',
    ],
  ];
  function person(g, x, y, who = 0, dir = 0, step = 0, clock = 0, scale = 1) {
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.scale(dir === 3 ? -scale : scale, scale);
    const b = (a, z, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(a, z, w, h);
    };
    const side = dir % 2,
      back = dir === 2,
      bob = step % 2 ? 1 : 0,
      swing = step === 1 ? 1 : step === 3 ? -1 : 0;
    const hair = [ink, '#483042', '#2d2940', '#693b38', '#282638'][who % 5];
    const highlight = ['#405479', '#7b4950', '#454365', '#a4563b', '#554453'][who % 5];
    if (!who) {
      b(1, -3, 13, 3, '#5f4537aa');
      b(-6, -2, 16, 2, '#683f3788');
    }
    for (let i of [-1, 1]) {
      const f = side ? i * (swing ? 3 : 1) : i * 3,
        lift = swing === i ? 2 : 0;
      b(f - 3, -10, 6, 9 - lift, ink);
      b(f - 2, -9, 4, 6 - lift, '#2254a0');
      b(f - 2, -9, 1, 5 - lift, '#72d9ef');
      b(f - 3 + side, -3 - lift, 6, 3, ink);
      b(f - 2 + side, -2 - lift, 4, 1, white);
    }
    g.translate(0, -bob);
    b(-6, -16, 12, 9, ink);
    b(-5, -16, 10, 7, white);
    b(-5, -11, 10, 3, blue);
    b(-2, -15, 4, 1, '#81ceee');
    b(-1, -14, 1, 5, '#64779f');
    if (!side && !back) {
      b(2, -14, 2, 2, blue);
      if (!who) b(-4, -15, 2, 6, '#8c5243');
    }
    for (let i of [-1, 1]) {
      if (side && i === 1) continue;
      const a = side ? -2 + swing * 2 : i * 6 - 2,
        z = -15 + (side ? 0 : i * swing);
      b(a, z, 5, 8, ink);
      b(a + 1, z, 3, 4, white);
      b(a + 1, z + 2, 3, 2, blue);
      b(a + 1, z + 5, 3, 2, skin);
    }
    if ((back || side) && who % 2 === 0) {
      let a = side ? -9 : -5;
      b(a, -15, side ? 6 : 10, 8, ink);
      b(a + 1, -14, side ? 4 : 8, 6, '#c15b34');
      b(a + 1, -14, side ? 4 : 8, 2, '#ffb34d');
      b(a + 2, -11, 2, 2, '#ffdd76');
    }
    if (who % 2) {
      b(-9, -24, 4, 12, ink);
      b(-8, -23, 3, 9, hair);
      b(-9, -22, 3, 2, '#ed6953');
      if (!side) {
        b(5, -22, 4, 10, ink);
        b(6, -21, 2, 8, hair);
      }
    }
    b(-6, -23, 12, 8, ink);
    b(-4, -17, 8, 3, ink);
    b(-5, -23, 10, 7, skin);
    b(-4, -21, 9, 5, light);
    b(-3, -16, 7, 1, skin);
    let cut = cuts[who % 3];
    cut.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let v = row[i];
        if (v !== ' ') b(i - 7, j - 28, 1, 1, v === '#' ? ink : v === 'h' ? hair : highlight);
      }
    });
    if (back) {
      b(-6, -24, 12, 8, ink);
      b(-5, -24, 10, 7, hair);
      b(-3, -17, 6, 2, ink);
      b(-4, -23, 4, 1, highlight);
    } else {
      const closed = Math.floor(clock * 5 + who * 4) % 22 === 21;
      for (let i of side ? [3] : [-3, 2]) {
        b(i, -20 + (closed ? 1 : 0), side ? 2 : 2, closed ? 1 : 3, ink);
        if (!closed) b(i, -20, 1, 1, '#96756a');
      }
      b(side ? 0 : -5, -17, 2, 1, '#fa8d62');
      if (!side) b(3, -17, 2, 1, '#fa8d62');
      if (side) {
        b(-6, -23, 5, 6, hair);
        b(-3, -20, 2, 3, skin);
        b(5, -20, 1, 3, light);
      }
      if (who === 4) {
        b(-6, -21, 12, 1, '#774947');
        b(-5, -18, 4, 1, '#774947');
        b(1, -18, 4, 1, '#774947');
      }
    }
    if (!who) {
      b(-7, -25, 2, 2, '#516487');
      b(-4, -27, 3, 1, '#8294ae');
    }
    g.restore();
  }
  function cat(g, x, y, t) {
    g.save();
    g.translate(Math.round(x), Math.round(y));
    let b = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };
    let tail = Math.round(2 * Math.sin(t * 3));
    b(5, -6, 6, 3, ink);
    b(9, -8 + tail, 3, 4 - tail, ink);
    b(10, -7 + tail, 1, 3 - tail, '#ffa43d');
    b(-6, -9, 13, 9, ink);
    b(-5, -8, 11, 7, '#eb7937');
    b(-3, -6, 4, 5, white);
    b(-8, -13, 11, 9, ink);
    b(-8, -15, 3, 3, ink);
    b(0, -15, 3, 3, ink);
    b(-7, -12, 9, 7, '#ffae46');
    b(-6, -10, 1, 2, ink);
    b(0, -10, 1, 2, ink);
    b(-5, -7, 5, 2, white);
    b(-3, -8, 1, 1, ink);
    g.restore();
  }
  function ball(g, x, y, s = 1) {
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.scale(s, s);
    for (let i = -4; i <= 4; i++) {
      let w = [4, 4, 3, 3, 1][Math.abs(i)];
      g.fillStyle = ink;
      g.fillRect(-w, i, w * 2 + 1, 1);
      g.fillStyle = '#fa792f';
      if (i && w > 1) g.fillRect(-w + 1, i, w * 2 - 1, 1);
      g.fillStyle = '#8e3f2a';
      g.fillRect(Math.round(Math.sin(i * 0.5) * 2), i, 1, 1);
    }
    g.restore();
  }
  return { person, cat, ball };
})();

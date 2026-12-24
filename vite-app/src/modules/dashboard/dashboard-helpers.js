

const num = v =>
  Number.isFinite(Number(v)) ? Number(v) : 0;

function pduArr(appData, sys) {
  return sys === 'AC'
    ? appData.ipdus
    : appData.dcpdus;
}

// Rumus asli KEMON
export function loadForMcb(m) {
  if (m.type === '3P') {
    return {
      R: num(m.loadR),
      S: num(m.loadS),
      T: num(m.loadT)
    };
  }

  const p = m.phase;

  return {
    R: p === 'R' ? num(m.load) : 0,
    S: p === 'S' ? num(m.load) : 0,
    T: p === 'T' ? num(m.load) : 0
  };
}

// Rumus asli KEMON
export function sumPdu(appData, pdu) {
  const s = { R: 0, S: 0, T: 0 };

  appData.mcbs
    .filter(m => m.parentId === pdu.id)
    .forEach(m => {
      if (appData.dcpdus.some(x => x.id === pdu.id)) {
        s.R += m.type === '3P'
          ? num(m.loadR) + num(m.loadS) + num(m.loadT)
          : num(m.load);

        return;
      }

      const x = loadForMcb(m);

      s.R += x.R;
      s.S += x.S;
      s.T += x.T;
    });

  return s;
}

// Rumus asli KEMON
export function sumSource(appData, src, sys) {
  const s = { R: 0, S: 0, T: 0 };

  if (sys === 'DC') {
    pduArr(appData, 'DC')
      .filter(p =>
        (p.sourceAId || p.parentId) === src.id ||
        p.sourceBId === src.id
      )
      .forEach(p => {
        const slot = p.sourceBId === src.id ? 'B' : 'A';

        appData.mcbs
          .filter(m =>
            m.parentId === p.id &&
            (m.sourceSlot === 'B' ? 'B' : 'A') === slot
          )
          .forEach(m => {
            s.R += m.type === '3P'
              ? num(m.loadR) + num(m.loadS) + num(m.loadT)
              : num(m.load);
          });
      });

    return s;
  }

  pduArr(appData, sys)
    .filter(p => p.parentId === src.id)
    .forEach(p => {
      const x = sumPdu(appData, p);

      s.R += x.R;
      s.S += x.S;
      s.T += x.T;
    });

  return s;
}

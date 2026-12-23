// Qué sección se está viendo: pone su color de acento en la página. El fondo de la página es una luz quieta hecha con CSS (index.html).
function Fx() {
  const root = document.documentElement, secs = Br.map(([id, c]) => [document.getElementById(id), c, id]); let cur = -1;
  return () => {
    if (!__hd && ++__hn % 60) return;
    __hd = 0; let n = 0;
    for (let i = 1; i < secs.length; i++) { const el = secs[i][0]; if (el && el.getBoundingClientRect().top < innerHeight * .5) n = i; }
    if (n === cur) return;
    cur = n; root.style.setProperty("--acc", secs[n][1]); root.dataset.sec = secs[n][2];
  };
}

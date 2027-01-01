{
const TELEFONE = '558393808164';
const link = texto => `https://wa.me/${TELEFONE}?text=${encodeURIComponent(texto)}`;
const $ = id => document.getElementById(id);
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('[data-zap]').forEach(a => {
  a.href = link(a.dataset.zap);
  a.target = '_blank';
  a.rel = 'noopener';
});
$('fixo').append(document.querySelector('.capa .zap svg').cloneNode(true));

const cores = [
  ['Azul', '#1f46c4'], ['Turquesa', '#1fb0c4'], ['Verde', '#0d8a52'], ['Limão', '#a6d629'],
  ['Amarelo', '#ffc61a'], ['Laranja', '#ff7a1f'], ['Coral', '#f4503c'], ['Vinho', '#8c1733'],
  ['Rosa', '#ff86ac'], ['Lilás', '#a98be0'], ['Marrom', '#74493b'], ['Cru', '#f1e7d3']
];
const tom = Object.fromEntries(cores);
let voltas = ['Azul', 'Cru', 'Turquesa', 'Azul', 'Cru'];
let linha = 'Coral';

const mudar = (hex, q) => {
  const n = parseInt(hex.slice(1), 16);
  const alvo = q > 0 ? 255 : 0;
  const p = Math.abs(q);
  return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(c => Math.round(c + (alvo - c) * p)).join()})`;
};

const tela = $('tela');
const ctx = tela.getContext('2d');
const N = voltas.length;
const LADO = 2 * N + 1;
const pontos = [];
let semente = 11;
const acaso = () => (semente = semente * 16807 % 2147483647) / 2147483647;

for (let v = 1; v <= N; v++) {
  for (let lado = 0; lado < 4; lado++) {
    for (let k = 0; k < v; k++) {
      const x = -(v - 1) + 2 * k;
      for (let p = -1; p <= 1; p++) {
        pontos.push({ v, lado, bx: x + p * .2, by: -(v - 1) + (v === 1 ? -.22 : .04), tx: x + p * .6 + (acaso() - .5) * .05, ty: -v + .1 + (acaso() - .5) * .05 });
      }
    }
    pontos.push({ v, lado, canto: true });
  }
}

function fio(x1, y1, x2, y2, curva, largura, cor) {
  const dx = x2 - x1, dy = y2 - y1, c = Math.hypot(dx, dy) || 1;
  const nx = -dy / c, ny = dx / c;
  const mx = (x1 + x2) / 2 + nx * curva, my = (y1 + y2) / 2 + ny * curva;
  const traco = (larg, estilo, d = 0) => {
    ctx.beginPath();
    ctx.moveTo(x1 + nx * d, y1 + ny * d);
    ctx.quadraticCurveTo(mx + nx * d, my + ny * d, x2 + nx * d, y2 + ny * d);
    ctx.lineWidth = larg;
    ctx.strokeStyle = estilo;
    ctx.stroke();
  };
  traco(largura, mudar(cor, -.42));
  traco(largura * .82, cor, -largura * .04);
  traco(largura * .3, mudar(cor, .22), -largura * .17);
  const passos = Math.max(3, Math.round(c / (largura * .42)));
  ctx.strokeStyle = mudar(cor, -.3);
  ctx.lineWidth = largura * .07;
  for (let i = 1; i < passos; i++) {
    const t = i / passos, s = 1 - t;
    const x = s * s * x1 + 2 * s * t * mx + t * t * x2, y = s * s * y1 + 2 * s * t * my + t * t * y2;
    const ux = dx / c * largura * .2, uy = dy / c * largura * .2;
    ctx.beginPath();
    ctx.moveTo(x - nx * largura * .33 - ux, y - ny * largura * .33 - uy);
    ctx.lineTo(x + nx * largura * .33 + ux, y + ny * largura * .33 + uy);
    ctx.stroke();
  }
}

function ponto(p) {
  const cor = tom[voltas[p.v - 1]];
  ctx.save();
  ctx.rotate(p.lado * Math.PI / 2);
  if (p.canto) {
    const c = p.v;
    fio(c - .42, -c + .06, c - .04, -c - .02, -.08, .2, cor);
    fio(c - .02, -c + .02, c - .08, -c + .42, -.08, .2, cor);
  } else {
    fio(p.bx, p.by, p.tx, p.ty + .1, 0, .46, cor);
    const mx = (p.bx + p.tx) / 2, my = (p.by + p.ty) / 2;
    fio(mx - .2, my + .1, mx + .2, my - .08, -.05, .17, cor);
    fio(p.tx - .32, p.ty - .03, p.tx + .02, p.ty + .07, -.08, .2, cor);
    fio(p.tx - .02, p.ty + .07, p.tx + .32, p.ty - .05, -.08, .2, cor);
  }
  ctx.restore();
}

let feitos = calmo ? pontos.length : 0;
function desenhar() {
  const t = tela.width / LADO;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, tela.width, tela.height);
  ctx.setTransform(t, 0, 0, t, tela.width / 2, tela.height / 2);
  ctx.lineCap = 'round';
  ctx.shadowColor = 'transparent';
  for (let i = 0; i < feitos; i++) ponto(pontos[i]);
  if (feitos) {
    ctx.beginPath();
    ctx.arc(0, 0, .2, 0, 7);
    ctx.strokeStyle = mudar(tom[voltas[0]], -.3);
    ctx.lineWidth = .13;
    ctx.stroke();
  }
}

const medir = () => {
  const lado = Math.round(tela.clientWidth * Math.min(devicePixelRatio || 1, 2.5));
  if (!lado || tela.width === lado) return;
  tela.width = tela.height = lado;
  desenhar();
};
const medidor = new ResizeObserver(medir);
medidor.observe(tela);
medir();

function tecer() {
  let antes = 0;
  const passo = agora => {
    if (agora - antes > 24) {
      antes = agora;
      feitos = Math.min(pontos.length, feitos + 2);
      desenhar();
    }
    if (feitos < pontos.length) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}
if (!calmo) {
  const olho = new IntersectionObserver(vistos => {
    if (!vistos[0].isIntersecting) return;
    olho.disconnect();
    tecer();
  }, { threshold: .25 });
  olho.observe(tela);
}

const novelo = cor => `<svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="25" fill="${cor}"/><g fill="none" stroke="${mudar(cor, -.28)}" stroke-width="2.4"><path d="M3 18C17 8 33 11 46 24M1 27c14-9 30-7 42 8M5 38c10-8 23-7 32 6M12 7c13-2 25 3 33 12"/></g><path d="M9 13C18 7 30 8 39 15" fill="none" stroke="${mudar(cor, .35)}" stroke-width="2.4" stroke-linecap="round"/></svg>`;
cores.forEach(([nome, cor]) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = novelo(cor) + `<span>${nome}</span>`;
  b.setAttribute('aria-pressed', nome === linha);
  b.onclick = () => {
    linha = nome;
    for (const o of $('linhas').querySelectorAll('button')) o.setAttribute('aria-pressed', o === b);
  };
  $('linhas').append(b);
});

const lista = itens => itens.slice(0, -1).join(', ') + ' e ' + itens[itens.length - 1];
function atualizar() {
  $('voltas').replaceChildren(...voltas.map((nome, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'volta' + i;
    b.innerHTML = `<i style="background:${tom[nome]}"></i>${i + 1}`;
    b.setAttribute('aria-label', `Pintar a volta ${i + 1}, agora ${nome.toLowerCase()}`);
    b.onclick = () => { pintar(i); $('volta' + i).focus(); };
    return b;
  }));
  const nomes = lista(voltas.map(v => v.toLowerCase()));
  tela.setAttribute('aria-label', `Quadradinho de crochê. Do centro para fora: ${nomes}`);
  $('enviar').href = link(`Oi! Montei minhas cores no site da Crochette.\n\nPeça: ${$('peca').value}\nCores, do centro para fora: ${nomes}\n\nPodem me passar valor e prazo?`);
  desenhar();
}
function pintar(i) {
  voltas[i] = linha;
  feitos = pontos.length;
  atualizar();
}
$('enviar').target = '_blank';
$('enviar').rel = 'noopener';
$('peca').onchange = atualizar;
tela.onclick = e => {
  const r = tela.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * LADO - LADO / 2, y = (e.clientY - r.top) / r.height * LADO - LADO / 2;
  pintar(Math.min(N, Math.max(1, Math.ceil(Math.max(Math.abs(x), Math.abs(y))))) - 1);
};
$('sorte').onclick = () => {
  const nomes = cores.map(c => c[0]).sort(() => Math.random() - .5);
  voltas = [nomes[0], nomes[1], nomes[2], nomes[0], nomes[1]];
  feitos = calmo ? pontos.length : 0;
  atualizar();
  if (!calmo) tecer();
};
atualizar();

const titulos = [...document.querySelectorAll('.peca h3')];
const ajustar = () => titulos.forEach(h => {
  h.style.fontSize = '100px';
  const livre = h.parentElement.clientWidth;
  h.style.fontSize = Math.min(100 * livre / h.offsetWidth * 1.01, innerWidth >= 900 ? 420 : 999) + 'px';
});
ajustar();
document.fonts?.ready.then(ajustar);
addEventListener('resize', ajustar);

const fixo = $('fixo');
const guarda = new IntersectionObserver(itens => {
  itens.forEach(i => i.target.visivel = i.isIntersecting);
  fixo.classList.toggle('fora', alvos.some(a => a.visivel));
});
const alvos = [document.querySelector('.capa'), $('cores')];
alvos.forEach(a => guarda.observe(a));
}

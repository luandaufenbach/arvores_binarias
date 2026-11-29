// =====================================================
//  ABB vs AVL — demonstração visual
//  FB (fator de balanceamento) = altura(esq) − altura(dir)
//  Altura de uma folha = 1 (mesma convenção dos slides)
// =====================================================

class No {
  constructor(chave) {
    this.chave = chave;
    this.esq = null;
    this.dir = null;
    this.pai = null;
  }
}

function altura(n) {
  return n ? 1 + Math.max(altura(n.esq), altura(n.dir)) : 0;
}

function fb(n) {
  return altura(n.esq) - altura(n.dir);
}

class Arvore {
  constructor(balancear) {
    this.raiz = null;
    this.balancear = balancear; // true = AVL, false = ABB comum
  }

  // ---------- foto da árvore para desenhar um passo da animação
  foto(msg, marcas = {}, tipo = '') {
    const nos = [];
    const arestas = [];
    let i = 0;
    const visitar = (n, prof) => {
      if (!n) return;
      visitar(n.esq, prof + 1);
      nos.push({ chave: n.chave, ordem: i++, prof, fb: fb(n) });
      if (n.esq) arestas.push([n.chave, n.esq.chave]);
      if (n.dir) arestas.push([n.chave, n.dir.chave]);
      visitar(n.dir, prof + 1);
    };
    visitar(this.raiz, 0);
    return { nos, arestas, marcas, msg, tipo, altura: altura(this.raiz) };
  }

  buscarNo(chave) {
    let n = this.raiz;
    while (n && n.chave !== chave) n = chave < n.chave ? n.esq : n.dir;
    return n;
  }

  // ---------- rotações
  trocar(velho, novo) {
    if (novo) novo.pai = velho.pai;
    if (!velho.pai) this.raiz = novo;
    else if (velho.pai.esq === velho) velho.pai.esq = novo;
    else velho.pai.dir = novo;
  }

  rotDireita(y) {
    const x = y.esq;
    y.esq = x.dir;
    if (x.dir) x.dir.pai = y;
    this.trocar(y, x);
    x.dir = y;
    y.pai = x;
    return x;
  }

  rotEsquerda(x) {
    const y = x.dir;
    x.dir = y.esq;
    if (y.esq) y.esq.pai = x;
    this.trocar(x, y);
    y.esq = x;
    x.pai = y;
    return y;
  }

  // ---------- sobe do nó até a raiz corrigindo desbalanceamentos
  rebalancear(n, passos) {
    while (n) {
      const b = fb(n);
      if (b > 1 || b < -1) {
        passos.push(this.foto(`Nó ${n.chave} ficou com FB = ${b > 0 ? '+' : ''}${b}: desbalanceado!`,
          { [n.chave]: 'ruim' }, 'alerta'));

        if (b > 1) {
          if (fb(n.esq) < 0) {
            const filho = n.esq.chave;
            this.rotEsquerda(n.esq);
            passos.push(this.foto(`Rotação dupla (1/2): rotação à esquerda em ${filho}`,
              { [n.chave]: 'ruim' }, 'alerta'));
            n = this.rotDireita(n);
            passos.push(this.foto(`Rotação dupla (2/2): rotação à direita. ${n.chave} sobe.`,
              { [n.chave]: 'novo' }, 'ok'));
          } else {
            n = this.rotDireita(n);
            passos.push(this.foto(`Rotação simples à direita: ${n.chave} sobe.`,
              { [n.chave]: 'novo' }, 'ok'));
          }
        } else {
          if (fb(n.dir) > 0) {
            const filho = n.dir.chave;
            this.rotDireita(n.dir);
            passos.push(this.foto(`Rotação dupla (1/2): rotação à direita em ${filho}`,
              { [n.chave]: 'ruim' }, 'alerta'));
            n = this.rotEsquerda(n);
            passos.push(this.foto(`Rotação dupla (2/2): rotação à esquerda. ${n.chave} sobe.`,
              { [n.chave]: 'novo' }, 'ok'));
          } else {
            n = this.rotEsquerda(n);
            passos.push(this.foto(`Rotação simples à esquerda: ${n.chave} sobe.`,
              { [n.chave]: 'novo' }, 'ok'));
          }
        }
      }
      n = n.pai;
    }
  }

  // ---------- inserção
  inserir(chave) {
    const passos = [];
    const novo = new No(chave);
    if (!this.raiz) {
      this.raiz = novo;
    } else {
      let n = this.raiz;
      while (true) {
        if (chave === n.chave) {
          passos.push(this.foto(`${chave} já existe na árvore.`, { [chave]: 'caminho' }, 'alerta'));
          return passos;
        }
        const lado = chave < n.chave ? 'esq' : 'dir';
        if (!n[lado]) { n[lado] = novo; novo.pai = n; break; }
        n = n[lado];
      }
    }
    passos.push(this.foto(`Inseriu ${chave}.`, { [chave]: 'novo' }));
    if (this.balancear) {
      const antes = passos.length;
      this.rebalancear(novo.pai, passos);
      if (passos.length === antes) passos[0].msg += ' Continua balanceada.';
    }
    return passos;
  }

  // ---------- busca (mostra o caminho passo a passo)
  buscar(chave) {
    const passos = [];
    const caminho = [];
    let n = this.raiz;
    while (n) {
      caminho.push(n.chave);
      const marcas = {};
      caminho.forEach(c => (marcas[c] = 'caminho'));
      if (n.chave === chave) {
        marcas[chave] = 'achou';
        const f = this.foto(`Encontrou ${chave} com ${caminho.length} comparação(ões).`, marcas, 'ok');
        f.comparacoes = caminho.length;
        passos.push(f);
        return passos;
      }
      const f = this.foto(`Comparando com ${n.chave}: ${chave} é ${chave < n.chave ? 'menor → esquerda' : 'maior → direita'}`, marcas);
      f.comparacoes = caminho.length;
      passos.push(f);
      n = chave < n.chave ? n.esq : n.dir;
    }
    const marcas = {};
    caminho.forEach(c => (marcas[c] = 'caminho'));
    const f = this.foto(`${chave} não existe (${caminho.length} comparações).`, marcas, 'alerta');
    f.comparacoes = caminho.length;
    passos.push(f);
    return passos;
  }

  // ---------- remoção
  remover(chave) {
    const passos = [];
    let n = this.buscarNo(chave);
    if (!n) {
      passos.push(this.foto(`${chave} não está na árvore.`, {}, 'alerta'));
      return passos;
    }
    if (n.esq && n.dir) {
      let s = n.dir;
      while (s.esq) s = s.esq;
      passos.push(this.foto(`${chave} tem 2 filhos: será trocado pelo sucessor ${s.chave}.`,
        { [chave]: 'ruim', [s.chave]: 'caminho' }, 'alerta'));
      n.chave = s.chave;
      n = s;
    }
    const filho = n.esq || n.dir;
    const pai = n.pai;
    this.trocar(n, filho);
    passos.push(this.foto(`Removeu ${chave}.`, {}));
    if (this.balancear) this.rebalancear(pai, passos);
    return passos;
  }
}

// =====================================================
//  Desenho (SVG) e animação
// =====================================================

const W = 600, H = 430, NS = 'http://www.w3.org/2000/svg';
const $ = id => document.getElementById(id);

function el(tag, attrs, pai) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (pai) pai.appendChild(e);
  return e;
}

function layout(foto) {
  const n = foto.nos.length;
  const pad = 26;
  const esp = (W - 2 * pad) / Math.max(n, 1);
  const maxProf = Math.max(0, ...foto.nos.map(x => x.prof));
  const gap = Math.min(78, (H - 70) / Math.max(maxProf, 1));
  const r = Math.max(11, Math.min(21, esp * 0.42, gap * 0.42));
  const pos = {};
  foto.nos.forEach(no => {
    pos[no.chave] = { x: pad + esp * (no.ordem + 0.5), y: 44 + no.prof * gap };
  });
  return { pos, r };
}

class Visual {
  constructor(svgId, msgId, alturaId, nosId, compId) {
    this.svg = $(svgId);
    this.msg = $(msgId);
    this.alt = $(alturaId);
    this.qtd = $(nosId);
    this.comp = $(compId);
    this.pos = {};       // posições atuais (para interpolar)
    this.r = 20;
    this.desenharVazio();
  }

  desenharVazio() {
    this.svg.innerHTML = '';
    el('text', { x: W / 2, y: H / 2, class: 'vazio' }, this.svg).textContent = 'Árvore vazia';
  }

  desenhar(foto, pos, r) {
    this.svg.innerHTML = '';
    if (!foto.nos.length) return this.desenharVazio();
    const gA = el('g', {}, this.svg);
    const gN = el('g', {}, this.svg);
    foto.arestas.forEach(([a, b]) => {
      el('line', { x1: pos[a].x, y1: pos[a].y, x2: pos[b].x, y2: pos[b].y, class: 'aresta' }, gA);
    });
    foto.nos.forEach(no => {
      const p = pos[no.chave];
      const marca = foto.marcas[no.chave] || (Math.abs(no.fb) > 1 ? 'ruim' : '');
      const g = el('g', { class: `no ${marca}`, transform: `translate(${p.x},${p.y})` }, gN);
      el('circle', { r }, g);
      el('text', { class: 'chave', 'font-size': r * 0.85 }, g).textContent = no.chave;
      if (r >= 13) {
        const b = el('g', { class: 'badge', transform: `translate(0,${-r - 9})` }, g);
        el('rect', { x: -19, y: -7, width: 38, height: 14, rx: 7 }, b);
        el('text', {}, b).textContent = `FB=${no.fb > 0 ? '+' : ''}${no.fb}`;
      }
    });
  }

  // anima da posição atual até a nova foto
  mostrar(foto, dur) {
    const { pos: alvo, r } = layout(foto);
    const inicio = { ...this.pos };
    const r0 = this.r;
    this.msg.textContent = foto.msg;
    this.msg.className = 'msg ' + (foto.tipo || '');
    this.alt.textContent = foto.altura;
    this.qtd.textContent = foto.nos.length;
    if (foto.comparacoes !== undefined) this.comp.textContent = foto.comparacoes;

    return new Promise(resolve => {
      const t0 = performance.now();
      const passo = agora => {
        let t = Math.min(1, (agora - t0) / dur);
        const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // ease in-out
        const atual = {};
        for (const k in alvo) {
          const de = inicio[k] || alvo[k];
          atual[k] = { x: de.x + (alvo[k].x - de.x) * e, y: de.y + (alvo[k].y - de.y) * e };
        }
        this.desenhar(foto, atual, r0 + (r - r0) * e);
        if (t < 1) requestAnimationFrame(passo);
        else { this.pos = alvo; this.r = r; resolve(); }
      };
      requestAnimationFrame(passo);
    });
  }

  async tocar(passos) {
    for (const f of passos) {
      await this.mostrar(f, 550 / velocidade());
      await esperar(f.tipo ? 1100 / velocidade() : 450 / velocidade());
    }
  }

  limpar() {
    this.pos = {};
    this.desenharVazio();
    this.alt.textContent = '0';
    this.qtd.textContent = '0';
    this.comp.textContent = '–';
  }
}

// =====================================================
//  Interface
// =====================================================

let abb = new Arvore(false);
let avl = new Arvore(true);
const vABB = new Visual('svgABB', 'msgABB', 'abbAltura', 'abbNos', 'abbComp');
const vAVL = new Visual('svgAVL', 'msgAVL', 'avlAltura', 'avlNos', 'avlComp');

const esperar = ms => new Promise(r => setTimeout(r, ms));
const velocidade = () => parseFloat($('velocidade').value);

let ocupado = false;
function travar(sim) {
  ocupado = sim;
  document.querySelectorAll('button').forEach(b => (b.disabled = sim));
}

function lerNumeros() {
  return $('valor').value
    .split(/[\s,;]+/)
    .map(Number)
    .filter(n => Number.isFinite(n) && String(n).length <= 4);
}

async function executar(lista, operacao) {
  if (ocupado || !lista.length) return;
  travar(true);
  for (const v of lista) {
    await Promise.all([vABB.tocar(abb[operacao](v)), vAVL.tocar(avl[operacao](v))]);
  }
  travar(false);
  $('valor').focus();
}

function limpar() {
  abb = new Arvore(false);
  avl = new Arvore(true);
  vABB.limpar();
  vAVL.limpar();
  vABB.msg.textContent = 'Insira valores para começar.';
  vAVL.msg.textContent = 'Rebalanceia sozinha com rotações.';
  vABB.msg.className = vAVL.msg.className = 'msg';
}

$('btnInserir').onclick = () => { executar(lerNumeros(), 'inserir'); $('valor').value = ''; };
$('btnBuscar').onclick = () => executar(lerNumeros().slice(0, 1), 'buscar');
$('btnRemover').onclick = () => { executar(lerNumeros().slice(0, 1), 'remover'); $('valor').value = ''; };
$('btnLimpar').onclick = () => !ocupado && limpar();

// mesma sequência do slide "O problema do desbalanceamento"
$('btnPior').onclick = () => {
  if (ocupado) return;
  limpar();
  executar([20, 25, 30, 40, 50, 67], 'inserir');
};

$('btnAleatorio').onclick = () => {
  const nums = new Set();
  while (nums.size < 7) nums.add(1 + Math.floor(Math.random() * 99));
  executar([...nums], 'inserir');
};

$('valor').addEventListener('keydown', e => {
  if (e.key === 'Enter') $('btnInserir').click();
});

$('valor').focus();

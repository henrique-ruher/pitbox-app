/* PITBOX: telas. Endereços (hash): #/ início (módulos: garagem, OBD2, estudos, peças…) · #/garagem · #/carro/<id>/<aba>
   (ficha, manutencoes[/catalogo], fotos, eventos, arquivos) · #/obd2[/<carro>] · #/pecas · #/estudos[/<área>[/<tópico>]].
   Visual "placa e documento": cada carro identificado pela placa Mercosul (placaHtml), dados em campos de documento.
   Configurações do carro (cadastro, KM, foto de capa): a engrenagem na capa (todas as abas) e em cada carro da garagem;
   em qualquer foto aberta, "Usar como capa". */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const tela = $("#tela");
  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const brl0 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // ic("wrench") = PrimeIcons; ic("c:motor") = ícones de carro (img/carro.svg); ic("e:balancim") = ícones dos Estudos (img/estudos.svg)
  const ic = (nome) => nome.startsWith("c:")
    ? `<svg class="ic" aria-hidden="true"><use href="img/carro.svg#c-${nome.slice(2)}"/></svg>`
    : nome.startsWith("e:")
    ? `<svg class="ic" aria-hidden="true"><use href="img/estudos.svg#e-${nome.slice(2)}"/></svg>`
    : `<svg class="ic" aria-hidden="true"><use href="img/primeicons.svg#pi-${nome}"/></svg>`;
  const ABAS = [["ficha", "Ficha", "info-circle"], ["manutencoes", "Manutenções", "wrench"], ["fotos", "Fotos", "images"],
                ["eventos", "Eventos", "calendar"], ["arquivos", "Arquivos", "file"]];

  /** Carregamento: barra fina no topo na hora; se passar de ~0,4 s, o mostrador com o texto do que está fazendo.
      Carga.durante("Abrindo o Golf…", async () => …). Chamadas encaixadas contam (só some quando todas terminam). */
  const Carga = (() => {
    let n = 0, timer = null;
    const topo = $("#carga-topo"), caixa = $("#carga"), texto = $("#carga-texto");
    const abrindo = () => document.documentElement.hasAttribute("data-abertura");
    function inicio(msg = "Carregando…") {
      n++;
      texto.textContent = msg;
      if (abrindo()) return;
      topo.hidden = false; topo.classList.remove("fim"); void topo.offsetWidth; topo.classList.add("ativa");
      clearTimeout(timer);
      timer = setTimeout(() => { if (n > 0 && !abrindo()) caixa.hidden = false; }, 420);
    }
    function fim() {
      n = Math.max(0, n - 1);
      if (n) return;
      clearTimeout(timer);
      caixa.hidden = true;
      topo.classList.add("fim");
      setTimeout(() => { if (!n) { topo.hidden = true; topo.classList.remove("ativa", "fim"); } }, 520);
    }
    async function durante(msg, fn) { inicio(msg); try { return await fn(); } finally { fim(); } }
    return { inicio, fim, durante };
  })();
  /** Progresso real da abertura (0 a 1) e o passo atual. */
  let progressoAbertura = 0;
  const passoAbertura = (frac, msg) => {
    progressoAbertura = Math.max(progressoAbertura, Math.min(1, frac));     // nunca volta (os caminhos têm passos diferentes)
    const ab = $(".abertura"), st = $("#abertura-status");
    if (ab) {
      ab.style.setProperty("--progresso", progressoAbertura.toFixed(3));
      ab.classList.toggle("no-limite", progressoAbertura >= 1);
    }
    if (st && msg) st.textContent = msg;
  };

  let CARROS = [];
  let CADASTRO = [];           // carros.json; o Drive completa (Dados.descobrirCarros)
  const gastosCache = {};      // id do carro → planilha interpretada
  const fotosCache = {};
  const arquivosCache = {};
  const manutCache = {};       // id do carro → manutenções da aba "Manutenções"

  // ---------------------------------------------------------------- utilidades de tela
  function toast(msg, tom = "azul", ms = 3800) {
    const t = $("#toast");
    t.className = `toast ${tom}`;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (t.hidden = true), ms);
  }
  function abrirPainel(html) {
    const p = $("#painel");
    p.innerHTML = `<button class="btn-icone fechar" type="button" data-acao="fechar-painel" aria-label="Fechar">${ic("times")}</button>${html}`;
    p.hidden = false;
    $("#veu").hidden = false;
    return p;
  }
  function fecharPainel() { $("#painel").hidden = true; $("#veu").hidden = true; }
  const imgCarregou = (img) => img.classList.add("carregou");
  const LOGOS = new Set(["chevrolet", "volkswagen", "ford"]);   // logos brancas em img/marcas (identidade/gerar_identidade.py)
  /** A logo da marca; marca sem logo pronta (carro novo) vira o nome em texto no mesmo lugar. */
  const logoMarca = (c, classe, decorativa) => LOGOS.has(c.marca)
    ? `<img class="${classe}" src="img/marcas/${c.marca}.png" alt="${decorativa ? "" : esc(c.marca_nome)}"${decorativa ? ' aria-hidden="true"' : ""}>`
    : (decorativa ? "" : `<span class="${classe} logo-texto">${esc(c.marca_nome || "")}</span>`);
  window.__img = imgCarregou;

  async function carregarGastos(carro, forcar) {
    if (!carro.planilha) return null;
    if (!forcar && gastosCache[carro.id]) return gastosCache[carro.id];
    gastosCache[carro.id] = await Gastos.ler(carro);
    return gastosCache[carro.id];
  }

  // ---------------------------------------------------------------- garagem
  /** A placa Mercosul do carro (faixa azul BRASIL/BR + letras condensadas): a identidade do carro em todo o app. */
  function placaHtml(c, classe = "") {
    const txt = String(c.placa || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    return `<span class="placa ${classe}${txt ? "" : " sem"}" role="img" aria-label="${txt ? `Placa ${esc(c.placa)}` : "Sem placa cadastrada"}">
      <span class="placa-faixa" aria-hidden="true"><span>BRASIL</span><span>BR</span></span>
      <span class="placa-letras" aria-hidden="true">${txt ? esc(txt) : "SEM PLACA"}</span></span>`;
  }

  /** Situação de um carro (óleo pelo histórico, KM, gastos do ano), para o início e a garagem. */
  async function situacaoCarro(c) {
    if (!c.planilha) return { estado: "SEM PLANILHA" };
    const [p, h] = await Promise.all([carregarGastos(c).catch(() => null), carregarHistorico(c).catch(() => [])]);
    const oleo = Lembretes.resumoOleo(c, h);
    const rm = p && p.manutencao ? Gastos.resumo(p.manutencao) : null;
    const re = p && p.estetica ? Gastos.resumo(p.estetica) : null;
    return { estado: oleo ? oleo.estado : "SEM REGISTRO", oleo, km: Lembretes.kmAtual(c, h), rm, re };
  }
  const ROTULO_ESTADO = { VENCIDO: "VENCIDO", "EM BREVE": "EM BREVE", OK: "EM DIA", "SEM REGISTRO": "SEM REGISTRO", "SEM PLANILHA": "SEM PLANILHA" };
  const seloEstado = (estado) => `<span class="selo-estado ${classeEstado(estado)}">${ROTULO_ESTADO[estado] || esc(estado)}</span>`;

  /** Início: um módulo por área (garagem, OBD2, estudos, peças e o que vier), cada um com a sua situação; o alerta
      do carro que precisa de atenção vem antes de tudo. */
  async function telaInicio() {
    document.body.classList.remove("na-ficha");
    $("#topo-titulo").textContent = "";
    const cfg = await Ponte.config();
    const tps = Estudos.SECOES.flatMap((x) => Estudos.topicos(x));
    const obdCarro = CARROS.find((x) => x.id === cfg.obd);
    const MODULOS = [
      { id: "garagem", href: "#/garagem", icone: "c:garagem", nome: "Garagem", linha: `${CARROS.length} ${CARROS.length === 1 ? "carro" : "carros"}` },
      { id: "obd2", href: "#/obd2", icone: "e:obd", nome: "OBD2", linha: obdCarro ? `leitor no ${obdCarro.modelo}` : "leitor não configurado" },
      { id: "estudos", href: "#/estudos", icone: "e:estudos", nome: "Estudos", linha: `${tps.filter((x) => x.html).length} de ${tps.length} tópicos prontos` },
      { id: "pecas", href: "#/pecas", icone: "e:pecas", nome: "Peças", linha: "códigos e catálogo" },
      { id: "scanner", icone: "e:sensor", nome: "Scanner", linha: "em breve", breve: true },
      { id: "projetos", icone: "e:modulo", nome: "Projetos", linha: "ESP32 · em breve", breve: true },
    ];
    tela.innerHTML = `
      <div id="inicio-alertas" class="inicio-alertas" aria-live="polite"></div>
      <h1 class="so-leitor">Início</h1>
      <nav class="modulos" aria-label="Áreas do PITBOX">${MODULOS.map((m) => m.breve
        ? `<div class="modulo breve" aria-disabled="true"><span class="modulo-ic">${ic(m.icone)}</span><b>${esc(m.nome)}</b><small>${esc(m.linha)}</small></div>`
        : `<a class="modulo" href="${m.href}" data-modulo="${m.id}"><span class="modulo-ic">${ic(m.icone)}</span><b>${esc(m.nome)}</b><small>${esc(m.linha)}</small></a>`).join("")}
      </nav>`;
    // a situação dos carros: alerta no topo e a linha do módulo Garagem
    const sits = await Promise.all(CARROS.map((c) => situacaoCarro(c).then((x) => ({ c, ...x })).catch(() => ({ c, estado: "SEM REGISTRO" }))));
    if (!document.body.contains($("#inicio-alertas"))) return;
    const conta = (e) => sits.filter((x) => x.estado === e).length;
    const venc = conta("VENCIDO"), breve = conta("EM BREVE"), ok = conta("OK");
    const linha = $('[data-modulo="garagem"] small');
    if (linha) linha.innerHTML = [venc ? `<span class="t-vermelho">${venc} vencido${venc > 1 ? "s" : ""}</span>` : "", breve ? `${breve} vence logo` : "", ok ? `${ok} em dia` : ""].filter(Boolean).join(" · ") || esc(linha.textContent);
    $("#inicio-alertas").innerHTML = sits.filter((x) => x.estado === "VENCIDO" || x.estado === "EM BREVE").map((x) => `
      <a class="alerta-carro ${classeEstado(x.estado)}" href="#/carro/${x.c.id}/manutencoes">
        ${placaHtml(x.c, "pequena")}
        <span class="alerta-txt"><b>${esc(x.c.modelo)}</b><small>${esc(x.oleo ? x.oleo.texto : "")}</small></span>
        ${seloEstado(x.estado)}
      </a>`).join("");
  }

  /** Garagem: um bloco de documento por carro (placa, troca de óleo com selo, KM, gastos). */
  async function telaGaragem() {
    document.body.classList.remove("na-ficha");
    $("#topo-titulo").textContent = "Garagem";
    tela.innerHTML = `
      <h1 class="titulo-tela">Garagem</h1>
      <p class="subtitulo" id="garagem-resumo">${CARROS.length ? `${CARROS.length} ${CARROS.length === 1 ? "carro" : "carros"} · dados direto das suas planilhas e do Drive` : "Comece adicionando o seu primeiro carro: o PITBOX monta a pasta e a planilha no seu Drive."}</p>
      <div class="garagem">${CARROS.map((c) => `
        <div class="doc-carro" data-carro="${c.id}">
          <a class="doc-cab" href="#/carro/${c.id}/ficha">
            ${placaHtml(c)}
            <span class="doc-nome">${logoMarca(c, "logo")}<b>${esc(c.modelo)}</b><small>${[c.versao, c.cor, c.ano].filter(Boolean).map(esc).join(" · ")}</small></span>
          </a>
          <button class="cartao-config" type="button" data-acao="config-carro" data-carro="${c.id}" aria-label="Configurações do ${esc(c.modelo)}: dados, KM e foto de capa" title="Configurações: dados, KM e foto de capa">${ic("cog")}</button>
          <a class="doc-campos" href="#/carro/${c.id}/manutencoes" data-campos="${c.id}">
            ${c.planilha ? `<span class="campo-doc largo"><span class="rot">Troca de óleo</span><span class="val esqueleto-txt">…</span></span>
              <span class="campo-doc"><span class="rot">KM atual</span><span class="val">…</span></span>
              <span class="campo-doc"><span class="rot">Gastos ${new Date().getFullYear()}</span><span class="val">…</span></span>`
              : `<span class="campo-doc largo"><span class="rot">Situação</span><span class="val pequeno">Sem planilha ainda: monte a estrutura para ver a situação</span>${seloEstado("SEM PLANILHA")}</span>`}
          </a>
        </div>`).join("")}
        <button class="cartao-novo" type="button" data-acao="novo-carro">${ic("plus")}<b>Adicionar carro</b><span>monta a pasta e a planilha no Drive, no padrão do PITBOX</span></button>
      </div>`;
    const estados = [];
    await Promise.all(CARROS.filter((x) => x.planilha).map(async (c) => {
      const s = await situacaoCarro(c).catch(() => null);
      const el = tela.querySelector(`[data-campos="${c.id}"]`);
      if (!el || !s) return;
      estados.push(s.estado);
      const km = s.km && s.km.km ? `${s.km.km.toLocaleString("pt-BR")} km` : "—";
      // o selo já diz o estado; o campo mostra só o prazo ("venceu em 08/08/2026", "até 09/02/2027")
      const oleoTxt = s.oleo ? s.oleo.texto.replace(/^Óleo:\s*/, "").replace(/^(vencido|em dia|vence logo) · /, "") : "registre a última troca";
      el.closest(".doc-carro").classList.toggle("urgente", s.estado === "VENCIDO");
      el.innerHTML = `
        <span class="campo-doc largo"><span class="rot">Troca de óleo</span><span class="val ${classeEstado(s.estado)}">${esc(oleoTxt)}</span>${seloEstado(s.estado)}</span>
        <span class="campo-doc"><span class="rot">KM atual</span><span class="val">${km}</span></span>
        <span class="campo-doc"><span class="rot">Gastos ${s.rm ? s.rm.atual : new Date().getFullYear()}</span><span class="val">${s.rm ? brl0.format(s.rm.doAno + (s.re ? s.re.doAno : 0)) : "—"}</span></span>`;
    }));
    const r = $("#garagem-resumo");
    if (r && estados.length) {
      const n = (e) => estados.filter((x) => x === e).length;
      r.innerHTML = [n("VENCIDO") ? `<b class="t-vermelho">${n("VENCIDO")} vencido${n("VENCIDO") > 1 ? "s" : ""}</b>` : "", n("EM BREVE") ? `${n("EM BREVE")} vence logo` : "", n("OK") ? `${n("OK")} em dia` : "",
        CARROS.filter((x) => !x.planilha).length ? `${CARROS.filter((x) => !x.planilha).length} sem planilha` : ""].filter(Boolean).join(" · ");
    }
  }

  const classeEstado = (estado) => ({ VENCIDO: "vermelho", "EM BREVE": "amarelo", OK: "verde" }[estado] || "neutro");
  async function carregarHistorico(c, forcar) {
    if (!forcar && manutCache[c.id]) return manutCache[c.id];
    return (manutCache[c.id] = await Manutencoes.ler(c));
  }

  // ---------------------------------------------------------------- ficha do carro (moldura com herói e abas)
  async function telaCarro(id, aba, sub) {
    const c = CARROS.find((x) => x.id === id);
    if (!c) { location.hash = "#/"; return; }
    document.body.classList.add("na-ficha");
    $("#topo-titulo").textContent = `${c.marca_nome} ${c.modelo}`;
    const jaAberto = tela.dataset.carro === id;
    if (!jaAberto) {
      tela.innerHTML = `
        <section class="heroi">
          <img class="foto" ${c.capa ? `src="${Ponte.miniatura(c.capa, 1600)}" data-foto="${esc(c.capa)}"` : ""} alt="">
          <span class="estudio-aviso" hidden>${ic("e:estudos")} Tratando a foto…</span>
          ${logoMarca(c, "heroi-marca", true)}
          <button class="heroi-config" type="button" data-acao="config-carro" data-carro="${c.id}" aria-label="Configurações do carro: dados, KM e foto de capa" title="Configurações do carro: dados, KM e foto de capa">${ic("cog")}</button>
          <div class="heroi-conteudo">
            <div class="heroi-id">
              ${placaHtml(c)}
              <div class="heroi-nome">
                ${logoMarca(c, "logo")}
                <h1>${esc(c.modelo)}</h1>
                <div class="versao">${esc(c.marca_nome)} · ${esc(c.versao)}</div>
              </div>
            </div>
            <div class="chips">
              <span class="chip">${ic("c:calendario")} ${esc(c.ano)}</span>
              <span class="chip">${ic("c:paleta")} ${esc(c.cor)}</span>
            </div>
          </div>
        </section>
        <nav class="abas" aria-label="Seções do carro">${ABAS.map(([k, nome, i]) => `<a class="aba" href="#/carro/${id}/${k}" data-aba="${k}">${ic(i)} ${nome}</a>`).join("")}</nav>
        <div id="conteudo-aba"></div>`;
      tela.dataset.carro = id;
      tela.querySelector(".heroi .foto").addEventListener("load", (e) => tratarCapa(e.target));
      if (!c.capa) capaReserva(c);
    }
    tela.querySelectorAll(".aba").forEach((a) => a.setAttribute("aria-current", a.dataset.aba === aba ? "page" : "false"));
    const alvo = $("#conteudo-aba");
    alvo.classList.remove("entrando"); void alvo.offsetWidth; alvo.classList.add("entrando");
    if (aba === "manutencoes" || aba === "gastos") {   // Manutenções tem duas subabas: gastos/histórico e catálogo de peças
      const cat = sub === "catalogo";
      alvo.innerHTML = `
        <nav class="subabas" aria-label="Seções de Manutenções">
          <a href="#/carro/${id}/manutencoes" aria-current="${cat ? "false" : "page"}">${ic("chart-bar")} Gastos e histórico</a>
          <a href="#/carro/${id}/manutencoes/catalogo" aria-current="${cat ? "page" : "false"}">${ic("box")} Catálogo de peças</a>
        </nav>
        <div id="sub-aba"></div>`;
      await (cat ? abaCatalogo : abaGastos)(c, $("#sub-aba"));
      return;
    }
    const fn = { ficha: abaFicha, fotos: abaFotos, eventos: abaEventos, arquivos: abaArquivos }[aba] || abaFicha;
    await fn(c, alvo);
  }

  /** Deixa qualquer foto de capa parecida com as outras: mede o brilho (luminância Rec. 709) e a saturação médios numa
      cópia de 48×48 px e ajusta com filtros CSS até um alvo comum (limitado, para não estragar fotos extremas). O tom
      azul e a vinheta iguais para todos vêm do CSS (.heroi::before). Sem acesso aos pixels, fica só um ajuste leve. */
  function normalizarFoto(img) {
    const lim = (v, a, b) => Math.min(b, Math.max(a, v));
    try {
      const cv = Object.assign(document.createElement("canvas"), { width: 48, height: 48 });
      const g = cv.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0, 48, 48);
      const d = g.getImageData(0, 0, 48, 48).data;
      let lum = 0, sat = 0;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i] / 255, gr = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gr, b), mn = Math.min(r, gr, b);
        lum += .2126 * r + .7152 * gr + .0722 * b;
        sat += mx ? (mx - mn) / mx : 0;
      }
      const n = d.length / 4;
      const brilho = lim(.46 / Math.max(lum / n, .05), .75, 1.45), saturacao = lim(.3 / Math.max(sat / n, .02), .55, 1.2);
      img.style.filter = `brightness(${brilho.toFixed(2)}) saturate(${saturacao.toFixed(2)}) contrast(1.06)`;
    } catch (e) { img.style.filter = "contrast(1.05) saturate(.9)"; }
  }

  /** Capa tratada (js/tratamento.js): mostra a foto com o filtro CSS leve na hora e, no aparelho, corrige cor, níveis e
      brilho (glfx) e aplica a LUT da casa; quando fica pronta (ou já estava guardada), troca. Sem WebGL, fica o CSS. */
  async function tratarCapa(img) {
    if (img.dataset.tratada === "1") return;
    normalizarFoto(img);
    if (typeof Tratamento === "undefined") return;
    const heroi = img.closest(".heroi"), chave = img.dataset.foto;
    if (!heroi || !chave) return;
    const aviso = heroi.querySelector(".estudio-aviso");
    const lento = setTimeout(() => { if (aviso) aviso.hidden = false; }, 350);   // guardada no aparelho: troca sem aviso
    const url = await Tratamento.capa(chave, img);
    clearTimeout(lento);
    if (aviso) aviso.hidden = true;
    if (!url || !img.isConnected || img.dataset.foto !== chave) return;
    img.dataset.tratada = "1";
    img.style.filter = "";
    heroi.classList.add("tratada");
    img.src = url;
  }

  /** Capa de carro sem foto definida (carro novo): usa a primeira foto da pasta Fotos; sem foto, fica a capa grafite
      com a marca d'água da marca. O filtro (duotone) e o HUD valem igual para qualquer carro. */
  async function capaReserva(c) {
    const heroi = tela.querySelector(".heroi");
    heroi.classList.add("sem-foto");
    try {
      const albuns = await Dados.fotos(c);
      const foto = albuns.flatMap((a) => a.itens).find((f) => f.mimeType.startsWith("image/"));
      if (foto && tela.dataset.carro === c.id) {
        const img = heroi.querySelector(".foto");
        img.dataset.foto = foto.id;
        img.src = Ponte.miniatura(foto.id, 1600);
        heroi.classList.remove("sem-foto");
      }
    } catch (e) { /* fica a capa grafite */ }
  }

  // Ícone de cada item da ficha (pelo rótulo, sem acento/caixa) e cor/ícone de cada grupo
  const ICONE_FICHA = {
    "ano": "c:calendario", "ano fab./modelo": "c:calendario", "placa": "c:placa", "cor": "c:paleta", "carroceria": "c:carro",
    "versao": "c:versao", "origem": "c:origem", "na garagem desde": "c:garagem", "motor": "c:motor", "cilindrada": "c:pistao",
    "potencia": "c:potencia", "torque": "c:torque", "alimentacao": "c:gota", "combustivel": "c:bomba", "cambio": "c:cambio",
    "0–100 km/h": "c:cronometro", "velocidade maxima": "c:velocimetro", "porta-malas": "c:mala", "tanque": "c:bomba",
    "consumo": "c:consumo", "oleo do motor": "c:oleo", "pneus": "c:pneu", "km": "c:medidor"
  };
  const GRUPO_FICHA = [[/identifica/i, "c:carro", "azul"], [/motor|mec/i, "c:motor", "laranja"], [/desempenho|capacidade/i, "c:medidor", "verde"]];
  const semAcento = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

  function abaFicha(c, alvo) {
    // Placa, cor e ano da ficha seguem o cadastro (o que se salva nas configurações do carro)
    const doCadastro = { "Placa": c.placa, "Cor": c.cor, "Ano": c.ano, "Ano fab./modelo": c.ano };
    c.ficha.forEach((g) => g.itens.forEach((d) => { if (doCadastro[d.rotulo]) d.valor = doCadastro[d.rotulo]; }));
    alvo.innerHTML = c.ficha.map((g) => {
      const [, icG, tom] = GRUPO_FICHA.find(([re]) => re.test(g.grupo)) || [null, "info-circle", "neutro"];
      return `
      <div class="secao-titulo secao-ficha ${tom}"><span class="secao-ic">${ic(icG)}</span>${esc(g.grupo)}</div>
      <div class="grade-ficha">${g.itens.map((d) => `
        <div class="dado dado-ic ${tom}">
          <span class="dado-icone">${ic(ICONE_FICHA[semAcento(d.rotulo)] || d.icone || icG)}</span>
          <div class="dado-texto">
            <div class="rotulo">${esc(d.rotulo)}</div>
            <div class="valor">${esc(d.valor)}</div>
            ${d.obs ? `<div class="obs">${esc(d.obs)}</div>` : ""}
          </div>
        </div>`).join("")}
      </div>`;
    }).join("") +
      `<div class="acoes-linha">
         ${c.planilha ? `<a class="btn" href="https://docs.google.com/spreadsheets/d/${c.planilha.original}/edit" data-fora>${ic("file-edit")} Editar a ficha na planilha</a>` : ""}
       </div>
       <div class="fontes">${c.fontes && c.fontes.length ? "Fontes da ficha técnica:" : ""} ${(c.fontes || []).map((f) => `<a href="${esc(f.url)}" data-fora>${esc(f.nome)}</a>`).join("")}
</div>`;
  }

  /** Aba Manutenções: Manutenção e Estética e Extras (as duas abas de gastos da planilha) + histórico detalhado. */
  async function abaGastos(c, alvo, forcar) {
    if (!c.planilha) {
      alvo.innerHTML = `<div class="vazio">${ic("chart-bar")}O ${esc(c.modelo)} ainda não tem planilha de gastos.<br>Monte a estrutura dele com o construtor (<code>ferramentas/construtor.py</code>) e cadastre o ID em <code>app/www/dados/carros.json</code>.</div>`;
      return;
    }
    if (!gastosCache[c.id]) alvo.innerHTML = `<div class="kpis">${'<div class="kpi esqueleto" style="height:96px"></div>'.repeat(3)}</div><div class="bloco esqueleto" style="height:240px"></div>`;
    let p;
    try { p = await carregarGastos(c, forcar); } catch (e) { alvo.innerHTML = `<div class="vazio">${ic("exclamation-triangle")}Não consegui ler a planilha: ${esc(e.message)}</div>`; return; }
    if (!p || !p.manutencao) { alvo.innerHTML = `<div class="vazio">${ic("exclamation-triangle")}A planilha não tem a aba Manutenção.</div>`; return; }
    const rm = Gastos.resumo(p.manutencao), re = p.estetica ? Gastos.resumo(p.estetica) : { total: 0, anos: [], doAno: 0 };
    const cfg = await Ponte.config();
    const anos = p.manutencao.anos.filter((a) => a.itens.length || a.ano <= rm.atual);
    const max = Math.max(1, ...anos.map((a) => a.total));
    const listaAnos = (anosCat, vazioTxt) => [...anosCat].filter((a) => a.itens.length || a.ano <= rm.atual).reverse().map((a, i) => `
        <details class="ano-grupo" ${i === 0 && a.itens.length ? "open" : ""}>
          <summary><span class="ano">${a.ano}</span><span class="qtd">${a.itens.length} ${a.itens.length === 1 ? "item" : "itens"}</span><span class="total">${brl.format(a.total)}</span><span class="seta">${ic("arrow-right")}</span></summary>
          ${a.itens.length ? `<ul class="itens">${[...a.itens].sort((x, y) => y.valor - x.valor).map((it) => `
            <li><span class="desc">${esc(it.desc)}<span class="barrinha" style="width:${Math.max(2, (it.valor / Math.max(1, a.total)) * 100)}%"></span></span><span class="val">${brl.format(it.valor)}</span></li>`).join("")}</ul>`
            : `<div class="vazio" style="margin:0 16px 16px">${vazioTxt} ${a.ano}.</div>`}
        </details>`).join("");
    alvo.innerHTML = `
      <div class="kpis">
        <div class="kpi destaque"><div class="rotulo">Manutenção</div><div class="valor">${brl0.format(rm.total)}</div><div class="sub">${rm.itens} itens · ${brl0.format(rm.doAno)} em ${rm.atual}</div></div>
        <div class="kpi"><div class="rotulo">Estética e extras</div><div class="valor">${brl0.format(re.total)}</div><div class="sub">estacionamento, limpeza, acessórios</div></div>
        <div class="kpi"><div class="rotulo">Total de gastos</div><div class="valor">${brl0.format(rm.total + re.total)}</div><div class="sub">média de manutenção: ${brl0.format(rm.media)}/ano</div></div>
      </div>
      <div class="bloco grafico">
        <div class="grafico-titulo"><b>Manutenção por ano</b><span>passe o dedo ou o mouse nas barras</span></div>
        <div class="barras" role="img" aria-label="Manutenção por ano: ${anos.map((a) => `${a.ano} ${brl0.format(a.total)}`).join(", ")}">
          ${anos.map((a, i) => `<div class="barra-col" tabindex="0" data-ano="${a.ano}" data-total="${a.total}" data-qtd="${a.itens.length}">
             ${a.total === max ? `<span class="rot-valor">${brl0.format(a.total)}</span>` : ""}
             <div class="barra" style="height:${Math.max(1, (a.total / max) * 100)}%;animation-delay:${i * 70}ms"></div></div>`).join("")}
        </div>
        <div class="eixo">${anos.map((a) => `<span>${a.ano}</span>`).join("")}</div>
      </div>
      <div class="acoes-linha acoes-grade">
        <button class="btn primario" type="button" data-acao="nova-manutencao">${ic("plus")} Nova manutenção${cfg.gravacao === "copia" ? " (cópia)" : ""}</button>
        <button class="btn" type="button" data-acao="novo-estetica">${ic("plus")} Gasto de estética/extras</button>
        ${cfg.latex ? `<button class="btn" type="button" id="baixar-pdf">${ic("file-pdf")} Baixar PDF do histórico</button>` : ""}
        <a class="btn" href="https://docs.google.com/spreadsheets/d/${c.planilha.original}/edit" data-fora>${ic("external-link")} Abrir a planilha</a>
      </div>
      <div class="secao-titulo">Próximas manutenções</div>
      <div id="lembretes"><div class="bloco esqueleto" style="height:120px"></div></div>
      <div class="secao-titulo">Histórico de manutenções</div>
      <div id="linha-tempo"><div class="bloco esqueleto" style="height:90px"></div></div>
      <div class="secao-titulo">Manutenção por ano</div>
      ${listaAnos(p.manutencao.anos, "Nenhuma manutenção em")}
      <div class="secao-titulo">Estética e extras por ano</div>
      ${p.estetica ? listaAnos(p.estetica.anos, "Nenhum gasto de estética e extras em") : `<div class="vazio">A planilha não tem a aba Estética e Extras.</div>`}`;
    ligarDicas(alvo.querySelector(".grafico"));
    linhaDoTempo(c, alvo.querySelector("#linha-tempo"), forcar);
    desenharLembretes(c, alvo.querySelector("#lembretes"), cfg, forcar);
    const pdf = alvo.querySelector("#baixar-pdf");
    if (pdf) pdf.onclick = () => baixarPdfHistorico(c, pdf);
  }

  /** PDF do histórico: manda os dados da tela para a ponte do PC, que monta um LaTeX e gera o PDF (pc/relatorio.py). */
  async function baixarPdfHistorico(c, botao) {
    botao.disabled = true;
    botao.classList.add("girando");
    try {
      const hist = await carregarHistorico(c);
      const lembretes = Lembretes.calcular(c, hist).map((s) => ({
        nome: s.item.nome, estado: s.ultimo ? s.estado : "SEM REGISTRO",
        ultima: s.ultimo ? [s.ultimo.data.split("-").reverse().join("/"), s.ultimo.km ? `${Number(s.ultimo.km).toLocaleString("pt-BR")} km` : ""].filter(Boolean).join(" · ") : "",
        proxima: s.ultimo ? Lembretes.textoFalta(s) : "",
        intervalo: [s.item.km ? `${(s.item.km / 1000).toLocaleString("pt-BR")} mil km` : "", s.item.meses ? `${s.item.meses} meses` : ""].filter(Boolean).join(" ou "),
      }));
      const { km, em } = Lembretes.kmAtual(c, hist);
      const corpo = {
        carro: { marca: c.marca_nome, modelo: c.modelo, versao: c.versao, ano: c.ano, cor: c.cor, placa: c.placa, km: km || "", km_em: em || "" },
        lembretes,
        manutencoes: hist.map((m) => ({ data: m.data, km: m.km, servico: m.servico, pecas: m.pecas, valor: m.valor, oficina: m.oficina, obs: m.obs, notas: m.notas, pasta: m.pasta, codigos: m.codigos })),
      };
      const r = await Carga.durante("Gerando o PDF com LaTeX…", () => fetch("/ponte/relatorio", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) }));
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).erro || `Erro ${r.status} ao gerar o PDF.`);
      const url = URL.createObjectURL(await r.blob());
      const a = Object.assign(document.createElement("a"), { href: url, download: `${new Date().toISOString().slice(0, 10)}_${Dados.slug(c.modelo)}_historico-de-manutencoes.pdf` });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      toast("PDF do histórico gerado.", "verde");
    } catch (e) { toast(e.message, "vermelho", 8000); }
    finally { botao.disabled = false; botao.classList.remove("girando"); }
  }

  /** Subaba Catálogo de peças (Manutenções): as peças separadas por sistema (Motor, Câmbio, Suspensão, Freios…).
      Junta a aba "Catálogo de peças" da planilha (o que se cadastra aqui) + dados/pecas-catalogo.json (notas fiscais)
      + os códigos do histórico (coluna L). Busca, filtro por sistema, "copiar código" e "Adicionar peça". */
  let catalogoJson = null;
  async function abaCatalogo(c, alvo, forcar) {
    if (!c.planilha) {
      alvo.innerHTML = `<div class="vazio">${ic("box")}O ${esc(c.modelo)} ainda não tem planilha: o catálogo fica numa aba dela.</div>`;
      return;
    }
    alvo.innerHTML = `<div class="bloco esqueleto" style="height:260px"></div>`;
    if (Ponte.web) catalogoJson = catalogoJson || {};      // o catálogo das notas é do dono do PC; no site, só a planilha
    try { catalogoJson = catalogoJson || await (await fetch("dados/pecas-catalogo.json")).json(); } catch (e) { catalogoJson = {}; }
    let lista = [];
    try { lista = await Catalogo.ler(c); } catch (e) { toast(`Não consegui ler a aba ${Catalogo.ABA}: ${e.message}`, "amarelo", 6000); }
    const chave = (p) => Dados.slug(p.codigo || p.peca);
    const ja = new Set(lista.map(chave));
    const juntar = (p) => { const k = chave(p); if (k && !ja.has(k)) { ja.add(k); lista.push(p); } };
    (catalogoJson[c.id] || []).forEach((p) => juntar({ ...p, sistema: Catalogo.sistemaDe(p.grupo || p.peca, "Outras"), origem: "nota" }));
    try {
      (await carregarHistorico(c, forcar)).forEach((m) => m.codigos.forEach((k) => {
        if (k.codigo) juntar({ peca: k.peca || m.servico, codigo: k.codigo, fabricante: k.fabricante || "", data: m.data, valor: k.valor || null, sistema: Catalogo.sistemaDe(`${k.peca} ${m.servico}`, "Outras"), origem: "historico" });
      }));
    } catch (e) { /* segue sem o histórico */ }
    const ordem = (s) => { const i = Catalogo.NOMES.indexOf(s); return i < 0 ? 99 : i; };
    const sistemas = [...new Set(lista.map((p) => p.sistema))].sort((a, b) => ordem(a) - ordem(b) || a.localeCompare(b));
    const ORIGEM = { historico: "do histórico" };
    const detalhe = (p) => {
      const t = [p.ref ? `equivale a ${p.ref}` : "", p.obs, ORIGEM[p.origem]].filter(Boolean).join(" · ");
      return t ? `<small>${esc(t)}</small>` : "";
    };
    alvo.innerHTML = `
      <div class="bloco catalogo">
        <div class="catalogo-topo">
          <div class="busca"><span>${ic("search")}</span><input type="search" placeholder="Buscar nome técnico, código ou fabricante" autocomplete="off"></div>
          <button class="btn primario" type="button" data-sistema="">${ic("plus")} Adicionar peça</button>
        </div>
        ${lista.length ? `<div class="filtro-sistemas" role="group" aria-label="Filtrar por sistema">
          <button type="button" data-filtro="" aria-pressed="true">Todos <span>${lista.length}</span></button>
          ${sistemas.map((s) => `<button type="button" data-filtro="${esc(s)}" aria-pressed="false">${ic(Catalogo.iconeDe(s))} ${esc(s)} <span>${lista.filter((p) => p.sistema === s).length}</span></button>`).join("")}
        </div>` : ""}
        <div class="catalogo-lista"></div>
      </div>`;
    const caixa = alvo.querySelector(".catalogo-lista");
    let filtroSistema = "";
    const desenhar = () => {
      const texto = alvo.querySelector("input[type=search]").value;
      const f = Dados.slug(texto);
      const achadas = lista.filter((p) => (!filtroSistema || p.sistema === filtroSistema)
        && (!f || Dados.slug([p.peca, p.codigo, p.ref, p.fabricante, p.obs, p.sistema].join(" ")).includes(f)));
      if (!lista.length) {
        caixa.innerHTML = `<div class="vazio">${ic("box")}Nenhuma peça no catálogo do ${esc(c.modelo)} ainda.<br>Use <b>Adicionar peça</b> para cadastrar o nome técnico e o código / número de série.</div>`;
        return;
      }
      caixa.innerHTML = !achadas.length ? `<div class="vazio">Nada encontrado${texto ? ` para "${esc(texto)}"` : ""}.</div>` : sistemas.filter((s) => achadas.some((p) => p.sistema === s)).map((s) => `
        <div class="catalogo-grupo"><span>${ic(Catalogo.iconeDe(s))} ${esc(s)}</span>
          ${Catalogo.NOMES.includes(s) ? `<button class="btn-icone" type="button" data-sistema="${esc(s)}" aria-label="Adicionar peça em ${esc(s)}" title="Adicionar peça em ${esc(s)}">${ic("plus")}</button>` : ""}</div>
        <table class="tabela-pecas"><tbody>${achadas.filter((p) => p.sistema === s).sort((a, b) => a.peca.localeCompare(b.peca, "pt-BR")).map((p) => `
          <tr>
            <td class="tp-peca"><b>${esc(p.peca)}</b>${detalhe(p)}</td>
            <td class="tp-cod">${p.codigo ? `<button class="codigo-copiar" type="button" data-copiar="${esc(p.codigo)}" title="Copiar código">${esc(p.codigo)}${ic("copy")}</button>` : `<span class="sem-codigo">sem código</span>`}</td>
            <td class="tp-fab">${esc(p.fabricante || "")}</td>
            <td class="tp-data">${p.data ? esc(String(p.data).split("-").reverse().join("/")) : ""}</td>
            <td class="tp-val">${p.valor ? brl.format(p.valor) : ""}</td>
          </tr>`).join("")}</tbody></table>`).join("");
    };
    desenhar();
    alvo.querySelector("input[type=search]").oninput = desenhar;
    alvo.querySelectorAll("[data-filtro]").forEach((b) => b.onclick = () => {
      filtroSistema = b.dataset.filtro;
      alvo.querySelectorAll("[data-filtro]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      desenhar();
    });
    alvo.onclick = async (e) => {
      const cop = e.target.closest("[data-copiar]");
      if (cop) {
        try { await navigator.clipboard.writeText(cop.dataset.copiar); toast(`Código ${cop.dataset.copiar} copiado.`, "verde"); }
        catch (erro) { toast(cop.dataset.copiar); }
        return;
      }
      const add = e.target.closest("[data-sistema]");
      if (add) painelNovaPeca(c, add.dataset.sistema || filtroSistema);
    };
  }

  /** Adicionar peça ao catálogo (só com a chave ligada): sistema, nome técnico, código / nº de série… */
  async function painelNovaPeca(c, sistema) {
    const cfg = await Ponte.config();
    if (cfg.gravacao === "desligada") {
      abrirPainel(`<h2>${ic("box")} Adicionar peça</h2>
        <div class="aviso amarelo">${ic("lock")}<span>A gravação está <b>desligada</b> (só consulta). Ela é ligada por quem tem o app: no PC, em <code>dados/config.json</code> (<code>"gravacao": "original"</code>, ou <code>"copia"</code> para ensaiar numa cópia); no celular, ao gerar o APK.</span></div>`);
      return;
    }
    const painel = abrirPainel(`
      <h2>${ic("box")} Adicionar peça ao catálogo</h2>
      <div class="aviso ${cfg.gravacao === "copia" ? "amarelo" : "azul"}">${ic("info-circle")}<span>Grava numa linha nova da aba <b>${Catalogo.ABA}</b> da planilha ${cfg.gravacao === "copia" ? "<b>CÓPIA</b> (ensaio)" : "original"} do ${esc(c.modelo)}. Nada é apagado; antes de gravar o app guarda um backup.</span></div>
      <form id="form-peca">
        <div class="campo"><label for="p-sistema">Sistema</label>
          <select id="p-sistema" required>${Catalogo.NOMES.map((n) => `<option ${n === sistema ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></div>
        <div class="campo"><label for="p-peca">Nome técnico</label><input id="p-peca" maxlength="120" required placeholder="Ex.: Pastilha de freio dianteira"></div>
        <div class="campos-2">
          <div class="campo"><label for="p-codigo">Código / nº de série</label><input id="p-codigo" maxlength="60" required autocomplete="off" spellcheck="false" placeholder="Ex.: 93333050"></div>
          <div class="campo"><label for="p-fab">Fabricante</label><input id="p-fab" maxlength="60" placeholder="Ex.: Bosch, GM, Cofap"></div>
        </div>
        <div class="campo"><label for="p-ref">Equivalente (outra referência, opcional)</label><input id="p-ref" maxlength="120" placeholder="Ex.: original GM 93259380"></div>
        <div class="campo"><label for="p-obs">Observações (opcional)</label><input id="p-obs" maxlength="300" placeholder="Ex.: lado do motorista; medida 256 mm"></div>
        <div class="acoes-linha"><button class="btn primario" type="submit">${ic("check")} Gravar peça</button><button class="btn" type="button" data-acao="fechar-painel">Cancelar</button></div>
      </form>`);
    painel.querySelector("#p-peca").focus();
    painel.querySelector("#form-peca").onsubmit = async (e) => {
      e.preventDefault();
      const botao = painel.querySelector("button[type=submit]");
      const v = (id) => painel.querySelector(id).value;
      const dados = { sistema: v("#p-sistema"), peca: v("#p-peca"), codigo: v("#p-codigo"), fabricante: v("#p-fab"), ref: v("#p-ref"), obs: v("#p-obs") };
      botao.disabled = true;
      try {
        const r = await Carga.durante("Gravando a peça no catálogo…", () => Catalogo.registrar(c, dados));
        toast(r.mensagem, r.ok ? "verde" : "amarelo", 6000);
        fecharPainel();
        const alvo = $("#sub-aba");
        if (alvo && tela.dataset.carro === c.id) abaCatalogo(c, alvo, true);
      } catch (erro) {
        toast(erro.message, erro instanceof Gastos.TravaDeGravacao ? "amarelo" : "vermelho", 7000);
        botao.disabled = false;
      }
    };
  }

  /** Próximas manutenções (Lembretes): a troca de óleo e o resto do plano, pelo histórico + KM atual. */
  async function desenharLembretes(c, el, cfg, forcar) {
    let hist;
    try { hist = await carregarHistorico(c, forcar); } catch (e) { el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
    const { km, em } = Lembretes.kmAtual(c, hist);
    const sit = Lembretes.calcular(c, hist);
    const antigo = em && (Date.now() - new Date(em + "T00:00:00")) / 864e5 > 30;
    el.innerHTML = `
      <div class="bloco lembretes">
        <div class="lembretes-topo">
          <div><span class="rotulo">KM atual</span><b>${km ? `${km.toLocaleString("pt-BR")} km` : "não informado"}</b>
            <small>${km ? (em ? `lido em ${em.split("-").reverse().join("/")}${antigo ? " · atualize para os lembretes ficarem certos" : ""}` : "maior KM do histórico") : "sem KM, os lembretes valem só pela data"}</small></div>
          <div class="acoes-linha" style="margin:0">
            <button class="btn" type="button" data-acao="config-carro" data-carro="${c.id}" data-foco="km">${ic("pencil")} Atualizar KM</button>
            ${cfg.obd === c.id ? `<button class="btn" type="button" id="ler-obd">${ic("microchip")} Ler do OBD2</button>` : ""}
          </div>
        </div>
        <ul class="lembretes-lista">${sit.map((s) => `
          <li class="${classeEstado(s.estado)}">
            <span class="selo-estado ${classeEstado(s.estado)}">${s.estado}</span>
            <span class="txt"><b>${esc(s.item.nome)}</b><small>${s.ultimo ? `última: ${s.ultimo.data.split("-").reverse().join("/")}${s.ultimo.km ? ` · ${Number(s.ultimo.km).toLocaleString("pt-BR")} km` : ""} · próxima ${esc(Lembretes.textoFalta(s))}` : "nenhum registro no histórico"}${s.item.nota ? ` · ${esc(s.item.nota)}` : ""}</small></span>
            <span class="intervalo">${[s.item.km ? `${(s.item.km / 1000).toLocaleString("pt-BR")} mil km` : "", s.item.meses ? `${s.item.meses} meses` : ""].filter(Boolean).join(" ou ")}</span>
          </li>`).join("")}</ul>
        <p class="lembretes-nota">Vence pelo KM ou pela data, o que vier primeiro (como nos manuais). Calculado pelo <b>Histórico de manutenções</b>: registre cada serviço com a data e o KM.</p>
      </div>`;
    const obd = el.querySelector("#ler-obd");
    if (obd) obd.onclick = () => lerKmObd(c, true);
  }

  /** Lê o KM pelo adaptador OBD2 (só no PC; dados/config.json → obd) e grava no cadastro se for maior. */
  async function lerKmObd(c, interativo) {
    if (Ponte.nativo || Ponte.web) return;
    if (interativo) toast("Lendo o OBD2…", "azul", 20000);
    let r;
    try { r = await (await fetch("/ponte/obd")).json(); } catch (e) { r = { ok: false, erro: e.message }; }
    if (r.ok && r.precisa_calibrar) {
      if (!interativo) return;
      const km = prompt("Este carro não informa o hodômetro pelo OBD2: o PITBOX conta os km pelo contador do OBD2 a partir do KM do painel.\nDigite o KM do painel agora:", c.km || "");
      if (!km || !/^\d+$/.test(km.replace(/\D/g, ""))) return;
      r = await (await fetch("/ponte/obd/calibrar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ km: +km.replace(/\D/g, "") }) })).json();
    }
    if (!r.ok) { if (interativo) toast(r.erro, "amarelo", 7000); return; }
    if (r.km > (+c.km || 0)) {
      try {
        const hojeIso = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
        await Cadastro.salvar(c, { Km: String(r.km), "Km em": hojeIso });
        toast(`KM do ${c.modelo} atualizado pelo OBD2: ${r.km.toLocaleString("pt-BR")} km.`, "verde");
        if (tela.dataset.carro === c.id && $("#lembretes")) desenharLembretes(c, $("#lembretes"), await Ponte.config());
      } catch (e) { if (interativo) toast(e.message, "vermelho", 7000); }
    } else if (interativo) toast(`OBD2: ${r.km.toLocaleString("pt-BR")} km (o cadastro já está igual ou maior).`);
  }

  async function linhaDoTempo(c, el, forcar) {
    let lista;
    try { lista = (!forcar && manutCache[c.id]) || (manutCache[c.id] = await Manutencoes.ler(c)); }
    catch (e) { el.innerHTML = `<div class="vazio">${ic("exclamation-triangle")}Não consegui ler o histórico de manutenções: ${esc(e.message)}</div>`; return; }
    if (!lista.length) {
      el.innerHTML = `<div class="vazio">${ic("wrench")}Nenhuma manutenção detalhada ainda.<br>Use <b>Nova manutenção</b> para registrar data, km, serviço, valor e fotos.</div>`;
      return;
    }
    const temConstrutor = (await Ponte.config()).construtor;
    el.innerHTML = `<ol class="tempo">${lista.map((m, i) => `
      <li class="evento">
        <div class="evento-data"><b>${m.data.slice(8, 10)}/${m.data.slice(5, 7)}</b><span>${m.data.slice(0, 4)}</span></div>
        <div class="evento-corpo bloco">
          <div class="evento-topo"><b>${esc(m.servico)}</b>${m.valor ? `<span class="val">${brl.format(m.valor)}</span>` : ""}</div>
          <div class="evento-info">${[m.km !== "" ? `${ic("bolt")} ${Number(m.km).toLocaleString("pt-BR")} km` : "", m.oficina ? `${ic("map-marker")} ${esc(m.oficina)}` : ""].filter(Boolean).join(" · ")}</div>
          ${m.pecas ? `<div class="evento-pecas">${esc(m.pecas)}</div>` : ""}
          ${m.obs ? `<div class="evento-obs">${esc(m.obs)}</div>` : ""}
          ${m.codigos.length ? `<div class="evento-codigos">${m.codigos.map((p) => `<span class="codigo" title="${esc([p.peca, p.fabricante].filter(Boolean).join(" · "))}">${ic("box")} <b>${esc(p.codigo)}</b>${p.peca ? ` ${esc(p.peca)}` : ""}</span>`).join("")}</div>` : ""}
          ${m.notas.length ? `<div class="evento-notas">${m.notas.map((id, k) => `<a class="nota" href="https://drive.google.com/file/d/${id}/view" data-fora>${ic("file-pdf")} Nota fiscal${m.notas.length > 1 ? ` ${k + 1}` : ""}</a>`).join("")}</div>` : ""}
          <div class="evento-fotos" data-evento="${i}"></div>
          <div class="evento-acoes">
          <button class="btn" type="button" data-nota="${i}">${ic("file-pdf")} ${m.notas.length ? "Mais uma nota" : "Adicionar nota fiscal"}</button>
          ${m.pasta ? (temConstrutor ? `<button class="btn" type="button" data-enviar="${esc(Manutencoes.idDaPasta(m.pasta))}" data-nome="${esc(m.servico)}">${ic("upload")} Enviar fotos</button>`
                                     : `<a class="btn" href="${esc(m.pasta)}" data-fora>${ic("upload")} Adicionar fotos (Drive)</a>`) : ""}
          </div>
        </div>
      </li>`).join("")}</ol>`;
    el.querySelectorAll("[data-nota]").forEach((b) => b.onclick = () => painelNota(c, lista[+b.dataset.nota], () => { delete manutCache[c.id]; linhaDoTempo(c, el, true); }));
    el.querySelectorAll("[data-enviar]").forEach((b) => b.onclick = () =>
      escolherEEnviar(b.dataset.enviar, Dados.slug(b.dataset.nome).slice(0, 40) || "manutencao", () => { delete manutCache[c.id]; linhaDoTempo(c, el, true); }));
    lista.forEach(async (m, i) => {
      const alvoFotos = el.querySelector(`[data-evento="${i}"]`);
      if (!m.fotos.length && !m.pasta) return;
      const fotos = await Manutencoes.fotosDe(m).catch(() => []);
      if (!fotos.length) return;
      alvoFotos.innerHTML = fotos.map((f, k) => `<button class="miniatura" type="button" data-k="${k}"><img src="${Ponte.miniatura(f.id, 300)}" alt="" loading="lazy" onload="__img(this)"></button>`).join("");
      alvoFotos.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => abrirLupa(fotos, +b.dataset.k, c));
    });
  }

  function ligarDicas(grafico) {
    if (!grafico) return;
    const dica = document.createElement("div");
    dica.className = "dica";
    dica.hidden = true;
    grafico.appendChild(dica);
    const mostrar = (col) => {
      grafico.querySelectorAll(".barra-col").forEach((b) => b.classList.toggle("ativa", b === col));
      const barra = col.querySelector(".barra");
      const gr = grafico.getBoundingClientRect(), br = barra.getBoundingClientRect();
      dica.innerHTML = `${col.dataset.ano}<b>${brl.format(+col.dataset.total)}</b>${col.dataset.qtd} itens`;
      dica.style.left = `${Math.min(Math.max(br.left - gr.left + br.width / 2, 70), gr.width - 70)}px`;
      dica.style.top = `${br.top - gr.top}px`;
      dica.hidden = false;
    };
    const esconder = () => { dica.hidden = true; grafico.querySelectorAll(".barra-col").forEach((b) => b.classList.remove("ativa")); };
    grafico.querySelectorAll(".barra-col").forEach((col) => {
      col.addEventListener("pointerenter", () => mostrar(col));
      col.addEventListener("pointerdown", () => mostrar(col));
      col.addEventListener("focus", () => mostrar(col));
      col.addEventListener("blur", esconder);
    });
    grafico.addEventListener("pointerleave", esconder);
  }

  async function abaFotos(c, alvo) {
    if (!fotosCache[c.id]) alvo.innerHTML = `<div class="galeria">${'<div class="miniatura esqueleto"></div>'.repeat(12)}</div>`;
    let albuns;
    try { albuns = fotosCache[c.id] || (fotosCache[c.id] = await Dados.fotos(c)); } catch (e) { alvo.innerHTML = `<div class="vazio">${ic("exclamation-triangle")}Não consegui ler as fotos: ${esc(e.message)}</div>`; return; }
    if (!albuns.length) { alvo.innerHTML = `<div class="vazio">${ic("images")}Nenhuma foto na pasta do Drive.</div>`; return; }
    const total = albuns.reduce((s, a) => s + a.itens.length, 0);
    let atual = -1;
    const desenhar = () => {
      const itens = atual < 0 ? albuns.flatMap((a) => a.itens) : albuns[atual].itens;
      alvo.innerHTML = `
        <div class="albuns" role="toolbar" aria-label="Álbuns">
          <button class="album" type="button" data-album="-1" aria-pressed="${atual < 0}">Todas<small>${total}</small></button>
          ${albuns.map((a, i) => `<button class="album" type="button" data-album="${i}" aria-pressed="${atual === i}">${esc(a.nome)}<small>${a.itens.length}</small></button>`).join("")}
        </div>
        <div class="galeria">${itens.map((f, i) => `
          <button class="miniatura" type="button" data-foto="${i}" aria-label="${esc(f.name)}">
            <img src="${Ponte.miniatura(f.id, 400)}" alt="" loading="lazy" onload="__img(this)">
            ${f.mimeType.startsWith("video/") ? `<span class="tipo">${ic("video")}</span>` : ""}
          </button>`).join("")}</div>`;
      alvo.querySelectorAll("[data-album]").forEach((b) => b.onclick = () => { atual = +b.dataset.album; desenhar(); });
      alvo.querySelectorAll("[data-foto]").forEach((b) => b.onclick = () => abrirLupa(itens, +b.dataset.foto, c));
    };
    desenhar();
  }

  /** Foto em tela cheia. Com `carro` (que tenha planilha), a foto pode virar a capa dele ("Usar como capa"). */
  function abrirLupa(itens, i, carro) {
    const lupa = $("#lupa");
    const mostrar = () => {
      const f = itens[i];
      const podeCapa = carro && carro.planilha && f.mimeType.startsWith("image/");
      lupa.innerHTML = `
        <div class="barra-lupa">
          <button class="btn-icone" type="button" data-l="fechar" aria-label="Fechar">${ic("times")}</button>
          <span class="nome">${esc(f.name)}</span>
          ${podeCapa ? `<button class="btn lupa-capa" type="button" data-l="capa" ${f.id === carro.capa ? "disabled" : ""}>${ic("image")} ${f.id === carro.capa ? "É a capa" : "Usar como capa"}</button>` : ""}
          <button class="btn-icone" type="button" data-l="drive" aria-label="Abrir no Drive">${ic("external-link")}</button>
        </div>
        <div class="palco"><img src="${Ponte.miniatura(f.id, 1600)}" alt="${esc(f.name)}">
          <button class="nav ant" type="button" data-l="ant" aria-label="Anterior">${ic("arrow-left")}</button>
          <button class="nav prox" type="button" data-l="prox" aria-label="Próxima">${ic("arrow-right")}</button></div>
        <div class="contador">${i + 1} de ${itens.length}${f.mimeType.startsWith("video/") ? " · vídeo: abra no Drive para assistir" : ""}</div>`;
    };
    const ir = (d) => { i = (i + d + itens.length) % itens.length; mostrar(); };
    lupa.onclick = (e) => {
      const a = e.target.closest("[data-l]");
      if (!a) return;
      if (a.dataset.l === "fechar") fechar();
      if (a.dataset.l === "ant") ir(-1);
      if (a.dataset.l === "prox") ir(1);
      if (a.dataset.l === "drive") Ponte.abrirFora(itens[i].webViewLink);
      if (a.dataset.l === "capa") { a.disabled = true; fechar(); aplicarCapa(carro, itens[i].id); }
    };
    let x0 = null;
    lupa.onpointerdown = (e) => (x0 = e.clientX);
    lupa.onpointerup = (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) ir(e.clientX < x0 ? 1 : -1); x0 = null; };
    const tecla = (e) => { if (e.key === "Escape") fechar(); if (e.key === "ArrowLeft") ir(-1); if (e.key === "ArrowRight") ir(1); };
    const fechar = () => { lupa.hidden = true; document.removeEventListener("keydown", tecla); history.state?.lupa && history.back(); };
    document.addEventListener("keydown", tecla);
    lupa.fechar = fechar;
    mostrar();
    lupa.hidden = false;
  }

  async function abaArquivos(c, alvo) {
    if (!arquivosCache[c.id]) alvo.innerHTML = `<div class="bloco esqueleto" style="height:260px"></div>`;
    let grupos;
    try { grupos = arquivosCache[c.id] || (arquivosCache[c.id] = await Dados.arquivos(c)); } catch (e) { alvo.innerHTML = `<div class="vazio">${ic("exclamation-triangle")}Não consegui ler os arquivos: ${esc(e.message)}</div>`; return; }
    if (!grupos.length) { alvo.innerHTML = `<div class="vazio">${ic("file")}Nenhum documento, manual ou nota no Drive deste carro ainda.</div>`; return; }
    const icone = (f) => f.mimeType.includes("pdf") ? "file-pdf" : f.mimeType.includes("spreadsheet") ? "file-excel" : f.mimeType.includes("document") ? "file-word"
      : f.mimeType.startsWith("image/") ? "image" : f.mimeType.startsWith("video/") ? "video" : "file";
    alvo.innerHTML = grupos.map((g) => `
      <div class="secao-titulo">${esc(g.nome)}</div>
      <ul class="lista">${g.itens.map((f) => `
        <li><a href="${esc(f.webViewLink)}" data-fora>
          <span class="ic-arq">${ic(icone(f))}</span>
          <span class="txt"><b>${esc(f.name.replace(/\.(pdf|jpe?g|png|mp4|txt)$/i, ""))}</b><small>${f.pasta ? esc(f.pasta) + " · " : ""}${new Date(f.modifiedTime).toLocaleDateString("pt-BR")}</small></span>
          <span class="ir">${ic("external-link")}</span></a></li>`).join("")}</ul>`).join("");
  }

  // ---------------------------------------------------------------- eventos (encontros, exposições, track days…)
  /** Cada evento é uma pasta <Carro>/Eventos/"AAAA-MM-DD Nome" no Drive, com as fotos dele. Criar a pasta não depende
      da chave de gravação (a ponte só deixa criar pastas ali); as fotos vão pelo construtor ou direto na pasta do Drive. */
  const eventosCache = {};
  async function abaEventos(c, alvo, forcar) {
    if (!eventosCache[c.id] || forcar) alvo.innerHTML = `<div class="grade-eventos">${'<div class="cartao-evento esqueleto"></div>'.repeat(3)}</div>`;
    let lista;
    try { lista = (!forcar && eventosCache[c.id]) || (eventosCache[c.id] = await Dados.eventos(c)); }
    catch (e) { alvo.innerHTML = `<div class="vazio">${ic("exclamation-triangle")}Não consegui ler os eventos: ${esc(e.message)}</div>`; return; }
    const cfg = await Ponte.config();
    const dataBr = (d) => d.split("-").reverse().join("/");
    alvo.innerHTML = `
      <div class="acoes-linha" style="margin-top:0">
        <button class="btn primario" type="button" id="novo-evento">${ic("plus")} Novo evento</button>
        ${c.pastas.eventos ? `<a class="btn" href="https://drive.google.com/drive/folders/${c.pastas.eventos}" data-fora>${ic("external-link")} Pasta Eventos no Drive</a>` : ""}
      </div>
      ${!lista.length ? `<div class="vazio">${ic("calendar")}Nenhum evento ainda.<br>Encontros, exposições, track days, viagens: crie um evento e junte as fotos que você tirou lá.</div>` : `
      <div class="grade-eventos">${lista.map((ev, i) => `
        <article class="cartao-evento">
          <button class="evento-capa" type="button" data-ev="${i}" data-k="0" ${ev.itens.length ? "" : "disabled"} aria-label="Ver as fotos de ${esc(ev.nome)}">
            ${ev.itens[0] ? `<img src="${Ponte.miniatura(ev.itens[0].id, 600)}" alt="" loading="lazy" onload="__img(this)">` : `<span>${ic("images")}</span>`}
            <span class="evento-qtd">${ev.itens.length} ${ev.itens.length === 1 ? "foto" : "fotos"}</span>
          </button>
          <div class="evento-texto">
            <b>${esc(ev.nome)}</b>
            <small>${ev.data ? `${ic("calendar")} ${dataBr(ev.data)}` : ""}</small>
            ${ev.itens.length > 1 ? `<div class="evento-mini">${ev.itens.slice(1, 5).map((f, k) => `<button type="button" class="miniatura" data-ev="${i}" data-k="${k + 1}"><img src="${Ponte.miniatura(f.id, 200)}" alt="" loading="lazy" onload="__img(this)"></button>`).join("")}</div>` : ""}
            <div class="acoes-linha" style="margin:var(--esp-2) 0 0">
              ${cfg.construtor ? `<button class="btn" type="button" data-enviar-ev="${ev.id}" data-nome="${esc(ev.nome)}">${ic("upload")} Enviar fotos</button>` : ""}
              <a class="btn" href="${esc(ev.link || `https://drive.google.com/drive/folders/${ev.id}`)}" data-fora>${ic("external-link")} ${cfg.construtor ? "Drive" : "Pôr fotos (Drive)"}</a>
            </div>
          </div>
        </article>`).join("")}</div>`}`;
    alvo.querySelector("#novo-evento").onclick = () => painelNovoEvento(c, () => abaEventos(c, alvo, true));
    alvo.querySelectorAll("[data-ev]").forEach((b) => b.onclick = () => abrirLupa(lista[+b.dataset.ev].itens, +b.dataset.k, c));
    alvo.querySelectorAll("[data-enviar-ev]").forEach((b) => b.onclick = () =>
      escolherEEnviar(b.dataset.enviarEv, `${c.id}_${Dados.slug(b.dataset.nome).slice(0, 30)}`, () => abaEventos(c, alvo, true)));
  }

  async function painelNovoEvento(c, depois) {
    const cfg = await Ponte.config();
    if (!c.pastas.carro) { abrirPainel(`<h2>${ic("calendar")} Novo evento</h2><div class="aviso amarelo">${ic("lock")}<span>Este carro não tem pasta no Drive.</span></div>`); return; }
    const hoje = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const painel = abrirPainel(`
      <h2>${ic("calendar")} Novo evento do ${esc(c.modelo)}</h2>
      <p style="color:var(--muted);margin-top:0">Cria a pasta <b>Eventos/${hoje} Nome</b> no Drive do carro. ${cfg.construtor ? "Escolha as fotos do aparelho agora ou depois." : "Depois é só pôr as fotos nessa pasta pelo Drive (o envio direto pelo app precisa do construtor)."}</p>
      <form id="form-ev">
        <div class="campos-2">
          <div class="campo"><label for="ev-data">Data</label><input id="ev-data" type="date" value="${hoje}" required></div>
          <div class="campo"><label for="ev-nome">Nome do evento</label><input id="ev-nome" maxlength="80" required placeholder="Ex.: Encontro de Opalas e Clássicos"></div>
        </div>
        ${cfg.construtor ? `<label class="btn" for="ev-fotos">${ic("upload")} Fotos do aparelho <span id="ev-qtd"></span></label><input type="file" id="ev-fotos" accept="image/*" multiple hidden>` : ""}
        <div class="acoes-linha"><button class="btn primario" type="submit">${ic("check")} Criar evento</button><button class="btn" type="button" data-acao="fechar-painel">Cancelar</button></div>
      </form>`);
    const fotos = painel.querySelector("#ev-fotos");
    if (fotos) fotos.onchange = () => (painel.querySelector("#ev-qtd").textContent = fotos.files.length ? `(${fotos.files.length})` : "");
    painel.querySelector("#form-ev").onsubmit = async (e) => {
      e.preventDefault();
      const data = painel.querySelector("#ev-data").value;
      const nome = painel.querySelector("#ev-nome").value.trim().replace(/[\\/:*?"<>|]/g, "-");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !nome) { toast("Preencha a data e o nome.", "amarelo"); return; }
      const botao = painel.querySelector("button[type=submit]");
      botao.disabled = true;
      try {
        const criar = (name, pai) => Ponte.google("POST", "https://www.googleapis.com/drive/v3/files?fields=id,webViewLink", { name, mimeType: "application/vnd.google-apps.folder", parents: [pai] });
        if (!c.pastas.eventos) {
          const achada = (await Dados.listarPasta(c.pastas.carro)).find((f) => f.name === "Eventos" && f.mimeType.endsWith("folder"));
          c.pastas.eventos = achada ? achada.id : (await criar("Eventos", c.pastas.carro)).id;
          const cad = CADASTRO.find((x) => x.id === c.id);
          if (cad) cad.pastas = { ...cad.pastas, eventos: c.pastas.eventos };
        }
        const pasta = await criar(`${data} ${nome}`, c.pastas.eventos);
        Dados.limparCache();
        const arquivos = fotos ? [...fotos.files] : [];
        if (arquivos.length) {
          toast(`Enviando ${arquivos.length} foto(s)…`, "azul", 60000);
          await enviarFotos(arquivos, pasta.id, `${c.id}_${Dados.slug(nome).slice(0, 30)}`, (f, tot) => toast(`Enviando fotos: ${f} de ${tot}…`, "azul", 60000));
        }
        fecharPainel();
        delete eventosCache[c.id];
        if (depois) await depois();
        if (!arquivos.length && !cfg.construtor) {
          abrirPainel(`<h2>${ic("check-circle")} Evento criado</h2><p>Agora ponha as fotos na pasta do evento no Drive: elas aparecem sozinhas aqui.</p>
            <div class="acoes-linha"><a class="btn primario" href="${esc(pasta.webViewLink)}" data-fora>${ic("upload")} Abrir a pasta no Drive</a><button class="btn" type="button" data-acao="fechar-painel">Depois</button></div>`);
        } else toast("Evento criado.", "verde");
      } catch (erro) { toast(erro.message, "vermelho", 8000); botao.disabled = false; }
    };
  }

  /** OBD2 (página própria, fora dos carros): o carro conectado ao leitor, a leitura do KM (PC) e o painel ao vivo (em breve). */
  async function telaObd2(idCarro) {
    document.body.classList.remove("na-ficha");
    $("#topo-titulo").textContent = "OBD2";
    const cfg = await Ponte.config();
    const c = CARROS.find((x) => x.id === idCarro) || CARROS.find((x) => x.id === cfg.obd) || CARROS[0];
    const lePC = !Ponte.nativo && !Ponte.web && cfg.obd && cfg.obd === (c && c.id);
    const configurado = CARROS.find((x) => x.id === cfg.obd);
    tela.innerHTML = `
      <header class="est-cabeca">${icEst("e:obd", "grande")}<div><h1 class="titulo-tela">OBD2</h1>
        <p class="subtitulo">Leitura do carro pela porta de diagnóstico: KM, rotação, temperatura e códigos de falha.</p></div></header>
      ${CARROS.length > 1 ? `<div class="filtro-sistemas obd-carros" role="group" aria-label="Carro">${CARROS.map((x) => `
        <a href="#/obd2/${x.id}" aria-pressed="${x === c}">${esc(x.modelo)}${cfg.obd === x.id ? ` <span title="leitor configurado">${ic("e:obd")}</span>` : ""}</a>`).join("")}</div>` : ""}
      ${c ? `<section class="obd">
        <h2 class="obd-titulo">${esc(c.marca_nome)} ${esc(c.modelo)} <span class="selo azul">${ic("microchip")} painel ao vivo em breve</span></h2>
        <p>${cfg.obd === c.id ? `O leitor ELM327 está configurado para este carro (<code>dados/config.json → obd</code>).${lePC ? " Ao abrir o app, o PITBOX lê o KM sozinho e grava no cadastro se for maior." : " A leitura do KM funciona no PC."}`
          : `O leitor está configurado para ${configurado ? `o <b>${esc(configurado.modelo)}</b>` : "nenhum carro"}. Para ler este, troque <code>obd.carro</code> em <code>dados/config.json</code>.`}
          ${c.id === "golf" ? " O Golf 1997 é anterior ao padrão OBD2 obrigatório no Brasil: a leitura nele depende do conector de diagnóstico da VW." : ""}</p>
        <div class="medidores">
          <div class="medidor"><b>${c.km ? Number(c.km).toLocaleString("pt-BR") : "—"}</b>KM no cadastro</div><div class="medidor"><b>— rpm</b>Rotação</div>
          <div class="medidor"><b>— °C</b>Temperatura</div><div class="medidor"><b>—</b>Códigos de falha</div>
        </div>
        <div class="acoes-linha">
          ${lePC ? `<button class="btn primario" type="button" id="obd-ler">${ic("e:obd")} Ler o KM agora</button>` : ""}
          <a class="btn" href="obd2/esquema-can-esp32.html" data-fora-local>${ic("sitemap")} Esquema do leitor CAN + ESP32</a>
        </div>
      </section>` : `<div class="vazio">Adicione um carro na garagem primeiro.</div>`}`;
    const ler = tela.querySelector("#obd-ler");
    if (ler) ler.onclick = () => lerKmObd(c, true);
  }

  // ---------------------------------------------------------------- envio de fotos (construtor, na conta do dono)
  /** Reduz a foto (lado maior 2000 px, JPEG) e manda para a pasta do carro pelo construtor. Devolve quantas foram. */
  async function enviarFotos(arquivos, pastaId, prefixo, aoAndar) {
    return (await enviarArquivos(arquivos, pastaId, prefixo, aoAndar)).length;
  }

  /** Fotos (reduzidas a 2000 px, JPEG) e PDFs (como estão, até 15 MB) para uma pasta do carro, pelo construtor.
      Devolve os IDs dos arquivos criados no Drive. */
  async function enviarArquivos(arquivos, pastaId, prefixo, aoAndar) {
    const ids = [];
    let feitas = 0;
    for (const arq of arquivos) {
      const carimbo = new Date().toISOString().slice(0, 19).replace(/[T:]/g, "-");
      if (arq.type === "application/pdf") {
        if (arq.size > 15 * 1024 * 1024) throw new Error(`${arq.name} passa de 15 MB.`);
        const b64 = await new Promise((ok, falha) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = () => falha(new Error(`Não consegui ler ${arq.name}.`)); r.readAsDataURL(arq); });
        const r = await Ponte.construtor({ acao: "enviarArquivo", pastaId, nome: `${prefixo}_${carimbo}_${String(++feitas).padStart(2, "0")}.pdf`, mimeType: "application/pdf", base64: b64 });
        ids.push(r.id);
        if (aoAndar) aoAndar(feitas, arquivos.length);
        continue;
      }
      const base64 = await new Promise((ok, falha) => {
        const img = new Image();
        img.onload = () => {
          const k = Math.min(1, 2000 / Math.max(img.width, img.height));
          const tela2 = document.createElement("canvas");
          tela2.width = Math.round(img.width * k); tela2.height = Math.round(img.height * k);
          tela2.getContext("2d").drawImage(img, 0, 0, tela2.width, tela2.height);
          URL.revokeObjectURL(img.src);
          ok(tela2.toDataURL("image/jpeg", 0.86).split(",")[1]);
        };
        img.onerror = () => falha(new Error(`Não consegui abrir ${arq.name}.`));
        img.src = URL.createObjectURL(arq);
      });
      const r = await Ponte.construtor({ acao: "enviarFoto", pastaId, nome: `${prefixo}_${carimbo}_${String(++feitas).padStart(2, "0")}.jpg`, mimeType: "image/jpeg", base64 });
      ids.push(r.id);
      if (aoAndar) aoAndar(feitas, arquivos.length);
    }
    return ids;
  }

  // ---------------------------------------------------------------- nota fiscal de uma manutenção
  /** Grade das notas que já estão em Notas fiscais (para escolher). `escolhidas` é um Set de IDs. */
  async function seletorDeNotas(c, el, escolhidas, aoMudar) {
    el.hidden = false;
    el.innerHTML = `<div class="bloco esqueleto" style="height:120px"></div>`;
    const notas = await Manutencoes.notasNoDrive(c).catch(() => []);
    if (!notas.length) { el.innerHTML = `<div class="vazio" style="padding:16px">Nenhuma nota na pasta Notas fiscais deste carro.</div>`; return; }
    el.innerHTML = `<ul class="lista lista-escolha">${notas.map((f) => `
      <li><button type="button" class="linha" data-id="${f.id}" aria-pressed="${escolhidas.has(f.id)}">
        <span class="ic-arq">${ic(f.mimeType.includes("pdf") ? "file-pdf" : "image")}</span>
        <span class="txt"><b>${esc(f.name)}</b><small>${f.pasta ? esc(f.pasta) + " · " : ""}${new Date(f.modifiedTime).toLocaleDateString("pt-BR")}</small></span>
        <span class="marca-escolha">${ic("check")}</span></button></li>`).join("")}</ul>`;
    el.querySelectorAll("[data-id]").forEach((b) => b.onclick = () => {
      const on = !escolhidas.has(b.dataset.id);
      if (on) escolhidas.add(b.dataset.id); else escolhidas.delete(b.dataset.id);
      b.setAttribute("aria-pressed", on);
      if (aoMudar) aoMudar();
    });
  }

  /** Anexar nota fiscal a uma manutenção já gravada: escolher do Drive ou enviar do aparelho (PDF ou foto). */
  async function painelNota(c, m, depois) {
    const cfg = await Ponte.config();
    if (cfg.gravacao === "desligada") { painelNovaManutencao(c); return; }        // o aviso de gravação desligada
    const escolhidas = new Set();
    const painel = abrirPainel(`
      <h2>${ic("file-pdf")} Nota fiscal · ${esc(m.servico)}</h2>
      <p style="color:var(--muted);margin-top:0">${m.data.split("-").reverse().join("/")} · a nota fica ligada a esta manutenção (coluna Nota fiscal do histórico).</p>
      <div class="acoes-linha" style="margin-top:0">
        ${cfg.construtor ? `<label class="btn" for="nf-arq">${ic("upload")} Enviar do aparelho (PDF ou foto)</label><input type="file" id="nf-arq" accept="application/pdf,image/*" multiple hidden>` : ""}
        <button class="btn" type="button" id="nf-drive">${ic("file")} Escolher do Drive <span id="nf-qtd"></span></button>
      </div>
      ${cfg.construtor ? "" : `<p style="color:var(--muted);font-size:13px">Para enviar do aparelho, instale o construtor; por enquanto, ponha a nota em Manutenções/Notas fiscais no Drive e escolha aqui.</p>`}
      <div class="seletor" id="nf-lista" hidden></div>
      <div class="acoes-linha"><button class="btn primario" type="button" id="nf-ok">${ic("check")} Ligar à manutenção</button><button class="btn" type="button" data-acao="fechar-painel">Cancelar</button></div>`);
    const qtd = () => (painel.querySelector("#nf-qtd").textContent = escolhidas.size ? `(${escolhidas.size})` : "");
    painel.querySelector("#nf-drive").onclick = () => seletorDeNotas(c, painel.querySelector("#nf-lista"), escolhidas, qtd);
    const gravar = async (ids) => {
      try {
        await Manutencoes.anexarNotas(c, m, ids);
        fecharPainel();
        toast("Nota fiscal ligada à manutenção.", "verde");
        if (depois) depois();
      } catch (e) { toast(e.message, e instanceof Gastos.TravaDeGravacao ? "amarelo" : "vermelho", 8000); }
    };
    const arq = painel.querySelector("#nf-arq");
    if (arq) arq.onchange = async () => {
      if (!arq.files.length) return;
      try {
        toast("Enviando a nota…", "azul", 60000);
        const pasta = await Manutencoes.pastaDeNotas(c, m.data.slice(0, 4));
        const ids = await enviarArquivos([...arq.files], pasta.id, `nota_${Dados.slug(m.servico).slice(0, 30)}`);
        await gravar(ids);
      } catch (e) { toast(e.message, "vermelho", 8000); }
    };
    painel.querySelector("#nf-ok").onclick = () => (escolhidas.size ? gravar([...escolhidas]) : toast("Escolha ou envie uma nota.", "amarelo"));
  }

  /** Abre o seletor de fotos do aparelho e envia para a pasta; `depois` roda ao terminar. */
  function escolherEEnviar(pastaId, prefixo, depois) {
    const entrada = document.createElement("input");
    entrada.type = "file"; entrada.accept = "image/*"; entrada.multiple = true;
    entrada.onchange = async () => {
      const arquivos = [...entrada.files];
      if (!arquivos.length) return;
      toast(`Enviando ${arquivos.length} foto(s)…`, "azul", 60000);
      try {
        const n = await enviarFotos(arquivos, pastaId, prefixo, (f, tot) => toast(`Enviando fotos: ${f} de ${tot}…`, "azul", 60000));
        toast(`${n} foto(s) enviada(s) ao Drive.`, "verde");
        if (depois) depois();
      } catch (e) { toast(e.message, "vermelho", 8000); }
    };
    entrada.click();
  }

  // ---------------------------------------------------------------- configurações do carro (botão na capa)
  /** Foto de capa + cadastro (marca, modelo, versão, ano, cor, placa), gravados na Ficha técnica (Cadastro.salvar). */
  // O painel é o mesmo para todos os carros. Sem a planilha Gastos (onde o cadastro é gravado), os campos aparecem
  // só para leitura e o botão principal vira "Criar a planilha" (construtor → estruturar a pasta que já existe).
  async function painelConfigCarro(c, foco) {
    if (!c) return;
    const cfg = await Ponte.config();
    const temPlanilha = !!c.planilha;
    const podeCriar = !temPlanilha && !!cfg.construtor && !!(c.pastas && c.pastas.carro);
    const trava = temPlanilha ? "" : " disabled";
    const campos = [["Marca", "marca_nome", 40], ["Modelo", "modelo", 60], ["Versão", "versao", 60], ["Ano", "ano", 20], ["Cor", "cor", 30], ["Placa", "placa", 10], ["Km", "km", 9]];
    const painel = abrirPainel(`
      <h2>${ic("cog")} Configurações do ${esc(c.modelo)}</h2>
      ${temPlanilha ? "" : `<div class="aviso amarelo">${ic("lock")}<span>O ${esc(c.modelo)} ainda não tem a planilha <b>Gastos</b> no Drive, onde ficam o cadastro, o KM e a foto de capa. ${podeCriar ? "Crie a planilha abaixo para poder editar." : "Instale o construtor (<code>construtor/LEIAME.md</code>) para criar a planilha pelo app."}</span></div>`}
      <div class="config-capa">
        <div class="config-capa-foto">${c.capa ? `<img src="${Ponte.miniatura(c.capa, 600)}" alt="Capa atual">` : `<span>${ic("image")}</span>`}</div>
        <div><b>Foto de capa</b><p>Recebe o filtro e o painel do PITBOX.</p><button class="btn" type="button" id="cfg-capa"${trava}>${ic("image")} Trocar foto</button></div>
      </div>
      <form id="form-cfg">
        <div class="secao-titulo" style="margin-top:var(--esp-4)">Dados do carro</div>
        <div class="campos-2">${campos.map(([rot, k, max]) => `
          <div class="campo"><label for="cfg-${Dados.slug(rot)}">${rot === "Km" ? `KM atual${c.km_em ? ` <small>(lido em ${esc(c.km_em.split("-").reverse().join("/"))})</small>` : ""}` : rot}</label><input id="cfg-${Dados.slug(rot)}" maxlength="${max}" value="${esc(c[k] || "")}"${trava}${rot === "Placa" ? ' style="text-transform:uppercase;font-family:var(--fonte-mono)"' : ""}${rot === "Km" ? ' inputmode="numeric" placeholder="Ex.: 185000"' : ""}></div>`).join("")}
        </div>
        <p style="color:var(--muted);font-size:var(--texto-p)">Fica gravado na aba <b>Ficha técnica</b> da planilha do carro. A ficha técnica completa (motor, capacidades…) se edita na planilha.</p>
        <div class="acoes-linha">
          ${temPlanilha ? `<button class="btn primario" type="submit">${ic("check")} Salvar</button>
             <a class="btn" href="https://docs.google.com/spreadsheets/d/${c.planilha.original}/edit" data-fora>${ic("file-edit")} Abrir a ficha na planilha</a>`
            : `<button class="btn primario" type="button" id="cfg-criar"${podeCriar ? "" : " disabled"}>${ic("plus")} Criar a planilha do ${esc(c.modelo)}</button>`}
          ${c.pastas && c.pastas.carro ? `<a class="btn" href="https://drive.google.com/drive/folders/${c.pastas.carro}" data-fora>${ic("external-link")} Pasta no Drive</a>` : ""}
        </div>
      </form>`);
    if (!temPlanilha) {
      const criar = painel.querySelector("#cfg-criar");
      if (criar && podeCriar) criar.onclick = async () => {
        criar.disabled = true;
        try {
          await Carga.durante(`Criando a planilha do ${c.modelo} no Drive…`, () => Ponte.construtor({ acao: "estruturar", pastaId: c.pastas.carro,
            carro: { marca: c.marca_nome, modelo: c.modelo, versao: c.versao, ano: c.ano, cor: c.cor, placa: c.placa } }));
          fecharPainel();
          toast(`Planilha do ${c.modelo} criada no Drive. Agora as configurações podem ser editadas.`, "verde", 8000);
          Dados.limparCache();
          CARROS = await Dados.descobrirCarros(CADASTRO);
          delete tela.dataset.carro;
          await rotear();
        } catch (erro) { toast(erro.message, "vermelho", 8000); criar.disabled = false; }
      };
      return;
    }
    painel.querySelector("#cfg-capa").onclick = () => painelCapa(c);
    if (foco === "km") { const k = painel.querySelector("#cfg-km"); k.focus(); k.select(); }
    painel.querySelector("#form-cfg").onsubmit = async (e) => {
      e.preventDefault();
      const mudados = {};
      for (const [rot, k] of campos) {
        let v = painel.querySelector(`#cfg-${Dados.slug(rot)}`).value.trim();
        if (rot === "Placa") v = v.toUpperCase();
        if (rot === "Km") v = v.replace(/\D/g, "");
        if (v !== String(c[k] || "")) mudados[rot] = v;
      }
      if (!Object.keys(mudados).length) { fecharPainel(); return; }
      if (mudados.Modelo === "") { toast("O modelo não pode ficar vazio.", "amarelo"); return; }
      if ("Km" in mudados) {
        if (+mudados.Km < (+c.km || 0) && !confirm(`O KM novo (${(+mudados.Km).toLocaleString("pt-BR")}) é menor que o anterior (${(+c.km).toLocaleString("pt-BR")}). Gravar mesmo assim?`)) return;
        mudados["Km em"] = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      }
      const botao = painel.querySelector("button[type=submit]");
      botao.disabled = true;
      try {
        await Carga.durante("Salvando na planilha…", () => Cadastro.salvar(c, mudados));
        const cad = CADASTRO.find((x) => x.id === c.id);
        if (cad) Object.assign(cad, { marca: c.marca, marca_nome: c.marca_nome, modelo: c.modelo, versao: c.versao, ano: c.ano, cor: c.cor, placa: c.placa, km: c.km, km_em: c.km_em });
        Dados.limparCache();
        fecharPainel();
        delete tela.dataset.carro;
        await rotear();
        toast("Dados do carro salvos na planilha.", "verde");
      } catch (erro) { toast(erro.message, "vermelho", 8000); botao.disabled = false; }
    };
  }

  // ---------------------------------------------------------------- trocar a foto de capa
  /** Grade com as fotos do carro (pasta Capa + álbuns); a escolhida fica gravada na Ficha técnica (Capa.definir).
      Com o construtor instalado, também dá para enviar uma foto do aparelho (vai para a pasta Capa). */
  async function painelCapa(c) {
    const cfg = await Ponte.config();
    const painel = abrirPainel(`
      <h2>${ic("image")} Foto de capa</h2>
      <p style="color:var(--muted);margin-top:0">Toque na foto que vai ser a capa do ${esc(c.modelo)}. Ela recebe o filtro e o painel do PITBOX automaticamente.</p>
      ${cfg.construtor && c.pastas.capa ? `<div class="acoes-linha" style="margin-top:0"><button class="btn" type="button" id="capa-enviar">${ic("upload")} Enviar foto do aparelho</button></div>` : ""}
      <div class="seletor" id="capa-grade" style="max-height:60dvh"><div class="galeria">${'<div class="miniatura esqueleto"></div>'.repeat(9)}</div></div>`);
    const enviar = painel.querySelector("#capa-enviar");
    if (enviar) enviar.onclick = () => escolherEEnviar(c.pastas.capa, `${c.id}_capa`, async () => {
      const novas = (await Dados.listarPasta(c.pastas.capa)).filter((f) => f.mimeType.startsWith("image/"))
        .sort((x, y) => String(y.createdTime).localeCompare(String(x.createdTime)));
      if (novas[0]) await aplicarCapa(c, novas[0].id);
    });
    let albuns = [];
    try {
      const daCapa = c.pastas.capa ? (await Dados.listarPasta(c.pastas.capa)).filter((f) => f.mimeType.startsWith("image/")) : [];
      albuns = (daCapa.length ? [{ nome: "Pasta Capa", itens: daCapa }] : []).concat(fotosCache[c.id] || (fotosCache[c.id] = await Dados.fotos(c)));
    } catch (e) { painel.querySelector("#capa-grade").innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
    const grade = painel.querySelector("#capa-grade");
    if (!albuns.length) { grade.innerHTML = `<div class="vazio">${ic("images")}Nenhuma foto deste carro no Drive ainda.</div>`; return; }
    grade.innerHTML = albuns.map((al) => `<div class="seletor-album">${esc(al.nome)}</div><div class="galeria">${al.itens.filter((f) => f.mimeType.startsWith("image/")).map((f) => `
      <button class="miniatura escolhivel" type="button" data-id="${f.id}" aria-pressed="${f.id === c.capa}"><img src="${Ponte.miniatura(f.id, 300)}" alt="" loading="lazy" onload="__img(this)"><span class="marca-escolha">${ic("check")}</span></button>`).join("")}</div>`).join("");
    grade.querySelectorAll("[data-id]").forEach((b) => b.onclick = async () => {
      grade.querySelectorAll("[data-id]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      b.disabled = true;
      try { await aplicarCapa(c, b.dataset.id); } finally { b.disabled = false; }
    });
  }

  async function aplicarCapa(c, fotoId) {
    try {
      await Capa.definir(c, fotoId);
      const cad = CADASTRO.find((x) => x.id === c.id);
      if (cad) cad.capa = fotoId;
      Dados.limparCache();
      fecharPainel();
      delete tela.dataset.carro;
      await rotear();
      toast("Capa trocada.", "verde");
    } catch (e) { toast(e.message, "vermelho", 8000); }
  }

  // ---------------------------------------------------------------- adicionar carro (construtor)
  async function painelNovoCarro() {
    const cfg = await Ponte.config();
    if (!cfg.construtor) {
      abrirPainel(`<h2>${ic("plus")} Adicionar carro</h2>
        <div class="aviso amarelo">${ic("lock")}<span>O construtor ainda não está instalado. Ele é um pequeno programa do Google (Apps Script) que roda na <b>sua</b> conta e cria a pasta e a planilha do carro no seu Drive (a conta do PITBOX não tem espaço para criar arquivos).</span></div>
        <p>Passo a passo em <code>construtor/LEIAME.md</code>: cole o script em script.google.com, implante como App da Web e coloque o endereço e o token em <code>dados/config.json</code>.</p>`);
      return;
    }
    const painel = abrirPainel(`
      <h2>${ic("plus")} Adicionar carro</h2>
      <p style="color:var(--muted);margin-top:0">Cria no Drive, dentro de Carros: <b>Capa · Fotos · Manutenções (planilha Gastos, Notas fiscais, Fotos das manutenções) · Documentos · Manuais · Utilidades</b>. A planilha já vem com Resumo, Manutenção, Estética e Extras, Histórico de manutenções e Ficha técnica.</p>
      <form id="form-carro">
        <div class="campos-2">
          <div class="campo"><label for="n-marca">Marca</label><input id="n-marca" required maxlength="40" placeholder="Ex.: Honda"></div>
          <div class="campo"><label for="n-modelo">Modelo</label><input id="n-modelo" required maxlength="60" placeholder="Ex.: Civic"></div>
        </div>
        <div class="campos-2">
          <div class="campo"><label for="n-versao">Versão</label><input id="n-versao" maxlength="60" placeholder="Ex.: EXL 2.0"></div>
          <div class="campo"><label for="n-ano">Ano</label><input id="n-ano" maxlength="20" placeholder="Ex.: 2018/2019"></div>
        </div>
        <div class="campos-2">
          <div class="campo"><label for="n-cor">Cor</label><input id="n-cor" maxlength="30"></div>
          <div class="campo"><label for="n-placa">Placa</label><input id="n-placa" maxlength="10"></div>
        </div>
        <div class="campo"><label for="n-inicio">Primeiro ano da planilha de gastos</label><input id="n-inicio" inputmode="numeric" value="${new Date().getFullYear()}"></div>
        <div class="acoes-linha"><button class="btn primario" type="submit">${ic("check")} Criar no Drive</button><button class="btn" type="button" data-acao="fechar-painel">Cancelar</button></div>
      </form>`);
    painel.querySelector("#form-carro").onsubmit = async (e) => {
      e.preventDefault();
      const v = (id) => painel.querySelector(id).value.trim();
      const carro = { marca: v("#n-marca"), modelo: v("#n-modelo"), versao: v("#n-versao"), ano: v("#n-ano"), cor: v("#n-cor"), placa: v("#n-placa"), ano_inicial: v("#n-inicio") };
      const botao = painel.querySelector("button[type=submit]");
      botao.disabled = true;
      try {
        const r = await Ponte.construtor({ acao: "novoCarro", carro });
        fecharPainel();
        toast(`${r.nome} criado no Drive. Complete a ficha técnica na planilha e ponha uma foto na pasta Capa.`, "verde", 9000);
        Dados.limparCache();
        CARROS = await Dados.descobrirCarros(CADASTRO);
        location.hash = "#/";
        rotear();
      } catch (erro) { toast(erro.message, "vermelho", 8000); botao.disabled = false; }
    };
  }

  // ---------------------------------------------------------------- nova manutenção (só com a chave ligada)
  async function painelNovaManutencao(c) {
    const cfg = await Ponte.config();
    if (cfg.gravacao === "desligada" || !c.planilha) {
      abrirPainel(`<h2>${ic("wrench")} Nova manutenção</h2>
        <div class="aviso amarelo">${ic("lock")}<span>${!c.planilha ? `O ${esc(c.modelo)} ainda não tem planilha de gastos no Drive: crie uma "Gastos" na pasta dele e cadastre o ID em <code>app/www/dados/carros.json</code>.`
          : `A gravação está <b>desligada</b> (só consulta). Ela é ligada por quem tem o app: no PC, em <code>dados/config.json</code> (<code>"gravacao": "original"</code>, ou <code>"copia"</code> para ensaiar numa cópia); no celular, ao gerar o APK.`}</span></div>`);
      return;
    }
    const hoje = new Date();
    const iso = new Date(hoje.getTime() - hoje.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const escolhidas = new Set();
    const painel = abrirPainel(`
      <h2>${ic("wrench")} Nova manutenção</h2>
      <div class="aviso ${cfg.gravacao === "copia" ? "amarelo" : "azul"}">${ic("info-circle")}<span>Grava na planilha ${cfg.gravacao === "copia" ? "<b>CÓPIA</b> (ensaio)" : "<b>original</b>"} do ${esc(c.modelo)}, numa linha nova da aba <b>Histórico de manutenções</b> e lança o valor na aba <b>Manutenção</b> do ano. Nada é apagado; antes de gravar o app guarda um backup.</span></div>
      <form id="form-manut">
        <div class="campos-2">
          <div class="campo"><label for="m-data">Data</label><input id="m-data" type="date" value="${iso}" required></div>
          <div class="campo"><label for="m-km">Km (opcional)</label><input id="m-km" inputmode="numeric" placeholder="Ex.: 185000"></div>
        </div>
        <div class="campo"><label for="m-serv">Serviço</label><input id="m-serv" maxlength="120" required placeholder="Ex.: Troca de óleo e filtro"></div>
        <div class="campo"><label for="m-pecas">Peças / itens (opcional)</label><input id="m-pecas" maxlength="300" placeholder="Ex.: Óleo 20W50 4 L, filtro de óleo"></div>
        <div class="campos-2">
          <div class="campo"><label for="m-valor">Valor total (R$)</label><input id="m-valor" inputmode="decimal" placeholder="0,00"></div>
          <div class="campo"><label for="m-ofic">Oficina / quem fez</label><input id="m-ofic" maxlength="80" placeholder="Ex.: Mack Serviços"></div>
        </div>
        <div class="campo"><label for="m-obs">Observações (opcional)</label><input id="m-obs" maxlength="300"></div>
        <div class="campo"><label>Códigos das peças (opcional; alimentam o banco de peças)</label>
          <div id="m-codigos" class="codigos"></div>
          <button class="btn" type="button" id="m-mais-peca">${ic("plus")} Adicionar peça</button>
        </div>
        <div class="campo"><label>Nota fiscal</label>
          <div class="acoes-linha" style="margin:0">
            ${cfg.construtor ? `<label class="btn" for="m-nota-arq">${ic("upload")} Enviar do aparelho <span id="m-qtd-nota-arq"></span></label><input type="file" id="m-nota-arq" accept="application/pdf,image/*" multiple hidden>` : ""}
            <button class="btn" type="button" id="m-nota-drive">${ic("file-pdf")} Escolher do Drive <span id="m-qtd-nota"></span></button>
          </div>
          <div class="seletor" id="m-notas" hidden></div>
        </div>
        <div class="campo"><label>Fotos</label>
          <label class="check"><input type="checkbox" id="m-pasta" checked> Criar uma pasta no Drive para subir fotos novas desta manutenção</label>
          ${cfg.construtor ? `<label class="btn" for="m-arquivos">${ic("upload")} Fotos do aparelho <span id="m-qtd-arq"></span></label><input type="file" id="m-arquivos" accept="image/*" multiple hidden>` : ""}
          <button class="btn" type="button" id="m-escolher">${ic("images")} Escolher fotos que já estão no Drive <span id="m-qtd"></span></button>
          <div class="seletor" id="m-seletor" hidden></div>
        </div>
        <div class="acoes-linha"><button class="btn primario" type="submit">${ic("check")} Gravar manutenção</button><button class="btn" type="button" data-acao="fechar-painel">Cancelar</button></div>
      </form>`);
    // códigos das peças: linhas código | peça | fabricante | valor
    const caixaCod = painel.querySelector("#m-codigos");
    const maisPeca = () => {
      const linha = document.createElement("div");
      linha.className = "codigo-linha";
      linha.innerHTML = `<input placeholder="Código" maxlength="40" class="c-cod"><input placeholder="Peça" maxlength="80" class="c-peca">
        <input placeholder="Fabricante" maxlength="40" class="c-fab"><input placeholder="R$" inputmode="decimal" class="c-val">
        <button class="btn-icone" type="button" aria-label="Tirar">${ic("times")}</button>`;
      linha.querySelector("button").onclick = () => linha.remove();
      caixaCod.appendChild(linha);
      linha.querySelector(".c-cod").focus();
    };
    painel.querySelector("#m-mais-peca").onclick = maisPeca;
    // nota fiscal
    const notasEscolhidas = new Set();
    painel.querySelector("#m-nota-drive").onclick = () => seletorDeNotas(c, painel.querySelector("#m-notas"), notasEscolhidas,
      () => (painel.querySelector("#m-qtd-nota").textContent = notasEscolhidas.size ? `(${notasEscolhidas.size})` : ""));
    const notaArq = painel.querySelector("#m-nota-arq");
    if (notaArq) notaArq.onchange = () => (painel.querySelector("#m-qtd-nota-arq").textContent = notaArq.files.length ? `(${notaArq.files.length})` : "");
    const entradaArq = painel.querySelector("#m-arquivos");
    if (entradaArq) entradaArq.onchange = () => { painel.querySelector("#m-qtd-arq").textContent = entradaArq.files.length ? `(${entradaArq.files.length})` : ""; painel.querySelector("#m-pasta").checked = true; };
    painel.querySelector("#m-escolher").onclick = async () => {
      const sel = painel.querySelector("#m-seletor");
      if (!sel.hidden) { sel.hidden = true; return; }
      sel.hidden = false;
      sel.innerHTML = `<div class="galeria">${'<div class="miniatura esqueleto"></div>'.repeat(8)}</div>`;
      const albuns = fotosCache[c.id] || (fotosCache[c.id] = await Dados.fotos(c));
      sel.innerHTML = albuns.map((a) => `<div class="seletor-album">${esc(a.nome)}</div><div class="galeria">${a.itens.filter((f) => f.mimeType.startsWith("image/")).map((f) => `
        <button class="miniatura escolhivel" type="button" data-id="${f.id}" aria-pressed="${escolhidas.has(f.id)}"><img src="${Ponte.miniatura(f.id, 300)}" alt="" loading="lazy" onload="__img(this)"><span class="marca-escolha">${ic("check")}</span></button>`).join("")}</div>`).join("");
      sel.querySelectorAll("[data-id]").forEach((b) => b.onclick = () => {
        const on = !escolhidas.has(b.dataset.id);
        if (on) escolhidas.add(b.dataset.id); else escolhidas.delete(b.dataset.id);
        b.setAttribute("aria-pressed", on);
        painel.querySelector("#m-qtd").textContent = escolhidas.size ? `(${escolhidas.size})` : "";
      });
    };
    painel.querySelector("#form-manut").onsubmit = async (e) => {
      e.preventDefault();
      const botao = painel.querySelector("button[type=submit]");
      const v = (id) => painel.querySelector(id).value;
      const codigos = [...caixaCod.querySelectorAll(".codigo-linha")].map((l) => ({ codigo: l.querySelector(".c-cod").value, peca: l.querySelector(".c-peca").value,
        fabricante: l.querySelector(".c-fab").value, valor: l.querySelector(".c-val").value })).filter((p) => p.codigo.trim());
      const dados = { data: v("#m-data"), km: v("#m-km"), servico: v("#m-serv"), pecas: v("#m-pecas"), valor: v("#m-valor"), oficina: v("#m-ofic"), obs: v("#m-obs"),
        fotos: [...escolhidas], notas: [...notasEscolhidas], codigos };
      if (!confirm(`Gravar "${dados.servico}" em ${dados.data.split("-").reverse().join("/")}?`)) return;
      botao.disabled = true;
      try {
        const arquivos = entradaArq ? [...entradaArq.files] : [];
        if (notaArq && notaArq.files.length) {                       // a nota vai antes: se falhar, nada é gravado
          toast("Enviando a nota fiscal…", "azul", 60000);
          const pastaNota = await Manutencoes.pastaDeNotas(c, dados.data.slice(0, 4));
          dados.notas.push(...await enviarArquivos([...notaArq.files], pastaNota.id, `nota_${Dados.slug(dados.servico).slice(0, 30)}`));
        }
        const r = await Manutencoes.registrar(c, dados, { criarPastaFotos: painel.querySelector("#m-pasta").checked || arquivos.length > 0 });
        if (r.pasta && arquivos.length) {
          toast(`Enviando ${arquivos.length} foto(s)…`, "azul", 60000);
          try { await enviarFotos(arquivos, r.pasta.id, Dados.slug(dados.servico).slice(0, 40) || "manutencao", (f, tot) => toast(`Enviando fotos: ${f} de ${tot}…`, "azul", 60000)); }
          catch (erroFoto) { toast(`A manutenção foi gravada, mas as fotos falharam: ${erroFoto.message}`, "amarelo", 9000); }
        }
        fecharPainel();
        delete gastosCache[c.id]; delete manutCache[c.id];
        await abaGastos(c, $("#sub-aba") || $("#conteudo-aba"), true);
        if (r.pasta && !arquivos.length) {
          abrirPainel(`<h2>${ic("check-circle")} Manutenção gravada</h2><p>${esc(r.mensagem)}</p>
            <p>Para juntar fotos novas, suba-as na pasta criada no Drive: elas aparecem sozinhas nesta manutenção.</p>
            <div class="acoes-linha"><a class="btn primario" href="${esc(r.pasta.webViewLink)}" data-fora>${ic("upload")} Abrir a pasta no Drive</a><button class="btn" type="button" data-acao="fechar-painel">Depois</button></div>`);
        } else toast(r.mensagem, r.ok ? "verde" : "amarelo", 7000);
      } catch (erro) {
        toast(erro.message, erro instanceof Gastos.TravaDeGravacao ? "amarelo" : "vermelho", 8000);
        botao.disabled = false;
      }
    };
  }

  // ---------------------------------------------------------------- gasto de estética e extras (só com a chave ligada)
  async function painelNovoGastoEstetica(c) {
    const cfg = await Ponte.config();
    if (cfg.gravacao === "desligada" || !c.planilha) { painelNovaManutencao(c); return; }   // o mesmo aviso de gravação desligada
    const p = gastosCache[c.id];
    const anoAtual = new Date().getFullYear();
    const anos = ((p && p.estetica) ? p.estetica.anos.map((a) => a.ano) : [anoAtual]).sort((a, b) => b - a);
    const painel = abrirPainel(`
      <h2>${ic("star-fill")} Gasto de estética e extras</h2>
      <div class="aviso ${cfg.gravacao === "copia" ? "amarelo" : "azul"}">${ic("info-circle")}<span>Estacionamento, limpeza e perfumaria, acessórios, acabamentos, adesivos… Grava na aba <b>Estética e Extras</b> da planilha ${cfg.gravacao === "copia" ? "<b>CÓPIA</b>" : "original"} do ${esc(c.modelo)} (primeira linha vazia do ano; nada é apagado).</span></div>
      <form id="form-est">
        <div class="campos-2">
          <div class="campo"><label for="e-ano">Ano</label><select id="e-ano">${anos.map((a) => `<option ${a === anoAtual ? "selected" : ""}>${a}</option>`).join("")}</select></div>
          <div class="campo"><label for="e-valor">Valor (R$)</label><input id="e-valor" inputmode="decimal" required placeholder="0,00"></div>
        </div>
        <div class="campo"><label for="e-desc">O que foi</label><input id="e-desc" maxlength="120" required placeholder="Ex.: Estacionamento (mensal)"></div>
        <div class="acoes-linha"><button class="btn primario" type="submit">${ic("check")} Gravar</button><button class="btn" type="button" data-acao="fechar-painel">Cancelar</button></div>
      </form>`);
    painel.querySelector("#form-est").onsubmit = async (e) => {
      e.preventDefault();
      const botao = painel.querySelector("button[type=submit]");
      const dados = { categoria: "estetica", ano: painel.querySelector("#e-ano").value, descricao: painel.querySelector("#e-desc").value, valor: painel.querySelector("#e-valor").value };
      if (!confirm(`Gravar "${dados.descricao}" (R$ ${dados.valor}) em ${dados.ano}?`)) return;
      botao.disabled = true;
      try {
        const r = await Gastos.registrarGasto(c, dados);
        toast(r.mensagem, r.ok ? "verde" : "amarelo", 6000);
        fecharPainel();
        delete gastosCache[c.id];
        abaGastos(c, $("#sub-aba") || $("#conteudo-aba"), true);
      } catch (erro) {
        toast(erro.message, erro instanceof Gastos.TravaDeGravacao ? "amarelo" : "vermelho", 7000);
        botao.disabled = false;
      }
    };
  }

  // ---------------------------------------------------------------- ajustes
  async function painelAjustes() {
    const cfg = await Ponte.config();
    const tema = document.documentElement.dataset.tema;
    const registro = (await Ponte.registro().catch(() => "")) || "";
    const nomes = { desligada: "Desligada (só consulta)", copia: "Cópia (ensaio)", original: "Planilha original" };
    const painel = abrirPainel(`
      <h2>${ic("cog")} Ajustes</h2>
      <div class="secao-titulo" style="margin-top:0">Tema</div>
      <div class="segmentos" role="group" aria-label="Tema">
        ${[["escuro", "Escuro", "moon"], ["claro", "Claro", "sun"], ["sistema", "Sistema", "desktop"]].map(([k, n, i]) => `<button type="button" data-tema="${k}" aria-pressed="${tema === k}">${ic(i)} ${n}</button>`).join("")}
      </div>
      <div class="secao-titulo">Conexão</div>
      <dl class="definicoes">
        <dt>Rodando em</dt><dd>${cfg.plataforma === "android" ? "App Android" : cfg.plataforma === "web" ? "Site (sua conta Google)" : "PC (servidor local)"}</dd>
        <dt>Conta do Google</dt><dd>${esc(cfg.conta || "—")}</dd>
        <dt>Gravação</dt><dd>${nomes[cfg.gravacao] || cfg.gravacao}</dd>
      </dl>
      ${cfg.plataforma === "web" ? `
      <div class="segmentos" role="group" aria-label="Gravação">
        <button type="button" data-grav="original" aria-pressed="${cfg.gravacao === "original"}">${ic("pencil")} Pode gravar</button>
        <button type="button" data-grav="desligada" aria-pressed="${cfg.gravacao === "desligada"}">${ic("eye")} Só consulta</button>
      </div>
      <p style="color:var(--muted);font-size:13px">Antes de cada gravação o PITBOX guarda uma cópia da aba em <b>PITBOX/Backups</b> no seu Drive.</p>
      <div class="acoes-linha"><button class="btn" type="button" id="sair-google">${ic("sign-out")} Sair da conta Google</button></div>`
      : `<p style="color:var(--muted);font-size:13px;margin-top:0">A gravação só é ligada por quem tem o app: no PC, em <code>dados/config.json</code> (<code>"gravacao": "copia"</code> ou <code>"original"</code>); no celular, ao gerar o APK.</p>`}
      <div class="secao-titulo">Registro de gravações</div>
      <div class="registro">${esc(registro.trim() || "Nenhuma gravação ainda.")}</div>
      <div class="acoes-linha"><button class="btn" type="button" data-acao="limpar-cache">${ic("refresh")} Limpar dados guardados</button></div>
      <p style="color:var(--muted);font-size:12px">PITBOX 1.0 · planilhas e fotos do Google Drive</p>`);
    painel.querySelectorAll("[data-grav]").forEach((b) => b.onclick = () => {
      localStorage.setItem("pitbox_web_gravacao", b.dataset.grav);
      Ponte.esquecerConfig();
      painel.querySelectorAll("[data-grav]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      toast(b.dataset.grav === "original" ? "Gravação ligada neste aparelho." : "Só consulta neste aparelho.");
    });
    const sair = painel.querySelector("#sair-google");
    if (sair) sair.onclick = () => { GoogleWeb.sair(); Dados.limparCache(); location.hash = "#/"; location.reload(); };
    painel.querySelectorAll("[data-tema]").forEach((b) => b.onclick = () => {
      document.documentElement.dataset.tema = b.dataset.tema;
      localStorage.setItem("pitbox_tema", b.dataset.tema);
      painel.querySelectorAll("[data-tema]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    });
  }

  // ---------------------------------------------------------------- banco de peças
  async function telaPecas() {
    document.body.classList.remove("na-ficha");
    await Pecas.preparar();
    $("#topo-titulo").textContent = "Peças";
    tela.innerHTML = `
      <h1 class="titulo-tela">Banco de peças</h1>
      <p class="subtitulo">${Pecas.temCentral() ? "Planilha PITBOX · Peças + histórico de manutenções dos carros" : "Códigos das peças do histórico de manutenções dos carros"}</p>
      <div class="busca"><span>${ic("search")}</span><input id="busca-pecas" type="search" placeholder="Buscar por código, peça, fabricante ou carro" autocomplete="off"></div>
      <div id="lista-pecas"><div class="bloco esqueleto" style="height:200px"></div></div>`;
    let pecas = [];
    try { pecas = await Pecas.listar(CARROS); } catch (e) { $("#lista-pecas").innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
    const desenhar = (filtro) => {
      const f = Dados.slug(filtro);
      const achadas = pecas.filter((p) => !f || Dados.slug([p.codigo, p.peca, p.fabricante, p.carro, p.servico].join(" ")).includes(f));
      $("#lista-pecas").innerHTML = !pecas.length
        ? `<div class="vazio">${ic("box")}Nenhum código de peça registrado ainda.<br>Ao cadastrar uma manutenção, preencha <b>Códigos das peças</b>: elas aparecem aqui para consulta.</div>`
        : !achadas.length ? `<div class="vazio">Nada encontrado para "${esc(filtro)}".</div>`
        : `<ul class="lista pecas">${achadas.map((p) => `
          <li><div class="linha">
            <span class="ic-arq">${ic("box")}</span>
            <span class="txt"><b><span class="codigo-mono">${esc(p.codigo)}</span> ${esc(p.peca)}</b>
              <small>${[p.fabricante, p.carro, p.data, p.servico, p.km ? `${Number(p.km).toLocaleString("pt-BR")} km` : "", p.oficina].filter(Boolean).map(esc).join(" · ")}</small></span>
            ${p.valor ? `<span class="val">${brl.format(p.valor)}</span>` : ""}
            ${p.notas && p.notas[0] ? `<a class="btn-icone" href="https://drive.google.com/file/d/${p.notas[0]}/view" data-fora aria-label="Nota fiscal">${ic("file-pdf")}</a>` : ""}
          </div></li>`).join("")}</ul>`;
    };
    desenhar("");
    $("#busca-pecas").oninput = (e) => desenhar(e.target.value);
  }

  // ---------------------------------------------------------------- estudos (js/estudos.js: áreas → grupos → tópicos)
  const icEst = (nome, classe = "") => `<span class="est-icone ${classe}" aria-hidden="true">${ic(nome)}</span>`;
  const areasEstudos = () => `<div class="est-areas">${Estudos.SECOES.map((s) => {
    const tps = Estudos.topicos(s), prontos = tps.filter((x) => x.html).length;
    return `<a class="est-area${tps.length ? "" : " vazia"}" href="#/estudos/${s.id}">
      ${icEst(s.icone, "grande")}
      <span class="est-area-txt"><b>${esc(s.nome)}</b><small>${esc(s.resumo)}</small>
        <span class="est-conta">${tps.length ? `${prontos} de ${tps.length} tópicos prontos` : "em breve"}</span></span>
      <span class="est-grupos-ic">${s.grupos.map((g) => ic(g.icone)).join("")}</span>
    </a>`;
  }).join("")}</div>`;
  function telaEstudos(idArea, idTopico) {
    document.body.classList.remove("na-ficha");
    const area = idArea && Estudos.secao(idArea);
    const caminho = (itens) => `<nav class="est-trilha" aria-label="Caminho">${itens.map(([nome, href]) => href ? `<a href="${href}">${esc(nome)}</a>` : `<span>${esc(nome)}</span>`).join(`<span class="sep">›</span>`)}</nav>`;
    if (!area) {                                         // #/estudos: as áreas
      $("#topo-titulo").textContent = "Estudos";
      tela.innerHTML = `
        <h1 class="titulo-tela">Estudos</h1>
        <p class="subtitulo">Mecânica e elétrica do carro, por sistema: desenhos, fórmulas e exemplos com os carros da garagem.</p>
        ${areasEstudos()}`;
      return;
    }
    const tps = Estudos.topicos(area);
    const topico = idTopico && tps.find((x) => x.id === idTopico);
    if (!topico) {                                       // #/estudos/<área>: grupos e tópicos
      $("#topo-titulo").textContent = area.nome;
      tela.innerHTML = `
        ${caminho([["Estudos", "#/estudos"], [area.nome]])}
        <header class="est-cabeca">${icEst(area.icone, "grande")}<div><h1 class="titulo-tela">${esc(area.nome)}</h1><p class="subtitulo">${esc(area.resumo)}</p></div></header>
        ${!area.grupos.length ? `<div class="vazio">${ic(area.icone)}Esta área ainda não tem tópicos. Me diga o que estudar aqui.</div>` : area.grupos.map((g) => `
          <section class="est-grupo">
            <h2 class="est-grupo-tit">${icEst(g.icone, "pequeno")}${esc(g.nome)}<span>${g.topicos.filter((x) => x.html).length}/${g.topicos.length}</span></h2>
            <div class="est-topicos">${g.topicos.map((x) => `
              <a class="est-topico${x.html ? "" : " em-breve"}" href="#/estudos/${area.id}/${x.id}">
                ${icEst(x.icone)}
                <span><b>${esc(x.titulo)}</b><small>${esc(x.resumo)}</small>${x.html ? "" : `<span class="est-selo">em breve</span>`}</span>
              </a>`).join("")}</div>
          </section>`).join("")}`;
      return;
    }
    $("#topo-titulo").textContent = topico.titulo;      // #/estudos/<área>/<tópico>
    const prontos = tps.filter((x) => x.html), i = prontos.findIndex((x) => x.id === topico.id);
    const ant = i > 0 ? prontos[i - 1] : null, prox = i >= 0 && i < prontos.length - 1 ? prontos[i + 1] : null;
    const navLink = (x, rot) => x ? `<a class="est-nav-link" href="#/estudos/${area.id}/${x.id}">${icEst(x.icone, "pequeno")}<span><small>${rot}</small><b>${esc(x.titulo)}</b></span></a>` : "<span></span>";
    tela.innerHTML = `
      ${caminho([["Estudos", "#/estudos"], [area.nome, `#/estudos/${area.id}`], [topico.grupo.nome]])}
      <header class="est-cabeca">${icEst(topico.icone, "grande")}<div><h1 class="titulo-tela">${esc(topico.titulo)}</h1><p class="subtitulo">${esc(topico.resumo)}</p></div></header>
      <article class="est-artigo">${topico.html || `<div class="vazio">${ic(topico.icone)}Este tópico ainda vai ser escrito.</div>`}</article>
      <nav class="est-nav" aria-label="Outros tópicos">${navLink(ant, "anterior")}${navLink(prox, "próximo")}</nav>`;
  }

  // ---------------------------------------------------------------- roteamento e eventos
  async function rotear() {
    const [, rota, id, aba, sub] = location.hash.split("/");
    const c = rota === "carro" && CARROS.find((x) => x.id === id);
    const nomeAba = { manutencoes: "as manutenções", fotos: "as fotos", eventos: "os eventos", arquivos: "os arquivos" }[aba];
    const msg = c ? (tela.dataset.carro === id && nomeAba ? `Carregando ${nomeAba} do ${c.modelo}…` : `Abrindo o ${c.modelo}…`)
      : rota === "pecas" ? "Carregando o banco de peças…" : rota === "estudos" ? "Abrindo os estudos…" : rota === "obd2" ? "Abrindo o OBD2…"
      : rota === "garagem" ? "Abrindo a garagem…" : "Abrindo o PITBOX…";
    return Carga.durante(msg, () => rotearAgora(rota, id, aba, sub));
  }
  async function rotearAgora(rota, id, aba, sub) {
    const voltar = $(".voltar");
    // site sem login: só os Estudos (puro conteúdo, não falam com o Google); o resto pede a entrada
    if (semConta && rota !== "estudos") { telaEntrar(); return; }
    document.body.classList.remove("na-entrada");
    if (rota === "carro" && aba !== "obd2") {
      voltar.hidden = false;
      await telaCarro(id, aba || "ficha", sub);
    } else if (rota === "obd2" || (rota === "carro" && aba === "obd2")) {
      voltar.hidden = false;
      delete tela.dataset.carro;
      tela.classList.remove("entrando"); void tela.offsetWidth; tela.classList.add("entrando");
      await telaObd2(id);
      scrollTo(0, 0);
    } else if (rota === "garagem") {
      voltar.hidden = false;
      delete tela.dataset.carro;
      tela.classList.remove("entrando"); void tela.offsetWidth; tela.classList.add("entrando");
      await telaGaragem();
      scrollTo(0, 0);
    } else if (rota === "estudos") {
      voltar.hidden = false;
      delete tela.dataset.carro;
      tela.classList.remove("entrando"); void tela.offsetWidth; tela.classList.add("entrando");
      telaEstudos(id, aba);
      scrollTo(0, 0);
    } else if (rota === "pecas") {
      voltar.hidden = false;
      delete tela.dataset.carro;
      tela.classList.remove("entrando"); void tela.offsetWidth; tela.classList.add("entrando");
      await telaPecas();
      scrollTo(0, 0);
    } else {
      voltar.hidden = true;
      delete tela.dataset.carro;
      tela.classList.remove("entrando"); void tela.offsetWidth; tela.classList.add("entrando");
      await telaInicio();
      scrollTo(0, 0);
    }
  }

  document.addEventListener("click", async (e) => {
    const fora = e.target.closest("a[data-fora]");
    if (fora) { e.preventDefault(); Ponte.abrirFora(fora.href); return; }
    const local = e.target.closest("a[data-fora-local]");
    if (local && Ponte.nativo) { /* no app, abre na própria tela */ return; }
    if (local) { e.preventDefault(); window.open(local.getAttribute("href"), "_blank"); return; }
    const b = e.target.closest("[data-acao]");
    if (!b) return;
    const acao = b.dataset.acao;
    if (acao === "voltar") { location.hash = location.hash.startsWith("#/carro") ? "#/garagem" : "#/"; }
    if (acao === "ajustes") painelAjustes();
    if (acao === "fechar-painel") fecharPainel();
    if (acao === "nova-manutencao") painelNovaManutencao(CARROS.find((c) => c.id === tela.dataset.carro));
    if (acao === "novo-carro") painelNovoCarro();
    if (acao === "trocar-capa") painelCapa(CARROS.find((x) => x.id === (b.dataset.carro || tela.dataset.carro)));
    if (acao === "config-carro") { e.preventDefault(); painelConfigCarro(CARROS.find((x) => x.id === (b.dataset.carro || tela.dataset.carro)), b.dataset.foco); }
    if (acao === "novo-estetica") painelNovoGastoEstetica(CARROS.find((c) => c.id === tela.dataset.carro));
    if (acao === "limpar-cache") { Dados.limparCache(); toast("Dados guardados apagados do aparelho (o Drive não muda)."); }
    if (acao === "atualizar") {
      b.classList.add("girando");
      Object.keys(gastosCache).forEach((k) => delete gastosCache[k]);
      Object.keys(fotosCache).forEach((k) => delete fotosCache[k]);
      Object.keys(arquivosCache).forEach((k) => delete arquivosCache[k]);
      Object.keys(manutCache).forEach((k) => delete manutCache[k]);
      Object.keys(eventosCache).forEach((k) => delete eventosCache[k]);
      delete tela.dataset.carro;
      Dados.limparCache();
      try { await Carga.durante("Atualizando os dados do Drive…", rotear); toast("Dados atualizados do Drive."); } finally { b.classList.remove("girando"); }
    }
  });
  $("#veu").addEventListener("click", fecharPainel);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#painel").hidden) fecharPainel(); });
  Dados.aoMudarOffline((v) => ($("#selo-offline").hidden = !v));
  window.addEventListener("hashchange", rotear);

  /** Botão Voltar do Android: fecha o que está aberto; devolve true se tratou. */
  window.pitboxVoltar = () => {
    if (!$("#lupa").hidden) { $("#lupa").hidden = true; return true; }
    if (!$("#painel").hidden) { fecharPainel(); return true; }
    if (location.hash.startsWith("#/carro")) { location.hash = "#/"; return true; }
    return false;
  };

  // ---------------------------------------------------------------- entrada (modo site)
  /** Site aberto sem login: só os Estudos funcionam (ver rotearAgora). */
  let semConta = false;
  /** Primeira tela do site: o que o PITBOX faz e o botão "Entrar com Google" (permissão drive.file). */
  async function telaEntrar() {
    document.body.classList.remove("na-ficha");
    document.body.classList.add("na-entrada");
    $(".voltar").hidden = true;
    $("#topo-titulo").textContent = "";
    const temId = await GoogleWeb.temClientId();
    tela.innerHTML = `
      <section class="entrada">
        <img class="entrada-icone" src="img/icone-64.png" alt="" width="72" height="72">
        <h1>Sua garagem no seu Google Drive</h1>
        <p class="entrada-sub">Manutenções, gastos, fotos, eventos e a ficha técnica de cada carro. Tudo fica em planilhas e pastas na <b>sua</b> conta Google.</p>
        <ul class="entrada-lista">
          <li>${ic("lock")}<span><b>Privado:</b> o PITBOX só enxerga a pasta <b>PITBOX</b> que ele mesmo cria no seu Drive. O resto do seu Drive fica fora do alcance dele.</span></li>
          <li>${ic("check-circle")}<span><b>Sem cadastro, sem servidor:</b> os dados ficam com você e não passam por nenhum servidor do PITBOX.</span></li>
          <li>${ic("history")}<span><b>Nunca apaga:</b> o PITBOX só acrescenta e guarda uma cópia antes de cada gravação.</span></li>
        </ul>
        ${temId ? `<button class="btn primario entrada-botao" type="button" id="entrar-google">
            <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            Entrar com Google</button>`
          : `<div class="aviso amarelo">${ic("exclamation-triangle")}<span>Este PITBOX ainda não foi ligado a um projeto do Google. Quem publicou o site precisa pôr o ID do cliente em <code>dados/web.json</code> (passo a passo em <code>web/LEIAME.md</code>).</span></div>`}
        <p class="entrada-nota">Ao entrar, o Google pergunta se o PITBOX pode criar e ver os arquivos <i>que ele mesmo criar</i> no seu Drive.</p>
        <a class="btn entrada-estudos" href="#/estudos">${ic("e:estudos")} Ver os Estudos sem entrar</a>
      </section>`;
    const b = $("#entrar-google");
    if (b) b.onclick = async () => {
      b.disabled = true;
      try { await GoogleWeb.entrar(true); Ponte.esquecerConfig(); location.reload(); }
      catch (e) { toast(e.message, "vermelho", 8000); b.disabled = false; }
    };
  }

  // ---------------------------------------------------------------- partida
  async function iniciar() {
    const inicio = performance.now();
    try {
      if (Ponte.web) {
        // site: cada pessoa entra com a própria conta Google; nada do carros.json (que é do dono do PC/APK)
        passoAbertura(.12, "Conectando ao Google…");
        await GoogleWeb.configurar();
        if (!GoogleWeb.conectado()) {
          semConta = true;
          if (location.hash.startsWith("#/estudos")) await rotear(); else telaEntrar();
          throw null;
        }
        GoogleWeb.observarMiniaturas();
        passoAbertura(.25, "Abrindo o seu PITBOX no Drive…");
        await GoogleWeb.raiz();
        CADASTRO = [];
      } else {
        passoAbertura(.12, "Lendo a garagem…");
        const cadastroJson = await (await fetch("dados/carros.json")).json();
        CADASTRO = cadastroJson.carros;
        Pecas.configurar(cadastroJson.planilha_pecas);
      }
      passoAbertura(.3, "Buscando os carros no Drive…");
      CARROS = CADASTRO;
      // a ficha da planilha, a capa da pasta Capa e os carros novos do construtor vêm do Drive (até 5 s na abertura)
      const descoberta = Dados.descobrirCarros(CADASTRO).then((lista) => (CARROS = lista)).catch((e) => console.warn("descoberta", e));
      await Promise.race([descoberta, new Promise((ok) => setTimeout(ok, 5000))]);
      passoAbertura(.75, "Montando a tela…");
      await rotear();
      passoAbertura(1, "Pronto");
      descoberta.then(() => { if (!location.hash.startsWith("#/carro")) rotear(); });
      // PC com adaptador OBD2 configurado: lê o KM sozinho ao abrir (sem avisos se o carro não estiver conectado)
      descoberta.then(async () => {
        const cfg = await Ponte.config();
        const carro = cfg.obd && CARROS.find((x) => x.id === cfg.obd);
        if (carro && carro.planilha) lerKmObd(carro, false);
      });
    } catch (e) {
      if (e) tela.innerHTML = `<div class="vazio">${ic("exclamation-triangle")}Não consegui abrir o app: ${esc(e.message)}</div>`;
    }
    const abertura = $(".abertura");
    if (document.documentElement.hasAttribute("data-abertura")) {
      const espera = Math.max(0, 2300 - (performance.now() - inicio));
      setTimeout(() => {
        abertura.classList.add("saindo");
        setTimeout(() => { delete document.documentElement.dataset.abertura; abertura.classList.remove("saindo"); }, 550);
      }, espera);
    }
  }
  iniciar();
})();

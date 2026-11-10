/* Catálogo de peças do carro: aba "Catálogo de peças" da planilha de gastos do carro (criada pelo app na primeira
   peça cadastrada). Uma linha por peça, separada por sistema:
     A Sistema | B Nome técnico | C Código / nº de série | D Fabricante | E Equivalente (outra referência) |
     F Observações | G Registrado em
   Gravação: mesmo caminho e mesmas travas de gastos.js / manutencoes.js (lógica da Métrea, ADR 0006): chave ligada;
   a aba é criada só se não existir; cabeçalho conferido; peça repetida (mesmo código no mesmo sistema) recusada;
   ≤ 10 gravações/hora; a linha nova vai na primeira linha VAZIA (conferida logo antes); nada é apagado nem
   sobrescrito; backup antes, releitura e registro depois. */
const Catalogo = (() => {
  const ABA = "Catálogo de peças";
  const CABECALHO = ["Sistema", "Nome técnico", "Código / nº de série", "Fabricante", "Equivalente", "Observações", "Registrado em"];
  // [nome, ícone (ic), termos dos grupos antigos de dados/pecas-catalogo.json que caem nele]
  const SISTEMAS = [
    ["Motor", "c:motor", ["motor"]],
    ["Câmbio e embreagem", "c:cambio", ["cambio", "embreagem", "transmissao"]],
    ["Suspensão", "truck", ["suspensao"]],
    ["Direção", "c:volante", ["direcao"]],
    ["Freios", "circle", ["freio"]],
    ["Arrefecimento", "c:gota", ["arrefecimento"]],
    ["Alimentação", "c:bomba", ["alimentacao", "injecao", "combustivel"]],
    ["Ignição", "bolt", ["ignicao"]],
    ["Elétrica", "lightbulb", ["eletrica"]],
    ["Escapamento", "c:consumo", ["escap"]],
    ["Filtros e fluidos", "c:oleo", ["filtro", "fluido", "oleo"]],
    ["Rodas e pneus", "c:pneu", ["roda", "pneu"]],
    ["Carroceria", "c:carro", ["carroceria", "lataria"]],
    ["Interior", "user", ["interior", "acabamento"]],
    ["Outras", "box", []],
  ];
  const NOMES = SISTEMAS.map((s) => s[0]);
  const T = (m) => new Gastos.TravaDeGravacao(m);
  const vazio = (v) => v === undefined || v === null || String(v).trim() === "";
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const semFormula = (v) => (typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : v);

  /** O sistema de um grupo antigo ("Suspensão e transmissão" → Suspensão) ou de um nome de peça ("Disco de freio" →
      Freios); sem par, devolve `padrao` (o próprio texto, se não vier). */
  function sistemaDe(texto, padrao) {
    const g = norm(texto);
    if (!g) return "Outras";
    const exato = NOMES.find((n) => norm(n) === g);
    if (exato) return exato;
    const achado = SISTEMAS.find(([, , termos]) => termos.some((t) => g.includes(t)));
    return achado ? achado[0] : (padrao ?? texto);
  }
  const iconeDe = (sistema) => (SISTEMAS.find((s) => s[0] === sistema) || SISTEMAS[SISTEMAS.length - 1])[1];

  /** Lê a aba (lista vazia se ainda não existe). */
  async function ler(carro, destino = "original") {
    if (!carro.planilha || !carro.planilha[destino]) return [];
    const url = `${Dados.SHEETS}/${carro.planilha[destino]}/values/${encodeURIComponent(`'${ABA}'!A1:G1000`)}?valueRenderOption=UNFORMATTED_VALUE`;
    let valores;
    try { valores = (await Dados.lerUrl(url)).values || []; } catch (e) {
      if (e.status === 400) return [];               // a aba ainda não existe
      throw e;
    }
    return valores.slice(1).map((l, i) => ({
      linha: i + 2, sistema: String(l[0] || "").trim() || "Outras", peca: String(l[1] ?? "").trim(), codigo: String(l[2] ?? "").trim(),
      fabricante: String(l[3] ?? "").trim(), ref: String(l[4] ?? "").trim(), obs: String(l[5] ?? "").trim(), origem: "catalogo",
    })).filter((p) => p.peca || p.codigo);
  }

  // ---------------------------------------------------------------- o ÚNICO caminho de escrita do catálogo
  async function registrar(carro, d) {
    const cfg = await Ponte.config();
    const modo = cfg.gravacao;
    if (modo !== "copia" && modo !== "original") throw T("A gravação está desligada.");
    const planilhaId = carro.planilha && carro.planilha[modo];
    if (!planilhaId) throw T(modo === "copia" ? "Este carro não tem uma planilha cópia cadastrada para o ensaio." : "Este carro ainda não tem planilha.");
    const p = {
      sistema: String(d.sistema || "").trim(), peca: String(d.peca || "").trim(), codigo: String(d.codigo || "").trim(),
      fabricante: String(d.fabricante || "").trim(), ref: String(d.ref || "").trim(), obs: String(d.obs || "").trim(),
    };
    if (!NOMES.includes(p.sistema)) throw T("Escolha o sistema da peça.");
    if (!p.peca || p.peca.length > 120) throw T("Escreva o nome técnico da peça (até 120 letras).");
    if (!p.codigo || p.codigo.length > 60) throw T("Escreva o código / número de série (até 60 letras).");
    if (p.fabricante.length > 60 || p.ref.length > 120 || p.obs.length > 300) throw T("Texto longo demais.");
    const agora = Date.now();
    const historico = JSON.parse(localStorage.getItem("pitbox_gravacoes") || "[]").filter((t) => agora - t < 3600e3);
    if (historico.length >= 10) throw T("Já foram 10 gravações na última hora: espere um pouco.");
    const url = (faixa) => `${Dados.SHEETS}/${planilhaId}/values/${encodeURIComponent(`'${ABA}'!${faixa}`)}`;

    // 1. a aba existe? senão, cria (só ela) com o cabeçalho
    const info = await Ponte.google("GET", `${Dados.SHEETS}/${planilhaId}?fields=sheets.properties(sheetId,title)`);
    let lidos;
    if (!(info.sheets || []).some((s) => s.properties.title === ABA)) {
      await Ponte.google("POST", `${Dados.SHEETS}/${planilhaId}:batchUpdate`, { requests: [{ addSheet: { properties: { title: ABA, gridProperties: { frozenRowCount: 1 } } } }] });
      await Ponte.google("PUT", url("A1:G1") + "?valueInputOption=RAW", { range: `'${ABA}'!A1:G1`, values: [CABECALHO] });
      lidos = [CABECALHO];
    } else {
      lidos = (await Ponte.google("GET", url("A1:G1000") + "?valueRenderOption=UNFORMATTED_VALUE")).values || [];
      const cab = (lidos[0] || []).map((c) => String(c).trim());
      if (CABECALHO.some((c, i) => cab[i] !== c)) throw T(`O cabeçalho da aba ${ABA} não é o esperado. Nada foi gravado.`);
      if (lidos.slice(1).some((l) => norm(l[0]) === norm(p.sistema) && norm(l[2]) === norm(p.codigo)))
        throw T(`O código ${p.codigo} já está no catálogo (${p.sistema}).`);
    }
    // 2. backup da aba antes de gravar
    const carimbo = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    await Ponte.guardar("backup", `${carro.id}_catalogo_${carimbo}_${modo}.json`, JSON.stringify({ planilha: planilhaId, aba: ABA, valores: lidos }));
    // 3. primeira linha vazia (depois da última preenchida), conferida logo antes de gravar
    let linha = lidos.length + 1;
    while (lidos[linha - 1] && lidos[linha - 1].some((c) => !vazio(c))) linha++;
    const agoraLa = ((await Ponte.google("GET", url(`A${linha}:G${linha}`))).values || [[]])[0] || [];
    if (agoraLa.some((c) => !vazio(c))) throw T("A aba mudou agora há pouco (outra pessoa gravando?). Nada foi gravado.");
    // 4. grava (RAW: código fica texto, sem virar número nem fórmula)
    const valores = [p.sistema, p.peca, p.codigo, p.fabricante, p.ref, p.obs, new Date().toLocaleString("pt-BR")].map(semFormula);
    await Ponte.google("PUT", url(`A${linha}:G${linha}`) + "?valueInputOption=RAW", { range: `'${ABA}'!A${linha}:G${linha}`, values: [valores] });
    historico.push(agora);
    localStorage.setItem("pitbox_gravacoes", JSON.stringify(historico));
    // 5. relê e confere
    const gravada = ((await Ponte.google("GET", url(`A${linha}:G${linha}`))).values || [[]])[0] || [];
    const ok = [p.peca, valores[1]].includes(String(gravada[1] || "").trim());
    await Ponte.guardar("registro", "registro", [new Date().toISOString(), cfg.plataforma, carro.id, new Date().getFullYear(), `${ABA}!${linha}`,
      `"${(p.codigo + " " + p.peca).replace(/"/g, "'")}"`, "", modo, ok ? "ok" : "CONFERIR"].join(";"));
    return { ok, linha, mensagem: ok ? `Peça gravada no catálogo (${p.sistema}, linha ${linha}).` : `Enviada à linha ${linha}, mas a conferência não bateu: confira a planilha.` };
  }

  return { ler, registrar, sistemaDe, iconeDe, SISTEMAS, NOMES, ABA, CABECALHO };
})();

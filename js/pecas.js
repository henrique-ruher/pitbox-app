/* Banco de peças: uma planilha central "PITBOX · Peças" (na pasta Carros), aba "Peças", uma linha por peça usada:
     A Código | B Peça | C Fabricante | D Valor | E Carro | F Data | G Serviço | H Km | I Oficina / loja |
     J Nota fiscal (IDs) | K Registrado em
   O app acha a planilha sozinho pelo nome (ou pelo ID em carros.json → "planilha_pecas"). A conta do PITBOX não cria
   planilhas: crie pelo construtor (ação criarPlanilhaPecas) ou à mão no Drive, com esse nome, dentro de Carros.
   Cada manutenção com códigos de peça grava aqui (mesmas travas: chave ligada, cabeçalho conferido, primeiras
   linhas VAZIAS conferidas logo antes, nunca apaga). A consulta (tela Peças) junta a planilha central com os
   códigos da coluna L do histórico de cada carro, então funciona mesmo antes da planilha central existir. */
const Pecas = (() => {
  const ABA = "Peças";
  const CAB = ["Código", "Peça", "Fabricante", "Valor", "Carro", "Data", "Serviço", "Km", "Oficina / loja", "Nota fiscal (IDs)", "Registrado em"];
  const vazio = (v) => v === undefined || v === null || String(v).trim() === "";
  const NOME = "PITBOX · Peças";
  let CENTRAL = null, procurada = false;
  const configurar = (id) => { CENTRAL = id && /^[\w-]{20,}$/.test(id) ? id : null; };
  /** A planilha central: a do carros.json ou a que tem o nome NOME no Drive. */
  async function preparar() {
    if (CENTRAL || procurada) return CENTRAL;
    procurada = true;
    try {
      const q = new URLSearchParams({ q: `name='${NOME}' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`, fields: "files(id)", pageSize: 5 });
      const j = await Dados.lerUrl(`https://www.googleapis.com/drive/v3/files?${q}`);
      if (j.files && j.files[0]) CENTRAL = j.files[0].id;
    } catch (e) { /* sem central */ }
    return CENTRAL;
  }
  const url = (faixa) => `${Dados.SHEETS}/${CENTRAL}/values/${encodeURIComponent(`'${ABA}'!${faixa}`)}`;

  /** Lança as peças de uma manutenção na planilha central. Devolve a mensagem (ou "" se não há planilha central). */
  async function registrar(carro, man, codigos) {
    await preparar();
    if (!CENTRAL || !codigos.length) return "";
    const cfg = await Ponte.config();
    if (cfg.gravacao !== "copia" && cfg.gravacao !== "original") throw new Gastos.TravaDeGravacao("A gravação está desligada.");
    let lidos;
    try { lidos = (await Ponte.google("GET", url("A1:K5000"))).values || []; }
    catch (e) { if (e.status === 400) throw new Gastos.TravaDeGravacao(`A planilha ${NOME} não tem a aba "${ABA}".`); throw e; }
    const cab = (lidos[0] || []).map((c) => String(c).trim());
    if (!lidos.length || cab.every(vazio)) {
      await Ponte.google("PUT", url("A1:K1") + "?valueInputOption=RAW", { range: `'${ABA}'!A1:K1`, values: [CAB] });
      lidos[0] = CAB;
    } else if (CAB.some((c, i) => cab[i] !== c)) {
      throw new Gastos.TravaDeGravacao("O cabeçalho do banco de peças não é o esperado. Nada foi lançado lá.");
    }
    const ini = lidos.length + 1, fim = ini + codigos.length - 1;
    const la = (await Ponte.google("GET", url(`A${ini}:K${fim}`))).values || [];
    if (la.some((l) => l.some((c) => !vazio(c)))) throw new Gastos.TravaDeGravacao("O banco de peças mudou agora há pouco. Nada foi lançado lá.");
    const [a, m, d] = man.data.split("-");
    const nome = `${carro.marca_nome || ""} ${carro.modelo || carro.id}`.trim();
    const linhas = codigos.map((p) => [p.codigo, p.peca, p.fabricante, p.valor || "", nome, `${d}/${m}/${a}`, man.servico,
      man.km === "" || man.km == null ? "" : +String(man.km).replace(/\D/g, "") || String(man.km), String(man.oficina || ""), (man.notas || []).join(" "),
      new Date().toLocaleString("pt-BR")].map((v, i) => (i === 5 || typeof v !== "string" || !/^[=+\-@]/.test(v) ? v : "'" + v)));
    await Ponte.google("PUT", url(`A${ini}:K${fim}`) + "?valueInputOption=USER_ENTERED", { range: `'${ABA}'!A${ini}:K${fim}`, values: linhas });
    await Ponte.guardar("registro", "registro", [new Date().toISOString(), cfg.plataforma, carro.id, a, `${ABA}!${ini}-${fim}`, `"${codigos.length} peça(s)"`, "", cfg.gravacao, "ok"].join(";"));
    return `${codigos.length} peça(s) no banco de peças.`;
  }

  /** Todas as peças conhecidas: planilha central + códigos dos históricos (sem repetir o que já está na central). */
  async function listar(carros) {
    await preparar();
    const lista = [];
    if (CENTRAL) {
      try {
        const v = (await Dados.lerUrl(url("A1:K5000") + "?valueRenderOption=UNFORMATTED_VALUE")).values || [];
        v.slice(1).forEach((l) => { if (!vazio(l[0])) lista.push({ codigo: String(l[0]), peca: l[1] || "", fabricante: l[2] || "", valor: +l[3] || 0, carro: l[4] || "", data: String(l[5] || ""), servico: l[6] || "", km: l[7] || "", oficina: l[8] || "", notas: String(l[9] || "").split(/\s+/).filter(Boolean), origem: "banco" }); });
      } catch (e) { /* sem a central, segue com os históricos */ }
    }
    const chave = (p) => `${String(p.codigo).toLowerCase()}|${p.carro}|${p.servico}`;
    const ja = new Set(lista.map(chave));
    for (const c of carros.filter((x) => x.planilha)) {
      let hist = [];
      try { hist = await Manutencoes.ler(c); } catch (e) { continue; }
      const nome = `${c.marca_nome || ""} ${c.modelo || c.id}`.trim();
      for (const m of hist) for (const p of m.codigos) {
        const item = { ...p, carro: nome, data: m.data.split("-").reverse().join("/"), servico: m.servico, km: m.km, oficina: m.oficina, notas: m.notas, origem: "historico" };
        if (!ja.has(chave(item))) { ja.add(chave(item)); lista.push(item); }
      }
    }
    return lista;
  }

  return { configurar, preparar, registrar, listar, temCentral: () => !!CENTRAL, CAB, ABA, NOME };
})();

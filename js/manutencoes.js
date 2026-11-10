/* Manutenções: o registro detalhado de cada serviço, na aba "Histórico de manutenções" da planilha de gastos do carro
   (criada pelo app na primeira gravação; as abas que já existem não mudam). Colunas:
     A Data | B Km | C Serviço | D Peças / itens | E Valor | F Oficina / quem fez | G Observações |
     H Pasta de fotos (link) | I Fotos (IDs do Drive) | J Registrado em | K Nota fiscal (IDs do Drive) |
     L Códigos das peças (uma peça por linha da célula: "código · peça · fabricante · valor")
   Abas antigas com só A–J ganham K e L no cabeçalho na próxima gravação (só células vazias; nada muda de lugar).
   Fotos: cada manutenção pode (1) apontar fotos que já estão no Drive (coluna I) e (2) ter uma pasta em
   <Manutenções>/Fotos das manutenções/<data> <serviço> (coluna H), onde entram as fotos novas.
   Nota fiscal: arquivos que já estão em <Manutenções>/Notas fiscais ou enviados pelo app (construtor) para
   Notas fiscais/<ano>; os IDs ficam na coluna K. Códigos das peças: coluna L e, se configurada, a planilha central
   de peças (pecas.js).

   Gravação: mesmo caminho único e mesmas travas de gastos.js (lógica da Métrea, ADR 0006): chave ligada; a aba é
   criada só se não existir; a linha nova vai na primeira linha VAZIA (conferida logo antes de gravar); nada é
   apagado nem sobrescrito (anexar nota depois só ACRESCENTA IDs na célula K); backup antes, releitura e registro
   depois. O valor também entra na coluna do ano da aba Manutenção (Gastos.registrarGasto). */
const Manutencoes = (() => {
  const ABA = "Histórico de manutenções";
  const CABECALHO = ["Data", "Km", "Serviço", "Peças / itens", "Valor", "Oficina / quem fez", "Observações",
                     "Pasta de fotos", "Fotos (IDs)", "Registrado em", "Nota fiscal (IDs)", "Códigos das peças"];
  const ANTIGO = 10;                                  // abas criadas antes de 02/11/2026 tinham só A–J
  const PASTA_FOTOS = "Fotos das manutenções";
  const PASTA_NOTAS = "Notas fiscais";
  const DRIVE = "https://www.googleapis.com/drive/v3/files";
  const T = (m) => new Gastos.TravaDeGravacao(m);
  const vazio = (v) => v === undefined || v === null || String(v).trim() === "";
  const ehId = (id) => /^[\w-]{10,}$/.test(id);

  function dataBR(v) {
    if (typeof v === "number") {                     // número de série do Sheets (dias desde 30/12/1899)
      const d = new Date(Date.UTC(1899, 11, 30) + v * 86400000);
      return d.toISOString().slice(0, 10);
    }
    const m = String(v || "").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    return String(v || "").slice(0, 10);
  }

  /** "código · peça · fabricante · valor" (uma por linha) ⇄ [{codigo, peca, fabricante, valor}] */
  const codigosParaTexto = (lista) => lista.map((p) => [p.codigo, p.peca, p.fabricante, p.valor ? String(p.valor).replace(".", ",") : ""].map((x) => String(x || "").replace(/·/g, "-").trim()).join(" · ")).join("\n");
  const textoParaCodigos = (t) => String(t || "").split(/\n+/).map((l) => l.split(" · ").map((x) => x.trim())).filter((p) => p[0])
    .map(([codigo, peca, fabricante, valor]) => ({ codigo, peca: peca || "", fabricante: fabricante || "", valor: +String(valor || "").replace(/[R$\s.]/g, "").replace(",", ".") || 0 }));

  function normalizarCodigos(lista) {
    return (lista || []).map((p) => ({
      codigo: String(p.codigo || "").trim().slice(0, 40), peca: String(p.peca || "").trim().slice(0, 80),
      fabricante: String(p.fabricante || "").trim().slice(0, 40),
      valor: p.valor === "" || p.valor == null ? 0 : +String(p.valor).replace(/[R$\s.]/g, "").replace(",", ".") || 0,
    })).filter((p) => p.codigo).slice(0, 30);
  }

  /** Lê a aba (lista vazia se ainda não existe). */
  async function ler(carro, destino = "original") {
    if (!carro.planilha || !carro.planilha[destino]) return [];
    const url = `${Dados.SHEETS}/${carro.planilha[destino]}/values/${encodeURIComponent(`'${ABA}'!A1:L500`)}?valueRenderOption=UNFORMATTED_VALUE`;
    let valores;
    try { valores = (await Dados.lerUrl(url)).values || []; } catch (e) {
      if (e.status === 400) return [];               // a aba ainda não existe
      throw e;
    }
    return valores.slice(1).map((l, i) => ({
      linha: i + 2, data: dataBR(l[0]), km: l[1] ?? "", servico: l[2] ?? "", pecas: l[3] ?? "",
      valor: typeof l[4] === "number" ? l[4] : +String(l[4] || "").replace(/[R$\s.]/g, "").replace(",", ".") || 0,
      oficina: l[5] ?? "", obs: l[6] ?? "", pasta: String(l[7] || ""), fotos: String(l[8] || "").split(/\s+/).filter(ehId),
      notas: String(l[10] || "").split(/\s+/).filter(ehId), codigos: textoParaCodigos(l[11]),
    })).filter((m) => !vazio(m.servico) || !vazio(m.data)).sort((a, b) => b.data.localeCompare(a.data));
  }

  const idDaPasta = (link) => (String(link).match(/folders\/([\w-]+)/) || [])[1] || null;

  /** As fotos de uma manutenção: as apontadas (IDs) + as da pasta dela. */
  async function fotosDe(m) {
    const ids = m.fotos.map((id) => ({ id, name: "", mimeType: "image/jpeg", webViewLink: `https://drive.google.com/file/d/${id}/view` }));
    const pasta = idDaPasta(m.pasta);
    const daPasta = pasta ? (await Dados.listarPasta(pasta)).filter(Dados.ehMidia) : [];
    return [...ids, ...daPasta];
  }

  async function criarPasta(nome, pai) {
    return Ponte.google("POST", `${DRIVE}?fields=id,webViewLink`, { name: nome, mimeType: "application/vnd.google-apps.folder", parents: [pai] });
  }

  async function subpasta(pai, nome, criar = true) {
    const achada = (await Dados.listarPasta(pai)).find((f) => f.name === nome && f.mimeType.endsWith("folder"));
    return achada || (criar ? criarPasta(nome, pai) : null);
  }

  async function pastaDeFotos(carro, nomeManutencao) {
    if (!carro.pastas.manutencoes) throw T("Este carro não tem pasta de manutenções no Drive.");
    const mae = await subpasta(carro.pastas.manutencoes, PASTA_FOTOS);
    return criarPasta(nomeManutencao, mae.id);
  }

  /** A pasta Notas fiscais/<ano> do carro (cria se faltar), para onde vão as notas enviadas pelo app. */
  async function pastaDeNotas(carro, ano) {
    if (!carro.pastas.manutencoes) throw T("Este carro não tem pasta de manutenções no Drive.");
    const notas = await subpasta(carro.pastas.manutencoes, PASTA_NOTAS);
    return subpasta(notas.id, String(ano));
  }

  /** Todas as notas que já estão em Notas fiscais (e nas subpastas por ano), para escolher. */
  async function notasNoDrive(carro) {
    if (!carro.pastas.manutencoes) return [];
    const notas = await subpasta(carro.pastas.manutencoes, PASTA_NOTAS, false);
    if (!notas) return [];
    const itens = await Dados.listarPasta(notas.id);
    const anos = itens.filter((f) => f.mimeType.endsWith("folder"));
    const dentro = (await Promise.all(anos.map((p) => Dados.listarPasta(p.id)))).flatMap((l, i) => l.map((f) => ({ ...f, pasta: anos[i].name })));
    return [...itens.filter((f) => !f.mimeType.endsWith("folder")), ...dentro].filter((f) => !f.mimeType.endsWith("folder"))
      .sort((a, b) => String(b.modifiedTime).localeCompare(String(a.modifiedTime)));
  }

  function destinoDaGravacao(cfg, carro) {
    const modo = cfg.gravacao;
    if (modo !== "copia" && modo !== "original") throw T("A gravação está desligada.");
    const planilhaId = carro.planilha && carro.planilha[modo];
    if (!planilhaId) throw T(modo === "copia" ? "Este carro não tem uma planilha cópia cadastrada para o ensaio." : "Este carro ainda não tem planilha: monte a estrutura dele com o construtor.");
    return { modo, planilhaId, url: (faixa) => `${Dados.SHEETS}/${planilhaId}/values/${encodeURIComponent(`'${ABA}'!${faixa}`)}` };
  }

  /** Lê a aba e confere o cabeçalho; aba antiga (A–J) ganha K e L (só células vazias). Devolve as linhas lidas. */
  async function lerConferido(url) {
    const lidos = (await Ponte.google("GET", url("A1:L500") + "?valueRenderOption=UNFORMATTED_VALUE")).values || [];
    const cab = (lidos[0] || []).map((c) => String(c).trim());
    if (CABECALHO.slice(0, ANTIGO).some((c, i) => cab[i] !== c)) throw T(`O cabeçalho da aba ${ABA} não é o esperado. Nada foi gravado.`);
    if (CABECALHO.slice(ANTIGO).some((c, i) => cab[ANTIGO + i] !== c)) {
      if (cab.slice(ANTIGO).some((c) => !vazio(c))) throw T(`As colunas K/L da aba ${ABA} estão ocupadas com outra coisa. Nada foi gravado.`);
      await Ponte.google("PUT", url("K1:L1") + "?valueInputOption=RAW", { range: `'${ABA}'!K1:L1`, values: [CABECALHO.slice(ANTIGO)] });
      lidos[0] = CABECALHO.slice();
    }
    return lidos;
  }

  // ---------------------------------------------------------------- o ÚNICO caminho de escrita de manutenções
  async function registrar(carro, d, { criarPastaFotos = true, lancarNoAno = true } = {}) {
    const cfg = await Ponte.config();
    const { modo, planilhaId, url } = destinoDaGravacao(cfg, carro);
    const servico = String(d.servico || "").trim();
    const valor = d.valor === "" || d.valor == null ? 0 : +String(d.valor).replace(/[R$\s.]/g, "").replace(",", ".");
    if (!servico || servico.length > 120) throw T("Escreva o serviço (até 120 letras).");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.data || "")) throw T("Data inválida.");
    if (isNaN(valor) || valor < 0 || valor >= 1e6) throw T("Valor inválido.");
    const fotos = (d.fotos || []).filter(ehId).slice(0, 60);
    const notas = (d.notas || []).filter(ehId).slice(0, 20);
    const codigos = normalizarCodigos(d.codigos);

    // 1. a aba existe? senão, cria (só ela) com o cabeçalho
    const info = await Ponte.google("GET", `${Dados.SHEETS}/${planilhaId}?fields=sheets.properties(sheetId,title)`);
    const existe = (info.sheets || []).some((s) => s.properties.title === ABA);
    let lidos;
    if (!existe) {
      await Ponte.google("POST", `${Dados.SHEETS}/${planilhaId}:batchUpdate`, { requests: [{ addSheet: { properties: { title: ABA, gridProperties: { frozenRowCount: 1 } } } }] });
      await Ponte.google("PUT", url("A1:L1") + "?valueInputOption=RAW", { range: `'${ABA}'!A1:L1`, values: [CABECALHO] });
      lidos = [CABECALHO];
    } else {
      lidos = await lerConferido(url);
      const repetida = lidos.slice(1).some((l) => dataBR(l[0]) === d.data && String(l[2] || "").trim().toLowerCase() === servico.toLowerCase());
      if (repetida) throw T(`Já existe "${servico}" em ${d.data.split("-").reverse().join("/")}.`);
    }
    // 2. backup da aba antes de gravar
    const carimbo = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    await Ponte.guardar("backup", `${carro.id}_manutencoes_${carimbo}_${modo}.json`, JSON.stringify({ planilha: planilhaId, aba: ABA, valores: lidos }));
    // 3. primeira linha vazia (depois da última preenchida), conferida logo antes de gravar
    let linha = lidos.length + 1;
    while (lidos[linha - 1] && lidos[linha - 1].some((c) => !vazio(c))) linha++;
    const agoraLa = ((await Ponte.google("GET", url(`A${linha}:L${linha}`))).values || [[]])[0] || [];
    if (agoraLa.some((c) => !vazio(c))) throw T("A aba mudou agora há pouco (outra pessoa gravando?). Nada foi gravado.");
    // 4. pasta das fotos novas
    let pasta = null;
    if (criarPastaFotos) {
      try { pasta = await pastaDeFotos(carro, `${d.data} ${servico}`.replace(/[\\/:*?"<>|]/g, "-").slice(0, 100)); } catch (e) { pasta = null; }
    }
    // 5. grava a linha (texto que começa com = + - @ vai com apóstrofo: nada vira fórmula)
    const [a, m, dd] = d.data.split("-");
    const linhaValores = [`${dd}/${m}/${a}`, d.km === "" || d.km == null ? "" : +String(d.km).replace(/\D/g, "") || String(d.km), servico, String(d.pecas || "").trim(),
      valor || "", String(d.oficina || "").trim(), String(d.obs || "").trim(), pasta ? pasta.webViewLink : "", fotos.join(" "), new Date().toLocaleString("pt-BR"),
      notas.join(" "), codigosParaTexto(codigos)];
    await Ponte.google("PUT", url(`A${linha}:L${linha}`) + "?valueInputOption=USER_ENTERED",
      { range: `'${ABA}'!A${linha}:L${linha}`, values: [linhaValores.map((v, i) => (i === 0 || typeof v !== "string" || !/^[=+\-@]/.test(v) ? v : "'" + v))] });
    // 6. relê e confere
    const gravada = ((await Ponte.google("GET", url(`A${linha}:L${linha}`))).values || [[]])[0] || [];
    const ok = String(gravada[2] || "").trim() === servico;
    await Ponte.guardar("registro", "registro", [new Date().toISOString(), cfg.plataforma, carro.id, a, `${ABA}!${linha}`, `"${servico.replace(/"/g, "'")}"`,
      (valor || 0).toFixed(2).replace(".", ","), modo, ok ? "ok" : "CONFERIR"].join(";"));
    // 7. o valor também na coluna do ano da aba Manutenção (se o ano existir lá)
    let extra = "";
    if (lancarNoAno && valor > 0) {
      try { extra += " " + (await Gastos.registrarGasto(carro, { categoria: "manutencao", ano: +a, descricao: servico, valor })).mensagem; }
      catch (e) { extra += ` (não lançado nos gastos do ano: ${e.message})`; }
    }
    // 8. os códigos das peças também na planilha central de peças (se configurada)
    if (codigos.length && typeof Pecas !== "undefined") {
      try { extra += " " + (await Pecas.registrar(carro, { data: d.data, servico, km: d.km, oficina: d.oficina, notas }, codigos)); }
      catch (e) { extra += ` (peças não lançadas no banco de peças: ${e.message})`; }
    }
    return { ok, pasta, linha, mensagem: ok ? `Manutenção gravada (aba ${ABA}, linha ${linha}).${extra}` : `Enviada à linha ${linha}, mas a conferência não bateu: confira a planilha.` };
  }

  /** Anexa notas fiscais a uma manutenção já gravada: só ACRESCENTA IDs na célula K da linha dela (os que já estavam
      continuam). Confere que a linha ainda é a mesma manutenção (data + serviço) antes de gravar. */
  async function anexarNotas(carro, m, ids) {
    const cfg = await Ponte.config();
    const { modo, planilhaId, url } = destinoDaGravacao(cfg, carro);
    const novos = (ids || []).filter(ehId);
    if (!novos.length) throw T("Nenhuma nota escolhida.");
    await lerConferido(url);
    const l = ((await Ponte.google("GET", url(`A${m.linha}:L${m.linha}`) + "?valueRenderOption=UNFORMATTED_VALUE")).values || [[]])[0] || [];
    if (dataBR(l[0]) !== m.data || String(l[2] || "").trim() !== String(m.servico).trim()) throw T("A linha dessa manutenção mudou na planilha. Nada foi gravado.");
    const atuais = String(l[10] || "").split(/\s+/).filter(ehId);
    const juntos = [...atuais, ...novos.filter((id) => !atuais.includes(id))];
    await Ponte.guardar("backup", `${carro.id}_nota_${m.linha}_${Date.now()}_${modo}.json`, JSON.stringify({ planilha: planilhaId, linha: m.linha, antes: l }));
    await Ponte.google("PUT", url(`K${m.linha}`) + "?valueInputOption=RAW", { range: `'${ABA}'!K${m.linha}`, values: [[juntos.join(" ")]] });
    const conf = ((await Ponte.google("GET", url(`K${m.linha}`))).values || [[]])[0] || [];
    await Ponte.guardar("registro", "registro", [new Date().toISOString(), cfg.plataforma, carro.id, m.data.slice(0, 4), `${ABA}!K${m.linha}`, `"nota fiscal"`, "", modo,
      String(conf[0] || "") === juntos.join(" ") ? "ok" : "CONFERIR"].join(";"));
    return juntos;
  }

  return { ler, registrar, anexarNotas, fotosDe, idDaPasta, pastaDeNotas, notasNoDrive, textoParaCodigos, codigosParaTexto, ABA, CABECALHO };
})();

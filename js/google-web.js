/* PITBOX para qualquer pessoa (modo "web"): o app roda como site e fala direto com o Google, com o login da própria
   pessoa (Google Identity Services, permissão drive.file: o app só enxerga os arquivos que ele mesmo criou).
   Sem conta de serviço, sem servidor, sem Apps Script. Tudo fica no Drive de quem usa:
     Meu Drive/PITBOX/Carros/<Carro>/(Capa, Fotos, Manutenções/(Gastos, Notas fiscais, Fotos das manutenções), …)
     Meu Drive/PITBOX/Backups/   (cópia da aba antes de cada gravação)
   As travas de conteúdo continuam em gastos.js/manutencoes.js; aqui ficam as regras de caminho (só Drive e Sheets,
   nunca apagar, nunca limpar, nunca mexer em coluna) e o construtor (o mesmo de construtor/PITBOX-Construtor.gs).
   O ID do cliente OAuth vem de dados/web.json → google_client_id (não é segredo; a origem do site é que é conferida). */
const GoogleWeb = (() => {
  const ESCOPO = "https://www.googleapis.com/auth/drive.file";
  const DRIVE = "https://www.googleapis.com/drive/v3/files";
  const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";
  const SHEETS = "https://sheets.googleapis.com/v4/spreadsheets";
  const PASTA = "application/vnd.google-apps.folder";
  const CHAVE_TOKEN = "pitbox_web_token", CHAVE_RAIZ = "pitbox_web_raiz", CHAVE_REGISTRO = "pitbox_web_registro";
  const PASTAS = ["Capa", "Fotos", "Manutenções", "Documentos", "Manuais", "Utilidades"];
  const SUBPASTAS_MANUT = ["Notas fiscais", "Fotos das manutenções"];
  const CAB_HISTORICO = ["Data", "Km", "Serviço", "Peças / itens", "Valor", "Oficina / quem fez", "Observações", "Pasta de fotos", "Fotos (IDs)", "Registrado em", "Nota fiscal (IDs)", "Códigos das peças"];
  const CAB_FICHA = ["Grupo", "Item", "Valor", "Observação"];
  const CAB_PECAS = ["Código", "Peça", "Fabricante", "Valor", "Carro", "Data", "Serviço", "Km", "Oficina / loja", "Nota fiscal (IDs)", "Registrado em"];
  const ANOS = 5, LINHAS = 30, TAMANHO_MAX = 15 * 1024 * 1024;
  const GRAFITE = { red: 0x17 / 255, green: 0x1c / 255, blue: 0x24 / 255 };

  let clientId = null, tokenCliente = null, token = null, email = null, aguardando = null;

  // ---------------------------------------------------------------- login (Google Identity Services)
  async function configurar() {
    if (clientId !== null) return clientId;
    try { clientId = String((await (await fetch("dados/web.json", { cache: "no-store" })).json()).google_client_id || ""); }
    catch (e) { clientId = ""; }
    try {
      const t = JSON.parse(sessionStorage.getItem(CHAVE_TOKEN) || "null");
      if (t && t.expira > Date.now() + 60000) { token = t.valor; email = t.email || null; }
    } catch (e) { /* sem token guardado */ }
    return clientId;
  }

  function carregarGis() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    return new Promise((ok, falha) => {
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.onload = () => ok();
      s.onerror = () => falha(new Error("Não consegui carregar o login do Google (sem internet?)."));
      document.head.appendChild(s);
    });
  }

  /** Pede (ou renova) o acesso. interativo = veio de um toque da pessoa (o Google pode abrir a janela de login). */
  async function entrar(interativo = true) {
    await configurar();
    if (!clientId) throw new Error("Este PITBOX ainda não tem o ID do cliente Google (dados/web.json).");
    await carregarGis();
    if (aguardando) return aguardando;
    aguardando = new Promise((ok, falha) => {
      tokenCliente = tokenCliente || google.accounts.oauth2.initTokenClient({ client_id: clientId, scope: ESCOPO, callback: () => {} });
      tokenCliente.callback = async (r) => {
        aguardando = null;
        if (r.error) { falha(new Error(r.error === "access_denied" ? "O acesso ao Google Drive não foi permitido." : `Login do Google: ${r.error}`)); return; }
        token = r.access_token;
        try { email = (await (await fetch("https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)", { headers: { Authorization: `Bearer ${token}` } })).json()).user.emailAddress; } catch (e) { /* sem e-mail */ }
        sessionStorage.setItem(CHAVE_TOKEN, JSON.stringify({ valor: token, email, expira: Date.now() + (r.expires_in || 3600) * 1000 }));
        ok(token);
      };
      tokenCliente.error_callback = (e) => { aguardando = null; falha(new Error(e && e.type === "popup_closed" ? "A janela de login foi fechada." : "O navegador bloqueou a janela de login do Google.")); };
      tokenCliente.requestAccessToken({ prompt: interativo && !token ? "consent" : "" });
    });
    return aguardando;
  }

  function sair() {
    if (token && window.google && google.accounts) google.accounts.oauth2.revoke(token, () => {});
    token = null; email = null;
    sessionStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_RAIZ);
  }

  const conectado = () => !!token;

  // ---------------------------------------------------------------- regras de caminho (o "nunca apaga" do modo web)
  function recusa(metodo, url, corpo) {
    let u;
    try { u = new URL(url); } catch (e) { return "Endereço inválido."; }
    const ok = (u.hostname === "sheets.googleapis.com" && u.pathname.startsWith("/v4/spreadsheets"))
      || (u.hostname === "www.googleapis.com" && /^\/(upload\/)?drive\/v3\//.test(u.pathname));
    if (!ok) return "O PITBOX só fala com o Google Drive e o Google Planilhas.";
    if (metodo === "DELETE") return "O PITBOX nunca apaga nada.";
    if (/:clear$|:batchClear$/.test(u.pathname)) return "O PITBOX nunca limpa células.";
    if (corpo && corpo.trashed) return "O PITBOX nunca manda nada para a lixeira.";
    if (/:batchUpdate$/.test(u.pathname) && corpo && Array.isArray(corpo.requests)) {
      const proibidos = ["deleteSheet", "deleteDimension", "deleteRange", "deleteNamedRange", "deleteProtectedRange", "insertDimension", "moveDimension", "deleteDuplicates", "trimWhitespace"];
      const achado = corpo.requests.map((r) => Object.keys(r)[0]).find((k) => proibidos.includes(k));
      if (achado && !(achado === "insertDimension" && permitirLinhas)) return `Operação recusada pelo PITBOX: ${achado}.`;
      if (corpo.requests.some((r) => r.insertDimension && r.insertDimension.range && r.insertDimension.range.dimension !== "ROWS")) return "O PITBOX nunca mexe em colunas.";
    }
    return "";
  }
  let permitirLinhas = true;   // inserir linhas no fim do histórico é permitido (mesma regra da ponte)

  /** Mesmo formato das pontes do PC e do Android: {status, corpo (texto)}. */
  async function pedir(metodo, url, corpo, { renovou = false } = {}) {
    const motivo = recusa(metodo, url, corpo);
    if (motivo) return { status: 403, corpo: JSON.stringify({ error: { message: motivo } }) };
    await configurar();
    if (!token) { try { await entrar(false); } catch (e) { return { status: 401, corpo: JSON.stringify({ error: { message: "Entre com a sua conta Google." } }) }; } }
    let r;
    try {
      r = await fetch(url, { method: metodo, headers: { Authorization: `Bearer ${token}`, ...(corpo ? { "Content-Type": "application/json" } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined });
    } catch (e) { return { status: 0, corpo: JSON.stringify({ error: { message: "Sem conexão com o Google." } }) }; }
    if (r.status === 401 && !renovou) {
      token = null; sessionStorage.removeItem(CHAVE_TOKEN);
      try { await entrar(false); return pedir(metodo, url, corpo, { renovou: true }); } catch (e) { /* segue com o 401 */ }
    }
    return { status: r.status, corpo: await r.text() };
  }

  async function json(metodo, url, corpo) {
    const r = await pedir(metodo, url, corpo);
    let j = null;
    try { j = r.corpo ? JSON.parse(r.corpo) : null; } catch (e) { /* não-JSON */ }
    if (r.status < 200 || r.status >= 300) {
      const erro = new Error((j && j.error && j.error.message) || `Erro ${r.status} do Google.`);
      erro.status = r.status;
      throw erro;
    }
    return j;
  }

  // ---------------------------------------------------------------- Drive: pastas e arquivos
  const aspas = (s) => String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
  async function filho(paiId, nome, mime) {
    const q = `'${paiId}' in parents and name='${aspas(nome)}' and trashed=false${mime ? ` and mimeType='${mime}'` : ""}`;
    const j = await json("GET", `${DRIVE}?${new URLSearchParams({ q, fields: "files(id,name,mimeType)", pageSize: 10 })}`);
    return (j.files || [])[0] || null;
  }
  async function criarPasta(nome, paiId, props) {
    return json("POST", `${DRIVE}?fields=id,name`, { name: nome, mimeType: PASTA, parents: paiId ? [paiId] : [], ...(props ? { appProperties: props } : {}) });
  }
  async function subpasta(paiId, nome) { return (await filho(paiId, nome, PASTA)) || criarPasta(nome, paiId); }

  /** Meu Drive/PITBOX (marcada com appProperties) e, dentro, Carros e Backups. Guarda os IDs no aparelho. */
  async function raiz() {
    try { const r = JSON.parse(localStorage.getItem(CHAVE_RAIZ) || "null"); if (r && r.conta === email && r.carros) return r; } catch (e) { /* refaz */ }
    const q = `appProperties has { key='pitbox' and value='raiz' } and trashed=false`;
    let pasta = ((await json("GET", `${DRIVE}?${new URLSearchParams({ q, fields: "files(id)", pageSize: 5 })}`)).files || [])[0];
    if (!pasta) pasta = await criarPasta("PITBOX", null, { pitbox: "raiz" });
    const r = { conta: email, pitbox: pasta.id, carros: (await subpasta(pasta.id, "Carros")).id, backups: (await subpasta(pasta.id, "Backups")).id };
    localStorage.setItem(CHAVE_RAIZ, JSON.stringify(r));
    return r;
  }

  async function dentroDeCarros(pastaId) {
    const { carros } = await raiz();
    let atual = pastaId;
    for (let i = 0; i < 6 && atual; i++) {
      if (atual === carros) return true;
      atual = ((await json("GET", `${DRIVE}/${atual}?fields=parents`)).parents || [])[0];
    }
    return false;
  }

  /** Envio de arquivo (multipart): conteúdo em Blob ou base64. */
  async function enviarArquivo(pastaId, nome, mimeType, conteudo) {
    if (!token) await entrar(false);
    const blob = conteudo instanceof Blob ? conteudo : new Blob([Uint8Array.from(atob(conteudo), (c) => c.charCodeAt(0))], { type: mimeType });
    if (!blob.size || blob.size > TAMANHO_MAX) throw new Error("Arquivo vazio ou grande demais (máx. 15 MB).");
    const meta = { name: String(nome).replace(/[\\/:*?"<>|]/g, "-").slice(0, 120), parents: [pastaId], mimeType };
    const form = new FormData();
    form.append("metadata", new Blob([JSON.stringify(meta)], { type: "application/json" }));
    form.append("file", blob);
    const r = await fetch(`${UPLOAD}?uploadType=multipart&fields=id,webViewLink`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || `Erro ${r.status} ao enviar.`);
    return { id: j.id, url: j.webViewLink };
  }

  // ---------------------------------------------------------------- construtor (porte de PITBOX-Construtor.gs)
  const letra = (n) => { let s = ""; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  const fmtReal = { numberFormat: { type: "CURRENCY", pattern: '"R$" #,##0.00' } };
  const cab = (sheetId, r0, r1, c0, c1) => ({ repeatCell: { range: { sheetId, startRowIndex: r0, endRowIndex: r1, startColumnIndex: c0, endColumnIndex: c1 },
    cell: { userEnteredFormat: { backgroundColor: GRAFITE, textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } } } }, fields: "userEnteredFormat(backgroundColor,textFormat)" } });
  const largura = (sheetId, c0, c1, px) => ({ updateDimensionProperties: { range: { sheetId, dimension: "COLUMNS", startIndex: c0, endIndex: c1 }, properties: { pixelSize: px }, fields: "pixelSize" } });
  const congelar = (sheetId, linhas) => ({ updateSheetProperties: { properties: { sheetId, gridProperties: { frozenRowCount: linhas } }, fields: "gridProperties.frozenRowCount" } });

  function abaDeAnos(sheetId, titulo, anos) {
    const total = LINHAS + 3, larg = 1 + anos.length * 2;
    const linha1 = [""], linha2 = [""];
    anos.forEach((a) => { linha1.push(a, ""); linha2.push("PEÇAS", "VALOR"); });
    const valores = [linha1, linha2];
    for (let i = 1; i <= LINHAS; i++) valores.push([i]);
    const ultima = [""];
    anos.forEach((_, k) => { const col = 2 + k * 2; ultima.push("TOTAL DO ANO", `=SUM(${letra(col + 1)}3:${letra(col + 1)}${LINHAS + 2})`); });
    valores[total - 1] = ultima;
    const req = [cab(sheetId, 0, 2, 0, larg), congelar(sheetId, 2), largura(sheetId, 0, 1, 40),
      { repeatCell: { range: { sheetId, startRowIndex: total - 1, endRowIndex: total, startColumnIndex: 0, endColumnIndex: larg },
        cell: { userEnteredFormat: { textFormat: { bold: true }, backgroundColor: { red: .925, green: .937, blue: .953 } } }, fields: "userEnteredFormat(textFormat,backgroundColor)" } }];
    anos.forEach((_, k) => {
      const c = 1 + k * 2;
      req.push({ mergeCells: { range: { sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: c, endColumnIndex: c + 2 }, mergeType: "MERGE_ALL" } });
      req.push({ repeatCell: { range: { sheetId, startRowIndex: 2, endRowIndex: total, startColumnIndex: c + 1, endColumnIndex: c + 2 }, cell: { userEnteredFormat: fmtReal }, fields: "userEnteredFormat.numberFormat" } });
      req.push(largura(sheetId, c, c + 1, 260), largura(sheetId, c + 1, c + 2, 110));
    });
    return { dados: { range: `'${titulo}'!A1`, values: valores }, req };
  }

  async function montarPlanilha(id, c) {
    const anoInicial = parseInt(c.ano_inicial, 10) || new Date().getFullYear();
    const anos = Array.from({ length: ANOS }, (_, i) => anoInicial + i);
    const meta = await json("GET", `${SHEETS}/${id}?fields=sheets.properties(sheetId,title,index)`);
    const tem = (t) => (meta.sheets || []).find((s) => s.properties.title === t);
    const ordem = ["Resumo", "Manutenção", "Estética e Extras", "Histórico de manutenções", "Ficha técnica"];
    const novas = ordem.filter((t) => !tem(t));
    if (!novas.length) return;
    const idDe = {};
    // planilha recém-criada: a aba vazia que o Google cria junto vira a primeira aba do padrão (o PITBOX não apaga abas)
    const padrao = (meta.sheets || []).length === 1 && !ordem.includes(meta.sheets[0].properties.title) ? meta.sheets[0].properties : null;
    const pedidos = novas.map((t, i) => (i === 0 && padrao
      ? { updateSheetProperties: { properties: { sheetId: padrao.sheetId, title: t }, fields: "title" } }
      : { addSheet: { properties: { title: t } } }));
    const add = await json("POST", `${SHEETS}/${id}:batchUpdate`, { requests: pedidos });
    add.replies.forEach((r, i) => { idDe[novas[i]] = r.addSheet ? r.addSheet.properties.sheetId : padrao.sheetId; });
    const dados = [], req = [];
    for (const t of novas) {
      const sid = idDe[t];
      if (t === "Manutenção" || t === "Estética e Extras") { const a = abaDeAnos(sid, t, anos); dados.push(a.dados); req.push(...a.req); }
      if (t === "Histórico de manutenções") {
        dados.push({ range: `'${t}'!A1`, values: [CAB_HISTORICO] });
        req.push(cab(sid, 0, 1, 0, CAB_HISTORICO.length), congelar(sid, 1));
      }
      if (t === "Ficha técnica") {
        dados.push({ range: `'${t}'!A1`, values: [CAB_FICHA,
          ["Cadastro", "Marca", c.marca || "", ""], ["Cadastro", "Modelo", c.modelo || "", ""], ["Cadastro", "Versão", c.versao || "", ""],
          ["Cadastro", "Ano", c.ano || "", ""], ["Cadastro", "Cor", c.cor || "", ""], ["Cadastro", "Placa", c.placa || "", ""],
          ["Motor", "Motor", "", ""], ["Motor", "Potência", "", ""], ["Motor", "Torque", "", ""], ["Motor", "Câmbio", "", ""],
          ["Desempenho e capacidades", "Tanque", "", ""], ["Desempenho e capacidades", "Porta-malas", "", ""],
          ["Desempenho e capacidades", "Pneus", "", ""], ["Desempenho e capacidades", "Óleo do motor", "", ""]] });
        req.push(cab(sid, 0, 1, 0, 4), congelar(sid, 1), largura(sid, 0, 4, 180));
      }
      if (t === "Resumo") {
        const tot = (aba, k) => `='${aba}'!${letra(3 + k * 2)}${LINHAS + 3}`;
        const v = [[`Gastos do ${c.modelo || "carro"}`, "", "", ""], ["", "", "", ""], ["Ano", "Manutenção", "Estética e Extras", "Total de gastos"]];
        anos.forEach((a, k) => { const l = 4 + k; v.push([a, tot("Manutenção", k), tot("Estética e Extras", k), `=B${l}+C${l}`]); });
        const ult = 3 + anos.length;
        v.push(["Total", `=SUM(B4:B${ult})`, `=SUM(C4:C${ult})`, `=SUM(D4:D${ult})`]);
        dados.push({ range: `'${t}'!A1`, values: v });
        req.push(cab(sid, 2, 3, 0, 4), largura(sid, 0, 1, 90), largura(sid, 1, 4, 150),
          { repeatCell: { range: { sheetId: sid, startRowIndex: 3, endRowIndex: ult + 1, startColumnIndex: 1, endColumnIndex: 4 }, cell: { userEnteredFormat: fmtReal }, fields: "userEnteredFormat.numberFormat" } },
          { repeatCell: { range: { sheetId: sid, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: 1 }, cell: { userEnteredFormat: { textFormat: { bold: true, fontSize: 14 } } }, fields: "userEnteredFormat.textFormat" } });
      }
    }
    // a ordem das abas segue o padrão
    ordem.forEach((t, i) => { const sid = idDe[t] ?? (tem(t) && tem(t).properties.sheetId); if (sid !== undefined && sid !== false) req.push({ updateSheetProperties: { properties: { sheetId: sid, index: i }, fields: "index" } }); });
    await json("POST", `${SHEETS}/${id}/values:batchUpdate`, { valueInputOption: "USER_ENTERED", data: dados });
    await json("POST", `${SHEETS}/${id}:batchUpdate`, { requests: req });
  }

  /** Planilha nova já dentro de uma pasta (criada pelo Drive, com o tipo de planilha). */
  async function novaPlanilha(nome, pastaId) {
    return json("POST", `${DRIVE}?fields=id,webViewLink`, { name: nome, mimeType: "application/vnd.google-apps.spreadsheet", parents: [pastaId] });
  }

  async function estruturar(pastaId, c) {
    if (!(await dentroDeCarros(pastaId))) throw new Error("Essa pasta não está dentro de PITBOX/Carros.");
    const ids = { carro: pastaId };
    for (const n of PASTAS) ids[Dados.slug(n).replace(/-/g, "_")] = (await subpasta(pastaId, n)).id;
    for (const n of SUBPASTAS_MANUT) ids[Dados.slug(n).replace(/-/g, "_")] = (await subpasta(ids.manutencoes, n)).id;
    const existente = await filho(ids.manutencoes, "Gastos", "application/vnd.google-apps.spreadsheet");
    const planilha = existente || await novaPlanilha("Gastos", ids.manutencoes);
    await montarPlanilha(planilha.id, c);
    ids.planilha = planilha.id;
    const nome = (await json("GET", `${DRIVE}/${pastaId}?fields=name`)).name;
    return { ok: true, nome, ids, url: `https://docs.google.com/spreadsheets/d/${planilha.id}/edit` };
  }

  async function novoCarro(c) {
    const nome = String(c.pasta || c.modelo || "").trim();
    if (!nome) throw new Error("Diga o nome/modelo do carro.");
    const { carros } = await raiz();
    if (await filho(carros, nome, PASTA)) throw new Error(`Já existe um carro "${nome}" no seu PITBOX.`);
    const pasta = await criarPasta(nome, carros);
    return estruturar(pasta.id, c);
  }

  async function criarPlanilhaPecas() {
    const { carros } = await raiz();
    const existe = await filho(carros, "PITBOX · Peças", "application/vnd.google-apps.spreadsheet");
    if (existe) return { ok: true, id: existe.id, jaExistia: true };
    const p = await novaPlanilha("PITBOX · Peças", carros);
    const meta = await json("GET", `${SHEETS}/${p.id}?fields=sheets.properties(sheetId,title)`);
    const sid = meta.sheets[0].properties.sheetId;
    await json("POST", `${SHEETS}/${p.id}:batchUpdate`, { requests: [{ updateSheetProperties: { properties: { sheetId: sid, title: "Peças" }, fields: "title" } }] });
    await json("PUT", `${SHEETS}/${p.id}/values/${encodeURIComponent("'Peças'!A1")}?valueInputOption=RAW`, { range: "'Peças'!A1", values: [CAB_PECAS] });
    await json("POST", `${SHEETS}/${p.id}:batchUpdate`, { requests: [cab(sid, 0, 1, 0, CAB_PECAS.length), congelar(sid, 1), largura(sid, 0, CAB_PECAS.length, 140)] });
    return { ok: true, id: p.id };
  }

  async function enviarFoto(p) {
    if (!(await dentroDeCarros(p.pastaId))) throw new Error("Pasta fora de PITBOX/Carros.");
    if (!/^(image\/(jpeg|png|webp|heic)|application\/pdf)$/.test(p.mimeType || "")) throw new Error("Só fotos (JPEG, PNG, WEBP, HEIC) ou PDF.");
    const r = await enviarArquivo(p.pastaId, p.nome || "foto", p.mimeType, p.base64 || "");
    return { ok: true, id: r.id, url: r.url };
  }

  /** Mesmo contrato do construtor de verdade: devolve {status, corpo} com {ok, …} ou {ok:false, erro}. */
  async function construtor(pedido) {
    try {
      const acoes = { novoCarro: () => novoCarro(pedido.carro || {}), estruturar: () => estruturar(pedido.pastaId, pedido.carro || {}),
        enviarFoto: () => enviarFoto(pedido), enviarArquivo: () => enviarFoto(pedido), criarPlanilhaPecas: () => criarPlanilhaPecas() };
      if (!acoes[pedido.acao]) return { status: 403, corpo: JSON.stringify({ ok: false, erro: "Ação não permitida." }) };
      return { status: 200, corpo: JSON.stringify(await acoes[pedido.acao]()) };
    } catch (e) { return { status: 200, corpo: JSON.stringify({ ok: false, erro: e.message }) }; }
  }

  // ---------------------------------------------------------------- backups, registro e miniaturas
  async function guardar(tipo, nome, texto) {
    if (tipo === "registro") {
      const atual = localStorage.getItem(CHAVE_REGISTRO) || "quando;plataforma;carro;ano;linha;descricao;valor;destino;resultado\n";
      localStorage.setItem(CHAVE_REGISTRO, (atual + String(texto).replace(/\n+$/, "") + "\n").slice(-200000));
      return;
    }
    if (tipo === "backup") {
      const { backups } = await raiz();
      await enviarArquivo(backups, nome, "application/json", new Blob([texto], { type: "application/json" }));
    }
  }
  const registro = () => localStorage.getItem(CHAVE_REGISTRO) || "";

  // As telas usam <img src="ponte/miniatura/<id>?s=N"> (o PC e o Android respondem esse endereço). No site não há
  // quem responda: a imagem nasce com um GIF vazio marcado com o ID e o observador troca pela miniatura do Drive.
  const VAZIO = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  const miniatura = (id, lado = 600) => `${VAZIO}#pitbox-mini=${encodeURIComponent(id)},${lado}`;
  const prontas = new Map();
  async function resolverMiniatura(img) {
    const m = img.getAttribute("src").match(/#pitbox-mini=([^,]+),(\d+)/);
    if (!m) return;
    const id = decodeURIComponent(m[1]), lado = +m[2], chave = `${id}|${lado}`;
    img.dataset.mini = chave;
    try {
      if (!prontas.has(chave)) prontas.set(chave, (async () => {
        const f = await json("GET", `${DRIVE}/${encodeURIComponent(id)}?fields=thumbnailLink,mimeType`);
        if (f.thumbnailLink) return { url: f.thumbnailLink.replace(/=s\d+$/, `=s${lado}`), direto: true };
        const r = await fetch(`${DRIVE}/${encodeURIComponent(id)}?alt=media`, { headers: { Authorization: `Bearer ${token}` } });
        if (!r.ok) throw new Error("sem imagem");
        return { url: URL.createObjectURL(await r.blob()), direto: false };
      })());
      const { url, direto } = await prontas.get(chave);
      if (img.dataset.mini !== chave) return;
      if (direto) img.onerror = async () => {              // o link da miniatura expirou: baixa a imagem com o token
        img.onerror = null;
        const r = await fetch(`${DRIVE}/${encodeURIComponent(id)}?alt=media`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null);
        if (r && r.ok) img.src = URL.createObjectURL(await r.blob());
      };
      img.src = url;
    } catch (e) { prontas.delete(chave); }
  }
  function observarMiniaturas() {
    const ver = (raizEl) => raizEl.querySelectorAll && raizEl.querySelectorAll('img[src*="#pitbox-mini="]').forEach(resolverMiniatura);
    new MutationObserver((ms) => ms.forEach((m) => {
      if (m.type === "attributes" && m.target.tagName === "IMG" && String(m.target.getAttribute("src")).includes("#pitbox-mini=")) resolverMiniatura(m.target);
      m.addedNodes.forEach((n) => { if (n.tagName === "IMG" && String(n.getAttribute("src")).includes("#pitbox-mini=")) resolverMiniatura(n); else ver(n); });
    })).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
    ver(document);
  }

  return { configurar, entrar, sair, conectado, pedir, raiz, construtor, guardar, registro, miniatura, observarMiniaturas, enviarArquivo,
    email: () => email, temClientId: async () => !!(await configurar()) };
})();

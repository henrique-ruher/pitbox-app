/* Gastos: a planilha "Gastos" de cada carro é o banco de dados. Desde 02/11/2026 ela tem as abas Resumo,
   Manutenção, Estética e Extras (estacionamento, limpeza, acessórios, acabamentos…) e Histórico de manutenções.
   Formato das abas de gastos (Manutenção e Estética e Extras, o mesmo da antiga Página1): linha 1 = anos (um a cada 2 colunas: B=2022, D=2023…), linha 2 = PEÇAS | VALOR,
   linhas 3 a 32 = itens (descrição | valor), linha "TOTAL DO ANO" = =SUM(C3:C32) etc.

   GRAVAÇÃO: a lógica de escrita do sistema da Métrea (ADR 0006, planilhas_google.inserir_linha +
   propostas.inserir_proposta), replicada aqui. Um CAMINHO ÚNICO, registrarGasto(), que só ACRESCENTA:
     - nunca apaga, nunca altera uma célula preenchida, nunca mexe em colunas;
     - preenche a primeira linha vazia do ano; sem vaga, INSERE uma linha dentro do bloco (o TOTAL acompanha);
     - ligado só pela chave de gravação (dados/config.json no PC; embutida no APK por quem o gera):
       "desligada" (padrão), "copia" (ensaio numa cópia da planilha) ou "original".
   Travas antes de gravar (qualquer falha = TravaDeGravacao, nada gravado):
     1. a chave está ligada e o carro tem planilha nesse destino;
     2. a planilha lida AGORA tem o cabeçalho esperado (anos na linha 1, PEÇAS/VALOR na linha 2, TOTAL DO ANO);
     3. o ano tem colunas (ano novo = criar as colunas na planilha, à mão: o app nunca mexe em colunas);
     4. o mesmo item (descrição + valor) não existe no ano;
     5. no máximo LIMITE_HORA gravações por hora neste aparelho;
     6. a célula de destino continua vazia logo antes de gravar.
   Antes de gravar: backup da aba inteira (dados/backups/ no PC; memória do app no celular).
   Depois: relê as células e confere; tudo vai para o registro de gravações. A ponte (PC e Android) ainda recusa
   sozinha qualquer pedido que não seja gravar valores/inserir linha nas planilhas cadastradas. */
const Gastos = (() => {
  const LIMITE_HORA = 10;
  const LINHA_ANOS = 0, LINHA_CAB = 1, PRIMEIRA = 2;     // índices 0 (linha 1, 2, 3 da planilha)

  class TravaDeGravacao extends Error {}

  const letra = (i) => { let s = ""; i += 1; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const norm = (t) => String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase().replace(/\s+/g, " ");
  const numero = (v) => {
    if (typeof v === "number") return v;
    const t = String(v ?? "").replace(/[R$\s.]/g, "").replace(",", ".");
    return t && !isNaN(+t) ? +t : null;
  };
  const vazio = (v) => v === undefined || v === null || String(v).trim() === "";

  /** Lê a matriz de valores e devolve os anos com seus itens, totais e linhas vagas. */
  function interpretar(valores) {
    const anosLinha = valores[LINHA_ANOS] || [];
    const cab = valores[LINHA_CAB] || [];
    let linhaTotal = valores.findIndex((l) => (l || []).some((c) => norm(c) === "total do ano"));
    const anos = [];
    anosLinha.forEach((c, col) => {
      if (/^\d{4}$/.test(String(c).trim())) anos.push({ ano: +c, col });
    });
    const cabecalhoOk = anos.length > 0 && linhaTotal > PRIMEIRA &&
      anos.every(({ col }) => norm(cab[col]).startsWith("peca") && norm(cab[col + 1]) === "valor");
    if (linhaTotal < 0) linhaTotal = valores.length;
    for (const a of anos) {
      a.itens = []; a.vagas = []; a.total = 0;
      for (let i = PRIMEIRA; i < linhaTotal; i++) {
        const l = valores[i] || [];
        const desc = l[a.col], val = numero(l[a.col + 1]);
        if (vazio(desc) && vazio(l[a.col + 1])) { a.vagas.push(i + 1); continue; }
        a.itens.push({ linha: i + 1, desc: vazio(desc) ? "(sem descrição)" : String(desc).trim(), valor: val ?? 0 });
        a.total += val ?? 0;
      }
    }
    return { anos, linhaTotal: linhaTotal + 1, cabecalhoOk };
  }

  const CATEGORIAS = { manutencao: "Manutenção", estetica: "Estética e Extras" };

  /** As duas abas de gastos do carro: { manutencao, estetica } (cada uma interpretada; null se a aba não existe). */
  async function ler(carro, destino = "original") {
    if (!carro.planilha || !carro.planilha[destino]) return null;
    const abas = carro.planilha.abas || CATEGORIAS;
    const [m, e] = await Promise.all(["manutencao", "estetica"].map((k) =>
      Dados.valores(carro.planilha[destino], abas[k]).then(interpretar).catch((erro) => { if (erro.status === 400) return null; throw erro; })));
    return { manutencao: m, estetica: e };
  }

  function resumo(p) {
    if (!p) return null;
    const anos = p.anos.filter((a) => a.itens.length);
    const total = anos.reduce((s, a) => s + a.total, 0);
    const atual = new Date().getFullYear();
    const doAno = (p.anos.find((a) => a.ano === atual) || { total: 0 }).total;
    const maior = anos.reduce((m, a) => (!m || a.total > m.total ? a : m), null);
    const itens = anos.reduce((s, a) => s + a.itens.length, 0);
    return { total, doAno, atual, maior, itens, anos: p.anos, media: anos.length ? total / anos.length : 0 };
  }

  // ---------------------------------------------------------------- o ÚNICO caminho de escrita
  async function registrarGasto(carro, { categoria = "manutencao", ano, descricao, valor }) {
    const cfg = await Ponte.config();
    const modo = cfg.gravacao;
    descricao = String(descricao || "").trim();
    valor = numero(valor);
    if (modo !== "copia" && modo !== "original") throw new TravaDeGravacao("A gravação está desligada.");
    const planilhaId = carro.planilha && carro.planilha[modo];
    if (!planilhaId) throw new TravaDeGravacao(modo === "copia" ? "Este carro não tem uma planilha cópia cadastrada para o ensaio." : "Este carro não tem planilha de gastos.");
    if (!descricao || descricao.length > 120) throw new TravaDeGravacao("Escreva a peça ou o serviço (até 120 letras).");
    if (!(valor > 0 && valor < 1e6)) throw new TravaDeGravacao("Valor inválido.");
    const agora = Date.now();
    const historico = JSON.parse(localStorage.getItem("pitbox_gravacoes") || "[]").filter((t) => agora - t < 3600e3);
    if (historico.length >= LIMITE_HORA) throw new TravaDeGravacao(`Já foram ${LIMITE_HORA} gravações na última hora: espere um pouco.`);

    const aba = (carro.planilha.abas || CATEGORIAS)[categoria];
    if (!aba) throw new TravaDeGravacao("Categoria de gasto desconhecida.");
    const url = (faixa) => `${Dados.SHEETS}/${planilhaId}/values/${encodeURIComponent(`'${aba}'!${faixa}`)}`;
    // 1. lê a aba agora (sem cache) e confere o cabeçalho
    const lidos = (await Ponte.google("GET", url("A1:Z300") + "?valueRenderOption=UNFORMATTED_VALUE")).values || [];
    const p = interpretar(lidos);
    if (!p.cabecalhoOk) throw new TravaDeGravacao("O cabeçalho da planilha não é o esperado (anos / PEÇAS / VALOR / TOTAL DO ANO). Nada foi gravado.");
    const a = p.anos.find((x) => x.ano === +ano);
    if (!a) throw new TravaDeGravacao(`A planilha não tem as colunas de ${ano}. Crie-as na planilha (o app nunca mexe em colunas).`);
    if (a.itens.some((i) => norm(i.desc) === norm(descricao) && Math.abs(i.valor - valor) < 0.005))
      throw new TravaDeGravacao(`"${descricao}" com esse valor já está em ${ano}.`);

    // 2. backup da aba inteira antes de qualquer gravação
    const carimbo = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    await Ponte.guardar("backup", `${carro.id}_${carimbo}_${modo}.json`, JSON.stringify({ planilha: planilhaId, aba, lido_em: new Date().toISOString(), valores: lidos }));

    // 3. a linha: a primeira vaga do ano; sem vaga, insere uma dentro do bloco (antes da última linha de itens)
    let linha = a.vagas[0];
    let inseriu = false;
    if (!linha) {
      const info = await Ponte.google("GET", `${Dados.SHEETS}/${planilhaId}?fields=sheets.properties(sheetId,title)`);
      const folha = (info.sheets || []).find((s) => s.properties.title === aba);
      if (!folha) throw new TravaDeGravacao(`A aba ${aba} não existe.`);
      const idx = p.linhaTotal - 2;                          // índice 0 da última linha de itens
      await Ponte.google("POST", `${Dados.SHEETS}/${planilhaId}:batchUpdate`, { requests: [{ insertDimension: {
        range: { sheetId: folha.properties.sheetId, dimension: "ROWS", startIndex: idx, endIndex: idx + 1 }, inheritFromBefore: true } }] });
      linha = idx + 1;
      inseriu = true;
    }
    const faixa = `${letra(a.col)}${linha}:${letra(a.col + 1)}${linha}`;
    // 4. a célula continua vazia?
    const agoraLa = ((await Ponte.google("GET", url(faixa))).values || [[]])[0] || [];
    if (!vazio(agoraLa[0]) || !vazio(agoraLa[1])) throw new TravaDeGravacao(`A linha ${linha} de ${ano} foi preenchida por outra pessoa agora há pouco. Nada foi gravado.`);
    // 5. grava (RAW: texto fica texto, número fica número; nada vira fórmula)
    await Ponte.google("PUT", url(faixa) + "?valueInputOption=RAW", { range: `'${aba}'!${faixa}`, values: [[descricao, valor]] });
    historico.push(agora);
    localStorage.setItem("pitbox_gravacoes", JSON.stringify(historico));
    // 6. relê e confere
    const gravado = ((await Ponte.google("GET", url(faixa) + "?valueRenderOption=UNFORMATTED_VALUE")).values || [[]])[0] || [];
    const ok = norm(gravado[0]) === norm(descricao) && Math.abs(numero(gravado[1]) - valor) < 0.005;
    const cfgPlat = cfg.plataforma || "?";
    const csv = [new Date().toISOString(), cfgPlat, carro.id, ano, linha, `"${descricao.replace(/"/g, "'")}"`, valor.toFixed(2).replace(".", ","), modo,
                 ok ? (inseriu ? "ok (linha inserida)" : "ok") : "CONFERIR"].join(";");
    await Ponte.guardar("registro", "registro", csv);
    if (!ok) return { ok: false, mensagem: `Enviado para a linha ${linha}, mas a conferência não bateu: confira a planilha.` };
    return { ok: true, mensagem: `Gravado em ${aba}${modo === "copia" ? " (CÓPIA)" : ""} · ${ano}, linha ${linha}${inseriu ? " (linha nova)" : ""}.` };
  }

  return { ler, resumo, interpretar, registrarGasto, TravaDeGravacao, CATEGORIAS };
})();

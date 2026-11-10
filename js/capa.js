/* Cadastro do carro (marca, modelo, versão, ano, cor, placa) e foto de capa. Ficam na planilha do carro, aba
   "Ficha técnica", nas linhas Cadastro | <Item> | <Valor>; valem no PC e no celular.
   Capa: Cadastro | Capa | <ID da foto no Drive>. Prioridade da capa: essa linha → a foto mais recente da pasta Capa/
   → o "capa" do carros.json → a primeira foto da pasta Fotos.
   Gravação estreita (as pontes conferem): só a célula Valor de uma linha Cadastro de um dos ITENS, ou uma linha nova
   VAZIA com ["Cadastro", <item>, <valor>]. Não depende da chave de gravação de gastos (são dados de exibição). */
const Cadastro = (() => {
  const ABA = "Ficha técnica";
  const ITENS = ["Marca", "Modelo", "Versão", "Ano", "Cor", "Placa", "Capa", "Km", "Km em"];   // Km / Km em: quilometragem atual e quando foi lida (lembretes)
  const vazio = (v) => v === undefined || v === null || String(v).trim() === "";
  const CHAVE = { Marca: "marca_nome", Modelo: "modelo", "Versão": "versao", Ano: "ano", Cor: "cor", Placa: "placa", Capa: "capa", Km: "km", "Km em": "km_em" };

  /** Grava os campos mudados: { "Placa": "ABC-1D23", "Capa": "<id>" … }. */
  async function salvar(carro, campos) {
    if (!carro.planilha || !carro.planilha.original) throw new Error("Este carro ainda não tem planilha: o cadastro fica gravado nela.");
    const pid = carro.planilha.original;
    const url = (faixa) => `${Dados.SHEETS}/${pid}/values/${encodeURIComponent(`'${ABA}'!${faixa}`)}`;
    let linhas;
    try { linhas = (await Ponte.google("GET", url("A1:D150"))).values || []; }
    catch (e) { if (e.status === 400) throw new Error("A planilha não tem a aba Ficha técnica (rode o construtor)."); throw e; }
    for (const [item, bruto] of Object.entries(campos)) {
      if (!ITENS.includes(item)) throw new Error(`Campo desconhecido: ${item}.`);
      const valor = String(bruto ?? "").trim().slice(0, 80);
      if (item === "Capa" && !/^[\w-]{10,}$/.test(valor)) throw new Error("Foto inválida.");
      if (item === "Km" && valor && !/^\d{1,7}$/.test(valor)) throw new Error("KM inválido (só números).");
      if (item === "Km em" && valor && !/^\d{4}-\d{2}-\d{2}$/.test(valor)) throw new Error("Data do KM inválida.");
      const i = linhas.findIndex((l) => String(l[0] || "").trim() === "Cadastro" && String(l[1] || "").trim() === item);
      if (i >= 0) {
        if (String(linhas[i][2] ?? "").trim() === valor) continue;
        await Ponte.google("PUT", url(`C${i + 1}`) + "?valueInputOption=RAW", { range: `'${ABA}'!C${i + 1}`, values: [[valor]] });
        linhas[i][2] = valor;
      } else {
        if (!valor) continue;
        const n = linhas.length + 1;                   // primeira linha vazia depois da última preenchida
        const la = ((await Ponte.google("GET", url(`A${n}:D${n}`))).values || [[]])[0] || [];
        if (la.some((c) => !vazio(c))) throw new Error("A aba Ficha técnica mudou agora há pouco; tente de novo.");
        await Ponte.google("PUT", url(`A${n}:C${n}`) + "?valueInputOption=RAW", { range: `'${ABA}'!A${n}:C${n}`, values: [["Cadastro", item, valor]] });
        linhas.push(["Cadastro", item, valor]);
      }
      if (item === "Marca") carro.marca = Dados.slug(valor);
      carro[CHAVE[item]] = valor || (item === "Placa" ? null : "");
      await Ponte.guardar("registro", "registro", [new Date().toISOString(), (await Ponte.config()).plataforma, carro.id, "", ABA,
        `"${item}"`, "", "cadastro", `"${valor.replace(/"/g, "'")}"`].join(";"));
    }
  }

  return { salvar, definirCapa: (carro, id) => salvar(carro, { Capa: id }), ITENS };
})();
const Capa = { definir: (carro, id) => Cadastro.definirCapa(carro, id) };

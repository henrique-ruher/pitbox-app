/* Leitura do Drive e das planilhas (sempre por Ponte.google). Toda leitura que dá certo fica guardada no aparelho
   (localStorage); sem conexão, o app mostra a última versão guardada e acende o selo "offline". */
const Dados = (() => {
  const DRIVE = "https://www.googleapis.com/drive/v3/files";
  const SHEETS = "https://sheets.googleapis.com/v4/spreadsheets";
  const PASTA = "application/vnd.google-apps.folder";
  let offline = false;
  const ouvintes = [];

  function marcarOffline(v) {
    if (offline !== v) { offline = v; ouvintes.forEach((f) => f(v)); }
  }

  async function lerComCache(url) {
    const chave = "pitbox_cache:" + url;
    try {
      const j = await Ponte.google("GET", url);
      try { localStorage.setItem(chave, JSON.stringify({ em: Date.now(), j })); } catch (e) { /* cheio: segue sem guardar */ }
      marcarOffline(false);
      return j;
    } catch (erro) {
      const guardado = localStorage.getItem(chave);
      if (guardado && (erro.status === 0 || erro.status === undefined || erro.status >= 500)) {
        marcarOffline(true);
        return JSON.parse(guardado).j;
      }
      throw erro;
    }
  }

  function q(params) { return new URLSearchParams(params).toString(); }

  async function listarPasta(id) {
    if (!id) return [];
    const campos = "files(id,name,mimeType,webViewLink,createdTime,modifiedTime,size,imageMediaMetadata(time),videoMediaMetadata(durationMillis))";
    const j = await lerComCache(`${DRIVE}?${q({ q: `'${id}' in parents and trashed=false`, fields: campos, pageSize: 1000, orderBy: "name" })}`);
    return j.files || [];
  }

  const ehMidia = (f) => /^(image|video)\//.test(f.mimeType);
  const ehPasta = (f) => f.mimeType === PASTA;

  /** Álbuns de fotos: as fotos soltas da pasta Fotos e um álbum por subpasta, descendo até 3 níveis
      (ex.: Fotos/Manutenções/05 vira o álbum "Manutenções / 05"). Mais nova primeiro. */
  async function fotos(carro) {
    const albuns = [];
    const ordem = (a, b) => b.name.localeCompare(a.name, "pt-BR", { numeric: true });
    async function descer(id, nome, nivel) {
      const conteudo = await listarPasta(id);
      const itens = conteudo.filter(ehMidia);
      const subpastas = nivel < 3 ? conteudo.filter(ehPasta).sort(ordem) : [];
      const filhos = await Promise.all(subpastas.map((p) => descer(p.id, nome ? `${nome} / ${p.name}` : p.name, nivel + 1)));
      return [...(itens.length ? [{ nome: nome || "Principais", itens }] : []), ...filhos.flat()];
    }
    if (carro.pastas.fotos) albuns.push(...await descer(carro.pastas.fotos, "", 0));
    return albuns;
  }

  /** Eventos do carro: cada subpasta de <Carro>/Eventos ("AAAA-MM-DD Nome") com as fotos dela, o mais novo primeiro. */
  async function eventos(carro) {
    if (!carro.pastas.eventos) return [];
    const pastas = (await listarPasta(carro.pastas.eventos)).filter(ehPasta).sort((a, b) => b.name.localeCompare(a.name, "pt-BR", { numeric: true }));
    const conteudos = await Promise.all(pastas.map((p) => listarPasta(p.id)));
    return pastas.map((p, i) => {
      const m = p.name.match(/^(\d{4}-\d{2}(?:-\d{2})?)\s+(.+)$/);
      return { id: p.id, pasta: p.name, data: m ? m[1] : "", nome: m ? m[2] : p.name, link: p.webViewLink, itens: conteudos[i].filter(ehMidia) };
    });
  }

  /** Arquivos (não fotos) agrupados: Manutenções (com as notas), Documentos, Manuais, Utilidades. */
  async function arquivos(carro) {
    const grupos = [["Manutenções e notas", carro.pastas.manutencoes], ["Documentos", carro.pastas.documentos],
                    ["Manuais", carro.pastas.manuais], ["Utilidades", carro.pastas.utilidades]];
    const saida = [];
    for (const [nome, id] of grupos) {
      if (!id) continue;
      const itens = await listarPasta(id);
      const subpastas = itens.filter(ehPasta);
      const dentro = (await Promise.all(subpastas.map((p) => listarPasta(p.id))))
        .flatMap((lista, i) => lista.filter((f) => !ehPasta(f)).map((f) => ({ ...f, pasta: subpastas[i].name })));
      const todos = [...itens.filter((f) => !ehPasta(f)), ...dentro];
      if (todos.length) saida.push({ nome, itens: todos });
    }
    return saida;
  }

  async function valores(planilhaId, aba) {
    const url = `${SHEETS}/${planilhaId}/values/${encodeURIComponent(`'${aba}'!A1:Z300`)}?${q({ valueRenderOption: "UNFORMATTED_VALUE" })}`;
    return (await lerComCache(url)).values || [];
  }

  // ---------------------------------------------------------------- carros no Drive (padrão do construtor)
  const slug = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const MAPA_PASTAS = { "Capa": "capa", "Fotos": "fotos", "Manutenções": "manutencoes", "Documentos": "documentos", "Manuais": "manuais", "Utilidades": "utilidades", "Eventos": "eventos" };

  async function pastasDoCarro(carroId) {
    const p = { carro: carroId };
    for (const f of await listarPasta(carroId)) if (ehPasta(f) && MAPA_PASTAS[f.name]) p[MAPA_PASTAS[f.name]] = f.id;
    return p;
  }

  /** A foto mais recente de uma pasta (a pasta Capa do carro). */
  async function fotoMaisRecente(pastaId) {
    if (!pastaId) return null;
    const fotos = (await listarPasta(pastaId)).filter((f) => f.mimeType.startsWith("image/"));
    fotos.sort((a, b) => String(b.createdTime).localeCompare(String(a.createdTime)));
    return fotos[0] ? fotos[0].id : null;
  }

  /** Aba "Ficha técnica" (Grupo | Item | Valor | Observação): Cadastro → dados do carro; Fontes → links; o resto → ficha. */
  function interpretarFicha(linhas) {
    const cad = {}, grupos = [], fontes = [];
    for (const l of linhas.slice(1)) {
      const [grupo, item, valor, obs] = [0, 1, 2, 3].map((i) => String(l[i] ?? "").trim());
      if (!item) continue;
      if (grupo === "Cadastro") cad[slug(item)] = valor;
      else if (grupo === "Fontes") { if (valor) fontes.push({ nome: item, url: valor }); }
      else if (valor) {
        let g = grupos.find((x) => x.grupo === grupo);
        if (!g) grupos.push((g = { grupo, itens: [] }));
        g.itens.push({ rotulo: item, valor, obs });
      }
    }
    return { cad, grupos, fontes };
  }

  /** Os carros: os do cadastro (carros.json) completados com o Drive (a ficha da planilha manda; capa = foto mais
      recente da pasta Capa) + os carros novos montados pelo construtor (planilha "Gastos" com a aba Ficha técnica). */
  async function descobrirCarros(conhecidos) {
    const lista = conhecidos.map((c) => ({ ...c, pastas: { ...c.pastas } }));
    const j = await lerComCache(`${DRIVE}?${q({ q: "name='Gastos' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false", fields: "files(id,parents)", pageSize: 200 })}`);
    await Promise.all((j.files || []).map(async (f) => {
      let linhas;
      try { linhas = (await lerComCache(`${SHEETS}/${f.id}/values/${encodeURIComponent("'Ficha técnica'!A1:D150")}`)).values; } catch (e) { return; }
      if (!linhas) return;
      const { cad, grupos, fontes } = interpretarFicha(linhas);
      let c = lista.find((x) => x.planilha && x.planilha.original === f.id);
      if (!c) {
        const manut = f.parents && f.parents[0];
        if (!manut) return;
        const pai = (await lerComCache(`${DRIVE}/${manut}?fields=parents`)).parents;
        if (!pai || !pai[0]) return;
        let id = slug(cad.modelo) || f.id;
        while (lista.some((x) => x.id === id)) id += "-2";
        c = { id, marca: "", marca_nome: "", modelo: cad.modelo || "Carro novo", versao: "", ano: "", cor: "", placa: null, capa: null,
              pastas: await pastasDoCarro(pai[0]), ficha: [], fontes: [], novo: true,
              planilha: { original: f.id, copia: null, abas: { manutencao: "Manutenção", estetica: "Estética e Extras" } } };
        lista.push(c);
      }
      if (cad.marca) { c.marca_nome = cad.marca; c.marca = slug(cad.marca); }
      ["modelo", "versao", "ano", "cor", "placa", "km"].forEach((k) => { if (cad[k]) c[k] = cad[k]; });
      if (cad["km-em"]) c.km_em = cad["km-em"];
      if (grupos.length) c.ficha = grupos;
      if (fontes.length) c.fontes = fontes;
      if (!c.pastas.capa || !c.pastas.eventos) { try { Object.assign(c.pastas, await pastasDoCarro(c.pastas.carro)); } catch (e) { /* segue */ } }
      // capa: a escolhida na Ficha técnica (Cadastro | Capa) → a mais recente da pasta Capa → a do carros.json
      const capa = (/^[\w-]{10,}$/.test(cad.capa || "") ? cad.capa : null) || await fotoMaisRecente(c.pastas.capa).catch(() => null);
      if (capa) c.capa = capa;
    }));
    return lista;
  }

  function limparCache() {
    Object.keys(localStorage).filter((k) => k.startsWith("pitbox_cache:")).forEach((k) => localStorage.removeItem(k));
  }

  return { lerUrl: lerComCache, descobrirCarros, slug, listarPasta, fotos, eventos, arquivos, valores, limparCache, ehMidia, aoMudarOffline: (f) => ouvintes.push(f), SHEETS };
})();

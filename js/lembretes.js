/* Lembretes de manutenção (troca de óleo e o resto do plano), calculados do Histórico de manutenções da planilha.
   Como nos manuais das montadoras: cada item vence pelo KM OU pelo tempo, o que vier primeiro, a partir da última vez
   que aparece no histórico (o serviço ou as peças contêm um dos "termos" do item).
   KM atual = o maior entre o cadastro do carro (Ficha técnica → Cadastro | Km, gravado pelas configurações do carro ou
   lido do OBD2 no PC) e o maior KM do histórico. Sem KM, o lembrete vale só pela data.
   Plano: PLANO_PADRAO (carro antigo, óleo mineral) ou o "plano" do carro em carros.json (mesmo formato). */
const Lembretes = (() => {
  const AVISO_KM = 1000, AVISO_DIAS = 30;
  const PLANO_PADRAO = [
    { id: "oleo", nome: "Troca de óleo e filtro", termos: ["troca de oleo", "oleo do motor", "oleo e filtro"], km: 5000, meses: 6, nota: "óleo mineral 20W50: a cada 5.000 km ou 6 meses" },
    { id: "filtro_ar", nome: "Filtro de ar do motor", termos: ["filtro de ar", "kit de filtros", "filtros"], km: 10000, meses: 12 },
    { id: "velas", nome: "Velas e cabos de ignição", termos: ["vela"], km: 20000, meses: 24 },
    { id: "fluido_freio", nome: "Fluido de freio", termos: ["fluido de freio"], km: 0, meses: 24, nota: "absorve umidade: vence pela data mesmo rodando pouco" },
    { id: "arrefecimento", nome: "Líquido de arrefecimento", termos: ["arrefecimento", "aditivo do radiador", "aditivo radiador"], km: 0, meses: 24 },
    { id: "correia", nome: "Correia dentada e tensor", termos: ["correia dentada"], km: 40000, meses: 36 },
    { id: "freios", nome: "Revisão dos freios", termos: ["freio", "pastilha", "tambor", "sapata"], km: 10000, meses: 12 },
    { id: "alinhamento", nome: "Alinhamento e balanceamento", termos: ["alinhamento", "balanceamento"], km: 10000, meses: 12 },
  ];
  const norm = (t) => String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const hoje = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const somaMeses = (iso, n) => { const d = new Date(iso + "T00:00:00"); d.setMonth(d.getMonth() + n); return d; };
  const br = (d) => d.toLocaleDateString("pt-BR");

  function kmAtual(carro, historico) {
    const doHist = Math.max(0, ...historico.map((m) => +m.km || 0));
    const doCad = +carro.km || 0;
    return { km: Math.max(doHist, doCad), em: doCad >= doHist ? (carro.km_em || "") : "" };
  }

  /** Situação de cada item do plano: { item, ultimo, proxKm, proxData, faltaKm, faltaDias, estado } (mais urgente primeiro). */
  function calcular(carro, historico) {
    const plano = carro.plano || PLANO_PADRAO;
    const { km } = kmAtual(carro, historico);
    const ordem = { VENCIDO: 0, "EM BREVE": 1, "SEM REGISTRO": 2, OK: 3 };
    return plano.map((item) => {
      const ultimo = historico.filter((m) => item.termos.some((t) => norm(`${m.servico} ${m.pecas}`).includes(norm(t))))
        .sort((a, b) => b.data.localeCompare(a.data))[0] || null;
      const s = { item, ultimo, proxKm: null, proxData: null, faltaKm: null, faltaDias: null, estado: "SEM REGISTRO" };
      if (ultimo) {
        if (item.meses) { s.proxData = somaMeses(ultimo.data, item.meses); s.faltaDias = Math.round((s.proxData - hoje()) / 864e5); }
        if (item.km && +ultimo.km > 0) { s.proxKm = +ultimo.km + item.km; if (km > 0) s.faltaKm = s.proxKm - km; }
        s.estado = "OK";
        if ((s.faltaKm !== null && s.faltaKm <= AVISO_KM) || (s.faltaDias !== null && s.faltaDias <= AVISO_DIAS)) s.estado = "EM BREVE";
        if ((s.faltaKm !== null && s.faltaKm <= 0) || (s.faltaDias !== null && s.faltaDias <= 0)) s.estado = "VENCIDO";
      }
      return s;
    }).sort((a, b) => ordem[a.estado] - ordem[b.estado] || (a.proxData || Infinity) - (b.proxData || Infinity));
  }

  function textoFalta(s) {
    const p = [];
    if (s.faltaKm !== null) p.push(s.faltaKm <= 0 ? `passou ${(-s.faltaKm).toLocaleString("pt-BR")} km` : `faltam ${s.faltaKm.toLocaleString("pt-BR")} km`);
    else if (s.proxKm) p.push(`aos ${s.proxKm.toLocaleString("pt-BR")} km`);
    if (s.faltaDias !== null) p.push(s.faltaDias <= 0 ? `venceu em ${br(s.proxData)}` : `até ${br(s.proxData)}`);
    return p.join(" ou ");
  }

  /** Uma linha curta para a garagem e a capa: a situação da troca de óleo. */
  function resumoOleo(carro, historico) {
    const s = calcular(carro, historico).find((x) => x.item.id === "oleo");
    if (!s) return null;
    if (!s.ultimo) return { estado: s.estado, texto: "Óleo: registre a última troca" };
    return { estado: s.estado, texto: `Óleo: ${s.estado === "VENCIDO" ? "vencido" : s.estado === "EM BREVE" ? "vence logo" : "em dia"} · ${textoFalta(s)}` };
  }

  return { calcular, textoFalta, resumoOleo, kmAtual, PLANO_PADRAO, AVISO_KM, AVISO_DIAS };
})();

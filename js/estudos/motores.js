/* Estudos · Motor · Motores (lote 4 das matérias). A família do motor do Astra (GM Família II) e o C20XE, a partir das
   matérias técnicas da pasta materias/ (FlatOut!: a origem e os segredos do C20XE; versões e receitas de preparação
   da Família II), reorganizado no estilo dos Estudos. Grupo novo "Motores" na área Motor. */
(() => {
  const { fig, formula, exemplo, nota, svg, t } = Estudos.blocos;

  // ---------------------------------------------------------------- 1. Família II
  const familia = `
    <p>O motor do Astra pertence à <b>Família II</b> da GM/Opel: quatro cilindros em linha, bloco de ferro fundido, cabeçote de alumínio,
    comando no cabeçote por correia dentada. Foi fabricado no Brasil por uns 30 anos, de 1.8 a 2.4, de 8 e 16 válvulas, e equipou Monza, Kadett,
    Vectra, Calibra, Omega, Astra, Zafira e S10. Por ter medidas parecidas com as da Família I (Corsa), também vai parar em Chevettes e Corsas
    preparados.</p>
    <h3>Lendo o código do motor</h3>
    <p>O código da Opel descreve as características do motor, letra por letra. Ele não indica uma "subfamília": dois motores de nomes bem diferentes
    podem ser quase irmãos.</p>
    ${fig(svg("0 0 640 220", (() => {
      const partes = [["C", "emissões", "C = catalisador (norma dos EUA dos anos 1980); X = norma europeia dos anos 1990"], ["20", "cilindrada", "20 = 2,0 litros; 18 = 1,8; 24 = 2,4"], ["X", "taxa de compressão", "X = 10 a 11:1 · N = 9 a 9,5:1 · L = 8,5 a 9:1"], ["E", "alimentação", "E = injeção multiponto · Z = monoponto · V = carburador"], ["T", "variante", "T = turbo (só aparece quando há)"]];
      return partes.map(([l, nome, desc], i) => {
        const x = 30 + i * 118;
        return `<rect x="${x}" y="24" width="100" height="70" rx="8" class="${i === 4 ? "fx-caixa" : "fx-peca-destaque"}"/>
          <text x="${x + 50}" y="72" class="fx-txt" text-anchor="middle" style="font-size:34px">${l}</text>
          <text x="${x + 50}" y="114" class="fx-txt" text-anchor="middle">${nome}</text>
          <foreignObject x="${x - 4}" y="122" width="108" height="92"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:11px;line-height:1.3;text-align:center;color:var(--text)">${desc}</div></foreignObject>`;
      }).join("");
    })(), "Código de motor Opel"), "Decifrando um código da Família II: C20LET é catalisado, 2,0 litros, taxa baixa (L), injeção multiponto e turbo; o C20XE é o mesmo bloco com taxa alta e aspirado. (As letras de taxa variam um pouco conforme a época e a tabela consultada.)")}
    <h3>As versões que interessam</h3>
    <table class="est-tabela"><thead><tr><th>Motor</th><th>Onde</th><th>O que tem de especial</th></tr></thead><tbody>
      <tr><td><b>C20XE</b> 2.0 16V</td><td>Vectra GSi, Calibra (importados)</td><td>Cabeçote Cosworth, 150 cv. O melhor para preparação aspirada (ver o tópico seguinte)</td></tr>
      <tr><td><b>X20XEV</b> 2.0 16V</td><td>Vectra 2.0 16V nacional (1997)</td><td>Pistões próprios, 141 cv; o gargalo é o coletor de admissão</td></tr>
      <tr><td>2.0 8V <b>a álcool</b></td><td>Omega</td><td>130 cv de fábrica e bloco <b>closed deck</b> (mais rígido)</td></tr>
      <tr><td>2.0 8V <b>flex</b></td><td>Astra, Vectra, Zafira flex</td><td>Taxa alta (para o etanol), coletor de plástico, <b>comando roletado</b> (mais eficiente, menos robusto para preparar)</td></tr>
      <tr><td>2.0 8V gasolina</td><td><b>Astra da garagem</b></td><td>Balancins de contato com tuchos hidráulicos; a base das receitas "básicas"</td></tr>
      <tr><td>C20YE / C20LET</td><td>Omega / Calibra Turbo</td><td>Taxa mais baixa e bloco closed deck: os preferidos para turbo</td></tr>
    </tbody></table>
    <h3>Receitas aspiradas (em resumo)</h3>
    <table class="est-tabela"><thead><tr><th>Nível</th><th>8 válvulas</th><th>16 válvulas</th></tr></thead><tbody>
      <tr><td><b>Básica</b></td><td>Comando "letra K" original GM (mantém tuchos hidráulicos), coletor de escape 4×1 <b>longo</b> (≈ 850 mm), coletor de admissão de plástico do flex. Melhor com injeção programável; no mínimo, ajustar pressão de combustível ou remapear</td><td>Os cabeçotes já passam de 120 CFM: escape 4×2×1 longo</td></tr>
      <tr><td><b>Intermediária</b></td><td>Comando mais bravo (polia regulável, molas novas, tuchos travados), cabeçote trabalhado com moderação, pistões de Monza a álcool (taxa), bomba de óleo do 2.4, injeção programável, limite ≈ 7.000 rpm</td><td>Comandos do C20XE, taxa maior, bicos maiores</td></tr>
      <tr><td><b>Avançada</b></td><td>Comando acima de 300°, tuchos mecânicos, válvulas de admissão de 43 mm, borboletas individuais, etanol. Perde muito em baixa</td><td>Comandos perto de 300°, cabeçote em bancada de fluxo, borboletas individuais, cárter seco. Os melhores passam de 100 cv/l</td></tr>
    </tbody></table>
    ${formula(`r/l = <span class="frac"><span>curso / 2</span><span>comprimento da biela</span></span>`, `Quanto menor, menos força lateral no pistão (ver <a href="#/estudos/motor/pistao">Pistão e anéis</a>). Montar virabrequim e bielas de outras versões muda essa relação.`)}
    ${exemplo("o \"1.9 girador\"", `<p>Bloco do 1.8/2.0 + virabrequim do 1.8 (curso 79,5 mm) + pistões do 2.4 (87,5 mm) + bielas do 2.4 (148 mm):
      cilindrada = 0,7854 × 8,75² × 7,95 × 4 = <b>1.912 cm³</b>. r/l = 39,75 / 148 = <b>0,27</b>, contra 43 / ~146 ≈ 0,29 do 2.0 original: curso curto e biela longa, um motor que gosta de girar.
      A pegadinha: o pistão de 2.0 (86 mm) no 1.8 derruba a taxa, porque a altura de compressão é outra.</p>`)}
    ${nota(`<b>Turbo:</b> para turbo, procure os blocos <b>closed deck</b> (C20XE, C20YE): a parte de cima do bloco, em volta dos cilindros, é fechada e segura melhor a junta sob pressão. Em pista, o 16V aguenta melhor o calor que o 8V. Intercooler e radiador de óleo são obrigatórios.`, "amarelo")}
    ${nota(`<b>No Astra:</b> o 2.0 8V a gasolina do seu carro é o ponto de partida da receita básica. Antes de qualquer preparação, a base: correia dentada e tensor em dia (é motor de correia), arrefecimento sem vazamento e óleo trocado no prazo.`, "azul")}`;

  // ---------------------------------------------------------------- 2. C20XE
  const c20xe = `
    <p>Em meados dos anos 1980 a Opel precisava de um motor de 16 válvulas para competir com os italianos e japoneses. Fritz Indra, chefe de
    motores, decidiu aproveitar o bloco da recém-lançada Família II e encomendou à <b>Cosworth</b> um cabeçote novo. Saiu em 1987: DOHC,
    quatro válvulas por cilindro, sobre o bloco do 20NE.</p>
    <h3>O que tem no cabeçote</h3>
    <ul>
      <li><b>Comandos ocos</b> (menos inércia), com bastante cruzamento e duração para render em alta.</li>
      <li><b>46° entre as válvulas</b> de admissão e escape: permite válvulas maiores dentro do cilindro (ver <a href="#/estudos/motor/camara">Câmara de combustão</a>).</li>
      <li><b>Válvulas de escape com sódio</b>: a haste oca tem sódio, que derrete com o calor e, chacoalhando, leva calor da cabeça da válvula para a haste e a guia.</li>
      <li><b>Fundição Coscast</b>: a liga é injetada no molde sob pressão, em vez de despejada. Menos porosidade e superfícies mais lisas: cabeçote mais forte e durável.</li>
    </ul>
    ${formula(`taxa: 9,2:1 (20NE) → 10,5:1 (20XE)`, `Pistões novos acompanharam o cabeçote. Resultado: <b>156 cv a 6.000 rpm</b> e 20,7 kgfm a 4.600 rpm; com catalisador e sonda (o "C" do código), <b>150 cv</b> e 20 kgfm.`)}
    ${exemplo("cv por litro, o 2.0 de 8V × o de 16V", `<p>C20XE: 150 cv / 1,998 l = <b>75 cv/l</b>. O 2.0 8V do Astra: 116 / 1,998 = <b>58 cv/l</b>. Mesmo bloco, mesmo diâmetro e curso (86 × 86 mm): os 29% de diferença vêm quase todos do cabeçote (quatro válvulas, duplo comando, taxa) e da rotação mais alta.</p>`)}
    <h3>Os quatro cabeçotes</h3>
    <table class="est-tabela"><thead><tr><th>Cabeçote</th><th>Anos</th><th>Como identificar</th><th>Fama</th></tr></thead><tbody>
      <tr><td><b>Coscast</b></td><td>1987–1991 e de novo até 1996</td><td>Logotipo Coscast abaixo da segunda saída de escape</td><td>O mais procurado: menos porosidade, mais durável</td></tr>
      <tr><td>KS700</td><td>A partir de 1991</td><td>"700" no fim do número, atrás (lado do volante)</td><td>Feito pela Kolbenschmidt para baratear; relatos de microtrincas nos canais e água no óleo</td></tr>
      <tr><td>KS400</td><td>1993–1994</td><td>Mesma posição</td><td>Reforçado; dutos levemente menores, sem perda relevante</td></tr>
      <tr><td>KS859</td><td>Mesma época</td><td>Mesma posição</td><td>Variação do KS400 para o módulo de ignição novo</td></tr>
    </tbody></table>
    <h3>No Brasil e nas pistas</h3>
    <p>Aqui ele chegou no <b>Vectra GSi</b> de primeira geração (o carro mais rápido do mercado na época) e no <b>Calibra</b> (1993). O Vectra e o
    Astra nacionais não o receberam: a GM do Brasil fez outro 16V, com cabeçote próprio, menos potência e foco em torque em baixa. Nas pistas o
    C20XE durou mais de 20 anos: WRC, BTCC e DTM nos anos 1980, Fórmula 3 até a década de 2010 e WTCC até 2011 (Chevrolet Lacetti e até Lada
    Priora). Preparadores tiram até 300 cv dele aspirado.</p>
    ${nota(`<b>Válvula de sódio pede cuidado:</b> não se corta nem se descarta uma válvula de escape com sódio como sucata comum; o sódio reage violentamente com água. Na retífica, o destino é o do fabricante.`, "vermelho")}`;

  Estudos.registrarGrupo("motor", { id: "motores", nome: "Motores", icone: "e:motor", topicos: [
    t("familia-ii", "GM Família II (o motor do Astra)", "e:bloco", "Códigos, versões e receitas de preparação da família do 2.0 do Astra.", familia),
    t("c20xe", "C20XE: o 16V da Cosworth", "e:cabecote", "O cabeçote Cosworth, os quatro tipos de cabeçote e a carreira nas pistas.", c20xe),
  ] });
})();

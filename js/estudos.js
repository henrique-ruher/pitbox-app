/* Estudos: área técnica do PITBOX, separada por sistema (Motor, Câmbio, Freios…). Cada tópico tem texto, desenhos
   (SVG embutido, segue o tema claro/escuro pelas classes .fx-* de pitbox.css), fórmulas e exemplos com os carros da
   garagem. Só conteúdo: nada aqui fala com o Google. Endereços: #/estudos · #/estudos/<sistema> · #/estudos/<sistema>/<tópico>.
   Para acrescentar um sistema ou tópico: um item em SECOES (o tópico é {id, titulo, resumo, html}). */
const Estudos = (() => {
  // ---------------------------------------------------------------- blocos de montagem
  const fig = (svg, legenda) => `<figure class="est-fig">${svg}${legenda ? `<figcaption>${legenda}</figcaption>` : ""}</figure>`;
  const formula = (expr, onde) => `<div class="est-formula"><div class="est-expr">${expr}</div>${onde ? `<div class="est-onde">${onde}</div>` : ""}</div>`;
  const exemplo = (titulo, corpo) => `<div class="est-exemplo"><div class="est-exemplo-tit">Exemplo: ${titulo}</div>${corpo}</div>`;
  const nota = (corpo, tom = "") => `<div class="est-nota ${tom}">${corpo}</div>`;
  const svg = (vb, corpo, rotulo) => `<svg class="est-svg" viewBox="${vb}" role="img" aria-label="${rotulo}">${corpo}</svg>`;
  /** Ponta de seta (marker) com id único por desenho. */
  const seta = (id, classe = "fx-seta") => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="${classe}"/></marker></defs>`;

  // ================================================================ MOTOR
  const blowby = `
    <p>Nenhum anel de pistão veda 100%. Durante a combustão, a pressão no cilindro passa de <b>40–60 bar</b> e uma parte dos gases
    escapa entre os anéis e a parede do cilindro, indo parar no cárter. Esse vazamento se chama <b>blow-by</b>. Ele traz vapor d'água,
    combustível não queimado e ácidos, que contaminam o óleo e ainda pressurizam o cárter (o que empurra óleo pelos retentores).</p>
    <p>A <b>ventilação do cárter</b>, o "by-pass" ou respiro, tira esses gases dali e manda para a admissão, onde eles são queimados de novo.
    O sistema moderno é o <b>PCV</b> (<i>Positive Crankcase Ventilation</i>): o vácuo do coletor puxa os gases através de uma válvula
    calibrada, e entra ar fresco pelo lado do filtro de ar para "lavar" o cárter.</p>
    ${fig(svg("0 0 600 330", `${seta("s-pcv-a", "fx-seta-adm")}${seta("s-pcv-e", "fx-seta-esc")}
      <rect x="20" y="20" width="110" height="46" rx="8" class="fx-caixa"/><text x="75" y="48" class="fx-txt" text-anchor="middle">Filtro de ar</text>
      <path d="M130 43 H215 V70" class="fx-cano"/>
      <rect x="196" y="70" width="40" height="20" rx="3" class="fx-peca"/><text x="190" y="84" class="fx-txt-p" text-anchor="end">borboleta</text>
      <path d="M216 90 V112 H300" class="fx-cano"/><text x="214" y="138" class="fx-txt-p" text-anchor="middle">coletor (vácuo)</text>
      <rect x="290" y="96" width="210" height="34" rx="6" class="fx-caixa"/><text x="395" y="118" class="fx-txt" text-anchor="middle">cabeçote</text>
      <rect x="330" y="130" width="130" height="110" class="fx-cilindro"/>
      <rect x="336" y="182" width="118" height="44" rx="4" class="fx-peca"/>
      <line x1="336" y1="190" x2="454" y2="190" class="fx-linha"/><line x1="336" y1="197" x2="454" y2="197" class="fx-linha"/>
      <text x="395" y="216" class="fx-txt-p" text-anchor="middle">pistão + anéis</text>
      <path d="M270 240 H520 V312 H270 Z" class="fx-caixa"/><path d="M276 292 q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" class="fx-oleo"/>
      <text x="395" y="268" class="fx-txt" text-anchor="middle">cárter</text>
      <path d="M342 160 V250" class="fx-fluxo-esc" marker-end="url(#s-pcv-e)"/><path d="M448 160 V250" class="fx-fluxo-esc" marker-end="url(#s-pcv-e)"/>
      <text x="468" y="160" class="fx-txt-p fx-esc">blow-by</text><text x="468" y="174" class="fx-txt-p fx-esc">(gases que</text><text x="468" y="188" class="fx-txt-p fx-esc">passam pelos</text><text x="468" y="202" class="fx-txt-p fx-esc">anéis)</text>
      <path d="M520 262 H560 V60" class="fx-cano"/><circle cx="560" cy="60" r="16" class="fx-peca-destaque"/><text x="560" y="64" class="fx-txt-p" text-anchor="middle">PCV</text>
      <path d="M560 44 V14 H260 V102" class="fx-fluxo-esc" marker-end="url(#s-pcv-e)"/>
      <text x="410" y="30" class="fx-txt-p fx-esc" text-anchor="middle">gases voltam para a admissão e são queimados</text>
      <path d="M150 43 H180" class="fx-fluxo-adm" marker-end="url(#s-pcv-a)"/>
      <path d="M100 66 V280 H262" class="fx-fluxo-adm" marker-end="url(#s-pcv-a)"/>
      <text x="108" y="200" class="fx-txt-p fx-adm">ar fresco entra no cárter</text><text x="108" y="214" class="fx-txt-p fx-adm">(respiro do lado do filtro)</text>
    `, "Ventilação positiva do cárter"), "Ventilação positiva do cárter (PCV): o vácuo do coletor puxa o blow-by pela válvula PCV, e o ar fresco entra pelo respiro.")}
    <h3>Como a válvula PCV trabalha</h3>
    <table class="est-tabela"><thead><tr><th>Situação</th><th>Vácuo no coletor</th><th>Válvula PCV</th></tr></thead><tbody>
      <tr><td>Marcha lenta / desaceleração</td><td>Alto</td><td>Quase fechada (pouco fluxo: o blow-by é pequeno e não pode empobrecer a lenta)</td></tr>
      <tr><td>Carga parcial</td><td>Médio</td><td>Aberta (fluxo máximo)</td></tr>
      <tr><td>Acelerador no fundo</td><td>Baixo</td><td>Pouco fluxo pela PCV; o excesso sai pelo respiro do lado do filtro</td></tr>
      <tr><td>Retorno de chama na admissão</td><td>—</td><td>Fecha e protege o cárter (vapor de óleo é inflamável)</td></tr>
    </tbody></table>
    <h3>Sintomas de problema</h3>
    <ul>
      <li><b>PCV entupida ou mangueira obstruída:</b> o cárter pressuriza, aparecem vazamentos nos retentores e na junta da tampa de válvulas, a vareta "sopra" e o óleo vira borra (o vapor d'água não sai).</li>
      <li><b>PCV travada aberta ou mangueira furada:</b> entra ar falso, a lenta fica irregular, a mistura empobrece e o consumo de óleo aumenta (o óleo é sugado).</li>
      <li><b>Óleo no coletor e no corpo de borboleta:</b> um pouco é normal. Muito óleo indica blow-by alto (anéis gastos) ou falta de separador de óleo.</li>
    </ul>
    ${exemplo("teste da tampa de óleo", `<p>Com o motor em marcha lenta, tire a tampa de abastecimento de óleo e encoste um papel nela. Com o PCV funcionando, o papel é levemente <b>puxado</b> (o cárter está em vácuo). Se o papel for <b>soprado</b> com força e sair muita fumaça, o blow-by está alto: faça um teste de compressão e de estanqueidade (leak-down) dos cilindros.</p>`)}
    ${nota(`<b>Não confunda com o "by-pass" do filtro de óleo.</b> Dentro do filtro existe uma <b>válvula de alívio</b> (by-pass) que abre quando o elemento entope ou o óleo está muito grosso, no frio. Nessa hora o óleo passa sem filtrar, porque óleo sujo é melhor que falta de óleo. Por isso a troca no prazo importa: um filtro saturado trabalha com o by-pass aberto.`)}
    ${nota(`<b>Catch can</b> (separador de óleo): um recipiente no caminho do blow-by que condensa o óleo antes de ele chegar à admissão. Ajuda nos motores com injeção direta e nos motores preparados. Ele precisa ser esvaziado de tempos em tempos.`, "azul")}`;

  const balancim = `
    <p>O <b>balancim</b> é uma alavanca que transmite o movimento do comando para a válvula. Ele gira em torno de um <b>pivô</b>
    (um eixo, uma rótula ou um tucho hidráulico). Num lado, ele é empurrado pelo came (direto ou por uma vareta); do outro lado, empurra a haste da válvula.</p>
    <p>Como é uma alavanca, ele <b>multiplica</b> o levante: com o braço do lado da válvula mais comprido que o do lado do came, a válvula abre mais do que o came levanta.
    Essa proporção é a <b>razão do balancim</b>.</p>
    ${fig(svg("0 0 600 300", `${seta("s-bal")}
      <circle cx="160" cy="236" r="44" class="fx-peca"/><path d="M128 206 C140 168 180 168 192 206" class="fx-peca-destaque"/>
      <text x="160" y="292" class="fx-txt-p" text-anchor="middle">came (comando)</text>
      <rect x="152" y="150" width="16" height="44" class="fx-peca"/><text x="128" y="174" class="fx-txt-p" text-anchor="end">seguidor</text>
      <path d="M140 140 L470 140" class="fx-alavanca"/>
      <circle cx="250" cy="140" r="11" class="fx-pivo"/><path d="M238 162 L250 151 L262 162 Z" class="fx-peca"/>
      <text x="250" y="186" class="fx-txt-p" text-anchor="middle">pivô</text>
      <rect x="440" y="146" width="12" height="104" class="fx-peca"/>
      <path d="M420 170 l52 8 l-52 8 l52 8 l-52 8 l52 8 l-52 8 l52 8" class="fx-mola"/><text x="480" y="200" class="fx-txt-p">mola</text>
      <path d="M410 262 L482 262 L460 250 L432 250 Z" class="fx-peca-destaque"/><text x="490" y="266" class="fx-txt-p">válvula</text>
      <line x1="160" y1="104" x2="250" y2="104" class="fx-cota" marker-start="url(#s-bal)" marker-end="url(#s-bal)"/><text x="205" y="96" class="fx-txt" text-anchor="middle">a</text>
      <line x1="250" y1="104" x2="446" y2="104" class="fx-cota" marker-start="url(#s-bal)" marker-end="url(#s-bal)"/><text x="348" y="96" class="fx-txt" text-anchor="middle">b</text>
      <path d="M150 60 V30" class="fx-fluxo-adm" marker-end="url(#s-bal)"/><text x="162" y="44" class="fx-txt-p fx-adm">came sobe</text>
      <path d="M446 30 V60" class="fx-fluxo-esc" marker-end="url(#s-bal)"/><text x="458" y="44" class="fx-txt-p fx-esc">válvula desce (abre)</text>
    `, "Balancim como alavanca"), "O balancim é uma alavanca: a = braço do lado do came, b = braço do lado da válvula.")}
    ${formula(`levante da válvula = levante do came × <span class="frac"><span>b</span><span>a</span></span>`, `<b>b/a</b> é a razão do balancim (normalmente entre 1,4 e 1,8 nos motores de rua).`)}
    ${exemplo("ganho com balancim de razão maior", `<p>Came com <b>6,5 mm</b> de levante e balancim de razão <b>1,5</b>: a válvula abre 6,5 × 1,5 = <b>9,75 mm</b>.
      Trocando por um balancim de razão <b>1,6</b>, com o mesmo comando, ela abre 6,5 × 1,6 = <b>10,4 mm</b> (+0,65 mm).</p>
      <p>Por isso, nos motores de vareta, o balancim de razão maior é um jeito barato de ganhar levante. O custo é que a válvula também acelera mais (veja <i>flutuação de válvulas</i>),
      então as molas e a folga entre a válvula e o pistão precisam ser conferidas.</p>`)}
    <h3>Tipos</h3>
    <table class="est-tabela"><thead><tr><th>Tipo</th><th>Como é</th><th>Onde aparece</th></tr></thead><tbody>
      <tr><td><b>Balancim com vareta (OHV)</b></td><td>Comando no bloco, vareta até o balancim no cabeçote</td><td>V8 americanos, Opala, Fusca</td></tr>
      <tr><td><b>Balancim de dedo</b> (<i>finger follower</i>)</td><td>Apoia num pivô (muitas vezes um tucho hidráulico) e o came empurra o meio dele</td><td>Muitos motores SOHC/DOHC modernos</td></tr>
      <tr><td><b>Com rolete</b></td><td>Um rolamento no ponto de contato com o came: menos atrito e permite perfis mais agressivos</td><td>Motores modernos; preparação</td></tr>
      <tr><td><b>Sem balancim</b> (tucho de copo)</td><td>O came empurra direto o tucho, que empurra a válvula (razão 1:1)</td><td>VW AP (Golf), Ford Sigma (Focus)</td></tr>
    </tbody></table>
    ${nota(`<b>Folga de válvula:</b> nos balancins e tuchos mecânicos existe uma folga (por exemplo, 0,20 mm na admissão) para compensar a dilatação com o calor. Pouca folga: a válvula não fecha direito e queima. Muita folga: barulho ("batida de tucho") e menos levante. Os tuchos <b>hidráulicos</b> zeram a folga sozinhos, usando a pressão do óleo.`)}`;

  const comando = `
    <p>O <b>comando de válvulas</b> (eixo de cames) é o eixo que abre e fecha as válvulas na hora certa. Cada <b>came</b> (ressalto) tem um perfil que define
    <b>quando</b> a válvula abre, <b>quanto</b> ela abre e <b>por quanto tempo</b> fica aberta. Ele é sincronizado com o virabrequim por correia, corrente ou engrenagens.</p>
    ${formula(`rotação do comando = <span class="frac"><span>rotação do virabrequim</span><span>2</span></span>`, `Num motor de 4 tempos, cada válvula abre uma vez a cada <b>2 voltas</b> do virabrequim (720°). Por isso a polia do comando tem o dobro de dentes da polia do virabrequim.`)}
    ${fig(svg("0 0 600 300", `${seta("s-cam")}
      <circle cx="200" cy="180" r="78" class="fx-tracejado"/>
      <path d="M122 180 A78 78 0 0 0 278 180 C278 120 232 62 200 58 C168 62 122 120 122 180 Z" class="fx-came"/>
      <circle cx="200" cy="180" r="14" class="fx-pivo"/>
      <rect x="160" y="22" width="80" height="34" rx="4" class="fx-peca"/><text x="250" y="44" class="fx-txt-p">seguidor (tucho)</text>
      <line x1="200" y1="102" x2="360" y2="102" class="fx-guia"/><line x1="200" y1="58" x2="360" y2="58" class="fx-guia"/>
      <line x1="350" y1="102" x2="350" y2="58" class="fx-cota" marker-start="url(#s-cam)" marker-end="url(#s-cam)"/>
      <text x="362" y="84" class="fx-txt">levante do came</text>
      <text x="200" y="290" class="fx-txt-p" text-anchor="middle">círculo de base (válvula fechada)</text>
      <path d="M255 116 Q300 130 330 150" class="fx-guia"/><text x="334" y="156" class="fx-txt-p">flanco de abertura</text>
      <path d="M145 116 Q100 130 70 150" class="fx-guia"/><text x="66" y="156" class="fx-txt-p" text-anchor="end">flanco de</text><text x="66" y="170" class="fx-txt-p" text-anchor="end">fechamento</text>
      <text x="200" y="82" class="fx-txt-p" text-anchor="middle">nariz</text>
      <path d="M300 230 A100 100 0 0 1 240 268" class="fx-fluxo-adm" marker-end="url(#s-cam)"/><text x="310" y="246" class="fx-txt-p fx-adm">sentido de giro</text>
      <rect x="420" y="190" width="160" height="96" rx="8" class="fx-caixa"/>
      <text x="432" y="212" class="fx-txt-p"><tspan font-weight="700">Levante</tspan>: quanto abre (mm)</text>
      <text x="432" y="234" class="fx-txt-p"><tspan font-weight="700">Duração</tspan>: quanto tempo</text>
      <text x="432" y="250" class="fx-txt-p">fica aberta (graus)</text>
      <text x="432" y="272" class="fx-txt-p"><tspan font-weight="700">Fase</tspan>: quando abre</text>
    `, "Anatomia de um came"), "Anatomia de um came. Enquanto o seguidor está no círculo de base, a válvula fica fechada; os flancos abrem e fecham; o nariz dá o levante máximo.")}
    <h3>Os números de um comando</h3>
    <ul>
      <li><b>Duração</b>: quantos graus <i>do virabrequim</i> a válvula fica aberta. Os fabricantes medem a partir de um levante de referência (0,05" = 1,27 mm é o padrão para comparar comandos). Comando de rua: 200–230°. Bravo: 260°+.</li>
      <li><b>Levante</b>: abertura máxima da válvula (o levante do came × a razão do balancim).</li>
      <li><b>Centro do lóbulo</b>: em que ângulo a válvula está no levante máximo (por exemplo, a admissão 108° depois do PMS).</li>
      <li><b>LSA</b> (ângulo entre os centros dos lóbulos de admissão e escape, em graus de <i>comando</i>): LSA menor = mais cruzamento.</li>
    </ul>
    ${formula(`duração da admissão = AAA + 180° + RFA &nbsp;&nbsp;·&nbsp;&nbsp; LSA = <span class="frac"><span>centro adm. + centro esc.</span><span>2</span></span>`,
      `<b>AAA</b> = avanço de abertura da admissão (graus antes do PMS) · <b>RFA</b> = retardo de fechamento da admissão (graus depois do PMI). Os centros dos lóbulos são medidos em graus do virabrequim a partir do PMS; a média dá o LSA em graus do comando.`)}
    ${exemplo("lendo a ficha de um comando", `<p>Ficha: admissão abre <b>12° APMS</b> e fecha <b>40° DPMI</b>; escape abre <b>42° APMI</b> e fecha <b>10° DPMS</b>.</p>
      <ul><li>Duração da admissão = 12 + 180 + 40 = <b>232°</b></li><li>Duração do escape = 42 + 180 + 10 = <b>232°</b></li>
      <li>Centro da admissão = (232 / 2) − 12 = <b>104° DPMS</b> · centro do escape = (232 / 2) − 10 = <b>106° APMS</b></li>
      <li>LSA = (104 + 106) / 2 = <b>105°</b> · cruzamento = 12 + 10 = <b>22°</b></li></ul>`)}
    <h3>Onde fica o comando</h3>
    ${fig(svg("0 0 600 230", `
      <g><rect x="20" y="20" width="170" height="190" rx="10" class="fx-caixa"/><text x="105" y="44" class="fx-txt" text-anchor="middle">OHV (vareta)</text>
        <rect x="70" y="120" width="70" height="70" class="fx-cilindro"/><circle cx="45" cy="178" r="14" class="fx-came"/>
        <line x1="45" y1="164" x2="45" y2="80" class="fx-alavanca"/><path d="M38 76 L120 76" class="fx-alavanca"/><circle cx="80" cy="76" r="5" class="fx-pivo"/>
        <line x1="115" y1="80" x2="115" y2="116" class="fx-haste"/><text x="105" y="204" class="fx-txt-p" text-anchor="middle">comando no bloco</text></g>
      <g><rect x="215" y="20" width="170" height="190" rx="10" class="fx-caixa"/><text x="300" y="44" class="fx-txt" text-anchor="middle">SOHC (1 comando)</text>
        <rect x="265" y="120" width="70" height="70" class="fx-cilindro"/><circle cx="300" cy="72" r="14" class="fx-came"/>
        <line x1="282" y1="90" x2="282" y2="116" class="fx-haste"/><line x1="318" y1="90" x2="318" y2="116" class="fx-haste"/>
        <text x="300" y="204" class="fx-txt-p" text-anchor="middle">Golf AP · Astra 8V</text></g>
      <g><rect x="410" y="20" width="170" height="190" rx="10" class="fx-caixa"/><text x="495" y="44" class="fx-txt" text-anchor="middle">DOHC (2 comandos)</text>
        <rect x="460" y="120" width="70" height="70" class="fx-cilindro"/><circle cx="470" cy="72" r="13" class="fx-came fx-adm-preench"/><circle cx="520" cy="72" r="13" class="fx-came fx-esc-preench"/>
        <line x1="474" y1="88" x2="478" y2="116" class="fx-haste"/><line x1="516" y1="88" x2="512" y2="116" class="fx-haste"/>
        <text x="495" y="204" class="fx-txt-p" text-anchor="middle">Focus Sigma 16V</text></g>
    `, "OHV, SOHC e DOHC"), "OHV: comando no bloco, válvulas acionadas por varetas e balancins. SOHC: um comando no cabeçote. DOHC: um comando para a admissão e outro para o escape (permite variar a fase de cada um).")}
    <ul>
      <li><b>Golf (AP 1.8 Mi):</b> SOHC 8V, correia dentada, o came empurra direto os tuchos de copo hidráulicos.</li>
      <li><b>Astra (Família II 2.0 8V):</b> SOHC 8V, correia dentada.</li>
      <li><b>Focus (Sigma 1.6 Ti-VCT):</b> DOHC 16V com <b>variador de fase nos dois comandos</b> (Ti-VCT): a central adianta ou atrasa cada comando conforme a rotação e a carga, ou seja, muda o cruzamento com o motor andando.</li>
    </ul>
    ${nota(`<b>Fase variável</b> (VVT, Ti-VCT, VANOS…): um comando fixo é sempre um meio-termo entre torque em baixa e potência em alta. Girar o comando em relação à polia (com pressão de óleo) muda o momento de abertura sem trocar o perfil. Sistemas como o VTEC da Honda trocam o próprio perfil do came em alta rotação.`, "azul")}`;

  const seguidor = `
    <p>O <b>seguidor de came</b> é a peça que "lê" o perfil do came e transmite o movimento: um <b>tucho</b> (copo, cilindro com rolete) ou um <b>balancim de dedo</b>.
    É no contato came–seguidor que está uma das maiores pressões de contato do motor. Por isso essa região sofre com óleo errado e com falta de lubrificação na partida.</p>
    ${fig(svg("0 0 600 260", `
      <g><text x="100" y="22" class="fx-txt" text-anchor="middle">Tucho de copo (direto)</text>
        <path d="M60 120 A40 40 0 0 0 140 120 C140 92 116 62 100 60 C84 62 60 92 60 120 Z" class="fx-came" transform="translate(0,-28)"/>
        <rect x="64" y="36" width="72" height="0" class="fx-peca"/>
        <path d="M66 66 h68 v56 h-68 z" class="fx-peca" transform="translate(0,62)"/>
        <line x1="100" y1="184" x2="100" y2="236" class="fx-haste"/><path d="M76 244 L124 244 L112 236 L88 236 Z" class="fx-peca-destaque"/>
        <text x="100" y="258" class="fx-txt-p" text-anchor="middle">AP (Golf) · Sigma (Focus)</text></g>
      <g><text x="300" y="22" class="fx-txt" text-anchor="middle">Tucho de rolete</text>
        <circle cx="300" cy="214" r="34" class="fx-came"/><circle cx="300" cy="166" r="14" class="fx-rolete"/>
        <rect x="284" y="96" width="32" height="64" rx="4" class="fx-peca"/><line x1="300" y1="96" x2="300" y2="40" class="fx-haste"/>
        <text x="324" y="64" class="fx-txt-p">vareta</text><text x="330" y="170" class="fx-txt-p">rolete</text></g>
      <g><text x="500" y="22" class="fx-txt" text-anchor="middle">Balancim de dedo roletado</text>
        <rect x="414" y="100" width="26" height="60" rx="4" class="fx-peca"/><text x="427" y="178" class="fx-txt-p" text-anchor="middle">tucho</text><text x="427" y="192" class="fx-txt-p" text-anchor="middle">hidráulico</text>
        <path d="M418 98 Q500 84 580 104" class="fx-alavanca"/><circle cx="500" cy="80" r="11" class="fx-rolete"/>
        <circle cx="500" cy="46" r="22" class="fx-came"/>
        <line x1="572" y1="108" x2="572" y2="220" class="fx-haste"/><path d="M550 228 L594 228 L584 220 L560 220 Z" class="fx-peca-destaque"/></g>
    `, "Tipos de seguidor de came"), "Três jeitos de seguir o came: o tucho de copo recebe o came direto; o tucho de rolete (geralmente com vareta) rola sobre o came; o balancim de dedo roletado pivota sobre um tucho hidráulico.")}
    <table class="est-tabela"><thead><tr><th></th><th>Deslizante (plano / copo)</th><th>Com rolete</th></tr></thead><tbody>
      <tr><td>Atrito</td><td>Maior (deslizamento)</td><td>Bem menor (rolamento)</td></tr>
      <tr><td>Perfil do came</td><td>Limitado: o flanco não pode ser íngreme demais (o came "crava" na borda do tucho)</td><td>Permite abrir mais rápido (mais área sob a curva)</td></tr>
      <tr><td>Massa</td><td>Copo: leve e rígido (bom em alta rotação)</td><td>Mais pesado (rolete e eixo)</td></tr>
      <tr><td>Cuidado</td><td>Precisa de óleo com aditivo antidesgaste (ZDDP) e amaciamento correto</td><td>Rolamento do rolete pode quebrar se o óleo estiver sujo</td></tr>
    </tbody></table>
    ${formula(`diâmetro mínimo do tucho plano ≈ 2 × velocidade máxima do levante (mm/grau) × <span class="frac"><span>180</span><span>π</span></span>`,
      `Num tucho plano, o ponto de contato "anda" do centro para a borda conforme o came acelera a válvula. Quanto mais rápido o perfil abre, mais o contato se afasta do centro: o diâmetro do tucho limita o quão agressivo o came pode ser.`)}
    ${exemplo("por que o came não pode ser mais agressivo no AP", `<p>Se um perfil levanta a válvula a no máximo <b>0,25 mm por grau de came</b>, o ponto de contato se afasta do centro do tucho cerca de 0,25 × 57,3 = <b>14,3 mm</b>. Um tucho de 35 mm (raio 17,5 mm) ainda aguenta; com um perfil de 0,32 mm/grau, o contato iria a 18,3 mm, ou seja, para fora do tucho. Para ir além, usa-se tucho maior ou rolete.</p>`)}
    ${nota(`<b>Tucho hidráulico "batendo" na partida</b> é comum no AP: o óleo escoa do tucho com o motor parado e ele leva alguns segundos para encher. Se o barulho continua com o motor quente, pode ser óleo velho ou fino demais, pressão baixa, ou um tucho com desgaste.`)}`;

  const flutuacao = `
    <p>A válvula é empurrada pelo came na abertura, mas quem a faz <b>voltar</b> e seguir o perfil é a <b>mola</b>. Depois do nariz do came, o perfil "foge" da válvula, e ela, por inércia, quer continuar subindo.
    Se a força da mola for menor que a força de inércia, a válvula <b>perde contato com o came</b>: é a <b>flutuação</b>. Em seguida, ela fecha atrasada e <b>quica</b> na sede.</p>
    ${fig(svg("0 0 620 270", `
      <line x1="40" y1="220" x2="600" y2="220" class="fx-eixo"/><line x1="40" y1="220" x2="40" y2="20" class="fx-eixo"/>
      <text x="44" y="16" class="fx-txt-p">levante</text><text x="600" y="240" class="fx-txt-p" text-anchor="end">ângulo do virabrequim →</text>
      <path d="M60 220 C150 220 190 70 280 70 C370 70 410 220 500 220" class="fx-curva-ref"/>
      <path d="M60 220 C150 220 185 64 280 50 C390 36 450 210 530 220 Q542 196 554 220 Q564 206 574 220 Q581 213 588 220" class="fx-curva-esc"/>
      <path d="M300 46 Q330 26 360 36" class="fx-guia"/><text x="364" y="34" class="fx-txt-p fx-esc">válvula descola do came</text>
      <text x="540" y="186" class="fx-txt-p fx-esc" text-anchor="middle">quica na sede</text>
      <text x="200" y="118" class="fx-txt-p fx-mudo" text-anchor="end">perfil do came →</text>
      <rect x="380" y="100" width="12" height="3" class="fx-legenda-ref"/><text x="398" y="105" class="fx-txt-p">o que o came manda</text>
      <rect x="380" y="120" width="12" height="3" class="fx-legenda-esc"/><text x="398" y="125" class="fx-txt-p">o que a válvula faz (rotação alta)</text>
    `, "Flutuação de válvula"), "Em rotação alta, a válvula passa do levante do came (descola), fecha atrasada e quica na sede.")}
    <h3>Por que piora com a rotação</h3>
    ${formula(`F<sub>inércia</sub> = m × a &nbsp;&nbsp;&nbsp; e &nbsp;&nbsp;&nbsp; a ∝ (rpm)²`,
      `<b>m</b> = massa que se move (válvula + metade da mola + prato + travas + tucho/balancim) · <b>a</b> = aceleração da válvula. Para o mesmo perfil, a aceleração cresce com o <b>quadrado</b> da rotação. Para não flutuar: <b>F<sub>mola</sub> &gt; F<sub>inércia</sub></b> em todo o fechamento.`)}
    ${exemplo("o quadrado da rotação", `<p>Se a 3.000 rpm a inércia na desaceleração da válvula pede <b>150 N</b> de mola, a 6.000 rpm ela pede 150 × (6.000 / 3.000)² = <b>600 N</b>: o dobro da rotação pede <b>quatro vezes</b> a força. Um conjunto 10% mais leve reduz essa força em 10%, sem cansar a mola nem aumentar o atrito.</p>`)}
    <h3>Como contornar</h3>
    <table class="est-tabela"><thead><tr><th>Solução</th><th>O que faz</th><th>Custo / efeito colateral</th></tr></thead><tbody>
      <tr><td><b>Molas mais firmes</b></td><td>Aumenta a força de retorno</td><td>Mais atrito e mais desgaste no came e no seguidor; precisa de amaciamento</td></tr>
      <tr><td><b>Mola dupla</b> (uma dentro da outra)</td><td>Mais força e, se uma quebra, a outra segura a válvula</td><td>Mais massa</td></tr>
      <tr><td><b>Mola cônica / "colmeia"</b> (beehive)</td><td>Topo menor → prato menor e mais leve; espiras com frequências diferentes evitam ressonância</td><td>Mais cara</td></tr>
      <tr><td><b>Prato de titânio</b>, válvula oca ou de haste fina</td><td>Diminui a massa em movimento</td><td>Custo</td></tr>
      <tr><td><b>Seguidor leve / rolete</b>, balancim leve</td><td>Menos massa refletida na válvula</td><td>Custo</td></tr>
      <tr><td><b>Perfil de came mais suave</b> no fechamento</td><td>Menos desaceleração no nariz</td><td>Menos área sob a curva (menos enchimento)</td></tr>
      <tr><td><b>Limitador de rotação</b></td><td>Não deixa o motor chegar à rotação crítica</td><td>Limita a potência máxima</td></tr>
      <tr><td><b>Desmodrômico</b> (Ducati)</td><td>Um segundo came <i>fecha</i> a válvula mecanicamente: não há mola para vencer</td><td>Complexo; regulagem difícil</td></tr>
      <tr><td><b>Válvula pneumática</b> (F1)</td><td>Mola de ar (nitrogênio pressurizado) que não ressoa nem cansa</td><td>Só em competição</td></tr>
    </tbody></table>
    ${nota(`<b>Ressonância da mola ("surge"):</b> toda mola tem uma frequência natural. Se a frequência de abertura das válvulas coincidir com ela, as espiras vibram, perdem força e a mola pode quebrar, mesmo sendo forte. Por isso existem as molas de passo variável e a colmeia.`, "amarelo")}
    ${nota(`<b>O risco de verdade:</b> num motor <i>interference</i> (válvula e pistão ocupam o mesmo espaço em momentos diferentes), uma válvula flutuando pode bater no pistão. Válvula empenada, guia quebrada, motor aberto. Por isso não se deve passar do corte de giro com molas cansadas.`, "vermelho")}`;

  const cruzamento = `
    <p><b>Cruzamento</b> (overlap) é o intervalo, perto do PMS do fim do escape, em que <b>as duas válvulas estão abertas ao mesmo tempo</b>: a de escape ainda não fechou
    e a de admissão já começou a abrir. Ele existe de propósito: aproveita a <b>inércia dos gases</b>. A coluna de gás queimado que sai pelo escape cria uma depressão que ajuda a
    puxar a mistura nova para dentro do cilindro e a "varrer" o resto dos gases (efeito <i>scavenging</i>).</p>
    ${fig(svg("0 0 640 316", `
      <line x1="60" y1="230" x2="610" y2="230" class="fx-eixo"/>
      ${[[60, "PMS", "0°"], [195, "PMI", "180°"], [330, "PMS", "360°"], [465, "PMI", "540°"], [600, "PMS", "720°"]].map(([x, t, g]) => `<line x1="${x}" y1="56" x2="${x}" y2="236" class="fx-guia"/><text x="${x}" y="252" class="fx-txt-p" text-anchor="middle">${t}</text><text x="${x}" y="266" class="fx-txt-p fx-mudo" text-anchor="middle">${g}</text>`).join("")}
      ${[[127, "Expansão"], [262, "Escape"], [397, "Admissão"], [532, "Compressão"]].map(([x, t]) => `<text x="${x}" y="46" class="fx-txt" text-anchor="middle">${t}</text>`).join("")}
      <rect x="321" y="62" width="16.5" height="168" class="fx-faixa"/>
      <path d="M165 230 C210 230 215 82 251 82 C287 82 292 230 337.5 230" class="fx-curva-esc"/>
      <path d="M321 230 C366 230 372 82 408 82 C444 82 450 230 495 230" class="fx-curva-adm"/>
      <text x="251" y="74" class="fx-txt-p fx-esc" text-anchor="middle">válvula de escape</text>
      <text x="408" y="74" class="fx-txt-p fx-adm" text-anchor="middle">válvula de admissão</text>
      <text x="329" y="132" class="fx-txt-p" text-anchor="middle" font-weight="700">cruzamento</text>
      <text x="165" y="284" class="fx-txt-p fx-esc" text-anchor="middle">AAE 40° APMI</text>
      <text x="314" y="284" class="fx-txt-p fx-adm" text-anchor="end">AAA 12° APMS</text>
      <text x="344" y="302" class="fx-txt-p fx-esc">FE 10° DPMS</text>
      <text x="495" y="284" class="fx-txt-p fx-adm" text-anchor="middle">RFA 40° DPMI</text>
    `, "Diagrama de levante das válvulas"), "Levante das válvulas ao longo das duas voltas do virabrequim (720°). A faixa destacada, ao redor do PMS de 360°, é o cruzamento.")}
    ${formula(`cruzamento = AAA + FE`, `<b>AAA</b> = graus que a admissão abre antes do PMS · <b>FE</b> = graus que o escape fecha depois do PMS. No exemplo do desenho: 12° + 10° = <b>22°</b>.`)}
    <h3>Pouco ou muito cruzamento</h3>
    <table class="est-tabela"><thead><tr><th></th><th>Pouco (10–30°): carros de rua</th><th>Muito (60–100°): comandos bravos</th></tr></thead><tbody>
      <tr><td>Marcha lenta</td><td>Lisa e estável</td><td>"Rateando" (o famoso barulho de comando bravo): o gás queimado volta para a admissão em baixa rotação</td></tr>
      <tr><td>Vácuo no coletor</td><td>Alto</td><td>Baixo (atrapalha o servo-freio e as leituras do MAP)</td></tr>
      <tr><td>Torque em baixa</td><td>Bom</td><td>Fraco</td></tr>
      <tr><td>Potência em alta</td><td>Limitada</td><td>Alta (os gases têm velocidade para aproveitar a inércia)</td></tr>
      <tr><td>Emissões e consumo</td><td>Melhores</td><td>Piores (mistura nova sai direto pelo escape)</td></tr>
    </tbody></table>
    ${exemplo("o tempo de verdade do cruzamento", `<p>22° de cruzamento a <b>800 rpm</b>: o virabrequim gira 800 × 6 = 4.800 °/s, então o cruzamento dura 22 / 4.800 = <b>4,6 ms</b>. É tempo de sobra para o gás voltar para a admissão (lenta irregular).</p>
      <p>A <b>6.000 rpm</b>: 22 / 36.000 = <b>0,61 ms</b>. Nesse tempo curto, a inércia dos gases trabalha a favor. É por isso que o cruzamento ideal muda com a rotação, e é isso que a fase variável do Focus (Ti-VCT) faz sozinha.</p>`)}
    ${formula(`tempo (s) = <span class="frac"><span>ângulo (graus)</span><span>6 × rpm</span></span>`, `Uma rotação por minuto = 360° / 60 s = 6 graus por segundo. Vale para qualquer evento do motor (cruzamento, avanço de ignição, injeção).`)}
    ${nota(`<b>EGR interno:</b> os motores modernos usam o cruzamento de propósito em carga parcial para deixar um pouco de gás queimado no cilindro. Isso baixa a temperatura da combustão (menos NOx) e reduz a perda por bombeamento, sem válvula EGR externa.`, "azul")}`;

  const quadrado = `
    <p>A relação entre o <b>diâmetro</b> do cilindro (D) e o <b>curso</b> do pistão (S, do PMS ao PMI) define o "jeito" do motor:</p>
    <ul>
      <li><b>Subquadrado</b> (curso longo, D &lt; S): pistão menor e curso maior. Mais torque em baixa e câmara compacta (queima eficiente). Velocidade do pistão alta, o que limita a rotação.</li>
      <li><b>Quadrado</b> (D = S): equilíbrio entre os dois.</li>
      <li><b>Superquadrado</b> (D &gt; S): pistão grande e curso curto. Gira alto (pistão anda menos por volta) e tem espaço para válvulas grandes. Câmara mais larga, mais perda de calor; costuma precisar de mais avanço.</li>
    </ul>
    ${fig(svg("0 62 640 222", (() => {
      const k = 1.5, base = 214;
      const motores = [[20, "Golf AP 1.8", 81, 86.4, "subquadrado"], [175, "Astra 2.0 8V", 86, 86, "quadrado"], [330, "Focus Sigma 1.6", 79, 81.4, "subquadrado"], [475, "F1 V8 2.4 (2006–13)", 98, 39.7, "superquadrado"]];
      return motores.map(([x, nome, d, s, tipo]) => {
        const w = d * k, h = s * k;
        return `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" class="fx-cilindro"/>
          <rect x="${x + 4}" y="${base - h + 4}" width="${w - 8}" height="${Math.min(30, h * .35)}" rx="3" class="fx-peca"/>
          <text x="${x + w / 2}" y="${base - h - 8}" class="fx-txt-p fx-mudo" text-anchor="middle">D ${String(d).replace(".", ",")} mm</text>
          <text x="${x + w + 4}" y="${base - h / 2 + 4}" class="fx-txt-p fx-mudo">S</text>
          <text x="${x + w / 2}" y="${base + 22}" class="fx-txt" text-anchor="middle">${nome}</text>
          <text x="${x + w / 2}" y="${base + 38}" class="fx-txt-p" text-anchor="middle">${String(d).replace(".", ",")} × ${String(s).replace(".", ",")} mm · D/S ${(d / s).toFixed(2).replace(".", ",")}</text>
          <text x="${x + w / 2}" y="${base + 54}" class="fx-txt-p ${tipo === "superquadrado" ? "fx-esc" : tipo === "quadrado" ? "fx-adm" : ""}" text-anchor="middle">${tipo}</text>`;
      }).join("");
    })(), "Diâmetro e curso"), "Cilindros desenhados na mesma escala (largura = diâmetro, altura = curso). Os três carros da garagem são praticamente quadrados; o motor de F1 é o extremo do superquadrado.")}
    ${formula(`cilindrada = <span class="frac"><span>π</span><span>4</span></span> × D² × S × nº de cilindros`, `Com D e S em centímetros, o resultado sai em cm³.`)}
    ${exemplo("conferindo a cilindrada do Astra", `<p>D = 8,6 cm, S = 8,6 cm, 4 cilindros: 0,7854 × 8,6² × 8,6 × 4 = 0,7854 × 73,96 × 8,6 × 4 = <b>1.998 cm³</b>. Bate com a ficha.</p>
      <p>Golf: 0,7854 × 8,1² × 8,64 × 4 = <b>1.781 cm³</b>. Focus: 0,7854 × 7,9² × 8,14 × 4 = <b>1.596 cm³</b>.</p>`)}
    ${formula(`velocidade média do pistão (m/s) = <span class="frac"><span>2 × S (m) × rpm</span><span>60</span></span>`, `É o número que limita a rotação: acima de ~20–22 m/s (motores de rua) o desgaste e as forças nos anéis e nas bielas crescem muito.`)}
    ${exemplo("quem pode girar mais", `<table class="est-tabela"><thead><tr><th>Motor</th><th>Curso</th><th>a 6.000 rpm</th><th>rpm para 20 m/s</th></tr></thead><tbody>
      <tr><td>Golf AP 1.8</td><td>86,4 mm</td><td>17,3 m/s</td><td>≈ 6.900</td></tr>
      <tr><td>Astra 2.0 8V</td><td>86,0 mm</td><td>17,2 m/s</td><td>≈ 7.000</td></tr>
      <tr><td>Focus Sigma 1.6</td><td>81,4 mm</td><td>16,3 m/s</td><td>≈ 7.400</td></tr>
      <tr><td>F1 V8 2.4</td><td>39,7 mm</td><td>7,9 m/s</td><td>≈ 15.100 (girava a 18.000: 23,8 m/s)</td></tr>
    </tbody></table><p>Conta para o Golf: 2 × 0,0864 × 6.000 / 60 = 17,28 m/s. Rotação para 20 m/s = 20 × 60 / (2 × 0,0864) ≈ 6.944 rpm.</p>`)}
    ${nota(`<b>Relação biela/curso (R/S):</b> além de D/S, importa o comprimento da biela. Biela mais longa em relação ao curso deixa o pistão parado mais tempo perto do PMS (bom para a queima e para a detonação) e diminui a força lateral nas paredes do cilindro.`, "azul")}`;

  const turbulencia = `
    <p>Para queimar rápido e por inteiro, a mistura precisa chegar ao cilindro <b>em movimento</b>, de um jeito organizado. Sem turbulência, a frente de chama anda devagar
    (alguns m/s) e o motor precisa de muito avanço; com turbulência bem feita, a chama "se espalha" muito mais rápido. A forma do duto de admissão e da câmara define esse movimento.</p>
    ${fig(`<img class="est-foto" src="img/estudos/duto-admissao-acabamento.png" alt="Dois dutos de admissão: à esquerda com acabamento de fundição, áspero; à direita com textura de covinhas, como uma bola de golfe, mostrando a válvula ao fundo.">`,
      "À esquerda, duto com acabamento bruto de fundição. À direita, duto trabalhado com <b>covinhas</b> (textura tipo bola de golfe). A ideia não é deixar o duto liso como espelho: é controlar a camada de ar junto à parede.")}
    <h3>Os três movimentos dentro do cilindro</h3>
    ${fig(svg("0 0 640 250", `${seta("s-tur", "fx-seta-adm")}
      <g><text x="105" y="22" class="fx-txt" text-anchor="middle">Swirl (redemoinho)</text>
        <circle cx="105" cy="130" r="80" class="fx-cilindro"/>
        <path d="M105 70 A60 60 0 1 1 46 140" class="fx-fluxo-adm" marker-end="url(#s-tur)"/><path d="M105 100 A30 30 0 1 1 76 136" class="fx-fluxo-adm" marker-end="url(#s-tur)"/>
        <text x="105" y="234" class="fx-txt-p" text-anchor="middle">gira em torno do eixo do cilindro</text><text x="105" y="248" class="fx-txt-p fx-mudo" text-anchor="middle">(visto de cima)</text></g>
      <g><text x="320" y="22" class="fx-txt" text-anchor="middle">Tumble (cambalhota)</text>
        <path d="M250 40 V210 H390 V40" class="fx-cilindro-aberto"/><rect x="256" y="186" width="128" height="24" class="fx-peca"/>
        <path d="M282 46 L268 34" class="fx-alavanca"/><path d="M358 46 L372 34" class="fx-alavanca"/>
        <ellipse cx="320" cy="114" rx="48" ry="58" class="fx-fluxo-adm" marker-end="url(#s-tur)"/>
        <text x="320" y="234" class="fx-txt-p" text-anchor="middle">gira num eixo deitado</text><text x="320" y="248" class="fx-txt-p fx-mudo" text-anchor="middle">(visto de lado)</text></g>
      <g><text x="535" y="22" class="fx-txt" text-anchor="middle">Squish (esmagamento)</text>
        <path d="M465 40 V210 H605 V40 Z" class="fx-cilindro-aberto"/><path d="M465 60 H500 Q535 40 570 60 H605" class="fx-peca-linha"/>
        <rect x="471" y="70" width="128" height="40" class="fx-peca"/>
        <path d="M478 66 H520" class="fx-fluxo-adm" marker-end="url(#s-tur)"/><path d="M592 66 H550" class="fx-fluxo-adm" marker-end="url(#s-tur)"/>
        <text x="535" y="234" class="fx-txt-p" text-anchor="middle">pistão "espreme" a borda no PMS</text><text x="535" y="248" class="fx-txt-p fx-mudo" text-anchor="middle">e joga a mistura para o centro</text></g>
    `, "Swirl, tumble e squish"), "Swirl e tumble nascem no duto de admissão e na válvula; o squish nasce na câmara, quando o pistão chega perto do cabeçote. No PMS, todo esse movimento se quebra em turbulência fina, que é o que acelera a chama.")}
    <h3>Por que covinhas e não espelho</h3>
    ${fig(svg("0 0 640 230", `${seta("s-cl", "fx-seta-adm")}
      <g><text x="160" y="22" class="fx-txt" text-anchor="middle">Parede espelhada</text>
        <path d="M20 60 H300" class="fx-parede"/><path d="M20 200 H300" class="fx-parede"/>
        <path d="M30 100 H290" class="fx-fluxo-adm" marker-end="url(#s-cl)"/><path d="M30 130 H290" class="fx-fluxo-adm" marker-end="url(#s-cl)"/><path d="M30 160 H290" class="fx-fluxo-adm" marker-end="url(#s-cl)"/>
        <path d="M40 196 Q100 186 160 194 T290 192 V200 H40 Z" class="fx-filme"/>
        <text x="160" y="222" class="fx-txt-p fx-esc" text-anchor="middle">gotas de combustível escorrem num filme na parede</text></g>
      <g><text x="480" y="22" class="fx-txt" text-anchor="middle">Parede com covinhas</text>
        <path d="M340 60 H620" class="fx-parede"/><path d="M340 200 H620" class="fx-parede"/>
        ${Array.from({ length: 13 }, (_, i) => `<path d="M${346 + i * 21} 200 a8 6 0 0 0 16 0" class="fx-covinha"/><path d="M${346 + i * 21} 60 a8 6 0 0 1 16 0" class="fx-covinha"/>`).join("")}
        <path d="M350 100 H610" class="fx-fluxo-adm" marker-end="url(#s-cl)"/><path d="M350 130 H610" class="fx-fluxo-adm" marker-end="url(#s-cl)"/><path d="M350 160 H610" class="fx-fluxo-adm" marker-end="url(#s-cl)"/>
        ${Array.from({ length: 7 }, (_, i) => `<circle cx="${370 + i * 36}" cy="${180 + (i % 2) * 6}" r="5" class="fx-redemoinho"/><circle cx="${384 + i * 36}" cy="${145 + (i % 3) * 8}" r="2.2" class="fx-gota"/>`).join("")}
        <text x="480" y="222" class="fx-txt-p fx-adm" text-anchor="middle">micro-redemoinhos mantêm as gotas no ar</text></g>
    `, "Camada limite: parede lisa x com covinhas"), "Junto à parede existe a <b>camada limite</b>, uma película de ar mais lenta. As covinhas criam pequenos redemoinhos que deixam essa camada turbulenta: ela gruda melhor nas curvas do duto (descola menos) e, nos motores com injeção no coletor, mantém o combustível pulverizado em vez de escorrer.")}
    <ul>
      <li><b>Injeção no coletor ou carburador (Golf, Astra, Focus):</b> o combustível passa pelo duto. Duto espelhado deixa as gotas grudarem e formarem filme; um acabamento levemente áspero ou com covinhas ajuda a reatomizar. Polimento espelhado faz mais sentido no <b>escape</b> (só gás, e a carbonização gruda menos).</li>
      <li><b>Injeção direta:</b> o duto só passa ar, então dá para alisar mais. Mesmo assim, perto da sede da válvula o formato vale mais que o acabamento.</li>
      <li><b>O que mais importa no duto:</b> a seção (velocidade do ar), o raio da curva curta logo antes da válvula e a transição para a sede, que é onde o fluxo descola. "Abrir" demais o duto baixa a velocidade e mata o torque em baixa.</li>
    </ul>
    ${formula(`Re = <span class="frac"><span>ρ × v × D</span><span>μ</span></span>`, `<b>Número de Reynolds</b>: diz se o escoamento é laminar (Re &lt; ~2.300 num tubo) ou turbulento. ρ = densidade do ar (≈ 1,2 kg/m³) · v = velocidade · D = diâmetro do duto · μ = viscosidade do ar (≈ 1,8 × 10⁻⁵ Pa·s).`)}
    ${exemplo("o ar no duto de admissão é sempre turbulento", `<p>Duto de 35 mm com o ar a 80 m/s (comum em rotação alta): Re = 1,2 × 80 × 0,035 / 0,000018 ≈ <b>187.000</b>. Isso é quase 80 vezes o limite do laminar. A questão não é <i>se</i> há turbulência, e sim <b>onde</b> ela fica: as covinhas controlam a turbulência junto à parede para o fluxo principal não descolar.</p>`)}`;

  const chama = `
    <p>A gasolina e o etanol não "explodem" no motor: a mistura <b>queima em camadas</b>, num processo chamado <b>deflagração</b>. A vela solta a faísca, forma-se um pequeno
    <b>núcleo de chama</b>, e uma <b>frente de chama</b> avança pela câmara queimando a mistura à frente dela. Os gases queimados se expandem e comprimem a mistura que ainda não queimou.</p>
    ${fig(svg("0 0 640 260", `
      <g><circle cx="140" cy="130" r="110" class="fx-cilindro"/>
        <circle cx="140" cy="130" r="18" class="fx-chama-1"/><circle cx="140" cy="130" r="46" class="fx-chama-2"/><circle cx="140" cy="130" r="78" class="fx-chama-3"/>
        <circle cx="140" cy="130" r="5" class="fx-vela"/>
        <text x="140" y="126" class="fx-txt-p" text-anchor="middle" dy="-14">vela</text>
        <text x="200" y="66" class="fx-txt-p">1</text><text x="220" y="94" class="fx-txt-p">2</text><text x="240" y="122" class="fx-txt-p">3</text>
        <path d="M60 50 A110 110 0 0 1 220 50" class="fx-end-gas"/>
        <text x="140" y="256" class="fx-txt-p" text-anchor="middle">frente de chama avançando (vista de cima)</text></g>
      <g><text x="300" y="44" class="fx-txt">Fases da queima</text>
        <text x="300" y="76" class="fx-txt-p"><tspan font-weight="700">1 · Núcleo</tspan> (≈ 1 ms): a faísca acende um volume</text>
        <text x="300" y="92" class="fx-txt-p">minúsculo; a chama ainda é lenta e frágil. Turbulência</text>
        <text x="300" y="108" class="fx-txt-p">demais aqui apaga o núcleo.</text>
        <text x="300" y="138" class="fx-txt-p"><tspan font-weight="700">2 · Propagação rápida</tspan>: a frente cresce e a</text>
        <text x="300" y="154" class="fx-txt-p">turbulência a enruga (mais área → queima mais rápida).</text>
        <text x="300" y="170" class="fx-txt-p">É aqui que sai a maior parte da pressão.</text>
        <text x="300" y="200" class="fx-txt-p"><tspan font-weight="700">3 · Final</tspan>: a chama chega às paredes frias e às</text>
        <text x="300" y="216" class="fx-txt-p">frestas (acima do 1º anel) e desacelera. A mistura que</text>
        <text x="300" y="232" class="fx-txt-p">sobra lá (<tspan class="fx-esc">end gas</tspan>) é a candidata à detonação.</text></g>
    `, "Propagação da chama"), "A frente de chama sai da vela e avança pela câmara. A mistura nas bordas (end gas) é a última a queimar e fica sendo comprimida e aquecida enquanto espera.")}
    <h3>Por que a centelha vem antes do PMS</h3>
    <p>A queima leva um tempo quase fixo (na casa de milissegundos). Para que o <b>pico de pressão caia por volta de 14–18° depois do PMS</b>, que é onde ele empurra o pistão com a melhor alavanca no virabrequim,
    a faísca precisa acontecer <b>antes</b> do PMS: é o <b>avanço de ignição</b>. O ponto ideal chama-se <b>MBT</b> (<i>minimum advance for best torque</i>).</p>
    ${fig(svg("0 0 640 290", `
      <line x1="50" y1="240" x2="600" y2="240" class="fx-eixo"/><line x1="50" y1="240" x2="50" y2="30" class="fx-eixo"/>
      <text x="56" y="28" class="fx-txt-p">pressão no cilindro</text><text x="600" y="262" class="fx-txt-p" text-anchor="end">graus do virabrequim</text>
      <line x1="266" y1="30" x2="266" y2="246" class="fx-guia"/><text x="266" y="262" class="fx-txt-p" text-anchor="middle">PMS</text>
      <text x="122" y="262" class="fx-txt-p fx-mudo" text-anchor="middle">−40°</text><text x="410" y="262" class="fx-txt-p fx-mudo" text-anchor="middle">+40°</text>
      <path d="M50 236 C180 230 220 170 266 170 C312 170 352 230 482 236 L600 238" class="fx-curva-ref"/>
      <path d="M50 236 C150 232 200 200 230 180 C260 150 290 70 320 70 C360 70 420 190 600 226" class="fx-curva-adm"/>
      <line x1="176" y1="210" x2="176" y2="246" class="fx-faisca"/><text x="176" y="204" class="fx-txt-p fx-esc" text-anchor="middle">centelha 25° APMS</text>
      <line x1="320" y1="70" x2="320" y2="246" class="fx-guia"/><text x="326" y="64" class="fx-txt-p fx-adm">pico ≈ 15° DPMS</text>
      <text x="470" y="216" class="fx-txt-p fx-mudo">só compressão (sem queima)</text>
      <text x="400" y="110" class="fx-txt-p fx-adm">com combustão</text>
    `, "Curva de pressão no cilindro"), "Pressão no cilindro com e sem combustão. A faísca vem 25° antes do PMS para que o pico de pressão aconteça por volta de 15° depois.")}
    ${formula(`tempo de queima disponível (ms) = <span class="frac"><span>ângulo (°)</span><span>6 × rpm</span></span> × 1.000`, `Mesma conta do cruzamento: 1 rpm = 6 °/s.`)}
    ${exemplo("por que o avanço aumenta com a rotação", `<p>Se a queima até o pico leva cerca de <b>1,8 ms</b>:</p>
      <ul><li>a <b>1.000 rpm</b> o virabrequim gira 6.000 °/s → 1,8 ms = <b>10,8°</b>. Basta a centelha uns poucos graus antes do PMS.</li>
      <li>a <b>4.000 rpm</b> → 24.000 °/s → 1,8 ms = <b>43°</b>. Seria preciso adiantar muito.</li></ul>
      <p>Na prática, o avanço não cresce tanto porque a <b>turbulência aumenta com a rotação</b> e a chama fica mais rápida. Mesmo assim, o avanço sobe com a rpm e cai com a carga, porque com mais mistura no cilindro (mais densa) a chama queima mais rápido e o risco de detonação é maior.</p>`)}
    <h3>O que deixa a chama mais rápida ou mais lenta</h3>
    <table class="est-tabela"><thead><tr><th>Mais rápida</th><th>Mais lenta</th></tr></thead><tbody>
      <tr><td>Turbulência bem feita (tumble, squish)</td><td>Mistura pobre ou muito rica</td></tr>
      <tr><td>Mistura levemente rica (λ ≈ 0,85–0,9)</td><td>Muito gás residual / EGR</td></tr>
      <tr><td>Câmara compacta, vela no centro</td><td>Câmara larga (motor superquadrado), vela de lado</td></tr>
      <tr><td>Etanol (chama um pouco mais rápida que a gasolina)</td><td>Baixa carga (pouca mistura, pouca pressão)</td></tr>
    </tbody></table>`;

  const detonacao = `
    <p>Os dois são <b>combustão anormal</b>, mas acontecem em momentos diferentes e por motivos diferentes. Confundir os dois leva ao conserto errado.</p>
    ${fig(svg("0 0 640 270", `${seta("s-det", "fx-seta-esc")}
      <g><text x="160" y="22" class="fx-txt" text-anchor="middle">Detonação (batida de pino)</text>
        <circle cx="160" cy="140" r="100" class="fx-cilindro"/>
        <circle cx="130" cy="140" r="56" class="fx-chama-2"/><circle cx="130" cy="140" r="5" class="fx-vela"/>
        <circle cx="228" cy="110" r="20" class="fx-autoign"/><path d="M228 86 l4 -10 l4 10 M248 104 l10 -4 l-6 10 M210 92 l-8 -8 l2 10" class="fx-estalo"/>
        <text x="130" y="148" class="fx-txt-p" text-anchor="middle" dy="22">frente normal</text>
        <text x="228" y="150" class="fx-txt-p fx-esc" text-anchor="middle">end gas</text><text x="228" y="164" class="fx-txt-p fx-esc" text-anchor="middle">se autoinflama</text>
        <text x="160" y="262" class="fx-txt-p" text-anchor="middle">DEPOIS da centelha · ondas de choque</text></g>
      <g><text x="480" y="22" class="fx-txt" text-anchor="middle">Pré-ignição</text>
        <circle cx="480" cy="140" r="100" class="fx-cilindro"/>
        <circle cx="440" cy="140" r="5" class="fx-vela-apagada"/><text x="440" y="128" class="fx-txt-p fx-mudo" text-anchor="middle">vela (ainda não</text><text x="440" y="114" class="fx-txt-p fx-mudo" text-anchor="middle">soltou faísca)</text>
        <circle cx="530" cy="168" r="12" class="fx-ponto-quente"/><circle cx="530" cy="168" r="48" class="fx-chama-3"/>
        <text x="530" y="230" class="fx-txt-p fx-esc" text-anchor="middle">ponto quente acende a mistura</text>
        <text x="480" y="262" class="fx-txt-p" text-anchor="middle">ANTES da centelha · o pistão ainda sobe</text></g>
    `, "Detonação e pré-ignição na câmara"), "Na <b>detonação</b>, a queima começa certo (pela vela), mas o resto da mistura explode sozinho antes de a chama chegar. Na <b>pré-ignição</b>, a mistura pega fogo antes da faísca, por causa de um ponto quente.")}
    ${fig(svg("0 0 640 290", `
      <line x1="50" y1="240" x2="600" y2="240" class="fx-eixo"/><line x1="50" y1="240" x2="50" y2="20" class="fx-eixo"/>
      <text x="56" y="18" class="fx-txt-p">pressão</text><line x1="266" y1="20" x2="266" y2="246" class="fx-guia"/><text x="266" y="262" class="fx-txt-p" text-anchor="middle">PMS</text>
      <line x1="176" y1="214" x2="176" y2="246" class="fx-faisca"/><text x="176" y="278" class="fx-txt-p fx-mudo" text-anchor="middle">centelha</text>
      <path d="M50 236 C150 232 200 200 230 180 C260 150 290 70 320 70 C360 70 420 190 600 226" class="fx-curva-adm"/>
      <path d="M50 236 C150 232 200 200 230 180 C255 155 280 88 302 80 L308 58 L314 96 L320 60 L326 92 L332 68 L338 88 L344 74 L350 84 C380 110 440 195 600 226" class="fx-curva-esc"/>
      <path d="M50 236 C100 230 118 212 136 192 C176 140 228 30 262 26 C300 26 360 160 600 222" class="fx-curva-perigo"/>
      <rect x="430" y="40" width="14" height="3" class="fx-legenda-adm"/><text x="450" y="45" class="fx-txt-p">combustão normal</text>
      <rect x="430" y="60" width="14" height="3" class="fx-legenda-esc"/><text x="450" y="65" class="fx-txt-p">detonação (oscilações de pressão)</text>
      <rect x="430" y="80" width="14" height="3" class="fx-legenda-perigo"/><text x="450" y="85" class="fx-txt-p">pré-ignição (sobe antes da centelha)</text>
    `, "Curvas de pressão: normal, detonação e pré-ignição"), "A detonação aparece como uma \"serrilha\" de pressão logo depois do pico, e é essa vibração que o sensor de detonação escuta. A pré-ignição começa a subir antes da centelha e faz um pico enorme com o pistão ainda subindo.")}
    <table class="est-tabela"><thead><tr><th></th><th>Detonação</th><th>Pré-ignição</th></tr></thead><tbody>
      <tr><td>Quando</td><td>Depois da centelha</td><td>Antes da centelha</td></tr>
      <tr><td>Causa</td><td>A mistura final (end gas) é comprimida e aquecida pela própria frente de chama até se autoinflamar</td><td>Um <b>ponto quente</b> acende a mistura: carvão incandescente, eletrodo de vela quente demais, borda de válvula, gotas de óleo (LSPI)</td></tr>
      <tr><td>Som</td><td>"Batida de pino" metálica, em aceleração forte com rotação baixa</td><td>Muitas vezes <b>silenciosa</b> até quebrar algo</td></tr>
      <tr><td>Dano típico</td><td>Erosão na borda do pistão e na junta (as ondas de choque arrancam a camada protetora de gás)</td><td>Pistão furado ou derretido, biela entortada, anéis quebrados, em segundos</td></tr>
      <tr><td>O sensor de detonação resolve?</td><td>Sim: a central atrasa a ignição</td><td>Não: atrasar a faísca não adianta, porque a queima não começa nela</td></tr>
      <tr><td>Uma pode causar a outra?</td><td colspan="2">Sim: detonação contínua esquenta pontos da câmara até virarem ponto quente, e começa a pré-ignição ("runaway").</td></tr>
    </tbody></table>
    <h3>O que favorece a detonação</h3>
    <ul>
      <li><b>Combustível de octanagem baixa</b> para o motor (a octanagem mede a resistência à autoignição, não a "força").</li>
      <li><b>Taxa de compressão alta</b>, turbo ou carga alta em rotação baixa (a chama demora e o end gas espera mais tempo comprimido).</li>
      <li><b>Avanço de ignição demais</b>, mistura pobre, ar de admissão quente, motor superaquecido, carvão na câmara (aumenta a taxa e cria pontos quentes).</li>
    </ul>
    ${formula(`taxa de compressão = <span class="frac"><span>V<sub>cilindro</sub> + V<sub>câmara</sub></span><span>V<sub>câmara</sub></span></span> &nbsp;&nbsp;·&nbsp;&nbsp; T<sub>2</sub> = T<sub>1</sub> × TC<sup>(γ − 1)</sup>`,
      `A segunda conta é a temperatura no fim da compressão (compressão adiabática ideal). T em kelvin; γ ≈ 1,35 para a mistura ar–combustível.`)}
    ${exemplo("quanto a compressão esquenta a mistura", `<p>Um cilindro do Astra tem 1.998 / 4 = <b>499,5 cm³</b>. Com câmara de <b>54 cm³</b>: TC = (499,5 + 54) / 54 = <b>10,2 : 1</b>.</p>
      <p>Ar entrando a 30 °C (303 K): T₂ = 303 × 10,2<sup>0,35</sup> ≈ 303 × 2,25 ≈ <b>683 K (410 °C)</b> só com a compressão, antes da faísca.
      Com ar a 60 °C (dia quente, coletor quente): 333 × 2,25 ≈ <b>750 K (477 °C)</b>. São quase 70 °C a mais no end gas, e por isso o motor "bate pino" mais no calor.</p>
      <p><i>(Taxa de compressão ilustrativa, para a conta. Confira a do seu motor no manual.)</i></p>`)}
    <h3>Como evitar</h3>
    <table class="est-tabela"><thead><tr><th>Contra a detonação</th><th>Contra a pré-ignição</th></tr></thead><tbody>
      <tr><td>Combustível com a octanagem certa (o etanol tem octanagem alta: aguenta mais avanço e taxa)</td><td>Vela com o grau térmico certo (vela "quente" demais vira ponto quente)</td></tr>
      <tr><td>Atrasar a ignição (a central faz isso pelo sensor de detonação)</td><td>Tirar o carvão da câmara (descarbonização)</td></tr>
      <tr><td>Enriquecer a mistura em carga alta (o combustível extra resfria)</td><td>Óleo certo e baixo consumo de óleo (LSPI nos turbo modernos: óleo especificação API SP / dexos)</td></tr>
      <tr><td>Arrefecimento em dia, ar de admissão frio (intercooler), câmara com bom squish</td><td>Não forçar o motor em rotação muito baixa com carga alta ("lugging")</td></tr>
    </tbody></table>
    ${nota(`<b>Nos seus carros:</b> o Focus (flex) tem sensor de detonação e corrige o avanço sozinho, inclusive para cada mistura de etanol e gasolina. No Golf e no Astra antigos, uma "batida de pino" em subida com marcha alta é sinal para reduzir a marcha e conferir o ponto, as velas, o combustível e o arrefecimento.`, "azul")}`;

  // ================================================================ ÁREAS → GRUPOS → TÓPICOS
  // Cada área, grupo e tópico tem um ícone de img/estudos.svg ("e:<nome>"). Tópico com html null = "em breve".
  const t = (id, titulo, icone, resumo, html = null) => ({ id, titulo, icone, resumo, html });
  const SECOES = [
    { id: "motor", nome: "Motor", icone: "e:motor", resumo: "Como o motor respira, queima e transforma pressão em torque.", grupos: [
      { id: "bloco", nome: "Bloco e conjunto móvel", icone: "e:bloco", topicos: [
        t("quadrado", "Motor quadrado, sub e superquadrado", "e:quadrado", "Diâmetro × curso, cilindrada e velocidade do pistão, com os seus carros.", quadrado),
        t("virabrequim", "Virabrequim", "e:virabrequim", "Moentes, munhões, contrapesos e balanceamento."),
        t("pistao", "Pistão e anéis", "e:pistao", "Saia, cabeça, anéis de compressão e de óleo, folgas."),
        t("biela", "Biela", "e:biela", "Relação biela/curso, bronzinas e esforços."),
        t("blow-by", "Ventilação do cárter (blow-by e PCV)", "e:blowby", "Por que o cárter tem respiro, como funciona a válvula PCV e o by-pass do filtro.", blowby),
      ] },
      { id: "cabecote", nome: "Cabeçote e válvulas", icone: "e:cabecote", topicos: [
        t("comando", "Comando de válvulas", "e:comando", "Levante, duração, fase, LSA e onde o comando fica (OHV, SOHC, DOHC).", comando),
        t("seguidor", "Came e seguidor", "e:seguidor", "Tucho de copo, tucho de rolete, balancim de dedo: quem lê o perfil do came.", seguidor),
        t("balancim", "Balancim", "e:balancim", "A alavanca entre o came e a válvula, a razão de balancim e os tipos.", balancim),
        t("flutuacao", "Flutuação de válvulas", "e:flutuacao", "Quando a mola perde para a inércia, e as formas de contornar.", flutuacao),
        t("cruzamento", "Cruzamento de válvulas", "e:cruzamento", "As duas válvulas abertas juntas: o efeito de varredura e o preço na lenta.", cruzamento),
      ] },
      { id: "admissao", nome: "Admissão e escape", icone: "e:admissao", topicos: [
        t("turbulencia", "Turbulência na admissão", "e:turbulencia", "Swirl, tumble, squish e por que o duto com covinhas funciona.", turbulencia),
      ] },
      { id: "combustao", nome: "Combustão", icone: "e:combustao", topicos: [
        t("chama", "Deflagração da chama", "e:chama", "Como a mistura queima, o avanço de ignição e o ponto MBT.", chama),
        t("detonacao", "Detonação × pré-ignição", "e:detonacao", "As duas combustões anormais: causas, sinais, danos e como evitar.", detonacao),
      ] },
    ] },
    { id: "eletrica", nome: "Elétrica", icone: "e:eletrica", resumo: "Cada componente destrinchado: o que tem dentro, como funciona e como testar.", grupos: [
      { id: "carga", nome: "Carga e partida", icone: "e:carga", topicos: [
        t("bateria", "Bateria", "e:bateria", "Placas, eletrólito, CCA e como medir a carga."),
        t("alternador", "Alternador", "e:alternador", "Rotor, estator, ponte de diodos e regulador de tensão."),
        t("partida", "Motor de partida", "e:partida", "Automático (solenoide), bendix e induzido."),
      ] },
      { id: "ignicao", nome: "Ignição", icone: "e:ignicao", topicos: [
        t("bobina", "Bobina", "e:bobina", "Primário, secundário e como sai a alta tensão."),
        t("distribuidor", "Distribuidor", "e:distribuidor", "Rotor, tampa, sensor Hall e avanço."),
        t("vela", "Vela de ignição", "e:vela", "Grau térmico, folga dos eletrodos e leitura da vela."),
      ] },
      { id: "sensores", nome: "Sensores", icone: "e:sensor", topicos: [
        t("sonda", "Sonda lambda", "e:sonda", "Como mede o oxigênio e o que o sinal diz da mistura."),
        t("sensores-motor", "Sensores do motor", "e:sensor", "Rotação, MAP, temperatura, posição da borboleta, detonação."),
      ] },
      { id: "atuadores", nome: "Atuadores e central", icone: "e:modulo", topicos: [
        t("injetor", "Bico injetor", "e:injetor", "Solenoide, tempo de injeção e padrão de spray."),
        t("borboleta", "Corpo de borboleta", "e:borboleta", "Motor de passo, borboleta eletrônica e adaptação."),
        t("central", "Central (ECU)", "e:modulo", "Entradas, mapas e saídas."),
        t("chicote", "Chicote e aterramentos", "e:chicote", "Como achar mau contato e queda de tensão."),
      ] },
    ] },
    { id: "cambio", nome: "Câmbio e embreagem", icone: "e:cambio", resumo: "Relações de marcha, sincronizadores, embreagem e diferencial.", grupos: [] },
    { id: "freios", nome: "Freios", icone: "e:freios", resumo: "Hidráulica, discos, tambores, fluido e ABS.", grupos: [] },
    { id: "suspensao", nome: "Suspensão e direção", icone: "e:suspensao", resumo: "Geometria, molas, amortecedores, buchas e alinhamento.", grupos: [] },
    { id: "alimentacao", nome: "Alimentação e injeção", icone: "e:alimentacao", resumo: "Bomba, pressão, mistura (lambda) e combustíveis.", grupos: [] },
    { id: "arrefecimento", nome: "Arrefecimento e lubrificação", icone: "e:arrefecimento", resumo: "Água, válvula termostática, óleo e viscosidade.", grupos: [] },
  ];
  const topicos = (s) => s.grupos.flatMap((g) => g.topicos.map((x) => ({ ...x, grupo: g })));

  /** Para os arquivos de js/estudos/: acrescenta um grupo (ou tópicos a um grupo que já existe) numa área.
      `antes` = id do grupo antes do qual entrar (sem ele, vai no fim). */
  function registrarGrupo(idArea, grupo, antes) {
    const area = SECOES.find((x) => x.id === idArea);
    if (!area) return;
    const ja = area.grupos.find((g) => g.id === grupo.id);
    if (ja) { ja.topicos.push(...grupo.topicos); return; }
    const i = antes ? area.grupos.findIndex((g) => g.id === antes) : -1;
    if (i >= 0) area.grupos.splice(i, 0, grupo); else area.grupos.push(grupo);
  }
  /** Troca o conteúdo de um tópico "em breve" (ou acrescenta material a um pronto). */
  function completarTopico(idArea, idTopico, html, modo = "trocar") {
    const area = SECOES.find((x) => x.id === idArea);
    const tp = area && area.grupos.flatMap((g) => g.topicos).find((x) => x.id === idTopico);
    if (tp) tp.html = modo === "acrescentar" && tp.html ? tp.html + html : html;
  }

  return { SECOES, topicos, secao: (id) => SECOES.find((s) => s.id === id), registrarGrupo, completarTopico,
           blocos: { fig, formula, exemplo, nota, svg, seta, t } };
})();

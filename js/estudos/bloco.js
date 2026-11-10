/* Estudos · Motor · Bloco e conjunto móvel (lote 3 das matérias). Preenche os tópicos "em breve" Virabrequim, Pistão e
   anéis e Biela, a partir das matérias técnicas da pasta materias/ (FlatOut!: virabrequim sobre rolamentos, o que
   significa "biela forjada", bore scoring dos Porsche 911 a água), reorganizado no estilo dos Estudos. */
(() => {
  const { fig, formula, exemplo, nota, svg, seta } = Estudos.blocos;

  // ---------------------------------------------------------------- virabrequim
  const virabrequim = `
    <p>O <b>virabrequim</b> (árvore de manivelas) transforma o sobe e desce dos pistões em rotação. Cada <b>moente</b> (o colo onde a biela
    gira) fica deslocado do eixo por metade do curso; os <b>munhões</b> (os colos alinhados com o eixo) giram nos mancais do bloco; os
    <b>contrapesos</b>, do lado oposto aos moentes, equilibram a massa que gira.</p>
    ${fig(svg("0 0 680 250", `${seta("s-vb")}
      <line x1="30" y1="150" x2="610" y2="150" class="fx-guia"/>
      ${[0, 1, 2, 3].map((i) => {
        const x = 70 + i * 135, cima = i === 0 || i === 3;
        const ym = cima ? 92 : 208;
        return `<rect x="${x}" y="134" width="34" height="32" rx="4" class="fx-peca"/>
          <rect x="${x + 34}" y="${cima ? 80 : 84}" width="16" height="${cima ? 136 : 138}" rx="3" class="fx-peca-linha"/>
          <rect x="${x + 50}" y="${ym - 14}" width="34" height="28" rx="4" class="fx-peca-destaque"/>
          <rect x="${x + 84}" y="${cima ? 80 : 84}" width="16" height="${cima ? 136 : 138}" rx="3" class="fx-peca-linha"/>
          <path d="M${x + 34} ${cima ? 190 : 110} h66 v${cima ? 26 : -26} h-66 z" class="fx-caixa"/>`;
      }).join("")}
      <rect x="610" y="134" width="20" height="32" rx="4" class="fx-peca"/>
      <text x="87" y="128" class="fx-txt-p" text-anchor="middle">munhão</text>
      <text x="137" y="72" class="fx-txt-p fx-adm" text-anchor="middle">moente (biela 1)</text>
      <text x="137" y="236" class="fx-txt-p fx-mudo" text-anchor="middle">contrapeso</text>
      <text x="290" y="244" class="fx-txt-p fx-adm" text-anchor="middle">moentes 2 e 3 (embaixo)</text>
      <line x1="590" y1="92" x2="590" y2="150" class="fx-cota" marker-start="url(#s-vb)" marker-end="url(#s-vb)"/><text x="598" y="124" class="fx-txt-p">curso ÷ 2</text>
    `, "Virabrequim de quatro cilindros"), "Virabrequim de quatro cilindros em linha: os moentes 1 e 4 ficam de um lado e os 2 e 3 do outro (180°). Os munhões giram nos mancais do bloco; os contrapesos ficam opostos a cada moente.")}
    ${formula(`torque no virabrequim = F<sub>biela</sub> × braço &nbsp;·&nbsp; braço máximo ≈ <span class="frac"><span>curso</span><span>2</span></span>`, `O braço varia ao longo da volta: é zero no PMS e no PMI e máximo perto dos 90°. Por isso a combustão precisa ter o pico de pressão um pouco depois do PMS (ver <a href="#/estudos/motor/chama">Deflagração da chama</a>).`)}
    ${exemplo("o braço do Astra", `<p>Curso de 86 mm: o braço máximo é 43 mm. Uma força de 2.000 kgf (≈ 19.600 N) na biela, com o braço perto do máximo, dá 19.600 × 0,043 ≈ <b>843 N·m</b> naquele instante, num cilindro. O torque da ficha (17,3 kgfm ≈ 170 N·m) é a <b>média</b> da volta inteira, somando os quatro cilindros e descontando compressão, atrito e bombeamento.</p>`)}
    <h3>Bronzina ou rolamento?</h3>
    <p>Quase todo motor de carro gira sobre <b>bronzinas</b> (casquilhos, mancais de deslizamento): duas meias-luas de aço revestidas de uma liga
    macia. Não há nada rolando ali: o eixo <b>flutua num filme de óleo</b> sob pressão. Girando, o munhão arrasta o óleo para a parte estreita
    da folga e cria uma cunha de pressão que o sustenta (lubrificação hidrodinâmica). Com o motor funcionando direito, metal não toca metal.</p>
    ${fig(svg("0 0 640 230", `
      <g><circle cx="160" cy="115" r="80" class="fx-caixa"/><circle cx="160" cy="115" r="72" class="fx-filme"/><circle cx="164" cy="122" r="64" class="fx-peca"/>
        <path d="M110 170 Q160 200 210 170" class="fx-oleo"/><text x="160" y="214" class="fx-txt-p" text-anchor="middle">bronzina: filme de óleo (cunha embaixo)</text>
        <text x="164" y="126" class="fx-txt-p" text-anchor="middle">munhão</text></g>
      <g><circle cx="470" cy="115" r="86" class="fx-caixa"/><circle cx="470" cy="115" r="50" class="fx-peca"/>
        ${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<circle cx="${(470 + 68 * Math.cos(a)).toFixed(1)}" cy="${(115 + 68 * Math.sin(a)).toFixed(1)}" r="13" class="fx-rolete"/>`; }).join("")}
        <text x="470" y="119" class="fx-txt-p" text-anchor="middle">eixo</text><text x="470" y="220" class="fx-txt-p" text-anchor="middle">rolamento: contato em pontos ou linhas</text></g>
    `, "Bronzina e rolamento"), "Na bronzina, o eixo se apoia numa área grande de óleo pressurizado, muito rígida. No rolamento, a carga passa por poucas esferas ou roletes, em áreas de contato minúsculas.")}
    <table class="est-tabela"><thead><tr><th></th><th>Bronzina (deslizamento)</th><th>Rolamento ("vira roletado")</th></tr></thead><tbody>
      <tr><td>Atrito</td><td>Um pouco maior, principalmente na partida</td><td>Menor quando novo</td></tr>
      <tr><td>Depende de</td><td>Óleo filtrado e sob pressão o tempo todo</td><td>Funciona com pouco óleo (salpico, mistura do 2 tempos)</td></tr>
      <tr><td>Rigidez</td><td>Altíssima: o filme de óleo quase não comprime</td><td>Esferas e roletes se achatam sob carga</td></tr>
      <tr><td>Vida</td><td>Hoje dura mais que o resto do motor</td><td>Falha por fadiga das pistas (lascas); sofre com óleo frio (roletes derrapam)</td></tr>
      <tr><td>Montagem</td><td>Meias-luas: biela com capa, virabrequim inteiriço</td><td>Rolamento não divide: o <b>virabrequim</b> é que precisa desmontar (junta Hirth, chavetas), e a biela é inteiriça</td></tr>
    </tbody></table>
    <p>O rolamento dominou enquanto a lubrificação era por <b>salpico</b> (o virabrequim batia no óleo do cárter e espalhava). Mancais de
    deslizamento daquela época eram de "metal branco" (liga de estanho de Isaac Babbitt), macio, que "engolia" a sujeira, mas gastava rápido
    e era fundido e raspado à mão. Com a bomba de óleo sob pressão e a bronzina intercambiável de aço com camada fina de liga (patente de
    1923), o rolamento perdeu a razão de existir. Ficou nos motores 2 tempos (DKW, motos), nos carros de corrida dos anos 1920 e 1950 (Bugatti
    Tipo 35, Porsche 356 e o "four-cam" Carrera) e na Harley-Davidson até 2021. O "vira roletado" dos Fuscas preparados era mais lenda que ganho.</p>
    <h3>O que gasta uma bronzina</h3>
    <ul>
      <li><b>Partida a frio e óleo grosso</b>: nos primeiros segundos ainda não há pressão; o filme é o que restou nas peças.</li>
      <li><b>Pressão baixa</b> (óleo baixo, bomba gasta, pescador entupido) e <b>óleo diluído</b> por combustível: o filme fica fino demais e rompe sob carga.</li>
      <li><b>Sujeira</b>: partículas maiores que a espessura do filme (alguns micrômetros) riscam o munhão; daí a importância do filtro.</li>
      <li><b>Detonação</b>: picos de pressão martelam a bronzina de biela.</li>
    </ul>
    ${nota(`<b>Retífica:</b> quando o munhão gasta, ele é retificado para uma medida menor e o motor recebe bronzinas mais grossas na mesma proporção (0,25 mm, 0,50 mm…). É por isso que se fala em "motor na primeira" ou "na segunda" medida.`, "azul")}`;

  // ---------------------------------------------------------------- pistão e anéis
  const pistao = `
    <p>O <b>pistão</b> recebe a pressão da combustão e a passa para a biela pelo <b>pino</b>. É de alumínio (leve e bom condutor de calor) e
    tem três regiões: a <b>cabeça</b>, que encara a chama; a <b>zona dos anéis</b>; e a <b>saia</b>, que guia o pistão no cilindro e aguenta o
    empurrão lateral da biela inclinada.</p>
    ${fig(svg("0 0 640 270", `
      <rect x="150" y="30" width="200" height="220" class="fx-cilindro-aberto"/>
      <rect x="166" y="60" width="168" height="150" rx="6" class="fx-peca"/>
      <rect x="166" y="80" width="168" height="5" class="fx-peca-destaque"/><rect x="166" y="96" width="168" height="5" class="fx-peca-destaque"/><rect x="166" y="112" width="168" height="7" class="fx-peca-destaque"/>
      <circle cx="250" cy="160" r="16" class="fx-pivo"/>
      <path d="M250 176 L 300 262" class="fx-alavanca"/>
      <rect x="150" y="30" width="16" height="220" class="fx-filme"/><rect x="334" y="30" width="16" height="220" class="fx-filme"/>
      <path d="M200 60 L 200 20 M 250 60 L 250 20 M 300 60 L 300 20" class="fx-fluxo-esc"/>
      <text x="250" y="14" class="fx-txt-p fx-esc" text-anchor="middle">pressão da combustão</text>
      <text x="370" y="84" class="fx-txt-p">1º anel: compressão (veda o gás)</text>
      <text x="370" y="100" class="fx-txt-p">2º anel: compressão + raspa o óleo</text>
      <text x="370" y="118" class="fx-txt-p">3º anel: de óleo (raspa a parede)</text>
      <text x="370" y="164" class="fx-txt-p">pino do pistão</text>
      <text x="370" y="200" class="fx-txt-p">saia: guia e força lateral</text>
      <text x="370" y="240" class="fx-txt-p fx-mudo">filme de óleo na parede</text>
      <path d="M340 196 Q420 220 480 215" class="fx-guia"/>
      <path d="M60 190 H140" class="fx-fluxo-adm"/><text x="30" y="182" class="fx-txt-p fx-adm">força lateral</text>
    `, "Pistão e anéis"), "O primeiro anel faz a vedação principal; o segundo completa a vedação e raspa o óleo; o terceiro (de óleo) deixa só uma película na parede. A biela inclinada empurra a saia contra um lado do cilindro: é a força lateral.")}
    ${formula(`força lateral ≈ F<sub>pistão</sub> × tan β &nbsp;·&nbsp; sen β = <span class="frac"><span>r × sen θ</span><span>L</span></span>`, `<b>β</b> = inclinação da biela · <b>r</b> = metade do curso · <b>L</b> = comprimento da biela · <b>θ</b> = ângulo do virabrequim. Biela mais longa = menos inclinação = menos força lateral.`)}
    ${exemplo("quanto a saia empurra a parede", `<p>Curso de 86 mm (r = 43 mm) e uma biela de uns 145 mm: a 90° do virabrequim, sen β = 43 / 145 = 0,30, β ≈ 17°. Com 2.000 kgf de pressão no pistão, a força lateral é 2.000 × tan 17° ≈ <b>610 kgf</b> contra um lado do cilindro. É ela que desgasta a saia e o cilindro de forma ovalizada, sempre do mesmo lado.</p>`)}
    <h3>A parede do cilindro</h3>
    <p>Pistão e anéis não encostam no cilindro: deslizam sobre um <b>filme de óleo</b>, como um copo molhado sobre a mesa. O brunimento
    (as riscas cruzadas finas da parede) segura esse óleo. Num bloco de <b>ferro fundido</b> (Astra, Golf) a própria parede serve de pista.
    Em blocos de alumínio, alumínio contra alumínio gruda e arranca material, então a parede precisa de proteção:</p>
    <table class="est-tabela"><thead><tr><th>Solução</th><th>Como é</th><th>Quem usa</th></tr></thead><tbody>
      <tr><td><b>Camisa de ferro</b></td><td>Um tubo de ferro fundido dentro do bloco de alumínio</td><td>Focus Sigma e boa parte dos motores de alumínio</td></tr>
      <tr><td><b>Nikasil</b></td><td>Revestimento de níquel com partículas de carbeto de silício</td><td>Porsche a ar, motos, competição</td></tr>
      <tr><td><b>Alusil</b></td><td>Bloco inteiro em liga rica em silício; o acabamento remove o alumínio da superfície e deixa o silício exposto como pista</td><td>Porsche 928/944, motores Audi e Mercedes</td></tr>
      <tr><td><b>Lokasil</b></td><td>Só a região dos cilindros tem silício (pré-formas porosas infiltradas na fundição)</td><td>Porsche M96/M97 (Boxster, Cayman, 911 996/997)</td></tr>
      <tr><td><b>Plasma</b></td><td>Camada metálica aplicada por plasma na parede</td><td>Motores atuais (Porsche, Ford, Nissan GT-R)</td></tr>
    </tbody></table>
    <h3>Estudo de caso: cilindro riscado (bore scoring)</h3>
    <p>Nos Porsche M96/M97, alguns cilindros aparecem com <b>sulcos verticais</b>: o filme de óleo some, o revestimento do pistão gasta, o alumínio
    do pistão gruda no cilindro e arranca material. As partículas riscam mais, os anéis vedam menos, entra mais óleo na câmara e mais gás no
    cárter: o próprio dano acelera o dano. Não é uma peça com defeito, é uma <b>falha de sistema</b>, que vale para qualquer motor:</p>
    ${fig(svg("0 0 640 200", `${seta("s-bs", "fx-seta-esc")}
      ${["bico gotejando / partida fria", "combustível lava a parede", "filme de óleo some", "pistão gruda e risca", "anéis vedam menos"].map((txt, i) => {
        const x = 12 + i * 126;
        return `<rect x="${x}" y="40" width="112" height="70" rx="8" class="${i === 3 ? "fx-peca-destaque" : "fx-caixa"}"/>
          <foreignObject x="${x + 4}" y="46" width="104" height="60"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:11.5px;line-height:1.25;text-align:center;color:var(--text)">${txt}</div></foreignObject>
          ${i < 4 ? `<path d="M${x + 112} 75 H${x + 126}" class="fx-fluxo-esc" marker-end="url(#s-bs)"/>` : ""}`;
      }).join("")}
      <path d="M572 110 V160 H68 V114" class="fx-fluxo-esc" marker-end="url(#s-bs)"/>
      <text x="320" y="182" class="fx-txt-p fx-esc" text-anchor="middle">mais óleo queimado, mais blow-by, mais partículas: o ciclo se alimenta</text>
    `, "Espiral do cilindro riscado"), "Como o cilindro riscado começa fora do cilindro: combustível líquido lava o óleo da parede, o pistão perde a proteção e o desgaste se realimenta.")}
    <ul>
      <li><b>Combustível líquido na parede</b>: bico sujo ou gotejando, partida a frio (a central enriquece), entrada falsa de ar (a central compensa com mais combustível).</li>
      <li><b>Óleo diluído</b>: trajetos curtos e marcha lenta longa, em que o motor nunca esquenta o bastante para evaporar o combustível que desceu ao cárter.</li>
      <li><b>Temperatura</b>: pistão e cilindro dilatam em ritmos diferentes; durante o aquecimento a folga muda e a carga na parede aumenta. Arrefecimento ruim piora.</li>
      <li><b>Carga lateral</b>: diâmetro maior e mais torque sem mudar a estrutura aumentam o empurrão da saia.</li>
    </ul>
    <p><b>Sinais</b>: no começo, nenhum. Depois, batida metálica ritmada com o motor quente em marcha lenta, consumo de óleo, velas
    carbonizadas num cilindro, diferença de compressão. <b>Diagnóstico</b>: boroscopia pelo furo da vela (olhando as faces mais carregadas),
    velas, filtro de óleo e análise do óleo (alumínio, ferro, silício e diluição por combustível, comparando de uma troca para outra).
    <b>Reparo</b>: só retífica ou encamisamento; trocar pistão e anéis sobre uma parede danificada não resolve. Antes, achar a causa (bicos,
    ventilação do cárter, mistura).</p>
    ${nota(`<b>O que levar para os seus carros:</b> evitar só trajetos curtos com o motor frio, não esquentar o motor parado por muito tempo (melhor sair rodando leve), bicos limpos, mangueiras e PCV sem vazamento (ver <a href="#/estudos/motor/blow-by">Ventilação do cárter</a>) e troca de óleo pelo uso real, não só pela quilometragem.`, "azul")}`;

  // ---------------------------------------------------------------- biela
  const biela = `
    <p>A <b>biela</b> liga o pino do pistão ao moente do virabrequim. O <b>olhal menor</b> (pé) gira no pino; o <b>olhal maior</b> (cabeça),
    dividido em corpo e <b>capa</b>, abraça o moente sobre as bronzinas. O corpo tem perfil em "I" (ou em "H" nas de competição): o máximo de
    rigidez com o mínimo de massa.</p>
    ${fig(svg("0 0 640 260", `
      <circle cx="140" cy="60" r="26" class="fx-peca"/><circle cx="140" cy="60" r="13" class="fx-pivo"/>
      <path d="M126 84 L110 180 H170 L154 84 Z" class="fx-peca"/><path d="M134 92 L126 176 H154 L146 92 Z" class="fx-caixa"/>
      <path d="M80 180 H200 A60 40 0 0 1 80 180 Z" class="fx-peca"/><circle cx="140" cy="196" r="28" class="fx-pivo"/>
      <line x1="80" y1="196" x2="200" y2="196" class="fx-linha" style="stroke-dasharray:4 3"/>
      <text x="180" y="56" class="fx-txt-p">olhal menor (pino do pistão)</text>
      <text x="180" y="130" class="fx-txt-p">corpo em "I"</text>
      <text x="210" y="200" class="fx-txt-p">olhal maior: corpo + capa</text>
      <text x="210" y="214" class="fx-txt-p fx-mudo">(linha de fratura / parafusos)</text>
      <rect x="400" y="30" width="220" height="200" rx="10" class="fx-caixa"/>
      <text x="510" y="54" class="fx-txt" text-anchor="middle">a biela sofre</text>
      <text x="420" y="84" class="fx-txt-p fx-esc">compressão: combustão empurra</text>
      <text x="420" y="104" class="fx-txt-p fx-esc">(e a compressão da mistura)</text>
      <text x="420" y="134" class="fx-txt-p fx-adm">tração: inércia do pistão</text>
      <text x="420" y="154" class="fx-txt-p fx-adm">no PMS do escape, sem chama</text>
      <text x="420" y="184" class="fx-txt-p">flexão: o corpo oscila</text>
      <text x="420" y="204" class="fx-txt-p">de um lado para o outro</text>
    `, "Anatomia e esforços da biela"), "A biela trabalha comprimida quando a combustão empurra o pistão e tracionada quando a inércia do pistão tenta arrancá-lo no fim do escape. Em rotação alta, a tração é a carga que mais quebra bielas.")}
    ${formula(`F<sub>combustão</sub> = p × <span class="frac"><span>π × D²</span><span>4</span></span> &nbsp;·&nbsp; F<sub>inércia</sub> ≈ m × r × ω² × (1 + <span class="frac"><span>r</span><span>L</span></span>)`, `<b>p</b> = pressão no cilindro · <b>D</b> = diâmetro · <b>m</b> = massa que sobe e desce (pistão, anéis, pino, parte da biela) · <b>r</b> = metade do curso · <b>ω</b> = rotação em rad/s (rpm × 2π / 60) · <b>L</b> = comprimento da biela.`)}
    ${exemplo("as duas cargas do Astra", `<p><b>Combustão:</b> diâmetro de 86 mm → área = 0,7854 × 0,086² = 0,00581 m². Com um pico de <b>70 bar</b> (7 MPa): 7.000.000 × 0,00581 ≈ 40.700 N ≈ <b>4.150 kgf</b> empurrando a biela.</p>
      <p><b>Inércia:</b> uns 0,6 kg subindo e descendo, r = 0,043 m, a 6.000 rpm (ω = 628 rad/s): 0,6 × 0,043 × 628² × 1,3 ≈ 13.200 N ≈ <b>1.350 kgf</b> tentando esticar a biela no PMS do escape. A 7.500 rpm, (7.500 / 6.000)² = 1,56 vez mais: <b>2.100 kgf</b>. Passar do corte de giro cobra assim.</p>`)}
    <h3>"Biela forjada" não é sinônimo de biela forte</h3>
    <p>Na conversa de oficina, "botou biela forjada" quer dizer "botou biela mais forte". Mas quase todo motor de série já usa biela forjada há
    muito tempo. O que separa uma biela de preparação de uma original é a <b>liga</b> e o <b>tratamento térmico</b>, não só o processo.</p>
    <table class="est-tabela"><thead><tr><th>Processo</th><th>Como é</th><th>Onde aparece</th></tr></thead><tbody>
      <tr><td><b>Fundida</b></td><td>Metal derretido no molde (como ovo de páscoa no molde de chocolate)</td><td>Motores antigos e de baixa carga</td></tr>
      <tr><td><b>Sinterforjada</b> (pó)</td><td>Pó de ferro com níquel, molibdênio e cobre prensado a frio, sinterizado (aquecido sem derreter) e forjado a quente na forma final; depois jateado (shot peening)</td><td>Muitos motores de série</td></tr>
      <tr><td><b>Forjada</b></td><td>Tarugo aquecido e prensado na matriz (o martelo do ferreiro, em escala industrial); furação, jateamento, <b>fratura</b> da capa e acabamento</td><td>Série e preparação</td></tr>
      <tr><td><b>Usinada de tarugo</b></td><td>Esculpida numa barra de aço já forjado</td><td>Competição, quase artesanal</td></tr>
    </tbody></table>
    <p>Nas bielas de preparação, os aços mais comuns são o <b>4130</b> e o <b>4140</b> (cromo-molibdênio, diferem no carbono) e o <b>4340</b>
    (com níquel), a referência em resistência à fadiga. Uma biela feita para 250 cv não aguenta 500 cv só por ser forjada: quem diz para que
    potência ela serve é a especificação do fabricante.</p>
    ${nota(`<b>Capa fraturada:</b> nas bielas modernas, a capa é separada do corpo por fratura controlada, não por corte. As superfícies rugosas encaixam só numa posição, sem pino-guia. Por isso a capa de uma biela nunca pode ser trocada com a de outra nem montada virada.`, "amarelo")}
    ${nota(`<b>Pressão maior pede biela melhor:</b> a VW reforçou as bielas do 1.0 TSI do up! porque a pressão média na câmara subiu de 90 para 100 bar em relação ao MPI: 11% a mais de força na biela (de ≈ 4.000 para ≈ 4.450 kgf). Turbo, injeção direta e remapeamento chegam primeiro nas bielas.`, "azul")}`;

  Estudos.completarTopico("motor", "virabrequim", virabrequim);
  Estudos.completarTopico("motor", "pistao", pistao);
  Estudos.completarTopico("motor", "biela", biela);
})();

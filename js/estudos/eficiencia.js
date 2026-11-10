/* Estudos · Motor · Eficiência e ciclos (lotes 3 e 4 das matérias). Escrito a partir das matérias técnicas da pasta
   materias/ (FlatOut!: torque e potência, Hurricane 4 Evo a 40% de eficiência, taxa de compressão variável, Saab SVC,
   motor seis-tempos da Porsche), reorganizado no estilo dos Estudos. Grupo novo "Eficiência e ciclos" na área Motor. */
(() => {
  const { fig, formula, exemplo, nota, svg, seta, t } = Estudos.blocos;

  // ---------------------------------------------------------------- 1. torque e potência
  const torque = `
    <p>"Potência é a velocidade com que você bate no muro; torque é o quanto você leva o muro." A frase é famosa e está errada. As duas
    grandezas não competem: <b>torque é força de giro</b>, <b>potência é essa força aplicada com velocidade</b>. Uma não existe sem a outra no
    carro andando.</p>
    <ul>
      <li><b>Torque</b> = força × braço de alavanca (N·m ou kgfm). A combustão empurra o pistão, a biela empurra o moente, e o raio do moente é a alavanca. É o mesmo que o pé faz no pedal da bicicleta.</li>
      <li><b>Potência</b> = trabalho por tempo (W ou cv). No motor: torque × rotação. Dez pessoas empurrando um carro fazem o mesmo trabalho que uma, só que mais rápido.</li>
    </ul>
    ${formula(`P (cv) = <span class="frac"><span>T (kgfm) × rpm</span><span>716,2</span></span> &nbsp;·&nbsp; P (kW) = <span class="frac"><span>T (N·m) × rpm</span><span>9.549</span></span>`, `1 kgfm = 9,807 N·m · 1 cv = 735,5 W. As constantes vêm de 2π / 60 (rpm para rad/s) e da conversão de unidades.`)}
    ${exemplo("os números do Astra", `<p>Torque máximo: <b>17,3 kgfm a 2.400 rpm</b> → nesse ponto o motor entrega 17,3 × 2.400 / 716,2 = <b>58 cv</b>.</p>
      <p>Potência máxima: <b>116 cv a 5.200 rpm</b> → nesse ponto o torque é 116 × 716,2 / 5.200 = <b>16,0 kgfm</b>, menos que o máximo, mas multiplicado por mais que o dobro da rotação.</p>`)}
    ${fig(svg("0 0 640 270", (() => {
      // curva de torque típica de aspirado e a potência calculada dela
      const rpm = [1000, 1500, 2000, 2400, 3000, 3500, 4000, 4500, 5000, 5200, 5600, 6000];
      const tq = [14.2, 15.6, 16.8, 17.3, 17.1, 16.9, 16.7, 16.5, 16.2, 16.0, 15.0, 13.6];
      const x = (r) => 50 + (r - 1000) / 5000 * 540, yT = (v) => 230 - (v - 10) / 10 * 190, yP = (p) => 230 - p / 130 * 190;
      const pT = rpm.map((r, i) => `${x(r).toFixed(1)},${yT(tq[i]).toFixed(1)}`).join(" ");
      const pP = rpm.map((r, i) => `${x(r).toFixed(1)},${yP(tq[i] * r / 716.2).toFixed(1)}`).join(" ");
      return `<line x1="50" y1="230" x2="600" y2="230" class="fx-eixo"/><line x1="50" y1="230" x2="50" y2="30" class="fx-eixo"/>
        <text x="600" y="252" class="fx-txt-p" text-anchor="end">rpm →</text>
        ${[1000, 2000, 3000, 4000, 5000, 6000].map((r) => `<text x="${x(r)}" y="246" class="fx-txt-p fx-mudo" text-anchor="middle">${r / 1000}k</text>`).join("")}
        <polyline points="${pT}" class="fx-curva-adm"/><polyline points="${pP}" class="fx-curva-esc"/>
        <line x1="${x(2400)}" y1="${yT(17.3)}" x2="${x(2400)}" y2="230" class="fx-guia"/><line x1="${x(5200)}" y1="${yP(116)}" x2="${x(5200)}" y2="230" class="fx-guia"/>
        <text x="${x(2400)}" y="${yT(17.3) - 10}" class="fx-txt-p fx-adm" text-anchor="middle">torque máx.</text>
        <text x="${x(5200)}" y="${yP(116) - 10}" class="fx-txt-p fx-esc" text-anchor="middle">potência máx.</text>
        <rect x="70" y="40" width="14" height="3" class="fx-legenda-adm"/><text x="90" y="45" class="fx-txt-p">torque (kgfm)</text>
        <rect x="70" y="58" width="14" height="3" class="fx-legenda-esc"/><text x="90" y="63" class="fx-txt-p">potência (cv) = torque × rpm</text>`;
    })(), "Curvas de torque e potência"), "Curvas aproximadas de um 2.0 8V aspirado como o do Astra (a curva de torque é ilustrativa; os dois pontos são os da ficha). Depois do pico de torque, a potência continua subindo enquanto a rotação cresce mais depressa do que o torque cai.")}
    <h3>Por que a potência continua subindo depois do pico de torque</h3>
    <p>Porque ela é o produto dos dois. Enquanto a rotação sobe mais (em proporção) do que o torque cai, o produto cresce. O torque cai em alta
    não porque "precisa de menos força", e sim porque o motor <b>respira pior</b>: o tempo de válvula aberta encurta, a restrição dos dutos
    cresce e o enchimento (eficiência volumétrica) cai. Quando a queda do torque passa a ser mais rápida que o ganho de rotação, a potência
    também cai. Uma consequência curiosa: em unidades kgfm e cv, as duas curvas sempre se cruzam a <b>716 rpm</b>; em lb·ft e hp, a 5.252 rpm.</p>
    <h3>O que chega na roda</h3>
    ${formula(`F<sub>roda</sub> = <span class="frac"><span>T<sub>motor</sub> × relação total × η</span><span>raio do pneu</span></span> &nbsp;=&nbsp; <span class="frac"><span>P × η</span><span>v</span></span>`, `<b>η</b> = rendimento da transmissão (≈ 0,9) · <b>v</b> = velocidade do carro (m/s). Substituindo a rotação que corresponde àquela velocidade, as marchas somem da conta: a força na roda numa dada velocidade depende só da potência disponível ali.`)}
    ${exemplo("quanto empurra o Astra a 100 km/h", `<p>Com a marcha que deixa o motor perto dos 5.200 rpm a 100 km/h (27,8 m/s), os 116 cv (85,3 kW) dão, com η = 0,9:
      85.300 × 0,9 / 27,8 ≈ <b>2.760 N</b> na roda. Numa marcha longa, com o motor a uns 3.000 rpm na mesma velocidade, ele entrega uns 72 cv: ≈ <b>1.720 N</b>.
      Mesma velocidade, força bem diferente: é a <b>potência disponível naquela velocidade</b> que manda, e o câmbio serve para pôr o motor onde há mais potência.</p>`)}
    ${nota(`<b>Como sentir cada um:</b> um motor "torcudo" retoma sem reduzir marcha (sair de uma lombada em terceira, subir em quinta). A potência aparece em quanto o carro ganha velocidade com o motor girando alto, em subida forte e rebocando. O que empurra você contra o banco é a força longitudinal, ou seja, a potência naquela velocidade.`, "azul")}`;

  // ---------------------------------------------------------------- 2. eficiência térmica
  const eficiencia = `
    <p>Eficiência térmica é a fração da energia do combustível que vira trabalho no virabrequim. Num motor de carro comum, ela fica perto de
    <b>30–35%</b>: o resto sai como calor pelo escape, pelo radiador e pelo atrito. Os melhores motores híbridos chegam a 41%. Em 2026, a
    Stellantis apresentou o <b>Hurricane 4 Evo</b> (2.0 turbo, 337 cv) declarando <b>40%</b> sem ajuda elétrica, juntando várias técnicas que
    vale conhecer uma por uma.</p>
    ${fig(svg("0 0 640 200", (() => {
      const partes = [["trabalho útil", 30, "fx-peca-destaque"], ["escape (calor)", 33, "fx-esc-preench"], ["arrefecimento", 27, "fx-came"], ["atrito e bombeamento", 10, "fx-peca"]];
      let x = 20;
      return partes.map(([nome, v, cl]) => { const w = v / 100 * 600; const r = `<rect x="${x}" y="60" width="${w}" height="60" class="${cl}"/><text x="${x + w / 2}" y="95" class="fx-txt" text-anchor="middle">${v}%</text><text x="${x + w / 2}" y="140" class="fx-txt-p" text-anchor="middle">${nome}</text>`; x += w; return r; }).join("") +
        `<text x="20" y="40" class="fx-txt-p">100% = energia do combustível (balanço típico de um motor a gasolina em plena carga)</text>`;
    })(), "Para onde vai a energia do combustível"), "Balanço aproximado de um motor a gasolina de carro: cerca de um terço vira trabalho; o resto sai pelo escape, pelo sistema de arrefecimento e em atrito e bombeamento.")}
    ${formula(`η<sub>Otto ideal</sub> = 1 − <span class="frac"><span>1</span><span>r<sup>γ−1</sup></span></span>`, `<b>r</b> = taxa de compressão (na verdade, a taxa de <b>expansão</b>) · <b>γ</b> ≈ 1,4 para o ar (na prática, com a mistura quente, ≈ 1,3). O ciclo real fica bem abaixo do ideal, mas a tendência vale: mais expansão, mais eficiência.`)}
    ${exemplo("o que a taxa vale", `<p>Com γ = 1,4: taxa <b>9:1</b> → 1 − 1/9<sup>0,4</sup> = 1 − 1/2,41 = <b>58,5%</b>. Taxa <b>12:1</b> → 1 − 1/2,70 = <b>63,0%</b>.
      Os números ideais são altos, mas a diferença relativa (+8%) aparece de verdade no consumo. É por isso que todo motor eficiente briga para usar taxa alta sem detonar.</p>`)}
    <h3>As técnicas do Hurricane 4 Evo</h3>
    <table class="est-tabela"><thead><tr><th>Técnica</th><th>O que faz</th><th>Por que ajuda</th></tr></thead><tbody>
      <tr><td><b>Ignição por jato turbulento</b> (pré-câmara, TJI)</td><td>A vela fica numa pré-câmara minúscula no centro do cabeçote, ligada à câmara por 9 furos (oito de 1 mm e um central de 0,5 mm). A queima ali dispara jatos de chama que acendem a mistura em vários pontos de uma vez.</td><td>A queima fica muito mais rápida: a mistura não tem tempo de detonar. Permite taxa <b>12:1</b> com <b>2,4 bar</b> de turbo. Uma segunda vela na câmara principal cuida da partida a frio e das bordas em carga média.</td></tr>
      <tr><td><b>Injeção dupla</b></td><td>Bico no coletor (lenta, baixa carga) e injeção direta (carga alta)</td><td>O coletor lava as válvulas e é silencioso; a direta evapora dentro do cilindro e resfria a carga, afastando a detonação</td></tr>
      <tr><td><b>Ciclo Miller</b> (fechamento antecipado)</td><td>Variador de fase elétrico fecha a admissão <b>antes</b> do PMI</td><td>Comprime menos ar (menos trabalho e menos calor na compressão), mas expande no curso inteiro: taxa de expansão &gt; taxa de compressão efetiva</td></tr>
      <tr><td><b>Borboleta mais aberta</b></td><td>Em carga parcial, controla a carga pela válvula em vez da borboleta</td><td>Menos vácuo no coletor = menos <b>perda por bombeamento</b> (o pistão "chupando" contra a borboleta fechada)</td></tr>
      <tr><td><b>Turbo de geometria variável</b></td><td>Palhetas controlam a pressão (ver <a href="#/estudos/motor/turbo-geometria">Geometria do turbo</a>)</td><td>Dispensa desviar gás pela wastegate, que fica só para esquentar o catalisador na partida</td></tr>
    </tbody></table>
    ${exemplo("o que 40% significam no tanque", `<p>Para entregar a mesma energia no virabrequim, um motor a 40% gasta 30 / 40 = <b>75%</b> do combustível de um motor a 30%: um quarto a menos. Um carro que faz 10 km/l faria uns <b>13,3 km/l</b> no mesmo uso, se todo o resto fosse igual.</p>`)}
    ${nota(`<b>Pré-câmara não é novidade:</b> o Honda Civic CVCC dos anos 1970 já acendia a mistura numa pré-câmara (para queimar mistura pobre e passar nas normas sem catalisador). A F1 e a Ferrari modernizaram a ideia com jatos turbulentos; agora ela chega aos carros de série.`, "azul")}
    ${nota(`<b>Nos seus carros:</b> o Astra e o Golf (injeção no coletor, comando fixo, borboleta convencional) ficam na casa dos 25–30% de eficiência máxima, bem menos na cidade, onde a borboleta quase fechada aumenta a perda por bombeamento. O Focus, com fase variável nos dois comandos, consegue reduzir parte dessa perda em carga parcial.`, "")}`;

  // ---------------------------------------------------------------- 3. taxa variável
  const taxa = `
    <p>A taxa de compressão é um meio-termo forçado. Em carga leve, taxa alta dá eficiência; em carga alta (ou com turbo cheio), a mesma taxa
    leva à <a href="#/estudos/motor/detonacao">detonação</a>. O motor sai de fábrica com uma taxa "segura" para o pior caso e deixa eficiência
    na mesa o resto do tempo. A <b>taxa variável</b> tenta escolher o valor certo a cada instante.</p>
    ${formula(`taxa = <span class="frac"><span>V<sub>cilindro</sub> + V<sub>câmara</sub></span><span>V<sub>câmara</sub></span></span> &nbsp;→&nbsp; V<sub>câmara</sub> = <span class="frac"><span>V<sub>cilindro</sub></span><span>taxa − 1</span></span>`, `<b>V<sub>cilindro</sub></b> = cilindrada de um cilindro · <b>V<sub>câmara</sub></b> = volume que sobra com o pistão no PMS. Taxa <b>estática</b> é essa conta geométrica; taxa <b>efetiva</b> considera quanto ar realmente fica preso depois que a admissão fecha (e a pressão do turbo).`)}
    ${exemplo("quanto a câmara precisa mudar", `<p>Um cilindro do Astra tem 1.998 / 4 = <b>499,5 cm³</b>. Para taxa 8:1, a câmara teria 499,5 / 7 = <b>71,4 cm³</b>; para 14:1, 499,5 / 13 = <b>38,4 cm³</b>.
      A taxa variável precisa "sumir" com uns 33 cm³ por cilindro com o motor girando: num cilindro de 86 mm, isso é subir o pistão (ou baixar o cabeçote) uns <b>5,7 mm</b>.</p>`)}
    <h3>Três respostas para o mesmo problema</h3>
    ${fig(svg("0 0 640 250", `${seta("s-tv")}
      <g><rect x="20" y="20" width="190" height="210" rx="10" class="fx-caixa"/><text x="115" y="42" class="fx-txt" text-anchor="middle">Saab SVC (2000)</text>
        <path d="M70 70 L150 60 L160 140 L80 150 Z" class="fx-peca-destaque"/><text x="115" y="108" class="fx-txt-p" text-anchor="middle">monohead</text>
        <rect x="60" y="160" width="110" height="40" rx="4" class="fx-peca"/><text x="115" y="184" class="fx-txt-p" text-anchor="middle">bloco inferior</text>
        <circle cx="168" cy="150" r="6" class="fx-pivo"/><path d="M60 120 Q40 100 60 80" class="fx-fluxo-adm" marker-end="url(#s-tv)"/>
        <text x="115" y="220" class="fx-txt-p" text-anchor="middle">cilindros + cabeçote inclinam</text></g>
      <g><rect x="225" y="20" width="190" height="210" rx="10" class="fx-caixa"/><text x="320" y="42" class="fx-txt" text-anchor="middle">Infiniti VC-T (2018)</text>
        <rect x="295" y="56" width="50" height="34" rx="3" class="fx-peca"/><line x1="320" y1="90" x2="320" y2="140" class="fx-haste"/>
        <path d="M280 150 L360 140" class="fx-alavanca"/><circle cx="320" cy="145" r="7" class="fx-pivo"/>
        <line x1="360" y1="140" x2="380" y2="196" class="fx-haste"/><circle cx="380" cy="200" r="9" class="fx-came"/>
        <text x="320" y="220" class="fx-txt-p" text-anchor="middle">alavanca muda a altura do PMS</text></g>
      <g><rect x="430" y="20" width="190" height="210" rx="10" class="fx-caixa"/><text x="525" y="42" class="fx-txt" text-anchor="middle">Mazda Skyactiv-X (2019)</text>
        <rect x="485" y="70" width="80" height="110" class="fx-cilindro"/><rect x="489" y="130" width="72" height="40" rx="3" class="fx-peca"/>
        <circle cx="525" cy="100" r="18" class="fx-chama-2"/><circle cx="525" cy="76" r="4" class="fx-vela"/>
        <text x="525" y="200" class="fx-txt-p" text-anchor="middle">taxa fixa alta; mistura pobre</text><text x="525" y="216" class="fx-txt-p" text-anchor="middle">queima por compressão</text></g>
    `, "Três caminhos da taxa variável"), "A Saab inclinava o conjunto de cilindros e cabeçote em relação ao virabrequim; a Infiniti muda o curso do pistão com um sistema de alavancas entre a biela e o virabrequim; a Mazda mantém a taxa fixa e alta e usa a vela só para disparar uma queima por compressão.")}
    <table class="est-tabela"><thead><tr><th></th><th>Saab SVC</th><th>Infiniti VC-Turbo</th><th>Mazda Skyactiv-X</th></tr></thead><tbody>
      <tr><td>Como</td><td>Cilindros e cabeçote numa peça só (monohead) articulada; um atuador hidráulico inclina o conjunto alguns graus. Um fole de borracha veda o cárter.</td><td>A biela não vai direto ao moente: liga-se a uma alavanca no moente, cuja outra ponta um eixo de controle sobe ou desce.</td><td>Não varia a taxa: usa taxa alta e mistura pobre que queima por compressão em carga baixa (como o diesel), com a vela como gatilho (SPCCI).</td></tr>
      <tr><td>Faixa</td><td>14:1 a 8:1</td><td>14:1 a 8:1</td><td>—</td></tr>
      <tr><td>Motor</td><td>1.6 com compressor mecânico (2,8 bar), 225 cv</td><td>2.0 turbo de série (QX50, QX55)</td><td>2.0 de série</td></tr>
      <tr><td>Destino</td><td>Engavetado pela GM; a Saab faliu em 2011</td><td>Produzido; recall de 455 mil unidades em 2025 por falha de bronzinas</td><td>Produzido em pequena escala</td></tr>
    </tbody></table>
    <p>A ideia é antiga: Harry Ricardo usou um motor de taxa variável nos anos 1920 para estudar a detonação, e desses testes nasceu a escala de
    <b>octanagem</b>. Faltava o controle eletrônico (injeção, ignição, sensores) para que um motor assim funcionasse na rua. Hoje, o jeito mais
    comum de "variar a taxa" sem mexer na mecânica é pela <b>taxa efetiva</b>: o comando variável fecha a admissão cedo ou tarde (Miller/Atkinson)
    e a wastegate eletrônica dosa a pressão do turbo.</p>
    ${nota(`<b>O motor flex é o caso brasileiro do problema:</b> etanol aguenta muito mais taxa que gasolina, mas o motor tem uma taxa só. O Focus Sigma flex usa uma taxa intermediária e compensa na ignição: com etanol ele avança mais o ponto e entrega 135 cv; com gasolina, atrasa para não detonar e fica em 131 cv. Uma taxa variável escolheria o valor ótimo para cada combustível.`, "azul")}
    ${nota(`<b>Detecção de detonação pela vela:</b> o sistema Trionic da Saab media a corrente iônica pela própria vela depois da faísca (os gases da queima conduzem eletricidade) e "via" o começo da detonação dentro da câmara, em vez de ouvi-la com um sensor de batida.`, "")}`;

  // ---------------------------------------------------------------- 4. seis tempos
  const seis = `
    <p>No motor de quatro tempos, só <b>um</b> dos quatro movimentos do pistão produz trabalho; os outros três consomem. Em 2024 a Porsche
    patenteou um motor de <b>seis tempos</b> que acrescenta uma segunda compressão e uma segunda expansão antes do escape: dois tempos de força
    num ciclo de três voltas.</p>
    ${fig(svg("0 0 640 210", (() => {
      const q = [["admissão", ""], ["compressão", ""], ["expansão", "f"], ["escape", "e"]];
      const s = [["admissão", ""], ["compressão", ""], ["expansão", "f"], ["recompressão", ""], ["expansão", "f"], ["escape", "e"]];
      const bloco = (lista, y, larg) => lista.map(([n, k], i) => `<rect x="${20 + i * larg}" y="${y}" width="${larg - 4}" height="40" rx="4" class="${k === "f" ? "fx-peca-destaque" : k === "e" ? "fx-esc-preench fx-came" : "fx-caixa"}"/><text x="${20 + i * larg + (larg - 4) / 2}" y="${y + 25}" class="fx-txt-p" text-anchor="middle">${n}</text>`).join("");
      return `<text x="20" y="30" class="fx-txt">4 tempos: 720° (2 voltas), 1 tempo de força</text>${bloco(q, 40, 100)}
        <text x="20" y="120" class="fx-txt">6 tempos: 1.080° (3 voltas), 2 tempos de força</text>${bloco(s, 130, 100)}
        <rect x="430" y="40" width="14" height="10" class="fx-peca-destaque"/><text x="450" y="49" class="fx-txt-p">produz trabalho</text>`;
    })(), "Quatro e seis tempos"), "No seis tempos da patente da Porsche, em vez de abrir o escape depois da primeira expansão, o pistão recomprime os gases e há uma segunda queima/expansão, aproveitando o que sobrou da primeira.")}
    <ul>
      <li><b>Mecanismo</b>: o virabrequim gira dentro de uma engrenagem planetária e, ao mesmo tempo, num anel excêntrico onde estão as bielas. O centro de giro se desloca a cada volta, então o pistão tem <b>dois PMS e dois PMI diferentes</b>: na prática, a taxa de compressão muda entre as fases.</li>
      <li><b>Promessa</b>: queimar os resíduos da primeira combustão (menos emissões sem EGR) e eficiência estimada pela Porsche em até <b>50%</b>, contra uns 35% dos bons motores de série.</li>
      <li><b>Pé no chão</b>: é uma patente, não um produto. Mais peças móveis para lubrificar, arrefecer e fazer durar.</li>
    </ul>
    ${formula(`frequência de tempos de força = <span class="frac"><span>rpm × nº de tempos de força por ciclo</span><span>voltas por ciclo</span></span>`, `Por cilindro, por minuto.`)}
    ${exemplo("quantas queimas por minuto", `<p>A 3.000 rpm, um cilindro de quatro tempos queima 3.000 × 1 / 2 = <b>1.500 vezes por minuto</b>. No seis tempos, 3.000 × 2 / 3 = <b>2.000</b>: um terço a mais de tempos de força na mesma rotação (embora a segunda expansão seja mais fraca que a primeira).</p>`)}`;

  Estudos.registrarGrupo("motor", { id: "eficiencia", nome: "Eficiência e ciclos", icone: "e:eficiencia", topicos: [
    t("torque-potencia", "Torque e potência", "e:torque", "O que cada um é, por que a potência sobe depois do pico de torque e o que chega na roda.", torque),
    t("eficiencia-termica", "Eficiência térmica (o Hurricane a 40%)", "e:eficiencia", "Para onde vai a energia do combustível e as técnicas dos motores mais eficientes.", eficiencia),
    t("taxa-variavel", "Taxa de compressão variável", "e:taxa", "Saab SVC, Infiniti VC-T e Mazda Skyactiv-X: escolher a taxa a cada instante.", taxa),
    t("seis-tempos", "O motor de seis tempos", "e:seis-tempos", "Dois tempos de força por ciclo: a patente da Porsche.", seis),
  ] });
})();

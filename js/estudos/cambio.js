/* Estudos · Câmbio e embreagem. Como as marchas funcionam (texto próprio, desenhos refeitos em SVG) + as matérias do
   lote 7 sobre câmbio (FlatOut!: câmbio PV dos VW GTS, velocidade pelo conta-giros, óleo de câmbio "vitalício"). */
(() => {
  const { fig, formula, exemplo, nota, svg, seta, t } = Estudos.blocos;

  /** Engrenagem desenhada como roda dentada: centro, raio primitivo, número de dentes, classe. */
  const engrenagem = (cx, cy, r, dentes, classe = "fx-came", rot = 0) => {
    const pts = [];
    for (let i = 0; i < dentes; i++) {
      const a0 = rot + (i / dentes) * Math.PI * 2, passo = (Math.PI * 2) / dentes;
      [[a0, r - 4], [a0 + passo * 0.15, r + 5], [a0 + passo * 0.45, r + 5], [a0 + passo * 0.6, r - 4]].forEach(([a, rr]) =>
        pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`));
    }
    return `<polygon points="${pts.join(" ")}" class="${classe}"/><circle cx="${cx}" cy="${cy}" r="${Math.max(5, r * 0.18)}" class="fx-pivo"/>`;
  };

  // ---------------------------------------------------------------- 1. por que existem marchas
  const relacoes = `
    <p>O motor só trabalha bem numa faixa estreita: abaixo de uns 1.000 rpm ele morre, acima de uns 6.000 rpm ele não respira (ou quebra), e o
    torque útil fica no meio. Já as rodas precisam girar de <b>zero</b> (saindo do semáforo) até umas <b>1.500 rpm</b> (180 km/h num pneu
    aro 15). E para sair parado, numa subida, com o carro cheio, é preciso <b>muito mais força</b> na roda do que o motor sozinho entrega.
    O câmbio resolve as duas coisas com <b>pares de engrenagens</b>.</p>
    ${fig(svg("0 0 640 270", `${seta("s-rl")}
      ${engrenagem(190, 140, 50, 12, "fx-came")}
      ${engrenagem(340, 140, 100, 24, "fx-came fx-esc-preench", 0.13)}
      <text x="190" y="226" class="fx-txt" text-anchor="middle">motora: 12 dentes</text>
      <text x="340" y="266" class="fx-txt" text-anchor="middle">movida: 24 dentes</text>
      <path d="M150 70 A60 60 0 0 1 230 70" class="fx-fluxo-adm" marker-end="url(#s-rl)"/><text x="190" y="54" class="fx-txt-p fx-adm" text-anchor="middle">2 voltas</text>
      <path d="M380 34 A110 110 0 0 0 300 34" class="fx-fluxo-esc" marker-end="url(#s-rl)"/><text x="340" y="24" class="fx-txt-p fx-esc" text-anchor="middle">1 volta, sentido contrário</text>
      <rect x="470" y="70" width="160" height="120" rx="8" class="fx-caixa"/>
      <text x="482" y="94" class="fx-txt">relação 2:1</text>
      <text x="482" y="118" class="fx-txt-p">rotação na saída: ÷ 2</text>
      <text x="482" y="138" class="fx-txt-p">torque na saída: × 2</text>
      <text x="482" y="158" class="fx-txt-p">potência: igual</text>
      <text x="482" y="178" class="fx-txt-p fx-mudo">(menos o atrito, ≈ 2%)</text>
    `, "Par de engrenagens 2:1"), "A engrenagem pequena (motora) precisa dar duas voltas para a grande (movida) dar uma. A saída gira na metade da velocidade, mas com o dobro de torque: o que se perde em rotação se ganha em força.")}
    ${formula(`relação = <span class="frac"><span>dentes da movida</span><span>dentes da motora</span></span> &nbsp;·&nbsp; rpm<sub>saída</sub> = <span class="frac"><span>rpm<sub>entrada</sub></span><span>relação</span></span> &nbsp;·&nbsp; T<sub>saída</sub> = T<sub>entrada</sub> × relação`, `É uma <b>alavanca que gira</b>: os dentes se empurram com a mesma força, mas na engrenagem maior essa força age num raio maior. Potência = torque × rotação, então ela passa (quase) igual.`)}
    <h3>Marcha "curta" e marcha "longa"</h3>
    <ul>
      <li><b>Curta</b> (relação numericamente alta, como a 1ª, 3,45:1): o motor gira muitas vezes para a roda girar uma. Muita força, pouca velocidade.</li>
      <li><b>Longa</b> (relação baixa, como a 5ª, 0,80:1): a saída gira <b>mais rápido</b> que a entrada (sobremarcha, ou overdrive). Pouca força, muita velocidade com o motor calmo.</li>
      <li><b>Direta</b> (1:1): entrada e saída na mesma rotação. Nos câmbios de tração traseira costuma ser a 4ª.</li>
    </ul>
    <h3>A relação total: câmbio × diferencial</h3>
    <p>Depois do câmbio ainda existe um último par de engrenagens: o <b>diferencial</b> (coroa e pinhão), com uma relação fixa em torno de 4:1.
    O que a roda sente é o produto das duas.</p>
    ${formula(`relação total = relação da marcha × relação do diferencial`, `É ela que manda na velocidade e na força na roda em cada marcha.`)}
    ${exemplo("a primeira e a quinta de um câmbio VW", `<p>Câmbio PV (Gol GTS) com diferencial 4,11:1:</p>
      <ul><li>1ª: 3,45 × 4,11 = <b>14,2:1</b>. O motor dá 14,2 voltas para a roda dar uma; o torque chega à roda multiplicado por 14,2 (menos o atrito).</li>
      <li>5ª: 0,80 × 4,11 = <b>3,29:1</b>. A roda recebe só 3,3 vezes o torque do motor, mas gira 4,3 vezes mais rápido que na 1ª para a mesma rotação.</li></ul>
      <p>Com o motor fazendo 15 kgfm, a roda recebe uns <b>210 kgfm</b> na 1ª e uns <b>49 kgfm</b> na 5ª. É por isso que a 1ª tira o carro do lugar numa ladeira e a 5ª não.</p>`)}
    ${nota(`<b>Força na roda e potência:</b> o câmbio multiplica torque, não potência. Numa dada velocidade, a força máxima na roda depende de quanta potência o motor tem naquela rotação (ver <a href="#/estudos/motor/torque-potencia">Torque e potência</a>). Reduzir a marcha para ultrapassar é justamente levar o motor para onde ele tem mais potência.`, "azul")}`;

  // ---------------------------------------------------------------- 2. por dentro da caixa manual
  const caixa = `
    <p>Golf, Astra e Focus têm câmbio <b>manual de 5 marchas, transversal, de dois eixos</b>, com o diferencial na mesma carcaça (transeixo).
    O desenho geral é o mesmo nos três.</p>
    <h3>As peças</h3>
    ${fig(svg("0 0 640 330", (() => {
      // eixos e pares de marcha: [x, r primário, r secundário, rótulo]
      const pares = [[110, 16, 50, "1ª"], [200, 24, 44, "2ª"], [290, 31, 37, "3ª"], [380, 36, 32, "4ª"], [470, 39, 29, "5ª"]];
      const yP = 90, yS = yP + 70;
      return `${seta("s-cx")}
        <line x1="40" y1="${yP}" x2="560" y2="${yP}" class="fx-haste" style="stroke-width:6"/>
        <line x1="70" y1="${yS}" x2="590" y2="${yS}" class="fx-haste" style="stroke-width:6"/>
        <text x="30" y="${yP - 50}" class="fx-txt-p fx-adm">vem do motor (pela embreagem)</text>
        <path d="M20 ${yP} H40" class="fx-fluxo-adm" marker-end="url(#s-cx)"/>
        <text x="44" y="${yP - 8}" class="fx-txt-p">primário</text>
        ${pares.map(([x, rp, rs, n]) => `
          <rect x="${x - 11}" y="${yP - rp}" width="22" height="${rp * 2}" rx="3" class="fx-peca"/>
          <rect x="${x - 11}" y="${yS - rs}" width="22" height="${rs * 2}" rx="3" class="fx-came"/>
          <text x="${x}" y="${yS + rs + 18}" class="fx-txt" text-anchor="middle">${n}</text>`).join("")}
        <rect x="145" y="${yS - 20}" width="20" height="40" rx="3" class="fx-peca-destaque"/><text x="155" y="${yS + 72}" class="fx-txt-p" text-anchor="middle">luva 1ª/2ª</text>
        <rect x="325" y="${yS - 20}" width="20" height="40" rx="3" class="fx-peca-destaque"/><text x="335" y="${yS + 72}" class="fx-txt-p" text-anchor="middle">luva 3ª/4ª</text>
        <rect x="505" y="${yS - 20}" width="20" height="40" rx="3" class="fx-peca-destaque"/><text x="515" y="${yS + 72}" class="fx-txt-p" text-anchor="middle">luva 5ª</text>
        <line x1="155" y1="${yS - 20}" x2="155" y2="${yS - 40}" class="fx-guia"/><line x1="335" y1="${yS - 20}" x2="335" y2="${yS - 40}" class="fx-guia"/>
        <rect x="575" y="${yS - 14}" width="20" height="28" rx="3" class="fx-peca"/><text x="585" y="${yS - 24}" class="fx-txt-p" text-anchor="middle">pinhão</text>
        ${engrenagem(585, 280, 40, 26, "fx-came fx-esc-preench")}
        <line x1="585" y1="${yS + 14}" x2="585" y2="240" class="fx-guia"/>
        <text x="520" y="318" class="fx-txt-p fx-esc" text-anchor="end">coroa + diferencial → rodas</text>
        <text x="${70 - 6}" y="${yS + 4}" class="fx-txt-p" text-anchor="end">secundário</text>`;
    })(), "Câmbio manual de dois eixos"), "Câmbio de dois eixos (como nos três carros da garagem). Cada marcha é um par de engrenagens sempre engrenado: uma presa ao eixo primário (cinza) e outra que gira solta no secundário (azul). As luvas (em destaque), presas ao secundário, deslizam e travam a engrenagem escolhida. O pinhão na ponta do secundário move a coroa do diferencial.")}
    <ul>
      <li><b>Eixo primário</b>: recebe o giro do motor pela embreagem. As engrenagens dele são fixas (fazem parte do eixo ou são prensadas).</li>
      <li><b>Eixo secundário</b>: sai para o diferencial. As engrenagens de marcha dele giram <b>soltas</b> (em rolamentos de agulha), sempre engrenadas com as do primário.</li>
      <li><b>Luvas de engate</b>: anéis presos ao secundário por estrias, que deslizam para um lado ou para o outro. Ao encostar numa engrenagem, os dentes da luva encaixam nos dentes laterais dela e a <b>prendem ao eixo</b>.</li>
      <li><b>Garfos</b>: movidos pela alavanca (por cabos ou varões), empurram as luvas.</li>
    </ul>
    <h3>Engatar uma marcha é prender uma engrenagem ao eixo</h3>
    <p>Esse é o ponto que mais surpreende: no câmbio manual moderno, <b>as engrenagens não entram e saem de contato</b>. Todos os pares estão
    sempre engrenados e girando. Em ponto morto, as engrenagens do secundário giram soltas e nada passa para as rodas. Ao engatar a 2ª, a luva
    prende a engrenagem da 2ª ao secundário; só esse par passa a transmitir força. As outras continuam girando à toa.</p>
    ${fig(svg("0 0 640 220", `${seta("s-lv")}
      ${[["ponto morto", 0, false], ["engatando a 2ª", 1, true]].map(([tit, i, eng]) => {
        const ox = i * 320;
        return `<rect x="${ox + 10}" y="10" width="300" height="200" rx="10" class="fx-caixa"/><text x="${ox + 160}" y="34" class="fx-txt" text-anchor="middle">${tit}</text>
          <line x1="${ox + 30}" y1="130" x2="${ox + 290}" y2="130" class="fx-haste" style="stroke-width:6"/>
          <rect x="${ox + 60}" y="80" width="40" height="100" rx="4" class="fx-came"/><text x="${ox + 80}" y="198" class="fx-txt-p" text-anchor="middle">engrenagem 1ª</text>
          <rect x="${ox + 220}" y="90" width="40" height="80" rx="4" class="fx-came"/><text x="${ox + 240}" y="198" class="fx-txt-p" text-anchor="middle">engrenagem 2ª</text>
          ${[0, 1, 2, 3].map((k) => `<rect x="${ox + 100}" y="${100 + k * 16}" width="10" height="9" class="fx-peca"/><rect x="${ox + 210}" y="${100 + k * 16}" width="10" height="9" class="fx-peca"/>`).join("")}
          <rect x="${ox + (eng ? 186 : 145)}" y="96" width="30" height="68" rx="4" class="fx-peca-destaque"/>
          <text x="${ox + (eng ? 201 : 160)}" y="${eng ? 88 : 88}" class="fx-txt-p" text-anchor="middle">luva</text>
          ${eng ? `<path d="M${ox + 150} 60 H${ox + 190}" class="fx-fluxo-adm" marker-end="url(#s-lv)"/><text x="${ox + 160}" y="54" class="fx-txt-p fx-adm" text-anchor="middle">garfo empurra</text>` : `<text x="${ox + 160}" y="60" class="fx-txt-p fx-mudo" text-anchor="middle">luva no meio: nada travado</text>`}`;
      }).join("")}
    `, "Luva de engate"), "Em ponto morto, a luva fica no meio, entre duas engrenagens que giram soltas no eixo. Para engatar, o garfo empurra a luva até os dentes dela encaixarem nos dentes laterais (dentes de engate) da engrenagem: a engrenagem fica presa ao eixo e passa a transmitir força.")}
    <h3>O sincronizador: por que a marcha entra sem arranhar</h3>
    <p>Na hora da troca, a luva gira com o eixo secundário (amarrado às rodas) e a engrenagem que vai ser engatada gira em outra velocidade
    (amarrada ao motor, pelo primário). Se os dentes se encontrassem assim, arranhariam: é o "rangido" de engatar errado. Entre a luva e a
    engrenagem existe um <b>anel sincronizador</b> de bronze ou com revestimento de atrito, com um cone por dentro.</p>
    ${fig(svg("0 0 640 210", (() => {
      const fase = (ox, tit, dist, txt1, txt2, ok) => `
        <rect x="${ox}" y="10" width="200" height="190" rx="10" class="fx-caixa"/><text x="${ox + 100}" y="32" class="fx-txt" text-anchor="middle">${tit}</text>
        <path d="M${ox + 130} 60 L${ox + 150} 70 V140 L${ox + 130} 150 Z" class="fx-came"/><text x="${ox + 150}" y="165" class="fx-txt-p" text-anchor="middle">engrenagem</text>
        <path d="M${ox + 128 - dist} 66 L${ox + 112 - dist} 74 V136 L${ox + 128 - dist} 144 Z" class="fx-peca-destaque"/>
        <rect x="${ox + 60 - dist * 1.5}" y="70" width="34" height="70" rx="4" class="fx-peca"/>
        <text x="${ox + 77 - dist * 1.5}" y="62" class="fx-txt-p" text-anchor="middle">luva</text>
        <text x="${ox + 100}" y="182" class="fx-txt-p ${ok ? "fx-adm" : ""}" text-anchor="middle">${txt1}</text>
        <text x="${ox + 100}" y="196" class="fx-txt-p" text-anchor="middle">${txt2}</text>`;
      return fase(10, "1. encosta", 18, "o anel encosta no cone", "da engrenagem") +
        fase(220, "2. iguala", 4, "o atrito freia ou acelera", "até a mesma rotação", false) +
        fase(430, "3. engata", -14, "os dentes passam pelo anel", "e travam: marcha engatada", true);
    })(), "Três fases do sincronizador"), "1) A luva empurra o anel sincronizador contra o cone da engrenagem. 2) O atrito do cone iguala as rotações; enquanto elas são diferentes, os dentes do anel bloqueiam a luva (por isso a alavanca \"segura\" um instante). 3) Rotações iguais, o bloqueio libera e a luva passa e trava a engrenagem.")}
    <ul>
      <li>Por isso a marcha <b>não entra</b> se você forçar rápido demais com o anel gasto, e "arranha" a 2ª ou a 3ª em carros rodados: o anel já não tem atrito para igualar as rotações a tempo.</li>
      <li>O <b>dupla debreagem</b> dos carros antigos (sem sincronizador) fazia à mão o papel do anel: acelerar em ponto morto para igualar as rotações antes de engatar.</li>
    </ul>
    <h3>A marcha à ré</h3>
    <p>Para inverter o sentido de giro, a ré usa uma <b>terceira engrenagem</b> (intermediária) entre o primário e o secundário. Em muitos câmbios
    ela tem dentes <b>retos</b> e entra deslizando, sem sincronizador: por isso a ré só deve ser engatada com o carro parado, e é ela que faz
    aquele zumbido característico. As marchas à frente usam dentes <b>helicoidais</b> (inclinados), mais silenciosos.</p>
    ${fig(svg("0 0 640 200", `${seta("s-re")}
      ${engrenagem(170, 100, 50, 14, "fx-came")}
      ${engrenagem(275, 60, 30, 9, "fx-peca-destaque", 0.2)}
      ${engrenagem(380, 100, 60, 17, "fx-came fx-esc-preench", 0.1)}
      <text x="170" y="180" class="fx-txt-p" text-anchor="middle">primário</text><text x="275" y="18" class="fx-txt-p" text-anchor="middle">intermediária da ré</text><text x="380" y="186" class="fx-txt-p" text-anchor="middle">secundário</text>
      <path d="M140 40 A60 60 0 0 1 200 40" class="fx-fluxo-adm" marker-end="url(#s-re)"/>
      <path d="M350 30 A70 70 0 0 1 410 30" class="fx-fluxo-esc" marker-end="url(#s-re)"/>
      <text x="470" y="90" class="fx-txt-p">com 2 engrenagens: inverte</text><text x="470" y="108" class="fx-txt-p">com 3: volta ao mesmo sentido</text><text x="470" y="126" class="fx-txt-p fx-esc">= o carro anda para trás</text>
    `, "Engrenagem intermediária da ré"), "Cada engrenagem que entra no caminho inverte o sentido de giro. Nas marchas à frente há dois estágios até a roda; a ré acrescenta a intermediária, e o sentido final se inverte.")}
    <h3>A embreagem e o diferencial</h3>
    <ul>
      <li><b>Embreagem</b>: um disco de atrito, apertado pelo platô contra o volante do motor. Pisando no pedal, o rolamento de embreagem alivia o platô e o disco solta: o primário para de receber o giro e a troca pode ser feita sem carga. Soltando devagar, o disco patina de forma controlada e o carro sai sem morrer.</li>
      <li><b>Diferencial</b>: nas curvas, a roda de fora percorre um caminho maior que a de dentro. As engrenagens satélites dentro da caixa do diferencial deixam uma roda girar mais rápido que a outra, sem arrastar pneu. O preço: se uma roda perde aderência (lama, elevação), ela leva quase todo o giro.</li>
    </ul>
    ${nota(`<b>Cuidados que conversam com esse mecanismo:</b> não descansar a mão na alavanca (o peso empurra o garfo contra a luva e gasta os dois), pisar a embreagem até o fim antes de trocar, não forçar a marcha (dar tempo ao sincronizador), engatar a ré só parado e não segurar o carro na subida com a embreagem patinando.`, "azul")}`;

  // ---------------------------------------------------------------- 3. escalonamento
  const escalonamento = `
    <p>O <b>escalonamento</b> é como as relações se distribuem entre a 1ª e a última. Ele decide quanto a rotação cai em cada troca e onde o
    motor "pousa" depois dela. Um câmbio de marchas próximas (close ratio) mantém o motor na faixa forte; um de marchas espaçadas deixa a última
    bem longa para a estrada.</p>
    ${formula(`rpm depois da troca = rpm antes × <span class="frac"><span>relação da marcha nova</span><span>relação da marcha atual</span></span>`, `A velocidade não muda no instante da troca; muda a relação, e a rotação acompanha.`)}
    <h3>O caso clássico: câmbio PV × PS da Volkswagen</h3>
    <table class="est-tabela"><thead><tr><th>Marcha</th><th>PV (Gol GTS, Passat Pointer)</th><th>PS (Santana, Gol GT até 1986)</th></tr></thead><tbody>
      <tr><td>1ª</td><td>3,45</td><td>3,45</td></tr><tr><td>2ª</td><td>1,94</td><td>1,79</td></tr><tr><td>3ª</td><td>1,29</td><td>1,13</td></tr>
      <tr><td>4ª</td><td>0,97</td><td>0,83</td></tr><tr><td>5ª</td><td>0,80</td><td>0,68</td></tr><tr><td>Ré</td><td>3,17</td><td>3,17</td></tr>
      <tr><td>Diferencial</td><td>4,11</td><td>4,11</td></tr>
    </tbody></table>
    <p>Mesma 1ª, mesma ré, mesmo diferencial. Da 2ª em diante, o PS é mais longo. O PV é o câmbio "esportivo" dos VW de motor longitudinal: o
    Gol GTi usou as mesmas relações (código PVB), e o Santana 2.0 a partir de 1991 também (PVD), mas com diferencial 3,89 para rodar mais baixo
    na estrada. Havia ainda o PX, intermediário, com as três primeiras do PV e 4ª e 5ª mais longas.</p>
    ${fig(svg("0 0 640 284", (() => {
      const rel = { PV: [3.45, 1.94, 1.29, 0.97, 0.80], PS: [3.45, 1.79, 1.13, 0.83, 0.68] }, corte = 6500, dif = 4.11, circ = 1.80;
      const vkm = (r, rpm) => rpm / (r * dif) * circ * 0.06;
      const x = (v) => 50 + v / 260 * 560, y = (rpm) => 240 - rpm / 7000 * 200;
      const serra = (lista, cl) => { let d = "", rpm = 0; lista.forEach((r, i) => { const v0 = i === 0 ? 0 : vkm(r, rpm); const rpm0 = i === 0 ? 0 : rpm; d += `${i === 0 ? "M" : "L"}${x(v0).toFixed(1)} ${y(rpm0).toFixed(1)} L${x(vkm(r, corte)).toFixed(1)} ${y(corte).toFixed(1)} `; rpm = corte * (lista[i + 1] || r) / r; }); return `<path d="${d}" class="${cl}"/>`; };
      return `<line x1="50" y1="240" x2="610" y2="240" class="fx-eixo"/><line x1="50" y1="240" x2="50" y2="30" class="fx-eixo"/>
        <text x="56" y="28" class="fx-txt-p">rpm</text><text x="610" y="276" class="fx-txt-p" text-anchor="end">velocidade (km/h) →</text>
        ${[50, 100, 150, 200, 250].map((v) => `<text x="${x(v)}" y="256" class="fx-txt-p fx-mudo" text-anchor="middle">${v}</text>`).join("")}
        ${[2000, 4000, 6000].map((r) => `<text x="44" y="${y(r) + 4}" class="fx-txt-p fx-mudo" text-anchor="end">${r / 1000}k</text>`).join("")}
        <line x1="50" y1="${y(corte)}" x2="610" y2="${y(corte)}" class="fx-guia"/><text x="606" y="${y(corte) - 6}" class="fx-txt-p fx-mudo" text-anchor="end">troca a 6.500 rpm</text>
        ${serra(rel.PS, "fx-curva-ref")}${serra(rel.PV, "fx-curva-adm")}
        <rect x="380" y="180" width="14" height="3" class="fx-legenda-adm"/><text x="400" y="185" class="fx-txt-p">PV: cai menos a cada troca</text>
        <rect x="380" y="200" width="14" height="3" class="fx-legenda-ref"/><text x="400" y="205" class="fx-txt-p">PS: marchas mais longas</text>`;
    })(), "Serrote de marchas PV e PS"), "O \"serrote\" de cada câmbio trocando sempre a 6.500 rpm (pneu de circunferência 1,80 m, ilustrativo). No PV, a rotação cai menos em cada troca e o motor fica mais tempo perto da potência máxima; no PS, cada marcha vai mais longe e a rotação despenca mais.")}
    ${exemplo("quanto a rotação cai da 1ª para a 2ª", `<p>Trocando a <b>6.500 rpm</b>:</p>
      <ul><li>PV: 6.500 × 1,94 / 3,45 = <b>3.655 rpm</b></li><li>PS: 6.500 × 1,79 / 3,45 = <b>3.372 rpm</b>, quase 300 rpm mais baixo</li></ul>
      <p>Num motor que tem a potência entre 4.000 e 6.000 rpm, cair em 3.372 é sair da faixa boa. Na 5ª, a 100 km/h, o PS deixa o motor uns 15% mais baixo: mais silêncio e menos consumo na estrada. É o cobertor curto, de novo.</p>`)}
    ${nota(`<b>Regra do bolso:</b> num câmbio bem escalonado, as quedas de rotação diminuem conforme as marchas sobem (o PV cai 44% da 1ª para a 2ª, 34% da 2ª para a 3ª, 25% e 18% nas seguintes). Em velocidade alta o arrasto do ar cresce, e o motor precisa ficar mais perto da potência máxima.`, "")}`;

  // ---------------------------------------------------------------- 4. velocidade pelo conta-giros
  const velocidade = `
    <p>Muitos carros de corrida antigos nem tinham velocímetro: o piloto sabia a velocidade pela rotação e pela marcha. Não há mágica: a roda é o
    motor visto através do câmbio e do diferencial. Conhecendo as relações e o tamanho do pneu, cada marcha tem uma <b>velocidade por 1.000 rpm</b>
    fixa, e é exatamente essa conta que o velocímetro eletrônico faz.</p>
    <h3>Passo 1: o tamanho do pneu</h3>
    ${fig(svg("0 0 640 230", `${seta("s-pn")}
      <circle cx="160" cy="115" r="100" class="fx-peca"/><circle cx="160" cy="115" r="64" class="fx-caixa"/><circle cx="160" cy="115" r="10" class="fx-pivo"/>
      <line x1="160" y1="51" x2="160" y2="15" class="fx-cota" marker-start="url(#s-pn)" marker-end="url(#s-pn)"/><text x="170" y="38" class="fx-txt-p">flanco</text>
      <line x1="96" y1="115" x2="224" y2="115" class="fx-cota" marker-start="url(#s-pn)" marker-end="url(#s-pn)"/><text x="160" y="108" class="fx-txt-p" text-anchor="middle">aro</text>
      <rect x="300" y="40" width="320" height="150" rx="8" class="fx-caixa"/>
      <text x="316" y="66" class="fx-txt">195 / 55 R15 (pneu do Golf)</text>
      <text x="316" y="92" class="fx-txt-p">195 = largura (mm)</text>
      <text x="316" y="112" class="fx-txt-p">55 = altura do flanco, em % da largura → 107 mm</text>
      <text x="316" y="132" class="fx-txt-p">R15 = aro de 15 polegadas → 381 mm</text>
      <text x="316" y="158" class="fx-txt-p fx-adm">diâmetro = 381 + 2 × 107 = 595 mm</text>
      <text x="316" y="178" class="fx-txt-p fx-adm">volta = π × 0,595 = 1,87 m</text>
    `, "Como ler a medida do pneu"), "O diâmetro do pneu é o aro mais dois flancos (o de cima e o de baixo). A cada volta, a roda anda o comprimento da circunferência.")}
    ${formula(`diâmetro (mm) = aro × 25,4 + 2 × largura × <span class="frac"><span>perfil</span><span>100</span></span> &nbsp;·&nbsp; circunferência = π × diâmetro`, `Na prática o pneu carregado amassa um pouco e a volta real é 2–3% menor que a calculada.`)}
    <h3>Passo 2: a velocidade por 1.000 rpm</h3>
    ${formula(`V (km/h) = <span class="frac"><span>rpm</span><span>relação da marcha × relação do diferencial</span></span> × circunferência (m) × 0,06`, `O 0,06 converte metros por minuto em km/h (× 60 min ÷ 1.000 m).`)}
    ${exemplo("um carro com pneu 185/60 R15", `<p>Diâmetro = 381 + 2 × 111 = 603 mm; volta = <b>1,893 m</b>. Relações: 1ª 3,58 · 2ª 1,93 · 3ª 1,41 · 4ª 1,11 · 5ª 0,88; diferencial 4,25.</p>
      <table class="est-tabela"><thead><tr><th>Marcha</th><th>Relação total</th><th>V/1.000 rpm</th><th>a 5.000 rpm</th></tr></thead><tbody>
        <tr><td>1ª</td><td>15,2</td><td>7,5 km/h</td><td>37 km/h</td></tr><tr><td>2ª</td><td>8,2</td><td>13,8 km/h</td><td>69 km/h</td></tr>
        <tr><td>3ª</td><td>6,0</td><td>19,0 km/h</td><td>95 km/h</td></tr><tr><td>4ª</td><td>4,7</td><td>24,1 km/h</td><td>120 km/h</td></tr>
        <tr><td>5ª</td><td>3,7</td><td>30,4 km/h</td><td>152 km/h</td></tr></tbody></table>
      <p>Conta da 1ª: 1.000 / (3,58 × 4,25) = 65,7 voltas da roda por minuto × 1,893 m = 124 m/min × 0,06 = <b>7,46 km/h</b>. Decorando a V/1.000 de cada marcha, é só multiplicar: 5ª a 3.000 rpm = 30,4 × 3 ≈ 91 km/h.</p>`)}
    ${exemplo("trocar o pneu muda o velocímetro", `<p>No Golf, trocando o 195/55 R15 (595 mm) por um 195/50 R15 (576 mm), a roda fica <b>3,3% menor</b>. O velocímetro continua contando voltas como se fosse o pneu original: marcando 100 km/h, o carro estaria a uns <b>97 km/h</b>, e o hodômetro também passa a contar 3% a mais. Pneu maior faz o contrário (o velocímetro mostra menos que a velocidade real, e aí cuidado com radar).</p>`)}
    ${nota(`<b>Para os seus carros:</b> as relações de cada câmbio estão no manual de serviço; com elas e o pneu (o do Golf está na ficha: 195/55 R15) dá para montar a tabela de V/1.000 rpm de cada carro. Ela também serve para conferir o OBD2: rotação e velocidade lidas juntas dizem em que marcha o carro está.`, "azul")}`;

  // ---------------------------------------------------------------- 5. óleo de câmbio
  const oleo = `
    <p>"Óleo vitalício" não é especificação técnica: é um termo comercial que quer dizer que, <b>nas condições previstas pelo fabricante</b>, a
    troca não está no plano de revisões. Não quer dizer que o óleo dura para sempre. O próprio fabricante da transmissão às vezes recomenda
    o contrário: a ZF diz que o 8HP sai de fábrica com óleo "vitalício", mas indica a troca por volta de 150.000 km, antes em uso pesado ou
    quando não se conhece o histórico.</p>
    <h3>Por que o óleo de câmbio envelhece mesmo num sistema fechado</h3>
    <ul>
      <li><b>Calor</b>: atrito das engrenagens e, nos automáticos, o deslizamento controlado das embreagens e do conversor. Quanto mais quente e por mais tempo, mais rápido ele oxida.</li>
      <li><b>Cisalhamento</b>: os dentes das engrenagens "cortam" o filme de óleo milhões de vezes; a viscosidade cai e os aditivos se gastam.</li>
      <li><b>Contaminação interna</b>: partículas do desgaste de engrenagens, rolamentos, sincronizadores e materiais de atrito. Não entra fuligem como no motor, mas o próprio câmbio suja o óleo.</li>
    </ul>
    <table class="est-tabela"><thead><tr><th>Tipo de câmbio</th><th>O que o fluido faz</th></tr></thead><tbody>
      <tr><td><b>Manual</b> (os três da garagem)</td><td>Lubrifica engrenagens e rolamentos e dá o atrito certo para os sincronizadores igualarem as rotações</td></tr>
      <tr><td><b>Automático convencional</b></td><td>Lubrifica, é o meio hidráulico que aciona as embreagens e transmite força no conversor de torque, e leva o calor embora</td></tr>
      <tr><td><b>CVT</b></td><td>Lubrifica e garante o atrito entre a correia (ou corrente) e as polias</td></tr>
      <tr><td><b>Dupla embreagem banhada</b></td><td>Lubrifica e participa do controle das embreagens</td></tr>
    </tbody></table>
    ${nota(`<b>Fluidos não são intercambiáveis:</b> parecem iguais no frasco, mas cada câmbio foi calibrado para uma viscosidade e um coeficiente de atrito. Num manual, óleo errado pode deixar a marcha dura ou arranhando (o sincronizador depende do atrito do óleo); num automático, trancos e patinação.`, "amarelo")}
    <h3>Troca parcial, completa ou "na máquina"</h3>
    <table class="est-tabela"><thead><tr><th>Serviço</th><th>O que é</th><th>Atenção</th></tr></thead><tbody>
      <tr><td><b>Parcial</b></td><td>Drena pelo bujão ou pelo cárter, troca filtro e vedações, completa o nível</td><td>Parte do óleo fica no conversor, no corpo de válvulas e no radiador. Em várias transmissões é exatamente o procedimento do fabricante</td></tr>
      <tr><td><b>Completa</b></td><td>Duas ou mais trocas parciais seguidas, ou equipamento nas linhas</td><td>O óleo novo se mistura com o velho: "completa" não é 100%</td></tr>
      <tr><td><b>Na máquina</b></td><td>O fluxo da própria transmissão expulsa o óleo velho enquanto entra o novo</td><td>O nome cobre qualquer coisa, inclusive "lavagens" com produtos químicos que o fabricante proíbe. Pergunte o procedimento</td></tr>
    </tbody></table>
    <p>Nos automáticos, o nível costuma ser conferido com o motor ligado, depois de passar pelas marchas e numa faixa estreita de temperatura
    (no ZF 8HP, até 40 °C). Óleo a mais ou a menos é defeito.</p>
    <h3>Troca ou não troca?</h3>
    <ul>
      <li><b>Câmbio sem sintomas, histórico desconhecido</b> (carro usado sem notas): troca preventiva com o fluido e o procedimento certos é sensato.</li>
      <li><b>Câmbio já com defeito</b> (trancos, patinação, ruído): primeiro o diagnóstico, depois a troca. O óleo novo não conserta embreagem gasta, solenoide ou bomba. A lenda "não troque o óleo de câmbio velho" nasce daí: a troca foi o último serviço antes de um defeito que já existia.</li>
      <li><b>Sinais de dano interno</b>: cheiro forte de queimado, limalha ou pedaços metálicos no óleo ou no ímã do bujão. Cor escura sozinha não diz muito.</li>
    </ul>
    ${nota(`<b>Nos seus carros:</b> Golf, Astra e Focus têm câmbio manual. Nesses, a troca é simples (dreno e enchimento pelo bujão de nível) e barata. Com carros de 1997, 2002–2004 e 2016–2019 de histórico incompleto, vale conferir nas notas do Histórico de manutenções se o óleo de câmbio já foi trocado e, se não, fazer uma troca com o óleo especificado no manual de cada um.`, "azul")}`;

  Estudos.registrarGrupo("cambio", { id: "marchas", nome: "Como as marchas funcionam", icone: "e:cambio", topicos: [
    t("relacoes", "Engrenagens e relação de marcha", "e:engrenagem", "Por que o carro precisa de marchas: rotação × força, marcha curta e longa, relação total.", relacoes),
    t("caixa-manual", "Por dentro do câmbio manual", "e:cambio", "Eixos, luvas, garfos, sincronizador, ré, embreagem e diferencial.", caixa),
    t("escalonamento", "Escalonamento: o câmbio PV da VW", "e:escalonamento", "Quanto a rotação cai em cada troca e por que isso muda o carro.", escalonamento),
    t("velocidade-rpm", "Velocidade pelo conta-giros", "e:velocimetro", "Pneu, relações e a velocidade por 1.000 rpm de cada marcha.", velocidade),
  ] });
  Estudos.registrarGrupo("cambio", { id: "manutencao-cambio", nome: "Óleo e manutenção", icone: "e:oleo-cambio", topicos: [
    t("oleo-cambio", "Existe óleo de câmbio vitalício?", "e:oleo-cambio", "O que \"vitalício\" quer dizer, por que o óleo envelhece e como trocar.", oleo),
  ] });
})();

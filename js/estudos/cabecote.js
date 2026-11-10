/* Estudos · Motor · Cabeçote e válvulas (lote 2 das matérias). Escrito a partir das matérias técnicas da pasta materias/
   (FlatOut!: explicando o cabeçote DOHC/OHC/OHV, fluxo cruzado, comando variável, desmodrômico, cinco e seis válvulas,
   comando 49G da VW), reorganizado no estilo dos Estudos. Os tópicos entram no grupo "Cabeçote e válvulas" que já existe. */
(() => {
  const { fig, formula, exemplo, nota, svg, seta, t } = Estudos.blocos;

  // ---------------------------------------------------------------- 1. câmara e número de válvulas
  const camara = `
    <p>O cabeçote decide duas coisas que costumam ser confundidas: o <b>formato da câmara de combustão</b> (onde ficam as válvulas e a
    vela) e o <b>acionamento</b> das válvulas (OHV, SOHC, DOHC). Uma não obriga a outra. Já existiram câmaras hemisféricas com comando no
    bloco (os Chrysler Hemi), quatro válvulas com um comando só e até um duplo comando acionando válvulas paralelas. Este tópico é sobre
    a câmara; o acionamento está em <a href="#/estudos/motor/comando">Comando de válvulas</a>.</p>
    <h3>Da "cabeça chata" à câmara telhado</h3>
    ${fig(svg("0 0 640 230", `
      <g><rect x="20" y="20" width="190" height="190" rx="10" class="fx-caixa"/><text x="115" y="42" class="fx-txt" text-anchor="middle">válvulas laterais</text>
        <rect x="40" y="110" width="70" height="80" class="fx-cilindro"/><rect x="44" y="140" width="62" height="40" rx="3" class="fx-peca"/>
        <path d="M36 110 V80 H190 V110 H120" class="fx-cilindro-aberto"/>
        <line x1="155" y1="112" x2="155" y2="180" class="fx-haste"/><path d="M137 112 H173 L165 104 H145 Z" class="fx-peca-destaque"/>
        <text x="115" y="204" class="fx-txt-p" text-anchor="middle">válvula no bloco, câmara comprida</text></g>
      <g><rect x="225" y="20" width="190" height="190" rx="10" class="fx-caixa"/><text x="320" y="42" class="fx-txt" text-anchor="middle">hemisférica</text>
        <rect x="275" y="120" width="90" height="70" class="fx-cilindro"/><rect x="279" y="150" width="82" height="34" rx="3" class="fx-peca"/>
        <path d="M275 120 A45 45 0 0 1 365 120" class="fx-cilindro-aberto"/>
        <line x1="290" y1="100" x2="258" y2="60" class="fx-haste"/><line x1="350" y1="100" x2="382" y2="60" class="fx-haste"/>
        <circle cx="320" cy="76" r="5" class="fx-vela"/>
        <text x="320" y="204" class="fx-txt-p" text-anchor="middle">válvulas bem abertas, câmara alta</text></g>
      <g><rect x="430" y="20" width="190" height="190" rx="10" class="fx-caixa"/><text x="525" y="42" class="fx-txt" text-anchor="middle">telhado (pentroof)</text>
        <rect x="480" y="120" width="90" height="70" class="fx-cilindro"/><rect x="484" y="146" width="82" height="38" rx="3" class="fx-peca"/>
        <path d="M480 120 L525 102 L570 120" class="fx-cilindro-aberto"/>
        <line x1="500" y1="110" x2="486" y2="66" class="fx-haste"/><line x1="550" y1="110" x2="564" y2="66" class="fx-haste"/>
        <line x1="525" y1="102" x2="525" y2="70" class="fx-haste"/><circle cx="525" cy="104" r="4" class="fx-vela"/>
        <text x="525" y="204" class="fx-txt-p" text-anchor="middle">4 válvulas, vela no centro</text></g>
    `, "Evolução da câmara de combustão"), "A câmara de válvulas laterais é baixa e simples, mas comprida: não aceita taxa de compressão alta. A hemisférica permite válvulas grandes, mas o volume é alto. A câmara em telhado com quatro válvulas fecha o ângulo, fica compacta e deixa o centro livre para a vela.")}
    <p>Até a Segunda Guerra, a maioria dos motores de rua tinha as válvulas <b>no bloco</b>, ao lado do pistão (o Ford V8 de 1932 é o exemplo
    clássico). Era compacto, barato e aceitava válvulas enormes, mas a câmara ficava comprida e com muita área: a <b>taxa de compressão</b>
    não podia subir. Enquanto a gasolina era ruim, isso não fazia falta. Quando os combustíveis melhoraram (o chumbo tetraetila e, depois,
    as gasolinas de octanagem alta), a taxa passou a valer potência e economia, e as válvulas subiram para o cabeçote, dentro da área do
    cilindro.</p>
    <h3>O ângulo entre as válvulas</h3>
    <p>Com duas válvulas paralelas dentro do diâmetro do cilindro, cada uma fica com menos da metade do diâmetro. Inclinando as válvulas uma
    contra a outra, a superfície onde elas assentam vira um "telhado", que é mais comprido que o diâmetro; dá para usar válvulas maiores.
    Por isso os primeiros cabeçotes de válvulas opostas tinham ângulos bem abertos. O preço é o volume: quanto mais aberto o ângulo, mais alta
    a câmara e mais "cabeçudo" o pistão precisa ser para manter a taxa.</p>
    ${formula(`comprimento de cada água do telhado = <span class="frac"><span>D / 2</span><span>cos (ângulo de cada válvula)</span></span>`, `<b>D</b> = diâmetro do cilindro. Cada válvula fica inclinada a partir da vertical; com 45° de cada lado (90° entre elas), cada água do telhado tem D/2 ÷ cos 45° = <b>0,707 × D</b>.`)}
    ${exemplo("cilindro de 100 mm", `<p>Válvulas paralelas: cada uma tem menos de <b>50 mm</b>. Com 90° entre elas, cada lado do telhado mede 50 / 0,707 = <b>70,7 mm</b>, e a válvula pode crescer na mesma proporção.
      Fechando o ângulo para uns 25° (o normal hoje), o telhado quase não cresce, mas com <b>quatro</b> válvulas a área total de passagem continua maior e a câmara fica baixa.</p>`)}
    <h3>Quantas válvulas cabem</h3>
    <p>Quatro válvulas menores ocupam mais da área do cilindro que duas grandes, e ainda sobra o centro para a vela, onde a chama percorre a
    menor distância até as paredes (ver <a href="#/estudos/motor/chama">Deflagração da chama</a>). A conta de quanto da área do cilindro dá
    para cobrir com válvulas (círculos dentro de um círculo) mostra por que a corrida parou em quatro:</p>
    <table class="est-tabela"><thead><tr><th>Válvulas por cilindro</th><th>Área ocupada</th><th>Quem usou</th></tr></thead><tbody>
      <tr><td>2</td><td>50%</td><td>Astra 2.0 8V, Golf AP 1.8, a maioria dos motores até os anos 1990</td></tr>
      <tr><td>3</td><td>64%</td><td>Maserati Biturbo (2 de admissão, 1 de escape)</td></tr>
      <tr><td><b>4</b></td><td><b>68%</b></td><td>Focus Sigma 16V e quase todo motor atual</td></tr>
      <tr><td>5</td><td>68%</td><td>Yamaha FZ750 (1984), Ferrari F355, VW 1.8 20V, Bugatti EB110</td></tr>
      <tr><td>6</td><td>66%</td><td>Maserati 6.36 (protótipo, nunca produzido)</td></tr>
      <tr><td>7 / 8</td><td>64% / 61%</td><td>Só em estudo</td></tr>
    </tbody></table>
    <p>A <b>quinta válvula</b> (três de admissão, duas de escape) não aumenta a área, mas deixa cada válvula menor e mais leve, o que ajuda a
    girar alto sem <a href="#/estudos/motor/flutuacao">flutuar</a>. A Yamaha falava em 10% mais potência; a Ferrari chegou a 109 cv/litro
    aspirado no F355. Na prática o ganho era mais teórico que real, e o custo (mais peças, comando mais complicado, câmara mais difícil de
    deixar compacta) fez todos voltarem às quatro válvulas por volta de 2010. A Maserati chegou a anunciar um V6 2.0 de <b>36 válvulas</b>
    (três balancins num came só), que ficou no protótipo.</p>
    ${nota(`<b>Nos seus carros:</b> o Astra e o Golf têm câmara de duas válvulas por cilindro com um comando (8V); o Focus tem câmara em telhado com quatro válvulas, vela central e dois comandos (16V). É uma das razões de o 1.6 do Focus render mais por litro (≈ 84 cv/l) que o 2.0 do Astra (≈ 58 cv/l).`, "azul")}`;

  // ---------------------------------------------------------------- 2. fluxo cruzado
  const fluxo = `
    <p>Num cabeçote de <b>fluxo cruzado</b> (crossflow), a admissão entra por um lado e o escape sai pelo outro. No de <b>fluxo unilateral</b>
    (reverse flow), os dois coletores ficam do mesmo lado. O unilateral não é simplesmente "pior": ele dominou décadas porque é barato e
    combina com carburador e rotações baixas. O fluxo cruzado vence quando se quer potência e giro.</p>
    ${fig(svg("0 0 640 250", `${seta("s-fc-a", "fx-seta-adm")}${seta("s-fc-e", "fx-seta-esc")}
      <g><rect x="20" y="20" width="290" height="210" rx="10" class="fx-caixa"/><text x="165" y="42" class="fx-txt" text-anchor="middle">unilateral (reverse flow)</text>
        <rect x="110" y="70" width="110" height="130" class="fx-cilindro"/>
        <path d="M120 80 C 170 70, 210 110, 200 150 C 190 185, 140 185, 130 150" class="fx-redemoinho"/>
        <path d="M40 95 H108" class="fx-fluxo-adm" marker-end="url(#s-fc-a)"/><text x="40" y="86" class="fx-txt-p fx-adm">admissão</text>
        <path d="M108 160 H40" class="fx-fluxo-esc" marker-end="url(#s-fc-e)"/><text x="40" y="180" class="fx-txt-p fx-esc">escape</text>
        <rect x="60" y="112" width="40" height="26" rx="3" class="fx-faixa"/><text x="80" y="214" class="fx-txt-p" text-anchor="middle">coletores colados: o escape esquenta a admissão</text></g>
      <g><rect x="330" y="20" width="290" height="210" rx="10" class="fx-caixa"/><text x="475" y="42" class="fx-txt" text-anchor="middle">fluxo cruzado (crossflow)</text>
        <rect x="420" y="70" width="110" height="130" class="fx-cilindro"/>
        <path d="M350 100 H418" class="fx-fluxo-adm" marker-end="url(#s-fc-a)"/><text x="350" y="90" class="fx-txt-p fx-adm">admissão (lado frio)</text>
        <path d="M532 100 H600" class="fx-fluxo-esc" marker-end="url(#s-fc-e)"/><text x="600" y="90" class="fx-txt-p fx-esc" text-anchor="end">escape (lado quente)</text>
        <path d="M430 110 C 470 130, 490 130, 520 110" class="fx-redemoinho"/>
        <text x="475" y="214" class="fx-txt-p" text-anchor="middle">dutos retos, válvulas opostas, lados separados</text></g>
    `, "Fluxo unilateral e fluxo cruzado"), "No unilateral, a mistura entra e os gases saem pelo mesmo lado e fazem um laço dentro do cilindro; os coletores ficam lado a lado. No fluxo cruzado, a mistura atravessa a câmara e cada coletor tem um lado do motor só para ele.")}
    <h3>O que o unilateral tem de bom</h3>
    <ul>
      <li>A mistura faz um <b>laço</b> no cilindro e sai pelo mesmo lado: esse movimento ajuda a expulsar os gases queimados e a misturar o combustível que veio do carburador.</li>
      <li>Combina com carburador (montagem simples, rotações baixas).</li>
      <li>Em turbo <b>sem intercooler</b>, a saída do compressor fica do lado da admissão, com tubulação curtíssima: enche rápido.</li>
    </ul>
    <h3>Onde ele trava</h3>
    <ul>
      <li><b>Falta de espaço</b>: dutos, válvulas e coletores disputam o mesmo lado do cabeçote; não dá para alargar dutos nem aumentar válvulas.</li>
      <li><b>Calor</b>: o coletor de escape aquece a admissão. Ar mais quente é menos denso (menos massa por ciclo) e o cabeçote quente aumenta a tendência à <a href="#/estudos/motor/detonacao">detonação</a>, o que limita a taxa de compressão.</li>
    </ul>
    ${formula(`massa de ar ∝ <span class="frac"><span>p</span><span>T</span></span> &nbsp;·&nbsp; perda ≈ <span class="frac"><span>T<sub>quente</sub> − T<sub>frio</sub></span><span>T<sub>quente</sub></span></span>`, `Para a mesma pressão, a densidade do ar cai na proporção da temperatura absoluta (kelvin).`)}
    ${exemplo("o custo do coletor quente", `<p>Se o ar chega às válvulas a <b>35 °C</b> (308 K) num fluxo cruzado e a <b>60 °C</b> (333 K) num unilateral com o escape colado,
      a massa de ar por ciclo cai (333 − 308) / 333 ≈ <b>7,5%</b>. Num motor de 100 cv, são uns 7 cv perdidos antes de qualquer outra diferença, e com mais risco de detonação.</p>`)}
    <h3>Por que o fluxo cruzado respira melhor</h3>
    <ol>
      <li><b>Válvulas maiores</b>: opostas, cada uma ocupa um lado da câmara.</li>
      <li><b>Ângulo das válvulas</b>: medido a partir da vertical do bloco. Um ângulo pequeno (mas não zero) deixa os dutos mais retos e largos e dá mais vazão sem precisar de mais levante.</li>
      <li><b>Cruzamento ajudando</b>: no instante em que as duas válvulas estão abertas, os gases que saem por um lado puxam a mistura que entra pelo outro (efeito de varredura, ver <a href="#/estudos/motor/cruzamento">Cruzamento de válvulas</a>).</li>
    </ol>
    ${nota(`<b>Nos seus carros:</b> os três motores da garagem (Família II do Astra, AP do Golf e Sigma do Focus) são de fluxo cruzado. O unilateral sobreviveu no Brasil até o começo dos anos 2000 em motores como o Ford CHT (Escort, Gol 1000 de motor AE).`, "azul")}`;

  // ---------------------------------------------------------------- 3. comando variável
  const variavel = `
    <p>Um comando fixo é um meio-termo. Duração longa e muito cruzamento enchem bem o cilindro em alta rotação, quando a coluna de ar tem
    inércia para continuar entrando depois do PMI; em baixa, a mesma válvula aberta por muito tempo devolve mistura para o coletor, e o motor
    fica "preguiçoso". Era o comportamento típico dos 16V dos anos 1990: acordavam no meio do conta-giros. O <b>comando variável</b> estica o
    cobertor: um comportamento em baixa, outro em alta.</p>
    <h3>Duas famílias</h3>
    <table class="est-tabela"><thead><tr><th></th><th>Variação de fase</th><th>Variação de perfil (levante e duração)</th></tr></thead><tbody>
      <tr><td>O que muda</td><td><b>Quando</b> a válvula abre e fecha (o perfil é o mesmo)</td><td><b>Quanto</b> e <b>por quanto tempo</b> abre</td></tr>
      <tr><td>Como</td><td>Um rotor na polia, movido por óleo sob pressão, gira o comando em relação à correia (≈ 40–60° de virabrequim)</td><td>Troca de came: pino hidráulico que trava um balancim de came bravo (VTEC), comando que desliza no eixo, ou válvula hidráulica eletrônica (MultiAir)</td></tr>
      <tr><td>Exemplos</td><td>Toyota VVT-i, Honda VTC, BMW VANOS, <b>Ford Ti-VCT</b></td><td>Honda VTEC, Audi Valvelift, Fiat MultiAir, BMW Valvetronic</td></tr>
      <tr><td>Controle</td><td colspan="2">Central com sensores de posição do comando e do virabrequim, em malha fechada: compara o ângulo real com o desejado e corrige o atuador o tempo todo (por isso os códigos de "comando fora de fase" na injeção).</td></tr>
    </tbody></table>
    ${fig(svg("0 0 640 260", `
      <line x1="40" y1="210" x2="610" y2="210" class="fx-eixo"/><line x1="40" y1="210" x2="40" y2="30" class="fx-eixo"/>
      <text x="46" y="26" class="fx-txt-p">levante</text><text x="610" y="232" class="fx-txt-p" text-anchor="end">ângulo do virabrequim →</text>
      <line x1="300" y1="30" x2="300" y2="216" class="fx-guia"/><text x="300" y="250" class="fx-txt-p" text-anchor="middle">PMS (cruzamento)</text>
      <path d="M90 210 C150 210 170 70 220 70 C270 70 290 210 350 210" class="fx-curva-esc"/>
      <path d="M260 210 C320 210 340 70 390 70 C440 70 460 210 520 210" class="fx-curva-ref"/>
      <path d="M230 210 C290 210 310 70 360 70 C410 70 430 210 490 210" class="fx-curva-adm"/>
      <path d="M395 56 H355" class="fx-tracejado"/><text x="400" y="52" class="fx-txt-p fx-adm">admissão adiantada</text>
      <rect x="440" y="110" width="14" height="3" class="fx-legenda-esc"/><text x="460" y="115" class="fx-txt-p">escape</text>
      <rect x="440" y="130" width="14" height="3" class="fx-legenda-ref"/><text x="460" y="135" class="fx-txt-p">admissão na fase original</text>
      <rect x="440" y="150" width="14" height="3" class="fx-legenda-adm"/><text x="460" y="155" class="fx-txt-p">admissão adiantada pelo variador</text>
    `, "Variação de fase do comando de admissão"), "Na variação de fase, a curva de levante inteira anda para a esquerda (adianta) ou para a direita (atrasa). Adiantar a admissão aumenta o cruzamento com o escape e fecha a válvula mais cedo depois do PMI.")}
    <h3>Para que lado mexer</h3>
    <ul>
      <li><b>Fechar a admissão mais cedo</b> (adiantar): em baixa rotação, a mistura não tem velocidade para continuar entrando depois do PMI; fechando cedo, ela não volta para o coletor. Mais torque em baixa.</li>
      <li><b>Fechar a admissão mais tarde</b> (atrasar): em alta, a coluna de ar continua entrando mesmo com o pistão já subindo. Mais potência em alta.</li>
      <li><b>Cruzamento</b>: pouco na lenta (estabilidade, menos gás queimado voltando), mais em carga média e alta (varredura). Em carga parcial, um pouco de gás queimado retido de propósito funciona como um EGR interno e reduz o bombeamento e as emissões.</li>
    </ul>
    ${exemplo("o que 10° de atraso fazem", `<p>Admissão original: abre <b>5° antes do PMS</b> e fecha <b>5° depois do PMI</b> (185° depois do PMS). Com o variador atrasando <b>10°</b>, a mesma válvula abre
      <b>5° depois do PMS</b> e fecha <b>15° depois do PMI</b> (195°). A duração continua 190°; só mudou o momento. O cruzamento com o escape caiu 10° e a admissão passou a fechar mais tarde, que é o ajuste de alta rotação.</p>`)}
    <p>Num motor de comando fixo, a mesma coisa se faz <b>uma vez só</b>, na montagem: polia regulável e relógio comparador para adiantar ou
    atrasar o comando (o "comando cruzado" das oficinas). O comando variável faz isso o tempo todo, conforme rotação, carga e temperatura.</p>
    ${nota(`<b>No Focus:</b> o Sigma 1.6 Ti-VCT tem variador nos <b>dois</b> comandos, movidos por óleo do motor através de válvulas solenoides comandadas pela central. Óleo velho, abaixo do nível ou com viscosidade errada deixa o variador lento ou travado (marcha lenta irregular, perda de torque, luz de injeção). Mais um motivo para a troca de óleo no prazo.`, "azul")}
    ${nota(`<b>Astra e Golf</b> têm comando fixo. Neles, a fase só muda trocando o comando ou ajustando a polia; um dente de correia pulado já muda a fase e o motor sente.`, "")}`;

  // ---------------------------------------------------------------- 4. desmodrômico
  const desmo = `
    <p>Em quase todo motor, o came só <b>abre</b> a válvula; quem a <b>fecha</b> é a mola. Em rotação muito alta, a mola não acompanha:
    a válvula flutua, fecha atrasada e pode encontrar o pistão (ver <a href="#/estudos/motor/flutuacao">Flutuação de válvulas</a>).
    O comando <b>desmodrômico</b> resolve isso tirando a mola da equação: um segundo came puxa a válvula de volta. A palavra vem do grego
    <i>desmos</i> (ligação) + <i>dromos</i> (percurso): a válvula está sempre "presa" ao came.</p>
    ${fig(svg("0 0 640 290", `${seta("s-dm")}
      <circle cx="210" cy="70" r="34" class="fx-came"/><path d="M210 36 C232 40 246 56 244 70" class="fx-peca-destaque"/>
      <text x="210" y="24" class="fx-txt-p fx-adm" text-anchor="middle">came de abertura</text>
      <circle cx="430" cy="70" r="34" class="fx-came fx-esc-preench"/><path d="M430 104 C452 100 464 86 464 70" class="fx-peca-destaque"/>
      <text x="430" y="24" class="fx-txt-p fx-esc" text-anchor="middle">came de fechamento</text>
      <path d="M210 104 L320 150" class="fx-alavanca"/><circle cx="210" cy="112" r="7" class="fx-pivo"/>
      <path d="M430 104 L470 180 L340 196" class="fx-alavanca"/><circle cx="470" cy="180" r="8" class="fx-pivo"/>
      <text x="480" y="200" class="fx-txt-p">pivô</text>
      <line x1="330" y1="140" x2="330" y2="250" class="fx-haste"/>
      <rect x="312" y="186" width="36" height="10" rx="2" class="fx-peca"/><text x="300" y="194" class="fx-txt-p" text-anchor="end">colar na haste</text>
      <path d="M300 256 H360 L350 246 H310 Z" class="fx-peca-destaque"/><text x="370" y="258" class="fx-txt-p">válvula</text>
      <text x="250" y="150" class="fx-txt-p" text-anchor="end">balancim de abertura</text><text x="250" y="164" class="fx-txt-p" text-anchor="end">(empurra para baixo)</text>
      <text x="520" y="140" class="fx-txt-p">balancim de fechamento</text><text x="520" y="154" class="fx-txt-p">(puxa pelo colar)</text>
      <path d="M590 230 V270" class="fx-fluxo-esc" marker-start="url(#s-dm)"/><text x="580" y="282" class="fx-txt-p" text-anchor="end">sem mola de retorno</text>
    `, "Comando desmodrômico"), "Desmodrômico: o came de abertura empurra a válvula por um balancim; o came de fechamento, por outro balancim em forma de garfo, puxa a válvula de volta pelo colar preso à haste. Os dois perfis são casados: quando um sobe, o outro está na parte plana.")}
    <p>Os dois cames são sincronizados: enquanto o came de abertura empurra, o de fechamento passa pela parte plana e deixa o balancim
    descer; quando a abertura termina, o de fechamento entra e puxa a válvula até a sede, mantendo-a fechada até a volta seguinte. Quanto mais
    rápido o comando gira, mais rápido a válvula abre <b>e</b> fecha; não existe rotação em que "a mola perde".</p>
    <h3>De onde veio e por que não pegou</h3>
    <table class="est-tabela"><tbody>
      <tr><td>1910–1914</td><td>Motores náuticos e de Grand Prix (Delage) já usavam a ideia.</td></tr>
      <tr><td>1954–55</td><td>Mercedes-Benz W196 (F1) e 300 SLR.</td></tr>
      <tr><td>1956</td><td>Fabio Taglioni coloca o desmodrômico na Ducati 125 Desmo: as molas da época quebravam acima de ~8.000 rpm. Virou a assinatura da marca até hoje.</td></tr>
      <tr><td>Anos 1980</td><td>A Renault cria a <b>mola pneumática</b> (ar comprimido no lugar do aço) para o V6 turbo de F1, e a F1 abandona o problema das molas por outro caminho.</td></tr>
    </tbody></table>
    <p>O sistema funciona, mas cobra: mais peças, mais espaço no cabeçote, regulagem de folga nos dois balancins (manutenção cara), mais ruído.
    Com molas melhores (aço refundido a vácuo, molas duplas, colmeia), molas pneumáticas e controle eletrônico do corte de giro, os carros de rua
    nunca precisaram dele. O passo seguinte é tirar até o comando: válvulas movidas por atuadores eletropneumáticos (Freevalve, da Koenigsegg).</p>
    ${formula(`F<sub>mola necessária</sub> ∝ m × (rpm)²`, `É a mesma conta da flutuação: dobrar a rotação pede quatro vezes a força de mola. No desmodrômico, essa força vem do came de fechamento, e o limite passa a ser a resistência dos balancins e do próprio came.`)}
    ${exemplo("por que a Ducati gira alto", `<p>Uma mola que segura a válvula a <b>8.000 rpm</b> precisaria de (12.000 / 8.000)² = <b>2,25 vezes</b> a força para segurar a mesma válvula a <b>12.000 rpm</b>.
      Mola 2,25 vezes mais dura significa mais atrito no came o tempo todo, inclusive na lenta. O desmodrômico entrega a força só quando precisa, no fechamento.</p>`)}`;

  // ---------------------------------------------------------------- 5. comandos do AP (49G)
  const ap = `
    <p>Nos anos 1990, sem como reprogramar central, a receita de preparação no Brasil era sempre a mesma: rebaixar o cabeçote (taxa), mexer no
    carburador, coletor de escape redimensionado e um <b>comando</b> mais bravo. No VW AP, o nome que todo mundo repetia era <b>49G</b>.
    O curioso é que ele não tem nada de mágico.</p>
    <h3>De onde vem o nome</h3>
    <p>É o fim do número da peça <b>049.109.101 G</b>: os três primeiros dígitos e a letra final. Ele equipava o 1.8 do Golf GTI de primeira
    geração (a partir de 1982), o mesmo motor que chegou aqui como AP-800/AP-1800 no Santana, no Passat GTS Pointer e no Gol GT/GTS.</p>
    <table class="est-tabela"><thead><tr><th>Comando</th><th>Duração adm. / esc.</th><th>Levante adm. / esc.</th><th>Cruzamento</th><th>Observação</th></tr></thead><tbody>
      <tr><td><b>049G</b></td><td>240° / 266°</td><td>10,3 / 10,8 mm</td><td>44°</td><td>Tucho mecânico. Rampas <b>assimétricas</b> (abre e fecha em tempos diferentes)</td></tr>
      <tr><td>027.2</td><td>240° / 266°</td><td>10,3 / 10,8 mm</td><td>44°</td><td>O comando "comportado" do 1.8: <b>mesmo perfil</b>, chaveta da polia deslocada 2°</td></tr>
      <tr><td>049 (sem G)</td><td>240° / 266°</td><td>10,3 / 10,8 mm</td><td>44°</td><td>Gol GT até 1986: came de escape fecha mais rápido que o do 049G</td></tr>
      <tr><td>049H</td><td>254° / 254°</td><td>9,3 / 9,3 mm</td><td>42°</td><td>Simétrico e manso: AP dos Ford da Autolatina, AP 2000 carburado</td></tr>
      <tr><td><b>027.7</b></td><td>254° / 254°</td><td>11,15 / 11,15 mm</td><td>46°</td><td>Tucho <b>hidráulico</b>: Gol GTi, Pointer GTi, Escort XR3, Logus Wolfsburg</td></tr>
      <tr><td>026</td><td>250° / 250°</td><td>10,1 / 10,1 mm</td><td>50°</td><td>Tucho hidráulico, mais cruzamento e menos levante</td></tr>
    </tbody></table>
    <h3>Então qual é o segredo?</h3>
    <p>O 049G e o 027.2 têm a mesma duração, o mesmo levante e o mesmo cruzamento. A diferença é a <b>fase</b>: a posição da chaveta muda 2°,
    e o 049G fica na posição que favorece o enchimento em média e alta rotação, enquanto o 027.2 privilegia a primeira metade do conta-giros.
    Ou seja: um 027.2 com polia regulável, acertado com relógio comparador, faz o papel do "49G". A outra diferença real são as rampas
    assimétricas, que controlam com que velocidade cada válvula abre e fecha.</p>
    ${formula(`centro adm. + centro esc. = <span class="frac"><span>dur. adm. + dur. esc.</span><span>2</span></span> − cruzamento &nbsp;·&nbsp; LSA = <span class="frac"><span>centro adm. + centro esc.</span><span>2</span></span>`, `Centros em graus do virabrequim a partir do PMS; o LSA sai em graus de comando. É a mesma conta do tópico <a href="#/estudos/motor/comando">Comando de válvulas</a>, feita ao contrário.`)}
    ${exemplo("o LSA do 49G a partir da ficha", `<p>Duração 240° / 266° e cruzamento 44°: centro adm. + centro esc. = (240 + 266) / 2 − 44 = 253 − 44 = <b>209°</b>.
      LSA = 209 / 2 ≈ <b>104,5°</b>. Mudar a fase em 2° desloca os dois centros juntos (um ganha, o outro perde), então o LSA e o cruzamento não mudam:
      só o momento em que tudo acontece.</p>`)}
    ${nota(`<b>No Golf:</b> o AP 1.8 Mi do Golf GL tem <b>tuchos hidráulicos</b>. Comando de tucho mecânico (049G, 027.2, 049, 049H) não serve direto nele; a referência para cabeçote hidráulico é o 027.7. E num motor de injeção, trocar o comando sem acertar a central costuma piorar a lenta e o consumo sem ganho real.`, "azul")}`;

  Estudos.registrarGrupo("motor", { id: "cabecote", topicos: [
    t("camara", "Câmara de combustão e número de válvulas", "e:camara", "Válvulas laterais, hemisférica e telhado; por que a corrida parou em quatro válvulas.", camara),
    t("fluxo-cruzado", "Fluxo cruzado × unilateral", "e:fluxo-cruzado", "Admissão e escape em lados opostos: espaço, calor e ângulo das válvulas.", fluxo),
    t("comando-variavel", "Comando variável (fase e perfil)", "e:comando-variavel", "VVT, VTEC, Ti-VCT: um comportamento em baixa e outro em alta.", variavel),
    t("desmodromico", "Comando desmodrômico", "e:desmodromico", "Um came para abrir e outro para fechar: válvula sem mola de retorno.", desmo),
    t("comandos-ap", "Os comandos do VW AP (o famoso 49G)", "e:comando", "049G, 027.2, 049H, 027.7: o que muda de um para o outro.", ap),
  ] });
})();

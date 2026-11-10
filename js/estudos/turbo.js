/* Estudos · Motor · Turbo e sobrealimentação. Escrito a partir das matérias técnicas da pasta materias/ (especial turbo
   do FlatOut!: o básico, a origem, geometria variável, afterfire e dupla voluta, falhas, turbo elétrico), reorganizado
   e explicado no estilo dos Estudos (desenho + fórmula + exemplo). */
(() => {
  const { fig, formula, exemplo, nota, svg, seta, t } = Estudos.blocos;

  // ---------------------------------------------------------------- 1. como funciona
  const basico = `
    <p>O turbo é um compressor de ar movido pelos <b>gases de escape</b>. Os gases que sairiam pelo escapamento passam por uma
    <b>turbina</b> (a "caixa quente") e a fazem girar. No mesmo eixo, do outro lado, está o <b>compressor</b> (a "caixa fria"), que
    puxa ar da rua e o empurra para a admissão acima da pressão atmosférica. Mais pressão no mesmo volume significa <b>mais massa de ar</b>
    no cilindro; com mais ar dá para queimar mais combustível, e o torque sobe.</p>
    ${fig(svg("0 0 640 300", `${seta("s-tb-a", "fx-seta-adm")}${seta("s-tb-e", "fx-seta-esc")}
      <rect x="250" y="190" width="150" height="80" rx="8" class="fx-caixa"/><text x="325" y="236" class="fx-txt" text-anchor="middle">motor</text>
      <circle cx="150" cy="95" r="44" class="fx-came"/><path d="M150 95 m-24 0 a24 24 0 1 1 24 24" class="fx-guia"/><text x="150" y="160" class="fx-txt-p fx-adm" text-anchor="middle">compressor (caixa fria)</text>
      <circle cx="500" cy="95" r="44" class="fx-came fx-esc-preench"/><path d="M500 95 m-24 0 a24 24 0 1 1 24 24" class="fx-guia"/><text x="470" y="160" class="fx-txt-p fx-esc" text-anchor="middle">turbina (caixa quente)</text>
      <line x1="194" y1="95" x2="456" y2="95" class="fx-haste"/><rect x="290" y="82" width="70" height="26" rx="4" class="fx-peca"/><text x="325" y="74" class="fx-txt-p" text-anchor="middle">eixo + mancais (óleo)</text>
      <path d="M30 95 H100" class="fx-fluxo-adm" marker-end="url(#s-tb-a)"/><text x="30" y="85" class="fx-txt-p fx-adm">ar da rua</text>
      <path d="M150 139 V215 H60" class="fx-fluxo-adm"/><rect x="20" y="200" width="90" height="36" rx="4" class="fx-peca-destaque"/><text x="65" y="222" class="fx-txt-p" text-anchor="middle">intercooler</text>
      <path d="M110 230 H245" class="fx-fluxo-adm" marker-end="url(#s-tb-a)"/><text x="178" y="252" class="fx-txt-p fx-adm" text-anchor="middle">ar comprimido e resfriado</text>
      <path d="M400 230 H560 V145" class="fx-fluxo-esc" marker-end="url(#s-tb-e)"/><text x="480" y="252" class="fx-txt-p fx-esc" text-anchor="middle">gases de escape</text>
      <path d="M544 95 H620" class="fx-fluxo-esc" marker-end="url(#s-tb-e)"/><text x="620" y="78" class="fx-txt-p fx-esc" text-anchor="end">escapamento</text>
      <path d="M560 175 Q600 120 590 60" class="fx-tracejado"/><circle cx="596" cy="130" r="7" class="fx-pivo"/><text x="586" y="152" class="fx-txt-p" text-anchor="end">wastegate</text>
      <circle cx="150" cy="185" r="7" class="fx-pivo"/><text x="162" y="189" class="fx-txt-p">alívio (blow-off)</text>
    `, "Circuito do turbo"), "Circuito do turbo: os gases giram a turbina, que gira o compressor pelo mesmo eixo; o ar comprimido passa pelo intercooler antes de entrar no motor. A wastegate desvia gás da turbina para limitar a pressão; a válvula de alívio protege o compressor quando a borboleta fecha.")}
    <h3>Por que o intercooler existe</h3>
    <p>Comprimir ar esquenta o ar (é a mesma física da bomba de bicicleta que esquenta). Ar quente é menos denso, então parte do ganho da
    compressão se perde. O <b>intercooler</b> é um radiador no meio do caminho que esfria o ar comprimido e devolve a densidade.</p>
    ${formula(`PR = <span class="frac"><span>p<sub>atm</sub> + pressão do turbo</span><span>p<sub>atm</sub></span></span> &nbsp;·&nbsp; T<sub>2</sub> ≈ T<sub>1</sub> + <span class="frac"><span>T<sub>1</sub>(PR<sup>0,286</sup> − 1)</span><span>η</span></span> &nbsp;·&nbsp; ganho de ar ≈ PR × <span class="frac"><span>T<sub>1</sub></span><span>T<sub>admissão</sub></span></span>`,
      `<b>PR</b> = relação de pressão (absoluta) · <b>T</b> em kelvin · <b>η</b> = eficiência do compressor (0,65–0,78 nos turbos de rua) · o expoente 0,286 vem do ar (γ = 1,4).`)}
    ${exemplo("o que o intercooler devolve", `<p>Turbo a <b>1,0 bar</b> de pressão: PR = (1,013 + 1,0) / 1,013 ≈ <b>1,99</b>. Ar entrando a 30 °C (303 K), compressor com η = 0,72:
      T₂ ≈ 303 + 303 × (1,99<sup>0,286</sup> − 1) / 0,72 ≈ 303 + 91 = <b>394 K (121 °C)</b>.</p>
      <ul><li>Sem intercooler: ganho de ar ≈ 1,99 × 303 / 394 = <b>1,53×</b> (+53%).</li>
      <li>Com intercooler esfriando a 50 °C (323 K): 1,99 × 303 / 323 = <b>1,87×</b> (+87%), e o ar frio ainda afasta a detonação.</li></ul>`)}
    <h3>Spool (enchimento) não é lag (atraso)</h3>
    <table class="est-tabela"><thead><tr><th></th><th>Enchimento (spool, "boost threshold")</th><th>Lag (atraso)</th></tr></thead><tbody>
      <tr><td>O que é</td><td>A rotação a partir da qual há gás de escape suficiente para a turbina gerar pressão</td><td>O tempo entre pisar e a pressão chegar, com o motor já numa faixa em que o turbo funciona</td></tr>
      <tr><td>Depende de</td><td>Tamanho do turbo em relação ao motor (A/R, rotores)</td><td>Inércia do rotor, volume da tubulação e do intercooler, atrito dos mancais</td></tr>
      <tr><td>Sensação</td><td>"O turbo entra a 3.500 rpm"</td><td>Pisa, espera um instante, e aí empurra</td></tr>
    </tbody></table>
    <p>O dilema clássico é o <b>cobertor curto</b>: turbo grande enche tarde, mas respira em alta rotação; turbo pequeno enche cedo, mas
    "amarra" o motor em alta porque a caixa quente vira uma restrição. Os motores pequenos turbo de hoje (downsizing) usam turbos
    pequenos e controlam a pressão com eletrônica: quase não têm lag, mas perdem fôlego perto do corte.</p>
    <h3>De onde veio</h3>
    <table class="est-tabela"><tbody>
      <tr><td>1905</td><td>O suíço Alfred Büchi patenteia o turbo como conhecemos: a energia do escape movendo um compressor.</td></tr>
      <tr><td>1919</td><td>Aviões: o turbo mantém a pressão de admissão no ar rarefeito da altitude.</td></tr>
      <tr><td>1938</td><td>Caminhões turbodiesel (Saurer).</td></tr>
      <tr><td>1962</td><td>Primeiros carros de série turbo (Corvair Spyder, Oldsmobile Jetfire), ainda pouco confiáveis por detonação.</td></tr>
      <tr><td>1973–74</td><td>BMW 2002 Turbo (taxa de compressão de só 6,9:1 para não detonar) e Porsche 911 Turbo.</td></tr>
      <tr><td>1977–88</td><td>Fórmula 1 turbo, até a proibição por excesso de velocidade.</td></tr>
      <tr><td>1994</td><td>Primeiro turbo nacional de série em volume: Fiat Uno Turbo 1.4.</td></tr>
    </tbody></table>
    ${nota(`<b>Nos seus carros:</b> Astra, Golf e Focus são aspirados (pressão máxima no coletor ≈ a atmosférica). Num aspirado, a pressão de admissão nunca passa de ~1 bar absoluto; o turbo é o jeito de passar disso sem aumentar a cilindrada.`, "azul")}`;

  // ---------------------------------------------------------------- 2. geometria
  const geometria = `
    <p>Quem define <b>quando</b> o turbo enche é a geometria da caixa quente: a área da <b>voluta</b> (o caracol que leva o gás até o
    rotor) em relação ao raio do rotor, a famosa relação <b>A/R</b>. Área pequena acelera o gás e gira a turbina cedo; área grande
    deixa o gás passar folgado em alta rotação, mas é lenta em baixa.</p>
    ${formula(`velocidade do gás = <span class="frac"><span>vazão</span><span>área da passagem</span></span>`, `Equação da continuidade: para a mesma vazão, metade da área = o dobro da velocidade do gás batendo nas pás.`)}
    ${exemplo("A/R pequeno × grande", `<p>A 2.000 rpm, um motor 2.0 a plena carga despeja cerca de 0,033 m³/s de gás quente. Numa garganta de voluta de 10 cm², o gás passa a
      0,033 / 0,0010 = <b>33 m/s</b>; numa de 20 cm², a <b>16,5 m/s</b>. A turbina de A/R menor recebe o dobro da velocidade e enche bem antes, mas a 6.000 rpm
      (três vezes a vazão) a voluta pequena já não dá conta: vira contrapressão no escape.</p>`)}
    <h3>Dupla voluta ("turbo pulsativo")</h3>
    <p>A voluta é dividida em duas. Cada metade recebe os cilindros que <b>não se atrapalham</b> na ordem de ignição, para que o pulso de
    gás de um cilindro não seja "amortecido" pelo escape do outro. Num quatro-cilindros com ordem 1-3-4-2, os pares são <b>1 e 4</b> e
    <b>2 e 3</b> (360° de virabrequim entre eles). Cada pulso chega forte e concentrado ao rotor, e o turbo enche antes.</p>
    <h3>Geometria variável (VGT)</h3>
    ${fig(svg("0 0 640 260", (() => {
      const palhetas = (cx, cy, ang) => Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2, r = 70, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), b = a + ang;
        return `<line x1="${(x - 16 * Math.cos(b)).toFixed(1)}" y1="${(y - 16 * Math.sin(b)).toFixed(1)}" x2="${(x + 16 * Math.cos(b)).toFixed(1)}" y2="${(y + 16 * Math.sin(b)).toFixed(1)}" class="fx-alavanca" style="stroke-width:4"/>`;
      }).join("");
      return `${seta("s-vg", "fx-seta-esc")}
        <circle cx="160" cy="125" r="98" class="fx-cilindro"/><circle cx="160" cy="125" r="36" class="fx-came fx-esc-preench"/>${palhetas(160, 125, Math.PI / 2 - 0.25)}
        <path d="M40 30 Q70 40 92 62" class="fx-fluxo-esc" marker-end="url(#s-vg)"/>
        <text x="160" y="245" class="fx-txt" text-anchor="middle">rotação baixa: palhetas fechadas</text>
        <circle cx="480" cy="125" r="98" class="fx-cilindro"/><circle cx="480" cy="125" r="36" class="fx-came fx-esc-preench"/>${palhetas(480, 125, 0.35)}
        <path d="M360 30 Q390 40 412 62" class="fx-fluxo-esc" marker-end="url(#s-vg)"/>
        <text x="480" y="245" class="fx-txt" text-anchor="middle">rotação alta: palhetas abertas</text>`;
    })(), "Palhetas da turbina de geometria variável"), "Na geometria variável, um anel de palhetas em volta do rotor muda de ângulo. Fechadas, deixam passagens estreitas: o gás acelera e bate nas pás quase de frente (enche cedo). Abertas, a passagem fica larga e quase alinhada ao rotor: passa muito gás sem restrição (respira em alta).")}
    <p>Com a geometria variável, o mesmo turbo se comporta como pequeno em baixa e grande em alta, e dispensa a wastegate. O custo é alto,
    e as palhetas sofrem com o calor dos motores a gasolina (por isso a VGT é comum em diesel). A solução barata que domina os carros de
    hoje é um turbo pequeno com <b>wastegate eletrônica</b>: a central abre e fecha a válvula conforme a demanda, e não só pela pressão.</p>
    <h3>Quem controla e quem protege</h3>
    <table class="est-tabela"><thead><tr><th>Válvula</th><th>Onde fica</th><th>Função</th></tr></thead><tbody>
      <tr><td><b>Wastegate</b></td><td>Lado quente</td><td>Desvia parte do gás da turbina quando a pressão desejada é atingida. É ela que define a pressão de trabalho; "aumentar o turbo" no remapeamento é mudar quando ela abre (e no turbo flex, o mapa muda com o etanol).</td></tr>
      <tr><td><b>Alívio (blow-off)</b></td><td>Lado frio, depois do compressor</td><td>Ao fechar a borboleta, o ar comprimido não tem para onde ir e pode voltar pelo compressor (<b>surge</b>), martelando o rotor. A válvula alivia essa pressão. Nos carros de fábrica ela devolve o ar para antes do compressor, por isso não há o "espirro".</td></tr>
    </tbody></table>`;

  // ---------------------------------------------------------------- 3. por que quebra
  const quebra = `
    <p>O eixo do turbo gira a mais de 150 mil rpm, a poucos milímetros de uma carcaça que passa de 700 °C de um lado. Quase toda quebra
    de turbo começa no <b>óleo</b>: é ele que forma o filme em que o eixo flutua e que leva embora o calor da caixa quente.</p>
    ${fig(svg("0 0 640 250", `${seta("s-tq", "fx-seta-adm")}${seta("s-tq2", "fx-seta-esc")}
      <rect x="200" y="80" width="240" height="90" rx="10" class="fx-caixa"/>
      <circle cx="110" cy="125" r="60" class="fx-came"/><circle cx="530" cy="125" r="60" class="fx-came fx-esc-preench"/>
      <line x1="140" y1="125" x2="500" y2="125" class="fx-haste" style="stroke-width:6"/>
      <rect x="240" y="108" width="40" height="34" rx="4" class="fx-peca-destaque"/><rect x="360" y="108" width="40" height="34" rx="4" class="fx-peca-destaque"/>
      <text x="320" y="200" class="fx-txt-p" text-anchor="middle">mancais (bronzinas ou rolamentos) sobre filme de óleo</text>
      <path d="M320 20 V100" class="fx-fluxo-adm" marker-end="url(#s-tq)"/><text x="330" y="36" class="fx-txt-p fx-adm">entrada de óleo sob pressão</text>
      <path d="M320 170 V235" class="fx-fluxo-esc" marker-end="url(#s-tq2)"/><text x="330" y="232" class="fx-txt-p fx-esc">retorno por gravidade (não pode entupir)</text>
      <circle cx="205" cy="125" r="8" class="fx-pivo"/><circle cx="435" cy="125" r="8" class="fx-pivo"/>
      <text x="205" y="70" class="fx-txt-p" text-anchor="middle">vedações</text><text x="435" y="70" class="fx-txt-p" text-anchor="middle">vedações</text>
      <text x="110" y="210" class="fx-txt-p fx-adm" text-anchor="middle">compressor</text><text x="530" y="210" class="fx-txt-p fx-esc" text-anchor="middle">turbina (700 °C+)</text>
    `, "Lubrificação do eixo do turbo"), "O óleo entra sob pressão por cima, forma o filme nos mancais e volta ao cárter por gravidade. Óleo pouco, sujo ou queimado (coqueado) acaba com os mancais; retorno entupido empurra óleo pelas vedações para a turbina ou para o compressor.")}
    <table class="est-tabela"><thead><tr><th>Falha</th><th>Causa típica</th><th>Sinal</th><th>Prevenção</th></tr></thead><tbody>
      <tr><td><b>Lubrificação deficiente</b></td><td>Óleo baixo ou errado, girar alto com motor frio</td><td>Pressão do turbo cai; eixo azulado na desmontagem</td><td>Nível e especificação certos, aquecer antes de exigir</td></tr>
      <tr><td><b>Óleo contaminado</b></td><td>Troca atrasada, fuligem, água</td><td>Folga no eixo, rotor raspando a carcaça</td><td>Trocas no prazo (mais curto com etanol e uso urbano)</td></tr>
      <tr><td><b>Vazamento de óleo</b></td><td>Retorno entupido, cárter cheio demais ou pressurizado (blow-by)</td><td><b>Fumaça azul</b>, óleo no intercooler</td><td>Ventilação do cárter em ordem, nível correto</td></tr>
      <tr><td><b>Objeto estranho</b></td><td>Parafuso, areia, pedaço de peça</td><td>Ruído e perda súbita de potência</td><td>Conferir a admissão depois de mexer; filtro original</td></tr>
      <tr><td><b>Superaquecimento</b></td><td>Desligar quente, remapeamento com escape mais quente</td><td>Trincas na carcaça, óleo coqueado nas linhas</td><td>Rodar leve um minuto antes de desligar depois de exigir</td></tr>
      <tr><td><b>Excesso de rotação</b></td><td>Pressão acima do projeto, turbo pequeno demais para a preparação</td><td>Rotor deformado ou estourado</td><td>Turbo adequado ao projeto</td></tr>
    </tbody></table>
    ${formula(`velocidade da ponta do rotor = <span class="frac"><span>π × D × rpm</span><span>60</span></span> &nbsp;·&nbsp; tensão nas pás ∝ (rpm)²`, `<b>D</b> = diâmetro do rotor (m). A força centrífuga que tenta "abrir" o rotor cresce com o quadrado da rotação.`)}
    ${exemplo("por que passar do limite estoura o rotor", `<p>Rotor de compressor de <b>45 mm</b> a <b>180.000 rpm</b>: π × 0,045 × 180.000 / 60 ≈ <b>424 m/s</b>, mais que a velocidade do som (343 m/s).
      Subir 10% a rotação (198.000 rpm) aumenta a tensão nas pás em 1,1² = <b>21%</b>. O alumínio do rotor deforma de vez, o diâmetro cresce,
      e o rotor encosta na carcaça como um disco de corte.</p>`)}
    ${nota(`<b>Excesso de pressão quebra o motor, não só o turbo:</b> se a pressão no cilindro passa do que pistões, bielas, juntas e parafusos de cabeçote aguentam, a peça mais fraca cede. Projetos de pressão alta reforçam o conjunto todo.`, "amarelo")}`;

  // ---------------------------------------------------------------- 4. anti-lag e turbo elétrico
  const eletrico = `
    <p>Quando você alivia o pé, a borboleta fecha, o fluxo de escape despenca e a turbina perde rotação. Ao pisar de novo, ela precisa
    reacelerar antes de comprimir: é o lag. As soluções seguem uma ideia só: <b>manter o rotor girando</b> enquanto o pé está fora.</p>
    ${fig(svg("0 0 640 270", `
      <line x1="60" y1="220" x2="610" y2="220" class="fx-eixo"/><line x1="60" y1="220" x2="60" y2="30" class="fx-eixo"/>
      <text x="66" y="28" class="fx-txt-p">rotação da turbina</text><text x="610" y="242" class="fx-txt-p" text-anchor="end">tempo →</text>
      <line x1="220" y1="40" x2="220" y2="226" class="fx-guia"/><text x="220" y="258" class="fx-txt-p" text-anchor="middle">alivia o pé</text>
      <line x1="380" y1="40" x2="380" y2="226" class="fx-guia"/><text x="380" y="258" class="fx-txt-p" text-anchor="middle">pisa de novo</text>
      <rect x="380" y="40" width="80" height="180" class="fx-faixa"/><text x="420" y="56" class="fx-txt-p" text-anchor="middle">lag</text>
      <path d="M60 70 H220 C260 70 280 170 330 180 C360 186 375 186 380 186 C410 186 440 90 470 72 L610 70" class="fx-curva-ref"/>
      <path d="M60 70 H220 C250 70 270 98 300 100 C340 102 370 100 380 100 C395 100 410 74 425 70 L610 70" class="fx-curva-adm"/>
      <rect x="470" y="150" width="14" height="3" class="fx-legenda-ref"/><text x="490" y="155" class="fx-txt-p">sem ajuda</text>
      <rect x="470" y="170" width="14" height="3" class="fx-legenda-adm"/><text x="490" y="175" class="fx-txt-p">anti-lag / turbo elétrico</text>
    `, "Rotação da turbina ao aliviar o acelerador"), "Sem ajuda, a turbina desacelera quando o pé sai e leva um tempo para voltar. Com anti-lag ou motor elétrico no eixo, ela se mantém perto da rotação de trabalho e a pressão volta quase na hora.")}
    <h3>Afterfire e anti-lag</h3>
    <p>Com a mistura <b>rica demais</b>, parte do combustível sai do cilindro sem queimar e encontra o coletor de escape a mais de 500 °C:
    queima ali mesmo, nos estouros e chamas do escapamento (afterfire). Na Fórmula 1 e no rali dos anos 1980, isso virou ferramenta:
    a central enriquecia a mistura de propósito ao tirar o pé, e a queima no coletor mantinha a turbina girando. Funciona, mas é cruel com
    o turbo e com o coletor e polui demais: não é aceitável na rua.</p>
    ${formula(`λ = <span class="frac"><span>relação ar/combustível real</span><span>relação estequiométrica</span></span>`, `λ = 1 é a mistura "exata". λ &lt; 1 = rica (sobra combustível), λ &gt; 1 = pobre. Estequiométricas: gasolina pura ≈ 14,7:1, gasolina brasileira (com etanol) ≈ 13,2:1, etanol ≈ 9:1.`)}
    ${exemplo("o que é uma mistura de anti-lag", `<p>Com a gasolina brasileira (13,2:1), um anti-lag a <b>λ = 0,80</b> roda com 0,80 × 13,2 = <b>10,6 partes de ar para 1 de combustível</b>: uns 25% de combustível a mais do que o ar consegue queimar. É essa sobra que vai queimar no coletor.</p>`)}
    <h3>Os dois "turbos elétricos" de verdade</h3>
    <table class="est-tabela"><thead><tr><th></th><th>Compressor elétrico (e-booster)</th><th>Turbo com motor elétrico no eixo</th></tr></thead><tbody>
      <tr><td>Como é</td><td>Só o compressor, movido por um motor elétrico (não tem turbina)</td><td>Turbo comum com um motor-gerador no eixo (como o MGU-H da F1)</td></tr>
      <tr><td>Papel</td><td>Ajuda em baixa até o turbo convencional encher</td><td>Gira o eixo quando falta gás; em alguns, gera energia quando sobra</td></tr>
      <tr><td>Exige</td><td>Rede de 48 V (≈ 7 kW de pico, impossível em 12 V)</td><td>Rede de 48 V ou alta tensão</td></tr>
    </tbody></table>
    ${nota(`<b>A "turbina elétrica" de 12 V vendida na internet não funciona:</b> é uma ventoinha de uns 100 W num caracol de plástico. Para comprimir ar de verdade num motor 2.0 seriam milhares de watts; a ventoinha só atrapalha o fluxo do duto de admissão.`, "vermelho")}`;

  Estudos.registrarGrupo("motor", { id: "turbo", nome: "Turbo e sobrealimentação", icone: "e:turbo", topicos: [
    t("turbo-basico", "Como o turbo funciona: spool, lag e intercooler", "e:turbo", "Turbina, compressor e intercooler; enchimento × atraso; de onde veio o turbo.", basico),
    t("turbo-geometria", "Geometria: A/R, dupla voluta e geometria variável", "e:geometria", "Quando o turbo enche, por que amarra em alta e quem controla a pressão.", geometria),
    t("turbo-quebra", "Por que um turbo quebra", "e:turbo-quebra", "Óleo, calor e rotação: as falhas, os sinais e como evitar.", quebra),
    t("turbo-eletrico", "Anti-lag, afterfire e turbo elétrico", "e:turbo-eletrico", "Como manter a turbina girando sem o pé no acelerador.", eletrico),
  ] }, "admissao");
})();

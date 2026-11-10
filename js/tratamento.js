/* Tratamento das fotos de capa: qualquer foto de qualquer carro com a mesma cara, sem recortar nada. No aparelho:
     1. mede a foto numa miniatura de 96 px: média de cada canal (balanço de branco "gray-world", parcial e com
        limite, sem os pixels estourados ou muito saturados), níveis por percentil (0,5% e 99,5%) e o brilho médio;
     2. glfx.js (lib/glfx, MIT, WebGL) aplica curvas por canal que fazem o balanço de branco, os níveis, o brilho até
        um alvo comum e um S suave de contraste; depois vibrance e vinheta;
     3. a LUT da casa (img/lut/pitbox.png, Hald 8 gerada por ferramentas/gerar_lut.py) dá o mesmo "look" de cor a todas;
     4. guarda o resultado no IndexedDB (chave: versão + ID da foto): cada foto é processada uma vez por aparelho.
   Sem WebGL ou sem acesso aos pixels (foto de outro site), devolve null e a capa fica com o filtro CSS (normalizarFoto). */
const Tratamento = (() => {
  const VERSAO = "trat-v3";
  const LARGURA = 1600;                 // a faixa da capa nunca passa disso
  const USAR_LUT = true;                // passo 3 (a LUT da casa)
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------------------------------------------------------------- guarda (IndexedDB)
  function banco() {
    return new Promise((ok, falha) => {
      const r = indexedDB.open("pitbox-tratamento", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("capas");
      r.onsuccess = () => ok(r.result);
      r.onerror = () => falha(r.error);
    });
  }
  async function lerGuardada(chave) {
    try {
      const db = await banco();
      return await new Promise((ok) => { const g = db.transaction("capas").objectStore("capas").get(chave); g.onsuccess = () => ok(g.result || null); g.onerror = () => ok(null); });
    } catch (e) { return null; }
  }
  async function guardar(chave, blob) {
    try { const db = await banco(); db.transaction("capas", "readwrite").objectStore("capas").put(blob, chave); } catch (e) { /* sem banco: refaz da próxima vez */ }
  }
  const tela = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const carregarScript = (src) => new Promise((ok, falha) => {
    const s = Object.assign(document.createElement("script"), { src, onload: ok, onerror: () => falha(new Error(`Não carregou ${src}`)) });
    document.head.appendChild(s);
  });
  const imagem = (src) => new Promise((ok, falha) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => falha(new Error(src)); i.src = src; });

  // ---------------------------------------------------------------- 1. medição
  function medir(img) {
    const L = 96, h = Math.max(1, Math.round(L * img.naturalHeight / img.naturalWidth));
    const g = tela(L, h).getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0, L, h);
    const p = g.getImageData(0, 0, L, h).data;            // lança se a foto for de outro site
    const soma = [0, 0, 0], hist = new Uint32Array(256);
    let n = 0, lumTotal = 0, total = 0;
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i], gg = p[i + 1], b = p[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      const lum = Math.round(.2126 * r + .7152 * gg + .0722 * b);
      hist[lum]++; lumTotal += lum; total++;
      if (mx > 245 || mx < 12 || (mx - mn) / Math.max(mx, 1) > .6) continue;   // estourado, preto ou cor forte: fora da média
      soma[0] += r; soma[1] += gg; soma[2] += b; n++;
    }
    const pct = (q) => { let acc = 0; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= q * total) return v / 255; } return 1; };
    const cinza = n ? (soma[0] + soma[1] + soma[2]) / (3 * n) : 1;
    // gray-world parcial (60%) e limitado: corrige amarelo de garagem e azul de noite sem "lavar" carro colorido
    const k = soma.map((s) => (n ? lim(1 + .6 * (cinza / Math.max(s / n, 1) - 1), .82, 1.22) : 1));
    return { k, lo: pct(.005), hi: pct(.995), media: lumTotal / Math.max(total, 1) / 255 };
  }

  // ---------------------------------------------------------------- 2. curvas automáticas (por canal) → glfx
  /** S de contraste suave (o "corpo" das fotos). */
  const curvaS = (y) => (y < .5 ? .5 * Math.pow(2 * y, 1.1) : 1 - .5 * Math.pow(2 * (1 - y), 1.1));
  function curvas(m) {
    // níveis só pela metade (não estoura céu nem "acinzenta" carro preto)
    const lo = m.lo * .5, hi = 1 - (1 - m.hi) * .5, faixa = Math.max(hi - lo, .3);
    // brilho até um alvo comum (média 0,42 depois dos níveis), num gama bem limitado
    const mediaNiv = lim((m.media - lo) / faixa, .05, .95);
    const gama = lim(Math.log(.42) / Math.log(mediaNiv), .85, 1.22);
    return m.k.map((kc) => {
      const pts = [];
      for (let x = 0; x <= 1.0001; x += 1 / 8) {
        let y = (x * kc - lo) / faixa;                    // balanço de branco + níveis
        y = Math.pow(lim(y, 0, 1), gama);                 // brilho ao alvo
        pts.push([+x.toFixed(4), +curvaS(y).toFixed(4)]);
      }
      return pts;
    });
  }

  // ---------------------------------------------------------------- 3. LUT da casa (Hald nível 8: 512×512, 64³ cores)
  let lutDados = null;
  async function lut() {
    if (lutDados) return lutDados;
    const i = await imagem("img/lut/pitbox.png");
    const g = tela(512, 512).getContext("2d", { willReadFrequently: true });
    g.drawImage(i, 0, 0);
    lutDados = g.getImageData(0, 0, 512, 512).data;
    return lutDados;
  }
  /** Aplica a LUT com interpolação trilinear (64 níveis por canal). */
  function aplicarLut(dados, L) {
    const S = 63 / 255;
    for (let i = 0; i < dados.length; i += 4) {
      const r = dados[i] * S, g = dados[i + 1] * S, b = dados[i + 2] * S;
      const r0 = r | 0, g0 = g | 0, b0 = b | 0, r1 = Math.min(r0 + 1, 63), g1 = Math.min(g0 + 1, 63), b1 = Math.min(b0 + 1, 63);
      const fr = r - r0, fg = g - g0, fb = b - b0;
      for (let c = 0; c < 3; c++) {
        const v = (rr, gg, bb) => L[(rr + gg * 64 + bb * 4096) * 4 + c];
        const c00 = v(r0, g0, b0) + (v(r1, g0, b0) - v(r0, g0, b0)) * fr, c10 = v(r0, g1, b0) + (v(r1, g1, b0) - v(r0, g1, b0)) * fr;
        const c01 = v(r0, g0, b1) + (v(r1, g0, b1) - v(r0, g0, b1)) * fr, c11 = v(r0, g1, b1) + (v(r1, g1, b1) - v(r0, g1, b1)) * fr;
        const c0 = c00 + (c10 - c00) * fg, c1 = c01 + (c11 - c01) * fg;
        dados[i + c] = c0 + (c1 - c0) * fb;
      }
    }
  }

  // ---------------------------------------------------------------- tudo junto
  async function processar(img) {
    if (typeof fx === "undefined") await carregarScript("lib/glfx/glfx.js");
    const m = medir(img);
    const w = Math.min(LARGURA, img.naturalWidth), h = Math.round(w * img.naturalHeight / img.naturalWidth);
    const base = tela(w, h);
    base.getContext("2d").drawImage(img, 0, 0, w, h);
    const gl = fx.canvas();                               // lança sem WebGL
    const tex = gl.texture(base);
    const [cr, cg, cb] = curvas(m);
    gl.draw(tex).curves(cr, cg, cb).vignette(.6, .45).update();
    const out = tela(w, h), go = out.getContext("2d", { willReadFrequently: true });
    go.drawImage(gl, 0, 0);                               // copia na mesma tarefa (o WebGL ainda tem o quadro)
    tex.destroy();
    if (USAR_LUT) {
      const L = await lut();
      const d = go.getImageData(0, 0, w, h);
      aplicarLut(d.data, L);
      go.putImageData(d, 0, 0);
    }
    return new Promise((ok) => out.toBlob(ok, "image/jpeg", .9));
  }

  /** A capa tratada (URL de objeto) ou null. `chave` = ID da foto; `img` = a foto já carregada (mesma origem). */
  async function capa(chave, img) {
    const k = `${VERSAO}${USAR_LUT ? "+lut" : ""}:${chave}`;
    const guardada = await lerGuardada(k);
    if (guardada) return URL.createObjectURL(guardada);
    try {
      const blob = await processar(img);
      if (!blob) return null;
      await guardar(k, blob);
      return URL.createObjectURL(blob);
    } catch (e) {
      console.warn("Tratamento da capa:", e.message);
      return null;
    }
  }

  return { capa, VERSAO };
})();

/* Ponte com o Google: a página nunca vê a chave da conta de serviço. Quem fala com o Google é
   - no PC: pc/servidor.py (POST /ponte/google);
   - no celular: o app Android (window.PitboxNativo, MainActivity.java).
   Os dois aplicam a mesma regra de caminho único (só leitura; gravar só valores/linhas nas planilhas de gastos, com a
   chave ligada). As miniaturas vêm de /ponte/miniatura/<id>?s=<lado> nos dois (o Android intercepta o endereço). */
const Ponte = (() => {
  const nativo = window.PitboxNativo || null;
  // Três modos: Android (ponte nativa), PC (pc/servidor.py, sempre em 127.0.0.1) e site (qualquer outro endereço:
  // cada pessoa entra com a própria conta Google; js/google-web.js).
  const web = !nativo && location.hostname !== "127.0.0.1";
  let seq = 0;
  const pendentes = {};
  window.__pitboxResposta = (id, status, corpo) => {
    const p = pendentes[id];
    delete pendentes[id];
    if (p) p({ status, corpo });
  };

  async function google(metodo, url, corpo) {
    let r;
    if (web) {
      r = await GoogleWeb.pedir(metodo, url, corpo);
    } else if (nativo) {
      r = await new Promise((resolve) => {
        const id = ++seq;
        pendentes[id] = resolve;
        nativo.google(id, metodo, url, corpo ? JSON.stringify(corpo) : "");
      });
    } else {
      const resp = await fetch("/ponte/google", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metodo, url, corpo: corpo || null }),
      });
      r = await resp.json();
    }
    let json = null;
    try { json = r.corpo ? JSON.parse(r.corpo) : null; } catch (e) { /* corpo não-JSON */ }
    if (!(r.status >= 200 && r.status < 300)) {
      const erro = new Error((json && json.error && json.error.message) || (r.status === 0 ? "Sem conexão com o Google." : `Erro ${r.status}`));
      erro.status = r.status;
      throw erro;
    }
    return json;
  }

  let _config = null;
  async function config() {
    if (_config) return _config;
    if (web) {
      const grav = localStorage.getItem("pitbox_web_gravacao");
      _config = { plataforma: "web", gravacao: grav === "desligada" ? "desligada" : "original", construtor: true, obd: null, latex: false, conta: GoogleWeb.email() };
      return _config;
    }
    _config = nativo ? JSON.parse(nativo.config()) : await (await fetch("/ponte/config")).json();
    return _config;
  }

  async function guardar(tipo, nome, texto) {
    if (web) return GoogleWeb.guardar(tipo, nome, texto);
    if (nativo) return nativo.guardar(tipo, nome, texto);
    await fetch("/ponte/guardar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tipo, nome, texto }) });
  }

  async function registro() {
    if (web) return GoogleWeb.registro();
    if (nativo) return nativo.registro();
    return (await (await fetch("/ponte/registro")).json()).texto;
  }

  /** Construtor (Apps Script na conta do dono, construtor/PITBOX-Construtor.gs): novoCarro, estruturar, enviarFoto.
      A ponte guarda o endereço e o token; a página só manda a ação. */
  async function construtor(pedido) {
    let r;
    if (web) {
      r = await GoogleWeb.construtor(pedido);
    } else if (nativo) {
      r = await new Promise((resolve) => {
        const id = ++seq;
        pendentes[id] = resolve;
        nativo.construtor(id, JSON.stringify(pedido));
      });
    } else {
      const resp = await fetch("/ponte/construtor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(pedido) });
      r = await resp.json();
    }
    let json = null;
    try { json = JSON.parse(r.corpo); } catch (e) { /* não-JSON */ }
    if (!json || !json.ok) throw new Error((json && json.erro) || (r.status === 0 ? "Sem conexão." : `O construtor não respondeu (${r.status}).`));
    return json;
  }

  const miniatura = (id, lado = 600) => (web ? GoogleWeb.miniatura(id, lado) : `/ponte/miniatura/${encodeURIComponent(id)}?s=${lado}`);
  const esquecerConfig = () => { _config = null; };
  const abrirFora = (url) => (nativo ? nativo.abrirFora(url) : window.open(url, "_blank", "noopener"));

  return { google, construtor, config, guardar, registro, miniatura, abrirFora, esquecerConfig, nativo: !!nativo, web };
})();

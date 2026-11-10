/* Convite para instalar o PITBOX (só no modo site, no celular ou no PC). Aparece uma vez, na primeira abertura: no
   Android/Chrome usa o pedido de instalação do navegador (beforeinstallprompt); no iPhone e quando o navegador não
   oferece o pedido, mostra o caminho pelo menu. Nada disso existe no APK nem no modo PC (127.0.0.1). */
const Instalar = (() => {
  const CHAVE = "pitbox.convite-instalar";
  let pedido = null;                       // evento guardado do Chrome
  const instalado = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const ler = () => { try { return localStorage.getItem(CHAVE); } catch { return "erro"; } };
  const gravar = (v) => { try { localStorage.setItem(CHAVE, v); } catch { /* sem armazenamento: aparece de novo, sem problema */ } };

  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); pedido = e; atualizar(); });
  addEventListener("appinstalled", () => { gravar("instalado"); fechar(); });

  function fechar() { const el = document.getElementById("convite-instalar"); if (el) el.remove(); }

  function atualizar() {
    const el = document.getElementById("convite-instalar");
    if (!el) return;
    const b = el.querySelector("[data-instalar]"), passos = el.querySelector(".convite-passos");
    b.hidden = !pedido; passos.hidden = !!pedido;
  }

  function mostrar() {
    if (document.getElementById("convite-instalar")) return;
    const passo = ios
      ? "No Safari, toque em <b>Compartilhar</b> (o quadrado com a seta) e depois em <b>Adicionar à Tela de Início</b>."
      : "No Chrome, toque em <b>⋮</b> (menu) e depois em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.";
    const el = document.createElement("aside");
    el.id = "convite-instalar";
    el.className = "convite-instalar";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Instalar o PITBOX");
    el.innerHTML = `
      <img src="img/icone-64.png" alt="" width="48" height="48">
      <div class="convite-txt">
        <b>Instale o PITBOX no celular</b>
        <span>Abre direto da tela inicial, em tela cheia, como um app.</span>
        <span class="convite-passos">${passo}</span>
      </div>
      <div class="convite-botoes">
        <button class="btn primario" type="button" data-instalar hidden>Instalar</button>
        <button class="btn" type="button" data-depois>Agora não</button>
      </div>`;
    document.body.appendChild(el);
    el.querySelector("[data-depois]").onclick = () => { gravar("dispensado"); fechar(); };
    el.querySelector("[data-instalar]").onclick = async () => {
      if (!pedido) return;
      pedido.prompt();
      const { outcome } = await pedido.userChoice.catch(() => ({ outcome: "dismissed" }));
      pedido = null;
      gravar(outcome === "accepted" ? "instalado" : "dispensado");
      fechar();
    };
    atualizar();
  }

  /** Chamado na partida: só no site, fora do app instalado, na primeira vez. */
  function talvezConvidar() {
    if (!Ponte.web || instalado() || ler()) return;
    gravar("mostrado");                    // "primeira vez": mesmo se fechar a aba, não volta a aparecer
    setTimeout(mostrar, 2600);             // depois da abertura animada
  }

  return { talvezConvidar, mostrar };
})();
Instalar.talvezConvidar();

// Lê o tema salvo; se não houver, segue o tema do sistema
function temaInicial() {
    try {
        const salvo = localStorage.getItem("tema");
        if (salvo === "claro" || salvo === "escuro") return salvo;
    } catch (erro) {
        // armazenamento bloqueado: usa o tema do sistema
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
}

function aplicarTema(tema) {
    document.documentElement.dataset.tema = tema;

    const botao = document.getElementById("botao-tema");
    if (botao) {
        botao.textContent = tema === "escuro" ? "☀️ Modo claro" : "🌙 Modo escuro";
    }
}

// Aplica logo, para a tela não "piscar" clara
aplicarTema(temaInicial());

document.addEventListener("DOMContentLoaded", () => {
    const botaoTema = document.getElementById("botao-tema");
    const botaoMenu = document.getElementById("botao-menu");
    const menu = document.getElementById("menu");

    // Atualiza o texto do botão, que agora já existe
    aplicarTema(document.documentElement.dataset.tema);

    botaoTema?.addEventListener("click", () => {
        const novo = document.documentElement.dataset.tema === "escuro" ? "claro" : "escuro";
        aplicarTema(novo);
        try {
            localStorage.setItem("tema", novo);
        } catch (erro) {
            // o tema muda, só não fica salvo
        }
    });

    botaoMenu?.addEventListener("click", () => {
        menu.hidden = !menu.hidden;
        botaoMenu.setAttribute("aria-expanded", String(!menu.hidden));
    });
});
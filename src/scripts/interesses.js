function prepararInteresses(raiz = document) {
    const interesses = raiz.querySelectorAll('.interesse');
    const pesquisa = raiz.querySelector('#pesquisa');
    const contador = raiz.querySelector('#contador');
    const semInteresses = raiz.querySelector('#sem-interesses');
    const ocultarVazio = contador?.classList.contains('texto-acessivel');

    function atualizarInteresses(mensagem) {
        const quantidade = raiz.querySelectorAll('.interesse.selecionado').length;
        if (!contador) return;
        if (ocultarVazio) contador.classList.toggle('texto-acessivel', !mensagem && quantidade === 0);
        contador.textContent = mensagem || quantidade + ' de 5 selecionados';
    }

    interesses.forEach(function (botao) {
        botao.setAttribute('aria-pressed', String(botao.classList.contains('selecionado')));
        if (botao.dataset.preparado) return;
        botao.dataset.preparado = 'true';
        botao.addEventListener('click', function () {
            const selecionados = raiz.querySelectorAll('.interesse.selecionado');
            if (!botao.classList.contains('selecionado') && selecionados.length >= 5) {
                atualizarInteresses('Você pode selecionar no máximo cinco interesses.');
                return;
            }
            botao.classList.toggle('selecionado');
            botao.setAttribute('aria-pressed', String(botao.classList.contains('selecionado')));
            atualizarInteresses();
        });
    });

    function normalizarPesquisa(texto) {
        return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    }

    if (pesquisa && !pesquisa.dataset.preparado) {
        pesquisa.dataset.preparado = 'true';
        pesquisa.addEventListener('input', function () {
            const texto = normalizarPesquisa(pesquisa.value);
            let visiveis = 0;
            interesses.forEach(function (botao) {
                botao.hidden = botao.disabled || !normalizarPesquisa(botao.textContent).includes(texto);
                if (!botao.hidden) visiveis++;
            });
            raiz.querySelectorAll('.linha-interesses').forEach(function (linha) {
                linha.hidden = !Array.from(linha.querySelectorAll('.interesse')).some(function (botao) { return !botao.hidden; });
            });
            if (semInteresses) semInteresses.hidden = visiveis > 0;
        });
    }
    atualizarInteresses();
}

function coletarInteresses(raiz = document) {
    return Array.from(raiz.querySelectorAll('.interesse.selecionado')).map(function (botao) {
        return botao.textContent.trim();
    });
}

if (!document.getElementById('interessesPerfil')) prepararInteresses();

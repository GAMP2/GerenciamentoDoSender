const modalSolicitacoes = document.getElementById('modal-perfil');
const campoBuscaSolicitacoes = document.getElementById('usuario-busca');
const movimentoReduzidoSolicitacoes = matchMedia('(prefers-reduced-motion: reduce)');
let listasSolicitacoes = { recebidas: null, enviadas: null };
let abaSolicitacoes = 'recebidas';
let resultadoBuscaSolicitacoes = null;
let pedidoSolicitacoes = 0;
let operacaoSolicitacoes = null;
let atualizandoRelacoesSolicitacoes = false;
let confirmacaoSolicitacoes = null;
let origemModalSolicitacoes;
const temporizadoresSolicitacoes = new Set();

function criarElementoSolicitacao(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

function criarBotaoSolicitacao(texto, acao, classe = '') {
    const botao = criarElementoSolicitacao('button', classe, texto);
    botao.type = 'button';
    botao.addEventListener('click', acao);
    return botao;
}

function respostaSolicitacoesAtual(pedido) {
    return document.body.dataset.modo === 'friendship' && (pedido === undefined || pedido === pedidoSolicitacoes);
}

function idValidoSolicitacao(id) {
    return (typeof id === 'string' && id.trim() !== '') || (typeof id === 'number' && Number.isFinite(id));
}

function listaValidaSolicitacoes(lista) {
    return Array.isArray(lista) && lista.every(function (item) {
        return item && idValidoSolicitacao(item.id) && item.perfil && idValidoSolicitacao(item.perfil.id);
    }) && new Set(lista.map(function (item) { return item.id; })).size === lista.length;
}

function atualizarContagemSolicitacoes() {
    ['recebidas', 'enviadas'].forEach(function (aba) {
        const rotulo = aba === 'recebidas' ? 'Recebidas' : 'Enviadas';
        const lista = document.body.dataset.modo === 'findlove' ? [] : listasSolicitacoes[aba];
        document.getElementById('aba-' + aba).textContent = rotulo + (lista ? ' (' + lista.length + ')' : '');
    });
}

function definirEsperaSolicitacoes(esperando) {
    const estatico = document.body.dataset.modo === 'findlove';
    document.querySelector('.conteudo-solicitacoes').setAttribute('aria-busy', String(esperando));
    document.querySelectorAll('#lista-solicitacoes button, #resultado-busca button, #formulario-busca button, #recarregar-solicitacoes, #modal-perfil button').forEach(function (botao) {
        botao.disabled = esperando || estatico || Boolean(botao.closest('.aceita, .removida'));
    });
    campoBuscaSolicitacoes.disabled = estatico || (esperando && operacaoSolicitacoes?.acao !== 'buscar');
    document.querySelector('.barra-busca').hidden = !esperando || abaSolicitacoes !== 'buscar';
}

function mostrarEstadoSolicitacoes(estado, mensagem, pedido) {
    if (!respostaSolicitacoesAtual(pedido)) return;
    const esperando = estado === 'carregando';
    const eraBusca = operacaoSolicitacoes?.acao === 'buscar';
    if (estado === 'erro' && eraBusca) mostrarResultadoBuscaSolicitacoes('erro', null, pedido);
    if (!esperando) operacaoSolicitacoes = null;
    definirEsperaSolicitacoes(esperando);
    const destino = modalSolicitacoes.open ? modalSolicitacoes.querySelector('.mensagem-modal') : document.getElementById('mensagem-solicitacoes');
    destino.textContent = mensagem || '';
    if (abaSolicitacoes !== 'buscar' && listasSolicitacoes[abaSolicitacoes] === null) {
        document.getElementById('titulo-estado-lista').textContent = esperando ? 'Carregando solicitações…' : 'Não foi possível carregar as solicitações.';
        document.getElementById('recarregar-solicitacoes').hidden = esperando;
    }
}

async function solicitarAcaoSolicitacoes(acao, dados, pedido) {
    try {
        if (acao === 'buscar') { await buscarUsuarioSolicitacoes(dados.usuario, pedido); return; }
        if (acao === 'carregar') {
            const listas = await api.carregarSolicitacoes();
            carregarSolicitacoes(listas, pedido);
            return;
        }
        let resposta;
        if (acao === 'enviar') resposta = await api.enviarSolicitacao(dados.perfil.id);
        else resposta = await api.responderSolicitacao(dados.id, acao);
        confirmarAcaoSolicitacao(pedido, { solicitacao: resposta });
    } catch (erro) {
        if (!respostaSolicitacoesAtual(pedido)) return;
        if (erro.status === 401) { location.replace('../../index.html'); return; }
        mostrarEstadoSolicitacoes('erro', erro.message, pedido);
        // O erro de concorrência não é sucesso: as listas são relidas na próxima atualização.
        if (erro.status === 409 || erro.status === 403 || erro.status === 404) listasSolicitacoes = { recebidas: null, enviadas: null };
    }
}

async function buscarUsuarioSolicitacoes(usuario, pedido) {
    try {
        const perfis = await api.buscarUsuario(usuario);
        if (!respostaSolicitacoesAtual(pedido)) return;
        const nome = usuario.replace(/^@/, '').toLocaleLowerCase('pt-BR');
        const perfil = perfis.find(function (pessoa) { return pessoa.username.toLocaleLowerCase('pt-BR') === nome; });
        if (!perfil) { mostrarResultadoBuscaSolicitacoes('indisponivel', null, pedido); return; }
        mostrarResultadoBuscaSolicitacoes('encontrado', {
            perfil: { id: perfil.id, nome: perfil.nome, usuario: '@' + perfil.username, foto: perfil.avatarUrl },
            amizade: perfil.amizade, conexaoId: perfil.conexaoId
        }, pedido);
    } catch (erro) {
        if (!respostaSolicitacoesAtual(pedido)) return;
        if (erro.status === 401) { location.replace('../../index.html'); return; }
        mostrarEstadoSolicitacoes('erro', erro.message, pedido);
    }
}

function pedirAcaoSolicitacoes(acao, alvo = null, origem = null) {
    if (!respostaSolicitacoesAtual() || operacaoSolicitacoes) return;
    if (acao !== 'carregar' && acao !== 'buscar' && !idValidoSolicitacao(alvo?.perfil?.id)) return;
    if (['aceitar', 'recusar', 'cancelar'].includes(acao) && (!idValidoSolicitacao(alvo.id) || !listasSolicitacoes[abaSolicitacoes]?.some(function (item) { return item.id === alvo.id; }))) return;
    if (acao === 'enviar' && (resultadoBuscaSolicitacoes?.amizade !== 'nenhuma' || alvo !== resultadoBuscaSolicitacoes)) return;
    const pedido = ++pedidoSolicitacoes;
    operacaoSolicitacoes = { acao, alvo, origem, aba: abaSolicitacoes, foco: document.activeElement };
    mostrarEstadoSolicitacoes('carregando', acao === 'buscar' ? 'Buscando usuário…' : 'Aguarde…', pedido);
    solicitarAcaoSolicitacoes(acao, acao === 'buscar' ? { usuario: campoBuscaSolicitacoes.value.trim() } : acao === 'carregar' ? { aba: abaSolicitacoes } : alvo, pedido);
}

// Entrada do modelo visual: null significa indisponível; [] é lista vazia confirmada.
function carregarSolicitacoes(dados, pedido) {
    if (!respostaSolicitacoesAtual(pedido)) return;
    listasSolicitacoes = {
        recebidas: listaValidaSolicitacoes(dados?.recebidas) ? dados.recebidas : null,
        enviadas: listaValidaSolicitacoes(dados?.enviadas) ? dados.enviadas : null
    };
    operacaoSolicitacoes = null;
    definirEsperaSolicitacoes(false);
    document.getElementById('mensagem-solicitacoes').textContent = '';
    atualizarContagemSolicitacoes();
    renderizarListaSolicitacoes();
}

function criarAvatarSolicitacao(perfil) {
    const moldura = criarElementoSolicitacao('div', 'avatar-solicitacao');
    const foto = criarElementoSolicitacao('img');
    foto.alt = '';
    foto.hidden = !perfil.foto;
    foto.onerror = function () { foto.hidden = true; };
    if (perfil.foto) foto.src = perfil.foto;
    const inicial = Array.from((perfil.nome || '').trim())[0] || '?';
    moldura.append(foto, criarElementoSolicitacao('span', '', inicial.toLocaleUpperCase('pt-BR')));
    return moldura;
}

function criarCartaoSolicitacao(item, tipo) {
    const perfil = item.perfil;
    const cartao = criarElementoSolicitacao('article', 'cartao-solicitacao');
    cartao.dataset.id = item.id ?? perfil.id;
    const identidade = criarElementoSolicitacao('div', 'identidade-solicitacao');
    identidade.append(criarElementoSolicitacao('h3', '', perfil.nome || 'Perfil'), criarElementoSolicitacao('p', '', tipo === 'buscar' ? perfil.usuario || '' : tipo === 'recebidas' ? 'Solicitação de amizade' : 'Aguardando resposta'));
    const acoes = criarElementoSolicitacao('div', 'acoes-solicitacao');
    const link = criarElementoSolicitacao('a', '', 'Ver perfil');
    link.href = 'tela-inicial.html?perfil=visitante&id=' + encodeURIComponent(perfil.id);
    acoes.appendChild(link);
    if (tipo === 'recebidas') {
        acoes.append(
            criarBotaoSolicitacao('Recusar', function () { abrirConfirmacaoSolicitacao('recusar', item, cartao); }),
            criarBotaoSolicitacao('Aceitar', function () { pedirAcaoSolicitacoes('aceitar', item, cartao); }, 'primario')
        );
    } else if (tipo === 'enviadas') {
        acoes.appendChild(criarBotaoSolicitacao('Cancelar convite', function () { abrirConfirmacaoSolicitacao('cancelar', item, cartao); }, 'cancelar-convite'));
    } else if (item.amizade === 'nenhuma') {
        acoes.appendChild(criarBotaoSolicitacao('Enviar solicitação', function () { pedirAcaoSolicitacoes('enviar', item, cartao); }, 'primario'));
    } else {
        const rotulos = { enviada: 'Aguardando aceitação', amigos: 'Amizade correspondida', recebida: 'Solicitação recebida' };
        acoes.appendChild(criarElementoSolicitacao('span', 'estado-amizade', rotulos[item.amizade] || 'Indisponível'));
    }
    cartao.append(criarAvatarSolicitacao(perfil), identidade, acoes);
    return cartao;
}

function renderizarListaSolicitacoes() {
    if (abaSolicitacoes === 'buscar') return;
    const estatico = document.body.dataset.modo === 'findlove';
    const lista = document.getElementById('lista-solicitacoes');
    lista.replaceChildren();
    const dados = estatico ? [] : listasSolicitacoes[abaSolicitacoes];
    const vazia = dados?.length === 0;
    document.getElementById('estado-lista').hidden = Boolean(dados?.length);
    document.querySelector('#estado-lista .icone-vazio-solicitacoes').hidden = !vazia;
    document.getElementById('recarregar-solicitacoes').hidden = vazia || estatico;
    const recebidas = abaSolicitacoes === 'recebidas';
    document.getElementById('titulo-lista').textContent = (estatico ? 'Interesses ' : 'Convites ') + (recebidas ? 'recebidos' : 'enviados');
    document.getElementById('titulo-estado-lista').textContent = vazia ? 'Nenhuma solicitação ' + (recebidas ? 'recebida' : 'enviada') : 'Não foi possível carregar as solicitações.';
    document.getElementById('descricao-estado-lista').textContent = vazia ? estatico ? 'Nenhuma solicitação por enquanto.' : recebidas ? 'Novos convites de amizade aparecerão aqui.' : 'Seus convites de amizade aparecerão aqui.' : '';
    dados?.forEach(function (item) { lista.appendChild(criarCartaoSolicitacao(item, abaSolicitacoes)); });
}

function mostrarResultadoBuscaSolicitacoes(estado, resultado = null, pedido) {
    if (!respostaSolicitacoesAtual(pedido)) return;
    operacaoSolicitacoes = null;
    definirEsperaSolicitacoes(false);
    const lista = document.getElementById('resultado-busca');
    lista.replaceChildren();
    lista.classList.remove('transicao-resultado');
    const encontrado = estado === 'encontrado' && idValidoSolicitacao(resultado?.perfil?.id);
    resultadoBuscaSolicitacoes = encontrado ? resultado : null;
    document.getElementById('estado-busca').hidden = Boolean(encontrado);
    if (encontrado) lista.appendChild(criarCartaoSolicitacao(resultado, 'buscar'));
    const textos = {
        inicial: ['Encontre um usuário', 'Digite um @ para visualizar o resultado.'],
        invalido: ['Nome de usuário inválido', 'Confira o @ digitado e tente novamente.'],
        indisponivel: ['Usuário indisponível', 'Confira o nome de usuário e tente novamente.'],
        erro: ['Não foi possível buscar o usuário', 'Tente novamente.']
    };
    const texto = textos[estado] || textos.erro;
    document.getElementById('titulo-estado-busca').textContent = texto[0];
    document.getElementById('descricao-estado-busca').textContent = texto[1];
    document.querySelector('#estado-busca .icone-vazio-solicitacoes').hidden = estado === 'inicial';
    campoBuscaSolicitacoes.setAttribute('aria-invalid', String(estado === 'invalido'));
    document.getElementById('mensagem-solicitacoes').textContent = '';
    if (encontrado) { void lista.offsetWidth; lista.classList.add('transicao-resultado'); }
}

function fecharConfirmacaoSolicitacao() {
    modalSolicitacoes.close();
    confirmacaoSolicitacoes = null;
    origemModalSolicitacoes?.focus();
}

function abrirConfirmacaoSolicitacao(acao, item, origem) {
    if (!respostaSolicitacoesAtual() || operacaoSolicitacoes) return;
    confirmacaoSolicitacoes = { acao, item, origem };
    origemModalSolicitacoes = document.activeElement;
    document.getElementById('titulo-modal').textContent = acao === 'cancelar' ? 'Cancelar solicitação?' : 'Recusar solicitação?';
    document.getElementById('descricao-modal').textContent = acao === 'cancelar' ? 'A solicitação pendente será cancelada.' : 'O convite de amizade será recusado.';
    modalSolicitacoes.querySelector('.mensagem-modal').textContent = '';
    document.getElementById('confirmar-solicitacao').textContent = acao === 'cancelar' ? 'Confirmar' : 'Recusar';
    modalSolicitacoes.showModal();
    document.getElementById('voltar-confirmacao').focus();
}

function animarRetiradaSolicitacao(cartao, acao, aba, foco) {
    if (!cartao?.isConnected) { renderizarListaSolicitacoes(); return; }
    const tinhaFoco = cartao.contains(document.activeElement) || cartao.contains(foco);
    function retirar() {
        clearTimeout(temporizador);
        temporizadoresSolicitacoes.delete(temporizador);
        if (!cartao.isConnected) return;
        const devolverFoco = tinhaFoco && (document.activeElement === document.body || cartao.contains(document.activeElement));
        cartao.remove();
        if (aba === abaSolicitacoes && !document.getElementById('lista-solicitacoes').children.length) renderizarListaSolicitacoes();
        if (devolverFoco && aba === abaSolicitacoes) (document.querySelector('#lista-solicitacoes a') || document.getElementById('painel-lista')).focus();
    }
    cartao.querySelectorAll('button').forEach(function (botao) { botao.disabled = true; });
    cartao.classList.add(acao === 'aceitar' ? 'aceita' : 'removida');
    cartao.addEventListener('animationend', retirar, { once: true });
    const temporizador = setTimeout(retirar, movimentoReduzidoSolicitacoes.matches ? 0 : acao === 'aceitar' ? 300 : 250);
    temporizadoresSolicitacoes.add(temporizador);
}

// Chamar somente após sucesso real, com o mesmo pedido local recebido pelo adaptador.
function confirmarAcaoSolicitacao(pedido, resposta = {}) {
    if (!respostaSolicitacoesAtual(pedido) || !operacaoSolicitacoes) return;
    const { acao, alvo, origem, aba, foco } = operacaoSolicitacoes;
    if (!['aceitar', 'recusar', 'cancelar', 'enviar'].includes(acao)) return;
    if (acao === 'enviar' && (!idValidoSolicitacao(resposta.solicitacao?.id) || resposta.solicitacao.perfil?.id !== alvo.perfil.id)) {
        mostrarEstadoSolicitacoes('erro', 'Não foi possível concluir. Tente novamente.', pedido);
        return;
    }
    operacaoSolicitacoes = null;
    definirEsperaSolicitacoes(false);
    if (modalSolicitacoes.open) fecharConfirmacaoSolicitacao();
    if (acao === 'enviar') {
        if (listasSolicitacoes.enviadas && !listasSolicitacoes.enviadas.some(function (item) { return item.id === resposta.solicitacao.id; })) listasSolicitacoes.enviadas.push(resposta.solicitacao);
        mostrarResultadoBuscaSolicitacoes('encontrado', { perfil: alvo.perfil, amizade: 'enviada' });
    } else {
        listasSolicitacoes[aba] = listasSolicitacoes[aba]?.filter(function (item) { return item.id !== alvo.id; }) || null;
        if (resultadoBuscaSolicitacoes?.perfil.id === alvo.perfil.id) resultadoBuscaSolicitacoes.amizade = acao === 'aceitar' ? 'amigos' : 'nenhuma';
        animarRetiradaSolicitacao(origem, acao, aba, foco);
    }
    atualizarContagemSolicitacoes();
    document.getElementById('mensagem-solicitacoes').textContent = { aceitar: 'Solicitação aceita.', recusar: 'Solicitação recusada.', cancelar: 'Convite cancelado.', enviar: 'Solicitação enviada.' }[acao];
}

function invalidarPedidoSolicitacoes() {
    if (operacaoSolicitacoes && !['buscar', 'carregar'].includes(operacaoSolicitacoes.acao)) listasSolicitacoes = { recebidas: null, enviadas: null };
    ++pedidoSolicitacoes;
    operacaoSolicitacoes = null;
    definirEsperaSolicitacoes(false);
    document.getElementById('mensagem-solicitacoes').textContent = '';
}

function selecionarAbaSolicitacoes(aba) {
    if (!respostaSolicitacoesAtual()) return;
    invalidarPedidoSolicitacoes();
    abaSolicitacoes = aba;
    document.querySelectorAll('[role="tab"]').forEach(function (botao) {
        const selecionado = botao.dataset.aba === aba;
        botao.setAttribute('aria-selected', String(selecionado));
        botao.tabIndex = selecionado ? 0 : -1;
    });
    document.getElementById('painel-lista').hidden = aba === 'buscar';
    document.getElementById('painel-busca').hidden = aba !== 'buscar';
    document.getElementById('painel-lista').setAttribute('aria-labelledby', 'aba-' + aba);
    if (aba === 'buscar') mostrarResultadoBuscaSolicitacoes(resultadoBuscaSolicitacoes ? 'encontrado' : 'inicial', resultadoBuscaSolicitacoes);
    else { renderizarListaSolicitacoes(); pedirAcaoSolicitacoes('carregar'); }
}

function alternarModoSolicitacoes(modo) {
    invalidarPedidoSolicitacoes();
    if (modalSolicitacoes.open) fecharConfirmacaoSolicitacao();
    document.body.dataset.modo = modo;
    document.querySelectorAll('.modo-perfil').forEach(function (botao) { botao.setAttribute('aria-pressed', String(botao.dataset.modo === modo)); });
    const estatico = modo === 'findlove';
    document.querySelector('.navegacao-perfil nav').inert = estatico;
    document.querySelector('.marca-perfil').inert = estatico;
    document.querySelectorAll('[role="tab"]').forEach(function (botao) { botao.disabled = estatico; });
    document.querySelector('.descricao-solicitacoes').textContent = estatico ? 'Gerencie seus interesses e matches.' : 'Gerencie seus convites de amizade.';
    document.getElementById('resultado-busca').replaceChildren();
    campoBuscaSolicitacoes.value = '';
    resultadoBuscaSolicitacoes = null;
    if (estatico) {
        abaSolicitacoes = 'recebidas';
        document.querySelectorAll('[role="tab"]').forEach(function (botao) { botao.setAttribute('aria-selected', String(botao.dataset.aba === 'recebidas')); });
        document.getElementById('painel-lista').hidden = false;
        document.getElementById('painel-lista').setAttribute('aria-labelledby', 'aba-recebidas');
        document.getElementById('painel-busca').hidden = true;
        renderizarListaSolicitacoes();
        definirEsperaSolicitacoes(false);
    } else selecionarAbaSolicitacoes('recebidas');
    atualizarContagemSolicitacoes();
}

document.querySelectorAll('[role="tab"]').forEach(function (botao, indice, abas) {
    botao.addEventListener('click', function () { selecionarAbaSolicitacoes(botao.dataset.aba); });
    botao.addEventListener('keydown', function (evento) {
        const teclas = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
        if (!teclas.includes(evento.key)) return;
        evento.preventDefault();
        const destino = evento.key === 'Home' ? 0 : evento.key === 'End' ? abas.length - 1 : (indice + (evento.key === 'ArrowRight' ? 1 : -1) + abas.length) % abas.length;
        selecionarAbaSolicitacoes(abas[destino].dataset.aba);
        abas[destino].focus();
    });
});
document.querySelectorAll('.modo-perfil').forEach(function (botao) { botao.addEventListener('click', function () { alternarModoSolicitacoes(botao.dataset.modo); }); });
document.getElementById('formulario-busca').addEventListener('submit', function (evento) {
    evento.preventDefault();
    if (!respostaSolicitacoesAtual() || operacaoSolicitacoes) return;
    if (!/^@[\p{L}\p{N}_.]+$/u.test(campoBuscaSolicitacoes.value.trim())) {
        mostrarResultadoBuscaSolicitacoes('invalido');
        campoBuscaSolicitacoes.focus();
        return;
    }
    mostrarResultadoBuscaSolicitacoes('inicial');
    pedirAcaoSolicitacoes('buscar');
});
campoBuscaSolicitacoes.addEventListener('input', function () {
    invalidarPedidoSolicitacoes();
    mostrarResultadoBuscaSolicitacoes('inicial');
});
document.getElementById('recarregar-solicitacoes').addEventListener('click', function () { pedirAcaoSolicitacoes('carregar'); });
document.getElementById('voltar-confirmacao').addEventListener('click', fecharConfirmacaoSolicitacao);
document.getElementById('confirmar-solicitacao').addEventListener('click', function () {
    if (confirmacaoSolicitacoes) pedirAcaoSolicitacoes(confirmacaoSolicitacoes.acao, confirmacaoSolicitacoes.item, confirmacaoSolicitacoes.origem);
});
modalSolicitacoes.addEventListener('cancel', function (evento) {
    if (operacaoSolicitacoes) evento.preventDefault();
    else { evento.preventDefault(); fecharConfirmacaoSolicitacao(); }
});
document.getElementById('configuracoes-solicitacoes').addEventListener('click', function () { if (document.body.dataset.modo === 'friendship') window.location.assign('configuracoes.html'); });
window.addEventListener('pagehide', function () { temporizadoresSolicitacoes.forEach(clearTimeout); });
movimentoReduzidoSolicitacoes.addEventListener('change', function () {
    if (movimentoReduzidoSolicitacoes.matches) renderizarListaSolicitacoes();
});
carregarSolicitacoes(null);

async function atualizarRelacoesSolicitacoes() {
    if (!respostaSolicitacoesAtual() || operacaoSolicitacoes || atualizandoRelacoesSolicitacoes || modalSolicitacoes.open || document.visibilityState !== 'visible') return;
    if (abaSolicitacoes === 'buscar') {
        if (resultadoBuscaSolicitacoes && /^@[\p{L}\p{N}_.]+$/u.test(campoBuscaSolicitacoes.value.trim())) pedirAcaoSolicitacoes('buscar');
        return;
    }
    const pedido = pedidoSolicitacoes;
    atualizandoRelacoesSolicitacoes = true;
    try {
        const listas = await api.carregarSolicitacoes();
        if (!operacaoSolicitacoes && !modalSolicitacoes.open) carregarSolicitacoes(listas, pedido);
    } catch (erro) {
        if (!respostaSolicitacoesAtual(pedido) || operacaoSolicitacoes) return;
        if (erro.status === 401) { location.replace('../../index.html'); return; }
        mostrarEstadoSolicitacoes('erro', erro.message, pedido);
    } finally { atualizandoRelacoesSolicitacoes = false; }
}
window.addEventListener('focus', atualizarRelacoesSolicitacoes);
window.addEventListener('pageshow', function (evento) {
    if (!evento.persisted) return;
    if (abaSolicitacoes === 'buscar') mostrarResultadoBuscaSolicitacoes('inicial');
    pedirAcaoSolicitacoes('carregar');
});
window.addEventListener('storage', function (evento) { if (evento.key === 'senderRelacoesAtualizadas') atualizarRelacoesSolicitacoes(); });
setInterval(atualizarRelacoesSolicitacoes, 10000);
pedirAcaoSolicitacoes('carregar');

window.addEventListener('pagehide', function () {
    invalidarPedidoSolicitacoes();
    listasSolicitacoes = { recebidas: null, enviadas: null };
    resultadoBuscaSolicitacoes = null;
    document.getElementById('lista-solicitacoes').replaceChildren();
    document.getElementById('resultado-busca').replaceChildren();
    if (modalSolicitacoes.open) fecharConfirmacaoSolicitacao();
});

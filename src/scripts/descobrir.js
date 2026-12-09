const molduraDescoberta = document.querySelector('.moldura-descoberta');
const cartaoDescoberta = document.querySelector('.cartao-descoberta');
const movimentoReduzidoDescoberta = matchMedia('(prefers-reduced-motion: reduce)');
let dadosDescoberta = null;
let perfisDescoberta = [];
let indiceDescoberta = 0;
let pedidoDescoberta = 0;
let temporizadorConfirmacaoDescoberta;

function idValidoDescoberta(id) {
    return (typeof id === 'string' && id.trim() !== '') || (typeof id === 'number' && Number.isFinite(id));
}

function definirImagemDescoberta(id, url) {
    const imagem = document.getElementById(id);
    imagem.hidden = !url;
    imagem.onerror = function () { imagem.hidden = true; };
    if (url) imagem.src = url;
    else imagem.removeAttribute('src');
}

function atualizarControlesDescoberta() {
    const estatico = document.body.dataset.modo === 'findlove';
    const carregando = molduraDescoberta.getAttribute('aria-busy') === 'true';
    document.getElementById('anterior-descoberta').disabled = estatico || carregando || !dadosDescoberta?.anterior;
    document.getElementById('proximo-descoberta').disabled = estatico || carregando || !dadosDescoberta?.proximo;
    document.getElementById('adicionar-descoberta').disabled = estatico || carregando || !idValidoDescoberta(dadosDescoberta?.perfil?.id) || dadosDescoberta.estado !== 'normal';
    document.getElementById('ver-perfil-descoberta').disabled = estatico || carregando || !idValidoDescoberta(dadosDescoberta?.perfil?.id);
    document.getElementById('recarregar-descoberta').disabled = estatico || carregando;
}

function apresentarPerfilDescoberta(pedido, direcao) {
    const perfil = perfisDescoberta[indiceDescoberta];
    if (!perfil) { renderizarDescoberta({ estado: 'vazio' }, '', pedido); return; }
    let estado = 'normal';
    if (perfil.amizade !== 'nenhuma') estado = 'pendente';
    renderizarDescoberta({
        perfil: { id: perfil.id, nome: perfil.nome, bio: perfil.biografia, foto: perfil.avatarUrl,
            interesses: perfil.interesses.map(function (interesse) { return interesse.nome; }) },
        estado: estado, anterior: indiceDescoberta > 0, proximo: indiceDescoberta < perfisDescoberta.length - 1
    }, direcao, pedido);
}

async function solicitarAcaoDescoberta(acao, perfil, pedido) {
    try {
        if (acao === 'carregar') {
            const perfis = await api.carregarDescoberta();
            if (pedido !== pedidoDescoberta || document.body.dataset.modo !== 'friendship') return;
            perfisDescoberta = perfis;
            const atual = dadosDescoberta?.perfil?.id;
            indiceDescoberta = perfisDescoberta.findIndex(function (pessoa) { return pessoa.id === atual; });
            if (indiceDescoberta < 0) indiceDescoberta = 0;
        } else if (acao === 'adicionar') {
            await api.enviarSolicitacao(perfil.id);
            if (pedido !== pedidoDescoberta || document.body.dataset.modo !== 'friendship') return;
            perfisDescoberta[indiceDescoberta].amizade = 'enviada';
            confirmarConviteDescoberta(perfil.id, pedido);
            return;
        } else if (acao === 'proximo') indiceDescoberta++;
        else if (acao === 'anterior') indiceDescoberta--;
        else { mostrarEstadoDescoberta('erro', 'Esta ação ainda não está disponível.', pedido); return; }
        apresentarPerfilDescoberta(pedido, acao);
    } catch (erro) {
        if (pedido !== pedidoDescoberta || document.body.dataset.modo !== 'friendship') return;
        if (erro.status === 401) { location.replace('../../index.html'); return; }
        mostrarEstadoDescoberta('erro', erro.message, pedido);
    }
}

function pedirAcaoDescoberta(acao) {
    if (document.body.dataset.modo !== 'friendship' || molduraDescoberta.getAttribute('aria-busy') === 'true') return;
    if (acao === 'adicionar' && (!idValidoDescoberta(dadosDescoberta?.perfil?.id) || dadosDescoberta.estado !== 'normal')) return;
    if (acao === 'anterior' && !dadosDescoberta?.anterior) return;
    if (acao === 'proximo' && !dadosDescoberta?.proximo) return;
    const pedido = ++pedidoDescoberta;
    mostrarEstadoDescoberta('carregando', 'Carregando…', pedido);
    solicitarAcaoDescoberta(acao, dadosDescoberta?.perfil || null, pedido);
}

function mostrarEstadoDescoberta(estado, mensagem = '', pedido) {
    if (document.body.dataset.modo !== 'friendship' || (pedido !== undefined && pedido !== pedidoDescoberta)) return;
    molduraDescoberta.setAttribute('aria-busy', String(estado === 'carregando'));
    document.getElementById('mensagem-descoberta').textContent = dadosDescoberta?.perfil ? mensagem : '';
    if (!dadosDescoberta?.perfil) {
        molduraDescoberta.dataset.estado = estado;
        cartaoDescoberta.hidden = true;
        document.getElementById('estado-descoberta').hidden = false;
        document.getElementById('texto-estado-descoberta').textContent = mensagem || (estado === 'vazio' ? 'Nenhum novo perfil por enquanto.' : 'Não foi possível carregar os perfis.');
        document.getElementById('icone-vazio-descoberta').hidden = estado !== 'vazio';
        document.getElementById('recarregar-descoberta').hidden = estado !== 'erro';
    }
    atualizarControlesDescoberta();
}

function preencherInteressesDescoberta(interesses) {
    const lista = document.getElementById('interesses-descoberta');
    lista.replaceChildren();
    const icones = { Música: 'musica', Jogos: 'jogos', Filmes: 'filmes', Fotografia: 'fotografia' };
    interesses.forEach(function (nome) {
        const item = document.createElement('li');
        item.dataset.interesse = nome;
        if (icones[nome]) {
            const icone = document.createElement('span');
            icone.className = 'icone-interesse-descoberta';
            icone.setAttribute('aria-hidden', 'true');
            if (nome === 'Fotografia') {
                icone.classList.add('camera-descoberta');
                ['corpo', 'contorno', 'ponto', 'lente'].forEach(function (parte) {
                    const camada = document.createElement('span');
                    camada.style.setProperty('--icone-interesse', 'url("../assets/images/descobrir-camera-' + parte + '.svg")');
                    icone.appendChild(camada);
                });
            } else icone.style.setProperty('--icone-interesse', 'url("../assets/images/descobrir-' + icones[nome] + '.svg")');
            item.appendChild(icone);
        }
        item.appendChild(document.createTextNode(nome));
        lista.appendChild(item);
    });
    if (!interesses.length) {
        const vazio = document.createElement('li');
        vazio.textContent = 'Nenhum interesse informado';
        lista.appendChild(vazio);
    }
}

function limparAnimacaoDescoberta() {
    clearTimeout(temporizadorConfirmacaoDescoberta);
    cartaoDescoberta.classList.remove('avancar', 'voltar');
    document.querySelector('.confirmacao-descoberta').classList.remove('animar-confirmacao');
}

// Modelo de apresentação local; campos/estados não são contrato aprovado de API.
// Usar apenas perfis Friendship autorizados. anterior/proximo vêm da resposta, não da posição.
function renderizarDescoberta(dados, direcao = '', pedido) {
    if (document.body.dataset.modo !== 'friendship' || (pedido !== undefined && pedido !== pedidoDescoberta)) return;
    limparAnimacaoDescoberta();
    dadosDescoberta = dados;
    molduraDescoberta.setAttribute('aria-busy', 'false');
    document.getElementById('mensagem-descoberta').textContent = '';
    if (!dados?.perfil) {
        mostrarEstadoDescoberta(dados?.estado === 'vazio' ? 'vazio' : 'erro');
        return;
    }
    const perfil = dados.perfil;
    const estado = ['normal', 'enviado', 'pendente'].includes(dados.estado) ? dados.estado : 'pendente';
    dadosDescoberta.estado = estado;
    molduraDescoberta.dataset.estado = estado;
    cartaoDescoberta.hidden = false;
    document.getElementById('estado-descoberta').hidden = true;
    document.getElementById('nome-descoberta').textContent = perfil.nome || 'Perfil';
    document.getElementById('bio-descoberta').textContent = perfil.bio || 'Nenhuma descrição informada.';
    definirImagemDescoberta('foto-descoberta', perfil.foto);
    definirImagemDescoberta('foto-confirmacao', perfil.foto);
    preencherInteressesDescoberta(perfil.interesses || []);
    document.querySelector('.confirmacao-descoberta').hidden = estado !== 'enviado';
    document.getElementById('solicitacao-descoberta').textContent = estado === 'enviado' ? 'Convite enviado!' : estado === 'pendente' ? 'Aguardando aceitação' : '';
    document.getElementById('rotulo-adicionar-descoberta').textContent = estado === 'enviado' ? 'Enviado' : estado === 'pendente' ? 'Pendente' : 'Adicionar';
    document.getElementById('icone-adicionar-descoberta').src = '../assets/images/descobrir-' + (estado === 'enviado' ? 'enviado' : estado === 'pendente' ? 'pendente' : 'adicionar') + '.svg';
    if (direcao === 'proximo' || direcao === 'anterior') {
        // Reinicia a entrada mesmo durante cliques rápidos, sem bloquear pela animação.
        void cartaoDescoberta.offsetWidth;
        cartaoDescoberta.classList.add(direcao === 'proximo' ? 'avancar' : 'voltar');
    }
    atualizarControlesDescoberta();
}

function terminarConfirmacaoDescoberta() {
    if (document.body.dataset.modo !== 'friendship' || dadosDescoberta?.estado !== 'enviado') return;
    renderizarDescoberta({ ...dadosDescoberta, estado: 'pendente' });
}

// Chamar somente após confirmação real do envio; timeout conclui apenas a animação.
function confirmarConviteDescoberta(idPerfil, pedido) {
    if (document.body.dataset.modo !== 'friendship' || pedido !== pedidoDescoberta || dadosDescoberta?.perfil?.id !== idPerfil) return;
    renderizarDescoberta({ ...dadosDescoberta, estado: 'enviado' });
    if (movimentoReduzidoDescoberta.matches) {
        terminarConfirmacaoDescoberta();
        return;
    }
    document.querySelector('.confirmacao-descoberta').classList.add('animar-confirmacao');
    temporizadorConfirmacaoDescoberta = setTimeout(terminarConfirmacaoDescoberta, 1300);
}

function alternarModoDescoberta(modo) {
    ++pedidoDescoberta;
    limparAnimacaoDescoberta();
    if (dadosDescoberta?.estado === 'enviado') dadosDescoberta.estado = 'pendente';
    document.body.dataset.modo = modo;
    document.querySelectorAll('.modo-perfil').forEach(function (botao) {
        botao.setAttribute('aria-pressed', String(botao.dataset.modo === modo));
    });
    document.querySelector('.navegacao-perfil nav').inert = modo === 'findlove';
    document.querySelector('.marca-perfil').inert = modo === 'findlove';
    document.querySelector('h1').textContent = modo === 'findlove' ? 'Descobrir' : 'Descobrir amigos';
    document.title = modo === 'findlove' ? 'Sender - Descobrir' : 'Sender - Descobrir amigos';
    document.querySelector('.coracao-descoberta').hidden = modo !== 'findlove';
    document.getElementById('icone-adicionar-descoberta').hidden = modo === 'findlove';
    if (modo === 'findlove') {
        // Aparência estática com placeholders genéricos, sem reutilizar pessoas de Friendship.
        molduraDescoberta.setAttribute('aria-busy', 'false');
        molduraDescoberta.dataset.estado = 'estatico';
        cartaoDescoberta.hidden = false;
        document.getElementById('estado-descoberta').hidden = true;
        document.getElementById('mensagem-descoberta').textContent = '';
        document.getElementById('nome-descoberta').textContent = 'Perfil';
        document.getElementById('bio-descoberta').textContent = 'Nenhuma descrição informada.';
        definirImagemDescoberta('foto-descoberta', '');
        definirImagemDescoberta('foto-confirmacao', '');
        preencherInteressesDescoberta([]);
        document.querySelector('.confirmacao-descoberta').hidden = true;
        document.getElementById('solicitacao-descoberta').textContent = '';
        document.getElementById('rotulo-adicionar-descoberta').textContent = 'Curtir';
        atualizarControlesDescoberta();
    } else pedirAcaoDescoberta('carregar');
}

['anterior', 'adicionar', 'proximo'].forEach(function (acao) {
    document.getElementById(acao + '-descoberta').addEventListener('click', function () { pedirAcaoDescoberta(acao); });
});
document.getElementById('recarregar-descoberta').addEventListener('click', function () { pedirAcaoDescoberta('carregar'); });
document.getElementById('ver-perfil-descoberta').addEventListener('click', function () {
    if (document.body.dataset.modo !== 'friendship' || !idValidoDescoberta(dadosDescoberta?.perfil?.id)) return;
    location.href = 'tela-inicial.html?perfil=visitante&id=' + encodeURIComponent(dadosDescoberta.perfil.id);
});
document.querySelectorAll('.modo-perfil').forEach(function (botao) {
    botao.addEventListener('click', function () { alternarModoDescoberta(botao.dataset.modo); });
});
document.getElementById('configuracoes-descoberta').addEventListener('click', function () {
    if (document.body.dataset.modo === 'friendship') window.location.assign('configuracoes.html');
});
document.querySelector('.confirmacao-descoberta').addEventListener('animationend', terminarConfirmacaoDescoberta);
movimentoReduzidoDescoberta.addEventListener('change', function () {
    if (movimentoReduzidoDescoberta.matches) terminarConfirmacaoDescoberta();
});
window.addEventListener('pagehide', limparAnimacaoDescoberta);
renderizarDescoberta(null);

window.addEventListener('pageshow', function (evento) { if (evento.persisted) pedirAcaoDescoberta('carregar'); });
pedirAcaoDescoberta('carregar');

function atualizarRelacoesDescoberta() {
    if (document.body.dataset.modo === 'friendship' && document.visibilityState === 'visible'
            && molduraDescoberta.getAttribute('aria-busy') !== 'true') pedirAcaoDescoberta('carregar');
}
window.addEventListener('focus', atualizarRelacoesDescoberta);
window.addEventListener('storage', function (evento) { if (evento.key === 'senderRelacoesAtualizadas') atualizarRelacoesDescoberta(); });

window.addEventListener('pagehide', function () {
    ++pedidoDescoberta;
    perfisDescoberta = [];
    dadosDescoberta = null;
    if (document.body.dataset.modo === 'friendship') {
        cartaoDescoberta.hidden = true;
        molduraDescoberta.setAttribute('aria-busy', 'false');
    }
});

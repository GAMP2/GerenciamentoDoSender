const emEdicaoPerfil = document.body.classList.contains('pagina-edicao');
const visitantePerfil = new URLSearchParams(location.search).get('perfil') === 'visitante';
const modalPerfil = document.getElementById('modal-perfil');
const catalogoInteresses = ['Leitura', 'Esportes', 'Música', 'Jogos', 'Programação', 'Arte', 'Dança', 'Filmes', 'Escrita', 'Anime', 'Gastronomia', 'Fotografia', 'Animais'];
let dadosPerfil = null;
let pedidoPerfil = 0;
let perfilComparado = null;
let rascunhoPerfil = {
    nome: '',
    usuario: '',
    bio: '',
    foto: '',
    banner: '',
    capa: '',
    musica: '',
    artista: '',
    interesses: [],
    destaques: [],
    amizade: 'nenhuma'
};
// Arquivos originais do rascunho; foto/banner/capa e destaque.imagem continuam sendo URLs de prévia.
let arquivosRascunhoPerfil = {
    foto: null,
    banner: null,
    capa: null,
    destaques: []
};
let versaoInicialPerfil = '';
let tipoModalPerfil = '';
let retornoModalPerfil;
let imagemTemporaria = '';
let arquivoTemporarioPerfil = null;
let imagemEmLeitura = '';
let destinoSaidaPerfil = '';
const imagensLocaisPerfil = new Set();

function criarElementoPerfil(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

function criarBotaoPerfil(texto, acao, classe = '') {
    const botao = criarElementoPerfil('button', classe, texto);
    botao.type = 'button';
    botao.addEventListener('click', acao);
    return botao;
}

function mostrarMensagemPerfil(mensagem) {
    const destino = modalPerfil.open ? modalPerfil.querySelector('.mensagem-modal') : document.querySelector('.status-perfil');
    destino.textContent = mensagem;
}

function mostrarEstadoPerfil(estado, mensagem) {
    if (document.body.dataset.modo === 'findlove') return;
    const carregando = estado === 'carregando';
    const conteudo = document.querySelector('.conteudo-perfil');
    conteudo.setAttribute('aria-busy', String(carregando));
    document.querySelectorAll('#recarregar-perfil, #formulario-perfil input, #formulario-perfil textarea, #formulario-perfil button, .acoes-cabecalho button, #acoes-perfil button, #modal-perfil button, #modal-perfil input, #modal-perfil textarea').forEach(function (campo) {
        campo.disabled = carregando || document.body.dataset.modo === 'findlove';
    });
    mostrarMensagemPerfil(mensagem);
}

function adaptarDadosPerfil(resposta) {
    return {
        id: resposta.id, nome: resposta.nome, usuario: resposta.username,
        bio: resposta.biografia || '', foto: resposta.avatarUrl || '', banner: resposta.bannerUrl || '',
        capa: resposta.musicaCapaUrl || '', musica: resposta.musicaTitulo || '', artista: resposta.musicaArtista || '',
        interesses: resposta.interesses.map(function (interesse) { return interesse.nome; }),
        interessesReais: resposta.interesses, interessesEmComum: resposta.interessesEmComum,
        destaques: resposta.destaques.map(function (destaque) {
            return { id: destaque.id, nome: destaque.titulo, imagem: destaque.capaUrl, midia: destaque.midiaUrl };
        }),
        conexaoId: resposta.conexaoId,
        amizade: resposta.amizade
    };
}

function possuiEdicaoNaoTextualPerfil(dados, arquivos) {
    if (arquivos.foto || arquivos.banner || arquivos.capa || arquivos.destaques.some(Boolean)) return true;
    for (const campo of ['foto', 'banner', 'interesses', 'destaques']) {
        if (JSON.stringify(dados[campo]) !== JSON.stringify(dadosPerfil[campo])) return true;
    }
    // Remover a música também remove sua capa no servidor.
    return dados.capa !== dadosPerfil.capa && Boolean(dados.musica.trim() || dados.artista.trim());
}

async function solicitarAcaoPerfil(acao, dados, arquivos = null) {
    if (document.body.dataset.modo === 'findlove') return;
    if (!['carregar', 'salvar', 'adicionar', 'aceitar', 'recusar', 'cancelar-solicitacao', 'desfazer-amizade', 'bloquear'].includes(acao)) {
        mostrarEstadoPerfil('erro', 'Esta ação ainda não está disponível.');
        return;
    }
    if (acao === 'salvar' && possuiEdicaoNaoTextualPerfil(dados, arquivos)) {
        mostrarMensagemPerfil('Salve apenas os textos. Desfaça as alterações de imagens, interesses e destaques.');
        return;
    }
    const pedido = ++pedidoPerfil;
    mostrarEstadoPerfil('carregando', acao === 'salvar' ? 'Salvando perfil…' : 'Carregando perfil…');
    try {
        let resposta;
        let comparado = null;
        if (['adicionar', 'aceitar', 'recusar', 'cancelar-solicitacao', 'desfazer-amizade', 'bloquear'].includes(acao)) {
            if (acao === 'bloquear') {
                await api.bloquearUsuario(dados.id);
                if (pedido !== pedidoPerfil || document.body.dataset.modo === 'findlove') return;
                if (modalPerfil.open) fecharModalPerfil();
                fecharMenuPerfil();
                renderizarPerfil(null, null);
                mostrarEstadoPerfil('pronto', 'Usuário bloqueado.');
                return;
            }
            if (acao === 'adicionar') await api.enviarSolicitacao(dados.id);
            else {
                const operacao = acao === 'cancelar-solicitacao' ? 'cancelar' : acao;
                if (!dados.conexaoId) throw new Error('Atualize o perfil para conferir a relação.');
                await api.responderSolicitacao(dados.conexaoId, operacao);
            }
            if (pedido !== pedidoPerfil || document.body.dataset.modo === 'findlove') return;
            if (modalPerfil.open) fecharModalPerfil();
            fecharMenuPerfil();
            resposta = await api.consultarPerfil(dados.id);
            const sessao = await api.consultarSessao();
            comparado = { id: sessao.id, nome: sessao.nome, foto: sessao.avatarUrl };
        } else if (acao === 'salvar') {
            resposta = await api.salvarPerfil(dadosPerfil.id, {
                nome: dados.nome.trim(), username: dados.usuario.trim(), biografia: dados.bio.trim(),
                musicaTitulo: dados.musica.trim(), musicaArtista: dados.artista.trim()
            });
        } else {
            resposta = await api.consultarPerfil(dados.visitante ? dados.id : null);
            if (dados.visitante && resposta.proprio) {
                if (pedido === pedidoPerfil && document.body.dataset.modo !== 'findlove') location.replace('tela-inicial.html');
                return;
            }
            if (dados.visitante) {
                const sessao = await api.consultarSessao();
                comparado = { id: sessao.id, nome: sessao.nome, foto: sessao.avatarUrl };
            }
        }
        if (pedido !== pedidoPerfil || document.body.dataset.modo === 'findlove') return;
        mostrarEstadoPerfil('pronto', '');
        const perfil = adaptarDadosPerfil(resposta);
        if (emEdicaoPerfil) {
            carregarEdicaoPerfil(perfil);
            document.getElementById('formulario-perfil').hidden = false;
            if (acao === 'salvar') mostrarMensagemPerfil('Perfil salvo.');
            else if (location.hash === '#destaques') abrirModalPerfil('gerenciar');
        } else renderizarPerfil(perfil, comparado);
    } catch (erro) {
        if (pedido !== pedidoPerfil || document.body.dataset.modo === 'findlove') return;
        if (erro.status === 401) {
            dadosPerfil = null;
            versaoInicialPerfil = emEdicaoPerfil ? JSON.stringify(coletarEdicaoPerfil()) : '';
            document.getElementById('visualizacao-perfil')?.setAttribute('hidden', '');
            document.getElementById('formulario-perfil')?.setAttribute('hidden', '');
            location.replace('../../index.html');
            return;
        }
        if (visitantePerfil && [403, 404].includes(erro.status)) {
            if (modalPerfil.open) fecharModalPerfil();
            fecharMenuPerfil();
            renderizarPerfil(null, null);
        }
        mostrarEstadoPerfil('erro', erro.message);
        document.getElementById('recarregar-perfil').hidden = acao === 'salvar';
    }
}

function coletarContextoPerfil() {
    return { id: new URLSearchParams(location.search).get('id'), visitante: visitantePerfil, edicao: emEdicaoPerfil };
}

function pedirLeituraPerfil() {
    if (document.body.dataset.modo === 'findlove' || document.querySelector('.conteudo-perfil').getAttribute('aria-busy') === 'true') return;
    const contexto = coletarContextoPerfil();
    if (contexto.visitante && !contexto.id) { mostrarEstadoPerfil('erro', 'Não foi possível carregar o perfil. Tente novamente.'); return; }
    mostrarEstadoPerfil('carregando', 'Carregando perfil…');
    solicitarAcaoPerfil('carregar', contexto);
}

function definirImagemPerfil(imagem, url) {
    imagem.hidden = !url;
    if (!url) {
        imagem.removeAttribute('src');
        return;
    }
    imagem.onerror = function () {
        imagem.hidden = true;
    };
    imagem.src = url;
}

function criarMolduraDestaquePerfil(url) {
    const moldura = criarElementoPerfil('span', 'moldura-destaque');
    const imagem = criarElementoPerfil('img');
    imagem.alt = '';
    const vazio = criarElementoPerfil('span', 'imagem-ausente', 'Sem imagem');
    moldura.append(imagem, vazio);
    definirImagemPerfil(imagem, url);
    return moldura;
}

function montarNavegacaoPerfil() {
    const barra = document.querySelector('.navegacao-perfil');
    barra.innerHTML = '<a class="marca-perfil" href="tela-inicial.html">Sender</a><div class="linha-identidade" aria-hidden="true"></div>';
    ['Friendship', 'FindLove'].forEach(function (nome) {
        const botao = criarBotaoPerfil(nome, function () {
            if (emEdicaoPerfil && perfilAlterado()) {
                abrirModalPerfil('descartar-modo');
                return;
            }
            alternarModoPerfil(nome === 'FindLove' ? 'findlove' : 'friendship');
        }, 'modo-perfil');
        botao.dataset.modo = nome === 'FindLove' ? 'findlove' : 'friendship';
        botao.setAttribute('aria-pressed', String(nome === 'Friendship'));
        barra.appendChild(botao);
    });
    const nav = criarElementoPerfil('nav');
    const itens = [
        ['Descobrir', 'match.html', 'perfil-descobrir.svg'],
        ['Solicitações', 'busca-amigos.html', 'perfil-solicitacoes.svg'],
        ['Conversas', 'mensagens.html', 'perfil-conversas.svg'],
        ['Meu perfil', 'tela-inicial.html', 'perfil-descobrir.svg'],
        ['Configurações', 'configuracoes.html', 'perfil-configuracoes.svg']
    ];
    itens.forEach(function ([nome, url, icone]) {
        const item = criarElementoPerfil('a', 'item-navegacao');
        item.href = url;
        if (nome === 'Meu perfil') item.setAttribute('aria-current', 'page');
        const imagem = criarElementoPerfil('img', nome === 'Meu perfil' ? 'foto-menu' : '');
        imagem.alt = '';
        imagem.src = '../assets/images/' + icone;
        item.append(imagem, criarElementoPerfil('span', '', nome));
        nav.appendChild(item);
    });
    barra.appendChild(nav);
}

function alternarModoPerfil(modo) {
    if (!['friendship', 'findlove'].includes(modo)) return;
    if (modalPerfil.open) fecharModalPerfil();
    ++pedidoPerfil;
    document.body.dataset.modo = modo;
    document.querySelector('.conteudo-perfil').setAttribute('aria-busy', 'false');
    document.getElementById('recarregar-perfil').hidden = modo === 'findlove' || Boolean(dadosPerfil);
    if (emEdicaoPerfil) document.getElementById('formulario-perfil').hidden = modo === 'findlove';
    document.querySelectorAll('.navegacao-perfil nav, .marca-perfil').forEach(function (elemento) {
        elemento.inert = modo === 'findlove';
    });
    document.querySelectorAll('.modo-perfil').forEach(function (botao) {
        botao.setAttribute('aria-pressed', String(botao.dataset.modo === modo));
    });
    if (modo === 'findlove') {
        definirImagemPerfil(document.querySelector('.foto-menu'), '../assets/images/perfil-descobrir.svg');
        document.getElementById('visualizacao-perfil')?.setAttribute('hidden', '');
        document.querySelectorAll('#formulario-perfil input, #formulario-perfil textarea, #formulario-perfil button, .acoes-cabecalho button').forEach(function (campo) {
            campo.disabled = true;
        });
        mostrarMensagemPerfil('FindLove');
    } else {
        document.querySelectorAll('#formulario-perfil input, #formulario-perfil textarea, #formulario-perfil button, .acoes-cabecalho button').forEach(function (campo) {
            campo.disabled = false;
        });
        pedirLeituraPerfil();
    }
}

function preencherChipsPerfil(lista, interesses, vazio = 'Nenhum interesse informado') {
    lista.replaceChildren();
    interesses.forEach(function (interesse) {
        lista.appendChild(criarElementoPerfil('li', '', interesse));
    });
    if (!interesses.length) lista.appendChild(criarElementoPerfil('li', '', vazio));
}

function preencherDestaquesPerfil(lista, destaques, editar) {
    lista.replaceChildren();
    destaques.forEach(function (destaque, indice) {
        const botao = criarBotaoPerfil(destaque.nome, function () {
            abrirModalPerfil(editar ? 'editar-destaque' : 'visualizar-destaque', indice);
        }, 'destaque-item');
        botao.textContent = '';
        botao.append(criarMolduraDestaquePerfil(destaque.imagem), criarElementoPerfil('span', '', destaque.nome));
        lista.appendChild(botao);
    });
    if (!destaques.length) lista.appendChild(criarElementoPerfil('p', '', 'Nenhum destaque informado.'));
}

function montarAcoesPerfil() {
    const acoes = document.getElementById('acoes-perfil');
    acoes.replaceChildren();
    if (!visitantePerfil) {
        const link = criarElementoPerfil('a', 'botao-perfil', 'Editar perfil');
        link.href = 'editar-perfil.html';
        acoes.appendChild(link);
        return;
    }
    const estado = dadosPerfil.amizade || 'nenhuma';
    if (document.body.dataset.modo === 'findlove') {
        acoes.append(
            criarBotaoPerfil('Enviar interesse', function () {}, 'primario'),
            criarBotaoPerfil('Opções de segurança', function () {}, 'seguranca-perfil')
        );
        return;
    }
    if (estado === 'recebida') {
        acoes.append(
            criarElementoPerfil('span', '', 'Solicitação recebida'),
            criarBotaoPerfil('Recusar', function () {
                solicitarAcaoPerfil('recusar', dadosPerfil);
            }),
            criarBotaoPerfil('Aceitar', function () {
                solicitarAcaoPerfil('aceitar', dadosPerfil);
            }, 'primario')
        );
    } else {
        const rotulo = estado === 'enviada' ? 'Solicitação enviada' : estado === 'amigos' ? 'Amigos' : 'Adicionar amigo';
        const botao = criarBotaoPerfil(rotulo, function () {
            if (estado === 'nenhuma') solicitarAcaoPerfil('adicionar', dadosPerfil);
            else abrirMenuPerfil(estado === 'enviada' ? 'solicitacao' : 'amizade', botao);
        }, 'primario');
        acoes.appendChild(botao);
    }
    const seguranca = criarBotaoPerfil('Opções de segurança', function () {
        abrirMenuPerfil('seguranca', seguranca);
    }, 'seguranca-perfil');
    seguranca.setAttribute('aria-expanded', 'false');
    acoes.appendChild(seguranca);
}

function abrirMenuPerfil(tipo, origem) {
    if (document.body.dataset.modo === 'findlove') return;
    const menu = document.getElementById('menu-perfil');
    const aberto = !menu.hidden && menu.dataset.tipo === tipo;
    document.querySelectorAll('#acoes-perfil [aria-expanded]').forEach(function (b) {
        b.setAttribute('aria-expanded', 'false');
    });
    menu.replaceChildren();
    menu.hidden = aberto;
    origem.setAttribute('aria-expanded', String(!aberto));
    origem.setAttribute('aria-controls', 'menu-perfil');
    menu.dataset.tipo = tipo;
    if (aberto) return;
    let itens;
    if (tipo === 'seguranca') {
        itens = [['Bloquear usuário', 'bloquear'], ['Denunciar perfil', 'denunciar']];
    } else if (tipo === 'solicitacao') {
        itens = [['Cancelar solicitação', 'cancelar-solicitacao']];
    } else {
        itens = [['Desfazer amizade', 'desfazer-amizade']];
    }
    itens.forEach(function ([nome, modal]) {
        menu.appendChild(criarBotaoPerfil(nome, function () {
            fecharMenuPerfil();
            origem.focus();
            abrirModalPerfil(modal);
        }));
    });
    menu.querySelector('button').focus();
}

// Entrada dos dados reais de visualização, após leitura autorizada pela API de Friendship.
function renderizarPerfil(dados, comparado) {
    if (document.body.dataset.modo === 'findlove') return false;
    dadosPerfil = dados;
    document.getElementById('recarregar-perfil').hidden = Boolean(dados);
    perfilComparado = comparado;
    document.body.dataset.visitante = String(visitantePerfil);
    document.querySelector('h1').textContent = visitantePerfil ? 'Perfil de visitante' : 'Meu perfil';
    document.title = visitantePerfil ? 'Sender - Perfil de visitante' : 'Sender - Meu perfil';
    const visualizacao = document.getElementById('visualizacao-perfil');
    if (!visualizacao) return;
    visualizacao.hidden = !dados;
    if (!dados) {
        mostrarMensagemPerfil('Não foi possível carregar o perfil. Tente novamente.');
        return;
    }
    document.querySelector('.status-perfil').textContent = '';
    ['nome', 'usuario', 'bio', 'musica', 'artista'].forEach(function (chave) {
        let texto = dados[chave] || '';
        if (chave === 'usuario' && texto) texto = '@' + texto;
        if (chave === 'bio' && !texto) texto = 'Nenhuma descrição informada.';
        if (chave === 'musica' && !texto) texto = 'Nenhuma música informada.';
        document.querySelector('[data-texto="' + chave + '"]').textContent = texto;
    });
    ['foto', 'banner', 'capa'].forEach(function (chave) {
        definirImagemPerfil(document.querySelector('[data-imagem="' + chave + '"]'), dados[chave]);
    });
    definirImagemPerfil(document.querySelector('.foto-menu'), (visitantePerfil ? comparado?.foto : dados.foto) || '../assets/images/perfil-descobrir.svg');
    montarAcoesPerfil();
    preencherDestaquesPerfil(document.querySelector('[data-lista="destaques"]'), dados.destaques || [], false);
    if (!visitantePerfil) {
        const adicionar = criarElementoPerfil('a', 'destaque-item');
        adicionar.href = 'editar-perfil.html#destaques';
        const icone = criarElementoPerfil('img');
        icone.src = '../assets/images/perfil-adicionar.svg';
        icone.alt = '';
        adicionar.append(icone, criarElementoPerfil('span', '', 'Adicionar'));
        adicionar.setAttribute('aria-label', 'Adicionar destaque');
        document.querySelector('[data-lista="destaques"]').appendChild(adicionar);
    }
    document.getElementById('pessoa-em-comum').hidden = true;
    document.getElementById('titulo-interesses').textContent = visitantePerfil ? 'Interesses de ' + dados.nome + '!' : 'Interesses';
    document.getElementById('texto-em-comum').textContent = '';
    const listaInteresses = document.querySelector('[data-lista="interesses"]');
    listaInteresses.replaceChildren();
    // O servidor compara os UUIDs; aqui apenas apresentamos a classificação recebida.
    dados.interessesReais.forEach(function (interesse) {
        const item = criarElementoPerfil('li', '', interesse.nome);
        item.dataset.interesseId = interesse.id;
        const emComum = visitantePerfil && dados.interessesEmComum.includes(interesse.id);
        item.dataset.emComum = String(emComum);
        if (emComum) {
            item.title = 'Interesse em comum';
            item.setAttribute('aria-label', interesse.nome + ' — interesse em comum');
        }
        listaInteresses.appendChild(item);
    });
    if (!dados.interessesReais.length) listaInteresses.appendChild(criarElementoPerfil('li', '', 'Nenhum interesse informado'));
    if (document.body.dataset.modo === 'findlove') {
        document.querySelectorAll('#visualizacao-perfil button, #visualizacao-perfil a').forEach(function (elemento) {
            elemento.inert = true;
            elemento.setAttribute('aria-disabled', 'true');
        });
    }
}

function coletarEdicaoPerfil() {
    const dados = structuredClone(rascunhoPerfil);
    [['nickname', 'usuario'], ['nomeUsuario', 'nome'], ['bio', 'bio'], ['musica', 'musica'], ['artista', 'artista']].forEach(function ([id, chave]) {
        dados[chave] = document.getElementById(id).value;
    });
    return dados;
}

// Os índices de destaques correspondem aos de coletarEdicaoPerfil().destaques.
// Retorna um novo conjunto de referências, sem clonar nem serializar os File.
function coletarArquivosPerfil() {
    return {
        foto: arquivosRascunhoPerfil.foto,
        banner: arquivosRascunhoPerfil.banner,
        capa: arquivosRascunhoPerfil.capa,
        destaques: [...arquivosRascunhoPerfil.destaques]
    };
}

function perfilAlterado() {
    return emEdicaoPerfil && versaoInicialPerfil !== JSON.stringify(coletarEdicaoPerfil());
}

function atualizarPreviaEdicaoPerfil() {
    ['foto', 'banner', 'capa'].forEach(function (chave) {
        definirImagemPerfil(document.querySelector('[data-imagem="' + chave + '"]'), rascunhoPerfil[chave]);
    });
    preencherChipsPerfil(document.querySelector('[data-lista="interesses"]'), rascunhoPerfil.interesses);
    preencherDestaquesPerfil(document.querySelector('[data-lista="destaques"]'), rascunhoPerfil.destaques, true);
    document.getElementById('contador-bio').textContent = document.getElementById('bio').value.length + '/101';
}

// Carregar os dados reais também redefine o rascunho e descarta seleções locais anteriores.
// Depois de um salvamento real, chamar com os dados e as URLs definitivas retornadas pela API.
function carregarEdicaoPerfil(dados) {
    if (document.body.dataset.modo === 'findlove') return false;
    dadosPerfil = dados;
    document.getElementById('recarregar-perfil').hidden = Boolean(dados);
    rascunhoPerfil = structuredClone(dados || {
        nome: '',
        usuario: '',
        bio: '',
        foto: '',
        banner: '',
        capa: '',
        musica: '',
        artista: '',
        interesses: [],
        destaques: [],
        amizade: 'nenhuma'
    });
    arquivosRascunhoPerfil = {
        foto: null,
        banner: null,
        capa: null,
        destaques: rascunhoPerfil.destaques.map(function () {
            return null;
        })
    };
    definirImagemPerfil(document.querySelector('.foto-menu'), dados?.foto || '../assets/images/perfil-descobrir.svg');
    [['nickname', 'usuario'], ['nomeUsuario', 'nome'], ['bio', 'bio'], ['musica', 'musica'], ['artista', 'artista']].forEach(function ([id, chave]) {
        document.getElementById(id).value = rascunhoPerfil[chave] || '';
    });
    atualizarPreviaEdicaoPerfil();
    versaoInicialPerfil = JSON.stringify(coletarEdicaoPerfil());
    if (!dados) mostrarMensagemPerfil('Não foi possível carregar suas informações. Tente novamente.');
    else document.querySelector('.status-perfil').textContent = '';
    if (modalPerfil.open && tipoModalPerfil === 'gerenciar') abrirModalPerfil('gerenciar');
}

function liberarImagemTemporaria() {
    imagemEmLeitura = '';
    arquivoTemporarioPerfil = null;
    if (imagemTemporaria && imagensLocaisPerfil.has(imagemTemporaria)) {
        URL.revokeObjectURL(imagemTemporaria);
        imagensLocaisPerfil.delete(imagemTemporaria);
    }
    imagemTemporaria = '';
}

function fecharModalPerfil() {
    liberarImagemTemporaria();
    modalPerfil.close();
    retornoModalPerfil?.focus();
}

function botaoModalPerfil(texto, acao, classe) {
    modalPerfil.querySelector('.acoes-modal').appendChild(criarBotaoPerfil(texto, acao, classe));
}

function abrirModalPerfil(tipo, indice = -1) {
    if (document.body.dataset.modo === 'findlove') return;
    const ativo = document.activeElement;
    if (!modalPerfil.contains(ativo)) retornoModalPerfil = ativo;
    liberarImagemTemporaria();
    tipoModalPerfil = tipo;
    const conteudo = document.getElementById('conteudo-modal');
    conteudo.replaceChildren();
    modalPerfil.querySelector('.acoes-modal').replaceChildren();
    modalPerfil.querySelector('.mensagem-modal').textContent = '';
    const titulos = {
        foto: 'Alterar foto',
        banner: 'Alterar banner',
        capa: 'Alterar capa',
        interesses: 'Editar interesses',
        gerenciar: 'Gerenciar destaques',
        'adicionar-destaque': 'Adicionar destaque',
        'editar-destaque': 'Editar destaque',
        'remover-destaque': 'Remover destaque?',
        'remover-musica': 'Remover música?',
        descartar: 'Descartar alterações?',
        'descartar-modo': 'Descartar alterações?',
        'cancelar-solicitacao': 'Cancelar solicitação?',
        'desfazer-amizade': 'Desfazer amizade?',
        bloquear: 'Bloquear usuário?',
        denunciar: 'Denunciar usuário',
        'visualizar-destaque': 'Destaque'
    };
    document.getElementById('titulo-modal').textContent = titulos[tipo];
    const descricoes = {
        foto: 'Escolha uma imagem e confira a prévia.',
        banner: 'Escolha a imagem que aparecerá no topo do perfil.',
        capa: 'Escolha uma imagem para a capa do álbum.',
        interesses: 'Escolha até cinco interesses para seu perfil.',
        gerenciar: 'Adicione, edite ou remova seus destaques.',
        'adicionar-destaque': 'Escolha uma imagem e dê um nome ao destaque.',
        'editar-destaque': 'Altere o nome ou a imagem do destaque.',
        'remover-destaque': 'O destaque será removido do seu perfil.',
        'remover-musica': 'A música do momento deixará de aparecer no perfil.',
        descartar: 'As alterações que ainda não foram salvas serão perdidas.',
        'descartar-modo': 'As alterações que ainda não foram salvas serão perdidas.',
        'cancelar-solicitacao': 'A solicitação pendente será cancelada.',
        'desfazer-amizade': 'A amizade será removida. Você poderá enviar outro convite futuramente.',
        bloquear: 'O usuário não poderá entrar em contato com você. Você poderá gerenciar bloqueios nas configurações.',
        denunciar: 'Selecione o motivo da denúncia.'
    };
    document.getElementById('descricao-modal').textContent = descricoes[tipo] || '';
    if (['foto', 'banner', 'capa', 'adicionar-destaque', 'editar-destaque'].includes(tipo)) montarModalImagemPerfil(tipo, indice);
    else if (tipo === 'interesses') montarModalInteressesPerfil();
    else if (tipo === 'gerenciar') montarModalDestaquesPerfil();
    else if (tipo === 'visualizar-destaque') {
        const destaque = dadosPerfil.destaques[indice];
        document.getElementById('titulo-modal').textContent = destaque.nome;
        const imagem = criarElementoPerfil('img', 'visualizar-destaque');
        imagem.alt = destaque.nome;
        definirImagemPerfil(imagem, destaque.imagem);
        conteudo.appendChild(imagem);
        botaoModalPerfil('Fechar', fecharModalPerfil, 'primario');
    } else if (tipo === 'denunciar') montarModalDenunciaPerfil();
    else montarConfirmacaoPerfil(tipo, indice);
    if (!modalPerfil.open) modalPerfil.showModal();
    modalPerfil.querySelector('input:not([type="file"]), button')?.focus();
}

function montarModalImagemPerfil(tipo, indice) {
    const destaque = rascunhoPerfil.destaques[indice];
    const imagem = criarElementoPerfil('img', 'previa-imagem' + (tipo === 'foto' ? ' previa-foto' : tipo === 'banner' ? ' previa-banner' : tipo.includes('destaque') ? ' previa-destaque' : ''));
    imagem.id = 'previa-modal';
    imagem.alt = 'Prévia da imagem selecionada';
    definirImagemPerfil(imagem, tipo.includes('destaque') ? destaque?.imagem : rascunhoPerfil[tipo]);
    const seletor = criarElementoPerfil('div', 'selecionar-imagem');
    const arquivo = criarElementoPerfil('input');
    arquivo.type = 'file';
    arquivo.id = 'arquivo-perfil';
    arquivo.accept = 'image/jpeg,image/png,image/webp';
    arquivo.setAttribute('aria-label', 'Selecionar arquivo');
    arquivo.addEventListener('change', selecionarImagemPerfil);
    const rotulo = criarElementoPerfil('label', '', 'Selecionar imagem');
    rotulo.htmlFor = arquivo.id;
    seletor.append(arquivo, rotulo);
    const conteudo = document.getElementById('conteudo-modal');
    const moldura = criarElementoPerfil('div', 'moldura-previa');
    moldura.append(imagem, criarElementoPerfil('span', 'imagem-ausente', 'Sem imagem'));
    conteudo.append(moldura, criarElementoPerfil('p', 'tipos-imagem', 'JPG, PNG ou WEBP'), seletor);
    if (tipo.includes('destaque')) {
        const grupo = criarElementoPerfil('div', 'campo-perfil nome-destaque');
        const label = criarElementoPerfil('label', '', 'Nome do destaque');
        label.htmlFor = 'nome-destaque';
        const campo = criarElementoPerfil('input');
        campo.id = 'nome-destaque';
        campo.required = true;
        campo.value = destaque?.nome || '';
        grupo.append(label, campo);
        conteudo.appendChild(grupo);
    }
    botaoModalPerfil('Cancelar', function () {
        if (tipo.includes('destaque')) abrirModalPerfil('gerenciar');
        else fecharModalPerfil();
    });
    botaoModalPerfil('Salvar', function () {
        if (tipo.includes('destaque')) {
            const nome = document.getElementById('nome-destaque');
            nome.setCustomValidity(nome.value.trim() ? '' : 'Informe o nome do destaque.');
            if (!nome.reportValidity()) return;
            const url = imagemTemporaria || destaque?.imagem;
            if (!url) {
                mostrarMensagemPerfil('Selecione uma imagem para o destaque.');
                return;
            }
            const item = { ...destaque, nome: nome.value.trim(), imagem: url };
            if (indice >= 0) {
                rascunhoPerfil.destaques[indice] = item;
                if (arquivoTemporarioPerfil) arquivosRascunhoPerfil.destaques[indice] = arquivoTemporarioPerfil;
            } else {
                rascunhoPerfil.destaques.push(item);
                arquivosRascunhoPerfil.destaques.push(arquivoTemporarioPerfil);
            }
        } else if (imagemTemporaria) {
            rascunhoPerfil[tipo] = imagemTemporaria;
            arquivosRascunhoPerfil[tipo] = arquivoTemporarioPerfil;
        }
        imagemTemporaria = '';
        arquivoTemporarioPerfil = null;
        atualizarPreviaEdicaoPerfil();
        if (tipo.includes('destaque')) abrirModalPerfil('gerenciar');
        else fecharModalPerfil();
        document.querySelector('.status-perfil').textContent = 'Imagem selecionada. Salve as alterações do perfil para concluir.';
    }, 'primario');
}

function selecionarImagemPerfil(evento) {
    const arquivo = evento.target.files[0];
    if (!arquivo) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type)) {
        mostrarMensagemPerfil('Selecione uma imagem JPG, PNG ou WEBP.');
        evento.target.value = '';
        return;
    }
    liberarImagemTemporaria();
    const url = URL.createObjectURL(arquivo);
    imagensLocaisPerfil.add(url);
    imagemEmLeitura = url;
    const tipoSolicitado = tipoModalPerfil;
    const teste = new Image();
    teste.onload = function () {
        if (!modalPerfil.open || tipoModalPerfil !== tipoSolicitado || imagemEmLeitura !== url) {
            URL.revokeObjectURL(url);
            imagensLocaisPerfil.delete(url);
            return;
        }
        imagemTemporaria = url;
        arquivoTemporarioPerfil = arquivo;
        definirImagemPerfil(document.getElementById('previa-modal'), url);
        modalPerfil.querySelector('.mensagem-modal').textContent = '';
    };
    teste.onerror = function () {
        URL.revokeObjectURL(url);
        imagensLocaisPerfil.delete(url);
        if (imagemEmLeitura !== url) return;
        mostrarMensagemPerfil('Não foi possível abrir essa imagem. Escolha outro arquivo.');
    };
    teste.src = url;
}

function montarModalInteressesPerfil() {
    const conteudo = document.getElementById('conteudo-modal');
    conteudo.innerHTML = '<div class="campo-perfil filtro-interesses"><label for="pesquisa">Pesquisar interesses</label><input id="pesquisa" type="search" placeholder="Pesquisar interesses"></div><div class="seletor-interesses"></div><p id="sem-interesses" hidden>Nenhum interesse encontrado.</p><p id="contador" role="status"></p>';
    catalogoInteresses.forEach(function (nome) {
        const botao = criarElementoPerfil('button', 'interesse' + (rascunhoPerfil.interesses.includes(nome) ? ' selecionado' : ''), nome);
        botao.type = 'button';
        conteudo.querySelector('.seletor-interesses').appendChild(botao);
    });
    prepararInteresses(conteudo);
    botaoModalPerfil('Cancelar', fecharModalPerfil);
    botaoModalPerfil('Salvar', function () {
        rascunhoPerfil.interesses = coletarInteresses(conteudo);
        atualizarPreviaEdicaoPerfil();
        fecharModalPerfil();
    }, 'primario');
}

function montarModalDestaquesPerfil() {
    const conteudo = document.getElementById('conteudo-modal');
    const lista = criarElementoPerfil('div', 'lista-gerenciar');
    rascunhoPerfil.destaques.forEach(function (destaque, indice) {
        const linha = criarElementoPerfil('div', 'linha-gerenciar');
        const foto = criarMolduraDestaquePerfil(destaque.imagem);
        const editar = criarBotaoPerfil('Editar', function () {
            abrirModalPerfil('editar-destaque', indice);
        });
        editar.setAttribute('aria-label', 'Editar destaque ' + destaque.nome);
        const remover = criarBotaoPerfil('Remover', function () {
            abrirModalPerfil('remover-destaque', indice);
        });
        remover.setAttribute('aria-label', 'Remover destaque ' + destaque.nome);
        linha.append(foto, criarElementoPerfil('strong', '', destaque.nome), editar, remover);
        lista.appendChild(linha);
    });
    if (!rascunhoPerfil.destaques.length) lista.appendChild(criarElementoPerfil('p', '', 'Nenhum destaque. Adicione o primeiro.'));
    conteudo.appendChild(lista);
    botaoModalPerfil('+ Adicionar destaque', function () {
        abrirModalPerfil('adicionar-destaque');
    });
    botaoModalPerfil('Fechar', fecharModalPerfil, 'primario');
}

function montarConfirmacaoPerfil(tipo, indice) {
    botaoModalPerfil('Cancelar', function () {
        if (tipo === 'remover-destaque') abrirModalPerfil('gerenciar');
        else fecharModalPerfil();
    });
    const rotulo = tipo.startsWith('descartar') ? 'Descartar' : tipo.startsWith('remover') ? 'Remover' : tipo === 'bloquear' ? 'Bloquear' : 'Confirmar';
    botaoModalPerfil(rotulo, function () {
        if (tipo === 'remover-musica') {
            arquivosRascunhoPerfil.capa = null;
            rascunhoPerfil.capa = '';
            document.getElementById('musica').value = '';
            document.getElementById('artista').value = '';
            atualizarPreviaEdicaoPerfil();
            fecharModalPerfil();
        } else if (tipo === 'remover-destaque') {
            arquivosRascunhoPerfil.destaques.splice(indice, 1);
            rascunhoPerfil.destaques.splice(indice, 1);
            atualizarPreviaEdicaoPerfil();
            abrirModalPerfil('gerenciar');
        } else if (tipo.startsWith('descartar')) {
            if (tipo === 'descartar-modo') {
                carregarEdicaoPerfil(dadosPerfil);
                fecharModalPerfil();
                alternarModoPerfil('findlove');
            }
            else {
                versaoInicialPerfil = JSON.stringify(coletarEdicaoPerfil());
                fecharModalPerfil();
                location.href = destinoSaidaPerfil || 'tela-inicial.html';
            }
        } else solicitarAcaoPerfil(tipo, dadosPerfil);
    }, 'perigoso');
}

function montarModalDenunciaPerfil() {
    const conteudo = document.getElementById('conteudo-modal');
    const motivos = criarElementoPerfil('div', 'denuncia-motivos');
    ['Assédio ou ameaças', 'Conteúdo inadequado', 'Spam ou fraude', 'Outro motivo'].forEach(function (motivo) {
        const label = criarElementoPerfil('label');
        const campo = criarElementoPerfil('input');
        campo.type = 'radio';
        campo.name = 'motivo-denuncia';
        campo.value = motivo;
        label.append(campo, document.createTextNode(motivo));
        motivos.appendChild(label);
    });
    const detalhes = criarElementoPerfil('div', 'campo-perfil');
    const area = criarElementoPerfil('textarea');
    area.id = 'detalhes-denuncia';
    area.placeholder = 'Detalhes adicionais (opcional)';
    area.setAttribute('aria-label', 'Detalhes adicionais (opcional)');
    detalhes.appendChild(area);
    conteudo.append(motivos, detalhes);
    botaoModalPerfil('Cancelar', fecharModalPerfil);
    botaoModalPerfil('Denunciar', function () {
        const selecionado = conteudo.querySelector('input:checked');
        if (!selecionado) {
            mostrarMensagemPerfil('Selecione o motivo da denúncia.');
            return;
        }
        solicitarAcaoPerfil('denunciar', { perfil: dadosPerfil, motivo: selecionado.value, detalhes: area.value });
    }, 'perigoso');
}

montarNavegacaoPerfil();
const recarregarPerfil = criarBotaoPerfil('Tentar novamente', pedirLeituraPerfil);
recarregarPerfil.id = 'recarregar-perfil';
document.querySelector('.status-perfil').after(recarregarPerfil);
if (emEdicaoPerfil) {
    carregarEdicaoPerfil(null);
    document.getElementById('formulario-perfil').addEventListener('input', function () {
        document.querySelectorAll('#formulario-perfil input').forEach(function (campo) {
            campo.setCustomValidity('');
        });
        const descricao = document.getElementById('bio');
        descricao.value = descricao.value.slice(0, descricao.maxLength);
        document.getElementById('contador-bio').textContent = descricao.value.length + '/101';
    });
    document.getElementById('formulario-perfil').addEventListener('submit', function (evento) {
        evento.preventDefault();
        if (document.body.dataset.modo === 'findlove') return;
        if (!dadosPerfil) {
            mostrarMensagemPerfil('Não foi possível carregar suas informações. Tente novamente.');
            return;
        }
        ['nickname', 'nomeUsuario'].forEach(function (id) {
            const campo = document.getElementById(id);
            campo.setCustomValidity(campo.value.trim() ? '' : 'Preencha este campo.');
        });
        const artista = document.getElementById('artista');
        const musica = document.getElementById('musica');
        musica.setCustomValidity(artista.value.trim() && !musica.value.trim() ? 'Informe o nome da música.' : '');
        artista.setCustomValidity(musica.value.trim() && !artista.value.trim() ? 'Informe o artista.' : '');
        if (evento.target.reportValidity()) solicitarAcaoPerfil('salvar', coletarEdicaoPerfil(), coletarArquivosPerfil());
    });
    document.querySelectorAll('[data-modal]').forEach(function (botao) {
        botao.addEventListener('click', function () {
            abrirModalPerfil(botao.dataset.modal);
        });
    });
    document.querySelector('[data-acao="cancelar-edicao"]').addEventListener('click', function () {
        destinoSaidaPerfil = 'tela-inicial.html';
        if (perfilAlterado()) abrirModalPerfil('descartar');
        else location.href = destinoSaidaPerfil;
    });
    document.addEventListener('click', function (evento) {
        const link = evento.target.closest('a[href]');
        if (!link || !perfilAlterado() || link.closest('dialog')) return;
        evento.preventDefault();
        destinoSaidaPerfil = link.href;
        abrirModalPerfil('descartar');
    });
    window.addEventListener('beforeunload', function (evento) {
        if (perfilAlterado()) {
            evento.preventDefault();
            evento.returnValue = '';
        }
    });
} else renderizarPerfil(null, null);
modalPerfil.addEventListener('cancel', function (evento) {
    evento.preventDefault();
    if (['adicionar-destaque', 'editar-destaque', 'remover-destaque'].includes(tipoModalPerfil)) abrirModalPerfil('gerenciar');
    else fecharModalPerfil();
});
function fecharMenuPerfil(retornarFoco = false) {
    const menu = document.getElementById('menu-perfil');
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    const origem = document.querySelector('#acoes-perfil [aria-expanded="true"]');
    origem?.setAttribute('aria-expanded', 'false');
    if (retornarFoco) origem?.focus();
}

document.addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape' && !modalPerfil.open) fecharMenuPerfil(true);
});
document.addEventListener('click', function (evento) {
    if (!evento.target.closest('#menu-perfil, #acoes-perfil')) fecharMenuPerfil();
});

window.addEventListener('pagehide', function () {
    imagensLocaisPerfil.forEach(function (url) {
        URL.revokeObjectURL(url);
    });
    imagensLocaisPerfil.clear();
});

window.addEventListener('pageshow', function (evento) {
    if (evento.persisted) pedirLeituraPerfil();
});
window.addEventListener('pagehide', function () {
    ++pedidoPerfil;
    document.querySelector('.conteudo-perfil').setAttribute('aria-busy', 'false');
    document.getElementById('visualizacao-perfil')?.setAttribute('hidden', '');
    document.getElementById('formulario-perfil')?.setAttribute('hidden', '');
});
pedirLeituraPerfil();

function atualizarRelacoesPerfil() {
    if (visitantePerfil && !emEdicaoPerfil && !modalPerfil.open && document.visibilityState === 'visible') pedirLeituraPerfil();
}
window.addEventListener('focus', atualizarRelacoesPerfil);
window.addEventListener('storage', function (evento) { if (evento.key === 'senderRelacoesAtualizadas') atualizarRelacoesPerfil(); });

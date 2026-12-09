const modalConfiguracoes = document.getElementById('modal-perfil');
const formularioConfiguracoes = document.getElementById('formulario-configuracoes');
const mediaTemaConfiguracoes = matchMedia('(prefers-color-scheme: dark)');
let dadosConfiguracoes = null;
let estadoConfiguracoes = 'desconhecido';
let abaConfiguracoes = 'conta';
let geracaoConfiguracoes = 0;
let sequenciaConfiguracoes = 0;
let pedidoConfiguracoes = 0;
let pedidoBloqueadosConfiguracoes = 0;
let bloqueadosConfiguracoes = null;
let estadoBloqueadosConfiguracoes = 'desconhecido';
let operacaoConfiguracoes = null;
let verificacaoConfiguracoes = null;
let tipoModalConfiguracoes = '';
let usuarioDesbloqueioConfiguracoes = null;
let origemModalConfiguracoes = null;
let temaLocalConfiguracoes = lerTemaLocalConfiguracoes();

function criarElementoConfiguracoes(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

function criarBotaoConfiguracoes(texto, acao, classe = '') {
    const botao = criarElementoConfiguracoes('button', classe, texto);
    botao.type = 'button';
    botao.addEventListener('click', acao);
    return botao;
}

function idValidoConfiguracoes(id) {
    return (typeof id === 'string' && id.trim() !== '') || (typeof id === 'number' && Number.isFinite(id));
}

function modoFuncionalConfiguracoes(geracao = geracaoConfiguracoes) {
    return document.body.dataset.modo === 'friendship' && geracao === geracaoConfiguracoes;
}

function avisarConfiguracoes(texto) {
    (modalConfiguracoes.open ? modalConfiguracoes.querySelector('.mensagem-modal') : document.getElementById('aviso-configuracoes')).textContent = texto;
}

function carregarConfiguracoes(dados, contexto) {
    if (!modoFuncionalConfiguracoes(contexto?.geracao) || (contexto && contexto.pedido !== pedidoConfiguracoes)) return false;
    if (!dados || !idValidoConfiguracoes(dados.usuarioId) || (dadosConfiguracoes && dados.usuarioId !== dadosConfiguracoes.usuarioId)) {
        estadoConfiguracoes = 'erro'; renderizarConfiguracoes(); return false;
    }
    dadosConfiguracoes = dados;
    estadoConfiguracoes = 'pronto';
    document.getElementById('aviso-configuracoes').textContent = '';
    const foto = document.getElementById('foto-menu-configuracoes');
    foto.onerror = function () { foto.onerror = null; foto.src = '../assets/images/perfil-descobrir.svg'; };
    foto.src = dados.foto || '../assets/images/perfil-descobrir.svg';
    renderizarConfiguracoes();
    return true;
}

function linhaConfiguracoes(titulo, descricao, controle) {
    const linha = criarElementoConfiguracoes('div', 'linha-configuracao');
    const texto = criarElementoConfiguracoes('div', 'texto-configuracao');
    texto.append(criarElementoConfiguracoes('h3', '', titulo), criarElementoConfiguracoes('p', '', descricao));
    linha.append(texto, controle);
    return linha;
}

function acaoLinhaConfiguracoes(rotulo, tipo, titulo, perigo = false) {
    const botao = criarBotaoConfiguracoes(rotulo, function () { abrirModalConfiguracoes(tipo); }, 'acao-configuracao' + (perigo ? ' perigo' : ''));
    botao.setAttribute('aria-label', rotulo + ' — ' + titulo);
    botao.dataset.servidor = 'true';
    return botao;
}

function interruptorConfiguracoes(grupo, chave, titulo) {
    const valor = dadosConfiguracoes?.[grupo]?.[chave];
    const botao = criarBotaoConfiguracoes('', function () { iniciarAcaoConfiguracoes('preferencia', { grupo, chave, valor: !valor }); }, 'interruptor-configuracao');
    botao.setAttribute('role', 'switch');
    botao.setAttribute('aria-label', titulo + (typeof valor !== 'boolean' ? ' — ainda não carregado' : ''));
    botao.setAttribute('aria-checked', String(valor === true));
    botao.dataset.servidor = 'true'; botao.dataset.desconhecido = String(typeof valor !== 'boolean');
    return botao;
}

function renderizarConfiguracoes() {
    const estatico = !modoFuncionalConfiguracoes();
    const titulos = { conta: 'Conta e segurança', privacidade: 'Privacidade', preferencias: 'Preferências', suporte: 'Suporte' };
    document.getElementById('titulo-configuracoes').textContent = titulos[abaConfiguracoes];
    document.getElementById('painel-configuracoes').setAttribute('aria-labelledby', 'aba-' + abaConfiguracoes);
    document.querySelectorAll('[data-aba]').forEach(function (botao) {
        const atual = botao.dataset.aba === abaConfiguracoes;
        botao.setAttribute('aria-selected', String(atual)); botao.tabIndex = atual ? 0 : -1;
    });
    const estado = document.getElementById('estado-configuracoes');
    estado.hidden = estatico || estadoConfiguracoes === 'pronto';
    estado.querySelector('p').textContent = estadoConfiguracoes === 'carregando' ? 'Carregando configurações…' : estadoConfiguracoes === 'erro' ? 'Não foi possível carregar as configurações.' : 'Dados ainda não carregados.';
    document.getElementById('recarregar-configuracoes').hidden = estadoConfiguracoes === 'carregando';
    document.getElementById('painel-configuracoes').setAttribute('aria-busy', String(estadoConfiguracoes === 'carregando' || Boolean(operacaoConfiguracoes)));
    const linhas = document.getElementById('linhas-configuracoes'); linhas.replaceChildren();
    if (abaConfiguracoes === 'conta') {
        const conta = estatico ? null : dadosConfiguracoes?.conta;
        const email = conta?.email === undefined ? 'Ainda não carregado' : conta.email || 'Não cadastrado';
        const telefone = conta?.telefone === undefined ? 'Ainda não carregado' : conta.telefone || 'Não cadastrado';
        [[ 'E-mail', estatico ? '—' : email, 'Alterar', 'email' ], [ 'Telefone', estatico ? '—' : telefone, conta?.telefone ? 'Alterar' : 'Adicionar', 'telefone' ], [ 'Senha', 'Alterar senha da conta', 'Alterar', 'senha' ], [ 'Sair da conta', 'Encerrar esta sessão', 'Sair', 'sair' ], [ 'Excluir conta', 'Solicitar exclusão dos seus dados', 'Excluir', 'excluir' ]].forEach(function ([titulo, descricao, rotulo, tipo]) {
            const botao = acaoLinhaConfiguracoes(rotulo, tipo, titulo, tipo === 'excluir');
            if (['email', 'telefone'].includes(tipo)) botao.dataset.desconhecido = String(conta?.[tipo] === undefined);
            linhas.appendChild(linhaConfiguracoes(titulo, descricao, botao));
        });
    } else if (abaConfiguracoes === 'privacidade') {
        [['descoberta', 'Aparecer na descoberta', 'Permitir recomendações neste modo'], ['buscaUsuario', 'Permitir busca pelo @', 'Permitir que encontrem seu nome de usuário'], ['statusOnline', 'Mostrar status online', 'Exibir disponibilidade aos contatos'], ['musica', 'Mostrar música do momento', 'Exibir a música selecionada no perfil']].forEach(function ([chave, titulo, descricao]) {
            linhas.appendChild(linhaConfiguracoes(titulo, descricao, interruptorConfiguracoes('privacidade', chave, titulo)));
        });
        linhas.appendChild(linhaConfiguracoes('Usuários bloqueados', 'Gerenciar seus bloqueios', acaoLinhaConfiguracoes('Ver lista', 'bloqueados', 'Usuários bloqueados')));
    } else if (abaConfiguracoes === 'preferencias') {
        const aparencia = criarElementoConfiguracoes('div', 'aparencia-configuracoes');
        aparencia.append(criarElementoConfiguracoes('h3', '', 'Aparência'), criarElementoConfiguracoes('p', '', 'Escolha o tema do aplicativo.'));
        const temas = criarElementoConfiguracoes('div', 'temas-configuracoes'); temas.setAttribute('role', 'radiogroup'); temas.setAttribute('aria-label', 'Tema neste navegador');
        [['claro', 'Claro'], ['escuro', 'Escuro'], ['sistema', 'Sistema']].forEach(function ([tema, nome]) {
            const botao = criarBotaoConfiguracoes('', function () { alterarTemaConfiguracoes(tema); }, 'opcao-tema');
            botao.dataset.tema = tema; botao.setAttribute('role', 'radio'); botao.setAttribute('aria-checked', String(temaLocalConfiguracoes === tema));
            botao.tabIndex = temaLocalConfiguracoes === tema ? 0 : -1;
            botao.addEventListener('keydown', function (evento) {
                if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(evento.key)) return;
                evento.preventDefault();
                const opcoes = ['claro', 'escuro', 'sistema'];
                const indice = evento.key === 'Home' ? 0 : evento.key === 'End' ? 2 : (opcoes.indexOf(tema) + (['ArrowRight', 'ArrowDown'].includes(evento.key) ? 1 : -1) + 3) % 3;
                alterarTemaConfiguracoes(opcoes[indice]);
            });
            botao.setAttribute('aria-label', nome); botao.disabled = estatico;
            const miniatura = criarElementoConfiguracoes('span', 'miniatura-tema'); miniatura.setAttribute('aria-hidden', 'true'); miniatura.append(criarElementoConfiguracoes('i'), criarElementoConfiguracoes('b'));
            botao.append(miniatura, criarElementoConfiguracoes('span', 'nome-tema', nome)); temas.appendChild(botao);
        });
        aparencia.appendChild(temas); linhas.append(aparencia, criarElementoConfiguracoes('h3', 'notificacoes-configuracoes', 'Notificações'));
        [['mensagens', 'Novas mensagens', 'Avisar quando uma mensagem chegar'], ['solicitacoesRecebidas', 'Solicitações recebidas', 'Avisar sobre novos convites'], ['solicitacoesAceitas', 'Solicitações aceitas', 'Avisar quando uma solicitação for aceita']].forEach(function ([chave, titulo, descricao]) {
            linhas.appendChild(linhaConfiguracoes(titulo, descricao, interruptorConfiguracoes('notificacoes', chave, titulo)));
        });
    } else {
        [['ajuda', 'Ajuda e suporte', 'Perguntas frequentes sobre o Sender', 'Abrir'], ['problema', 'Reportar problema', 'Informar um erro no aplicativo', 'Abrir'], ['termos', 'Termos de uso', 'Consultar as regras da plataforma', 'Consultar'], ['privacidade', 'Política de privacidade', 'Entender como os dados são tratados', 'Consultar'], ['sobre', 'Sobre o Sender', 'Versão e créditos do projeto', 'Abrir']].forEach(function ([chave, titulo, descricao, rotulo]) {
            const botao = criarBotaoConfiguracoes(rotulo, function () { abrirSuporteConfiguracoes(chave, titulo); }, 'acao-configuracao');
            botao.setAttribute('aria-label', rotulo + ' — ' + titulo); botao.dataset.servidor = 'true'; linhas.appendChild(linhaConfiguracoes(titulo, descricao, botao));
        });
    }
    atualizarControlesConfiguracoes();
}

function atualizarControlesConfiguracoes() {
    const ocupado = Boolean(operacaoConfiguracoes);
    const pronto = modoFuncionalConfiguracoes() && estadoConfiguracoes === 'pronto';
    document.querySelectorAll('[data-servidor]').forEach(function (botao) { botao.disabled = !pronto || ocupado || botao.dataset.desconhecido === 'true'; });
    document.querySelectorAll('[data-aba], .modo-perfil, .opcao-tema').forEach(function (botao) { botao.disabled = ocupado || (!modoFuncionalConfiguracoes() && !botao.classList.contains('modo-perfil')); });
    formularioConfiguracoes.querySelectorAll('button, input').forEach(function (campo) { campo.disabled = ocupado; });
    formularioConfiguracoes.setAttribute('aria-busy', String(ocupado));
}

function selecionarAbaConfiguracoes(aba) {
    if (!modoFuncionalConfiguracoes() || operacaoConfiguracoes || !['conta', 'privacidade', 'preferencias', 'suporte'].includes(aba)) return;
    abaConfiguracoes = aba; document.getElementById('aviso-configuracoes').textContent = ''; renderizarConfiguracoes();
}

// Preferência exclusiva deste navegador. Não representa persistência de conta.
function lerTemaLocalConfiguracoes() {
    try { const tema = localStorage.getItem('tema'); return ['claro', 'escuro'].includes(tema) ? tema : 'sistema'; }
    catch { return 'sistema'; }
}

function alterarTemaConfiguracoes(tema) {
    if (!modoFuncionalConfiguracoes() || operacaoConfiguracoes || !['claro', 'escuro', 'sistema'].includes(tema)) return;
    temaLocalConfiguracoes = tema;
    aplicarTema(tema === 'sistema' ? mediaTemaConfiguracoes.matches ? 'escuro' : 'claro' : tema);
    let salvo = true;
    try { if (tema === 'sistema') localStorage.removeItem('tema'); else localStorage.setItem('tema', tema); }
    catch { salvo = false; }
    renderizarConfiguracoes();
    avisarConfiguracoes(salvo ? 'Tema aplicado neste navegador.' : 'Tema aplicado. Não foi possível salvar a preferência neste navegador.');
    document.querySelector('.opcao-tema[data-tema="' + tema + '"]')?.focus();
}

function campoModalConfiguracoes(id, rotulo, tipo = 'text', valor = '', somenteLeitura = false) {
    const grupo = criarElementoConfiguracoes('div', 'campo-configuracoes');
    const label = criarElementoConfiguracoes('label', '', rotulo); label.htmlFor = id;
    const campo = criarElementoConfiguracoes('input'); campo.id = id; campo.name = id; campo.type = tipo; campo.value = valor;
    campo.readOnly = somenteLeitura; campo.required = !somenteLeitura;
    campo.autocomplete = tipo === 'password' ? id === 'senha-atual-configuracoes' ? 'current-password' : 'new-password' : tipo === 'email' ? 'email' : tipo === 'tel' ? 'tel' : 'off';
    campo.addEventListener('input', function () {
        formularioConfiguracoes.querySelectorAll('input').forEach(function (entrada) { entrada.setCustomValidity(''); entrada.removeAttribute('aria-invalid'); });
    });
    campo.addEventListener('invalid', function () { campo.setAttribute('aria-invalid', 'true'); });
    grupo.append(label, campo); document.getElementById('campos-configuracoes').appendChild(grupo);
    return campo;
}

function abrirModalConfiguracoes(tipo, usuario = null) {
    if (!modoFuncionalConfiguracoes() || operacaoConfiguracoes || estadoConfiguracoes !== 'pronto') return;
    if (!modalConfiguracoes.open) origemModalConfiguracoes = document.activeElement;
    tipoModalConfiguracoes = tipo;
    usuarioDesbloqueioConfiguracoes = tipo === 'desbloquear' ? usuario : null;
    const textos = {
        email: ['Alterar e-mail', 'Confirme sua senha e informe o novo endereço.', 'Continuar'],
        telefone: ['Alterar telefone', 'Informe o novo número e confirme sua senha.', 'Continuar'],
        senha: ['Alterar senha', 'Escolha uma nova senha para proteger sua conta.', 'Salvar'],
        sair: ['Sair da conta?', 'Você poderá entrar novamente quando quiser.', 'Sair'],
        excluir: ['Excluir conta?', 'Esta ação é permanente. Seu perfil e seus dados serão excluídos.', 'Excluir conta'],
        bloqueados: ['Usuários bloqueados', 'Pessoas bloqueadas não podem entrar em contato com você.', 'Fechar'],
        desbloquear: ['Desbloquear usuário?', 'Desbloquear não restabelece amizades nem conversas automaticamente.', 'Desbloquear'],
        codigo: ['Verificar código', 'Informe o código de confirmação enviado ao novo contato.', 'Confirmar']
    };
    const texto = textos[tipo]; if (!texto) return;
    document.getElementById('titulo-modal').textContent = texto[0]; document.getElementById('descricao-modal').textContent = texto[1];
    document.getElementById('campos-configuracoes').replaceChildren(); modalConfiguracoes.querySelector('.mensagem-modal').textContent = '';
    const acoes = modalConfiguracoes.querySelector('.acoes-modal'); acoes.replaceChildren();
    if (['email', 'telefone'].includes(tipo)) {
        campoModalConfiguracoes('contato-atual-configuracoes', tipo === 'email' ? 'E-mail atual' : 'Telefone atual', 'text', dadosConfiguracoes.conta?.[tipo] || 'Não cadastrado', true);
        campoModalConfiguracoes('novo-contato-configuracoes', tipo === 'email' ? 'Novo e-mail' : 'Novo telefone', tipo === 'email' ? 'email' : 'tel');
        campoModalConfiguracoes('senha-atual-configuracoes', 'Senha atual', 'password');
    } else if (tipo === 'senha') {
        campoModalConfiguracoes('senha-atual-configuracoes', 'Senha atual', 'password');
        campoModalConfiguracoes('nova-senha-configuracoes', 'Nova senha', 'password');
        campoModalConfiguracoes('confirmar-senha-configuracoes', 'Confirmar nova senha', 'password');
    } else if (tipo === 'excluir') {
        campoModalConfiguracoes('confirmacao-excluir-configuracoes', 'Digite EXCLUIR para confirmar').placeholder = 'EXCLUIR';
        campoModalConfiguracoes('senha-atual-configuracoes', 'Senha atual', 'password');
    } else if (tipo === 'codigo') {
        if (!verificacaoConfiguracoes) return;
        campoModalConfiguracoes('codigo-configuracoes', 'Código de verificação').autocomplete = 'one-time-code';
    } else if (tipo === 'bloqueados') renderizarBloqueadosConfiguracoes();
    if (tipo !== 'bloqueados') acoes.appendChild(criarBotaoConfiguracoes('Cancelar', function () {
        if (tipo === 'desbloquear') abrirModalConfiguracoes('bloqueados'); else fecharModalConfiguracoes();
    }));
    const confirmar = criarElementoConfiguracoes('button', tipo === 'excluir' ? 'perigoso' : 'primario', texto[2]); confirmar.type = 'submit'; acoes.appendChild(confirmar);
    if (!modalConfiguracoes.open) modalConfiguracoes.showModal();
    (tipo === 'bloqueados' ? acoes.querySelector('button') : formularioConfiguracoes.querySelector('input:not([readonly]), button'))?.focus();
    if (tipo === 'bloqueados' && bloqueadosConfiguracoes === null && estadoBloqueadosConfiguracoes !== 'carregando') pedirBloqueadosConfiguracoes();
}

function fecharModalConfiguracoes() {
    if (operacaoConfiguracoes) return;
    ++pedidoBloqueadosConfiguracoes;
    if (estadoBloqueadosConfiguracoes === 'carregando') estadoBloqueadosConfiguracoes = 'desconhecido';
    verificacaoConfiguracoes = null; usuarioDesbloqueioConfiguracoes = null; tipoModalConfiguracoes = '';
    modalConfiguracoes.close(); document.getElementById('campos-configuracoes').replaceChildren();
    if (origemModalConfiguracoes?.isConnected) origemModalConfiguracoes.focus();
}

function renderizarBloqueadosConfiguracoes() {
    if (tipoModalConfiguracoes !== 'bloqueados') return;
    const campos = document.getElementById('campos-configuracoes'); campos.replaceChildren();
    document.getElementById('descricao-modal').textContent = estadoBloqueadosConfiguracoes === 'pronto' && bloqueadosConfiguracoes?.length === 0 ? 'Nenhum usuário bloqueado.' : 'Pessoas bloqueadas não podem entrar em contato com você.';
    if (estadoBloqueadosConfiguracoes !== 'pronto') {
        campos.appendChild(criarElementoConfiguracoes('p', 'vazio-bloqueados', estadoBloqueadosConfiguracoes === 'carregando' ? 'Carregando usuários…' : estadoBloqueadosConfiguracoes === 'erro' ? 'Não foi possível carregar a lista.' : 'Lista ainda não carregada.'));
        if (estadoBloqueadosConfiguracoes !== 'carregando') campos.appendChild(criarBotaoConfiguracoes('Tentar novamente', pedirBloqueadosConfiguracoes));
        return;
    }
    if (!bloqueadosConfiguracoes.length) { campos.appendChild(criarElementoConfiguracoes('p', 'vazio-bloqueados', 'Sua lista está vazia.')); return; }
    const lista = criarElementoConfiguracoes('ul', 'lista-bloqueados');
    bloqueadosConfiguracoes.forEach(function (usuario) {
        const item = criarElementoConfiguracoes('li', 'usuario-bloqueado');
        const avatar = criarElementoConfiguracoes('span', 'avatar-bloqueado');
        const foto = criarElementoConfiguracoes('img'); foto.alt = ''; foto.hidden = !usuario.foto;
        foto.onerror = function () { foto.hidden = true; }; if (usuario.foto) foto.src = usuario.foto;
        avatar.append(foto, criarElementoConfiguracoes('span', '', Array.from(usuario.nome || '?')[0]));
        const identidade = criarElementoConfiguracoes('div', 'identidade-bloqueado'); identidade.append(criarElementoConfiguracoes('strong', '', usuario.nome || 'Contato'), criarElementoConfiguracoes('p', '', usuario.usuario || ''));
        const botao = criarBotaoConfiguracoes('Desbloquear', function () { abrirModalConfiguracoes('desbloquear', usuario); });
        botao.setAttribute('aria-label', 'Desbloquear ' + (usuario.nome || usuario.usuario || 'contato'));
        item.append(avatar, identidade, botao); lista.appendChild(item);
    });
    campos.appendChild(lista);
}

function carregarBloqueadosConfiguracoes(usuarios, contexto) {
    if (!modoFuncionalConfiguracoes(contexto?.geracao) || !dadosConfiguracoes || (contexto && (contexto.pedido !== pedidoBloqueadosConfiguracoes || contexto.usuarioId !== dadosConfiguracoes.usuarioId))) return false;
    if (!Array.isArray(usuarios) || usuarios.some(function (u) { return !u || !idValidoConfiguracoes(u.id); }) || new Set(usuarios.map(function (u) { return u.id; })).size !== usuarios.length) {
        estadoBloqueadosConfiguracoes = 'erro'; renderizarBloqueadosConfiguracoes(); return false;
    }
    bloqueadosConfiguracoes = usuarios; estadoBloqueadosConfiguracoes = 'pronto'; renderizarBloqueadosConfiguracoes(); return true;
}

function abrirSuporteConfiguracoes(chave, titulo) {
    if (!modoFuncionalConfiguracoes() || operacaoConfiguracoes) return;
    const recurso = dadosConfiguracoes?.suporte?.[chave];
    if (typeof recurso?.texto === 'string' && recurso.texto.trim()) {
        origemModalConfiguracoes = document.activeElement; tipoModalConfiguracoes = 'suporte';
        document.getElementById('titulo-modal').textContent = titulo; document.getElementById('descricao-modal').textContent = '';
        document.getElementById('campos-configuracoes').replaceChildren(criarElementoConfiguracoes('p', 'texto-suporte-configuracoes', recurso.texto));
        modalConfiguracoes.querySelector('.mensagem-modal').textContent = '';
        modalConfiguracoes.querySelector('.acoes-modal').replaceChildren(criarBotaoConfiguracoes('Fechar', fecharModalConfiguracoes, 'primario'));
        modalConfiguracoes.showModal(); return;
    }
    try {
        const url = new URL(recurso?.url);
        if (url.protocol !== 'https:' || url.username || url.password) throw new Error();
        window.location.assign(url.href);
    } catch { avisarConfiguracoes('Não foi possível abrir este conteúdo. Tente novamente.'); }
}

// Neste incremento, somente a identidade da sessão e a saída usam o servidor.
async function solicitarAcaoConfiguracoes(acao, dados, contexto) {
    try {
        if (acao === 'carregar') {
            const sessao = await api.consultarSessao();
            carregarConfiguracoes({
                usuarioId: sessao.id, foto: sessao.avatarUrl,
                conta: { email: sessao.email, verificado: sessao.verificado }
            }, contexto);
        } else if (acao === 'bloqueados') {
            const usuarios = await api.carregarBloqueados(contexto.usuarioId);
            carregarBloqueadosConfiguracoes(usuarios, contexto);
        } else if (acao === 'desbloquear') {
            await api.desbloquearUsuario(contexto.usuarioId, dados.bloqueadoId);
            confirmarAcaoConfiguracoes(contexto, { usuarioId: contexto.usuarioId, confirmado: true, bloqueadoId: dados.bloqueadoId });
        } else if (acao === 'sair') {
            const sessao = await api.consultarSessao();
            if (!contextoAtualConfiguracoes(contexto)) return;
            if (sessao.id !== contexto.usuarioId) {
                limparDadosConfiguracoes();
                pedirConfiguracoes();
                return;
            }
            await api.sair();
            // Estas flags traduzem exclusivamente a resposta 204 real do endpoint.
            confirmarAcaoConfiguracoes(contexto, { usuarioId: sessao.id, confirmado: true, sessaoEncerrada: true });
        } else falharAcaoConfiguracoes(contexto, 'Esta ação ainda não está disponível.');
    } catch (erro) {
        if (!modoFuncionalConfiguracoes(contexto.geracao)) return;
        if (erro.status === 401) {
            limparDadosConfiguracoes();
            location.replace('../../index.html');
            return;
        }
        falharAcaoConfiguracoes(contexto, erro.message);
    }
}

function pedirConfiguracoes() {
    if (!modoFuncionalConfiguracoes() || operacaoConfiguracoes) return;
    estadoConfiguracoes = 'carregando';
    const contexto = { tipo: 'carregar', geracao: geracaoConfiguracoes, pedido: ++sequenciaConfiguracoes };
    pedidoConfiguracoes = contexto.pedido; renderizarConfiguracoes(); solicitarAcaoConfiguracoes('carregar', {}, contexto);
}

function pedirBloqueadosConfiguracoes() {
    if (!modoFuncionalConfiguracoes() || !dadosConfiguracoes || operacaoConfiguracoes) return;
    estadoBloqueadosConfiguracoes = 'carregando';
    const contexto = { tipo: 'bloqueados', usuarioId: dadosConfiguracoes.usuarioId, geracao: geracaoConfiguracoes, pedido: ++sequenciaConfiguracoes };
    pedidoBloqueadosConfiguracoes = contexto.pedido; renderizarBloqueadosConfiguracoes(); solicitarAcaoConfiguracoes('bloqueados', { usuarioId: dadosConfiguracoes.usuarioId }, contexto);
}

function contextoAtualConfiguracoes(contexto) {
    return contexto && modoFuncionalConfiguracoes(contexto.geracao) && operacaoConfiguracoes?.contexto.pedido === contexto.pedido && contexto.usuarioId === dadosConfiguracoes?.usuarioId;
}

function falharAcaoConfiguracoes(contexto, mensagem = 'Não foi possível concluir. Tente novamente.') {
    if (!contexto || !modoFuncionalConfiguracoes(contexto.geracao)) return;
    if (contexto.tipo === 'carregar') {
        if (contexto.pedido !== pedidoConfiguracoes) return;
        estadoConfiguracoes = 'erro'; renderizarConfiguracoes();
    } else if (contexto.tipo === 'bloqueados') {
        if (contexto.pedido !== pedidoBloqueadosConfiguracoes || contexto.usuarioId !== dadosConfiguracoes?.usuarioId) return;
        estadoBloqueadosConfiguracoes = 'erro'; renderizarBloqueadosConfiguracoes();
    } else {
        if (!contextoAtualConfiguracoes(contexto)) return;
        operacaoConfiguracoes = null;
    }
    atualizarControlesConfiguracoes(); avisarConfiguracoes(mensagem);
}

function iniciarAcaoConfiguracoes(acao, dados = {}) {
    if (!modoFuncionalConfiguracoes() || estadoConfiguracoes !== 'pronto' || operacaoConfiguracoes || !dadosConfiguracoes) return;
    if (!['email', 'telefone', 'senha', 'verificar', 'preferencia', 'desbloquear', 'sair', 'excluir'].includes(acao)) return;
    if (['email', 'telefone'].includes(acao) && (typeof dados.valor !== 'string' || !dados.valor.trim())) return;
    if (acao === 'preferencia' && (!['privacidade', 'notificacoes'].includes(dados.grupo) || typeof dadosConfiguracoes[dados.grupo]?.[dados.chave] !== 'boolean' || typeof dados.valor !== 'boolean')) return;
    if (acao === 'desbloquear' && !bloqueadosConfiguracoes?.some(function (u) { return u.id === dados.bloqueadoId; })) return;
    if (acao === 'verificar' && (!verificacaoConfiguracoes || dados.verificacaoId !== verificacaoConfiguracoes.id)) return;
    const contexto = { tipo: 'acao', usuarioId: dadosConfiguracoes.usuarioId, geracao: geracaoConfiguracoes, pedido: ++sequenciaConfiguracoes };
    // Só metadados necessários à conciliação. Nunca reter senha/código aqui ou em storage.
    operacaoConfiguracoes = { acao, contexto, campo: acao === 'email' || acao === 'telefone' ? acao : verificacaoConfiguracoes?.tipo, valor: dados.valor ?? verificacaoConfiguracoes?.valor, grupo: dados.grupo, chave: dados.chave, bloqueadoId: dados.bloqueadoId };
    atualizarControlesConfiguracoes(); avisarConfiguracoes('Aguarde…');
    solicitarAcaoConfiguracoes(acao, { ...dados, usuarioId: dadosConfiguracoes.usuarioId }, contexto);
}

function confirmarAcaoConfiguracoes(contexto, resposta) {
    if (!contextoAtualConfiguracoes(contexto)) return false;
    if (!resposta || resposta.usuarioId !== contexto.usuarioId) { falharAcaoConfiguracoes(contexto); return false; }
    const operacao = operacaoConfiguracoes;
    const { acao } = operacao;
    let aplicada = false;
    let verificar = false;
    if (['email', 'telefone'].includes(acao) && resposta.verificacao) {
        const v = resposta.verificacao;
        if (idValidoConfiguracoes(v.id) && v.tipo === acao && v.valor === operacao.valor && typeof v.destino === 'string' && v.destino.trim()) {
            verificacaoConfiguracoes = { id: v.id, tipo: acao, valor: v.valor, destino: v.destino }; aplicada = true; verificar = true;
        }
    } else if (['email', 'telefone', 'verificar'].includes(acao)) {
        if (resposta.confirmado === true && typeof operacao.valor === 'string' && operacao.valor.trim() && resposta.conta?.[operacao.campo] === operacao.valor) {
            dadosConfiguracoes.conta = { ...dadosConfiguracoes.conta, [operacao.campo]: resposta.conta[operacao.campo] }; aplicada = true;
        }
    } else if (acao === 'senha') aplicada = resposta.confirmado === true && resposta.senhaAlterada === true;
    else if (acao === 'preferencia') {
        if (resposta.confirmado === true && resposta.grupo === operacao.grupo && resposta.chave === operacao.chave && resposta.valor === operacao.valor) {
            dadosConfiguracoes[operacao.grupo][operacao.chave] = resposta.valor; aplicada = true;
        }
    } else if (acao === 'desbloquear') {
        if (resposta.confirmado === true && resposta.bloqueadoId === operacao.bloqueadoId) {
            bloqueadosConfiguracoes = bloqueadosConfiguracoes.filter(function (u) { return u.id !== operacao.bloqueadoId; }); aplicada = true;
        }
    } else if (acao === 'sair') aplicada = resposta.confirmado === true && resposta.sessaoEncerrada === true;
    else if (acao === 'excluir') aplicada = resposta.confirmado === true && resposta.contaExcluida === true;
    if (!aplicada) { falharAcaoConfiguracoes(contexto); return false; }
    operacaoConfiguracoes = null;
    if (verificar) {
        abrirModalConfiguracoes('codigo');
        document.getElementById('descricao-modal').textContent = 'Informe o código de confirmação enviado para ' + verificacaoConfiguracoes.destino + '.';
    } else if (acao === 'desbloquear') {
        abrirModalConfiguracoes('bloqueados'); avisarConfiguracoes('Usuário desbloqueado.');
    } else {
        if (modalConfiguracoes.open) fecharModalConfiguracoes();
        if (['sair', 'excluir'].includes(acao)) { limparDadosConfiguracoes(); concluirSessaoConfiguracoes(acao); return true; }
        renderizarConfiguracoes(); avisarConfiguracoes('Alteração confirmada.');
    }
    atualizarControlesConfiguracoes();
    return true;
}

function concluirSessaoConfiguracoes(acao) {
    // Somente após revogação/exclusão confirmada pelo servidor.
    window.location.assign('../../index.html');
}

function enviarFormularioConfiguracoes(evento) {
    evento.preventDefault();
    if (operacaoConfiguracoes || !modoFuncionalConfiguracoes()) return;
    if (['bloqueados', 'suporte'].includes(tipoModalConfiguracoes)) { fecharModalConfiguracoes(); return; }
    const dados = {};
    const tipo = tipoModalConfiguracoes;
    const campo = function (id) { return document.getElementById(id); };
    if (['email', 'telefone'].includes(tipo)) {
        const novo = campo('novo-contato-configuracoes'); dados.valor = novo.value.trim();
        // Mesma pré-validação de telefone usada em autenticação; regra definitiva é externa.
        novo.setCustomValidity(tipo === 'telefone' && !/^(\(\d{2}\)|\d{2})\s?\d{4,5}-?\d{4}$/.test(dados.valor) ? 'Digite um telefone válido com DDD.' : '');
        dados.senhaAtual = campo('senha-atual-configuracoes').value;
    } else if (tipo === 'senha') {
        const nova = campo('nova-senha-configuracoes'); const confirmacao = campo('confirmar-senha-configuracoes');
        confirmacao.setCustomValidity(nova.value === confirmacao.value ? '' : 'As senhas precisam ser iguais.');
        dados.senhaAtual = campo('senha-atual-configuracoes').value; dados.novaSenha = nova.value;
    } else if (tipo === 'excluir') {
        const confirmacao = campo('confirmacao-excluir-configuracoes'); confirmacao.setCustomValidity(confirmacao.value === 'EXCLUIR' ? '' : 'Digite EXCLUIR para confirmar.');
        dados.senhaAtual = campo('senha-atual-configuracoes').value;
    } else if (tipo === 'codigo') {
        dados.codigo = campo('codigo-configuracoes').value.trim();
        campo('codigo-configuracoes').setCustomValidity(dados.codigo ? '' : 'Informe o código de verificação.');
        dados.verificacaoId = verificacaoConfiguracoes?.id;
    } else if (tipo === 'desbloquear') dados.bloqueadoId = usuarioDesbloqueioConfiguracoes?.id;
    if (!formularioConfiguracoes.reportValidity()) return;
    iniciarAcaoConfiguracoes(tipo === 'codigo' ? 'verificar' : tipo, dados);
}

function limparDadosConfiguracoes() {
    ++geracaoConfiguracoes; operacaoConfiguracoes = null;
    if (modalConfiguracoes.open) fecharModalConfiguracoes();
    verificacaoConfiguracoes = null; bloqueadosConfiguracoes = null; estadoBloqueadosConfiguracoes = 'desconhecido';
    dadosConfiguracoes = null; estadoConfiguracoes = 'desconhecido';
    document.getElementById('foto-menu-configuracoes').src = '../assets/images/perfil-descobrir.svg';
    document.getElementById('aviso-configuracoes').textContent = ''; renderizarConfiguracoes();
}

function alternarModoConfiguracoes(modo) {
    if (operacaoConfiguracoes || !['friendship', 'findlove'].includes(modo)) return;
    limparDadosConfiguracoes(); document.body.dataset.modo = modo; abaConfiguracoes = 'conta';
    document.querySelectorAll('.modo-perfil').forEach(function (botao) { botao.setAttribute('aria-pressed', String(botao.dataset.modo === modo)); });
    document.querySelectorAll('.navegacao-perfil nav, .marca-perfil').forEach(function (elemento) { elemento.inert = modo === 'findlove'; });
    renderizarConfiguracoes(); if (modo === 'friendship') pedirConfiguracoes();
}

document.querySelectorAll('[data-aba]').forEach(function (botao) {
    botao.addEventListener('click', function () { selecionarAbaConfiguracoes(botao.dataset.aba); });
    botao.addEventListener('keydown', function (evento) {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(evento.key) || operacaoConfiguracoes) return;
        evento.preventDefault();
        const abas = Array.from(document.querySelectorAll('[data-aba]'));
        const indice = evento.key === 'Home' ? 0 : evento.key === 'End' ? abas.length - 1 : (abas.indexOf(botao) + (evento.key === 'ArrowDown' ? 1 : -1) + abas.length) % abas.length;
        selecionarAbaConfiguracoes(abas[indice].dataset.aba); abas[indice].focus();
    });
});
document.querySelectorAll('.modo-perfil').forEach(function (botao) { botao.addEventListener('click', function () { alternarModoConfiguracoes(botao.dataset.modo); }); });
document.getElementById('recarregar-configuracoes').addEventListener('click', pedirConfiguracoes);
formularioConfiguracoes.addEventListener('submit', enviarFormularioConfiguracoes);
modalConfiguracoes.addEventListener('cancel', function (evento) { evento.preventDefault(); if (!operacaoConfiguracoes) { if (tipoModalConfiguracoes === 'desbloquear') abrirModalConfiguracoes('bloqueados'); else fecharModalConfiguracoes(); } });
mediaTemaConfiguracoes.addEventListener('change', function () { if (temaLocalConfiguracoes === 'sistema') aplicarTema(mediaTemaConfiguracoes.matches ? 'escuro' : 'claro'); });
window.addEventListener('storage', function (evento) { if (evento.key === 'tema' || evento.key === null) { temaLocalConfiguracoes = lerTemaLocalConfiguracoes(); aplicarTema(temaInicial()); renderizarConfiguracoes(); } });
window.addEventListener('pagehide', limparDadosConfiguracoes);
window.addEventListener('pageshow', function (evento) {
    if (evento.persisted) pedirConfiguracoes();
});
renderizarConfiguracoes();

pedirConfiguracoes();

window.addEventListener('storage', function (evento) {
    if (evento.key === 'senderRelacoesAtualizadas' && modoFuncionalConfiguracoes() && !operacaoConfiguracoes) {
        bloqueadosConfiguracoes = null;
        if (tipoModalConfiguracoes === 'bloqueados' && modalConfiguracoes.open) pedirBloqueadosConfiguracoes();
    }
});

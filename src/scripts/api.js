// O servidor de desenvolvimento serve o front na porta 4173; no JAR, a API usa a mesma origem.
const frontLocal = location.port === '4173' && ['127.0.0.1', 'localhost'].includes(location.hostname);
const enderecoApi = frontLocal ? location.protocol + '//' + location.hostname + ':8080' : '';

async function requisitarApi(caminho, metodo = 'GET', dados) {
    const controle = new AbortController();
    const prazo = setTimeout(function () { controle.abort(); }, 20000);
    const opcoes = {
        method: metodo,
        credentials: 'include',
        cache: 'no-store',
        signal: controle.signal,
        headers: { 'Accept': 'application/json', 'X-Sender-Request': '1' }
    };
    if (dados !== undefined) {
        if (dados instanceof FormData) {
            opcoes.body = dados;
        } else {
            opcoes.headers['Content-Type'] = 'application/json';
            opcoes.body = JSON.stringify(dados);
        }
    }
    try {
        const resposta = await fetch(enderecoApi + caminho, opcoes);
        const texto = await resposta.text();
        let conteudo = null;
        if (texto && resposta.headers.get('Content-Type')?.includes('json')) {
            conteudo = JSON.parse(texto);
        }
        if (!resposta.ok) {
            let mensagem = 'Não foi possível concluir. Tente novamente.';
            if (resposta.status === 401) mensagem = 'Entre na sua conta para continuar.';
            if (resposta.status === 400) mensagem = 'Confira os dados informados.';
            if (typeof conteudo?.mensagem === 'string') mensagem = conteudo.mensagem;
            const erro = new Error(mensagem);
            erro.status = resposta.status;
            throw erro;
        }
        if (texto && conteudo === null) {
            throw new Error('Não foi possível ler a resposta. Tente novamente.');
        }
        return conteudo;
    } catch (erro) {
        if (erro.status) throw erro;
        if (erro.name === 'AbortError') throw new Error('A resposta demorou. Tente novamente.');
        throw new Error('Não foi possível conectar. Tente novamente.');
    } finally {
        clearTimeout(prazo);
    }
}

function entrarApi(login, senha) {
    return requisitarApi('/auth/login', 'POST', { login: login, senha: senha });
}

function consultarSessaoApi() {
    return requisitarApi('/auth/sessao');
}

function sairApi() {
    return requisitarApi('/auth/logout', 'POST');
}

function iniciarCadastroApi(dados) {
    return requisitarApi('/usuarios/cadastro', 'POST', { email: dados.email.trim(), telefone: dados.telefone.trim(), senha: dados.senha });
}

function consultarCadastroApi() {
    return requisitarApi('/usuarios/cadastro');
}

function verificarEmailCadastroApi(codigo) {
    return requisitarApi('/usuarios/cadastro/verificar', 'POST', { codigo: codigo });
}

function reenviarEmailCadastroApi() {
    return requisitarApi('/usuarios/cadastro/reenviar', 'POST');
}

function salvarPerfilCadastroApi(dados) {
    return requisitarApi('/usuarios/cadastro/perfil', 'POST', {
        username: dados.nickname.trim(), nome: dados.nomeUsuario.trim(), genero: dados.genero
    });
}

function salvarPessoaisCadastroApi(dados) {
    return requisitarApi('/usuarios/cadastro/pessoais', 'POST', {
        nomeCompleto: dados.nomeCompleto.trim(), dtNasc: dados.dataNascimento
    });
}

function carregarInteressesCadastroApi() {
    return requisitarApi('/interesses');
}

async function concluirCadastroApi(interesses) {
    await requisitarApi('/usuarios/cadastro/interesses', 'POST', interesses);
    return requisitarApi('/usuarios', 'POST');
}

function consultarPerfilApi(id) {
    if (id) return requisitarApi('/usuarios/' + encodeURIComponent(id));
    return requisitarApi('/usuarios/perfil');
}

function salvarPerfilApi(id, dados) {
    return requisitarApi('/usuarios/' + encodeURIComponent(id), 'PATCH', dados);
}

async function carregarDescobertaApi() {
    const sessao = await consultarSessaoApi();
    return requisitarApi('/usuarios/' + encodeURIComponent(sessao.id) + '/feed');
}

function buscarUsuarioApi(usuario) {
    return requisitarApi('/usuarios/buscar?username=' + encodeURIComponent(usuario));
}

function adaptarConexaoApi(conexao) {
    return { id: conexao.id, perfil: { id: conexao.perfilId, nome: conexao.nome,
        usuario: '@' + conexao.username, foto: conexao.avatarUrl }, status: conexao.status };
}

function notificarRelacoesApi() {
    // Somente aviso de atualização entre abas; não contém identidade ou dados de autenticação.
    try { localStorage.setItem('senderRelacoesAtualizadas', String(Date.now())); } catch (erro) { /* A operação real já foi confirmada. */ }
}

async function enviarSolicitacaoApi(perfilId) {
    const resposta = await requisitarApi('/conexoes/solicitar?usuarioBId=' + encodeURIComponent(perfilId), 'POST');
    if (resposta.status !== 'PENDENTE') throw new Error('Atualize a tela para conferir o convite.');
    notificarRelacoesApi();
    return adaptarConexaoApi(resposta);
}

async function responderSolicitacaoApi(id, acao) {
    let caminho = acao;
    if (acao === 'cancelar' || acao === 'desfazer-amizade') caminho = 'encerrar';
    if (!['aceitar', 'recusar', 'encerrar'].includes(caminho)) throw new Error('Esta ação não está disponível.');
    const resposta = await requisitarApi('/conexoes/' + encodeURIComponent(id) + '/' + caminho, 'PATCH');
    const estados = { aceitar: 'ATIVA', recusar: 'RECUSADA', encerrar: 'ENCERRADA' };
    if (resposta.status !== estados[caminho]) throw new Error('Atualize a tela para conferir a relação.');
    notificarRelacoesApi();
    return adaptarConexaoApi(resposta);
}

async function carregarSolicitacoesApi() {
    const sessao = await consultarSessaoApi();
    const listas = await Promise.all([
        requisitarApi('/conexoes/pendentes/recebidas/' + encodeURIComponent(sessao.id)),
        requisitarApi('/conexoes/pendentes/enviadas/' + encodeURIComponent(sessao.id))
    ]);
    return { recebidas: listas[0].map(adaptarConexaoApi), enviadas: listas[1].map(adaptarConexaoApi) };
}

async function bloquearUsuarioApi(perfilId) {
    const sessao = await consultarSessaoApi();
    const resposta = await requisitarApi('/bloqueios', 'POST', { idBloqueador: sessao.id, idBloqueado: perfilId });
    if (resposta.idBloqueador !== sessao.id || resposta.idBloqueado !== perfilId) throw new Error('Atualize a tela para conferir o bloqueio.');
    notificarRelacoesApi();
    return resposta;
}

async function carregarBloqueadosApi(usuarioId) {
    const resposta = await requisitarApi('/bloqueios/usuario/' + encodeURIComponent(usuarioId));
    return resposta.map(function (bloqueio) {
        return { id: bloqueio.idBloqueado, nome: bloqueio.nome, usuario: '@' + bloqueio.username, foto: bloqueio.avatarUrl };
    });
}

async function desbloquearUsuarioApi(usuarioId, perfilId) {
    await requisitarApi('/bloqueios?idBloqueador=' + encodeURIComponent(usuarioId) + '&idBloqueado=' + encodeURIComponent(perfilId), 'DELETE');
    notificarRelacoesApi();
}

async function carregarConversasApi() {
    const sessao = await consultarSessaoApi();
    const id = encodeURIComponent(sessao.id);
    const [amizades, lista] = await Promise.all([
        requisitarApi('/conexoes/ativas/' + id),
        requisitarApi('/conversas/usuario/' + id)
    ]);
    const contatos = amizades.map(function (amizade) {
        return { id: amizade.id, perfilId: amizade.perfilId, nome: amizade.nome,
            usuario: amizade.username ? '@' + amizade.username : '', foto: amizade.avatarUrl };
    });
    const conexoes = new Set(contatos.map(function (contato) { return contato.id; }));
    const conversas = lista.filter(function (conversa) { return conexoes.has(conversa.conexaoId); }).map(function (conversa) {
        return { id: conversa.id, contatoId: conversa.conexaoId };
    });
    return { usuarioId: sessao.id, contatos, conversas };
}

async function iniciarConversaApi(usuarioId, contato) {
    const resposta = await requisitarApi('/conversas', 'POST', { idUsuario1: usuarioId, idUsuario2: contato.perfilId });
    if (!resposta?.id || resposta.conexaoId !== contato.id) throw new Error('Atualize a lista para abrir esta conversa.');
    return { id: resposta.id, contatoId: resposta.conexaoId };
}

function adaptarMensagemApi(mensagem) {
    return { id: mensagem.id, conversaId: mensagem.conversaId, autorId: mensagem.remetenteId,
        texto: mensagem.conteudoTexto, dataHora: mensagem.enviadoEm, status: mensagem.lidoEm ? 'lida' : 'enviada' };
}

async function carregarMensagensApi(id) {
    const mensagens = await requisitarApi('/mensagens/conversa/' + encodeURIComponent(id));
    return mensagens.map(adaptarMensagemApi);
}

async function enviarMensagemApi(conversaId, remetenteId, conteudoTexto) {
    const resposta = await requisitarApi('/mensagens', 'POST', { conversaId, remetenteId, conteudoTexto });
    if (!resposta?.id || resposta.conversaId !== conversaId || resposta.remetenteId !== remetenteId) {
        throw new Error('O envio não pôde ser confirmado.');
    }
    return adaptarMensagemApi(resposta);
}

const api = {
    carregarConversas: carregarConversasApi,
    iniciarConversa: iniciarConversaApi,
    carregarMensagens: carregarMensagensApi,
    enviarMensagem: enviarMensagemApi,
    bloquearUsuario: bloquearUsuarioApi,
    carregarBloqueados: carregarBloqueadosApi,
    desbloquearUsuario: desbloquearUsuarioApi,
    enviarSolicitacao: enviarSolicitacaoApi,
    responderSolicitacao: responderSolicitacaoApi,
    carregarSolicitacoes: carregarSolicitacoesApi,
    carregarDescoberta: carregarDescobertaApi,
    buscarUsuario: buscarUsuarioApi,
    consultarPerfil: consultarPerfilApi,
    salvarPerfil: salvarPerfilApi,
    entrar: entrarApi,
    consultarSessao: consultarSessaoApi,
    sair: sairApi,
    iniciarCadastro: iniciarCadastroApi,
    consultarCadastro: consultarCadastroApi,
    verificarEmailCadastro: verificarEmailCadastroApi,
    reenviarEmailCadastro: reenviarEmailCadastroApi,
    salvarPerfilCadastro: salvarPerfilCadastroApi,
    salvarPessoaisCadastro: salvarPessoaisCadastroApi,
    carregarInteressesCadastro: carregarInteressesCadastroApi,
    concluirCadastro: concluirCadastroApi
};

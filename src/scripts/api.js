// Ambiente local: manter o mesmo hostname usado para abrir o front-end.
const enderecoApi = location.protocol + '//' + location.hostname + ':8080';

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

const api = {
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

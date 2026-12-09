// Testes reais das operacoes independentes; nao cria SMTP nem confirma e-mail.
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const origem = 'http://127.0.0.1:4173';
let verificacoes = 0;
function confirmar(condicao, mensagem) {
    if (!condicao) throw new Error(mensagem);
    verificacoes++;
}
async function pedir(caminho, cliente, metodo = 'GET', dados, cabecalhosExtras = {}) {
    const cabecalhos = { Origin: origem, 'X-Sender-Request': '1', ...cabecalhosExtras };
    if (cliente.cookie) cabecalhos.Cookie = cliente.cookie;
    if (dados !== undefined) cabecalhos['Content-Type'] = 'application/json';
    const opcoes = { method: metodo, headers: cabecalhos, signal: AbortSignal.timeout(10000) };
    if (dados !== undefined) opcoes.body = JSON.stringify(dados);
    const resposta = await fetch('http://127.0.0.1:8080' + caminho, opcoes);
    const texto = await resposta.text();
    let conteudo = null;
    if (texto && resposta.headers.get('Content-Type')?.includes('json')) conteudo = JSON.parse(texto);
    const cookie = resposta.headers.get('Set-Cookie');
    if (cookie) cliente.cookie = cookie.split(';')[0];
    confirmar(!/"(senha|senhaHash|codigo|token)"\s*:/i.test(texto), 'Resposta contem segredo.');
    return { status: resposta.status, dados: conteudo };
}
async function executar() {
    const clienteA = { cookie: '' };
    const clienteB = { cookie: '' };
    const cadastro = {
        email: 'cadastro.' + randomUUID().slice(0, 8) + '@example.test',
        telefone: '119' + String(Math.floor(Math.random() * 100000000)).padStart(8, '0'),
        senha: 'senha123'
    };
    let resposta = await pedir('/usuarios/cadastro', clienteA);
    confirmar(resposta.status === 200 && resposta.dados.etapa === 'cadastro', 'Estado inicial incorreto.');
    resposta = await pedir('/usuarios', clienteA, 'POST', { verificado: true });
    confirmar(resposta.status === 409, 'Criacao direta sem sessao de cadastro aceita.');
    for (const campo of ['email', 'telefone', 'senha']) {
        const invalido = { ...cadastro };
        invalido[campo] = campo === 'senha' ? '123' : 'invalido';
        resposta = await pedir('/usuarios/cadastro', clienteA, 'POST', invalido);
        confirmar(resposta.status === 400, 'Validacao inicial nao rejeitou ' + campo);
    }
    const arquivoContas = path.resolve(__dirname, '../.local/contas-login.json');
    let existente = null;
    if (fs.existsSync(arquivoContas)) existente = JSON.parse(fs.readFileSync(arquivoContas, 'utf8')).a;
    if (existente) {
        resposta = await pedir('/usuarios/cadastro', clienteA, 'POST', { ...cadastro, email: existente.email });
        confirmar(resposta.status === 409, 'Duplicidade de e-mail nao rejeitada.');
        resposta = await pedir('/usuarios/cadastro', clienteA, 'POST', { ...cadastro, telefone: existente.telefone });
        confirmar(resposta.status === 409, 'Duplicidade de telefone nao rejeitada.');
        if (existente.telefone === '11900000001') {
            resposta = await pedir('/usuarios/cadastro', clienteA, 'POST', { ...cadastro, telefone: '(11)90000-0001' });
            confirmar(resposta.status === 409, 'Telefone formatado contornou a duplicidade.');
        }
    } else {
        console.log('BLOQUEADO: duplicidades precisam de uma conta real ja cadastrada; demais verificacoes continuam.');
    }
    resposta = await pedir('/usuarios/cadastro', clienteA, 'POST', cadastro);
    confirmar(resposta.status === 503, 'Este roteiro exige SMTP indisponivel; nao fingir envio ou confirmacao.');
    resposta = await pedir('/usuarios/cadastro', clienteA);
    confirmar(resposta.dados.email === cadastro.email && resposta.dados.telefone === cadastro.telefone, 'Contato nao coletado/restaurado.');
    confirmar(resposta.dados.emailConfirmado === false && resposta.dados.codigoEnviado === false, 'Falha SMTP confirmou envio/e-mail.');
    resposta = await pedir('/auth/sessao', clienteA);
    confirmar(resposta.status === 401, 'Cadastro pendente autenticou usuario.');
    resposta = await pedir('/usuarios/cadastro', clienteA);
    confirmar(resposta.dados.email === cadastro.email, 'Consulta de autenticacao apagou o cadastro anonimo.');
    resposta = await pedir('/auth/login', clienteA, 'POST', { login: cadastro.email, senha: cadastro.senha });
    confirmar(resposta.status === 401, 'Login contornou cadastro sem verificacao.');
    resposta = await pedir('/usuarios/cadastro/verificar', clienteA, 'POST', { codigo: 'abc' });
    confirmar(resposta.status === 400, 'Codigo malformado aceito.');
    resposta = await pedir('/usuarios/cadastro/verificar', clienteA, 'POST', { codigo: '000000' });
    confirmar(resposta.status === 409, 'Codigo nao enviado aceito.');
    resposta = await pedir('/usuarios/cadastro/reenviar', clienteA, 'POST');
    confirmar(resposta.status === 503, 'Reenvio SMTP indisponivel informou sucesso.');
    const perfil = { username: 'cad_' + randomUUID().slice(0, 8), nome: 'Nome de exibicao', genero: 'naoInformar' };
    if (existente) {
        resposta = await pedir('/usuarios/cadastro/perfil', clienteA, 'POST', { ...perfil, username: existente.username });
        confirmar(resposta.status === 409, 'Duplicidade de username nao rejeitada.');
    }
    resposta = await pedir('/usuarios/cadastro/perfil', clienteA, 'POST', { ...perfil, genero: 'inventado' });
    confirmar(resposta.status === 400, 'Genero fora das opcoes aceito.');
    resposta = await pedir('/usuarios/cadastro/perfil', clienteA, 'POST', { ...perfil, username: ' a ' });
    confirmar(resposta.status === 400, 'Username curto apos trim aceito.');
    resposta = await pedir('/usuarios/cadastro/perfil', clienteA, 'POST', perfil);
    confirmar(resposta.status === 200 && resposta.dados.username === perfil.username && resposta.dados.nome === perfil.nome, 'Dados de perfil nao guardados no rascunho.');
    const pessoais = { nomeCompleto: 'Pessoa Ficticia de Teste', dtNasc: '2000-01-01' };
    resposta = await pedir('/usuarios/cadastro/pessoais', clienteA, 'POST', { ...pessoais, dtNasc: '2999-01-01' });
    confirmar(resposta.status === 400, 'Nascimento futuro aceito.');
    resposta = await pedir('/usuarios/cadastro/pessoais', clienteA, 'POST', { ...pessoais, nomeCompleto: '' });
    confirmar(resposta.status === 400, 'Nome completo vazio aceito.');
    resposta = await pedir('/usuarios/cadastro/pessoais', clienteA, 'POST', pessoais);
    confirmar(resposta.status === 200 && resposta.dados.nomeCompleto === pessoais.nomeCompleto && resposta.dados.dtNasc === pessoais.dtNasc, 'Dados pessoais nao restaurados.');
    resposta = await pedir('/interesses', clienteA);
    confirmar(resposta.status === 200 && Array.isArray(resposta.dados), 'Catalogo real indisponivel.');
    if (resposta.dados.length === 0) {
        resposta = await pedir('/interesses/seed', clienteA, 'POST');
        confirmar(resposta.status === 201, 'Catalogo padrao original nao foi persistido.');
    }
    const ids = resposta.dados.map(function (interesse) { return interesse.id; });
    confirmar(ids.length >= 6, 'Catalogo insuficiente para verificar limite.');
    resposta = await pedir('/usuarios/cadastro/interesses', clienteA, 'POST', [randomUUID()]);
    confirmar(resposta.status === 400, 'UUID inexistente aceito.');
    resposta = await pedir('/usuarios/cadastro/interesses', clienteA, 'POST', [ids[0], ids[0]]);
    confirmar(resposta.status === 400, 'UUID duplicado aceito.');
    resposta = await pedir('/usuarios/cadastro/interesses', clienteA, 'POST', ids.slice(0, 6));
    confirmar(resposta.status === 400, 'Mais de cinco interesses aceitos.');
    resposta = await pedir('/usuarios/cadastro/interesses', clienteA, 'POST', ids.slice(0, 2));
    confirmar(resposta.status === 200 && resposta.dados.interesses.join() === ids.slice(0, 2).join(), 'UUIDs reais nao guardados no rascunho.');
    confirmar(resposta.dados.etapa === 'verificacaoCadastro' && resposta.dados.emailConfirmado === false, 'Etapas avancaram sem verificacao.');
    resposta = await pedir('/usuarios', clienteA, 'POST', { email: cadastro.email, verificado: true, codigo: '000000' });
    confirmar(resposta.status === 403, 'Concluiu sem e-mail confirmado.');
    resposta = await pedir('/usuarios/cadastro', clienteB);
    confirmar(resposta.dados.etapa === 'cadastro' && !resposta.dados.email, 'Rascunho vazou para outra sessao.');
    const cadastroB = { ...cadastro, email: 'outro.' + randomUUID().slice(0, 8) + '@example.test' };
    resposta = await pedir('/usuarios/cadastro', clienteB, 'POST', cadastroB);
    confirmar(resposta.status === 503, 'SMTP B inesperado.');
    resposta = await pedir('/usuarios/cadastro', clienteA);
    confirmar(resposta.dados.email === cadastro.email && resposta.dados.nome === perfil.nome, 'Sessao B alterou sessao A.');
    resposta = await pedir('/usuarios/cadastro', clienteA, 'POST', cadastro, { Origin: 'http://127.0.0.1:9999' });
    confirmar(resposta.status === 403, 'Origem indevida aceita.');
    resposta = await pedir('/usuarios/cadastro', clienteA, 'POST', cadastro, { 'X-Sender-Request': '' });
    confirmar(resposta.status === 403, 'POST sem cabecalho aceito.');
    fs.writeFileSync(path.resolve(__dirname, '../.local/cadastro-testes.json'), JSON.stringify({ emailA: cadastro.email, emailB: cadastroB.email }, null, 4));
    console.log(verificacoes + ' verificacoes reais aprovadas; SMTP indisponivel confirmado (503).');
    console.log('Conclusao/verificacao positiva e persistencia de usuario/interesses por cadastro: BLOQUEADAS; nenhuma conta pendente deve ter sido gravada.');
}
executar().catch(function (erro) { console.error('Falha: ' + erro.message); process.exitCode = 1; });

// Testes HTTP reais: Spring Boot/MySQL locais devem estar iniciados.
// As duas contas sao cadastradas pelo endpoint original; nao ha mocks ou seed SQL.
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const base = 'http://127.0.0.1:8080';
const origem = 'http://127.0.0.1:4173';
let verificacoes = 0;

function confirmar(condicao, mensagem) {
    if (!condicao) throw new Error(mensagem);
    verificacoes++;
}

async function requisitar(caminho, opcoes = {}, cliente) {
    const cabecalhos = { 'Origin': origem, 'X-Sender-Request': '1' };
    if (cliente && cliente.cookie) cabecalhos.Cookie = cliente.cookie;
    if (opcoes.dados !== undefined) cabecalhos['Content-Type'] = 'application/json';
    if (opcoes.cabecalhos) Object.assign(cabecalhos, opcoes.cabecalhos);
    if (opcoes.semCabecalho) delete cabecalhos['X-Sender-Request'];
    const pedido = { method: opcoes.metodo || 'GET', headers: cabecalhos };
    if (opcoes.dados !== undefined) pedido.body = JSON.stringify(opcoes.dados);
    const resposta = await fetch(base + caminho, pedido);
    const texto = await resposta.text();
    let dados = null;
    if (texto && resposta.headers.get('Content-Type')?.includes('json')) dados = JSON.parse(texto);
    const cookie = resposta.headers.get('Set-Cookie');
    if (cliente && cookie) cliente.cookie = cookie.split(';')[0];
    confirmar(!/"(senha|senhaHash|senha_hash|codigo|token)"\s*:/i.test(texto), 'Resposta com campo sensivel.');
    return { status: resposta.status, dados: dados, texto: texto, cabecalhos: resposta.headers };
}

async function criarConta(letra, execucao) {
    const conta = {
        nome: 'Conta Teste Login ' + letra,
        username: 'login_' + letra.toLowerCase() + '_' + execucao,
        email: 'login.' + letra.toLowerCase() + '.' + execucao + '@example.test',
        senha: 'Teste!1' + execucao,
        telefone: letra === 'A' ? '11900000001' : '11900000002',
        dtNasc: '2000-01-01',
        papel: 'ALUNO',
        objetivo: 'AMIZADE',
        preferenciaMin: 18,
        preferenciaMax: 30
    };
    const resposta = await requisitar('/usuarios', { metodo: 'POST', dados: conta });
    confirmar(resposta.status === 201 && typeof resposta.dados?.id === 'string', 'Cadastro real da conta ficticia falhou.');
    conta.id = resposta.dados.id;
    return conta;
}

async function executar() {
    const execucao = randomUUID().slice(0, 8);
    const contaA = await criarConta('A', execucao);
    const contaB = await criarConta('B', execucao);
    const clienteA = { cookie: '' };
    const clienteB = { cookie: '' };
    let resposta = await requisitar('/auth/sessao');
    confirmar(resposta.status === 401, 'Consulta anonima deve retornar 401.');
    resposta = await requisitar('/auth/logout', { metodo: 'POST' });
    confirmar(resposta.status === 401, 'Logout anonimo deve retornar 401.');
    resposta = await requisitar('/auth/login', { metodo: 'POST', dados: { login: contaA.email, senha: 'Invalida!1' } }, clienteA);
    confirmar(resposta.status === 401 && !clienteA.cookie, 'Senha invalida criou autenticacao.');
    resposta = await requisitar('/auth/login', { metodo: 'POST', dados: { login: 'inexistente@example.test', senha: 'Invalida!1' } });
    confirmar(resposta.status === 401, 'Conta inexistente deve retornar 401.');
    resposta = await requisitar('/auth/login', { metodo: 'POST', dados: { login: '', senha: '' } });
    confirmar(resposta.status === 400, 'Campos vazios devem retornar 400.');
    resposta = await requisitar('/auth/login', { metodo: 'POST', dados: { login: contaA.email, senha: contaA.senha }, semCabecalho: true });
    confirmar(resposta.status === 403, 'Envio sem cabecalho deve ser recusado.');
    resposta = await requisitar('/auth/login', { metodo: 'POST', dados: { login: contaA.email, senha: contaA.senha }, cabecalhos: { Origin: 'http://127.0.0.1:9999' } });
    confirmar(resposta.status === 403, 'Origem indevida deve ser recusada.');
    resposta = await requisitar('/auth/login', { metodo: 'OPTIONS', cabecalhos: { 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type,x-sender-request' } });
    confirmar(resposta.status === 200, 'Preflight da origem local falhou.');
    confirmar(resposta.cabecalhos.get('Access-Control-Allow-Origin') === origem && resposta.cabecalhos.get('Access-Control-Allow-Credentials') === 'true', 'CORS com credenciais incorreto.');
    resposta = await requisitar('/auth/login', { metodo: 'POST', dados: { login: contaA.email, senha: contaA.senha } }, clienteA);
    confirmar(resposta.status === 200 && resposta.dados.id === contaA.id, 'Login por email falhou.');
    const cookie = resposta.cabecalhos.get('Set-Cookie') || '';
    confirmar(/HttpOnly/i.test(cookie) && /SameSite=Lax/i.test(cookie) && /Path=\//i.test(cookie), 'Protecoes do cookie ausentes.');
    confirmar(!resposta.texto.includes(contaA.senha), 'Senha exposta no login.');
    const cookieAntigoA = clienteA.cookie;
    resposta = await requisitar('/auth/login', { metodo: 'POST', dados: { login: contaB.username, senha: contaB.senha } }, clienteB);
    confirmar(resposta.status === 200 && resposta.dados.id === contaB.id, 'Login por username falhou.');
    resposta = await requisitar('/auth/sessao?usuarioId=' + contaB.id, {}, clienteA);
    confirmar(resposta.status === 200 && resposta.dados.id === contaA.id, 'Identidade da sessao A foi substituida por ID externo.');
    confirmar(resposta.cabecalhos.get('Cache-Control') === 'no-store', 'Resposta de sessao pode ser armazenada em cache.');
    resposta = await requisitar('/auth/sessao', {}, clienteB);
    confirmar(resposta.status === 200 && resposta.dados.id === contaB.id, 'Sessao B incorreta.');
    resposta = await requisitar('/auth/logout', { metodo: 'POST', semCabecalho: true }, clienteA);
    confirmar(resposta.status === 403, 'Logout sem cabecalho aceito.');
    resposta = await requisitar('/auth/sessao', {}, clienteA);
    confirmar(resposta.status === 200 && resposta.dados.id === contaA.id, 'Logout recusado alterou a sessao A.');
    resposta = await requisitar('/auth/logout', { metodo: 'POST' }, clienteA);
    confirmar(resposta.status === 204 && resposta.texto === '', 'Logout deve responder 204 sem corpo.');
    confirmar(/Max-Age=0/i.test(resposta.cabecalhos.get('Set-Cookie') || ''), 'Cookie nao removido.');
    resposta = await requisitar('/auth/sessao', {}, { cookie: cookieAntigoA });
    confirmar(resposta.status === 401, 'Sessao antiga continuou valida apos logout.');
    resposta = await requisitar('/auth/sessao', {}, clienteB);
    confirmar(resposta.status === 200 && resposta.dados.id === contaB.id, 'Logout A encerrou a sessao B.');
    resposta = await requisitar('/auth/login', { metodo: 'POST', dados: { login: contaA.email, senha: contaA.senha } }, clienteA);
    confirmar(resposta.status === 200 && clienteA.cookie !== cookieAntigoA, 'Novo login nao renovou a sessao.');
    const cookieAntesDaTroca = clienteA.cookie;
    resposta = await requisitar('/auth/login', { metodo: 'POST', dados: { login: contaB.email, senha: contaB.senha } }, clienteA);
    confirmar(resposta.status === 200 && clienteA.cookie !== cookieAntesDaTroca, 'Troca de conta nao renovou a sessao.');
    resposta = await requisitar('/auth/sessao', {}, { cookie: cookieAntesDaTroca });
    confirmar(resposta.status === 401, 'Cookie anterior a troca de conta continuou valido.');
    resposta = await requisitar('/auth/sessao', {}, clienteA);
    confirmar(resposta.status === 200 && resposta.dados.id === contaB.id, 'Troca de conta manteve identidade anterior.');
    await requisitar('/auth/logout', { metodo: 'POST' }, clienteA);
    resposta = await requisitar('/auth/sessao', {}, clienteB);
    confirmar(resposta.status === 200 && resposta.dados.id === contaB.id, 'Uma sessao da conta B encerrou a outra.');
    await requisitar('/auth/logout', { metodo: 'POST' }, clienteB);
    resposta = await requisitar('/auth/sessao', {}, clienteB);
    confirmar(resposta.status === 401, 'Sessao permaneceu valida no final.');
    const local = path.resolve(__dirname, '../.local');
    fs.mkdirSync(local, { recursive: true });
    fs.writeFileSync(path.join(local, 'contas-login.json'), JSON.stringify({ a: contaA, b: contaB }, null, 4));
    console.log('Login real aprovado: ' + verificacoes + ' verificacoes HTTP; duas contas cadastradas pela API.');
    console.log('Credenciais ficticias para verificacao do formulario salvas somente em .local/contas-login.json.');
}

executar().catch(function (erro) {
    console.error('Falha: ' + erro.message);
    process.exitCode = 1;
});

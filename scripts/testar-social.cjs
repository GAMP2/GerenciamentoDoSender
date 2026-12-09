// Somente HTTP real, MySQL local e contas fictícias previamente cadastradas.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const raiz = path.resolve(__dirname, '..');
const contas = JSON.parse(fs.readFileSync(path.join(raiz, '.local/contas-login.json'), 'utf8'));
let verificacoes = 0;
function conferir(condicao, mensagem) { assert.ok(condicao, mensagem); verificacoes++; }
async function pedir(cliente, rota, metodo = 'GET', dados, extras = {}) {
    const headers = { Origin: 'http://127.0.0.1:4173', 'X-Sender-Request': '1', ...extras };
    if (cliente?.cookie) headers.Cookie = cliente.cookie;
    if (dados !== undefined) headers['Content-Type'] = 'application/json';
    if (headers['X-Sender-Request'] === null) delete headers['X-Sender-Request'];
    const resposta = await fetch('http://127.0.0.1:8080' + rota, { method: metodo, headers, body: dados === undefined ? undefined : JSON.stringify(dados) });
    const texto = await resposta.text();
    const cookie = resposta.headers.get('set-cookie');
    if (cookie && cliente) cliente.cookie = cookie.split(';')[0];
    if (!rota.startsWith('/auth/')) conferir(!/"(senha|senhaHash|senha_hash|email|telefone|dtNasc|nomeCompleto)"\s*:/.test(texto), 'Campo privado exposto em resposta social.');
    return { status: resposta.status, dados: texto && resposta.headers.get('content-type')?.includes('json') ? JSON.parse(texto) : null };
}
async function entrar(conta) {
    const cliente = { id: conta.id };
    const resposta = await pedir(cliente, '/auth/login', 'POST', { login: conta.email, senha: conta.senha });
    conferir(resposta.status === 200 && resposta.dados.id === conta.id, 'Login real de apoio falhou.');
    return cliente;
}
async function descoberta(a, b) {
    const perfilA = (await pedir(a, '/usuarios/perfil')).dados;
    const perfilB = (await pedir(b, '/usuarios/perfil')).dados;
    try {
        conferir((await pedir(null, '/usuarios/' + a.id + '/feed')).status === 401, 'Feed anônimo permitido.');
        conferir((await pedir(null, '/usuarios/buscar?username=@' + contas.b.username)).status === 401, 'Busca anônima permitida.');
        conferir((await pedir(a, '/usuarios/' + b.id + '/feed')).status === 403, 'Identidade externa no feed aceita.');
        const catalogo = (await pedir(a, '/interesses')).dados;
        conferir((await pedir(a, '/usuarios/' + a.id + '/interesses', 'PUT', [catalogo[0].id])).status === 200, 'Não salvou interesse real A.');
        conferir((await pedir(b, '/usuarios/' + b.id + '/interesses', 'PUT', [catalogo[0].id, catalogo[1].id])).status === 200, 'Não salvou interesses reais B.');
        const feed = await pedir(a, '/usuarios/' + a.id + '/feed');
        const outro = feed.dados.find(perfil => perfil.id === b.id);
        conferir(feed.status === 200 && !feed.dados.some(perfil => perfil.id === a.id), 'Feed incluiu o próprio usuário.');
        conferir(outro && outro.totalEmComum === 1 && outro.interessesEmComum[0] === catalogo[0].nome, 'Feed não reutilizou os interesses por UUID.');
        conferir(outro.interesses.length === 2 && outro.amizade === 'nenhuma', 'Feed perdeu interesses/estado real.');
        const busca = await pedir(a, '/usuarios/buscar?username=' + encodeURIComponent('@' + contas.b.username));
        conferir(busca.status === 200 && busca.dados.some(perfil => perfil.id === b.id), 'Busca por @ não encontrou conta real.');
        conferir((await pedir(a, '/usuarios/buscar?username=@inexistente_123456789')).dados.length === 0, 'Busca inexistente não é vazia.');
    } finally {
        conferir((await pedir(a, '/usuarios/' + a.id + '/interesses', 'PUT', perfilA.interesses.map(i => i.id))).status === 200, 'Não restaurou interesses A.');
        conferir((await pedir(b, '/usuarios/' + b.id + '/interesses', 'PUT', perfilB.interesses.map(i => i.id))).status === 200, 'Não restaurou interesses B.');
    }
}
async function executar() {
    const a = await entrar(contas.a);
    const b = await entrar(contas.b);
    try {
        await descoberta(a, b);
        console.log(verificacoes + ' verificações reais de descoberta/busca aprovadas.');
    } finally {
        await pedir(a, '/auth/logout', 'POST');
        await pedir(b, '/auth/logout', 'POST');
    }
}
executar().catch(function (erro) { console.error(erro.message); process.exitCode = 1; });

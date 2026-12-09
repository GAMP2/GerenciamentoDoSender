// Somente HTTP real, MySQL local e contas fictícias previamente cadastradas.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const raiz = path.resolve(__dirname, '..');
const contas = JSON.parse(fs.readFileSync(path.join(raiz, '.local/contas-social.json'), 'utf8'));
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
async function amizades(a, b, c) {
    let criada = null;
    const rota = '/conexoes/solicitar?usuarioBId=' + b.id;
    try {
        const perfil = (await pedir(a, '/usuarios/' + b.id)).dados;
        conferir(perfil.amizade === 'nenhuma', 'Use contas fictícias sem relação ativa prévia.');
        conferir((await pedir(null, '/conexoes/pendentes/recebidas/' + b.id)).status === 401, 'Lista anônima permitida.');
        conferir((await pedir(a, '/conexoes/pendentes/recebidas/' + b.id)).status === 403, 'Lista de outra conta permitida.');
        conferir((await pedir(null, rota, 'POST')).status === 401, 'Solicitação anônima permitida.');
        conferir((await pedir(a, rota, 'POST', undefined, { 'X-Sender-Request': null })).status === 403, 'Envio sem cabeçalho permitido.');
        conferir((await pedir(a, rota + '&usuarioAId=' + b.id, 'POST')).status === 403, 'Remetente forjado permitido.');
        conferir((await pedir(a, '/conexoes/solicitar?usuarioBId=' + a.id, 'POST')).status === 400, 'Auto-convite permitido.');
        conferir((await pedir(a, rota + '&tipo=MATCH', 'POST')).status === 400, 'MATCH disponível na integração de amizade.');
        let resposta = await pedir(a, rota, 'POST');
        conferir(resposta.status === 201 && resposta.dados.status === 'PENDENTE', 'Envio real falhou.');
        criada = resposta.dados;
        conferir(criada.id !== a.id && criada.id !== b.id && criada.perfilId === b.id, 'Identificadores não são independentes.');
        conferir((await pedir(b, '/conexoes/pendentes/recebidas/' + b.id)).dados.some(item => item.id === criada.id), 'Recebimento não persistiu.');
        conferir((await pedir(a, '/conexoes/pendentes/enviadas/' + a.id)).dados.some(item => item.id === criada.id), 'Envio não persistiu.');
        conferir((await pedir(a, '/usuarios/' + b.id)).dados.amizade === 'enviada', 'Perfil não refletiu envio.');
        conferir((await pedir(b, '/usuarios/' + a.id)).dados.amizade === 'recebida', 'Perfil não refletiu recebimento.');
        conferir((await pedir(a, rota, 'POST')).status === 409, 'Duplicidade permitida.');
        conferir((await pedir(b, '/conexoes/solicitar?usuarioBId=' + a.id, 'POST')).status === 409, 'Convite cruzado duplicou relação.');
        conferir((await pedir(a, '/conexoes/' + criada.id + '/aceitar', 'PATCH')).status === 403, 'Remetente aceitou convite próprio.');
        conferir((await pedir(c, '/conexoes/' + criada.id + '/aceitar', 'PATCH')).status === 403, 'Terceiro aceitou convite.');
        conferir((await pedir(b, '/conexoes/' + criada.id + '/encerrar', 'PATCH')).status === 403, 'Destinatário cancelou envio alheio.');
        conferir((await pedir(b, '/conexoes/' + criada.id + '/recusar', 'PATCH')).dados.status === 'RECUSADA', 'Recusa não persistiu.');
        conferir((await pedir(b, '/conexoes/' + criada.id + '/aceitar', 'PATCH')).status === 409, 'Convite recusado foi aceito.');
        resposta = await pedir(a, rota, 'POST'); criada = resposta.dados;
        conferir(resposta.status === 201, 'Histórico impediu novo convite após recusa.');
        conferir((await pedir(a, '/conexoes/' + criada.id + '/encerrar', 'PATCH')).dados.status === 'ENCERRADA', 'Cancelamento não persistiu.');
        conferir((await pedir(a, '/conexoes/' + criada.id + '/encerrar', 'PATCH')).status === 409, 'Repetição de cancelamento foi sucesso.');
        resposta = await pedir(a, rota, 'POST'); criada = resposta.dados;
        conferir(resposta.status === 201, 'Histórico impediu reenvio.');
        conferir((await pedir(b, '/conexoes/' + criada.id + '/aceitar', 'PATCH')).dados.status === 'ATIVA', 'Aceitação não persistiu.');
        conferir((await pedir(a, '/conexoes/ativas/' + a.id)).dados.some(item => item.id === criada.id), 'Amizade ativa ausente.');
        conferir((await pedir(a, '/usuarios/' + b.id)).dados.amizade === 'amigos', 'Perfil não refletiu amizade.');
        conferir(!(await pedir(a, '/usuarios/' + a.id + '/feed')).dados.some(item => item.id === b.id), 'Feed continuou oferecendo amizade ativa.');
        conferir((await pedir(c, '/conexoes/' + criada.id + '/encerrar', 'PATCH')).status === 403, 'Terceiro removeu amizade.');
        conferir((await pedir(b, '/conexoes/' + criada.id + '/encerrar', 'PATCH')).dados.status === 'ENCERRADA', 'Participante não removeu amizade.');
        conferir((await pedir(a, '/usuarios/' + b.id)).dados.amizade === 'nenhuma', 'Perfil manteve amizade encerrada.');
        const simultaneas = await Promise.all([pedir(a, rota, 'POST'), pedir(a, rota, 'POST')]);
        assert.deepEqual(simultaneas.map(item => item.status).sort(), [201, 409]); verificacoes++;
        criada = simultaneas.find(item => item.status === 201).dados;
        conferir((await pedir(a, '/conexoes/pendentes/enviadas/' + a.id)).dados.filter(item => item.perfilId === b.id).length === 1, 'Concorrência criou duplicidade.');
        conferir((await pedir(a, '/conexoes/' + criada.id + '/encerrar', 'PATCH')).status === 200, 'Não encerrou teste concorrente.');
    } finally {
        if (criada?.id) {
            const atual = (await pedir(a, '/usuarios/' + b.id)).dados;
            if (atual?.conexaoId === criada.id) await pedir(a, '/conexoes/' + criada.id + '/encerrar', 'PATCH');
        }
    }
}
async function executar() {
    const a = await entrar(contas.a);
    const b = await entrar(contas.b);
    let c;
    try {
        if (process.argv.includes('--amizades')) {
            c = await entrar(contas.c);
            await amizades(a, b, c);
        } else await descoberta(a, b);
        console.log(verificacoes + ' verificações sociais reais aprovadas.');
    } finally {
        await pedir(a, '/auth/logout', 'POST');
        await pedir(b, '/auth/logout', 'POST');
        if (c) await pedir(c, '/auth/logout', 'POST');
    }
}
executar().catch(function (erro) { console.error(erro.message); process.exitCode = 1; });

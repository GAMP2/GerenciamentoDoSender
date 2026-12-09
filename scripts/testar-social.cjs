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
function sqlLocal(comando) {
    const { execFileSync } = require('node:child_process');
    const ambiente = JSON.parse(fs.readFileSync(path.join(raiz, '.local/ambiente.json'), 'utf8').replace(/^\uFEFF/, ''));
    return execFileSync(path.join(ambiente.mysqlBin, 'mysql.exe'), ['--defaults-file=' + path.join(raiz, '.local/mysql-admin.cnf'), '--batch', '--skip-column-names', '--execute=' + comando], { encoding: 'utf8' }).trim();
}
async function bloqueios(a, b, c) {
    conferir(/^[0-9a-f-]{36}$/.test(a.id) && /^[0-9a-f-]{36}$/.test(b.id), 'IDs de teste inválidos.');
    const antes = sqlLocal("SELECT perfil_privado+0 FROM sender_integracao.usuarios WHERE id='" + b.id + "'");
    conferir(antes === '0' || antes === '1', 'Preferência original não encontrada.');
    const listaA = (await pedir(a, '/bloqueios/usuario/' + a.id)).dados;
    const listaB = (await pedir(b, '/bloqueios/usuario/' + b.id)).dados;
    conferir(!listaA.some(item => item.idBloqueado === b.id) && !listaB.some(item => item.idBloqueado === a.id), 'Use contas sem bloqueio prévio.');
    let conexao;
    const desbloquearA = '/bloqueios?idBloqueador=' + a.id + '&idBloqueado=' + b.id;
    const desbloquearB = '/bloqueios?idBloqueador=' + b.id + '&idBloqueado=' + a.id;
    try {
        conferir((await pedir(null, '/bloqueios/usuario/' + a.id)).status === 401, 'Lista bloqueada anônima permitida.');
        conferir((await pedir(c, '/bloqueios/usuario/' + a.id)).status === 403, 'Lista de bloqueios alheia permitida.');
        conferir((await pedir(a, '/bloqueios', 'POST', { idBloqueador: b.id, idBloqueado: c.id })).status === 403, 'Bloqueador forjado permitido.');
        conferir((await pedir(a, '/bloqueios', 'POST', { idBloqueador: a.id, idBloqueado: a.id })).status === 400, 'Auto-bloqueio permitido.');
        // Somente preparação reversível de uma preferência em conta fictícia no MySQL local.
        // Não afirma integração da tela de privacidade, que permanece fora deste recorte.
        sqlLocal("UPDATE sender_integracao.usuarios SET perfil_privado=1 WHERE id='" + b.id + "'");
        conferir((await pedir(a, '/usuarios/' + b.id)).status === 403, 'Perfil privado visível sem amizade.');
        conferir(!(await pedir(a, '/usuarios/' + a.id + '/feed')).dados.some(item => item.id === b.id), 'Feed expôs perfil privado.');
        conferir(!(await pedir(a, '/usuarios/buscar?username=@' + contas.b.username)).dados.some(item => item.id === b.id), 'Busca expôs perfil privado.');
        conferir((await pedir(b, '/usuarios/perfil')).status === 200, 'Dono não acessou o próprio perfil privado.');
        conexao = (await pedir(a, '/conexoes/solicitar?usuarioBId=' + b.id, 'POST')).dados;
        conferir((await pedir(b, '/conexoes/' + conexao.id + '/aceitar', 'PATCH')).status === 200, 'Não aceitou convite real.');
        conferir((await pedir(a, '/usuarios/' + b.id)).status === 200, 'Amigo não acessou perfil privado.');
        const bloqueio = await pedir(a, '/bloqueios', 'POST', { idBloqueador: a.id, idBloqueado: b.id });
        conferir(bloqueio.status === 201 && bloqueio.dados.idBloqueado === b.id && bloqueio.dados.nome, 'Bloqueio real não persistiu.');
        conferir((await pedir(a, '/bloqueios', 'POST', { idBloqueador: a.id, idBloqueado: b.id })).status === 409, 'Bloqueio duplicado foi sucesso.');
        for (const [cliente, outro, username] of [[a, b, contas.b.username], [b, a, contas.a.username]]) {
            conferir((await pedir(cliente, '/usuarios/' + outro.id)).status === 403, 'Bloqueio não protegeu leitura bilateral.');
            conferir(!(await pedir(cliente, '/usuarios/' + cliente.id + '/feed')).dados.some(item => item.id === outro.id), 'Feed ignorou bloqueio bilateral.');
            conferir(!(await pedir(cliente, '/usuarios/buscar?username=@' + username)).dados.some(item => item.id === outro.id), 'Busca ignorou bloqueio bilateral.');
            conferir((await pedir(cliente, '/conexoes/solicitar?usuarioBId=' + outro.id, 'POST')).status === 403, 'Novo convite permitido entre bloqueados.');
            conferir(!(await pedir(cliente, '/conexoes/ativas/' + cliente.id)).dados.some(item => item.id === conexao.id), 'Amizade bloqueada permaneceu ativa.');
        }
        conferir(sqlLocal("SELECT status FROM sender_integracao.conexoes WHERE id='" + conexao.id + "'") === 'ENCERRADA', 'MySQL não confirmou encerramento da amizade.');
        conferir((await pedir(b, desbloquearA, 'DELETE')).status === 403, 'Outro usuário removeu bloqueio alheio.');
        conferir((await pedir(a, desbloquearA, 'DELETE')).status === 204, 'Desbloqueio real falhou.');
        conferir((await pedir(b, '/usuarios/' + a.id)).dados.amizade === 'nenhuma', 'Desbloqueio restaurou amizade.');
        conferir((await pedir(a, '/usuarios/' + b.id)).status === 403, 'Desbloqueio ignorou privacidade.');
        sqlLocal("UPDATE sender_integracao.usuarios SET perfil_privado=0 WHERE id='" + b.id + "'");
        conexao = (await pedir(a, '/conexoes/solicitar?usuarioBId=' + b.id, 'POST')).dados;
        conferir((await pedir(b, '/bloqueios', 'POST', { idBloqueador: b.id, idBloqueado: a.id })).status === 201, 'Bloqueio de quem recebeu convite falhou.');
        conferir(!(await pedir(a, '/conexoes/pendentes/enviadas/' + a.id)).dados.some(item => item.id === conexao.id), 'Bloqueio manteve convite pendente.');
        conferir((await pedir(a, '/bloqueios', 'POST', { idBloqueador: a.id, idBloqueado: b.id })).status === 201, 'Bloqueio independente no outro sentido falhou.');
        conferir((await pedir(a, desbloquearA, 'DELETE')).status === 204, 'Não retirou bloqueio próprio.');
        conferir((await pedir(a, '/conexoes/solicitar?usuarioBId=' + b.id, 'POST')).status === 403, 'Um desbloqueio removeu a proteção do outro usuário.');
        conferir((await pedir(b, desbloquearB, 'DELETE')).status === 204, 'Não retirou bloqueio inverso.');
        conferir((await pedir(a, '/usuarios/' + b.id)).dados.amizade === 'nenhuma', 'Convite foi restaurado após desbloqueio.');
        const corrida = await Promise.all([
            pedir(a, '/conexoes/solicitar?usuarioBId=' + b.id, 'POST'),
            pedir(b, '/bloqueios', 'POST', { idBloqueador: b.id, idBloqueado: a.id })
        ]);
        conferir([201, 403].includes(corrida[0].status) && corrida[1].status === 201, 'Concorrência entre convite/bloqueio falhou.');
        conferir(sqlLocal("SELECT COUNT(*) FROM sender_integracao.conexoes WHERE ((usuario_a_id='" + a.id + "' AND usuario_b_id='" + b.id + "') OR (usuario_a_id='" + b.id + "' AND usuario_b_id='" + a.id + "')) AND status IN ('ATIVA','PENDENTE')") === '0', 'Bloqueio concorrente deixou relação ativa.');
        conferir((await pedir(b, desbloquearB, 'DELETE')).status === 204, 'Não limpou o bloqueio do teste.');
        conferir((await pedir(b, desbloquearB, 'DELETE')).status === 404, 'Desbloqueio inexistente foi sucesso.');
    } finally {
        await pedir(a, desbloquearA, 'DELETE');
        await pedir(b, desbloquearB, 'DELETE');
        sqlLocal("UPDATE sender_integracao.usuarios SET perfil_privado=" + antes + " WHERE id='" + b.id + "'");
    }
}
async function executar() {
    const a = await entrar(contas.a);
    const b = await entrar(contas.b);
    let c;
    try {
        if (process.argv.includes('--amizades') || process.argv.includes('--bloqueios')) {
            c = await entrar(contas.c);
            if (process.argv.includes('--bloqueios')) await bloqueios(a, b, c);
            else await amizades(a, b, c);
        } else await descoberta(a, b);
        console.log(verificacoes + ' verificações sociais reais aprovadas.');
    } finally {
        await pedir(a, '/auth/logout', 'POST');
        await pedir(b, '/auth/logout', 'POST');
        if (c) await pedir(c, '/auth/logout', 'POST');
    }
}
executar().catch(function (erro) { console.error(erro.message); process.exitCode = 1; });

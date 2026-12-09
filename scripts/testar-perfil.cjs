// Testes reais e reversíveis com duas contas fictícias já cadastradas.
// Requer Spring Boot e MySQL locais; não cria mocks nem ignora verificação de e-mail.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const raiz = path.resolve(__dirname, '..');
const contas = JSON.parse(fs.readFileSync(path.join(raiz, '.local/contas-login.json'), 'utf8'));
let verificacoes = 0;

function confirmar(condicao, mensagem) {
    assert.ok(condicao, mensagem);
    verificacoes++;
}

async function requisitar(caminho, cliente, metodo = 'GET', dados, extras = {}) {
    const headers = { Origin: 'http://127.0.0.1:4173', 'X-Sender-Request': '1' };
    if (cliente?.cookie) headers.Cookie = cliente.cookie;
    if (dados !== undefined) headers['Content-Type'] = 'application/json';
    Object.assign(headers, extras);
    if (headers['X-Sender-Request'] === null) delete headers['X-Sender-Request'];
    const resposta = await fetch('http://127.0.0.1:8080' + caminho, {
        method: metodo, headers, body: dados === undefined ? undefined : JSON.stringify(dados)
    });
    const texto = await resposta.text();
    const cookie = resposta.headers.get('set-cookie');
    if (cliente && cookie) cliente.cookie = cookie.split(';')[0];
    return { status: resposta.status, dados: texto && resposta.headers.get('content-type')?.includes('json') ? JSON.parse(texto) : null, texto, headers: resposta.headers };
}

function textos(perfil) {
    return { nome: perfil.nome, username: perfil.username, biografia: perfil.biografia || '',
        musicaTitulo: perfil.musicaTitulo || '', musicaArtista: perfil.musicaArtista || '' };
}

async function executar() {
    const a = {};
    const b = {};
    let originalA;
    let originalB;
    try {
        for (const [cliente, conta] of [[a, contas.a], [b, contas.b]]) {
            const resposta = await requisitar('/auth/login', cliente, 'POST', { login: conta.email, senha: conta.senha });
            confirmar(resposta.status === 200 && resposta.dados.id === conta.id, 'Login real falhou.');
        }
        originalA = (await requisitar('/usuarios/perfil', a)).dados;
        originalB = (await requisitar('/usuarios/perfil', b)).dados;
        confirmar(!originalA.musicaCapaUrl, 'Use uma conta fictícia sem capa musical para este teste reversível.');
        const antesSessao = (await requisitar('/auth/sessao', a)).dados;
        confirmar(originalA.proprio && originalA.id === contas.a.id, 'Perfil próprio não usa a sessão.');
        confirmar(originalB.proprio && originalB.id !== originalA.id, 'Contas não estão isoladas.');
        confirmar((await requisitar('/usuarios/perfil')).status === 401, 'Leitura anônima permitida.');
        confirmar((await requisitar('/usuarios/' + originalB.id)).status === 401, 'Visitante anônimo permitido.');
        confirmar((await requisitar('/usuarios/perfil', null, 'PATCH', { nome: 'Inválido' })).status === 401, 'Escrita anônima permitida.');
        confirmar((await requisitar('/usuarios/perfil?usuarioId=' + originalB.id, a)).dados.id === originalA.id, 'ID externo substitui a sessão.');
        confirmar((await requisitar('/usuarios/' + originalB.id, a, 'PATCH', { nome: 'Inválido' })).status === 403, 'Outra conta pôde ser editada.');
        confirmar((await requisitar('/usuarios/perfil', a, 'PATCH', { nome: 'Inválido' }, { 'X-Sender-Request': null })).status === 403, 'PATCH sem proteção permitido.');
        confirmar((await requisitar('/usuarios/perfil', a, 'PATCH', { nome: 'Inválido' }, { Origin: 'http://127.0.0.1:9999' })).status === 403, 'Origem indevida permitida.');
        confirmar((await requisitar('/usuarios/00000000-0000-0000-0000-000000000000', a)).status === 404, 'Perfil inexistente não retorna 404.');
        for (const dados of [{ nome: ' ' }, { username: ' a ' }, { biografia: 'x'.repeat(102) },
            { nome: 'Não deve persistir', username: originalB.username }, { musicaTitulo: 'Sem artista', musicaArtista: '' },
            { email: 'nao-alterar@example.test' }, { perfilPrivado: true }, { id: originalB.id }, { avatarUrl: 'blob:invalido' }]) {
            const resposta = await requisitar('/usuarios/perfil', a, 'PATCH', dados);
            confirmar([400, 409].includes(resposta.status), 'Dados inválidos ou campo não permitido aceitos.');
        }
        confirmar((await requisitar('/usuarios/perfil', a)).dados.nome === originalA.nome, 'Falha parcial persistiu alterações.');
        const catalogo = (await requisitar('/interesses', a)).dados;
        confirmar(catalogo.length >= 3, 'Catálogo real insuficiente.');
        const idsA = [catalogo[0].id, catalogo[1].id];
        const idsB = [catalogo[0].id, catalogo[2].id];
        confirmar((await requisitar('/usuarios/' + originalA.id + '/interesses', a, 'PUT', idsA)).status === 200, 'Interesses A não persistiram.');
        confirmar((await requisitar('/usuarios/' + originalB.id + '/interesses', b, 'PUT', idsB)).status === 200, 'Interesses B não persistiram.');
        const visitante = await requisitar('/usuarios/' + originalB.id, a);
        confirmar(visitante.status === 200 && !visitante.dados.proprio, 'Perfil visitante não carregou.');
        confirmar(visitante.dados.amizade === 'nenhuma', 'Estado inicial de amizade incorreto.');
        assert.deepEqual(visitante.dados.interessesEmComum, [catalogo[0].id]); verificacoes++;
        confirmar(visitante.dados.interesses.length === 2, 'Interesses diferentes foram ocultados.');
        confirmar(!/"(email|telefone|dtNasc|senhaHash|senha|nomeCompleto|genero)"\s*:/.test(visitante.texto), 'Dados privados expostos no perfil.');
        confirmar(visitante.headers.get('cache-control') === 'no-store', 'Perfil pode ser armazenado em cache.');
        confirmar((await requisitar('/usuarios/perfil', a)).dados.interessesEmComum.length === 0, 'Perfil próprio foi comparado com si mesmo.');
        const alteracao = { nome: 'Pessoa fictícia — perfil', username: originalA.username, biografia: '<script>texto</script>',
            musicaTitulo: 'Canção fictícia', musicaArtista: 'Artista fictício' };
        const salvo = await requisitar('/usuarios/' + originalA.id, a, 'PATCH', alteracao);
        confirmar(salvo.status === 200 && salvo.dados.nome === alteracao.nome && salvo.dados.biografia === alteracao.biografia, 'Edição textual não persistiu.');
        confirmar(salvo.dados.musicaTitulo === alteracao.musicaTitulo && salvo.dados.musicaArtista === alteracao.musicaArtista, 'Música não persistiu.');
        confirmar(salvo.dados.avatarUrl === originalA.avatarUrl && salvo.dados.bannerUrl === originalA.bannerUrl, 'Edição textual alterou imagens.');
        confirmar(salvo.dados.interesses.length === 2, 'Edição textual alterou os relacionamentos.');
        const depoisSessao = (await requisitar('/auth/sessao', a)).dados;
        for (const campo of ['email', 'dtNasc', 'papel', 'perfilPrivado', 'mostrarOnline', 'confirmacaoLeitura', 'notificacoesAtivas', 'temaEscuro']) {
            confirmar(antesSessao[campo] === depoisSessao[campo], 'Edição alterou campo externo: ' + campo);
        }
        const ambiente = JSON.parse(fs.readFileSync(path.join(raiz, '.local/ambiente.json'), 'utf8').replace(/^\uFEFF/, ''));
        const sql = "SELECT nome, musica_titulo FROM sender_integracao.usuarios WHERE id='" + originalA.id + "'; SELECT COUNT(*) FROM sender_integracao.usuario_interesses WHERE usuario_id='" + originalA.id + "';";
        const banco = execFileSync(path.join(ambiente.mysqlBin, 'mysql.exe'), ['--defaults-file=' + path.join(raiz, '.local/mysql-admin.cnf'), '--default-character-set=utf8mb4', '--batch', '--skip-column-names', '--execute=' + sql], { encoding: 'utf8' });
        confirmar(banco.includes(alteracao.nome) && banco.includes(alteracao.musicaTitulo) && banco.trim().endsWith('2'), 'Persistência não comprovada no MySQL.');
        confirmar((await requisitar('/usuarios/perfil', a, 'PATCH', { musicaTitulo: '', musicaArtista: '' })).dados.musicaCapaUrl === null, 'Remoção da música não limpou a capa.');
        confirmar((await requisitar('/usuarios/perfil', b)).dados.nome === originalB.nome, 'Edição A alterou B.');
        const antigo = { cookie: a.cookie };
        confirmar((await requisitar('/auth/logout', a, 'POST')).status === 204, 'Logout real falhou.');
        confirmar((await requisitar('/usuarios/perfil', antigo)).status === 401, 'Sessão antiga ainda acessa perfil.');
        confirmar((await requisitar('/usuarios/perfil', b)).status === 200, 'Logout A encerrou B.');
        console.log(verificacoes + ' verificações reais aprovadas (HTTP + MySQL local).');
    } finally {
        // Restaurar somente os textos e interesses alterados por este teste, pelas rotas reais.
        if (originalA) {
            await requisitar('/auth/login', a, 'POST', { login: contas.a.email, senha: contas.a.senha });
            confirmar((await requisitar('/usuarios/perfil', a, 'PATCH', textos(originalA))).status === 200, 'Falha ao restaurar textos A.');
            confirmar((await requisitar('/usuarios/' + originalA.id + '/interesses', a, 'PUT', originalA.interesses.map(i => i.id))).status === 200, 'Falha ao restaurar interesses A.');
        }
        if (originalB) confirmar((await requisitar('/usuarios/' + originalB.id + '/interesses', b, 'PUT', originalB.interesses.map(i => i.id))).status === 200, 'Falha ao restaurar interesses B.');
        await requisitar('/auth/logout', a, 'POST');
        await requisitar('/auth/logout', b, 'POST');
    }
}

executar().catch(function (erro) { console.error(erro.message); process.exitCode = 1; });

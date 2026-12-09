const modalConversas = document.getElementById('modal-perfil');
const textoConversas = document.getElementById('texto-mensagem');
const historicoConversas = document.getElementById('historico-conversa');
const movimentoReduzidoConversas = matchMedia('(prefers-reduced-motion: reduce)');
let dadosConversas = null;
let conversaSelecionada = null;
let estadoListaConversas = 'desconhecido';
let geracaoConversas = 0;
let sequenciaConversas = 0;
let pedidoListaConversas = 0;
let operacaoConversas = null;
let aberturaConversas = null;
let consultaConversas = null;
let pollingConversas;
let tipoModalConversas = '';
let origemModalConversas;
const historicosConversas = new Map();
const rascunhosConversas = new Map();
const temporizadoresConversas = new Set();

function elementoConversas(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

function botaoConversas(texto, acao, classe = '') {
    const botao = elementoConversas('button', classe, texto);
    botao.type = 'button';
    botao.addEventListener('click', acao);
    return botao;
}

function modoFuncionalConversas(geracao = geracaoConversas) {
    return document.body.dataset.modo === 'friendship' && geracao === geracaoConversas;
}

function idValidoConversas(id) {
    return (typeof id === 'string' && id.trim() !== '') || (typeof id === 'number' && Number.isFinite(id));
}

function conversaPorId(id) { return dadosConversas?.conversas.find(function (conversa) { return conversa.id === id; }); }
function contatoDaConversa(id) { return dadosConversas?.contatos.find(function (contato) { return contato.id === conversaPorId(id)?.contatoId; }); }

function obterHistoricoConversas(id) {
    if (!historicosConversas.has(id)) historicosConversas.set(id, { mensagens: null, estado: 'desconhecido', pedido: 0, digitando: false, removidas: new Map() });
    return historicosConversas.get(id);
}

function obterRascunhoConversas(id) {
    if (!rascunhosConversas.has(id)) rascunhosConversas.set(id, { texto: '', arquivo: null, previa: '', selecao: 0 });
    return rascunhosConversas.get(id);
}

function avisarConversas(texto) {
    (modalConversas.open ? modalConversas.querySelector('.mensagem-modal') : document.getElementById('aviso-conversas')).textContent = texto;
}

function criarAvatarConversas(contato) {
    const moldura = elementoConversas('span', 'avatar-chat');
    const foto = elementoConversas('img');
    foto.alt = '';
    foto.hidden = !contato.foto;
    foto.onerror = function () { foto.hidden = true; };
    if (contato.foto) foto.src = contato.foto;
    moldura.append(foto, elementoConversas('span', '', Array.from((contato.nome || '').trim())[0]?.toLocaleUpperCase('pt-BR') || '?'));
    return moldura;
}

function carregarListaConversas(dados, contexto) {
    if (!modoFuncionalConversas(contexto?.geracao) || (contexto && contexto.pedido !== pedidoListaConversas)) return false;
    if (!dados || !idValidoConversas(dados.usuarioId) || !Array.isArray(dados.contatos) || !Array.isArray(dados.conversas) || dados.contatos.some(function (c) { return !c || !idValidoConversas(c.id) || !idValidoConversas(c.perfilId); }) || dados.conversas.some(function (c) { return !c || !idValidoConversas(c.id) || !dados.contatos.some(function (contato) { return contato.id === c.contatoId; }); }) || new Set(dados.conversas.map(function (c) { return c.id; })).size !== dados.conversas.length || new Set(dados.contatos.map(function (c) { return c.id; })).size !== dados.contatos.length) {
        estadoListaConversas = 'erro';
        renderizarContatosConversas();
        return false;
    }
    if (dadosConversas && dadosConversas.usuarioId !== dados.usuarioId) limparDadosConversas();
    const mudou = estadoListaConversas !== 'pronto' || JSON.stringify(dadosConversas) !== JSON.stringify(dados);
    dadosConversas = dados;
    estadoListaConversas = 'pronto';
    for (const id of historicosConversas.keys()) {
        if (!conversaPorId(id)) historicosConversas.delete(id);
    }
    if (!conversaPorId(conversaSelecionada)) conversaSelecionada = null;
    if (mudou) {
        renderizarContatosConversas();
        if (conversaSelecionada === null) renderizarConversaAtual();
    }
    return true;
}

function renderizarContatosConversas() {
    const lista = document.getElementById('lista-contatos');
    lista.replaceChildren();
    const estatico = !modoFuncionalConversas();
    const consulta = document.getElementById('pesquisa-contatos').value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
    const contatos = estatico ? [] : dadosConversas?.contatos.filter(function (contato) {
        return (contato.nome + ' ' + (contato.usuario || '')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').includes(consulta);
    });
    const estado = document.getElementById('estado-contatos');
    estado.hidden = Boolean(contatos?.length) && estadoListaConversas === 'pronto';
    estado.querySelector('h3').textContent = estatico ? 'Nenhuma conversa' : estadoListaConversas === 'carregando' ? 'Carregando conversas…' : estadoListaConversas === 'erro' ? 'Não foi possível carregar as conversas.' : estadoListaConversas === 'desconhecido' ? 'Conversas ainda não carregadas' : !dadosConversas.contatos.length ? 'Nenhuma conversa' : 'Nenhuma conversa encontrada';
    estado.querySelector('p').textContent = estatico || dadosConversas?.contatos.length === 0 ? 'Suas conversas aparecerão aqui.' : dadosConversas && !contatos.length ? 'Tente outro nome na pesquisa.' : '';
    document.getElementById('recarregar-contatos').hidden = estatico || (estadoListaConversas !== 'erro' && estadoListaConversas !== 'desconhecido');
    document.getElementById('pesquisa-contatos').disabled = estatico || !dadosConversas;
    document.querySelector('.painel-contatos').setAttribute('aria-busy', String(estadoListaConversas === 'carregando'));
    contatos?.forEach(function (contato) {
        const conversa = dadosConversas.conversas.find(function (item) { return item.contatoId === contato.id; });
        const botao = botaoConversas('', function () {
            if (conversa) abrirConversa(conversa.id);
            else abrirConversaComContato(contato);
        }, 'contato-conversa');
        botao.setAttribute('aria-current', String(Boolean(conversa && conversa.id === conversaSelecionada)));
        const resumo = elementoConversas('span', 'resumo-contato');
        resumo.append(elementoConversas('strong', '', contato.nome || 'Contato'), elementoConversas('span', '', conversa?.ultimaMensagem || contato.usuario || ''));
        botao.append(criarAvatarConversas(contato), resumo);
        if (conversa?.naoLidas > 0) {
            const contador = elementoConversas('span', 'nao-lidas-chat', String(conversa.naoLidas));
            contador.setAttribute('aria-label', conversa.naoLidas + ' mensagens não lidas');
            botao.appendChild(contador);
        }
        const item = elementoConversas('li'); item.appendChild(botao); lista.appendChild(item);
    });
}

async function abrirConversaComContato(contato) {
    if (!modoFuncionalConversas() || aberturaConversas || !dadosConversas) return;
    const geracao = geracaoConversas;
    const usuarioId = dadosConversas.usuarioId;
    const pedido = api.iniciarConversa(usuarioId, contato);
    aberturaConversas = pedido;
    try {
        const conversa = await pedido;
        if (!modoFuncionalConversas(geracao) || dadosConversas?.usuarioId !== usuarioId) return;
        if (!dadosConversas.contatos.some(function (item) { return item.id === contato.id; })) return;
        if (!conversaPorId(conversa.id)) dadosConversas.conversas.push(conversa);
        abrirConversa(conversa.id);
    } catch (erro) {
        if (modoFuncionalConversas(geracao)) tratarErroConversas(erro);
    } finally {
        if (aberturaConversas === pedido) aberturaConversas = null;
    }
}

function abrirConversa(id) {
    if (!modoFuncionalConversas() || !conversaPorId(id)) return;
    if (modalConversas.open) fecharModalConversas(false);
    fecharMenusConversas();
    conversaSelecionada = id;
    const historico = obterHistoricoConversas(id);
    historico.digitando = false;
    renderizarContatosConversas();
    renderizarConversaAtual();
    pedirHistoricoConversas(id);
}

function carregarHistoricoConversas(id, mensagens, contexto) {
    if (!modoFuncionalConversas(contexto?.geracao) || !conversaPorId(id)) return false;
    const historico = obterHistoricoConversas(id);
    if (contexto && contexto.pedido !== historico.pedido) return false;
    if (!Array.isArray(mensagens) || mensagens.some(function (m) { return !m || !idValidoConversas(m.id) || m.conversaId !== id || !idValidoConversas(m.autorId); }) || new Set(mensagens.map(function (m) { return m.id; })).size !== mensagens.length) {
        historico.estado = 'erro';
        if (conversaSelecionada === id) renderizarMensagensConversas();
        return false;
    }
    const anteriores = historico.mensagens;
    const estadoAnterior = historico.estado;
    historico.mensagens = mensagens.filter(function (m) { return !historico.removidas.has(m.id) || (m.revisao || 0) > historico.removidas.get(m.id); }).map(function (m) {
        const anterior = historico.mensagens?.find(function (item) { return item.id === m.id; });
        return anterior && (anterior.revisao || 0) > (m.revisao || 0) ? anterior : m;
    });
    historico.estado = 'pronto';
    if (conversaSelecionada === id && (estadoAnterior !== 'pronto' || JSON.stringify(anteriores) !== JSON.stringify(historico.mensagens))) {
        const posicao = historicoConversas.scrollTop;
        const pertoDoFim = anteriores === null || historicoConversas.scrollHeight - posicao - historicoConversas.clientHeight < 80;
        const ultima = historico.mensagens.at(-1);
        const novaId = anteriores?.length && ultima && !anteriores.some(function (item) { return item.id === ultima.id; }) ? ultima.id : undefined;
        renderizarMensagensConversas(novaId);
        atualizarCompositorConversas();
        historicoConversas.scrollTop = pertoDoFim ? historicoConversas.scrollHeight : posicao;
    }
    return true;
}

function renderizarConversaAtual() {
    const contato = modoFuncionalConversas() && contatoDaConversa(conversaSelecionada);
    document.getElementById('introducao-conversa').hidden = Boolean(contato);
    document.getElementById('conversa-aberta').hidden = !contato;
    if (!contato) { document.getElementById('lista-mensagens').replaceChildren(); return; }
    document.getElementById('avatar-cabecalho').replaceChildren(criarAvatarConversas(contato));
    document.getElementById('nome-contato').textContent = contato.nome || 'Contato';
    document.getElementById('presenca-contato').textContent = contato.presenca || '';
    document.getElementById('perfil-contato').href = 'tela-inicial.html?perfil=visitante&id=' + encodeURIComponent(contato.perfilId);
    textoConversas.value = obterRascunhoConversas(conversaSelecionada).texto;
    renderizarMensagensConversas();
    atualizarCompositorConversas();
}

function criarMensagemConversas(mensagem) {
    const propria = mensagem.autorId === dadosConversas.usuarioId;
    const artigo = elementoConversas('article', 'mensagem-chat' + (propria ? ' enviada' : ''));
    artigo.dataset.mensagemId = JSON.stringify(mensagem.id);
    if (mensagem.imagem) {
        const botao = botaoConversas('', function () { abrirVisualizadorConversas(mensagem.imagem); }, 'imagem-mensagem');
        botao.setAttribute('aria-label', 'Visualizar imagem');
        const imagem = elementoConversas('img'); imagem.alt = mensagem.descricaoImagem || 'Imagem da mensagem'; imagem.src = mensagem.imagem;
        imagem.onerror = function () { imagem.hidden = true; botao.textContent = 'Não foi possível abrir a imagem'; };
        botao.appendChild(imagem); artigo.appendChild(botao);
    }
    if (mensagem.texto) artigo.appendChild(elementoConversas('p', 'texto-mensagem', mensagem.texto));
    const meta = elementoConversas('footer', 'metadados-mensagem');
    if (mensagem.editada) meta.appendChild(elementoConversas('span', '', 'editada'));
    const data = new Date(mensagem.dataHora);
    const hora = elementoConversas('time', '', Number.isNaN(data.getTime()) ? '' : data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    if (!Number.isNaN(data.getTime())) hora.dateTime = data.toISOString();
    meta.appendChild(hora);
    if (propria) {
        const status = elementoConversas('span', 'status-mensagem');
        preencherStatusConversas(status, mensagem.status);
        meta.appendChild(status);
    }
    artigo.appendChild(meta);
    if (propria && mensagem.status === 'falha') artigo.appendChild(botaoConversas('Tentar novamente', function () { iniciarAcaoConversas('reenviar', { mensagemId: mensagem.id }); }, 'tentar-mensagem'));
    const opcoes = botaoConversas('⋯', function () { abrirMenuMensagemConversas(mensagem, opcoes); }, 'abrir-menu-mensagem');
    opcoes.setAttribute('aria-label', 'Opções da mensagem'); opcoes.setAttribute('aria-expanded', 'false'); artigo.appendChild(opcoes);
    return artigo;
}

function preencherStatusConversas(elemento, status) {
    const estados = { enviada: 'Enviada', pendente: 'Pendente', entregue: 'Entregue', lida: 'Lida', falha: 'Falha no envio' };
    elemento.textContent = ['entregue', 'lida'].includes(status) ? '✓✓' : status === 'enviada' ? '✓' : status === 'falha' ? '!' : '';
    elemento.dataset.status = status || 'desconhecido';
    elemento.setAttribute('aria-label', estados[status] || 'Status indisponível');
    elemento.title = estados[status] || 'Status indisponível';
}

function renderizarMensagensConversas(novaId) {
    if (!modoFuncionalConversas() || !conversaPorId(conversaSelecionada)) return;
    const historico = obterHistoricoConversas(conversaSelecionada);
    const lista = document.getElementById('lista-mensagens'); lista.replaceChildren();
    const estado = document.getElementById('estado-mensagens');
    estado.hidden = Boolean(historico.mensagens?.length) && historico.estado === 'pronto';
    estado.querySelector('h3').textContent = historico.estado === 'carregando' ? 'Carregando mensagens…' : historico.estado === 'desconhecido' ? 'Mensagens ainda não carregadas' : historico.estado === 'erro' ? 'Não foi possível carregar as mensagens.' : 'Nenhuma mensagem';
    estado.querySelector('p').textContent = historico.estado === 'pronto' && historico.mensagens?.length === 0 ? 'As mensagens da conversa aparecerão aqui.' : '';
    document.getElementById('recarregar-mensagens').hidden = !['erro', 'desconhecido'].includes(historico.estado);
    historicoConversas.setAttribute('aria-busy', String(historico.estado === 'carregando'));
    let diaAnterior = '';
    historico.mensagens?.forEach(function (mensagem) {
        const data = new Date(mensagem.dataHora);
        const dia = Number.isNaN(data.getTime()) ? '' : data.toLocaleDateString('pt-BR');
        if (dia && dia !== diaAnterior) { lista.appendChild(elementoConversas('p', 'dia-mensagens', dia)); diaAnterior = dia; }
        const artigo = criarMensagemConversas(mensagem);
        if (mensagem.id === novaId) artigo.classList.add('nova');
        lista.appendChild(artigo);
    });
    document.getElementById('digitando-conversa').hidden = historico.estado !== 'pronto' || !historico.digitando || Boolean(contatoDaConversa(conversaSelecionada)?.bloqueado);
}

// Entradas de apresentação para atualizações externas, sem definir transporte/protocolo.
function receberMensagemConversa(idConversa, mensagem, geracao = geracaoConversas) {
    if (!modoFuncionalConversas(geracao) || !conversaPorId(idConversa) || !mensagem || mensagem.conversaId !== idConversa || !idValidoConversas(mensagem.id) || !idValidoConversas(mensagem.autorId)) return false;
    const historico = obterHistoricoConversas(idConversa);
    if (historico.mensagens === null) return false; // Não transformar histórico desconhecido em lista parcial.
    const indice = historico.mensagens.findIndex(function (m) { return m.id === mensagem.id; });
    const revisao = mensagem.revisao || 0;
    if (historico.removidas.has(mensagem.id) && revisao <= historico.removidas.get(mensagem.id)) return false;
    if (indice >= 0 && revisao <= (historico.mensagens[indice].revisao || 0)) return false;
    if (indice >= 0) historico.mensagens[indice] = mensagem;
    else historico.mensagens.push(mensagem);
    if (idConversa === conversaSelecionada) {
        const pertoDoFim = historicoConversas.scrollHeight - historicoConversas.scrollTop - historicoConversas.clientHeight < 80;
        renderizarMensagensConversas(indice < 0 ? mensagem.id : undefined);
        if (pertoDoFim) historicoConversas.scrollTop = historicoConversas.scrollHeight;
    }
    return true;
}

function atualizarStatusMensagemConversa(idConversa, idMensagem, status, revisao, geracao = geracaoConversas) {
    if (!modoFuncionalConversas(geracao) || !['pendente', 'entregue', 'lida', 'falha'].includes(status) || !Number.isFinite(revisao)) return false;
    const mensagem = historicosConversas.get(idConversa)?.mensagens?.find(function (m) { return m.id === idMensagem; });
    if (!mensagem || revisao <= (mensagem.revisao || 0)) return false;
    mensagem.status = status;
    mensagem.revisao = revisao;
    if (idConversa === conversaSelecionada) {
        const artigo = Array.from(document.querySelectorAll('.mensagem-chat')).find(function (e) { return e.dataset.mensagemId === JSON.stringify(idMensagem); });
        const indicador = artigo?.querySelector('.status-mensagem');
        if (indicador) {
            // Preserva o nó para a transição de cor entre entregue/lida.
            preencherStatusConversas(indicador, status);
            artigo.querySelector('.tentar-mensagem')?.remove();
            if (status === 'falha') artigo.appendChild(botaoConversas('Tentar novamente', function () { iniciarAcaoConversas('reenviar', { mensagemId: idMensagem }); }, 'tentar-mensagem'));
        }
    }
    return true;
}

function informarDigitacaoConversa(id, ativo, geracao = geracaoConversas) {
    if (!modoFuncionalConversas(geracao) || !conversaPorId(id)) return;
    obterHistoricoConversas(id).digitando = ativo === true;
    if (id === conversaSelecionada) document.getElementById('digitando-conversa').hidden = obterHistoricoConversas(id).estado !== 'pronto' || !ativo || Boolean(contatoDaConversa(id)?.bloqueado);
}

function atualizarContatoConversa(contato, geracao = geracaoConversas) {
    if (!modoFuncionalConversas(geracao) || !dadosConversas) return;
    const indice = dadosConversas.contatos.findIndex(function (c) { return c.id === contato.id; });
    if (indice < 0 || !idValidoConversas(contato.perfilId)) return;
    dadosConversas.contatos[indice] = contato;
    renderizarContatosConversas(); renderizarConversaAtual();
}

function atualizarResumoConversa(conversa, geracao = geracaoConversas) {
    if (!modoFuncionalConversas(geracao) || !dadosConversas || !dadosConversas.contatos.some(function (c) { return c.id === conversa.contatoId; })) return;
    const indice = dadosConversas.conversas.findIndex(function (c) { return c.id === conversa.id; });
    if (indice < 0) return;
    dadosConversas.conversas[indice] = conversa;
    renderizarContatosConversas();
}

function atualizarCompositorConversas() {
    const contato = contatoDaConversa(conversaSelecionada);
    const pronto = modoFuncionalConversas() && contato && !contato.bloqueado && obterHistoricoConversas(conversaSelecionada).estado === 'pronto';
    document.querySelectorAll('#formulario-mensagem textarea, #formulario-mensagem button, #rascunho-anexo button').forEach(function (campo) { campo.disabled = !pronto || Boolean(operacaoConversas); });
    document.querySelectorAll('.modo-perfil').forEach(function (campo) { campo.disabled = Boolean(operacaoConversas); });
    document.querySelectorAll('#modal-perfil button, #modal-perfil textarea, #modal-perfil input').forEach(function (campo) { campo.disabled = Boolean(operacaoConversas); });
    if (!contato) return;
    const rascunho = obterRascunhoConversas(conversaSelecionada);
    document.getElementById('rascunho-anexo').hidden = !rascunho.arquivo;
    document.getElementById('enviar-texto').hidden = !rascunho.texto.trim() && !rascunho.arquivo;
    document.getElementById('formulario-mensagem').setAttribute('aria-busy', String(Boolean(operacaoConversas)));
}

function limparAnexoConversas(id) {
    const rascunho = rascunhosConversas.get(id);
    if (!rascunho) return;
    ++rascunho.selecao;
    if (rascunho.previa) URL.revokeObjectURL(rascunho.previa);
    rascunho.arquivo = null; rascunho.previa = '';
    if (id === conversaSelecionada) atualizarCompositorConversas();
}

function prepararImagemConversa(arquivo) {
    if (!modoFuncionalConversas() || !conversaPorId(conversaSelecionada) || operacaoConversas || obterHistoricoConversas(conversaSelecionada).estado !== 'pronto' || contatoDaConversa(conversaSelecionada).bloqueado) return;
    const id = conversaSelecionada;
    const geracao = geracaoConversas;
    const rascunho = obterRascunhoConversas(id);
    const selecao = ++rascunho.selecao;
    if (!arquivo || !['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type)) { avisarConversas('Selecione uma imagem JPG, PNG ou WEBP.'); return; }
    const url = URL.createObjectURL(arquivo);
    const teste = new Image();
    teste.onload = function () {
        if (!modoFuncionalConversas(geracao) || rascunho.selecao !== selecao) { URL.revokeObjectURL(url); return; }
        if (rascunho.previa) URL.revokeObjectURL(rascunho.previa);
        rascunho.arquivo = arquivo; rascunho.previa = url;
        if (conversaSelecionada === id) { atualizarCompositorConversas(); abrirModalConversa('imagem'); }
    };
    teste.onerror = function () { URL.revokeObjectURL(url); if (modoFuncionalConversas(geracao) && selecao === rascunho.selecao && id === conversaSelecionada) avisarConversas('Não foi possível abrir essa imagem. Escolha outro arquivo.'); };
    teste.src = url;
}

// Mantém os File originais fora dos dados serializáveis/URLs de apresentação.
function coletarRascunhoConversa(id = conversaSelecionada) {
    const rascunho = obterRascunhoConversas(id);
    return { conversaId: id, texto: rascunho.texto, arquivo: rascunho.arquivo };
}

async function solicitarAcaoConversas(acao, dados, arquivos, contexto) {
    try {
        if (acao === 'listar') {
            carregarListaConversas(await api.carregarConversas(), contexto);
        } else if (acao === 'historico') {
            carregarHistoricoConversas(dados.conversaId, await api.carregarMensagens(dados.conversaId), contexto);
        } else if (acao === 'enviar' && !arquivos?.imagem) {
            const mensagem = await api.enviarMensagem(dados.conversaId, dadosConversas.usuarioId, dados.texto);
            confirmarAcaoConversas(contexto, { mensagem });
        } else {
            falharAcaoConversas(contexto, 'Esta ação ainda não está disponível.');
        }
    } catch (erro) {
        if (!modoFuncionalConversas(contexto.geracao)) return;
        if (erro.status === 401) {
            tratarErroConversas(erro);
            return;
        }
        if (contexto.tipo !== 'lista' && [403, 404].includes(erro.status) && contexto.conversaId === conversaSelecionada) {
            historicosConversas.delete(contexto.conversaId);
            conversaSelecionada = null;
            renderizarConversaAtual();
            atualizarCompositorConversas();
            pedirListaConversas();
        }
        falharAcaoConversas(contexto, acao === 'enviar' && (!erro.status || erro.status >= 500)
            ? 'O envio não pôde ser confirmado. Confira o histórico antes de tentar de novo.' : erro.message);
    }
}

function tratarErroConversas(erro) {
    if (erro.status === 401) {
        limparDadosConversas();
        window.location.replace('../../index.html');
    } else {
        avisarConversas(erro.message);
    }
}


function notificarDigitacaoConversa(idConversa, ativo) {
    // Integração futura: informar mudança de digitação local, sem simular presença remota.
}

function pedirListaConversas(automatica = false) {
    if (!modoFuncionalConversas() || consultaConversas || aberturaConversas) return;
    if (!automatica || !dadosConversas) estadoListaConversas = 'carregando';
    const contexto = { tipo: 'lista', geracao: geracaoConversas, pedido: ++sequenciaConversas };
    pedidoListaConversas = contexto.pedido;
    if (estadoListaConversas === 'carregando') renderizarContatosConversas();
    const consulta = solicitarAcaoConversas('listar', {}, null, contexto);
    consultaConversas = consulta;
    return consulta.finally(function () {
        if (consultaConversas === consulta) consultaConversas = null;
    });
}

function pedirHistoricoConversas(id = conversaSelecionada, automatica = false) {
    if (!modoFuncionalConversas() || !conversaPorId(id)) return;
    const contexto = { tipo: 'historico', conversaId: id, geracao: geracaoConversas, pedido: ++sequenciaConversas };
    const historico = obterHistoricoConversas(id);
    if (historico.consulta || operacaoConversas) return;
    historico.pedido = contexto.pedido;
    if (!automatica || historico.mensagens === null) {
        historico.estado = 'carregando';
        if (id === conversaSelecionada) { renderizarMensagensConversas(); atualizarCompositorConversas(); }
    }
    const consulta = solicitarAcaoConversas('historico', { conversaId: id }, null, contexto);
    historico.consulta = consulta;
    return consulta.finally(function () { historico.consulta = null; });
}

function contextoAcaoConversasAtual(contexto) {
    return contexto && modoFuncionalConversas(contexto.geracao) && operacaoConversas?.contexto.pedido === contexto.pedido;
}

function falharAcaoConversas(contexto, mensagem = 'Não foi possível concluir. Tente novamente.') {
    if (!contexto || !modoFuncionalConversas(contexto.geracao)) return;
    if (contexto.tipo === 'lista') {
        if (contexto.pedido !== pedidoListaConversas) return;
        estadoListaConversas = 'erro'; renderizarContatosConversas();
    } else if (contexto.tipo === 'historico') {
        const historico = historicosConversas.get(contexto.conversaId);
        if (!historico || historico.pedido !== contexto.pedido) return;
        historico.estado = 'erro';
        if (contexto.conversaId !== conversaSelecionada) return;
        renderizarMensagensConversas();
    } else {
        if (!contextoAcaoConversasAtual(contexto)) return;
        operacaoConversas = null;
    }
    atualizarCompositorConversas();
    avisarConversas(mensagem);
}

function iniciarAcaoConversas(acao, complemento = {}) {
    if (!modoFuncionalConversas() || operacaoConversas || !conversaPorId(conversaSelecionada)) return;
    const id = conversaSelecionada;
    const historico = obterHistoricoConversas(id);
    const contato = contatoDaConversa(id);
    const mensagem = historico.mensagens?.find(function (m) { return m.id === complemento.mensagemId; });
    if (['enviar', 'reenviar', 'editar'].includes(acao) && (historico.estado !== 'pronto' || contato.bloqueado)) return;
    if (['editar', 'excluir-mensagem', 'reenviar'].includes(acao) && (!mensagem || mensagem.autorId !== dadosConversas.usuarioId)) return;
    if (acao === 'editar' && (mensagem.podeEditar !== true || !complemento.texto?.trim())) return;
    if (acao === 'excluir-mensagem' && mensagem.podeExcluir !== true) return;
    if (acao === 'reenviar' && mensagem.status !== 'falha') return;
    const rascunho = obterRascunhoConversas(id);
    if (acao === 'enviar' && !rascunho.texto.trim() && !rascunho.arquivo) return;
    const dados = { conversaId: id, contatoId: contato.id, ...complemento };
    let arquivos = null;
    if (acao === 'enviar') {
        dados.texto = rascunho.texto;
        arquivos = { imagem: rascunho.arquivo };
    }
    const contexto = { tipo: 'acao', conversaId: id, geracao: geracaoConversas, pedido: ++sequenciaConversas };
    if (acao === 'enviar') historico.pedido = contexto.pedido;
    operacaoConversas = { acao, dados, arquivos, contexto };
    atualizarCompositorConversas(); avisarConversas('Aguarde…');
    solicitarAcaoConversas(acao, dados, arquivos, contexto);
}

function removerMensagemConversa(idConversa, idMensagem, revisao, geracao = geracaoConversas) {
    if (!modoFuncionalConversas(geracao) || !Number.isFinite(revisao)) return false;
    const historico = historicosConversas.get(idConversa);
    if (!historico?.mensagens) return false;
    const mensagem = historico.mensagens.find(function (m) { return m.id === idMensagem; });
    if (revisao <= (historico.removidas.get(idMensagem) ?? -1) || (mensagem && revisao <= (mensagem.revisao || 0))) return false;
    historico.removidas.set(idMensagem, revisao);
    historico.mensagens = historico.mensagens.filter(function (m) { return m.id !== idMensagem; });
    if (idConversa === conversaSelecionada) {
        const artigo = Array.from(document.querySelectorAll('.mensagem-chat')).find(function (e) { return e.dataset.mensagemId === JSON.stringify(idMensagem); });
        if (artigo) {
            artigo.classList.add('excluindo');
            const finalizar = function () {
                clearTimeout(temporizador); temporizadoresConversas.delete(temporizador);
                if (!artigo.isConnected) return;
                renderizarMensagensConversas();
            };
            artigo.addEventListener('animationend', finalizar, { once: true });
            const temporizador = setTimeout(finalizar, movimentoReduzidoConversas.matches ? 0 : 200);
            temporizadoresConversas.add(temporizador);
        } else renderizarMensagensConversas();
    }
    return true;
}

function confirmarAcaoConversas(contexto, resposta) {
    if (!contextoAcaoConversasAtual(contexto) || !resposta) return false;
    const operacao = operacaoConversas;
    const { acao, dados } = operacao;
    const id = dados.conversaId;
    let aplicada = false;
    if (['enviar', 'editar', 'reenviar'].includes(acao)) {
        const mensagem = resposta.mensagem;
        if (mensagem?.conversaId === id && mensagem.autorId === dadosConversas.usuarioId && (acao === 'enviar' || mensagem.id === dados.mensagemId)) aplicada = receberMensagemConversa(id, mensagem, contexto.geracao);
        // Uma atualização de tempo real pode ter chegado antes da confirmação REST.
        if (!aplicada && mensagem?.conversaId === id && (acao === 'enviar' || mensagem.id === dados.mensagemId)) aplicada = obterHistoricoConversas(id).mensagens?.some(function (m) { return m.id === mensagem.id && m.autorId === dadosConversas.usuarioId && (m.revisao || 0) >= (mensagem.revisao || 0); });
        if (aplicada && acao === 'enviar') {
            const rascunho = obterRascunhoConversas(id);
            if (rascunho.texto === dados.texto && rascunho.arquivo === operacao.arquivos.imagem) { rascunho.texto = ''; limparAnexoConversas(id); }
        }
    } else if (acao === 'excluir-mensagem') {
        if (resposta.confirmado === true && resposta.conversaId === id && resposta.mensagemId === dados.mensagemId && Number.isFinite(resposta.revisao)) aplicada = removerMensagemConversa(id, dados.mensagemId, resposta.revisao, contexto.geracao) || obterHistoricoConversas(id).removidas.get(dados.mensagemId) >= resposta.revisao;
    } else if (acao === 'silenciar') {
        if (resposta.conversa?.id === id && resposta.conversa.contatoId === dados.contatoId && typeof resposta.conversa.silenciada === 'boolean') { atualizarResumoConversa(resposta.conversa); aplicada = true; }
    } else if (acao === 'bloquear') {
        if (resposta.contato?.id === dados.contatoId && idValidoConversas(resposta.contato.perfilId) && resposta.contato.bloqueado === true) { atualizarContatoConversa(resposta.contato); informarDigitacaoConversa(id, false); aplicada = true; }
    } else if (acao === 'excluir-conversa') {
        if (resposta.confirmado === true && resposta.conversaId === id) {
            dadosConversas.conversas = dadosConversas.conversas.filter(function (c) { return c.id !== id; });
            limparAnexoConversas(id); rascunhosConversas.delete(id); historicosConversas.delete(id);
            if (conversaSelecionada === id) conversaSelecionada = null;
            aplicada = true;
        }
    } else if (acao === 'denunciar') aplicada = resposta.confirmado === true && resposta.contatoId === dados.contatoId;
    if (!aplicada) { falharAcaoConversas(contexto); return false; }
    operacaoConversas = null;
    if (modalConversas.open) fecharModalConversas(false);
    renderizarContatosConversas();
    if (conversaSelecionada === id && ['enviar', 'excluir-conversa', 'bloquear'].includes(acao)) renderizarConversaAtual();
    if (conversaSelecionada === null) renderizarConversaAtual();
    atualizarCompositorConversas();
    const avisos = { enviar: '', editar: 'Mensagem atualizada.', reenviar: '', 'excluir-mensagem': 'Mensagem excluída.', silenciar: 'Notificações atualizadas.', bloquear: 'Usuário bloqueado.', 'excluir-conversa': 'Conversa excluída.', denunciar: 'Denúncia enviada.' };
    avisarConversas(avisos[acao]);
    return true;
}

function fecharMenusConversas() {
    document.getElementById('menu-conversa').hidden = true;
    document.querySelectorAll('.menu-mensagem').forEach(function (menu) { menu.remove(); });
    document.querySelectorAll('[aria-expanded="true"]').forEach(function (botao) { botao.setAttribute('aria-expanded', 'false'); });
}

function abrirMenuConversa() {
    if (!modoFuncionalConversas() || !conversaPorId(conversaSelecionada)) return;
    const menu = document.getElementById('menu-conversa');
    const aberto = !menu.hidden;
    fecharMenusConversas();
    if (aberto) return;
    menu.replaceChildren();
    const perfil = elementoConversas('a', '', 'Ver perfil'); perfil.href = document.getElementById('perfil-contato').href; menu.appendChild(perfil);
    const silenciada = conversaPorId(conversaSelecionada).silenciada;
    [[silenciada ? 'Reativar notificações' : 'Silenciar notificações', 'silenciar'], ['Excluir conversa', 'excluir-conversa'], ['Bloquear usuário', 'bloquear'], ['Denunciar usuário', 'denunciar']].forEach(function ([texto, acao]) {
        menu.appendChild(botaoConversas(texto, function () { abrirModalConversa(acao); }));
    });
    menu.hidden = false;
    document.getElementById('opcoes-conversa').setAttribute('aria-expanded', 'true');
    perfil.focus();
}

function abrirMenuMensagemConversas(mensagem, origem) {
    if (!modoFuncionalConversas()) return;
    fecharMenusConversas();
    const menu = elementoConversas('div', 'menu-chat menu-mensagem');
    if (mensagem.texto) menu.appendChild(botaoConversas('Copiar texto', async function () {
        try { await navigator.clipboard.writeText(mensagem.texto); fecharMenusConversas(); origem.focus(); }
        catch { avisarConversas('Não foi possível copiar o texto.'); }
    }));
    if (mensagem.autorId === dadosConversas.usuarioId) {
        if (mensagem.podeEditar === true && mensagem.texto) menu.appendChild(botaoConversas('Editar mensagem', function () { abrirModalConversa('editar', mensagem); }));
        if (mensagem.podeExcluir === true) menu.appendChild(botaoConversas('Excluir mensagem', function () { abrirModalConversa('excluir-mensagem', mensagem); }));
    }
    if (!menu.children.length) return;
    document.querySelector('.painel-conversa').appendChild(menu);
    const posicao = origem.getBoundingClientRect();
    menu.style.left = Math.max(16, Math.min(innerWidth - menu.offsetWidth - 16, posicao.right - menu.offsetWidth)) + 'px';
    menu.style.top = Math.max(16, Math.min(innerHeight - menu.offsetHeight - 16, posicao.bottom)) + 'px';
    origem.setAttribute('aria-expanded', 'true');
    menu.querySelector('button').focus();
}

function campoModalConversas(id, rotulo, valor = '', tag = 'textarea') {
    const grupo = elementoConversas('div', 'campo-modal-chat');
    const label = elementoConversas('label', '', rotulo); label.htmlFor = id;
    const campo = elementoConversas(tag); campo.id = id; campo.value = valor;
    grupo.append(label, campo); document.getElementById('conteudo-modal').appendChild(grupo);
    return campo;
}

function fecharModalConversas(descartarAnexo = true) {
    if (tipoModalConversas === 'imagem' && descartarAnexo) limparAnexoConversas(conversaSelecionada);
    modalConversas.close(); tipoModalConversas = '';
    if (origemModalConversas?.isConnected) origemModalConversas.focus();
}

function abrirVisualizadorConversas(url) {
    if (!modoFuncionalConversas() || operacaoConversas) return;
    abrirModalConversa('visualizar');
    const imagem = elementoConversas('img', 'previa-chat'); imagem.alt = 'Imagem ampliada'; imagem.src = url;
    imagem.onerror = function () { imagem.hidden = true; avisarConversas('Não foi possível abrir essa imagem.'); };
    document.getElementById('conteudo-modal').appendChild(imagem);
}

function abrirModalConversa(tipo, mensagem = null) {
    if (!modoFuncionalConversas() || !conversaPorId(conversaSelecionada) || operacaoConversas) return;
    origemModalConversas = document.activeElement;
    fecharMenusConversas(); tipoModalConversas = tipo;
    modalConversas.classList.toggle('visualizador-chat', tipo === 'visualizar');
    const silenciada = conversaPorId(conversaSelecionada).silenciada;
    const textos = {
        imagem: ['Enviar imagem', 'Confira a imagem antes de enviar.', 'Enviar'],
        visualizar: ['Imagem', '', 'Fechar'],
        editar: ['Editar mensagem', 'Altere o texto da sua mensagem.', 'Salvar'],
        'excluir-mensagem': ['Excluir mensagem?', 'A mensagem será removida. Confirme para continuar.', 'Excluir'],
        silenciar: [silenciada ? 'Reativar notificações?' : 'Silenciar notificações?', silenciada ? 'Você voltará a receber avisos desta conversa.' : 'Você não receberá avisos desta conversa. Pode reativá-los a qualquer momento.', silenciada ? 'Reativar' : 'Silenciar'],
        'excluir-conversa': ['Excluir conversa?', 'A conversa será removida da sua lista. Isso não apaga mensagens do outro participante.', 'Excluir'],
        bloquear: ['Bloquear usuário?', 'O usuário não poderá entrar em contato com você. Você poderá gerenciar bloqueios nas configurações.', 'Bloquear'],
        denunciar: ['Denunciar usuário', 'Selecione o motivo da denúncia. A denúncia é privada.', 'Denunciar']
    };
    const texto = textos[tipo];
    document.getElementById('titulo-modal').textContent = texto[0]; document.getElementById('descricao-modal').textContent = texto[1];
    document.getElementById('conteudo-modal').replaceChildren(); modalConversas.querySelector('.mensagem-modal').textContent = '';
    const acoes = modalConversas.querySelector('.acoes-modal'); acoes.replaceChildren();
    if (tipo === 'imagem') {
        const rascunho = obterRascunhoConversas(conversaSelecionada);
        if (!rascunho.arquivo) return;
        const imagem = elementoConversas('img', 'previa-chat'); imagem.alt = 'Prévia da imagem selecionada'; imagem.src = rascunho.previa;
        document.getElementById('conteudo-modal').appendChild(imagem);
        campoModalConversas('legenda-imagem', 'Adicionar legenda (opcional)', rascunho.texto, 'input').addEventListener('input', function (evento) { rascunho.texto = evento.target.value; textoConversas.value = rascunho.texto; });
    } else if (tipo === 'editar') campoModalConversas('editar-texto', 'Mensagem', mensagem.texto).required = true;
    else if (tipo === 'denunciar') {
        const motivos = elementoConversas('fieldset', 'denuncia-motivos'); motivos.appendChild(elementoConversas('legend', 'rotulo-chat', 'Motivo'));
        ['Assédio ou ameaças', 'Conteúdo inadequado', 'Spam ou fraude', 'Outro motivo'].forEach(function (motivo) {
            const label = elementoConversas('label'); const campo = elementoConversas('input'); campo.type = 'radio'; campo.name = 'motivo-denuncia'; campo.value = motivo;
            label.append(campo, document.createTextNode(motivo)); motivos.appendChild(label);
        });
        document.getElementById('conteudo-modal').appendChild(motivos); campoModalConversas('detalhes-denuncia', 'Detalhes adicionais (opcional)');
    }
    if (tipo !== 'visualizar') acoes.appendChild(botaoConversas('Cancelar', function () { fecharModalConversas(); }));
    acoes.appendChild(botaoConversas(texto[2], function () {
        if (tipo === 'visualizar') { fecharModalConversas(false); return; }
        const dados = {};
        if (mensagem) dados.mensagemId = mensagem.id;
        if (tipo === 'editar') {
            const campo = document.getElementById('editar-texto'); campo.setCustomValidity(campo.value.trim() ? '' : 'Informe uma mensagem.');
            if (!campo.reportValidity()) return;
            dados.texto = campo.value;
        }
        if (tipo === 'silenciar') dados.silenciada = !silenciada;
        if (tipo === 'denunciar') {
            const selecionado = document.querySelector('[name="motivo-denuncia"]:checked');
            if (!selecionado) { avisarConversas('Selecione o motivo da denúncia.'); return; }
            dados.motivo = selecionado.value; dados.detalhes = document.getElementById('detalhes-denuncia').value;
        }
        iniciarAcaoConversas(tipo === 'imagem' ? 'enviar' : tipo, dados);
    }, ['excluir-mensagem', 'excluir-conversa', 'bloquear', 'denunciar'].includes(tipo) ? 'perigoso' : 'primario'));
    if (!modalConversas.open) modalConversas.showModal();
    modalConversas.querySelector('textarea, input:not([type="radio"]), button')?.focus();
}

function limparDadosConversas() {
    ++geracaoConversas; operacaoConversas = null; consultaConversas = null; aberturaConversas = null;
    rascunhosConversas.forEach(function (rascunho) { if (rascunho.previa) URL.revokeObjectURL(rascunho.previa); ++rascunho.selecao; });
    rascunhosConversas.clear(); historicosConversas.clear(); dadosConversas = null; conversaSelecionada = null; estadoListaConversas = 'desconhecido';
    if (modalConversas.open) fecharModalConversas(false);
    fecharMenusConversas(); renderizarContatosConversas(); renderizarConversaAtual(); atualizarCompositorConversas();
}

function alternarModoConversas(modo) {
    if (modo === document.body.dataset.modo || aberturaConversas || operacaoConversas) return; // Aguarda confirmação de mutação para não oferecer reenvio incerto.
    const anterior = conversaSelecionada;
    if (anterior) notificarDigitacaoConversa(anterior, false);
    ++geracaoConversas;
    consultaConversas = null;
    rascunhosConversas.forEach(function (rascunho) { ++rascunho.selecao; });
    historicosConversas.clear(); dadosConversas = null; conversaSelecionada = null; estadoListaConversas = 'desconhecido';
    if (modalConversas.open) fecharModalConversas(false);
    fecharMenusConversas(); document.body.dataset.modo = modo;
    document.querySelectorAll('.modo-perfil').forEach(function (botao) { botao.setAttribute('aria-pressed', String(botao.dataset.modo === modo)); });
    document.querySelector('.navegacao-perfil nav').inert = modo === 'findlove'; document.querySelector('.marca-perfil').inert = modo === 'findlove';
    document.getElementById('pesquisa-contatos').value = ''; document.getElementById('aviso-conversas').textContent = '';
    textoConversas.value = ''; document.getElementById('avatar-cabecalho').replaceChildren(); document.getElementById('nome-contato').textContent = ''; document.getElementById('presenca-contato').textContent = '';
    renderizarContatosConversas(); renderizarConversaAtual(); atualizarCompositorConversas();
    if (modo === 'friendship') pedirListaConversas();
}

document.getElementById('pesquisa-contatos').addEventListener('input', renderizarContatosConversas);
document.getElementById('recarregar-contatos').addEventListener('click', function () { pedirListaConversas(); });
document.getElementById('recarregar-mensagens').addEventListener('click', function () { pedirHistoricoConversas(); });
document.getElementById('opcoes-conversa').addEventListener('click', abrirMenuConversa);
document.getElementById('formulario-mensagem').addEventListener('submit', function (evento) {
    evento.preventDefault();
    if (obterRascunhoConversas(conversaSelecionada).arquivo) abrirModalConversa('imagem');
    else iniciarAcaoConversas('enviar');
});
textoConversas.addEventListener('input', function () {
    if (!modoFuncionalConversas() || !conversaPorId(conversaSelecionada)) return;
    obterRascunhoConversas(conversaSelecionada).texto = textoConversas.value;
    notificarDigitacaoConversa(conversaSelecionada, Boolean(textoConversas.value)); atualizarCompositorConversas();
});
textoConversas.addEventListener('keydown', function (evento) {
    if (evento.key === 'Enter' && !evento.shiftKey && !evento.isComposing) { evento.preventDefault(); document.getElementById('formulario-mensagem').requestSubmit(); }
});
textoConversas.addEventListener('blur', function () { if (modoFuncionalConversas() && conversaSelecionada !== null) notificarDigitacaoConversa(conversaSelecionada, false); });
document.getElementById('selecionar-imagem').addEventListener('click', function () { document.getElementById('arquivo-conversa').click(); });
document.getElementById('arquivo-conversa').addEventListener('change', function (evento) { prepararImagemConversa(evento.target.files[0]); evento.target.value = ''; });
document.getElementById('rever-anexo').addEventListener('click', function () { abrirModalConversa('imagem'); });
document.getElementById('remover-anexo').addEventListener('click', function () { limparAnexoConversas(conversaSelecionada); });
document.querySelectorAll('.modo-perfil').forEach(function (botao) { botao.addEventListener('click', function () { alternarModoConversas(botao.dataset.modo); }); });
document.getElementById('configuracoes-conversas').addEventListener('click', function () { if (modoFuncionalConversas()) window.location.assign('configuracoes.html'); });
modalConversas.addEventListener('cancel', function (evento) { evento.preventDefault(); if (!operacaoConversas) fecharModalConversas(); });
document.addEventListener('click', function (evento) { if (!evento.target.closest('.menu-chat, .abrir-menu-mensagem, #opcoes-conversa')) fecharMenusConversas(); });
document.addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape' && !modalConversas.open) { fecharMenusConversas(); document.getElementById('opcoes-conversa').focus(); }
});
async function atualizarConversasPeriodicamente() {
    const geracao = geracaoConversas;
    if (!document.hidden && modoFuncionalConversas() && !operacaoConversas && !aberturaConversas && !modalConversas.open) {
        await pedirListaConversas(true);
        if (modoFuncionalConversas(geracao) && !document.hidden) await pedirHistoricoConversas(conversaSelecionada, true);
    }
}

window.addEventListener('pageshow', function () {
    if (modoFuncionalConversas()) pedirListaConversas();
    pollingConversas = setInterval(atualizarConversasPeriodicamente, 5000);
});
window.addEventListener('pagehide', function () {
    clearInterval(pollingConversas);
    temporizadoresConversas.forEach(clearTimeout);
    limparDadosConversas();
});
renderizarContatosConversas(); renderizarConversaAtual(); atualizarCompositorConversas();

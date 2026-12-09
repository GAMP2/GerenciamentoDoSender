const formulario = document.querySelector('form');
const senha = document.getElementById('senha');
const confirmarSenha = document.getElementById('confirmarSenha');
const telefone = document.getElementById('telefone');
const identificador = document.getElementById('identificador');
const codigo = document.getElementById('codigo');
const digitos = Array.from(document.querySelectorAll('.digito input'));
const nascimento = document.getElementById('dataNascimento');
let intervaloReenvio;
let pedidoAutenticacao = 0;
let cadastroCarregado = true;
const paginasCadastro = {
    cadastro: 'cadastro.html',
    verificacaoCadastro: 'codigo-email_cadastro.html',
    dadosPerfil: 'paracomecar.html',
    dadosPessoais: 'faltapouco.html',
    interessesPerfil: 'interesses.html',
    concluido: 'bemvindo.html'
};

// Mostrar e ocultar cada senha sem alterar seu valor.
document.querySelectorAll('.olho').forEach(function (botao) {
    botao.addEventListener('click', function () {
        const campo = document.getElementById(botao.getAttribute('aria-controls'));
        if (!campo) return;
        const mostrar = campo.type === 'password';
        const nome = campo.id === 'confirmarSenha' ? 'confirmação da senha' : 'senha';
        campo.type = mostrar ? 'text' : 'password';
        botao.setAttribute('aria-pressed', String(mostrar));
        botao.setAttribute('aria-label', (mostrar ? 'Ocultar ' : 'Mostrar ') + nome);
    });
});

function validarSenhas() {
    if (!senha || !confirmarSenha) return;
    senha.setCustomValidity(senha.minLength > 0 && senha.value.length < senha.minLength
        ? 'Use pelo menos ' + senha.minLength + ' caracteres.' : '');
    confirmarSenha.setCustomValidity(senha.value === confirmarSenha.value ? '' : 'As senhas precisam ser iguais.');
}

function telefoneValido(valor) {
    return /^(\(\d{2}\)|\d{2})\s?\d{4,5}-?\d{4}$/.test(valor.trim());
}

function validarTelefone() {
    if (!telefone) return;
    telefone.setCustomValidity(telefoneValido(telefone.value) ? '' : 'Digite um telefone válido com DDD.');
}

function validarIdentificador() {
    if (!identificador) return;
    const valor = identificador.value.trim();
    const valido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) || telefoneValido(valor);
    identificador.setCustomValidity(valido ? '' : 'Digite um e-mail ou telefone válido.');
}

// Apenas formato: validade e expiração do código pertencem ao servidor.
function validarCodigo() {
    if (!codigo || !digitos.length) return;
    codigo.value = digitos.map(function (campo) { return campo.value; }).join('');
    digitos[0].setCustomValidity(/^[0-9]{6}$/.test(codigo.value) ? '' : 'Preencha os seis dígitos do código.');
}

function distribuirCodigo(valor, inicio) {
    const numeros = valor.replace(/\D/g, '').slice(0, digitos.length - inicio);
    for (let indice = 0; indice < numeros.length; indice++) {
        digitos[inicio + indice].value = numeros[indice];
    }
    if (numeros.length) digitos[Math.min(inicio + numeros.length, digitos.length - 1)].focus();
    validarCodigo();
    atualizarBotao();
}

digitos.forEach(function (campo, indice) {
    campo.addEventListener('input', function () {
        const valor = campo.value;
        campo.value = '';
        distribuirCodigo(valor, indice);
    });
    campo.addEventListener('paste', function (evento) {
        evento.preventDefault();
        distribuirCodigo(evento.clipboardData.getData('text'), indice);
    });
    campo.addEventListener('keydown', function (evento) {
        if (evento.key === 'Backspace' && !campo.value && indice > 0) digitos[indice - 1].focus();
        if (evento.key === 'ArrowLeft' && indice > 0) digitos[indice - 1].focus();
        if (evento.key === 'ArrowRight' && indice < digitos.length - 1) digitos[indice + 1].focus();
    });
});

function validarCampos() {
    if (!formulario) return;
    formulario.querySelectorAll('input[type="text"][required]').forEach(function (campo) {
        if (!campo.closest('.grupo-codigo')) campo.setCustomValidity(campo.value.trim() ? '' : 'Preencha este campo.');
    });
    validarSenhas();
    validarTelefone();
    validarIdentificador();
    validarCodigo();
}

function camposPreenchidos() {
    return formulario && Array.from(formulario.elements).every(function (campo) {
        return !campo.willValidate || campo.validity.valid;
    });
}

function atualizarBotao() {
    if (!formulario) return;
    const botao = formulario.querySelector('button[type="submit"]');
    if (botao) botao.disabled = formulario.getAttribute('aria-busy') === 'true' || !cadastroCarregado || !camposPreenchidos();
}

function atualizarErros() {
    if (!formulario) return;
    const erro = document.getElementById('erro-validacao');
    let mensagem = '';
    Array.from(formulario.elements).forEach(function (campo) {
        if (!campo.willValidate || !campo.dataset.tocado) return;
        const invalido = !campo.validity.valid;
        campo.setAttribute('aria-invalid', String(invalido));
        if (invalido && !mensagem) mensagem = campo.validationMessage;
        if (invalido && erro && !campo.getAttribute('aria-describedby')) campo.setAttribute('aria-describedby', erro.id);
    });
    if (erro) erro.textContent = mensagem;
}

// Renderização compartilhada; não autentica nem presume resposta de API.
function mostrarEstadoAutenticacao(estado, mensagem, pedido) {
    if (pedido !== undefined && pedido !== pedidoAutenticacao) return;
    const aviso = document.querySelector('.aviso');
    if (aviso) aviso.textContent = mensagem || '';
    if (formulario) formulario.setAttribute('aria-busy', String(estado === 'carregando'));
    atualizarBotao();
}

// Dados da etapa atual, sem persistir credenciais nem presumir contrato de API.
function coletarDadosAutenticacao() {
    if (!formulario) return null;
    const dados = Object.fromEntries(new FormData(formulario));
    delete dados.confirmarSenha;
    delete dados.pesquisa;
    digitos.forEach(function (campo) { delete dados[campo.name]; });
    if (formulario.id === 'interessesPerfil') dados.interesses = coletarIdsInteressesCadastro();
    return dados;
}

async function solicitarAcaoAutenticacao(acao, dados, pedido) {
    if (acao === 'login') {
        try {
            const usuario = await api.entrar(dados.email.trim(), dados.senha);
            const sessao = await api.consultarSessao();
            if (pedido !== pedidoAutenticacao) return;
            if (!usuario || !sessao || typeof usuario.id !== 'string' || usuario.id !== sessao.id) {
                throw new Error('Não foi possível entrar. Tente novamente.');
            }
            senha.value = '';
            location.assign('./src/pages/tela-inicial.html');
        } catch (erro) {
            mostrarEstadoAutenticacao('erro', erro.message, pedido);
        }
        return;
    }
    if (paginasCadastro[acao] || (acao === 'reenviar' && formulario?.id === 'verificacaoCadastro')) {
        try {
            let resposta;
            if (acao === 'cadastro') {
                resposta = await api.iniciarCadastro(dados);
                if (!resposta || resposta.codigoEnviado !== true) throw new Error('Não foi possível enviar o e-mail. Tente novamente.');
                if (pedido === pedidoAutenticacao) location.assign(paginasCadastro.verificacaoCadastro);
            } else if (acao === 'verificacaoCadastro') {
                resposta = await api.verificarEmailCadastro(dados.codigo);
                if (!resposta || resposta.emailConfirmado !== true) throw new Error('Confirme seu e-mail para continuar.');
                if (pedido === pedidoAutenticacao) location.assign(paginasCadastro.dadosPerfil);
            } else if (acao === 'dadosPerfil') {
                resposta = await api.salvarPerfilCadastro(dados);
                if (!resposta || resposta.emailConfirmado !== true) throw new Error('Confirme seu e-mail para continuar.');
                if (pedido === pedidoAutenticacao) location.assign(paginasCadastro.dadosPessoais);
            } else if (acao === 'dadosPessoais') {
                resposta = await api.salvarPessoaisCadastro(dados);
                if (!resposta || resposta.emailConfirmado !== true) throw new Error('Confirme seu e-mail para continuar.');
                if (pedido === pedidoAutenticacao) location.assign(paginasCadastro.interessesPerfil);
            } else if (acao === 'interessesPerfil') {
                resposta = await api.concluirCadastro(dados.interesses);
                const sessao = await api.consultarSessao();
                if (!resposta || resposta.verificado !== true || typeof resposta.id !== 'string' || !sessao || resposta.id !== sessao.id) throw new Error('Não foi possível concluir o cadastro. Tente novamente.');
                if (pedido === pedidoAutenticacao) location.assign(paginasCadastro.concluido);
            } else if (acao === 'reenviar') {
                resposta = await api.reenviarEmailCadastro();
                if (!resposta || resposta.codigoEnviado !== true) throw new Error('Não foi possível enviar o e-mail. Tente novamente.');
                mostrarEstadoAutenticacao('pronto', 'Enviamos um novo código para seu e-mail.', pedido);
                iniciarEsperaReenvio(resposta.reenviarEm);
            }
        } catch (erro) {
            mostrarEstadoAutenticacao('erro', erro.message, pedido);
        }
        return;
    }
    mostrarEstadoAutenticacao('erro', acao === 'login' ? 'Não foi possível entrar. Tente novamente.' : acao === 'reenviar' ? 'Não foi possível reenviar o código. Tente novamente.' : acao === 'suporte' ? 'Não foi possível abrir o suporte. Tente novamente.' : 'Não foi possível continuar. Tente novamente.', pedido);
}

function pedirAcaoAutenticacao(acao, dados) {
    if (formulario?.getAttribute('aria-busy') === 'true') return;
    const pedido = ++pedidoAutenticacao;
    mostrarEstadoAutenticacao('carregando', 'Aguarde…', pedido);
    solicitarAcaoAutenticacao(acao, dados, pedido);
}

// Iniciar somente após envio confirmado e prazo informado pelo serviço de contas.
function iniciarEsperaReenvio(segundos) {
    const botao = document.getElementById('reenviar');
    const tempo = document.getElementById('tempo-reenvio');
    if (!botao || !tempo || !Number.isFinite(segundos) || segundos < 0) return;
    clearInterval(intervaloReenvio);
    let restante = Math.ceil(segundos);
    function atualizarTempo() {
        botao.disabled = restante > 0;
        botao.hidden = restante > 0;
        tempo.textContent = restante > 0 ? 'Reenviar em ' + Math.floor(restante / 60) + ':' + String(restante % 60).padStart(2, '0') : '';
        if (restante <= 0) clearInterval(intervaloReenvio);
        restante--;
    }
    atualizarTempo();
    if (restante >= 0) intervaloReenvio = setInterval(atualizarTempo, 1000);
}

if (nascimento) {
    const hoje = new Date();
    hoje.setDate(hoje.getDate() - 1);
    nascimento.max = hoje.getFullYear() + '-' + String(hoje.getMonth() + 1).padStart(2, '0') + '-' + String(hoje.getDate()).padStart(2, '0');
}

if (formulario) {
    formulario.addEventListener('input', function () {
        validarCampos();
        atualizarErros();
        atualizarBotao();
    });
    formulario.addEventListener('focusout', function (evento) {
        if (!evento.target.willValidate) return;
        evento.target.dataset.tocado = 'true';
        validarCampos();
        atualizarErros();
    });
    formulario.addEventListener('submit', function (evento) {
        evento.preventDefault();
        validarCampos();
        if (!formulario.reportValidity()) return;
        pedirAcaoAutenticacao(formulario.id, coletarDadosAutenticacao());
    });
    formulario.addEventListener('change', function () {
        validarCampos();
        atualizarBotao();
    });
    window.addEventListener('pageshow', function () {
        validarCampos();
        atualizarBotao();
    });
    validarCampos();
    atualizarBotao();
}

document.getElementById('reenviar')?.addEventListener('click', function () {
    pedirAcaoAutenticacao('reenviar', { etapa: formulario?.id, pagina: location.pathname.split('/').pop() });
});

document.querySelectorAll('.link-suporte:not(#reenviar)').forEach(function (botao) {
    botao.addEventListener('click', function () {
        pedirAcaoAutenticacao('suporte', { etapa: formulario?.id, pagina: location.pathname.split('/').pop() });
    });
});

window.addEventListener('pagehide', function () {
    ++pedidoAutenticacao;
    clearInterval(intervaloReenvio);
});

function coletarIdsInteressesCadastro() {
    const ids = [];
    formulario.querySelectorAll('.interesse.selecionado').forEach(function (botao) {
        if (botao.dataset.id) ids.push(botao.dataset.id);
    });
    return ids;
}

function preencherCampoCadastro(id, valor) {
    const campo = document.getElementById(id);
    if (campo && valor != null) campo.value = valor;
}

function redirecionarCadastro(etapa) {
    const pagina = paginasCadastro[etapa];
    if (typeof pagina === 'string') location.replace(pagina);
}

async function carregarCatalogoCadastro(estado) {
    const catalogo = await api.carregarInteressesCadastro();
    if (!Array.isArray(catalogo)) throw new Error('Não foi possível carregar os interesses. Tente novamente.');
    const botoes = Array.from(formulario.querySelectorAll('.interesse'));
    botoes.forEach(function (botao) { botao.hidden = true; botao.disabled = true; botao.classList.remove('selecionado'); });
    let novaLinha;
    catalogo.forEach(function (interesse) {
        if (!interesse || typeof interesse.id !== 'string' || typeof interesse.nome !== 'string') {
            throw new Error('Não foi possível carregar os interesses. Tente novamente.');
        }
        let botao = botoes.find(function (item) { return item.textContent.trim() === interesse.nome; });
        if (!botao) {
            if (!novaLinha || novaLinha.children.length === 4) {
                novaLinha = document.createElement('div');
                novaLinha.className = 'linha-interesses';
                formulario.querySelector('.interesses').appendChild(novaLinha);
            }
            botao = document.createElement('button');
            botao.type = 'button';
            botao.className = 'interesse';
            botao.textContent = interesse.nome;
            novaLinha.appendChild(botao);
        }
        botao.dataset.id = interesse.id;
        botao.hidden = false;
        botao.disabled = false;
        botao.classList.toggle('selecionado', Array.isArray(estado.interesses) && estado.interesses.includes(interesse.id));
    });
    formulario.querySelectorAll('.linha-interesses').forEach(function (linha) {
        linha.hidden = !Array.from(linha.children).some(function (botao) { return !botao.hidden; });
    });
    const vazio = document.getElementById('sem-interesses');
    vazio.textContent = 'Nenhum interesse disponível no momento.';
    vazio.hidden = catalogo.length > 0;
    prepararInteresses(formulario);
}

async function carregarEtapaCadastro() {
    cadastroCarregado = false;
    mostrarEstadoAutenticacao('carregando', 'Carregando…');
    try {
        const estado = await api.consultarCadastro();
        if (!estado || typeof paginasCadastro[estado.etapa] !== 'string') throw new Error('Não foi possível carregar o cadastro. Tente novamente.');
        const etapa = formulario?.id;
        if (estado.etapa === 'concluido' && etapa) { redirecionarCadastro('concluido'); return; }
        if (etapa && etapa !== 'cadastro') {
            if (estado.etapa === 'cadastro') { redirecionarCadastro('cadastro'); return; }
            if (etapa !== 'verificacaoCadastro' && estado.emailConfirmado !== true) { redirecionarCadastro('verificacaoCadastro'); return; }
            if (etapa === 'verificacaoCadastro' && estado.emailConfirmado === true) { redirecionarCadastro(estado.etapa); return; }
            if (etapa === 'dadosPessoais' && !estado.nome) { redirecionarCadastro('dadosPerfil'); return; }
            if (etapa === 'interessesPerfil' && (!estado.nomeCompleto || !estado.dtNasc)) { redirecionarCadastro('dadosPessoais'); return; }
        }
        preencherCampoCadastro('email', estado.email);
        preencherCampoCadastro('telefone', estado.telefone);
        preencherCampoCadastro('nickname', estado.username);
        preencherCampoCadastro('nomeUsuario', estado.nome);
        preencherCampoCadastro('genero', estado.genero);
        preencherCampoCadastro('nomeCompleto', estado.nomeCompleto);
        preencherCampoCadastro('dataNascimento', estado.dtNasc);
        if (etapa === 'verificacaoCadastro') {
            document.getElementById('destinatario').textContent = estado.codigoEnviado
                ? 'Informe o código enviado para ' + estado.email + '.'
                : 'Solicite um código para confirmar seu e-mail.';
            if (estado.codigoEnviado) iniciarEsperaReenvio(estado.reenviarEm);
        }
        if (etapa === 'interessesPerfil') await carregarCatalogoCadastro(estado);
        if (!formulario && document.getElementById('estado-feed')) {
            if (estado.etapa !== 'concluido') { redirecionarCadastro(estado.etapa); return; }
            const sessao = await api.consultarSessao();
            if (!sessao || typeof estado.usuarioId !== 'string' || sessao.id !== estado.usuarioId) throw new Error('Entre na sua conta para continuar.');
            document.getElementById('estado-feed').textContent = 'Seu cadastro foi concluído.';
        }
        cadastroCarregado = true;
        mostrarEstadoAutenticacao('pronto', '');
        validarCampos();
        atualizarBotao();
    } catch (erro) {
        mostrarEstadoAutenticacao('erro', erro.message);
        const aviso = document.querySelector('.aviso');
        if (aviso) {
            const botao = document.createElement('button');
            botao.type = 'button';
            botao.className = 'link-suporte';
            botao.textContent = 'Tentar novamente';
            botao.addEventListener('click', carregarEtapaCadastro);
            aviso.appendChild(document.createTextNode(' '));
            aviso.appendChild(botao);
        }
    }
}

if ((formulario && paginasCadastro[formulario.id]) || document.getElementById('estado-feed')) {
    carregarEtapaCadastro();
}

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
    if (botao) botao.disabled = formulario.getAttribute('aria-busy') === 'true' || !camposPreenchidos();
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
    if (formulario.id === 'interessesPerfil') dados.interesses = coletarInteresses(formulario);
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

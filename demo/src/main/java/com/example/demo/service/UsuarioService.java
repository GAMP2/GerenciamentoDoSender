package com.example.demo.service;

import com.example.demo.dto.request.UsuarioRequest;
import com.example.demo.dto.request.CadastroTemporario;
import jakarta.validation.Validator;
import jakarta.validation.ConstraintViolation;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.security.SecureRandom;
import com.example.demo.dto.response.PerfilFeedResponse;
import com.example.demo.dto.response.UsuarioResponse;
import com.example.demo.entity.Interesses;
import com.example.demo.entity.Usuario;
import com.example.demo.mapper.UsuarioMapper;
import com.example.demo.repository.BloqueioRepository;
import com.example.demo.repository.InteresseRepository;
import com.example.demo.repository.UsuarioRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioMapper usuarioMapper;
    private final InteresseRepository interesseRepository;
    private final BloqueioRepository bloqueioRepository;
    private final Validator validator;
    private final JavaMailSender mailSender;

    @Value("${sender.mail.remetente:noreply@sender.local}")
    private String remetente;

    public UsuarioService(UsuarioRepository usuarioRepository,
                          UsuarioMapper usuarioMapper,
                          InteresseRepository interesseRepository,
                          BloqueioRepository bloqueioRepository,
                          Validator validator,
                          JavaMailSender mailSender) {
        this.usuarioRepository = usuarioRepository;
        this.usuarioMapper = usuarioMapper;
        this.interesseRepository = interesseRepository;
        this.bloqueioRepository = bloqueioRepository;
        this.validator = validator;
        this.mailSender = mailSender;
    }

    // Cadastrar um usuário novo
    public UsuarioResponse salvar(UsuarioRequest request) {
        if (usuarioRepository.existsByEmail(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado!");
        }
        if (usuarioRepository.existsByUsername(request.username())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username já está em uso!");
        }

        if (usuarioRepository.existsByTelefone(request.telefone())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Telefone já cadastrado!");
        }

        Usuario usuario = usuarioMapper.toEntity(request);
        usuario.setSenhaHash(request.senha());

        Usuario salvo = usuarioRepository.save(usuario);
        return usuarioMapper.toResponse(salvo);
    }

    public void validarCamposCadastro(UsuarioRequest request, String... campos) {
        for (String campo : campos) {
            Set<ConstraintViolation<UsuarioRequest>> erros = validator.validateProperty(request, campo);
            if (!erros.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, erros.iterator().next().getMessage());
            }
        }
    }

    public CadastroTemporario iniciarCadastro(UsuarioRequest request) {
        validarCamposCadastro(request, "email", "telefone", "senha");
        String email = request.email().trim().toLowerCase(java.util.Locale.ROOT);
        String telefone = request.telefone().replaceAll("\\D", "");
        if (usuarioRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado!");
        }
        if (usuarioRepository.existsByTelefone(telefone)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Telefone já cadastrado!");
        }
        CadastroTemporario cadastro = new CadastroTemporario();
        cadastro.setEmail(email);
        cadastro.setTelefone(telefone);
        cadastro.setSenha(request.senha());
        return cadastro;
    }

    public long segundosParaReenviar(CadastroTemporario cadastro) {
        if (cadastro.getUltimoEnvio() == null) return 0;
        long segundos = java.time.Duration.between(LocalDateTime.now(), cadastro.getUltimoEnvio().plusSeconds(60)).getSeconds();
        return Math.max(0, segundos);
    }

    public void enviarCodigoCadastro(CadastroTemporario cadastro) {
        if (cadastro.isEmailConfirmado()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Seu e-mail já foi confirmado.");
        }
        if (segundosParaReenviar(cadastro) > 0) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Aguarde para solicitar outro código.");
        }
        String codigo = String.format("%06d", new SecureRandom().nextInt(1000000));
        SimpleMailMessage mensagem = new SimpleMailMessage();
        mensagem.setFrom(remetente);
        mensagem.setTo(cadastro.getEmail());
        mensagem.setSubject("Confirme seu e-mail no Sender");
        mensagem.setText("Seu código de confirmação é " + codigo + ". Ele é válido por 15 minutos.");
        try {
            mailSender.send(mensagem);
        } catch (MailException erro) {
            // Nao confirmar envio nem registrar o codigo se o SMTP falhar.
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Não foi possível enviar o e-mail. Tente novamente.");
        }
        cadastro.setCodigo(codigo);
        cadastro.setExpiraEm(LocalDateTime.now().plusMinutes(15));
        cadastro.setUltimoEnvio(LocalDateTime.now());
        cadastro.setTentativas(0);
    }

    public void verificarEmailCadastro(CadastroTemporario cadastro, String codigo) {
        if (codigo == null || !codigo.matches("[0-9]{6}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe os seis dígitos do código.");
        }
        if (cadastro.getCodigo() == null || cadastro.getExpiraEm() == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Solicite um novo código por e-mail.");
        }
        if (cadastro.getExpiraEm().isBefore(LocalDateTime.now())) {
            cadastro.setCodigo(null);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O código expirou. Solicite outro.");
        }
        cadastro.setTentativas(cadastro.getTentativas() + 1);
        if (!cadastro.getCodigo().equals(codigo)) {
            if (cadastro.getTentativas() >= 5) cadastro.setCodigo(null);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Código inválido. Confira e tente novamente.");
        }
        cadastro.setEmailConfirmado(true);
        cadastro.setCodigo(null);
    }

    public void salvarPerfilCadastro(CadastroTemporario cadastro, UsuarioRequest request) {
        validarCamposCadastro(request, "nome", "username", "genero");
        String username = request.username().trim();
        if (username.length() < 3) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O username deve ter entre 3 e 50 caracteres");
        }
        if (usuarioRepository.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username já está em uso!");
        }
        cadastro.setNome(request.nome().trim());
        cadastro.setUsername(username);
        cadastro.setGenero(request.genero());
    }

    public void salvarDadosPessoaisCadastro(CadastroTemporario cadastro, UsuarioRequest request) {
        validarCamposCadastro(request, "nomeCompleto", "dtNasc");
        cadastro.setNomeCompleto(request.nomeCompleto().trim());
        cadastro.setDtNasc(request.dtNasc());
    }

    public List<Interesses> validarInteresses(List<UUID> ids) {
        if (ids == null || ids.size() > 5 || ids.contains(null) || new HashSet<>(ids).size() != ids.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecione até cinco interesses diferentes.");
        }
        List<Interesses> interesses = interesseRepository.findAllById(ids);
        if (interesses.size() != ids.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Um dos interesses não está disponível. Atualize a página.");
        }
        return interesses;
    }

    @Transactional
    public UsuarioResponse concluirCadastro(CadastroTemporario cadastro) {
        if (!cadastro.isEmailConfirmado()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Confirme seu e-mail para concluir o cadastro.");
        }
        UsuarioRequest request = cadastro.montarUsuarioRequest();
        Set<ConstraintViolation<UsuarioRequest>> erros = validator.validate(request);
        if (!erros.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, erros.iterator().next().getMessage());
        }
        if (!cadastro.isInteressesConfirmados()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Confira seus interesses antes de concluir.");
        }
        List<Interesses> interesses = validarInteresses(cadastro.getInteresses());
        UsuarioResponse resposta = salvar(request);
        Usuario usuario = buscarEntidade(resposta.id());
        usuario.setInteresses(new HashSet<>(interesses));
        usuario.setVerificado(true);
        return usuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    // Listar só os usuários que não foram desativados
    public List<UsuarioResponse> listarTodos() {
        return usuarioRepository.findByDeletadoEmIsNull().stream()
                .map(usuarioMapper::toResponse)
                .toList();
    }

    public UsuarioResponse buscarPorId(UUID id) {
        return usuarioMapper.toResponse(buscarEntidade(id));
    }

    // Uso interno: devolve a entidade (para outros services). Usuário desativado conta como "não encontrado".
    public Usuario buscarEntidade(UUID id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado!"));
        if (usuario.getDeletadoEm() != null) {
            throw new RuntimeException("Usuário não encontrado!");
        }
        return usuario;
    }

    public void desativar(UUID id) {
        Usuario usuario = buscarEntidade(id);
        usuario.setDeletadoEm(LocalDateTime.now());
        usuarioRepository.save(usuario);
    }

    public UsuarioResponse atualizarParcial(UUID id, Usuario dadosNovos) {
        Usuario usuarioExistente = buscarEntidade(id);

        if (dadosNovos.getNome() != null) {
            usuarioExistente.setNome(dadosNovos.getNome());
        }
        if (dadosNovos.getBiografia() != null) {
            usuarioExistente.setBiografia(dadosNovos.getBiografia());
        }
        if (dadosNovos.getObjetivo() != null) {
            usuarioExistente.setObjetivo(dadosNovos.getObjetivo());
        }
        if (dadosNovos.getPreferenciaMin() != null && dadosNovos.getPreferenciaMin() >= 16) {
            usuarioExistente.setPreferenciaMin(dadosNovos.getPreferenciaMin());
        }
        if (dadosNovos.getPreferenciaMax() != null && dadosNovos.getPreferenciaMax() > 16) {
            usuarioExistente.setPreferenciaMax(dadosNovos.getPreferenciaMax());
        }

        // Validações de duplicidade (E-mail, Telefone e Username)
        if (dadosNovos.getEmail() != null
                && !dadosNovos.getEmail().equals(usuarioExistente.getEmail())) {
            if (usuarioRepository.existsByEmail(dadosNovos.getEmail())) {
                throw new RuntimeException("Este novo e-mail já está em uso!");
            }
            usuarioExistente.setEmail(dadosNovos.getEmail());
        }

        if (dadosNovos.getTelefone() != null
                && !dadosNovos.getTelefone().equals(usuarioExistente.getTelefone())) {
            if (usuarioRepository.existsByTelefoneAndIdNot(dadosNovos.getTelefone(), id)) {
                throw new RuntimeException("Este telefone já está em uso por outro usuário!");
            }
            usuarioExistente.setTelefone(dadosNovos.getTelefone());
        }

        if (dadosNovos.getUsername() != null
                && !dadosNovos.getUsername().equals(usuarioExistente.getUsername())) {
            if (usuarioRepository.existsByUsernameAndIdNot(dadosNovos.getUsername(), id)) {
                throw new RuntimeException("Este username já está em uso!");
            }
            usuarioExistente.setUsername(dadosNovos.getUsername());
        }

        // Flags de Privacidade e Notificações
        if (dadosNovos.getPerfilPrivado() != null) {
            usuarioExistente.setPerfilPrivado(dadosNovos.getPerfilPrivado());
        }
        if (dadosNovos.getMostrarOnline() != null) {
            usuarioExistente.setMostrarOnline(dadosNovos.getMostrarOnline());
        }
        if (dadosNovos.getConfirmacaoLeitura() != null) {
            usuarioExistente.setConfirmacaoLeitura(dadosNovos.getConfirmacaoLeitura());
        }
        if (dadosNovos.getNotificacoesAtivas() != null) {
            usuarioExistente.setNotificacoesAtivas(dadosNovos.getNotificacoesAtivas());
        }

        return usuarioMapper.toResponse(usuarioRepository.save(usuarioExistente));
    }

    // Vincular até 5 interesses no perfil do usuário
    public Set<Interesses> atualizarInteresses(UUID usuarioId, List<UUID> interessesIds) {
        List<Interesses> encontrados = validarInteresses(interessesIds);
        Usuario usuario = buscarEntidade(usuarioId);

        usuario.setInteresses(new HashSet<>(encontrados));
        usuarioRepository.save(usuario);
        return usuario.getInteresses();
    }

    // Gerar Feed de Recomendação ordenado por interesses em comum (ignorando bloqueados)
    public List<PerfilFeedResponse> gerarFeed(UUID usuarioId) {
        Usuario logado = buscarEntidade(usuarioId);

        Set<UUID> meusIds = logado.getInteresses().stream()
                .map(Interesses::getId)
                .collect(Collectors.toSet());

        return usuarioRepository.findByDeletadoEmIsNullAndOcultoFeedFalseAndIdNot(usuarioId).stream()
                .filter(outro -> !estaBloqueadoEntreSi(usuarioId, outro.getId()))
                .map(outro -> {
                    int idade = Period.between(outro.getDtNasc(), LocalDate.now()).getYears();

                    List<String> emComum = outro.getInteresses().stream()
                            .filter(i -> meusIds.contains(i.getId()))
                            .map(Interesses::getNome)
                            .toList();

                    return new PerfilFeedResponse(
                            outro.getId(),
                            outro.getNome(),
                            outro.getUsername(),
                            idade,
                            outro.getBiografia(),
                            outro.getObjetivo(),
                            outro.getAvatarUrl(),
                            outro.getBannerUrl(),
                            outro.getMusicaTitulo(),
                            outro.getMusicaArtista(),
                            outro.getMusicaCapaUrl(),
                            outro.getInteresses(),
                            emComum,
                            emComum.size()
                    );
                })
                .sorted((a, b) -> Integer.compare(b.totalEmComum(), a.totalEmComum()))
                .toList();
    }

    // Pesquisa usuários pelo @username (removendo o '@' caso o front envie)
    public List<UsuarioResponse> buscarPorUsername(String username) {
        String termoLimpo = username.startsWith("@") ? username.substring(1) : username;

        return usuarioRepository.findByUsernameContainingIgnoreCaseAndDeletadoEmIsNull(termoLimpo)
                .stream()
                .map(usuarioMapper::toResponse)
                .toList();
    }

    // Atualiza status online, "visto por último" e indicador de digitação
    public void atualizarStatus(UUID id, Boolean online, UUID digitandoParaId) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado!"));

        if (online != null) {
            usuario.setOnline(online);
        }

        usuario.setUltimoAcesso(LocalDateTime.now());
        usuario.setDigitandoParaId(digitandoParaId);

        usuarioRepository.save(usuario);
    }

    private boolean estaBloqueadoEntreSi(UUID id1, UUID id2) {
        return bloqueioRepository.existsByUsuarioBloqueadorIdAndUsuarioBloqueadoId(id1, id2)
                || bloqueioRepository.existsByUsuarioBloqueadorIdAndUsuarioBloqueadoId(id2, id1);
    }
}
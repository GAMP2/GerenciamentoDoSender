package com.example.demo.service;

import com.example.demo.dto.request.UsuarioRequest;
import com.example.demo.dto.request.AtualizarPerfilRequest;
import com.example.demo.dto.response.PerfilResponse;
import com.example.demo.dto.response.DestaqueResponse;
import com.example.demo.repository.ConexaoRepository;
import com.example.demo.repository.DestaquePerfilRepository;
import com.example.demo.entity.Conexao;
import com.example.demo.entity.enums.StatusConexao;
import com.example.demo.entity.enums.TipoConexao;
import java.util.ArrayList;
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

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioMapper usuarioMapper;
    private final InteresseRepository interesseRepository;
    private final BloqueioRepository bloqueioRepository;
    private final ConexaoRepository conexaoRepository;
    private final DestaquePerfilRepository destaquePerfilRepository;
    private final Validator validator;
    private final JavaMailSender mailSender;

    @Value("${sender.mail.remetente:noreply@sender.local}")
    private String remetente;

    public UsuarioService(UsuarioRepository usuarioRepository,
                          UsuarioMapper usuarioMapper,
                          InteresseRepository interesseRepository,
                          BloqueioRepository bloqueioRepository,
                          ConexaoRepository conexaoRepository,
                          DestaquePerfilRepository destaquePerfilRepository,
                          Validator validator,
                          JavaMailSender mailSender) {
        this.usuarioRepository = usuarioRepository;
        this.usuarioMapper = usuarioMapper;
        this.interesseRepository = interesseRepository;
        this.bloqueioRepository = bloqueioRepository;
        this.conexaoRepository = conexaoRepository;
        this.destaquePerfilRepository = destaquePerfilRepository;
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

    @Transactional(readOnly = true)
    public PerfilResponse consultarPerfil(UUID usuarioId, UUID perfilId) {
        Usuario logado = usuarioRepository.findById(usuarioId)
                .filter(usuario -> usuario.getDeletadoEm() == null)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Entre na sua conta para continuar."));
        Usuario perfil = usuarioRepository.findById(perfilId)
                .filter(usuario -> usuario.getDeletadoEm() == null)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Perfil não encontrado."));
        boolean proprio = usuarioId.equals(perfilId);
        String amizade = proprio ? "nenhuma" : consultarAmizade(usuarioId, perfilId);
        if (!proprio && (estaBloqueadoEntreSi(usuarioId, perfilId)
                || (Boolean.TRUE.equals(perfil.getPerfilPrivado()) && !"amigos".equals(amizade)))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Este perfil não está disponível.");
        }
        List<DestaqueResponse> destaques = destaquePerfilRepository.findByUsuarioIdOrderByCriadoEmAsc(perfilId)
                .stream().map(destaque -> new DestaqueResponse(destaque.getId(), destaque.getTitulo(),
                        destaque.getCapaUrl(), destaque.getMidiaUrl(), destaque.getCriadoEm())).toList();
        List<UUID> comuns = proprio ? List.of() : compararInteresses(logado, perfil);
        Conexao conexao = consultarConexao(usuarioId, perfilId);
        return new PerfilResponse(perfil.getId(), perfil.getNome(), perfil.getUsername(), perfil.getBiografia(),
                perfil.getAvatarUrl(), perfil.getBannerUrl(), perfil.getMusicaTitulo(), perfil.getMusicaArtista(),
                perfil.getMusicaCapaUrl(), perfil.getInteresses(), comuns, destaques, amizade, proprio, conexao == null ? null : conexao.getId());
    }

    // A mesma ordem impede duas solicitações simultâneas de criarem relações duplicadas.
    // Deve ser chamado dentro da transação de alteração social.
    public void travarUsuarios(UUID primeiroId, UUID segundoId) {
        if (primeiroId.equals(segundoId)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escolha outro usuário.");
        UUID menor = primeiroId;
        UUID maior = segundoId;
        if (primeiroId.compareTo(segundoId) > 0) { menor = segundoId; maior = primeiroId; }
        usuarioRepository.buscarParaAtualizacao(menor)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário indisponível."));
        usuarioRepository.buscarParaAtualizacao(maior)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário indisponível."));
    }

    public Conexao consultarConexao(UUID usuarioId, UUID perfilId) {
        List<Conexao> conexoes = conexaoRepository.listarEntreUsuarios(usuarioId, perfilId, TipoConexao.AMIZADE);
        for (Conexao conexao : conexoes) {
            if (conexao.getStatus() == StatusConexao.ATIVA) return conexao;
        }
        for (Conexao conexao : conexoes) {
            if (conexao.getStatus() == StatusConexao.PENDENTE) return conexao;
        }
        return null;
    }

    private String consultarAmizade(UUID usuarioId, UUID perfilId) {
        Conexao conexao = consultarConexao(usuarioId, perfilId);
        if (conexao == null) return "nenhuma";
        if (conexao.getStatus() == StatusConexao.ATIVA) return "amigos";
        if (conexao.getUsuarioA().getId().equals(usuarioId)) return "enviada";
        return "recebida";
    }

    private boolean perfilVisivel(UUID usuarioId, Usuario perfil) {
        if (estaBloqueadoEntreSi(usuarioId, perfil.getId())) return false;
        return !Boolean.TRUE.equals(perfil.getPerfilPrivado()) || "amigos".equals(consultarAmizade(usuarioId, perfil.getId()));
    }

    // A mesma comparação por UUID atende ao feed original e ao perfil visitante.
    private List<UUID> compararInteresses(Usuario logado, Usuario perfil) {
        Set<UUID> meusIds = new HashSet<>();
        for (Interesses interesse : logado.getInteresses()) meusIds.add(interesse.getId());
        List<UUID> comuns = new ArrayList<>();
        for (Interesses interesse : perfil.getInteresses()) {
            if (meusIds.contains(interesse.getId())) comuns.add(interesse.getId());
        }
        return comuns;
    }

    @Transactional
    public PerfilResponse atualizarParcial(UUID id, AtualizarPerfilRequest dadosNovos) {
        consultarPerfil(id, id);
        atualizarParcial(id, usuarioMapper.toEntity(dadosNovos));
        return consultarPerfil(id, id);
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

    @Transactional
    public UsuarioResponse atualizarParcial(UUID id, Usuario dadosNovos) {
        Usuario usuarioExistente = buscarEntidade(id);

        if (dadosNovos.getNome() != null) {
            String nome = dadosNovos.getNome().trim();
            if (nome.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe seu nome.");
            usuarioExistente.setNome(nome);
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

        if (dadosNovos.getUsername() != null) {
            dadosNovos.setUsername(dadosNovos.getUsername().trim());
            if (dadosNovos.getUsername().length() < 3) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O username deve ter entre 3 e 50 caracteres.");
            }
        }
        if (dadosNovos.getUsername() != null
                && !dadosNovos.getUsername().equals(usuarioExistente.getUsername())) {
            if (usuarioRepository.existsByUsernameAndIdNot(dadosNovos.getUsername(), id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Este username já está em uso!");
            }
            usuarioExistente.setUsername(dadosNovos.getUsername());
        }

        if (dadosNovos.getMusicaTitulo() != null || dadosNovos.getMusicaArtista() != null) {
            String titulo = dadosNovos.getMusicaTitulo() == null ? usuarioExistente.getMusicaTitulo() : dadosNovos.getMusicaTitulo().trim();
            String artista = dadosNovos.getMusicaArtista() == null ? usuarioExistente.getMusicaArtista() : dadosNovos.getMusicaArtista().trim();
            boolean temTitulo = titulo != null && !titulo.isBlank();
            boolean temArtista = artista != null && !artista.isBlank();
            if (temTitulo != temArtista) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe a música e o artista.");
            usuarioExistente.setMusicaTitulo(titulo);
            usuarioExistente.setMusicaArtista(artista);
            if (!temTitulo) usuarioExistente.setMusicaCapaUrl(null);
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
    @Transactional(readOnly = true)
    public List<PerfilFeedResponse> gerarFeed(UUID usuarioId) {
        Usuario logado = buscarEntidade(usuarioId);

        return usuarioRepository.findByDeletadoEmIsNullAndOcultoFeedFalseAndIdNot(usuarioId).stream()
                .filter(outro -> perfilVisivel(usuarioId, outro))
                .filter(outro -> !"amigos".equals(consultarAmizade(usuarioId, outro.getId())))
                .map(outro -> {
                    int idade = Period.between(outro.getDtNasc(), LocalDate.now()).getYears();

                    List<UUID> idsEmComum = compararInteresses(logado, outro);
                    List<String> emComum = outro.getInteresses().stream()
                            .filter(i -> idsEmComum.contains(i.getId()))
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
                            emComum.size(),
                            consultarAmizade(usuarioId, outro.getId())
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

    @Transactional(readOnly = true)
    public List<PerfilResponse> buscarPorUsername(String username, UUID usuarioId) {
        String termo = username.trim();
        if (termo.startsWith("@")) termo = termo.substring(1);
        if (termo.length() > 50) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Confira o nome de usuário.");
        List<PerfilResponse> encontrados = new ArrayList<>();
        for (Usuario usuario : usuarioRepository.findByUsernameContainingIgnoreCaseAndDeletadoEmIsNull(termo)) {
            if (!usuario.getId().equals(usuarioId) && perfilVisivel(usuarioId, usuario)) {
                encontrados.add(consultarPerfil(usuarioId, usuario.getId()));
            }
        }
        return encontrados;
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

    public boolean estaBloqueadoEntreSi(UUID id1, UUID id2) {
        return bloqueioRepository.existsByUsuarioBloqueadorIdAndUsuarioBloqueadoId(id1, id2)
                || bloqueioRepository.existsByUsuarioBloqueadorIdAndUsuarioBloqueadoId(id2, id1);
    }
}
package com.example.demo.service;

import com.example.demo.dto.request.UsuarioRequest;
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

    public UsuarioService(UsuarioRepository usuarioRepository,
                          UsuarioMapper usuarioMapper,
                          InteresseRepository interesseRepository,
                          BloqueioRepository bloqueioRepository) {
        this.usuarioRepository = usuarioRepository;
        this.usuarioMapper = usuarioMapper;
        this.interesseRepository = interesseRepository;
        this.bloqueioRepository = bloqueioRepository;
    }

    // Cadastrar um usuário novo
    public UsuarioResponse salvar(UsuarioRequest request) {
        if (usuarioRepository.existsByEmail(request.email())) {
            throw new RuntimeException("E-mail já cadastrado!");
        }
        if (usuarioRepository.existsByUsername(request.username())) {
            throw new RuntimeException("Username já está em uso!");
        }

        Usuario usuario = usuarioMapper.toEntity(request);
        usuario.setSenhaHash(request.senha());

        Usuario salvo = usuarioRepository.save(usuario);
        return usuarioMapper.toResponse(salvo);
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
        if (interessesIds.size() > 5) {
            throw new RuntimeException("Você pode selecionar no máximo 5 interesses!");
        }

        Usuario usuario = buscarEntidade(usuarioId);
        List<Interesses> encontrados = interesseRepository.findAllById(interessesIds);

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
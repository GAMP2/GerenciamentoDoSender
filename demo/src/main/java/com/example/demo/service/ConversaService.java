package com.example.demo.service;

import com.example.demo.dto.request.ConversaRequest;
import com.example.demo.dto.response.ConversaResponse;
import com.example.demo.entity.enums.StatusConexao;
import com.example.demo.entity.enums.TipoConexao;
import com.example.demo.mapper.ConversaMapper;
import com.example.demo.entity.Conexao;
import com.example.demo.entity.Conversa;
import com.example.demo.entity.Usuario;
import com.example.demo.repository.ConexaoRepository;
import com.example.demo.repository.ConversaRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ConversaService {

    private final ConversaRepository conversaRepository;
    private final ConexaoRepository conexaoRepository;
    private final UsuarioService usuarioService;
    private final ConversaMapper conversaMapper;
    private final EntityManager entityManager;

    public ConversaService(ConversaRepository conversaRepository,
                           ConexaoRepository conexaoRepository,
                           UsuarioService usuarioService,
                           ConversaMapper conversaMapper, EntityManager entityManager) {
        this.conversaRepository = conversaRepository;
        this.conexaoRepository = conexaoRepository;
        this.usuarioService = usuarioService;
        this.conversaMapper = conversaMapper;
        this.entityManager = entityManager;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ConversaResponse iniciarConversa(ConversaRequest request) {
        UUID autor = request.idUsuario1();
        UUID contato = request.idUsuario2();
        if (autor.equals(contato)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escolha outro usuário.");
        }
        usuarioService.travarUsuarios(autor, contato);
        Conexao amizade = conexaoRepository.listarEntreUsuarios(autor, contato, TipoConexao.AMIZADE).stream()
                .filter(conexao -> conexao.getStatus() == StatusConexao.ATIVA)
                .findFirst()
                .orElseThrow(this::conversaIndisponivel);
        entityManager.refresh(amizade, LockModeType.PESSIMISTIC_WRITE);
        if (!amizadeDisponivel(amizade, autor)) throw conversaIndisponivel();
        Conexao conexao = amizade;
        Conversa conversa = conversaRepository.findByConexao(conexao)
                .orElseGet(() -> conversaRepository.save(new Conversa(conexao)));
        return conversaMapper.toResponse(conversa);
    }

    @Transactional(readOnly = true)
    public ConversaResponse buscarPorId(UUID id, UUID usuarioId) {
        return conversaMapper.toResponse(exigirAcesso(id, usuarioId));
    }

    @Transactional(readOnly = true)
    public List<ConversaResponse> listarConversasDoUsuario(UUID usuarioId) {
        Usuario usuario = usuarioService.buscarEntidade(usuarioId);
        return conversaRepository.findByConexaoUsuarioAOrConexaoUsuarioB(usuario, usuario).stream()
                .filter(conversa -> amizadeDisponivel(conversa.getConexao(), usuarioId))
                .map(conversaMapper::toResponse)
                .toList();
    }

    Conversa exigirAcesso(UUID id, UUID usuarioId) {
        Conversa conversa = conversaRepository.findById(id).orElseThrow(this::conversaIndisponivel);
        if (!amizadeDisponivel(conversa.getConexao(), usuarioId)) throw conversaIndisponivel();
        return conversa;
    }

    Conversa exigirAcessoParaEscrita(UUID id, UUID usuarioId) {
        Conversa conversa = conversaRepository.findById(id).orElseThrow(this::conversaIndisponivel);
        Conexao conexao = conversa.getConexao();
        UUID a = conexao.getUsuarioA().getId();
        UUID b = conexao.getUsuarioB().getId();
        if (!usuarioId.equals(a) && !usuarioId.equals(b)) throw conversaIndisponivel();
        usuarioService.travarUsuarios(a, b);
        entityManager.refresh(conexao, LockModeType.PESSIMISTIC_WRITE);
        if (!amizadeDisponivel(conexao, usuarioId)) throw conversaIndisponivel();
        return conversa;
    }

    private boolean amizadeDisponivel(Conexao conexao, UUID usuarioId) {
        UUID a = conexao.getUsuarioA().getId();
        UUID b = conexao.getUsuarioB().getId();
        return (usuarioId.equals(a) || usuarioId.equals(b))
                && conexao.getTipo() == TipoConexao.AMIZADE && conexao.getStatus() == StatusConexao.ATIVA
                && !usuarioService.estaBloqueadoEntreSi(a, b);
    }

    private ResponseStatusException conversaIndisponivel() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Esta conversa não está disponível.");
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void deletarConversa(UUID id, UUID usuarioId) {
        conversaRepository.delete(exigirAcessoParaEscrita(id, usuarioId));
    }
}

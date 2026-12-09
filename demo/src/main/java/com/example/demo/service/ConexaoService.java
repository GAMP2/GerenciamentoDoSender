package com.example.demo.service;

import com.example.demo.entity.Conexao;
import com.example.demo.entity.Usuario;
import com.example.demo.entity.enums.StatusConexao;
import com.example.demo.entity.enums.TipoConexao;
import com.example.demo.repository.ConexaoRepository;
import com.example.demo.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ConexaoService {

    private final ConexaoRepository conexaoRepository;
    private final UsuarioRepository usuarioRepository;

    private final UsuarioService usuarioService;

    public ConexaoService(ConexaoRepository conexaoRepository, UsuarioRepository usuarioRepository, UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
        this.conexaoRepository = conexaoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public Conexao solicitar(UUID usuarioAId, UUID usuarioBId, TipoConexao tipo) {
        if (tipo != null && tipo != TipoConexao.AMIZADE) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Esta ação não está disponível.");
        usuarioService.travarUsuarios(usuarioAId, usuarioBId);
        conferirBloqueio(usuarioAId, usuarioBId);
        if (usuarioAId.equals(usuarioBId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escolha outro usuário.");
        }

        Usuario usuarioA = usuarioRepository.findById(usuarioAId)
                .orElseThrow(() -> new RuntimeException("Usuário solicitante não encontrado!"));
        Usuario usuarioB = usuarioRepository.findById(usuarioBId)
                .orElseThrow(() -> new RuntimeException("Usuário destinatário não encontrado!"));

        for (Conexao existente : conexaoRepository.listarEntreUsuarios(usuarioAId, usuarioBId, TipoConexao.AMIZADE)) {
            if (existente.getStatus() == StatusConexao.PENDENTE || existente.getStatus() == StatusConexao.ATIVA) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe um convite ou amizade entre vocês. Atualize a tela.");
            }
        }

        Conexao nova = new Conexao();
        nova.setTipo(tipo != null ? tipo : TipoConexao.AMIZADE);
        nova.setUsuarioA(usuarioA);
        nova.setUsuarioB(usuarioB);
        nova.setStatus(StatusConexao.PENDENTE);

        return conexaoRepository.save(nova);
    }

    @Transactional
    public Conexao aceitar(UUID conexaoId, UUID usuarioId) {
        Conexao conexao = conferirConexao(conexaoId, usuarioId);
        if (!conexao.getUsuarioB().getId().equals(usuarioId)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Somente quem recebeu pode responder ao convite.");
        if (conexao.getStatus() != StatusConexao.PENDENTE) throw new ResponseStatusException(HttpStatus.CONFLICT, "Este convite já foi respondido. Atualize a tela.");

        conexao.setStatus(StatusConexao.ATIVA);
        return conexaoRepository.save(conexao);
    }

    @Transactional
    public Conexao recusar(UUID conexaoId, UUID usuarioId) {
        Conexao conexao = conferirConexao(conexaoId, usuarioId);
        if (!conexao.getUsuarioB().getId().equals(usuarioId)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Somente quem recebeu pode responder ao convite.");
        if (conexao.getStatus() != StatusConexao.PENDENTE) throw new ResponseStatusException(HttpStatus.CONFLICT, "Este convite já foi respondido. Atualize a tela.");

        conexao.setStatus(StatusConexao.RECUSADA);
        conexao.setEncerradoEm(LocalDateTime.now());
        return conexaoRepository.save(conexao);
    }

    @Transactional
    public Conexao encerrar(UUID conexaoId, UUID usuarioId) {
        Conexao conexao = conferirConexao(conexaoId, usuarioId);
        if (conexao.getStatus() == StatusConexao.PENDENTE) {
            if (!conexao.getUsuarioA().getId().equals(usuarioId)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Somente quem enviou pode cancelar o convite.");
        } else if (conexao.getStatus() != StatusConexao.ATIVA) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Esta relação já foi encerrada. Atualize a tela.");
        }

        conexao.setStatus(StatusConexao.ENCERRADA);
        conexao.setEncerradoEm(LocalDateTime.now());
        return conexaoRepository.save(conexao);
    }

    public List<Conexao> listarAtivas(UUID usuarioId) {
        return conexaoRepository.listarPorUsuarioEStatus(usuarioId, StatusConexao.ATIVA).stream().filter(this::conexaoDisponivel).toList();
    }

    public List<Conexao> listarRecebidasPendentes(UUID usuarioId) {
        return conexaoRepository.findByUsuarioBIdAndStatus(usuarioId, StatusConexao.PENDENTE).stream().filter(this::conexaoDisponivel).toList();
    }

    public List<Conexao> listarEnviadasPendentes(UUID usuarioId) {
        return conexaoRepository.findByUsuarioAIdAndStatus(usuarioId, StatusConexao.PENDENTE).stream().filter(this::conexaoDisponivel).toList();
    }
    private void conferirBloqueio(UUID a, UUID b) {
        if (usuarioService.estaBloqueadoEntreSi(a, b)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Esta interação não está disponível.");
    }

    private boolean conexaoDisponivel(Conexao conexao) {
        return conexao.getTipo() == TipoConexao.AMIZADE
                && conexao.getUsuarioA().getDeletadoEm() == null && conexao.getUsuarioB().getDeletadoEm() == null
                && !usuarioService.estaBloqueadoEntreSi(conexao.getUsuarioA().getId(), conexao.getUsuarioB().getId());
    }

    private Conexao conferirConexao(UUID id, UUID usuarioId) {
        Conexao conexao = conexaoRepository.buscarParaAtualizacao(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Convite não encontrado."));
        if (conexao.getTipo() != TipoConexao.AMIZADE || (!conexao.getUsuarioA().getId().equals(usuarioId)
                && !conexao.getUsuarioB().getId().equals(usuarioId))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Esta ação não está disponível.");
        }
        if (!conexaoDisponivel(conexao)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Esta interação não está disponível.");
        return conexao;
    }
}

package com.example.demo.service;

import com.example.demo.entity.Conexao;
import com.example.demo.entity.Usuario;
import com.example.demo.entity.enums.StatusConexao;
import com.example.demo.entity.enums.TipoConexao;
import com.example.demo.repository.ConexaoRepository;
import com.example.demo.repository.UsuarioRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ConexaoService {

    private final ConexaoRepository conexaoRepository;
    private final UsuarioRepository usuarioRepository;

    public ConexaoService(ConexaoRepository conexaoRepository, UsuarioRepository usuarioRepository) {
        this.conexaoRepository = conexaoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public Conexao solicitar(UUID usuarioAId, UUID usuarioBId, TipoConexao tipo) {
        if (usuarioAId.equals(usuarioBId)) {
            throw new RuntimeException("Você não pode criar uma conexão consigo mesmo!");
        }

        Usuario usuarioA = usuarioRepository.findById(usuarioAId)
                .orElseThrow(() -> new RuntimeException("Usuário solicitante não encontrado!"));
        Usuario usuarioB = usuarioRepository.findById(usuarioBId)
                .orElseThrow(() -> new RuntimeException("Usuário destinatário não encontrado!"));

        conexaoRepository.buscarEntreUsuarios(usuarioA, usuarioB).ifPresent(existente -> {
            if (existente.getStatus() == StatusConexao.PENDENTE || existente.getStatus() == StatusConexao.ATIVA) {
                throw new RuntimeException("Já existe uma solicitação pendente ou conexão ativa entre esses usuários!");
            }
        });

        Conexao nova = new Conexao();
        nova.setTipo(tipo != null ? tipo : TipoConexao.AMIZADE);
        nova.setUsuarioA(usuarioA);
        nova.setUsuarioB(usuarioB);
        nova.setStatus(StatusConexao.PENDENTE);

        return conexaoRepository.save(nova);
    }

    public Conexao aceitar(UUID conexaoId) {
        Conexao conexao = conexaoRepository.findById(conexaoId)
                .orElseThrow(() -> new RuntimeException("Conexão não encontrada!"));

        conexao.setStatus(StatusConexao.ATIVA);
        return conexaoRepository.save(conexao);
    }

    public Conexao recusar(UUID conexaoId) {
        Conexao conexao = conexaoRepository.findById(conexaoId)
                .orElseThrow(() -> new RuntimeException("Conexão não encontrada!"));

        conexao.setStatus(StatusConexao.RECUSADA);
        conexao.setEncerradoEm(LocalDateTime.now());
        return conexaoRepository.save(conexao);
    }

    public Conexao encerrar(UUID conexaoId) {
        Conexao conexao = conexaoRepository.findById(conexaoId)
                .orElseThrow(() -> new RuntimeException("Conexão não encontrada!"));

        conexao.setStatus(StatusConexao.ENCERRADA);
        conexao.setEncerradoEm(LocalDateTime.now());
        return conexaoRepository.save(conexao);
    }

    public List<Conexao> listarAtivas(UUID usuarioId) {
        return conexaoRepository.listarPorUsuarioEStatus(usuarioId, StatusConexao.ATIVA);
    }

    public List<Conexao> listarRecebidasPendentes(UUID usuarioId) {
        return conexaoRepository.findByUsuarioBIdAndStatus(usuarioId, StatusConexao.PENDENTE);
    }

    public List<Conexao> listarEnviadasPendentes(UUID usuarioId) {
        return conexaoRepository.findByUsuarioAIdAndStatus(usuarioId, StatusConexao.PENDENTE);
    }
}
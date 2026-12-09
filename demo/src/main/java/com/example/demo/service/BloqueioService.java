package com.example.demo.service;

import com.example.demo.dto.request.BloqueioRequest;
import com.example.demo.dto.response.BloqueioResponse;
import com.example.demo.mapper.BloqueioMapper;
import com.example.demo.entity.Usuario;
import com.example.demo.entity.Bloqueios;
import com.example.demo.repository.BloqueioRepository;
import com.example.demo.repository.CurtidasRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.repository.ConexaoRepository;
import com.example.demo.entity.Conexao;
import com.example.demo.entity.enums.StatusConexao;
import com.example.demo.entity.enums.TipoConexao;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class BloqueioService {

    private final BloqueioRepository bloqueioRepository;
    private final CurtidasRepository curtidaRepository;
    private final UsuarioService usuarioService;
    private final BloqueioMapper bloqueioMapper;

    private final ConexaoRepository conexaoRepository;

    public BloqueioService(BloqueioRepository bloqueioRepository,
                           CurtidasRepository curtidaRepository,
                           UsuarioService usuarioService,
                           BloqueioMapper bloqueioMapper, ConexaoRepository conexaoRepository) {
        this.conexaoRepository = conexaoRepository;
        this.bloqueioRepository = bloqueioRepository;
        this.curtidaRepository = curtidaRepository;
        this.usuarioService = usuarioService;
        this.bloqueioMapper = bloqueioMapper;
    }

    @Transactional
    public BloqueioResponse bloquearUsuario(BloqueioRequest request) {
        usuarioService.travarUsuarios(request.idBloqueador(), request.idBloqueado());
        if (request.idBloqueador().equals(request.idBloqueado())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escolha outro usuário.");
        }

        Usuario bloqueador = usuarioService.buscarEntidade(request.idBloqueador());
        Usuario bloqueado = usuarioService.buscarEntidade(request.idBloqueado());

        if (bloqueioRepository.existsByUsuarioBloqueadorAndUsuarioBloqueado(bloqueador, bloqueado)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este usuário já está bloqueado.");
        }

        // se houver curtida (de A para B ou de B para A), apaga
        curtidaRepository.findByUsuarioOrigemAndUsuarioDestino(bloqueador, bloqueado)
                .ifPresent(curtidaRepository::delete);
        curtidaRepository.findByUsuarioOrigemAndUsuarioDestino(bloqueado, bloqueador)
                .ifPresent(curtidaRepository::delete);

        // Bloquear encerra convites e amizades dos dois sentidos; desbloquear não os restaura.
        for (Conexao conexao : conexaoRepository.listarEntreUsuarios(request.idBloqueador(), request.idBloqueado(), TipoConexao.AMIZADE)) {
            if (conexao.getStatus() == StatusConexao.PENDENTE || conexao.getStatus() == StatusConexao.ATIVA) {
                conexao.setStatus(StatusConexao.ENCERRADA);
                conexao.setEncerradoEm(LocalDateTime.now());
                conexaoRepository.save(conexao);
            }
        }

        Bloqueios novoBloqueio = new Bloqueios(bloqueador, bloqueado, request.motivo());
        Bloqueios salvo = bloqueioRepository.save(novoBloqueio);
        return bloqueioMapper.toResponse(salvo);
    }

    @Transactional
    public void desbloquearUsuario(UUID idBloqueador, UUID idBloqueado) {
        Bloqueios bloqueio = bloqueioRepository.buscarParaAtualizacao(idBloqueador, idBloqueado)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bloqueio não encontrado."));

        bloqueioRepository.delete(bloqueio);
    }

    @Transactional(readOnly = true)
    public List<BloqueioResponse> listarBloqueados(UUID idBloqueador) {
        Usuario bloqueador = usuarioService.buscarEntidade(idBloqueador);
        return bloqueioRepository.findByUsuarioBloqueador(bloqueador).stream()
                .map(bloqueioMapper::toResponse)
                .toList();
    }
}
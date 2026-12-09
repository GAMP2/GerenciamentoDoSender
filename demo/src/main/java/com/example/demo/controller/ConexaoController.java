package com.example.demo.controller;

import com.example.demo.entity.Conexao;
import com.example.demo.entity.Usuario;
import com.example.demo.dto.response.ConexaoResponse;
import com.example.demo.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;
import com.example.demo.entity.enums.TipoConexao;
import com.example.demo.service.ConexaoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/conexoes")
public class ConexaoController {

    private final ConexaoService conexaoService;

    private final AuthService authService;

    public ConexaoController(ConexaoService conexaoService, AuthService authService) {
        this.authService = authService;
        this.conexaoService = conexaoService;
    }

    @PostMapping("/solicitar")
    public ResponseEntity<ConexaoResponse> solicitar(@RequestParam(required = false) UUID usuarioAId,
                                             @RequestParam UUID usuarioBId,
                                             @RequestParam(defaultValue = "AMIZADE") TipoConexao tipo, HttpServletRequest requisicao) {
        UUID id = authService.conferirUsuario(usuarioAId, requisicao);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(responder(conexaoService.solicitar(id, usuarioBId, tipo), id));
    }

    @PatchMapping("/{id}/aceitar")
    public ResponseEntity<ConexaoResponse> aceitar(@PathVariable UUID id, HttpServletRequest requisicao) {
        UUID usuarioId = authService.identificarUsuario(requisicao);
        return ResponseEntity.ok(responder(conexaoService.aceitar(id, usuarioId), usuarioId));
    }

    @PatchMapping("/{id}/recusar")
    public ResponseEntity<ConexaoResponse> recusar(@PathVariable UUID id, HttpServletRequest requisicao) {
        UUID usuarioId = authService.identificarUsuario(requisicao);
        return ResponseEntity.ok(responder(conexaoService.recusar(id, usuarioId), usuarioId));
    }

    @PatchMapping("/{id}/encerrar")
    public ResponseEntity<ConexaoResponse> encerrar(@PathVariable UUID id, HttpServletRequest requisicao) {
        UUID usuarioId = authService.identificarUsuario(requisicao);
        return ResponseEntity.ok(responder(conexaoService.encerrar(id, usuarioId), usuarioId));
    }

    @GetMapping("/ativas/{usuarioId}")
    public ResponseEntity<List<ConexaoResponse>> listarAtivas(@PathVariable UUID usuarioId, HttpServletRequest requisicao) {
        authService.conferirUsuario(usuarioId, requisicao);
        return ResponseEntity.ok(conexaoService.listarAtivas(usuarioId).stream().map(conexao -> responder(conexao, usuarioId)).toList());
    }

    @GetMapping("/pendentes/recebidas/{usuarioId}")
    public ResponseEntity<List<ConexaoResponse>> listarRecebidas(@PathVariable UUID usuarioId, HttpServletRequest requisicao) {
        authService.conferirUsuario(usuarioId, requisicao);
        return ResponseEntity.ok(conexaoService.listarRecebidasPendentes(usuarioId).stream().map(conexao -> responder(conexao, usuarioId)).toList());
    }

    @GetMapping("/pendentes/enviadas/{usuarioId}")
    public ResponseEntity<List<ConexaoResponse>> listarEnviadas(@PathVariable UUID usuarioId, HttpServletRequest requisicao) {
        authService.conferirUsuario(usuarioId, requisicao);
        return ResponseEntity.ok(conexaoService.listarEnviadasPendentes(usuarioId).stream().map(conexao -> responder(conexao, usuarioId)).toList());
    }
    private ConexaoResponse responder(Conexao conexao, UUID usuarioId) {
        Usuario perfil = conexao.getUsuarioA();
        if (perfil.getId().equals(usuarioId)) perfil = conexao.getUsuarioB();
        return new ConexaoResponse(conexao.getId(), conexao.getUsuarioA().getId(), conexao.getUsuarioB().getId(),
                conexao.getStatus(), perfil.getId(), perfil.getNome(), perfil.getUsername(), perfil.getAvatarUrl(), conexao.getCriadoEm());
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> tratarErro(ResponseStatusException erro) {
        return ResponseEntity.status(erro.getStatusCode()).body(Map.of("mensagem", erro.getReason()));
    }
}

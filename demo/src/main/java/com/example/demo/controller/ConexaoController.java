package com.example.demo.controller;

import com.example.demo.entity.Conexao;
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

    public ConexaoController(ConexaoService conexaoService) {
        this.conexaoService = conexaoService;
    }

    @PostMapping("/solicitar")
    public ResponseEntity<Conexao> solicitar(@RequestParam UUID usuarioAId,
                                             @RequestParam UUID usuarioBId,
                                             @RequestParam(defaultValue = "AMIZADE") TipoConexao tipo) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(conexaoService.solicitar(usuarioAId, usuarioBId, tipo));
    }

    @PatchMapping("/{id}/aceitar")
    public ResponseEntity<Conexao> aceitar(@PathVariable UUID id) {
        return ResponseEntity.ok(conexaoService.aceitar(id));
    }

    @PatchMapping("/{id}/recusar")
    public ResponseEntity<Conexao> recusar(@PathVariable UUID id) {
        return ResponseEntity.ok(conexaoService.recusar(id));
    }

    @PatchMapping("/{id}/encerrar")
    public ResponseEntity<Conexao> encerrar(@PathVariable UUID id) {
        return ResponseEntity.ok(conexaoService.encerrar(id));
    }

    @GetMapping("/ativas/{usuarioId}")
    public ResponseEntity<List<Conexao>> listarAtivas(@PathVariable UUID usuarioId) {
        return ResponseEntity.ok(conexaoService.listarAtivas(usuarioId));
    }

    @GetMapping("/pendentes/recebidas/{usuarioId}")
    public ResponseEntity<List<Conexao>> listarRecebidas(@PathVariable UUID usuarioId) {
        return ResponseEntity.ok(conexaoService.listarRecebidasPendentes(usuarioId));
    }

    @GetMapping("/pendentes/enviadas/{usuarioId}")
    public ResponseEntity<List<Conexao>> listarEnviadas(@PathVariable UUID usuarioId) {
        return ResponseEntity.ok(conexaoService.listarEnviadasPendentes(usuarioId));
    }
}
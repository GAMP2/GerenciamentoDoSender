package com.example.demo.controller;

import com.example.demo.dto.request.ConversaRequest;
import com.example.demo.dto.response.ConversaResponse;
import com.example.demo.service.ConversaService;
import com.example.demo.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/conversas")
public class ConversaController {

    private final ConversaService conversaService;

    private final AuthService authService;

    public ConversaController(ConversaService conversaService, AuthService authService) {
        this.authService = authService;
        this.conversaService = conversaService;
    }

    @PostMapping
    public ResponseEntity<ConversaResponse> iniciarConversa(@RequestBody @Valid ConversaRequest request, HttpServletRequest requisicao) {
        authService.conferirUsuario(request.idUsuario1(), requisicao);
        ConversaResponse response = conversaService.iniciarConversa(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ConversaResponse> buscarPorId(@PathVariable UUID id, HttpServletRequest requisicao) {
        return ResponseEntity.ok(conversaService.buscarPorId(id, authService.identificarUsuario(requisicao)));
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<ConversaResponse>> listarConversasDoUsuario(@PathVariable UUID usuarioId, HttpServletRequest requisicao) {
        authService.conferirUsuario(usuarioId, requisicao);
        return ResponseEntity.ok(conversaService.listarConversasDoUsuario(usuarioId));
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletarConversa(@PathVariable UUID id, HttpServletRequest requisicao) {
        conversaService.deletarConversa(id, authService.identificarUsuario(requisicao));
        return ResponseEntity.noContent().build();
    }

}
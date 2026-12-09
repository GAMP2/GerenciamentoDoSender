package com.example.demo.controller;

import com.example.demo.dto.request.MensagemRequest;
import com.example.demo.dto.response.MensagemResponse;
import com.example.demo.service.MensagemService;
import com.example.demo.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/mensagens")
public class MensagemController {

    private final MensagemService mensagemService;

    private final AuthService authService;

    public MensagemController(MensagemService mensagemService, AuthService authService) {
        this.authService = authService;
        this.mensagemService = mensagemService;
    }

    // Enviar mensagem
    @PostMapping
    public ResponseEntity<MensagemResponse> enviar(@Valid @RequestBody MensagemRequest request, HttpServletRequest requisicao) {
        UUID remetenteId = authService.conferirUsuario(request.remetenteId(), requisicao);
        return ResponseEntity.status(HttpStatus.CREATED).body(mensagemService.enviarMensagem(request.conversaId(),
                remetenteId,
                request.conteudoTexto()));
    }

    // Obter mensagens de uma conversa
    @GetMapping("/conversa/{conversaId}")
    public ResponseEntity<List<MensagemResponse>> listar(@PathVariable UUID conversaId, HttpServletRequest requisicao) {
        return ResponseEntity.ok(mensagemService.listarPorConversa(conversaId, authService.identificarUsuario(requisicao)));
    }

    // Marcar mensagens como lidas
    @PutMapping("/ler")
    public ResponseEntity<Void> marcarLidas(@RequestParam UUID conversaId,
                                            @RequestParam UUID usuarioId, HttpServletRequest requisicao) {
        mensagemService.marcarComoLidas(conversaId, authService.conferirUsuario(usuarioId, requisicao));
        return ResponseEntity.noContent().build();
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletarMensagem(@PathVariable UUID id, HttpServletRequest requisicao) {
        mensagemService.deletarMensagem(id, authService.identificarUsuario(requisicao));
        return ResponseEntity.noContent().build();
    }
}
package com.example.demo.controller;

import com.example.demo.dto.request.LoginRequest;
import com.example.demo.dto.request.RedefinicaoSenhaRequest;
import com.example.demo.dto.request.SolicitacaoCodigoRequest;
import com.example.demo.dto.response.UsuarioResponse;
import com.example.demo.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<UsuarioResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/esqueci-senha")
    public ResponseEntity<?>esqueciSenha(@RequestBody SolicitacaoCodigoRequest request) {
        String codigo = authService.gerarCodigoRecuperacao(request.email());
        return ResponseEntity.ok(Map.of(
                "mensagem", "Código gerado com sucesso!",
                "codigo", codigo
        ));
    }

    @PostMapping("/redefinir-senha")
    public ResponseEntity<?>redefinirSenha(@RequestBody RedefinicaoSenhaRequest request) {
        authService.redefinirSenha(request);
        return ResponseEntity.ok(Map.of("mensagem", "Senha alterada com sucesso!"));
    }
}
package com.example.demo.controller;

import com.example.demo.dto.request.LoginRequest;
import com.example.demo.dto.request.RedefinicaoSenhaRequest;
import com.example.demo.dto.request.SolicitacaoCodigoRequest;
import com.example.demo.dto.response.UsuarioResponse;
import com.example.demo.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<UsuarioResponse> login(@Valid @RequestBody LoginRequest request,
                                                 HttpServletRequest requisicao) {
        UsuarioResponse usuario = authService.login(request);
        HttpSession sessaoAnterior = requisicao.getSession(false);
        if (sessaoAnterior != null) {
            sessaoAnterior.invalidate();
        }
        HttpSession sessao = requisicao.getSession(true);
        sessao.setAttribute("usuarioId", usuario.id());
        return ResponseEntity.ok(usuario);
    }

    @GetMapping("/sessao")
    public ResponseEntity<UsuarioResponse> sessaoAtual(HttpServletRequest requisicao) {
        return ResponseEntity.ok(obterUsuarioDaSessao(requisicao));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest requisicao) {
        obterUsuarioDaSessao(requisicao);
        requisicao.getSession(false).invalidate();
        ResponseCookie cookie = ResponseCookie.from("JSESSIONID", "")
                .httpOnly(true)
                .sameSite("Lax")
                .path("/")
                .maxAge(0)
                .build();
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .build();
    }

    private UsuarioResponse obterUsuarioDaSessao(HttpServletRequest requisicao) {
        HttpSession sessao = requisicao.getSession(false);
        if (sessao == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Entre na sua conta para continuar.");
        }
        Object identificador = sessao.getAttribute("usuarioId");
        if (identificador == null) {
            // Uma sessao anonima pode guardar um cadastro ainda nao concluido.
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Entre na sua conta para continuar.");
        }
        if (!(identificador instanceof UUID)) {
            sessao.invalidate();
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Entre na sua conta para continuar.");
        }
        try {
            return authService.consultarSessao((UUID) identificador);
        } catch (ResponseStatusException erro) {
            sessao.invalidate();
            throw erro;
        }
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> tratarErroAutenticacao(ResponseStatusException erro) {
        return ResponseEntity.status(erro.getStatusCode())
                .body(Map.of("mensagem", erro.getReason()));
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
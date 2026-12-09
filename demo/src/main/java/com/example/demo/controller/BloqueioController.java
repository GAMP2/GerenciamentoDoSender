    package com.example.demo.controller;

    import com.example.demo.dto.request.BloqueioRequest;
    import com.example.demo.dto.response.BloqueioResponse;
    import com.example.demo.service.BloqueioService;
    import jakarta.validation.Valid;
    import org.springframework.http.HttpStatus;
    import org.springframework.http.ResponseEntity;
    import org.springframework.web.bind.annotation.*;

    import com.example.demo.service.AuthService;
    import jakarta.servlet.http.HttpServletRequest;
    import org.springframework.web.server.ResponseStatusException;
    import java.util.Map;
    import java.util.List;
    import java.util.UUID;

    @RestController
    @RequestMapping("/bloqueios")
    public class BloqueioController {

        private final BloqueioService bloqueioService;

        private final AuthService authService;

        public BloqueioController(BloqueioService bloqueioService, AuthService authService) {
            this.authService = authService;
            this.bloqueioService = bloqueioService;
        }

        @PostMapping
        public ResponseEntity<BloqueioResponse> bloquearUsuario(@RequestBody @Valid BloqueioRequest request, HttpServletRequest requisicao) {
            authService.conferirUsuario(request.idBloqueador(), requisicao);
            BloqueioResponse response = bloqueioService.bloquearUsuario(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        }

        @DeleteMapping
        public ResponseEntity<Void> desbloquearUsuario(@RequestParam UUID idBloqueador,
                                                       @RequestParam UUID idBloqueado, HttpServletRequest requisicao) {
            authService.conferirUsuario(idBloqueador, requisicao);
            bloqueioService.desbloquearUsuario(idBloqueador, idBloqueado);
            return ResponseEntity.noContent().build();
        }

        @GetMapping("/usuario/{idBloqueador}")
        public ResponseEntity<List<BloqueioResponse>> listarBloqueados(@PathVariable UUID idBloqueador, HttpServletRequest requisicao) {
            authService.conferirUsuario(idBloqueador, requisicao);
            return ResponseEntity.ok(bloqueioService.listarBloqueados(idBloqueador));
        }
        @ExceptionHandler(ResponseStatusException.class)
        public ResponseEntity<Map<String, String>> tratarErro(ResponseStatusException erro) {
            return ResponseEntity.status(erro.getStatusCode()).body(Map.of("mensagem", erro.getReason()));
        }
    }

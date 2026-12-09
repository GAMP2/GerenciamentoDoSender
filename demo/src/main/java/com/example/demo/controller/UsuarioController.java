package com.example.demo.controller;

import com.example.demo.dto.request.UsuarioRequest;
import com.example.demo.dto.response.UsuarioResponse;
import com.example.demo.entity.Usuario;
import com.example.demo.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.demo.dto.response.PerfilFeedResponse;
import com.example.demo.entity.Interesses;
import java.util.Set;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping
    public ResponseEntity<UsuarioResponse> criar(@Valid @RequestBody UsuarioRequest request) {
        UsuarioResponse novoUsuario = usuarioService.salvar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(novoUsuario);
    }

    @GetMapping
    public ResponseEntity<List<UsuarioResponse>> listar() {
        return ResponseEntity.ok(usuarioService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> buscarPorId(@PathVariable UUID id) {
        return ResponseEntity.ok(usuarioService.buscarPorId(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable UUID id) {
        usuarioService.desativar(id);
        return ResponseEntity.noContent().build();
    }

    // atualizar só alguns campos
    @PatchMapping("/{id}")
    public ResponseEntity<UsuarioResponse> atualizarParcial(@PathVariable UUID id,
                                                            @RequestBody Usuario dadosNovos) {
        return ResponseEntity.ok(usuarioService.atualizarParcial(id, dadosNovos));
    }
    // vincular até 5 interesses no perfil
    @PutMapping("/{id}/interesses")
    public ResponseEntity<Set<Interesses>> atualizarInteresses(@PathVariable UUID id,
                                                               @RequestBody List<UUID> interessesIds) {
        return ResponseEntity.ok(usuarioService.atualizarInteresses(id, interessesIds));
    }

    // listar perfis compatíveis ordenados por interesses em comum
    @GetMapping("/{id}/feed")
    public ResponseEntity<List<PerfilFeedResponse>> feed(@PathVariable UUID id) {
        return ResponseEntity.ok(usuarioService.gerarFeed(id));
    }
    //Buscar pelo userName
    @GetMapping("/buscar")
    public ResponseEntity<List<UsuarioResponse>> buscarPorUsername(@RequestParam String username) {
        return ResponseEntity.ok(usuarioService.buscarPorUsername(username));
    }
    //Saber o status do usuario no momento (Digitando, online)
    @PatchMapping("/{id}/status")
    public ResponseEntity<Void> atualizarStatus(@PathVariable UUID id,
                                                @RequestParam(required = false) Boolean online,
                                                @RequestParam(required = false) UUID digitandoParaId) {
        usuarioService.atualizarStatus(id, online, digitandoParaId);
        return ResponseEntity.noContent().build();
    }
}
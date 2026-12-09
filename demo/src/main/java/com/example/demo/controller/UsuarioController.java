package com.example.demo.controller;

import com.example.demo.dto.request.UsuarioRequest;
import com.example.demo.dto.request.AtualizarPerfilRequest;
import com.example.demo.dto.response.PerfilResponse;
import com.example.demo.dto.request.CadastroTemporario;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.dao.DataIntegrityViolationException;
import java.util.Map;
import java.util.LinkedHashMap;
import java.util.ArrayList;
import com.example.demo.dto.response.UsuarioResponse;
import com.example.demo.service.UsuarioService;
import com.example.demo.service.AuthService;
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

    private final AuthService authService;

    public UsuarioController(UsuarioService usuarioService, AuthService authService) {
        this.authService = authService;
        this.usuarioService = usuarioService;
    }

    @PostMapping
    public ResponseEntity<UsuarioResponse> criar(HttpServletRequest requisicao) {
        CadastroTemporario cadastro = obterCadastro(requisicao);
        UsuarioResponse novoUsuario = usuarioService.concluirCadastro(cadastro);
        HttpSession sessao = requisicao.getSession(false);
        sessao.removeAttribute("cadastro");
        cadastro.setSenha(null);
        cadastro.setCodigo(null);
        requisicao.changeSessionId();
        sessao.setAttribute("usuarioId", novoUsuario.id());
        sessao.setAttribute("cadastroConcluidoId", novoUsuario.id());
        return ResponseEntity.status(HttpStatus.CREATED).body(novoUsuario);
    }

    @PostMapping("/cadastro")
    public ResponseEntity<Map<String, Object>> iniciarCadastro(@RequestBody UsuarioRequest request,
                                                              HttpServletRequest requisicao) {
        HttpSession anterior = requisicao.getSession(false);
        if (anterior != null && anterior.getAttribute("usuarioId") != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Saia da sua conta antes de iniciar outro cadastro.");
        }
        CadastroTemporario cadastro = usuarioService.iniciarCadastro(request);
        if (anterior != null) anterior.invalidate();
        requisicao.getSession(true).setAttribute("cadastro", cadastro);
        usuarioService.enviarCodigoCadastro(cadastro);
        return ResponseEntity.ok(estadoCadastro(cadastro));
    }

    @GetMapping("/cadastro")
    public ResponseEntity<Map<String, Object>> consultarCadastro(HttpServletRequest requisicao) {
        HttpSession sessao = requisicao.getSession(false);
        if (sessao != null && sessao.getAttribute("cadastroConcluidoId") instanceof UUID) {
            UUID id = (UUID) sessao.getAttribute("cadastroConcluidoId");
            if (id.equals(sessao.getAttribute("usuarioId"))) {
                UsuarioResponse usuario = usuarioService.buscarPorId(id);
                return ResponseEntity.ok(Map.of("etapa", "concluido", "usuarioId", usuario.id()));
            }
        }
        if (sessao == null || !(sessao.getAttribute("cadastro") instanceof CadastroTemporario)) {
            return ResponseEntity.ok(Map.of("etapa", "cadastro", "emailConfirmado", false));
        }
        return ResponseEntity.ok(estadoCadastro((CadastroTemporario) sessao.getAttribute("cadastro")));
    }

    @PostMapping("/cadastro/reenviar")
    public ResponseEntity<Map<String, Object>> reenviarCodigoCadastro(HttpServletRequest requisicao) {
        CadastroTemporario cadastro = obterCadastro(requisicao);
        usuarioService.enviarCodigoCadastro(cadastro);
        return ResponseEntity.ok(estadoCadastro(cadastro));
    }

    @PostMapping("/cadastro/verificar")
    public ResponseEntity<Map<String, Object>> verificarEmailCadastro(@RequestBody Map<String, String> dados,
                                                                     HttpServletRequest requisicao) {
        CadastroTemporario cadastro = obterCadastro(requisicao);
        usuarioService.verificarEmailCadastro(cadastro, dados.get("codigo"));
        return ResponseEntity.ok(estadoCadastro(cadastro));
    }

    @PostMapping("/cadastro/perfil")
    public ResponseEntity<Map<String, Object>> salvarPerfilCadastro(@RequestBody UsuarioRequest request,
                                                                   HttpServletRequest requisicao) {
        CadastroTemporario cadastro = obterCadastro(requisicao);
        usuarioService.salvarPerfilCadastro(cadastro, request);
        return ResponseEntity.ok(estadoCadastro(cadastro));
    }

    @PostMapping("/cadastro/pessoais")
    public ResponseEntity<Map<String, Object>> salvarDadosPessoaisCadastro(@RequestBody UsuarioRequest request,
                                                                         HttpServletRequest requisicao) {
        CadastroTemporario cadastro = obterCadastro(requisicao);
        usuarioService.salvarDadosPessoaisCadastro(cadastro, request);
        return ResponseEntity.ok(estadoCadastro(cadastro));
    }

    @PostMapping("/cadastro/interesses")
    public ResponseEntity<Map<String, Object>> salvarInteressesCadastro(@RequestBody List<UUID> interesses,
                                                                       HttpServletRequest requisicao) {
        CadastroTemporario cadastro = obterCadastro(requisicao);
        usuarioService.validarInteresses(interesses);
        cadastro.setInteresses(new ArrayList<>(interesses));
        cadastro.setInteressesConfirmados(true);
        return ResponseEntity.ok(estadoCadastro(cadastro));
    }

    private CadastroTemporario obterCadastro(HttpServletRequest requisicao) {
        HttpSession sessao = requisicao.getSession(false);
        if (sessao == null || !(sessao.getAttribute("cadastro") instanceof CadastroTemporario)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Comece seu cadastro novamente.");
        }
        return (CadastroTemporario) sessao.getAttribute("cadastro");
    }

    private Map<String, Object> estadoCadastro(CadastroTemporario cadastro) {
        String etapa = "interessesPerfil";
        if (cadastro.getNomeCompleto() == null || cadastro.getDtNasc() == null) etapa = "dadosPessoais";
        if (cadastro.getNome() == null || cadastro.getUsername() == null || cadastro.getGenero() == null) etapa = "dadosPerfil";
        if (!cadastro.isEmailConfirmado()) etapa = "verificacaoCadastro";
        Map<String, Object> estado = new LinkedHashMap<>();
        estado.put("etapa", etapa);
        estado.put("email", cadastro.getEmail());
        estado.put("telefone", cadastro.getTelefone());
        estado.put("emailConfirmado", cadastro.isEmailConfirmado());
        estado.put("codigoEnviado", cadastro.getCodigo() != null);
        estado.put("reenviarEm", usuarioService.segundosParaReenviar(cadastro));
        estado.put("nome", cadastro.getNome());
        estado.put("username", cadastro.getUsername());
        estado.put("genero", cadastro.getGenero());
        estado.put("nomeCompleto", cadastro.getNomeCompleto());
        estado.put("dtNasc", cadastro.getDtNasc());
        estado.put("interesses", cadastro.getInteresses());
        return estado;
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> tratarErroCadastro(ResponseStatusException erro) {
        return ResponseEntity.status(erro.getStatusCode()).body(Map.of("mensagem", erro.getReason()));
    }

    @ExceptionHandler({MethodArgumentNotValidException.class, HttpMessageNotReadableException.class})
    public ResponseEntity<Map<String, String>> tratarDadosInvalidos(Exception erro) {
        return ResponseEntity.badRequest().body(Map.of("mensagem", "Confira os dados informados."));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> tratarDuplicidade(DataIntegrityViolationException erro) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensagem", "Há dados já utilizados por outra conta. Confira e tente novamente."));
    }

    @GetMapping
    public ResponseEntity<List<PerfilResponse>> listar(HttpServletRequest requisicao) {
        return ResponseEntity.ok(usuarioService.buscarPorUsername("", obterUsuarioId(requisicao)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PerfilResponse> buscarPorId(@PathVariable UUID id, HttpServletRequest requisicao) {
        return ResponseEntity.ok(usuarioService.consultarPerfil(obterUsuarioId(requisicao), id));
    }

    @GetMapping("/perfil")
    public ResponseEntity<PerfilResponse> consultarPerfil(HttpServletRequest requisicao) {
        UUID id = obterUsuarioId(requisicao);
        return ResponseEntity.ok(usuarioService.consultarPerfil(id, id));
    }

    @PatchMapping("/perfil")
    public ResponseEntity<PerfilResponse> atualizarPerfil(@Valid @RequestBody AtualizarPerfilRequest dadosNovos,
                                                        HttpServletRequest requisicao) {
        return ResponseEntity.ok(usuarioService.atualizarParcial(obterUsuarioId(requisicao), dadosNovos));
    }

    private UUID obterUsuarioId(HttpServletRequest requisicao) {
        return authService.identificarUsuario(requisicao);
    }

    private void conferirProprietario(UUID id, HttpServletRequest requisicao) {
        UUID autenticado = obterUsuarioId(requisicao);
        usuarioService.consultarPerfil(autenticado, autenticado);
        if (!id.equals(autenticado)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Esta ação não está disponível.");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable UUID id, HttpServletRequest requisicao) {
        conferirProprietario(id, requisicao);
        usuarioService.desativar(id);
        return ResponseEntity.noContent().build();
    }

    // atualizar só alguns campos
    @PatchMapping("/{id}")
    public ResponseEntity<PerfilResponse> atualizarParcial(@PathVariable UUID id,
                                                          @Valid @RequestBody AtualizarPerfilRequest dadosNovos,
                                                          HttpServletRequest requisicao) {
        conferirProprietario(id, requisicao);
        return ResponseEntity.ok(usuarioService.atualizarParcial(id, dadosNovos));
    }
    // vincular até 5 interesses no perfil
    @PutMapping("/{id}/interesses")
    public ResponseEntity<Set<Interesses>> atualizarInteresses(@PathVariable UUID id,
                                                               @RequestBody List<UUID> interessesIds, HttpServletRequest requisicao) {
        conferirProprietario(id, requisicao);
        return ResponseEntity.ok(usuarioService.atualizarInteresses(id, interessesIds));
    }

    // listar perfis compatíveis ordenados por interesses em comum
    @GetMapping("/{id}/feed")
    public ResponseEntity<List<PerfilFeedResponse>> feed(@PathVariable UUID id, HttpServletRequest requisicao) {
        conferirProprietario(id, requisicao);
        return ResponseEntity.ok(usuarioService.gerarFeed(id));
    }
    //Buscar pelo userName
    @GetMapping("/buscar")
    public ResponseEntity<List<PerfilResponse>> buscarPorUsername(@RequestParam String username, HttpServletRequest requisicao) {
        return ResponseEntity.ok(usuarioService.buscarPorUsername(username, obterUsuarioId(requisicao)));
    }
    //Saber o status do usuario no momento (Digitando, online)
    @PatchMapping("/{id}/status")
    public ResponseEntity<Void> atualizarStatus(@PathVariable UUID id,
                                                @RequestParam(required = false) Boolean online,
                                                @RequestParam(required = false) UUID digitandoParaId, HttpServletRequest requisicao) {
        conferirProprietario(id, requisicao);
        usuarioService.atualizarStatus(id, online, digitandoParaId);
        return ResponseEntity.noContent().build();
    }
}
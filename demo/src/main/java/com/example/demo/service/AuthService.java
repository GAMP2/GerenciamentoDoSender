package com.example.demo.service;

import com.example.demo.dto.request.LoginRequest;
import com.example.demo.dto.request.RedefinicaoSenhaRequest;
import com.example.demo.dto.response.UsuarioResponse;
import com.example.demo.entity.CodigoRecuperacao;
import com.example.demo.entity.Usuario;
import com.example.demo.mapper.UsuarioMapper;
import com.example.demo.repository.CodigoRecuperacaoRepository;
import com.example.demo.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Random;
import java.util.UUID;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final CodigoRecuperacaoRepository codigoRepository;
    private final UsuarioMapper usuarioMapper;
    private final EmailService emailService;

    public AuthService(UsuarioRepository usuarioRepository,
                       CodigoRecuperacaoRepository codigoRepository,
                       UsuarioMapper usuarioMapper,
                       EmailService emailService) {
        this.usuarioRepository = usuarioRepository;
        this.codigoRepository = codigoRepository;
        this.usuarioMapper = usuarioMapper;
        this.emailService = emailService;
    }

    // Login por e-mail ou username
    public UsuarioResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByEmailOrUsername(request.login(), request.login())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuário ou senha inválidos!"));

        if (usuario.getDeletadoEm() != null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuário ou senha inválidos!");
        }

        if (!usuario.getSenhaHash().equals(request.senha())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuário ou senha inválidos!");
        }

        return usuarioMapper.toResponse(usuario);
    }
<<<<<<< HEAD

    // Gerar código de 6 dígitos para recuperação e enviar por e-mail via Brevo
=======
            //-----------------------------//
    public UsuarioResponse consultarSessao(UUID usuarioId) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Entre na sua conta para continuar."));
        if (usuario.getDeletadoEm() != null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Entre na sua conta para continuar.");
        }
        return usuarioMapper.toResponse(usuario);
    }

    //  Gerar código de 6 dígitos para recuperação
>>>>>>> f166326d722521cc8dce9b26224b045c7068e662
    public String gerarCodigoRecuperacao(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("E-mail não encontrado!"));

        if (usuario.getDeletadoEm() != null) {
            throw new RuntimeException("Conta desativada!");
        }

        // Gera um número aleatório de 6 dígitos (ex: "482910")
        String codigoGerado = String.format("%06d", new Random().nextInt(999999));

        CodigoRecuperacao registro = new CodigoRecuperacao();
        registro.setEmail(email);
        registro.setCodigo(codigoGerado);
        registro.setExpiraEm(LocalDateTime.now().plusMinutes(15));
        codigoRepository.save(registro);

        // Envia o e-mail real via Brevo SMTP
        emailService.enviarCodigoRecuperacao(
                usuario.getEmail(),
                usuario.getNome(),
                codigoGerado
        );

        System.out.println("Código de recuperação enviado para " + email + ": " + codigoGerado);
        return codigoGerado;
    }

    // Validar código e salvar a nova senha
    public void redefinirSenha(RedefinicaoSenhaRequest request) {
        CodigoRecuperacao registro = codigoRepository
                .findTopByEmailAndCodigoAndUsadoFalseOrderByExpiraEmDesc(request.email(), request.codigo())
                .orElseThrow(() -> new RuntimeException("Código inválido ou já utilizado!"));

        if (registro.getExpiraEm().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Este código expirou! Solicite um novo.");
        }

        Usuario usuario = usuarioRepository.findByEmail(request.email())
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado!"));

        usuario.setSenhaHash(request.novaSenha());
        usuarioRepository.save(usuario);

        registro.setUsado(true);
        codigoRepository.save(registro);
    }
}
package com.example.demo.dto.request;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

// Somente na HttpSession, sem persistir uma conta antes de concluir todas as etapas.
@Getter
@Setter
public class CadastroTemporario {
    private String email;
    private String telefone;
    @JsonIgnore
    private String senha;
    private String nome;
    private String username;
    private String nomeCompleto;
    private String genero;
    private LocalDate dtNasc;
    @JsonIgnore
    private String codigo;
    private LocalDateTime expiraEm;
    private LocalDateTime ultimoEnvio;
    private int tentativas;
    private boolean emailConfirmado;
    private boolean interessesConfirmados;
    private List<UUID> interesses = new ArrayList<>();

    public UsuarioRequest montarUsuarioRequest() {
        // Papel, objetivo, preferencias e midias nao sao coletados neste fluxo.
        // Permanecem nulos, sem atribuir valores em nome do usuario.
        return new UsuarioRequest(nome, username, email, senha, telefone, dtNasc,
                null, null, null, null, null, null, null, null, null, null, null,
                nomeCompleto, genero);
    }
}

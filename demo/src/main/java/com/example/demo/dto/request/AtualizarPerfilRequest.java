package com.example.demo.dto.request;

import com.fasterxml.jackson.annotation.JsonAnySetter;
import jakarta.validation.constraints.Size;

// Conta e privacidade têm fluxos próprios; este contrato aceita apenas textos do perfil.
public record AtualizarPerfilRequest(
        @Size(min = 1, max = 150) String nome,
        @Size(min = 3, max = 50) String username,
        @Size(max = 101) String biografia,
        @Size(max = 150) String musicaTitulo,
        @Size(max = 150) String musicaArtista
) {
    @JsonAnySetter
    public void rejeitarCampo(String campo, Object valor) {
        throw new IllegalArgumentException("Campo não permitido na edição do perfil.");
    }
}

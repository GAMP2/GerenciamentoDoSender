package com.example.demo.dto.request;

import com.example.demo.entity.enums.Objetivo;
import com.example.demo.entity.enums.Papel;
import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record UsuarioRequest(

        @NotBlank(message = "O nome não pode estar em branco")
        @Size(max = 150, message = "O nome deve ter no máximo 150 caracteres")
        String nome,

        @NotBlank(message = "O username é obrigatório")
        @Size(min = 3, max = 50, message = "O username deve ter entre 3 e 50 caracteres")
        String username,

        @NotBlank(message = "O e-mail é obrigatório")
        @Email(message = "O email deve ser válido")
        String email,

        @NotBlank(message = "A senha é obrigatória")
        @Size(min = 8, max = 20, message = "A senha deve ter entre 8 e 20 caracteres")
        String senha,

        @NotBlank(message = "O telefone é obrigatório")
        @Size(max = 20, message = "O telefone deve ter no máximo 20 caracteres")
        @Pattern(regexp = "^(\\(\\d{2}\\)|\\d{2})\\s?\\d{4,5}-?\\d{4}$", message = "Digite um telefone válido com DDD")
        String telefone,

        @NotNull(message = "A data de nascimento é obrigatória")
        @Past(message = "A data de nascimento não pode ser uma data futura")
        @JsonFormat(pattern = "yyyy-MM-dd")
        LocalDate dtNasc,

        Papel papel,

        @Size(max = 101, message = "A biografia deve ter no máximo 101 caracteres")
        String biografia,

        Objetivo objetivo,

        @Min(value = 16, message = "A preferência mínima de idade não pode ser menor que 16 anos")
        Integer preferenciaMin,

        @Min(value = 16, message = "A preferência máxima de idade não pode ser menor que 16 anos")
        Integer preferenciaMax,

        String avatarUrl,

        String bannerUrl,

        String musicaTitulo,

        String musicaArtista,

        String musicaCapaUrl,

        Boolean temaEscuro,

        @NotBlank(message = "Informe seu nome completo")
        @Size(max = 150, message = "O nome completo deve ter no máximo 150 caracteres")
        String nomeCompleto,

        @NotBlank(message = "Selecione seu gênero")
        @Pattern(regexp = "masculino|feminino|outro|naoInformar", message = "Selecione uma opção de gênero válida")
        String genero
) {}
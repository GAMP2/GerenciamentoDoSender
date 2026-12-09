package com.example.demo.mapper;

import com.example.demo.dto.request.UsuarioRequest;
import com.example.demo.dto.request.AtualizarPerfilRequest;
import com.example.demo.dto.response.UsuarioResponse;
import com.example.demo.entity.Usuario;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.Period;
//@Component diz ao Spring “crie um desses e guarde, porque o service vai pedir”.
// É por isso que o service o recebe pelo construtor e nunca faz new UsuarioMapper().
@Component
public class UsuarioMapper {
    //toEntity faz o caminho de ida: pega cada campo do Request e coloca no objeto Usuario
    // Request (o que o cliente enviou) -> Entity (o que vai para o banco)
    public Usuario toEntity(UsuarioRequest request) {
        Usuario usuario = new Usuario();
        usuario.setNome(request.nome());
        usuario.setNomeCompleto(request.nomeCompleto());
        usuario.setGenero(request.genero());
        usuario.setUsername(request.username());
        usuario.setEmail(request.email());
        usuario.setTelefone(request.telefone());
        usuario.setDtNasc(request.dtNasc());
        usuario.setPapel(request.papel());
        usuario.setBiografia(request.biografia());
        usuario.setObjetivo(request.objetivo());
        usuario.setPreferenciaMin(request.preferenciaMin());
        usuario.setPreferenciaMax(request.preferenciaMax());
        usuario.setAvatarUrl(request.avatarUrl());
        usuario.setBannerUrl(request.bannerUrl());
        usuario.setMusicaTitulo(request.musicaTitulo());
        usuario.setMusicaArtista(request.musicaArtista());
        usuario.setMusicaCapaUrl(request.musicaCapaUrl());
        if (request.temaEscuro() != null) {
            usuario.setTemaEscuro(request.temaEscuro());
        }
        return usuario;
    }

    public Usuario toEntity(AtualizarPerfilRequest request) {
        Usuario usuario = new Usuario();
        usuario.setNome(request.nome());
        usuario.setUsername(request.username());
        usuario.setBiografia(request.biografia());
        usuario.setMusicaTitulo(request.musicaTitulo());
        usuario.setMusicaArtista(request.musicaArtista());
        // Os valores padrão de uma nova entidade não são alterações solicitadas.
        usuario.setPerfilPrivado(null);
        usuario.setMostrarOnline(null);
        usuario.setConfirmacaoLeitura(null);
        usuario.setNotificacoesAtivas(null);
        return usuario;
    }

    // Entity (o que veio do banco) -> Response (o que a API devolve)
    public UsuarioResponse toResponse(Usuario usuario) {
        // a idade não existe no banco, então é calculada a partir da data de nascimento
        int idade = Period.between(usuario.getDtNasc(), LocalDate.now()).getYears();

        return new UsuarioResponse(
                usuario.getId(),
                usuario.getNome(),
                usuario.getUsername(),
                usuario.getEmail(),
                idade,
                usuario.getDtNasc(),
                usuario.getPapel(),
                usuario.getBiografia(),
                usuario.getObjetivo(),
                usuario.getPreferenciaMin(),
                usuario.getPreferenciaMax(),
                usuario.isVerificado(),
                usuario.getCriadoEm(),
                null,
                usuario.getAvatarUrl(),
                usuario.getBannerUrl(),
                usuario.getMusicaTitulo(),
                usuario.getMusicaArtista(),
                usuario.getMusicaCapaUrl(),
                usuario.getTemaEscuro(),
                usuario.getPerfilPrivado(),
                usuario.getMostrarOnline(),
                usuario.getConfirmacaoLeitura(),
                usuario.getNotificacoesAtivas()
        );
    }
}
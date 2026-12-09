package com.example.demo.repository;

import com.example.demo.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

import java.util.Optional;
import java.util.List;
import java.util.UUID;

//Ao dar o extends JpaRepository,
// o Spring já te dá de graça dezenas de métodos sem você ter digitado uma linha de SQL
//interface porque ele escreve todo o código de banco de dados por você em tempo de execução
@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, UUID> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM Usuario u WHERE u.id = :id AND u.deletadoEm IS NULL")
    Optional<Usuario> buscarParaAtualizacao(@Param("id") UUID id);

    boolean existsByEmail(String email);
    boolean existsByTelefone(String telefone);
    boolean existsByUsername(String username);
    Optional<Usuario> findByEmailOrUsername(String email, String username);
    Optional<Usuario> findByEmail(String email);
    List<Usuario> findByDeletadoEmIsNull();
    List<Usuario> findByDeletadoEmIsNullAndOcultoFeedFalseAndIdNot(UUID id);
    List<Usuario> findByUsernameContainingIgnoreCaseAndDeletadoEmIsNull(String username);
    boolean existsByTelefoneAndIdNot(String telefone, UUID id);
    boolean existsByUsernameAndIdNot(String username, UUID id);
}

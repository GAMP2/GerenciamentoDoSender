package com.example.demo.controller;

import com.example.demo.entity.Interesses;
import com.example.demo.repository.InteresseRepository;
import com.example.demo.repository.InteresseRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/interesses")
public class InteresseController {

    private final InteresseRepository repository;

    public InteresseController(InteresseRepository repository) {
        this.repository = repository;
    }

    //  lista todos os interesses para mostrar na tela
    @GetMapping
    public ResponseEntity<List<Interesses>> listar() {
        return ResponseEntity.ok(repository.findAll());
    }

    // cria um interesse avulso
    @PostMapping
    public ResponseEntity<Interesses> criar(@RequestBody Interesses interesse) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(interesse));
    }

    // cadastra os 13 interesses padrão da tela de uma vez
    @PostMapping("/seed")
    public ResponseEntity<List<Interesses>> popularPadrao() {
        if (repository.count() > 0) {
            return ResponseEntity.ok(repository.findAll());
        }

        List<Interesses> listaInicial = List.of(
                new Interesses("Leitura", "book"),
                new Interesses("Esportes", "running"),
                new Interesses("Música", "music"),
                new Interesses("Jogos", "gamepad"),
                new Interesses("Programação", "code"),
                new Interesses("Arte", "palette"),
                new Interesses("Dança", "dance"),
                new Interesses("Filmes", "film"),
                new Interesses("Escrita", "pen"),
                new Interesses("Anime", "tv"),
                new Interesses("Gastronomia", "pizza"),
                new Interesses("Fotografia", "camera"),
                new Interesses("Animais", "paw")
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(repository.saveAll(listaInicial));
    }
}
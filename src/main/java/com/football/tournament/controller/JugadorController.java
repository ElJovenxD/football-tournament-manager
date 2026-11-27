package com.football.tournament.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.football.tournament.model.Jugador;
import com.football.tournament.service.JugadorService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/jugadores")
@Validated
public class JugadorController {

    private final JugadorService jugadorService;

    public JugadorController(JugadorService jugadorService) {
        this.jugadorService = jugadorService;
    }

    @GetMapping
    public List<Jugador> listar(@RequestParam(required = false) String equipoId) {
        return jugadorService.listar(equipoId);
    }

    @GetMapping("/{id}")
    public Jugador obtener(@PathVariable String id) {
        return jugadorService.buscar(id);
    }

    @PostMapping
    public ResponseEntity<Jugador> crear(@Valid @RequestBody Jugador jugador) {
        Jugador creado = jugadorService.crear(jugador);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(creado.getId())
                .toUri();
        return ResponseEntity.created(location).body(creado);
    }

    @PutMapping("/{id}")
    public Jugador actualizar(@PathVariable String id, @Valid @RequestBody Jugador jugador) {
        return jugadorService.actualizar(id, jugador);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable String id) {
        jugadorService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}

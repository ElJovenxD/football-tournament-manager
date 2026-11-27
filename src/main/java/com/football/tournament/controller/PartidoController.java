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

import com.football.tournament.model.Partido;
import com.football.tournament.service.PartidoService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/partidos")
@Validated
public class PartidoController {

    private final PartidoService partidoService;

    public PartidoController(PartidoService partidoService) {
        this.partidoService = partidoService;
    }

    @GetMapping
    public List<Partido> listar(@RequestParam(required = false) String torneoId) {
        return partidoService.listar(torneoId);
    }

    @GetMapping("/{id}")
    public Partido obtener(@PathVariable String id) {
        return partidoService.buscar(id);
    }

    @PostMapping
    public ResponseEntity<Partido> crear(@Valid @RequestBody Partido partido) {
        Partido creado = partidoService.crear(partido);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(creado.getId())
                .toUri();
        return ResponseEntity.created(location).body(creado);
    }

    @PutMapping("/{id}")
    public Partido actualizar(@PathVariable String id, @Valid @RequestBody Partido partido) {
        return partidoService.actualizar(id, partido);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable String id) {
        partidoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}

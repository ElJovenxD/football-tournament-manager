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
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.football.tournament.model.Torneo;
import com.football.tournament.service.TorneoService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/torneos")
@Validated
public class TorneoController {

    private final TorneoService torneoService;

    public TorneoController(TorneoService torneoService) {
        this.torneoService = torneoService;
    }

    @GetMapping
    public List<Torneo> listar() {
        return torneoService.listar();
    }

    @GetMapping("/{id}")
    public Torneo obtener(@PathVariable String id) {
        return torneoService.buscar(id);
    }

    @PostMapping
    public ResponseEntity<Torneo> crear(@Valid @RequestBody Torneo torneo) {
        Torneo creado = torneoService.crear(torneo);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(creado.getId())
                .toUri();
        return ResponseEntity.created(location).body(creado);
    }

    @PutMapping("/{id}")
    public Torneo actualizar(@PathVariable String id, @Valid @RequestBody Torneo torneo) {
        return torneoService.actualizar(id, torneo);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable String id) {
        torneoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}

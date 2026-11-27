package com.football.tournament.service;

import java.time.Instant;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.football.tournament.exception.BadRequestException;
import com.football.tournament.exception.ResourceNotFoundException;
import com.football.tournament.model.Inscripcion;
import com.football.tournament.repository.EquipoRepository;
import com.football.tournament.repository.InscripcionRepository;
import com.football.tournament.repository.TorneoRepository;

@Service
public class InscripcionService {

    private final InscripcionRepository inscripcionRepository;
    private final EquipoRepository equipoRepository;
    private final TorneoRepository torneoRepository;

    public InscripcionService(InscripcionRepository inscripcionRepository,
            EquipoRepository equipoRepository,
            TorneoRepository torneoRepository) {
        this.inscripcionRepository = inscripcionRepository;
        this.equipoRepository = equipoRepository;
        this.torneoRepository = torneoRepository;
    }

    public List<Inscripcion> listar(String torneoId, String equipoId) {
        if (torneoId != null && !torneoId.isBlank()) {
            return inscripcionRepository.findByTorneoId(torneoId);
        }
        if (equipoId != null && !equipoId.isBlank()) {
            return inscripcionRepository.findByEquipoId(equipoId);
        }
        return inscripcionRepository.findAll(Sort.by(Sort.Direction.DESC, "fechaInscripcion"));
    }

    public Inscripcion buscar(String id) {
        return inscripcionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe la inscripción con id " + id));
    }

    public Inscripcion crear(Inscripcion inscripcion) {
        validarReferencias(inscripcion);
        inscripcion.setId(null);
        if (inscripcion.getFechaInscripcion() == null) {
            inscripcion.setFechaInscripcion(Instant.now());
        }
        if (inscripcion.getEstado() == null || inscripcion.getEstado().isBlank()) {
            inscripcion.setEstado("pendiente");
        }
        return inscripcionRepository.save(inscripcion);
    }

    public Inscripcion actualizar(String id, Inscripcion inscripcion) {
        Inscripcion existente = buscar(id);
        validarReferencias(inscripcion);
        existente.setTorneoId(inscripcion.getTorneoId());
        existente.setEquipoId(inscripcion.getEquipoId());
        existente.setFechaInscripcion(inscripcion.getFechaInscripcion() != null
                ? inscripcion.getFechaInscripcion()
                : existente.getFechaInscripcion());
        existente.setEstado(inscripcion.getEstado());
        return inscripcionRepository.save(existente);
    }

    public void eliminar(String id) {
        buscar(id);
        inscripcionRepository.deleteById(id);
    }

    private void validarReferencias(Inscripcion inscripcion) {
        if (inscripcion.getTorneoId() == null || inscripcion.getTorneoId().isBlank()) {
            throw new BadRequestException("El torneo es obligatorio");
        }
        if (inscripcion.getEquipoId() == null || inscripcion.getEquipoId().isBlank()) {
            throw new BadRequestException("El equipo es obligatorio");
        }
        if (!torneoRepository.existsById(inscripcion.getTorneoId())) {
            throw new BadRequestException("El torneo indicado no existe");
        }
        if (!equipoRepository.existsById(inscripcion.getEquipoId())) {
            throw new BadRequestException("El equipo indicado no existe");
        }
    }
}

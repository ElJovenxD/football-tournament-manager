package com.football.tournament.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.football.tournament.exception.BadRequestException;
import com.football.tournament.exception.ConflictException;
import com.football.tournament.exception.ResourceNotFoundException;
import com.football.tournament.model.Torneo;
import com.football.tournament.repository.InscripcionRepository;
import com.football.tournament.repository.PartidoRepository;
import com.football.tournament.repository.TorneoRepository;

@Service
public class TorneoService {

    private final TorneoRepository torneoRepository;
    private final InscripcionRepository inscripcionRepository;
    private final PartidoRepository partidoRepository;

    public TorneoService(TorneoRepository torneoRepository,
            InscripcionRepository inscripcionRepository,
            PartidoRepository partidoRepository) {
        this.torneoRepository = torneoRepository;
        this.inscripcionRepository = inscripcionRepository;
        this.partidoRepository = partidoRepository;
    }

    public List<Torneo> listar() {
        return torneoRepository.findAll(Sort.by(Sort.Direction.DESC, "fechaInicio"));
    }

    public Torneo buscar(String id) {
        return torneoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el torneo con id " + id));
    }

    public Torneo crear(Torneo torneo) {
        String nombre = normalizar(torneo.getNombre());
        if (torneoRepository.existsByNombreIgnoreCase(nombre)) {
            throw new ConflictException("Ya existe un torneo con el nombre " + nombre);
        }
        validarFechas(torneo);
        torneo.setId(null);
        torneo.setNombre(nombre);
        if (torneo.getEstado() == null || torneo.getEstado().isBlank()) {
            torneo.setEstado("activo");
        }
        return torneoRepository.save(torneo);
    }

    public Torneo actualizar(String id, Torneo torneo) {
        Torneo existente = buscar(id);
        String nombre = normalizar(torneo.getNombre());
        if (torneoRepository.existsByNombreIgnoreCaseAndIdNot(nombre, id)) {
            throw new ConflictException("Ya existe un torneo con el nombre " + nombre);
        }
        validarFechas(torneo);
        existente.setNombre(nombre);
        existente.setDescripcion(torneo.getDescripcion());
        existente.setDeporte(torneo.getDeporte());
        existente.setFechaInicio(torneo.getFechaInicio());
        existente.setFechaFin(torneo.getFechaFin());
        existente.setFormato(torneo.getFormato());
        existente.setEstado(torneo.getEstado());
        return torneoRepository.save(existente);
    }

    public void eliminar(String id) {
        buscar(id);
        if (inscripcionRepository.existsByTorneoId(id)) {
            throw new ConflictException("No se puede eliminar el torneo porque tiene inscripciones registradas");
        }
        if (partidoRepository.existsByTorneoId(id)) {
            throw new ConflictException("No se puede eliminar el torneo porque tiene partidos registrados");
        }
        torneoRepository.deleteById(id);
    }

    private void validarFechas(Torneo torneo) {
        if (torneo.getFechaInicio() != null && torneo.getFechaFin() != null
                && torneo.getFechaFin().isBefore(torneo.getFechaInicio())) {
            throw new BadRequestException("La fecha de fin no puede ser anterior a la fecha de inicio");
        }
    }

    private String normalizar(String valor) {
        return valor == null ? null : valor.trim();
    }
}

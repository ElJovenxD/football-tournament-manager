package com.football.tournament.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.football.tournament.exception.BadRequestException;
import com.football.tournament.exception.ResourceNotFoundException;
import com.football.tournament.model.Partido;
import com.football.tournament.repository.EquipoRepository;
import com.football.tournament.repository.PartidoRepository;
import com.football.tournament.repository.TorneoRepository;

@Service
public class PartidoService {

    private final PartidoRepository partidoRepository;
    private final TorneoRepository torneoRepository;
    private final EquipoRepository equipoRepository;

    public PartidoService(PartidoRepository partidoRepository,
            TorneoRepository torneoRepository,
            EquipoRepository equipoRepository) {
        this.partidoRepository = partidoRepository;
        this.torneoRepository = torneoRepository;
        this.equipoRepository = equipoRepository;
    }

    public List<Partido> listar(String torneoId) {
        if (torneoId != null && !torneoId.isBlank()) {
            return partidoRepository.findByTorneoId(torneoId);
        }
        return partidoRepository.findAll(Sort.by(Sort.Direction.ASC, "fecha"));
    }

    public Partido buscar(String id) {
        return partidoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el partido con id " + id));
    }

    public Partido crear(Partido partido) {
        validar(partido);
        partido.setId(null);
        if (partido.getEstado() == null || partido.getEstado().isBlank()) {
            partido.setEstado("programado");
        }
        return partidoRepository.save(partido);
    }

    public Partido actualizar(String id, Partido partido) {
        Partido existente = buscar(id);
        validar(partido);
        existente.setTorneoId(partido.getTorneoId());
        existente.setEquipoLocalId(partido.getEquipoLocalId());
        existente.setEquipoVisitanteId(partido.getEquipoVisitanteId());
        existente.setFecha(partido.getFecha());
        existente.setGolesLocal(partido.getGolesLocal());
        existente.setGolesVisitante(partido.getGolesVisitante());
        existente.setJornada(partido.getJornada());
        existente.setEstado(partido.getEstado());
        return partidoRepository.save(existente);
    }

    public void eliminar(String id) {
        buscar(id);
        partidoRepository.deleteById(id);
    }

    private void validar(Partido partido) {
        if (!torneoRepository.existsById(partido.getTorneoId())) {
            throw new BadRequestException("El torneo indicado no existe");
        }
        if (!equipoRepository.existsById(partido.getEquipoLocalId())) {
            throw new BadRequestException("El equipo local indicado no existe");
        }
        if (!equipoRepository.existsById(partido.getEquipoVisitanteId())) {
            throw new BadRequestException("El equipo visitante indicado no existe");
        }
        if (partido.getEquipoLocalId().equals(partido.getEquipoVisitanteId())) {
            throw new BadRequestException("El equipo local y el visitante deben ser diferentes");
        }
    }
}

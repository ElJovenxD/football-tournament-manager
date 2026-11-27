package com.football.tournament.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.football.tournament.exception.BadRequestException;
import com.football.tournament.exception.ResourceNotFoundException;
import com.football.tournament.model.Jugador;
import com.football.tournament.repository.EquipoRepository;
import com.football.tournament.repository.JugadorRepository;

@Service
public class JugadorService {

    private final JugadorRepository jugadorRepository;
    private final EquipoRepository equipoRepository;

    public JugadorService(JugadorRepository jugadorRepository, EquipoRepository equipoRepository) {
        this.jugadorRepository = jugadorRepository;
        this.equipoRepository = equipoRepository;
    }

    public List<Jugador> listar(String equipoId) {
        if (equipoId != null && !equipoId.isBlank()) {
            return jugadorRepository.findByEquipoId(equipoId);
        }
        return jugadorRepository.findAll(Sort.by(Sort.Direction.ASC, "nombre"));
    }

    public Jugador buscar(String id) {
        return jugadorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el jugador con id " + id));
    }

    public Jugador crear(Jugador jugador) {
        validarEquipo(jugador.getEquipoId());
        jugador.setId(null);
        jugador.setNombre(normalizar(jugador.getNombre()));
        return jugadorRepository.save(jugador);
    }

    public Jugador actualizar(String id, Jugador jugador) {
        Jugador existente = buscar(id);
        validarEquipo(jugador.getEquipoId());
        existente.setNombre(normalizar(jugador.getNombre()));
        existente.setEdad(jugador.getEdad());
        existente.setPosicion(jugador.getPosicion());
        existente.setNumeroCamiseta(jugador.getNumeroCamiseta());
        existente.setEquipoId(jugador.getEquipoId());
        return jugadorRepository.save(existente);
    }

    public void eliminar(String id) {
        buscar(id);
        jugadorRepository.deleteById(id);
    }

    private void validarEquipo(String equipoId) {
        if (equipoId == null || equipoId.isBlank()) {
            throw new BadRequestException("El equipo es obligatorio");
        }
        if (!equipoRepository.existsById(equipoId)) {
            throw new BadRequestException("El equipo indicado no existe");
        }
    }

    private String normalizar(String valor) {
        return valor == null ? null : valor.trim();
    }
}

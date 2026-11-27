package com.football.tournament.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.football.tournament.exception.ConflictException;
import com.football.tournament.exception.ResourceNotFoundException;
import com.football.tournament.model.Equipo;
import com.football.tournament.repository.EquipoRepository;
import com.football.tournament.repository.InscripcionRepository;
import com.football.tournament.repository.JugadorRepository;
import com.football.tournament.repository.PartidoRepository;

@Service
public class EquipoService {

    private final EquipoRepository equipoRepository;
    private final JugadorRepository jugadorRepository;
    private final InscripcionRepository inscripcionRepository;
    private final PartidoRepository partidoRepository;

    public EquipoService(EquipoRepository equipoRepository,
            JugadorRepository jugadorRepository,
            InscripcionRepository inscripcionRepository,
            PartidoRepository partidoRepository) {
        this.equipoRepository = equipoRepository;
        this.jugadorRepository = jugadorRepository;
        this.inscripcionRepository = inscripcionRepository;
        this.partidoRepository = partidoRepository;
    }

    public List<Equipo> listar() {
        return equipoRepository.findAll(Sort.by(Sort.Direction.ASC, "nombre"));
    }

    public Equipo buscar(String id) {
        return equipoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el equipo con id " + id));
    }

    public Equipo crear(Equipo equipo) {
        String nombre = normalizar(equipo.getNombre());
        if (equipoRepository.existsByNombreIgnoreCase(nombre)) {
            throw new ConflictException("Ya existe un equipo con el nombre " + nombre);
        }
        equipo.setId(null);
        equipo.setNombre(nombre);
        return equipoRepository.save(equipo);
    }

    public Equipo actualizar(String id, Equipo equipo) {
        Equipo existente = buscar(id);
        String nombre = normalizar(equipo.getNombre());
        if (equipoRepository.existsByNombreIgnoreCaseAndIdNot(nombre, id)) {
            throw new ConflictException("Ya existe un equipo con el nombre " + nombre);
        }
        existente.setNombre(nombre);
        existente.setCiudad(equipo.getCiudad());
        existente.setEntrenador(equipo.getEntrenador());
        existente.setFechaFundacion(equipo.getFechaFundacion());
        existente.setEscudo(equipo.getEscudo());
        return equipoRepository.save(existente);
    }

    public void eliminar(String id) {
        buscar(id);
        if (jugadorRepository.existsByEquipoId(id)) {
            throw new ConflictException("No se puede eliminar el equipo porque tiene jugadores registrados");
        }
        if (inscripcionRepository.existsByEquipoId(id)) {
            throw new ConflictException("No se puede eliminar el equipo porque tiene inscripciones registradas");
        }
        if (partidoRepository.existsByEquipoLocalIdOrEquipoVisitanteId(id, id)) {
            throw new ConflictException("No se puede eliminar el equipo porque participa en partidos programados");
        }
        equipoRepository.deleteById(id);
    }

    private String normalizar(String valor) {
        return valor == null ? null : valor.trim();
    }
}

package com.football.tournament.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.football.tournament.model.Inscripcion;

public interface InscripcionRepository extends MongoRepository<Inscripcion, String> {

    List<Inscripcion> findByTorneoId(String torneoId);

    List<Inscripcion> findByEquipoId(String equipoId);

    boolean existsByTorneoId(String torneoId);

    boolean existsByEquipoId(String equipoId);
}

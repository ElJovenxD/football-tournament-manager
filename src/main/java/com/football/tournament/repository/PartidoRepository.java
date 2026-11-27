package com.football.tournament.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.football.tournament.model.Partido;

public interface PartidoRepository extends MongoRepository<Partido, String> {

    List<Partido> findByTorneoId(String torneoId);

    boolean existsByTorneoId(String torneoId);

    boolean existsByEquipoLocalIdOrEquipoVisitanteId(String equipoLocalId, String equipoVisitanteId);
}

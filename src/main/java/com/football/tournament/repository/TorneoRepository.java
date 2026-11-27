package com.football.tournament.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.football.tournament.model.Torneo;

public interface TorneoRepository extends MongoRepository<Torneo, String> {

    boolean existsByNombreIgnoreCase(String nombre);

    boolean existsByNombreIgnoreCaseAndIdNot(String nombre, String id);
}

package com.football.tournament.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.football.tournament.model.Equipo;

public interface EquipoRepository extends MongoRepository<Equipo, String> {

    boolean existsByNombreIgnoreCase(String nombre);

    boolean existsByNombreIgnoreCaseAndIdNot(String nombre, String id);
}

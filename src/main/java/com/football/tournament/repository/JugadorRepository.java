package com.football.tournament.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.football.tournament.model.Jugador;

public interface JugadorRepository extends MongoRepository<Jugador, String> {

    List<Jugador> findByEquipoId(String equipoId);

    boolean existsByEquipoId(String equipoId);
}

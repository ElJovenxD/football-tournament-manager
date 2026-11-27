package com.football.tournament.controller;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final MongoTemplate mongoTemplate;

    public HealthController(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @GetMapping
    public Map<String, Object> estado() {
        Document ping = mongoTemplate.executeCommand("{ ping: 1 }");
        Map<String, Long> colecciones = new LinkedHashMap<>();
        for (String coleccion : mongoTemplate.getCollectionNames()) {
            colecciones.put(coleccion, mongoTemplate.getCollection(coleccion).countDocuments());
        }
        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("status", "UP");
        respuesta.put("database", mongoTemplate.getDb().getName());
        respuesta.put("ping", ping.get("ok"));
        respuesta.put("colecciones", colecciones);
        respuesta.put("checkedAt", Instant.now());
        return respuesta;
    }
}

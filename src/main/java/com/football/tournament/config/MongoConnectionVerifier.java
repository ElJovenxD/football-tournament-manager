package com.football.tournament.config;

import org.bson.Document;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Component;

@Component
public class MongoConnectionVerifier implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(MongoConnectionVerifier.class);

    private final MongoTemplate mongoTemplate;

    public MongoConnectionVerifier(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        try {
            Document ping = mongoTemplate.executeCommand("{ ping: 1 }");
            long equipos = mongoTemplate.getCollection("equipos").countDocuments();
            log.info("Conexión MongoDB Atlas verificada. Base de datos: {}, ping: {}, equipos: {}",
                    mongoTemplate.getDb().getName(), ping.get("ok"), equipos);
        } catch (Exception ex) {
            log.error("No se pudo verificar la conexión real con MongoDB Atlas: {}", ex.getMessage());
        }
    }
}

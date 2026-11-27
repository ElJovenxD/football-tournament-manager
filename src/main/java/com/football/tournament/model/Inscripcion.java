package com.football.tournament.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Document(collection = "inscripciones")
public class Inscripcion {

    @Id
    private String id;

    @Field(targetType = FieldType.OBJECT_ID)
    @NotBlank(message = "El torneo es obligatorio")
    private String torneoId;

    @Field(targetType = FieldType.OBJECT_ID)
    @NotBlank(message = "El equipo es obligatorio")
    private String equipoId;

    private Instant fechaInscripcion;

    @Size(max = 40, message = "El estado no puede superar los 40 caracteres")
    private String estado;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTorneoId() {
        return torneoId;
    }

    public void setTorneoId(String torneoId) {
        this.torneoId = torneoId;
    }

    public String getEquipoId() {
        return equipoId;
    }

    public void setEquipoId(String equipoId) {
        this.equipoId = equipoId;
    }

    public Instant getFechaInscripcion() {
        return fechaInscripcion;
    }

    public void setFechaInscripcion(Instant fechaInscripcion) {
        this.fechaInscripcion = fechaInscripcion;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }
}

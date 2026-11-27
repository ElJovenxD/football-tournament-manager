package com.football.tournament.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Document(collection = "partidos")
public class Partido {

    @Id
    private String id;

    @Field(targetType = FieldType.OBJECT_ID)
    @NotBlank(message = "El torneo es obligatorio")
    private String torneoId;

    @Field(targetType = FieldType.OBJECT_ID)
    @NotBlank(message = "El equipo local es obligatorio")
    private String equipoLocalId;

    @Field(targetType = FieldType.OBJECT_ID)
    @NotBlank(message = "El equipo visitante es obligatorio")
    private String equipoVisitanteId;

    @NotNull(message = "La fecha del partido es obligatoria")
    private Instant fecha;

    @Min(value = 0, message = "Los goles no pueden ser negativos")
    private Integer golesLocal;

    @Min(value = 0, message = "Los goles no pueden ser negativos")
    private Integer golesVisitante;

    @Min(value = 1, message = "La jornada debe ser mayor que cero")
    private Integer jornada;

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

    public String getEquipoLocalId() {
        return equipoLocalId;
    }

    public void setEquipoLocalId(String equipoLocalId) {
        this.equipoLocalId = equipoLocalId;
    }

    public String getEquipoVisitanteId() {
        return equipoVisitanteId;
    }

    public void setEquipoVisitanteId(String equipoVisitanteId) {
        this.equipoVisitanteId = equipoVisitanteId;
    }

    public Instant getFecha() {
        return fecha;
    }

    public void setFecha(Instant fecha) {
        this.fecha = fecha;
    }

    public Integer getGolesLocal() {
        return golesLocal;
    }

    public void setGolesLocal(Integer golesLocal) {
        this.golesLocal = golesLocal;
    }

    public Integer getGolesVisitante() {
        return golesVisitante;
    }

    public void setGolesVisitante(Integer golesVisitante) {
        this.golesVisitante = golesVisitante;
    }

    public Integer getJornada() {
        return jornada;
    }

    public void setJornada(Integer jornada) {
        this.jornada = jornada;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }
}

package com.football.tournament.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Document(collection = "jugadores")
public class Jugador {

    @Id
    private String id;

    @NotBlank(message = "El nombre del jugador es obligatorio")
    @Size(max = 120, message = "El nombre no puede superar los 120 caracteres")
    private String nombre;

    @Min(value = 1, message = "La edad debe ser mayor que cero")
    @Max(value = 100, message = "La edad no puede superar los 100 años")
    private Integer edad;

    @Size(max = 60, message = "La posición no puede superar los 60 caracteres")
    private String posicion;

    @Min(value = 0, message = "El número de camiseta no puede ser negativo")
    @Max(value = 999, message = "El número de camiseta no es válido")
    private Integer numeroCamiseta;

    @Field(targetType = FieldType.OBJECT_ID)
    @NotBlank(message = "El equipo es obligatorio")
    private String equipoId;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public Integer getEdad() {
        return edad;
    }

    public void setEdad(Integer edad) {
        this.edad = edad;
    }

    public String getPosicion() {
        return posicion;
    }

    public void setPosicion(String posicion) {
        this.posicion = posicion;
    }

    public Integer getNumeroCamiseta() {
        return numeroCamiseta;
    }

    public void setNumeroCamiseta(Integer numeroCamiseta) {
        this.numeroCamiseta = numeroCamiseta;
    }

    public String getEquipoId() {
        return equipoId;
    }

    public void setEquipoId(String equipoId) {
        this.equipoId = equipoId;
    }
}

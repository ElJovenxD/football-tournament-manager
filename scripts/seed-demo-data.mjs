#!/usr/bin/env node

const API_URL = (process.env.API_URL || 'http://localhost:8081/api').replace(/\/$/, '')
const AUTH_USERNAME = process.env.APP_AUTH_USERNAME || process.env.API_AUTH_USERNAME
const AUTH_PASSWORD = process.env.APP_AUTH_PASSWORD || process.env.API_AUTH_PASSWORD
const AUTH_HEADER = AUTH_USERNAME && AUTH_PASSWORD
  ? `Basic ${Buffer.from(`${AUTH_USERNAME}:${AUTH_PASSWORD}`).toString('base64')}`
  : null

const TEAM_CRESTS = {
  'León FC': '/escudos/leon-fc.svg',
  'Aguilas UTL': '/escudos/aguilas-utl.svg',
  'Tigres UTL': '/escudos/tigres-utl.svg',
  'Halcones FC': '/escudos/halcones-fc.svg',
  'Lobos FC': '/escudos/lobos-fc.svg',
  'Pumas Universitarios': '/escudos/pumas-universitarios.svg',
  'Rayos FC': '/escudos/rayos-fc.svg',
  'Guerreros FC': '/escudos/guerreros-fc.svg',
}

const FIRST_NAMES = [
  'Alejandro', 'Andrés', 'Ángel', 'Axel', 'Bruno', 'Carlos', 'César', 'Daniel',
  'David', 'Diego', 'Eduardo', 'Emiliano', 'Enrique', 'Fernando', 'Francisco',
  'Gabriel', 'Gael', 'Héctor', 'Iván', 'Javier', 'Jesús', 'Jorge', 'José', 'Juan',
  'Leonardo', 'Luis', 'Manuel', 'Marco', 'Mario', 'Martín', 'Mateo', 'Miguel',
  'Óscar', 'Pablo', 'Raúl', 'Ricardo', 'Roberto', 'Rodrigo', 'Santiago', 'Sergio',
  'Tomás', 'Ulises', 'Víctor', 'Yael',
]

const LAST_NAMES = [
  'Aguilar', 'Alvarado', 'Álvarez', 'Bautista', 'Cabrera', 'Cárdenas', 'Carrillo',
  'Castañeda', 'Castillo', 'Cervantes', 'Contreras', 'Cruz', 'Delgado', 'Domínguez',
  'Escobar', 'Estrada', 'Flores', 'Fuentes', 'García', 'Gómez', 'González', 'Guerrero',
  'Guzmán', 'Hernández', 'Jiménez', 'Lara', 'López', 'Luna', 'Maldonado', 'Márquez',
  'Martínez', 'Medina', 'Mendoza', 'Molina', 'Morales', 'Navarro', 'Núñez', 'Ortiz',
  'Pacheco', 'Padilla', 'Peña', 'Pérez', 'Ramírez', 'Ramos', 'Reyes', 'Ríos', 'Rivera',
  'Robles', 'Rodríguez', 'Rojas', 'Romero', 'Rosales', 'Ruiz', 'Salazar', 'Sánchez',
  'Santos', 'Silva', 'Soto', 'Suárez', 'Torres', 'Trejo', 'Valdez', 'Vargas',
  'Vázquez', 'Vega', 'Velázquez', 'Vera', 'Zamora',
]

const LINEUP = [
  { number: 1, position: 'Portero' },
  { number: 2, position: 'Defensa' },
  { number: 3, position: 'Defensa' },
  { number: 4, position: 'Defensa' },
  { number: 5, position: 'Defensa' },
  { number: 6, position: 'Mediocampista' },
  { number: 7, position: 'Mediocampista' },
  { number: 8, position: 'Mediocampista' },
  { number: 10, position: 'Mediocampista' },
  { number: 9, position: 'Delantero' },
  { number: 11, position: 'Delantero' },
]

const EXISTING_PLAYERS = {
  'Aguilas UTL': {
    1: { nombre: 'Luis Hernandez', edad: 22 },
    9: { nombre: 'Jose Martinez', edad: 21 },
  },
}

const TEAM_ORDER = [
  'León FC',
  'Tigres UTL',
  'Guerreros FC',
  'Pumas Universitarios',
  'Rayos FC',
  'Lobos FC',
  'Halcones FC',
  'Aguilas UTL',
]

const ROUNDS = [
  { jornada: 1, date: '2026-11-22', times: ['16:00', '18:00', '20:00', '22:00'] },
  { jornada: 2, date: '2026-11-29', times: ['16:00', '18:00', '20:00', '22:00'] },
  { jornada: 3, date: '2026-12-06', times: ['16:00', '18:00', '20:00', '22:00'] },
  { jornada: 4, date: '2026-12-09', times: ['16:00', '18:00', '20:00', '22:00'] },
  { jornada: 5, date: '2026-12-13', times: ['16:00', '18:00', '20:00', '22:00'] },
  { jornada: 6, date: '2026-12-16', times: ['16:00', '18:00', '20:00', '22:00'] },
  { jornada: 7, date: '2026-12-20', times: ['16:00', '18:00', '20:00', '22:00'] },
]

async function request(path, { method = 'GET', body } = {}) {
  let response
  try {
    const headers = {}
    if (body) headers['Content-Type'] = 'application/json'
    if (AUTH_HEADER) headers.Authorization = AUTH_HEADER

    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch (error) {
    throw new Error(`No se pudo conectar con ${API_URL}. Inicia el backend con ./run-backend.sh. ${error.message}`)
  }

  if (response.status === 204) return null

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    const message = typeof data === 'object' && data?.message ? data.message : JSON.stringify(data)
    throw new Error(`${method} ${path} respondió ${response.status}: ${message}`)
  }

  return data
}

function pairKey(a, b) {
  return [a, b].sort().join('|')
}

function makeName(teamIndex, slotIndex, usedNames) {
  let attempt = 0
  while (attempt < 1000) {
    const first = FIRST_NAMES[(teamIndex * 13 + slotIndex * 7 + attempt * 3) % FIRST_NAMES.length]
    const last = LAST_NAMES[(teamIndex * 17 + slotIndex * 5 + attempt * 11) % LAST_NAMES.length]
    const name = `${first} ${last}`
    if (!usedNames.has(name)) {
      usedNames.add(name)
      return name
    }
    attempt += 1
  }
  throw new Error('No se pudo generar un nombre único')
}

function buildRoundRobin(teamsByName) {
  const order = TEAM_ORDER.map((name) => {
    const team = teamsByName.get(name)
    if (!team) throw new Error(`No existe el equipo esperado: ${name}`)
    return team
  })

  const matches = []
  let rotation = [...order]

  for (const round of ROUNDS) {
    for (let index = 0; index < 4; index += 1) {
      const local = rotation[index]
      const visitante = rotation[rotation.length - 1 - index]
      matches.push({
        torneoId: null,
        equipoLocalId: local.id,
        equipoVisitanteId: visitante.id,
        fecha: `${round.date}T${round.times[index]}:00Z`,
        golesLocal: null,
        golesVisitante: null,
        jornada: round.jornada,
        estado: 'programado',
      })
    }

    rotation = [rotation[0], rotation[rotation.length - 1], ...rotation.slice(1, rotation.length - 1)]
  }

  return matches
}

async function main() {
  console.log(`Usando API: ${API_URL}`)

  const [torneos, equipos, jugadores, inscripciones, partidos] = await Promise.all([
    request('/torneos'),
    request('/equipos'),
    request('/jugadores'),
    request('/inscripciones'),
    request('/partidos'),
  ])

  const torneo = torneos.find((item) => item.nombre === 'Liga Universitaria 2026') || torneos[0]
  if (!torneo) throw new Error('No hay torneos disponibles para inscribir equipos')

  const equiposPorNombre = new Map(equipos.map((equipo) => [equipo.nombre, equipo]))

  console.log('\n1. Actualizando escudos')
  let escudosActualizados = 0
  for (const equipo of equipos) {
    const escudo = TEAM_CRESTS[equipo.nombre]
    if (!escudo) {
      console.warn(`   Sin escudo configurado para ${equipo.nombre}`)
      continue
    }
    if (equipo.escudo === escudo) continue

    const { id, ...payload } = equipo
    await request(`/equipos/${id}`, { method: 'PUT', body: { ...payload, escudo } })
    escudosActualizados += 1
    console.log(`   ${equipo.nombre} -> ${escudo}`)
  }
  console.log(`   Escudos actualizados: ${escudosActualizados}`)

  console.log('\n2. Limpiando inscripciones duplicadas')
  const inscripcionesDelTorneo = inscripciones
    .filter((inscripcion) => inscripcion.torneoId === torneo.id)
    .sort((a, b) => String(a.id).localeCompare(String(b.id)))
  const inscripcionPorEquipo = new Map()
  let duplicadosEliminados = 0

  for (const inscripcion of inscripcionesDelTorneo) {
    if (inscripcionPorEquipo.has(inscripcion.equipoId)) {
      await request(`/inscripciones/${inscripcion.id}`, { method: 'DELETE' })
      duplicadosEliminados += 1
      console.log(`   Duplicado eliminado: ${inscripcion.id}`)
    } else {
      inscripcionPorEquipo.set(inscripcion.equipoId, inscripcion)
    }
  }
  console.log(`   Duplicados eliminados: ${duplicadosEliminados}`)

  console.log('\n3. Inscribiendo equipos faltantes')
  let inscripcionesCreadas = 0
  for (const equipo of equipos) {
    if (inscripcionPorEquipo.has(equipo.id)) continue
    await request('/inscripciones', {
      method: 'POST',
      body: {
        torneoId: torneo.id,
        equipoId: equipo.id,
        fechaInscripcion: '2026-11-15T00:00:00Z',
        estado: 'aceptada',
      },
    })
    inscripcionesCreadas += 1
    console.log(`   Inscrito: ${equipo.nombre}`)
  }
  console.log(`   Inscripciones creadas: ${inscripcionesCreadas}`)

  console.log('\n4. Completando plantillas')
  const usedNames = new Set(jugadores.map((jugador) => jugador.nombre))
  let jugadoresCreados = 0

  for (const [teamIndex, equipo] of equipos.entries()) {
    const existentes = jugadores.filter((jugador) => jugador.equipoId === equipo.id)
    const numerosExistentes = new Set(existentes.map((jugador) => jugador.numeroCamiseta))
    const overrides = EXISTING_PLAYERS[equipo.nombre] || {}
    let creadosEquipo = 0

    for (const [slotIndex, slot] of LINEUP.entries()) {
      if (numerosExistentes.has(slot.number)) continue

      const override = overrides[slot.number]
      const nombre = override?.nombre || makeName(teamIndex, slotIndex, usedNames)
      const edad = override?.edad ?? 18 + ((teamIndex * 3 + slotIndex * 2) % 10)

      await request('/jugadores', {
        method: 'POST',
        body: {
          nombre,
          edad,
          posicion: slot.position,
          numeroCamiseta: slot.number,
          equipoId: equipo.id,
        },
      })
      jugadoresCreados += 1
      creadosEquipo += 1
    }

    console.log(`   ${equipo.nombre}: ${creadosEquipo} nuevos, ${existentes.length + creadosEquipo} en total`)
  }
  console.log(`   Jugadores creados: ${jugadoresCreados}`)

  console.log('\n5. Generando calendario de liga')
  const partidosGenerados = buildRoundRobin(equiposPorNombre)
  const partidosExistentes = new Set(partidos.map((partido) => pairKey(partido.equipoLocalId, partido.equipoVisitanteId)))
  let partidosCreados = 0

  for (const partido of partidosGenerados) {
    const key = pairKey(partido.equipoLocalId, partido.equipoVisitanteId)
    if (partidosExistentes.has(key)) continue

    await request('/partidos', {
      method: 'POST',
      body: { ...partido, torneoId: torneo.id },
    })
    partidosExistentes.add(key)
    partidosCreados += 1
  }
  console.log(`   Partidos creados: ${partidosCreados}`)

  const [equiposFinales, jugadoresFinales, inscripcionesFinales, partidosFinales] = await Promise.all([
    request('/equipos'),
    request('/jugadores'),
    request('/inscripciones'),
    request('/partidos'),
  ])

  const porEquipo = new Map()
  for (const jugador of jugadoresFinales) {
    porEquipo.set(jugador.equipoId, (porEquipo.get(jugador.equipoId) || 0) + 1)
  }

  const equiposSinEscudo = equiposFinales.filter((equipo) => !equipo.escudo)
  const equiposConPlantillaIncompleta = equiposFinales.filter((equipo) => (porEquipo.get(equipo.id) || 0) < 11)
  const inscripcionesDelTorneoFinal = inscripcionesFinales.filter((inscripcion) => inscripcion.torneoId === torneo.id)
  const equiposInscritos = new Set(inscripcionesDelTorneoFinal.map((inscripcion) => inscripcion.equipoId))
  const partidosDelTorneoFinal = partidosFinales.filter((partido) => partido.torneoId === torneo.id)

  console.log('\nResumen final')
  console.log(`   Equipos: ${equiposFinales.length}`)
  console.log(`   Equipos con escudo: ${equiposFinales.length - equiposSinEscudo.length}/${equiposFinales.length}`)
  console.log(`   Jugadores: ${jugadoresFinales.length}`)
  console.log(`   Equipos con plantilla completa (>=11): ${equiposFinales.length - equiposConPlantillaIncompleta.length}/${equiposFinales.length}`)
  console.log(`   Inscripciones del torneo: ${inscripcionesDelTorneoFinal.length}`)
  console.log(`   Equipos inscritos: ${equiposInscritos.size}/${equiposFinales.length}`)
  console.log(`   Partidos del torneo: ${partidosDelTorneoFinal.length}`)

  if (equiposSinEscudo.length || equiposConPlantillaIncompleta.length || equiposInscritos.size !== equiposFinales.length || partidosDelTorneoFinal.length !== 28) {
    process.exitCode = 1
    console.log('\nLa verificación encontró diferencias. Revisa los conteos anteriores.')
  } else {
    console.log('\nDatos de demostración cargados y verificados correctamente.')
  }
}

main().catch((error) => {
  console.error(`\nError: ${error.message}`)
  process.exit(1)
})

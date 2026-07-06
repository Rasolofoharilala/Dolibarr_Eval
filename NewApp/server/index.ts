// Serveur API REST minimal (module `http` natif Node — aucune dépendance).
//
// Expose le CRUD des jours fériés sur SQLite (better-sqlite3). Le front Vue,
// qui tourne dans le navigateur, ne peut pas ouvrir SQLite directement : il
// passe par cette API.
import { createServer } from 'node:http'

import { createTables } from '../src/db/schema'
import { runMigrations } from '../src/db/migrations'
import {
  getAllJoursFeries,
  getJoursFeriesByMoisAnnee,
  createJourFerie,
  updateJourFerie,
  deleteJourFerie,
  resetDatabase,
  type JourFerieInput,
} from '../src/db/gateway'

const PORT = Number(process.env.PORT ?? 3001)

// Prépare la base au démarrage.
createTables()
runMigrations()

function sendJson(res: import('node:http').ServerResponse, status: number, body: unknown) {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json',
    // CORS : le front (localhost:5173) appelle une autre origine (localhost:3001).
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(payload)
}

function readBody(req: import('node:http').IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => (data += chunk))
    req.on('end', () => {
      if (!data) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(data))
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

function parseInput(body: unknown): JourFerieInput {
  const b = (body ?? {}) as Record<string, unknown>
  // `date` est la référence ; à défaut on retombe sur dateDebut (compat).
  const date = String(b.date ?? b.dateDebut ?? '')
  return {
    libelle: String(b.libelle ?? ''),
    date,
    dateDebut: b.dateDebut !== undefined ? String(b.dateDebut) : date,
    dateFin: b.dateFin !== undefined ? String(b.dateFin) : date,
  }
}

const server = createServer(async (req, res) => {
  const method = req.method ?? 'GET'
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`)
  const segments = url.pathname.split('/').filter(Boolean) // ex: ['jours-feries', '3']

  // Pré-vol CORS.
  if (method === 'OPTIONS') {
    sendJson(res, 204, {})
    return
  }

  try {
    // POST /reinitialisation → vide toutes les tables gérées par l'app.
    if (segments[0] === 'reinitialisation') {
      if (method !== 'POST') {
        sendJson(res, 405, { error: 'Méthode non autorisée' })
        return
      }
      sendJson(res, 200, resetDatabase())
      return
    }

    if (segments[0] !== 'jours-feries') {
      sendJson(res, 404, { error: 'Route inconnue' })
      return
    }

    const id = segments[1] ? Number(segments[1]) : null

    // GET /jours-feries  — optionnellement filtré par ?mois=MM&annee=YYYY.
    if (method === 'GET' && id === null) {
      const mois = url.searchParams.get('mois')
      const annee = url.searchParams.get('annee')
      if (mois && annee) {
        // strftime attend un mois sur 2 chiffres ('01'..'12').
        sendJson(res, 200, getJoursFeriesByMoisAnnee(mois.padStart(2, '0'), annee))
        return
      }
      sendJson(res, 200, getAllJoursFeries())
      return
    }

    // POST /jours-feries
    if (method === 'POST' && id === null) {
      const input = parseInput(await readBody(req))
      if (!input.libelle || !input.date) {
        sendJson(res, 400, { error: 'libelle et date sont requis' })
        return
      }
      sendJson(res, 201, createJourFerie(input))
      return
    }

    // PUT /jours-feries/:id
    if (method === 'PUT' && id !== null) {
      const input = parseInput(await readBody(req))
      const updated = updateJourFerie(id, input)
      if (!updated) {
        sendJson(res, 404, { error: 'Jour férié introuvable' })
        return
      }
      sendJson(res, 200, updated)
      return
    }

    // DELETE /jours-feries/:id
    if (method === 'DELETE' && id !== null) {
      const ok = deleteJourFerie(id)
      if (!ok) {
        sendJson(res, 404, { error: 'Jour férié introuvable' })
        return
      }
      sendJson(res, 204, {})
      return
    }

    sendJson(res, 405, { error: 'Méthode non autorisée' })
  } catch (err) {
    console.error(err)
    sendJson(res, 500, { error: 'Erreur serveur' })
  }
})

server.listen(PORT, () => {
  console.log(`API jours fériés sur http://localhost:${PORT}`)
})

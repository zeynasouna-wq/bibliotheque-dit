require('dotenv').config()  // charge les variables du fichier .env

const express = require('express')
const mysql = require('mysql2')
const cors = require('cors')

const app = express()
app.use(cors())
app.use(express.json())

// Connexion à MySQL avec les variables .env
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
})

// Vérification connexion
db.connect((err) => {
  if (err) {
    console.log('Erreur connexion MySQL:', err)
  } else {
    console.log('Connecté à MySQL ✅')
  }
})

// ---- LES ROUTES ----

// GET → Lister tous les emprunts
app.get('/emprunts', (req, res) => {
  const sql = `
    SELECT e.*, l.titre, u.nom 
    FROM emprunts e
    JOIN livres l ON e.livre_id = l.id
    JOIN utilisateurs u ON e.utilisateur_id = u.id
  `
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json(results)
  })
})

// GET → Historique des emprunts d'un utilisateur
app.get('/emprunts/utilisateur/:id', (req, res) => {
  const sql = `
    SELECT e.*, l.titre 
    FROM emprunts e
    JOIN livres l ON e.livre_id = l.id
    WHERE e.utilisateur_id = ?
  `
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json(results)
  })
})

// GET → Détecter les retards
app.get('/emprunts/retards', (req, res) => {
  const sql = `
    SELECT e.*, l.titre, u.nom 
    FROM emprunts e
    JOIN livres l ON e.livre_id = l.id
    JOIN utilisateurs u ON e.utilisateur_id = u.id
    WHERE e.date_retour_effective IS NULL 
    AND e.date_retour_prevue < CURDATE()
  `
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json(results)
  })
})

// POST → Emprunter un livre
app.post('/emprunts', (req, res) => {
  const { livre_id, utilisateur_id, date_retour_prevue } = req.body
  const date_emprunt = new Date().toISOString().split('T')[0] // date d'aujourd'hui
  const sql = 'INSERT INTO emprunts (livre_id, utilisateur_id, date_emprunt, date_retour_prevue) VALUES (?, ?, ?, ?)'
  db.query(sql, [livre_id, utilisateur_id, date_emprunt, date_retour_prevue], (err, result) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json({ message: 'Livre emprunté ✅', id: result.insertId })
  })
})

// PUT → Retourner un livre
app.put('/emprunts/:id/retour', (req, res) => {
  const date_retour = new Date().toISOString().split('T')[0] // date d'aujourd'hui
  const sql = 'UPDATE emprunts SET date_retour_effective=? WHERE id=?'
  db.query(sql, [date_retour, req.params.id], (err) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json({ message: 'Livre retourné ✅' })
  })
})

// On démarre le serveur sur le port 3003
app.listen(3003, () => {
  console.log('Service Emprunts démarré sur http://localhost:3003 🚀')
})
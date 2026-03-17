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

// GET → Lister tous les utilisateurs
app.get('/utilisateurs', (req, res) => {
  db.query('SELECT * FROM utilisateurs', (err, results) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json(results)
  })
})

// GET → Consulter un profil utilisateur
app.get('/utilisateurs/:id', (req, res) => {
  db.query('SELECT * FROM utilisateurs WHERE id=?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ erreur: err.message })
    if (results.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' })
    res.json(results[0])
  })
})

// POST → Créer un utilisateur
app.post('/utilisateurs', (req, res) => {
  const { nom, email, type } = req.body
  const sql = 'INSERT INTO utilisateurs (nom, email, type) VALUES (?, ?, ?)'
  db.query(sql, [nom, email, type], (err, result) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json({ message: 'Utilisateur créé ✅', id: result.insertId })
  })
})

// DELETE → Supprimer un utilisateur
app.delete('/utilisateurs/:id', (req, res) => {
  db.query('DELETE FROM utilisateurs WHERE id=?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json({ message: 'Utilisateur supprimé ✅' })
  })
})

// On démarre le serveur sur le port 3002
app.listen(3002, () => {
  console.log('Service Utilisateurs démarré sur http://localhost:3002 🚀')
})
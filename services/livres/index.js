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

// On vérifie la connexion
db.connect((err) => {
  if (err) {
    console.log('Erreur connexion MySQL:', err)
  } else {
    console.log('Connecté à MySQL ✅')
  }
})

// ---- LES ROUTES (les actions possibles) ----

// GET → Lister tous les livres
app.get('/livres', (req, res) => {
  db.query('SELECT * FROM livres', (err, results) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json(results)  // renvoie la liste des livres
  })
})

// GET → Rechercher un livre par titre, auteur ou ISBN
app.get('/livres/recherche', (req, res) => {
  const { q } = req.query  // récupère le mot recherché
  const sql = 'SELECT * FROM livres WHERE titre LIKE ? OR auteur LIKE ? OR isbn LIKE ?'
  db.query(sql, [`%${q}%`, `%${q}%`, `%${q}%`], (err, results) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json(results)
  })
})

// POST → Ajouter un livre
app.post('/livres', (req, res) => {
  const { titre, auteur, isbn, quantite } = req.body  // récupère les données envoyées
  const sql = 'INSERT INTO livres (titre, auteur, isbn, quantite) VALUES (?, ?, ?, ?)'
  db.query(sql, [titre, auteur, isbn, quantite], (err, result) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json({ message: 'Livre ajouté ✅', id: result.insertId })
  })
})

// PUT → Modifier un livre
app.put('/livres/:id', (req, res) => {
  const { titre, auteur, isbn, quantite } = req.body
  const sql = 'UPDATE livres SET titre=?, auteur=?, isbn=?, quantite=? WHERE id=?'
  db.query(sql, [titre, auteur, isbn, quantite, req.params.id], (err) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json({ message: 'Livre modifié ✅' })
  })
})

// DELETE → Supprimer un livre
app.delete('/livres/:id', (req, res) => {
  db.query('DELETE FROM livres WHERE id=?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ erreur: err.message })
    res.json({ message: 'Livre supprimé ✅' })
  })
})

// On démarre le serveur sur le port 3001
app.listen(3001, () => {
  console.log('Service Livres démarré sur http://localhost:3001 🚀')
})
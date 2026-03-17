// On importe les outils qu'on a installés
const express = require('express')  // pour créer l'API
const mysql = require('mysql2')     // pour parler à MySQL
const cors = require('cors')        // pour éviter les erreurs frontend

// On crée l'application
const app = express()
app.use(cors())           // active cors
app.use(express.json())   // permet de lire les données JSON envoyées

// On se connecte à MySQL
const db = mysql.createConnection({
  host: 'localhost',      // adresse du serveur MySQL
  user: 'root',           // nom d'utilisateur MySQL
  password: 'Kakashihatake1502170@',           // ton mot de passe MySQL
  database: 'bibliotheque' // nom de la base de données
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
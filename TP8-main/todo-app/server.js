const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware CORS
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Connexion à MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/todoApp', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('Connecté à la base de données MongoDB'))
.catch((err) => console.log('Erreur de connexion à MongoDB:', err));

// Import du modèle Task
const Task = require('./models/Task');

// Routes pour les tâches

// Récupérer toutes les tâches
app.get('/tasks', async (req, res) => {
    try {
        const tasks = await Task.find().sort({ createdAt: -1 });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération des tâches', error: error.message });
    }
});

// Ajouter une nouvelle tâche
app.post('/tasks', async (req, res) => {
    try {
        const { title } = req.body;
        
        if (!title) {
            return res.status(400).json({ message: 'Le titre de la tâche est requis' });
        }

        const newTask = new Task({ title });
        const savedTask = await newTask.save();
        
        res.status(201).json(savedTask);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de l\'ajout de la tâche', error: error.message });
    }
});

// SUPPRIMER une tâche - CETTE ROUTE MANQUAIT
app.delete('/tasks/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'ID de tâche invalide' });
        }

        const deletedTask = await Task.findByIdAndDelete(id);
        
        if (!deletedTask) {
            return res.status(404).json({ message: 'Tâche non trouvée' });
        }

        res.json({ message: 'Tâche supprimée avec succès', deletedTask });
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la suppression de la tâche', error: error.message });
    }
});

// METTRE À JOUR une tâche (checkbox) - CETTE ROUTE MANQUAIT
app.patch('/tasks/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { completed } = req.body;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'ID de tâche invalide' });
        }

        const updatedTask = await Task.findByIdAndUpdate(
            id, 
            { completed }, 
            { new: true }
        );
        
        if (!updatedTask) {
            return res.status(404).json({ message: 'Tâche non trouvée' });
        }

        res.json(updatedTask);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la mise à jour de la tâche', error: error.message });
    }
});

// Route de test
app.get('/test', (req, res) => {
    res.json({ message: 'Backend fonctionne !', timestamp: new Date() });
});

// Démarrer le serveur
app.listen(port, () => {
    console.log(`Serveur backend en cours d'exécution sur le port ${port}`);
});
const express = require('express');
const cors = require('cors');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ============================================
// "BASE DE DATOS" EN MEMORIA
// (Los datos se reinician si el servidor se
//  reinicia, pero para proyecto académico
//  es suficiente)
// ============================================
let favoritos = [];
let idCounter = 1;

// ============================================
// ENDPOINTS
// ============================================

// RUTA RAÍZ - Para verificar que la API funciona
app.get('/', (req, res) => {
    res.json({
        mensaje: "Bienvenido a CineSearch API",
        version: "1.0.0",
        endpoints: {
            "GET /api/favoritos/:usuarioId": "Obtener favoritos de un usuario",
            "POST /api/favoritos": "Agregar un favorito",
            "PUT /api/favoritos/:id": "Actualizar reseña/calificación",
            "DELETE /api/favoritos/:id": "Eliminar un favorito"
        }
    });
});

// GET - Obtener todos los favoritos de un usuario
app.get('/api/favoritos/:usuarioId', (req, res) => {
    const { usuarioId } = req.params;
    const resultado = favoritos.filter(f => f.usuario_id === usuarioId);

    res.json({
        success: true,
        cantidad: resultado.length,
        data: resultado
    });
});

// GET - Obtener un favorito específico por su ID
app.get('/api/favorito/:id', (req, res) => {
    const { id } = req.params;
    const fav = favoritos.find(f => f.id === parseInt(id));

    if (!fav) {
        return res.status(404).json({
            success: false,
            mensaje: "Favorito no encontrado"
        });
    }

    res.json({ success: true, data: fav });
});

// POST - Agregar una película a favoritos
app.post('/api/favoritos', (req, res) => {
    const { usuario_id, pelicula_id, titulo, poster_url, resena, calificacion } = req.body;

    // Validar campos obligatorios
    if (!usuario_id || !pelicula_id || !titulo) {
        return res.status(400).json({
            success: false,
            mensaje: "Campos obligatorios: usuario_id, pelicula_id, titulo"
        });
    }

    // Verificar que no esté duplicado
    const existe = favoritos.find(
        f => f.usuario_id === usuario_id && f.pelicula_id === pelicula_id
    );
    if (existe) {
        return res.status(409).json({
            success: false,
            mensaje: "Esta película ya está en tus favoritos"
        });
    }

    // Validar calificación (1-5)
    let calif = parseInt(calificacion) || 0;
    if (calif < 0) calif = 0;
    if (calif > 5) calif = 5;

    const nuevoFavorito = {
        id: idCounter++,
        usuario_id,
        pelicula_id,
        titulo,
        poster_url: poster_url || "",
        resena: resena || "",
        calificacion: calif,
        fecha_creado: new Date().toISOString()
    };

    favoritos.push(nuevoFavorito);

    res.status(201).json({
        success: true,
        mensaje: "Película agregada a favoritos",
        data: nuevoFavorito
    });
});

// PUT - Actualizar reseña y/o calificación
app.put('/api/favoritos/:id', (req, res) => {
    const { id } = req.params;
    const { resena, calificacion } = req.body;

    const fav = favoritos.find(f => f.id === parseInt(id));

    if (!fav) {
        return res.status(404).json({
            success: false,
            mensaje: "Favorito no encontrado"
        });
    }

    // Actualizar solo los campos enviados
    if (resena !== undefined) fav.resena = resena;
    if (calificacion !== undefined) {
        let calif = parseInt(calificacion);
        if (calif >= 0 && calif <= 5) {
            fav.calificacion = calif;
        }
    }

    fav.fecha_actualizado = new Date().toISOString();

    res.json({
        success: true,
        mensaje: "Favorito actualizado",
        data: fav
    });
});

// DELETE - Eliminar un favorito
app.delete('/api/favoritos/:id', (req, res) => {
    const { id } = req.params;
    const index = favoritos.findIndex(f => f.id === parseInt(id));

    if (index === -1) {
        return res.status(404).json({
            success: false,
            mensaje: "Favorito no encontrado"
        });
    }

    const eliminado = favoritos.splice(index, 1)[0];

    res.json({
        success: true,
        mensaje: "Favorito eliminado",
        data: eliminado
    });
});

// ============================================
// INICIAR SERVIDOR
// ============================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`=================================`);
    console.log(`CineSearch API corriendo`);
    console.log(`Puerto: ${PORT}`);
    console.log(`=================================`);
});
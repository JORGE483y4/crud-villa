require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");
const path = require("path");

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// 🔐 Conexión a Supabase PostgreSQL
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));


// 🔹 OBTENER PRODUCTOS
app.get("/productos", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM productos");
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 🔹 AGREGAR PRODUCTO
app.post("/productos", async (req, res) => {
    try {
        const { nombre } = req.body;

        await pool.query(
            "INSERT INTO productos (nombre) VALUES ($1)",
            [nombre]
        );

        res.json({ message: "Producto agregado" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 🔹 EDITAR PRODUCTO
app.put("/productos/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre } = req.body;

        await pool.query(
            "UPDATE productos SET nombre = $1 WHERE id = $2",
            [nombre, id]
        );

        res.json({ message: "Producto actualizado" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 🔹 ELIMINAR PRODUCTO
app.delete("/productos/:id", async (req, res) => {
    try {
        const { id } = req.params;

        await pool.query(
            "DELETE FROM productos WHERE id = $1",
            [id]
        );

        res.json({ message: "Producto eliminado" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});

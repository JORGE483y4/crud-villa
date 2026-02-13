require("dotenv").config(); // 👈 ESTO FALTABA

const express = require("express");
const { Pool } = require("pg");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// 🔐 Conexión a Supabase
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

// 🔥 Verificar conexión
pool.connect()
  .then(() => console.log("🔥 Conectado a Supabase"))
  .catch(err => console.error("❌ Error de conexión:", err));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// 🔹 OBTENER
app.get("/productos", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM productos");
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

// 🔹 AGREGAR
app.post("/productos", async (req, res) => {
    try {
        console.log("Body recibido:", req.body); // 👈 Debug

        const { nombre } = req.body;

        const result = await pool.query(
            "INSERT INTO productos (nombre) VALUES ($1) RETURNING *",
            [nombre]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error("Error insertando:", error);
        res.status(500).json({ error: error.message });
    }
});

// 🔹 EDITAR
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
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

// 🔹 ELIMINAR
app.delete("/productos/:id", async (req, res) => {
    try {
        const { id } = req.params;

        await pool.query(
            "DELETE FROM productos WHERE id = $1",
            [id]
        );

        res.json({ message: "Producto eliminado" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});

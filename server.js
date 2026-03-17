const express = require("express");
const pool = require("./db");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static("public"));

app.get("/api", async (req, res) => {
    try {

        const { filtro, id, orden, rut } = req.query;


        if (filtro === "productos") {

           
            if (id) {
                const q = {
                    text: "SELECT * FROM productos WHERE id_producto = $1",
                    values: [id]
                };
                const { rows } = await pool.query(q);
                return res.json(rows);
            }

            
            if (orden) {
                const q = {
                    text: `
                        SELECT p.*, lp.cantidad
                        FROM lista_productos lp
                        JOIN productos p ON p.id_producto = lp.id_producto
                        WHERE lp.id_orden = $1
                    `,
                    values: [orden]
                };
                const { rows } = await pool.query(q);
                return res.json(rows);
            }

            
            const { rows } = await pool.query("SELECT * FROM productos");
            return res.json(rows);
        }

       
        if (filtro === "ordenes") {
            const q = {
                text: "SELECT * FROM ordenes WHERE rut = $1",
                values: [rut]
            };
            const { rows } = await pool.query(q);
            return res.json(rows);
        }

        
        if (filtro === "clientes") {

            
            if (rut) {
                const q = {
                    text: "SELECT * FROM clientes WHERE rut = $1",
                    values: [rut]
                };
                const { rows } = await pool.query(q);
                return res.json(rows);
            }

            
            const { rows } = await pool.query("SELECT * FROM clientes");
            return res.json(rows);
        }

       
        if (filtro === "direcciones") {
            const q = {
                text: "SELECT * FROM direcciones WHERE rut = $1",
                values: [rut]
            };
            const { rows } = await pool.query(q);
            return res.json(rows);
        }

        
        if (filtro === "despachos") {
            const q = {
                text: "SELECT * FROM despachos WHERE id_orden = $1",
                values: [orden]
            };
            const { rows } = await pool.query(q);
            return res.json(rows);
        }

        res.status(400).json({ error: "Filtro no válido" });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post("/orden", async (req, res) => {

    const { rut, direccion, productos } = req.body;
    const client = await pool.connect();

    try {

        await client.query("BEGIN");

       
        const orden = await client.query({
            text: "INSERT INTO ordenes(rut) VALUES($1) RETURNING *",
            values: [rut]
        });

        const idOrden = orden.rows[0].id_orden;

       
        await client.query({
            text: `
                INSERT INTO despachos(id_orden,id_direccion,estado)
                VALUES($1,$2,'pendiente')
            `,
            values: [idOrden, direccion]
        });

        
        for (let p of productos) {

            const stockDB = await client.query({
                text: "SELECT stock FROM productos WHERE id_producto = $1",
                values: [p.id_producto]
            });

            const stock = stockDB.rows[0].stock;

            if (stock - p.cantidad < 0) {
                throw new Error(`Stock insuficiente para producto ${p.id_producto}`);
            }

            await client.query({
                text: `
                    INSERT INTO lista_productos(id_orden,id_producto,cantidad)
                    VALUES($1,$2,$3)
                `,
                values: [idOrden, p.id_producto, p.cantidad]
            });

            await client.query({
                text: `
                    UPDATE productos
                    SET stock = stock - $1
                    WHERE id_producto = $2
                `,
                values: [p.cantidad, p.id_producto]
            });
        }

        await client.query("COMMIT");

        res.status(201).json({
            ok: true,
            mensaje: "Orden creada correctamente",
            orden: idOrden
        });

    } catch (error) {

        await client.query("ROLLBACK");

        res.status(409).json({
            ok: false,
            mensaje: error.message
        });

    } finally {
        client.release();
    }
});

app.listen(3000, () => {
console.log("Servidor corriendo en puerto 3000");
});
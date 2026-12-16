const express = require('express');
const router = express.Router();
const pool = require('../db/db')
const MESSAGES = require('../constants/messages');

router.get('/arrivi/modello', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT  m.*,
                c.nome_categoria,
                s.nome_sottocategoria
                    FROM modello m
                    INNER JOIN categoria c
                    ON m.id_categoria = c.id
                    INNER JOIN sottocategoria s
                    ON m.id_sottocategoria = s.id
                    ORDER BY c.nome_categoria, m.nome_modello`)

        res.json(result.rows)
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
})

router.post('/arrivi', async (req, res) => {
    const arrival = req.body;
    try {
        const result = await pool
            .query(`INSERT INTO ARRIVAL(
                    id_modello,
                    data_creation,
                    quantita,
                    fornitore)   
                    VALUES ($1, $2, $3, $4) RETURNING *`, [arrival.id_modello, arrival.data_creation,
            arrival.quantita, arrival.fornitore])

        res.json(result.rows[0])
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
})

router.post('/arrivi/articolo/:q', async (req, res) => {
    const quantita = req.params.q
    const articolo = req.body;
    try {
        const result = await pool.query(
            `INSERT INTO ARTICOLO(id_arrivo,stato)
                SELECT $1,'DA_INVENTARIARE'
                FROM generate_series(1,$2::integer) RETURNING *`, [
            articolo.id_arrivo, quantita])

        res.json(result.rows)
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

module.exports = router;
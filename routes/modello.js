const express = require('express');
const router = express.Router();
const pool = require('../db/db')
const MESSAGES = require('../constants/messages');

router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM modello'
        )
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
})

router.get('/filter/:id_categ/:id_sottocateg', async (req, res) => {
    id_categ = req.params.id_categ
    id_sottocateg = req.params.id_sottocateg
    try {
        const result = await pool.query(
            `SELECT m.*
                FROM modello m
                WHERE m.id_categoria=$1 and m.id_sottocategoria=$2`,[id_categ,id_sottocateg]
        )
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
})

router.get('/nome_modello/:nome_modello', async (req, res) => {
    nome_modello = req.params.nome_modello;
    try {
        const result = await pool.query(
            'SELECT nome_modello FROM modello WHERE nome_modello = $1', [nome_modello]
        )
        res.json(result.rows[0]?.nome_modello ?? null);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
})

router.post('/', async (req, res) => {
    const modelToCreate = req.body;

    try {

        const result = await pool.query(
            `INSERT INTO modello (
                    nome_modello,
                    id_categoria,
                    id_sottocategoria,
                    caratteristiche,
                    creation_date
                    )
                VALUES ($1, $2, $3, $4, CURRENT_DATE) RETURNING *`, [
            modelToCreate.nome_modello,
            modelToCreate.id_categoria,
            modelToCreate.id_sottocategoria,
            modelToCreate.caratteristiche,
        ])
        res.status(201).json({ message: MESSAGES.MODEL_CREATED, result: result.rows[0] });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                error: error.message
            })
        }
        console.error(error);
        res.status(500).json({ prova: "marco2", error: error.message });
    }
})

module.exports = router;
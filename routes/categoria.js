const express = require('express');
const router = express.Router();
const pool = require('../db/db')
const MESSAGES = require('../constants/messages');

router.get('/categoria', async (req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM CATEGORIA`)

        res.json(result.rows)
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

router.get('/categoria/:id', async (req, res) => {
    const id = req.params.id;
    try {
        const result = await pool.query(`SELECT * FROM CATEGORIA WHERE ID=($1)`, [id])

        res.json(result.rows[0])
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

router.get('/sottocategoria/:id/:idscat', async (req, res) => {
    const id = req.params.id;
    const idscat = req.params.idscat;

    try {
        const result = await pool.query(`SELECT * FROM SOTTOCATEGORIA WHERE ID_CATEGORIA=($1) AND ID=($2)`, [id, idscat])

        res.json(result.rows[0])
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

router.get('/sottocategoria/:id', async (req, res) => {
    const id = req.params.id;
    try {
        const result = await pool.query(`SELECT * FROM SOTTOCATEGORIA WHERE ID_CATEGORIA = ($1)`, [id])

        res.json(result.rows)
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

router.post('/categoria', async (req, res) => {

    const categoria = req.body;

    try {
        const result = await pool.query(`INSERT INTO CATEGORIA (
                    nome_categoria)
                VALUES ($1)`, [categoria.nome_categoria])

        res.status(201).json({
            message: MESSAGES.CATEGORIA_CREATA, result: result.rows[0]
        })
    } catch (error) {
        if (error.constraint === 'categoria_nome_categoria_key') { res.status(409).json({ message: MESSAGES.CATEGORIA_NAME_EXISTING }); }
        if (error.constraint === 'categoria_nome_categoria_not_null') { res.status(409).json({ message: MESSAGES.CATEGORIA_NAME_EMPTY }); }
    }
})

/*SOTTOCATEGORIA*/
router.post('/sottocategoria', async (req, res) => {
    const sottocategoria = req.body;
    const id_categoria = req.params.id_categoria
    try {
        const result = await pool
            .query(`INSERT INTO SOTTOCATEGORIA (
                    nome_sottocategoria,
                    id_categoria,
                    CURRENT_DATE)
                VALUES ($1, $2) RETURNING *`, [sottocategoria.nome_sottocategoria, id_categoria])

        res.status(201).json({
            message: MESSAGES.SOTTOCATEGORIA_CREATED
        })
    } catch (error) {
        if (error.constraint === 'sottocategoria_nome_sottocategoria_key') { res.status(409).json({ message: MESSAGES.SOTTOCATEGORIA_NAME_EXISTING }); }
        if (error.constraint === 'sottocategoria_nome_sottocategoria_not_null') { res.status(409).json({ message: MESSAGES.SOTTOCATEGORIA_NAME_EMPTY }); }
    }
})

     module.exports = router;
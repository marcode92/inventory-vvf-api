const express = require('express');
const router = express.Router();
const pool = require('../db/db')
const MESSAGES = require('../constants/messages');

router.get('/', async (req, res) => {
    const id_articolo = req.query.id_articolo
    try {
        if (id_articolo) {
            const result = await pool.query(
                `SELECT m.nome_modello, c.nome_categoria, s.nome_sottocategoria, r.fornitore, a.id from articolo a
                 inner join arrival r on r.id_arrivo = a.id_arrivo
                 inner join modello m on m.id_modello = r.id_modello
                 inner join categoria c on c.id = m.id_categoria
                 left join sottocategoria s on s.id = m.id_sottocategoria
                 WHERE a.id= $1`, [id_articolo]
            )
            res.json(result.rows[0]);
        } else {
            const result = await pool.query(
                `SELECT m.nome_modello, c.nome_categoria, s.nome_sottocategoria, r.fornitore, a.id 
                 from articolo a
                 inner join arrival r on r.id_arrivo = a.id_arrivo
                 inner join modello m on m.id_modello = r.id_modello
                 inner join categoria c on c.id = m.id_categoria
                 inner join sottocategoria s on s.id = m.id_sottocategoria
                 WHERE a.stato ='DA_INVENTARIARE'`
            )
            res.json(result.rows);
        }
    } catch (error) {
        res.status(500).json({ prova: "marco2", error: error.message });
    }
})

router.get('/lista_articoli', async (req, res) => {
    const id_modello = req.query.nome_modello
    const check = req.query.check
    try {
        if(check === 'false'){
        const result = await pool.query(
            `SELECT *
                FROM articolo a
                JOIN arrival ar ON a.id_arrivo = ar.id_arrivo
                WHERE ar.id_modello=$1 and ( a.stato = 'ASSEGNATO' or a.stato = 'MAGAZZINO')`, 
                [id_modello]
        )
        res.json(result.rows);
      } else {
        const result = await pool.query(
            `SELECT *
                FROM articolo a
                JOIN arrival ar ON a.id_arrivo = ar.id_arrivo
                WHERE ar.id_modello=$1 and (a.stato = 'MAGAZZINO')`, 
                [id_modello]
        )
        res.json(result.rows);
      }


    } catch (error) {
        res.status(500).json({ prova: "marco2", error: error.message });
    }
})

router.put('/:id', async (req, res) => {
    id = req.params.id;
    articolo = req.body

    try {
        await pool.query(
            `UPDATE articolo 
            SET num_inv = $1, 
            num_seriale = $2,
            stato = $3
            WHERE id = $4 RETURNING *`,
            [
                articolo.num_inv,
                articolo.num_seriale,
                articolo.stato,
                id
            ])
        return res.status(200).json({
            message: MESSAGES.ARTICLE_UPDATED
        })

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

module.exports = router;
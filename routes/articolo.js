const express = require('express');
const router = express.Router();
const pool = require('../db/db')
const MESSAGES = require('../constants/messages');

router.get('/articolo', async (req, res) => {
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
    const nome_modello = req.query.nome_modello
    const nome_categoria = req.query.nome_categoria
    const nome_sottocategoria = req.query.nome_sottocategoria
    const stato = req.query.stato
    try {
        const result = await pool.query(
            `SELECT m.nome_modello,
                c.nome_categoria,
                s.nome_sottocategoria,
                a.stato,
                COUNT(*)::INTEGER AS quantita
                FROM articolo a
                JOIN arrival ar ON a.id_arrivo = ar.id_arrivo
                JOIN modello m ON ar.id_modello = m.id_modello
                JOIN categoria c ON m.id_categoria = c.id
                INNER JOIN sottocategoria s ON m.id_sottocategoria = s.id
                WHERE m.nome_modello=$1 and a.stato <> 'DA_INVENTARIARE'
				
                GROUP BY
                    m.id_modello,
                    m.nome_modello,
                    c.nome_categoria,
                    s.nome_sottocategoria,
					a.stato`, [nome_modello,nome_categoria,nome_sottocategoria]
        )

        res.json(result.rows);

    } catch (error) {
        res.status(500).json({ prova: "marco2", error: error.message });
    }
})

router.put('/articolo/:id', async (req, res) => {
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
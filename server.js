const path = require('path');
const express = require("express");
const cors = require("cors");
const pool = require('./db/db')
const app = express();
const MESSAGES = require('./constants/messages');
const frontendPath = path.join(__dirname, '../frontend/dist/inventory/browser');

const modelloRoutes = require('./routes/modello');
const categoriaRoutes = require('./routes/categoria');
const articoloRoutes = require('./routes/articolo');
const arriviRoutes = require('./routes/arrivi');
const assegnazioniRoutes = require('./routes/assegnazioni');

pool.query('SELECT NOW()')
.then(result => console.log('connesso', result.rows))
.catch(error => console.error('errore', error));

app.use(express.static(frontendPath));
app.use(cors({ origin: "http://localhost:4200" }));
app.use(express.json())

//API REGISTRATION
app.use('/modello',modelloRoutes)
app.use('/articolo',articoloRoutes)
app.use('/arrivi',arriviRoutes)
app.use('/categoria',categoriaRoutes)
app.use('/assegnazioni',assegnazioniRoutes)

app.listen(3000, () => {
    console.log(MESSAGES.SERVER_STARTED)
})

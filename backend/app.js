import express from 'express';
import 'dotenv/config';
import cors from 'cors';

import authRoute from './src/routes/auth.routes.js';
import errorHandler from './src/middlewares/errorHandler.js';
import userRoute from './src/routes/user.routes.js';
import barbershopRoute from './src/routes/barbershop.routes.js';
import serviceRoute from './src/routes/service.routes.js'
import BarberServiceRoute from './src/routes/barberService.route.js'
import businessHoursRoute from './src/routes/businessHours.routes.js'

const app = express();

app.use(express.json());
app.use(cors());




// ─── Rotas públicas ───────────────────────────────────────────────────────────
app.get('/', (req, res) => {
    res.send('Bem-vindo ao NAVALHOU Rodando com Express.js');
});

// ─── Rota login  ──────────────────────────────────────────────────────────
app.use('/api/auth', authRoute);

// ─── Rotas barbearias / cadastro ──────────────────────────────────────────────────────────
app.use('/api/barbershops', barbershopRoute);
app.use('/api/business-hours', businessHoursRoute)


// ─── Rotas privadas ──────────────────────────────────────────────────────────
app.use('/api/users', userRoute);

// ─── Rotas Service ──────────────────────────────────────────────────────────
app.use('/api/services', serviceRoute);

// ─── Rotas BarberService ───────────────────────────────────────────────────
app.use('/api/barber-services', BarberServiceRoute);

// ─── Middleware de tratamento de erros ─────────────────────────────────
app.use (errorHandler);

export default app;
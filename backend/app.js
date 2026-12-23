import express from 'express';
import 'dotenv/config';
import cors from 'cors';

// ─── Middlewares ──────────────────────────────────────────────────────────────
import errorHandler from './src/middlewares/errorHandler.js';

// ─── Rotas ────────────────────────────────────────────────────────────────────
import authRoute from './src/routes/auth.routes.js';
import barbershopRoute from './src/routes/barbershop.routes.js';
import userRoute from './src/routes/user.routes.js';
import customerRoute from './src/routes/Customer.routes.js';
import serviceRoute from './src/routes/service.routes.js';
import barberServiceRoute from './src/routes/barberService.route.js';
import businessHoursRoute from './src/routes/businessHours.routes.js';
import scheduleBlockRoute from './src/routes/scheduleBlock.routes.js';

const app = express();

app.use(express.json());
app.use(cors());

// ─── Rota raiz ────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
    res.send('Bem-vindo ao NAVALHOU Rodando com Express.js');
});

// ─── Autenticação ─────────────────────────────────────────────────────────────
app.use('/api/auth', authRoute);

// ─── Barbearias / cadastro ────────────────────────────────────────────────────
app.use('/api/barbershops', barbershopRoute);

// ─── Usuários ─────────────────────────────────────────────────────────────────
app.use('/api/users', userRoute);

// ─── Clientes ─────────────────────────────────────────────────────────────────
app.use('/api/customers', customerRoute);

// ─── Serviços (catálogo) e vínculo barbeiro ↔ serviço ─────────────────────────
app.use('/api/services', serviceRoute);
app.use('/api/barber-services', barberServiceRoute);

// ─── Agenda: horários de funcionamento e bloqueios ────────────────────────────
app.use('/api/business-hours', businessHoursRoute);
app.use('/api/schedule-blocks', scheduleBlockRoute);

// ─── Tratamento de erros (sempre por último) ──────────────────────────────────
app.use(errorHandler);

export default app;
import { Pool } from "pg";
import dotenv from "dotenv";

// xama o .env
dotenv.config();

// Cria a string html
const connectionString = `postgresql://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`;

export const database = new Pool({
    connectionString: connectionString,
});


database.connect((err) => {
    if (err) {
        console.error('❌ Erro ao conectar ao banco:', err.message);
    } else {
        console.log('✅ Conectado ao banco de dados com sucesso!');
    }
});
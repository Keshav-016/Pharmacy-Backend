import express from 'express';
import { Server } from 'http';
import cors from 'cors';
import dbConnection from './config/dbConnection';
import { createSocket } from './websocket/socket';
import errorHandlerMiddleware from './middleware/errorHandlerMiddleware';
import routes from './routes/routes';
import swaggerUi from 'swagger-ui-express';
import swaggerOutput from './swagger_output.json';
import config from './config/config';
import path from 'path';

dbConnection();

const PORT = config.PORT || 4000;
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const uploadsPath = path.resolve(__dirname, '../src/uploads');
app.use('/images', express.static(uploadsPath));
app.use(routes);
app.use(errorHandlerMiddleware);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerOutput));

const server: Server = app.listen(PORT, () => {
  console.log(`listening on port ${PORT}`);
});

createSocket(server);

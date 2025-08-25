import "reflect-metadata";
import express, { Request, Response, NextFunction } from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import cors from 'cors';
import routes from './routes';
import { responseError } from './utils/api-response';
import { ErrorCode } from './shared/enums/error-code.enum';
import { errorHandler } from './exceptions';
import { setupSwagger } from './infrastructure/config/swagger';

const app = express();
app.use(express.json());
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));

// Initialize Swagger
setupSwagger(app);

app.use('/api/v1', routes);
app.get('/', (req, res) => {
    res.send('Welcome to Familiar Backend API Services');
});
app.use((req: Request, res: Response, next: NextFunction) => {
    responseError(res, 'The requested route does not exist', ErrorCode.ROUTE_NOT_FOUND);
});
app.use(errorHandler);

export default app;

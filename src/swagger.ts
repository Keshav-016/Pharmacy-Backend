import swaggerAutogen from 'swagger-autogen';
import config from './config/config';

const doc = {
    info: {
        version: 'v1.0.0',
        title: 'Medigen',
        description: 'Implementation of Swagger with TypeScript'
    },
    servers: [
        {
            url: config.API_BASE_URL,
            description: ''
        },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
            }
        }
    }
};

const outputFile = './swagger_output.json';
const endpointsFiles = ['./src/routes/index.ts'];

swaggerAutogen({ openapi: '3.0.0' })(outputFile, endpointsFiles, doc);
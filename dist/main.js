"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNestApp = createNestApp;
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const interceptor_1 = require("./interceptor");
async function createNestApp() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useGlobalInterceptors(new interceptor_1.ExecutionTimeInterceptor());
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new common_1.ValidationPipe({ whitelist: true }));
    app.enableCors();
    return app;
}
async function bootstrap() {
    const app = await createNestApp();
    await app.listen(process.env.PORT || 3000, process.env.API_IP || '0.0.0.0');
    console.log(`API_IDI RUNNING PORT: ${process.env.PORT || 3000} IP ${process.env.API_IP || '0.0.0.0'}`);
}
bootstrap();
//# sourceMappingURL=main.js.map
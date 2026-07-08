"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const serverless_express_1 = require("@vendia/serverless-express");
const main_1 = require("./main");
let cachedServer;
async function bootstrapServer() {
    const app = await (0, main_1.createNestApp)();
    await app.init();
    const expressApp = app.getHttpAdapter().getInstance();
    return (0, serverless_express_1.default)({ app: expressApp });
}
const handler = async (event, context, callback) => {
    cachedServer = cachedServer ?? (await bootstrapServer());
    return cachedServer(event, context, callback);
};
exports.handler = handler;
//# sourceMappingURL=lambda.js.map
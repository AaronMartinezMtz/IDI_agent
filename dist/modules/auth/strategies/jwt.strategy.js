"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtStrategy = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const passport_1 = require("@nestjs/passport");
const passport_jwt_1 = require("passport-jwt");
const users_service_1 = require("../../users/users.service");
let JwtStrategy = class JwtStrategy extends (0, passport_1.PassportStrategy)(passport_jwt_1.Strategy) {
    constructor(usersService, configService) {
        super({
            secretOrKey: configService.get('JWT_SEED'),
            jwtFromRequest: passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken(),
        });
        this.usersService = usersService;
        this.configService = configService;
    }
    async validate(payload) {
        const { id, email, sessionUuid } = payload;
        const user = await this.usersService.findById(id);
        if (!user || user.email !== email) {
            throw new common_1.UnauthorizedException('Token not valid');
        }
        let sessions = [];
        if (user.activeSessions) {
            try {
                sessions = JSON.parse(user.activeSessions);
            }
            catch { }
        }
        if (sessions.length > user.sessionsLimit) {
            sessions = sessions.slice(-user.sessionsLimit);
            user.activeSessions = JSON.stringify(sessions);
            await this.usersService.saveUser(user);
        }
        if (!sessions.includes(sessionUuid)) {
            throw new common_1.UnauthorizedException('Sesión no válida o iniciada en otro dispositivo.');
        }
        user.sessionUuid = sessionUuid;
        delete user.password;
        return user;
    }
};
exports.JwtStrategy = JwtStrategy;
exports.JwtStrategy = JwtStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        config_1.ConfigService])
], JwtStrategy);
//# sourceMappingURL=jwt.strategy.js.map
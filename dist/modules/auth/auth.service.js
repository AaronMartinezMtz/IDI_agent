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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcryptjs");
const crypto_1 = require("crypto");
const users_service_1 = require("../users/users.service");
let AuthService = class AuthService {
    constructor(jwtService, usersService) {
        this.jwtService = jwtService;
        this.usersService = usersService;
    }
    async login(loginDto) {
        const { password, email, force } = loginDto;
        const user = await this.usersService.findByEmail(email);
        if (!user || !bcrypt.compareSync(password, user.password)) {
            throw new common_1.UnauthorizedException(`Correo electrónico y/o contraseña incorrectas.`);
        }
        if (user.disable === 1) {
            throw new common_1.UnauthorizedException(`Su cuenta ha sido deshabilitada, por favor contacte con el administrador.`);
        }
        let sessions = this.parseSessions(user.activeSessions);
        if (sessions.length >= user.sessionsLimit) {
            if (!force) {
                throw new common_1.UnauthorizedException(`Por favor, Si desea iniciar sesión, cierre sesión en los otros dispositivos.`);
            }
            sessions.shift();
        }
        const sessionUuid = (0, crypto_1.randomUUID)();
        sessions.push(sessionUuid);
        user.activeSessions = JSON.stringify(sessions);
        await this.usersService.saveUser(user);
        return {
            status: true,
            user: this.usersService.toPublicUser(user),
            accessToken: this.getJwtToken({ id: user.userid, email: user.email, sessionUuid }),
        };
    }
    async register(createUser) {
        try {
            const { password, email } = createUser;
            const exist = await this.usersService.findByEmail(email);
            if (exist) {
                return { status: false, message: 'Ya existe un usuario con ese correo electrónico.' };
            }
            const salt = bcrypt.genSaltSync();
            const result = await this.usersService.create({
                ...createUser,
                password: bcrypt.hashSync(password, salt),
                usertype: 0,
                id_locality: 0,
            });
            return result;
        }
        catch (error) {
            this.handleExceptions(error);
        }
    }
    handleExceptions(error) {
        throw new Error(`Error en el servicio de autenticación: ${error.message}`);
    }
    findAll() {
        return `This action returns all auth`;
    }
    findOne(id) {
        return this.usersService.findOne(id);
    }
    update(id, updateAuthDto) {
        return `This action updates a #${id} auth`;
    }
    remove(id) {
        return this.usersService.remove(id);
    }
    getJwtToken(payload) {
        return this.jwtService.sign(payload);
    }
    async changeStatusDto(changeStatusDto) {
        try {
            const { email } = changeStatusDto;
            const exist = await this.usersService.findByEmail(email);
            if (!exist) {
                return { status: false, message: 'No existe un usuario con ese correo electrónico.' };
            }
            exist.disable = exist.disable === 0 ? 1 : 0;
            exist.activeSessions = JSON.stringify([]);
            await this.usersService.saveUser(exist);
            return { status: true, user: this.usersService.toPublicUser(exist) };
        }
        catch (error) {
            this.handleExceptions(error);
        }
    }
    async renewToken(user) {
        if (!user)
            throw new common_1.UnauthorizedException(`Unauthorized`);
        const exist = await this.usersService.findByEmail(user.email);
        if (!exist)
            throw new common_1.UnauthorizedException(`Unauthorized`);
        if (exist.disable === 1) {
            throw new common_1.UnauthorizedException(`Su cuenta ha sido deshabilitada, por favor contacte con el administrador.`);
        }
        const sessionUuid = user.sessionUuid;
        return {
            status: true,
            user: this.usersService.toPublicUser(user),
            accessToken: this.getJwtToken({ id: user.userid, email: user.email, sessionUuid }),
        };
    }
    async logout(user) {
        try {
            const exist = await this.usersService.findByEmail(user.email);
            const sessionUuid = user.sessionUuid;
            const sessions = this.parseSessions(exist.activeSessions).filter((id) => id !== sessionUuid);
            exist.activeSessions = JSON.stringify(sessions);
            await this.usersService.saveUser(exist);
            return { status: true };
        }
        catch (error) {
            throw new common_1.UnauthorizedException(`No se pudo cerrar sesión`);
        }
    }
    async activeSessions() {
        const result = await this.usersService.findAll();
        const users = result.users || [];
        let totalCount = 0;
        for (const user of users) {
            totalCount += this.parseSessions(user.activeSessions).length;
        }
        return { status: true, activeSessionsCount: totalCount };
    }
    parseSessions(activeSessions) {
        if (!activeSessions)
            return [];
        try {
            const sessions = JSON.parse(activeSessions);
            return Array.isArray(sessions) ? sessions : [];
        }
        catch {
            return [];
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        users_service_1.UsersService])
], AuthService);
//# sourceMappingURL=auth.service.js.map
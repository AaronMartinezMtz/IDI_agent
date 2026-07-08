import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { CreateUserDto } from './dto/create-user.dto';
import { ChangeStatusDto } from './dto/changeStatus.dto';
import { randomUUID } from 'crypto';
import { UsersService } from '../users/users.service';
import { DynamoUserItem } from 'src/aws/dynamo.types';

@Injectable()
export class AuthService {
  constructor(
    @Inject(JwtService) private readonly jwtService: JwtService,
    @Inject(UsersService) private readonly usersService: UsersService,
  ) {}

  async login(loginDto: LoginDto) {
    const { password, email, force } = loginDto;
    const user = await this.usersService.findByEmail(email);

    if (!user || !bcrypt.compareSync(password, user.password)) {
      throw new UnauthorizedException(`Correo electrónico y/o contraseña incorrectas.`);
    }

    if (user.disable === 1) {
      throw new UnauthorizedException(`Su cuenta ha sido deshabilitada, por favor contacte con el administrador.`);
    }

    let sessions: string[] = this.parseSessions(user.activeSessions);

    if (sessions.length >= user.sessionsLimit) {
      if (!force) {
        throw new UnauthorizedException(`Por favor, Si desea iniciar sesión, cierre sesión en los otros dispositivos.`);
      }
      sessions.shift();
    }

    const sessionUuid = randomUUID();
    sessions.push(sessionUuid);
    user.activeSessions = JSON.stringify(sessions);
    await this.usersService.saveUser(user);

    return {
      status: true,
      user: this.usersService.toPublicUser(user),
      accessToken: this.getJwtToken({ id: user.userid, email: user.email, sessionUuid }),
    };
  }

  async register(createUser: CreateUserDto) {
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
      } as any);

      return result;
    } catch (error) {
      this.handleExceptions(error);
    }
  }

  handleExceptions(error: any) {
    throw new Error(`Error en el servicio de autenticación: ${error.message}`);
  }

  findAll() {
    return `This action returns all auth`;
  }

  findOne(id: number) {
    return this.usersService.findOne(id);
  }

  update(id: number, updateAuthDto: UpdateAuthDto) {
    return `This action updates a #${id} auth`;
  }

  remove(id: number) {
    return this.usersService.remove(id);
  }

  private getJwtToken(payload: { email: string; id: number; sessionUuid: string }) {
    return this.jwtService.sign(payload);
  }

  async changeStatusDto(changeStatusDto: ChangeStatusDto) {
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
    } catch (error) {
      this.handleExceptions(error);
    }
  }

  async renewToken(user: DynamoUserItem & { sessionUuid?: string }) {
    if (!user) throw new UnauthorizedException(`Unauthorized`);

    const exist = await this.usersService.findByEmail(user.email);
    if (!exist) throw new UnauthorizedException(`Unauthorized`);

    if (exist.disable === 1) {
      throw new UnauthorizedException(`Su cuenta ha sido deshabilitada, por favor contacte con el administrador.`);
    }

    const sessionUuid = user.sessionUuid;
    return {
      status: true,
      user: this.usersService.toPublicUser(user),
      accessToken: this.getJwtToken({ id: user.userid, email: user.email, sessionUuid }),
    };
  }

  async logout(user: DynamoUserItem & { sessionUuid?: string }) {
    try {
      const exist = await this.usersService.findByEmail(user.email);
      const sessionUuid = user.sessionUuid;

      const sessions = this.parseSessions(exist.activeSessions).filter((id) => id !== sessionUuid);
      exist.activeSessions = JSON.stringify(sessions);
      await this.usersService.saveUser(exist);

      return { status: true };
    } catch (error) {
      throw new UnauthorizedException(`No se pudo cerrar sesión`);
    }
  }

  async activeSessions() {
    const result = await this.usersService.findAll();
    const users = (result as any).users || [];
    let totalCount = 0;

    for (const user of users) {
      totalCount += this.parseSessions(user.activeSessions).length;
    }

    return { status: true, activeSessionsCount: totalCount };
  }

  private parseSessions(activeSessions?: string): string[] {
    if (!activeSessions) return [];
    try {
      const sessions = JSON.parse(activeSessions);
      return Array.isArray(sessions) ? sessions : [];
    } catch {
      return [];
    }
  }
}

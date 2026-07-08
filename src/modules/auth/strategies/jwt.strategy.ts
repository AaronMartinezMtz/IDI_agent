import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from 'src/modules/users/users.service';
import { DynamoUserItem } from 'src/aws/dynamo.types';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @Inject(UsersService) private readonly usersService: UsersService,
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {
    super({
      secretOrKey: configService.get('JWT_SEED'),
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    });
  }

  async validate(payload: { email: string; id: number; sessionUuid: string }): Promise<DynamoUserItem> {
    const { id, email, sessionUuid } = payload;
    const user = await this.usersService.findById(id);

    if (!user || user.email !== email) {
      throw new UnauthorizedException('Token not valid');
    }

    let sessions: string[] = [];
    if (user.activeSessions) {
      try {
        sessions = JSON.parse(user.activeSessions);
      } catch {}
    }

    if (sessions.length > user.sessionsLimit) {
      sessions = sessions.slice(-user.sessionsLimit);
      user.activeSessions = JSON.stringify(sessions);
      await this.usersService.saveUser(user);
    }

    if (!sessions.includes(sessionUuid)) {
      throw new UnauthorizedException('Sesión no válida o iniciada en otro dispositivo.');
    }

    (user as any).sessionUuid = sessionUuid;
    delete (user as any).password;
    return user;
  }
}

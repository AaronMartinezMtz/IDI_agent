import { ConfigService } from '@nestjs/config';
import { UsersService } from 'src/modules/users/users.service';
import { DynamoUserItem } from 'src/aws/dynamo.types';
declare const JwtStrategy_base: new (...args: any[]) => any;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly usersService;
    private readonly configService;
    constructor(usersService: UsersService, configService: ConfigService);
    validate(payload: {
        email: string;
        id: number;
        sessionUuid: string;
    }): Promise<DynamoUserItem>;
}
export {};

import { LoginDto } from './dto/login.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from './dto/create-user.dto';
import { ChangeStatusDto } from './dto/changeStatus.dto';
import { UsersService } from '../users/users.service';
import { DynamoUserItem } from 'src/aws/dynamo.types';
export declare class AuthService {
    private readonly jwtService;
    private readonly usersService;
    constructor(jwtService: JwtService, usersService: UsersService);
    login(loginDto: LoginDto): Promise<{
        status: boolean;
        user: {
            userid: number;
            name: string;
            email: string;
            usertype: number;
            disable: number;
            tokenVersion: number;
            sessionsLimit: number;
            activeSessions?: string;
            createdAt?: string;
            updatedAt?: string;
        };
        accessToken: string;
    }>;
    register(createUser: CreateUserDto): Promise<{
        status: boolean;
        message: string;
        user?: undefined;
    } | {
        status: boolean;
        user: {
            userid: number;
            name: string;
            email: string;
            usertype: number;
            disable: number;
            tokenVersion: number;
            sessionsLimit: number;
            activeSessions?: string;
            createdAt?: string;
            updatedAt?: string;
        };
        message?: undefined;
    }>;
    handleExceptions(error: any): void;
    findAll(): string;
    findOne(id: number): Promise<{
        status: boolean;
        user: {
            userid: number;
            name: string;
            email: string;
            usertype: number;
            disable: number;
            tokenVersion: number;
            sessionsLimit: number;
            activeSessions?: string;
            createdAt?: string;
            updatedAt?: string;
        };
        message?: undefined;
    } | {
        status: boolean;
        message: string;
        user?: undefined;
    }>;
    update(id: number, updateAuthDto: UpdateAuthDto): string;
    remove(id: number): Promise<{
        status: boolean;
    }>;
    private getJwtToken;
    changeStatusDto(changeStatusDto: ChangeStatusDto): Promise<{
        status: boolean;
        message: string;
        user?: undefined;
    } | {
        status: boolean;
        user: {
            userid: number;
            name: string;
            email: string;
            usertype: number;
            disable: number;
            tokenVersion: number;
            sessionsLimit: number;
            activeSessions?: string;
            createdAt?: string;
            updatedAt?: string;
        };
        message?: undefined;
    }>;
    renewToken(user: DynamoUserItem & {
        sessionUuid?: string;
    }): Promise<{
        status: boolean;
        user: {
            userid: number;
            name: string;
            email: string;
            usertype: number;
            disable: number;
            tokenVersion: number;
            sessionsLimit: number;
            activeSessions?: string;
            createdAt?: string;
            updatedAt?: string;
        };
        accessToken: string;
    }>;
    logout(user: DynamoUserItem & {
        sessionUuid?: string;
    }): Promise<{
        status: boolean;
    }>;
    activeSessions(): Promise<{
        status: boolean;
        activeSessionsCount: number;
    }>;
    private parseSessions;
}

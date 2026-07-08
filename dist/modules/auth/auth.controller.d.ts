import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { Users } from 'src/entitys/users.entity';
import { ChangeStatusDto } from './dto/changeStatus.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
    register(createUserDto: CreateUserDto): Promise<{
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
    changeStatus(ChangeStatusDto: ChangeStatusDto): Promise<{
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
    renew(user: Users): Promise<{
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
    logout(user: Users): Promise<{
        status: boolean;
    }>;
    activeSessions(): Promise<{
        status: boolean;
        activeSessionsCount: number;
    }>;
    findOne(id: string): Promise<{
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
    update(id: string, updateAuthDto: UpdateAuthDto): string;
    remove(id: string): Promise<{
        status: boolean;
    }>;
}

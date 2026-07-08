import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(createUserDto: CreateUserDto): Promise<{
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
    findAll(): Promise<{
        status: boolean;
        users: {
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
        }[];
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
    update(id: string, updateUserDto: UpdateUserDto): Promise<{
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
    remove(id: string): Promise<{
        status: boolean;
    }>;
}

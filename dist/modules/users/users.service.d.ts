import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { DynamoDbService } from 'src/aws/dynamodb.service';
import { DynamoUserItem } from 'src/aws/dynamo.types';
export declare class UsersService {
    private readonly db;
    constructor(db: DynamoDbService);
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
    update(id: number, updateUserDto: UpdateUserDto): Promise<{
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
    remove(id: number): Promise<{
        status: boolean;
    }>;
    findById(id: number): Promise<DynamoUserItem | null>;
    findByEmail(email: string): Promise<DynamoUserItem | null>;
    saveUser(user: DynamoUserItem): Promise<DynamoUserItem>;
    toPublicUser(user: DynamoUserItem): {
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
    private nextId;
}

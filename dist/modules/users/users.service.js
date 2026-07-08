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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const dynamodb_service_1 = require("../../aws/dynamodb.service");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
let UsersService = class UsersService {
    constructor(db) {
        this.db = db;
    }
    async create(createUserDto) {
        const exists = await this.findByEmail(createUserDto.email);
        if (exists) {
            return { status: false, message: 'Ya existe un usuario con ese correo electrónico.' };
        }
        const userid = await this.nextId('USER');
        const now = new Date().toISOString();
        const user = {
            pk: `USER#${userid}`,
            sk: 'PROFILE',
            entityType: 'USER',
            userid,
            name: createUserDto.name,
            email: createUserDto.email,
            password: createUserDto.password,
            usertype: createUserDto.usertype ?? 0,
            disable: 0,
            tokenVersion: 0,
            sessionsLimit: 1,
            activeSessions: JSON.stringify([]),
            createdAt: now,
            updatedAt: now,
        };
        await this.db.docClient.send(new lib_dynamodb_1.PutCommand({
            TableName: this.db.tableName,
            Item: user,
            ConditionExpression: 'attribute_not_exists(pk)',
        }));
        return { status: true, user: this.toPublicUser(user) };
    }
    async findAll() {
        const result = await this.db.docClient.send(new lib_dynamodb_1.ScanCommand({
            TableName: this.db.tableName,
            FilterExpression: 'entityType = :entityType',
            ExpressionAttributeValues: { ':entityType': 'USER' },
        }));
        return { status: true, users: (result.Items || []).map((u) => this.toPublicUser(u)) };
    }
    async findOne(id) {
        const user = await this.findById(id);
        return user ? { status: true, user: this.toPublicUser(user) } : { status: false, message: 'Usuario no encontrado' };
    }
    async update(id, updateUserDto) {
        const fields = Object.entries(updateUserDto).filter(([, value]) => value !== undefined);
        if (fields.length === 0)
            return this.findOne(id);
        const ExpressionAttributeNames = {};
        const ExpressionAttributeValues = { ':updatedAt': new Date().toISOString() };
        const updateParts = fields.map(([key, value]) => {
            ExpressionAttributeNames[`#${key}`] = key;
            ExpressionAttributeValues[`:${key}`] = value;
            return `#${key} = :${key}`;
        });
        updateParts.push('updatedAt = :updatedAt');
        const result = await this.db.docClient.send(new lib_dynamodb_1.UpdateCommand({
            TableName: this.db.tableName,
            Key: { pk: `USER#${id}`, sk: 'PROFILE' },
            UpdateExpression: `SET ${updateParts.join(', ')}`,
            ExpressionAttributeNames,
            ExpressionAttributeValues,
            ReturnValues: 'ALL_NEW',
        }));
        return { status: true, user: this.toPublicUser(result.Attributes) };
    }
    async remove(id) {
        await this.db.docClient.send(new lib_dynamodb_1.DeleteCommand({
            TableName: this.db.tableName,
            Key: { pk: `USER#${id}`, sk: 'PROFILE' },
        }));
        return { status: true };
    }
    async findById(id) {
        const result = await this.db.docClient.send(new lib_dynamodb_1.GetCommand({
            TableName: this.db.tableName,
            Key: { pk: `USER#${id}`, sk: 'PROFILE' },
        }));
        return result.Item || null;
    }
    async findByEmail(email) {
        const result = await this.db.docClient.send(new lib_dynamodb_1.QueryCommand({
            TableName: this.db.tableName,
            IndexName: 'email-index',
            KeyConditionExpression: 'email = :email',
            ExpressionAttributeValues: { ':email': email },
            Limit: 1,
        }));
        return (result.Items || [])[0] || null;
    }
    async saveUser(user) {
        user.updatedAt = new Date().toISOString();
        await this.db.docClient.send(new lib_dynamodb_1.PutCommand({ TableName: this.db.tableName, Item: user }));
        return user;
    }
    toPublicUser(user) {
        const { password, pk, sk, entityType, ...publicUser } = user;
        return publicUser;
    }
    async nextId(entity) {
        const result = await this.db.docClient.send(new lib_dynamodb_1.UpdateCommand({
            TableName: this.db.tableName,
            Key: { pk: `COUNTER#${entity}`, sk: 'COUNTER' },
            UpdateExpression: 'ADD #value :inc',
            ExpressionAttributeNames: { '#value': 'value' },
            ExpressionAttributeValues: { ':inc': 1 },
            ReturnValues: 'UPDATED_NEW',
        }));
        return Number(result.Attributes?.value || 1);
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [dynamodb_service_1.DynamoDbService])
], UsersService);
//# sourceMappingURL=users.service.js.map
import { Inject, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { DynamoDbService } from 'src/aws/dynamodb.service';
import { DynamoUserItem } from 'src/aws/dynamo.types';
import { DeleteCommand, GetCommand, PutCommand, QueryCommand, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

@Injectable()
export class UsersService {
  constructor(@Inject(DynamoDbService) private readonly db: DynamoDbService) {}

  async create(createUserDto: CreateUserDto) {
    const exists = await this.findByEmail(createUserDto.email);
    if (exists) {
      return { status: false, message: 'Ya existe un usuario con ese correo electrónico.' };
    }

    const userid = await this.nextId('USER');
    const now = new Date().toISOString();
    const user: DynamoUserItem = {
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

    await this.db.docClient.send(
      new PutCommand({
        TableName: this.db.tableName,
        Item: user,
        ConditionExpression: 'attribute_not_exists(pk)',
      }),
    );

    return { status: true, user: this.toPublicUser(user) };
  }

  async findAll() {
    const result = await this.db.docClient.send(
      new ScanCommand({
        TableName: this.db.tableName,
        FilterExpression: 'entityType = :entityType',
        ExpressionAttributeValues: { ':entityType': 'USER' },
      }),
    );

    return { status: true, users: (result.Items || []).map((u) => this.toPublicUser(u as DynamoUserItem)) };
  }

  async findOne(id: number) {
    const user = await this.findById(id);
    return user ? { status: true, user: this.toPublicUser(user) } : { status: false, message: 'Usuario no encontrado' };
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const fields = Object.entries(updateUserDto).filter(([, value]) => value !== undefined);
    if (fields.length === 0) return this.findOne(id);

    const ExpressionAttributeNames: Record<string, string> = {};
    const ExpressionAttributeValues: Record<string, any> = { ':updatedAt': new Date().toISOString() };
    const updateParts = fields.map(([key, value]) => {
      ExpressionAttributeNames[`#${key}`] = key;
      ExpressionAttributeValues[`:${key}`] = value;
      return `#${key} = :${key}`;
    });
    updateParts.push('updatedAt = :updatedAt');

    const result = await this.db.docClient.send(
      new UpdateCommand({
        TableName: this.db.tableName,
        Key: { pk: `USER#${id}`, sk: 'PROFILE' },
        UpdateExpression: `SET ${updateParts.join(', ')}`,
        ExpressionAttributeNames,
        ExpressionAttributeValues,
        ReturnValues: 'ALL_NEW',
      }),
    );

    return { status: true, user: this.toPublicUser(result.Attributes as DynamoUserItem) };
  }

  async remove(id: number) {
    await this.db.docClient.send(
      new DeleteCommand({
        TableName: this.db.tableName,
        Key: { pk: `USER#${id}`, sk: 'PROFILE' },
      }),
    );
    return { status: true };
  }

  async findById(id: number): Promise<DynamoUserItem | null> {
    const result = await this.db.docClient.send(
      new GetCommand({
        TableName: this.db.tableName,
        Key: { pk: `USER#${id}`, sk: 'PROFILE' },
      }),
    );
    return (result.Item as DynamoUserItem) || null;
  }

  async findByEmail(email: string): Promise<DynamoUserItem | null> {
    const result = await this.db.docClient.send(
      new QueryCommand({
        TableName: this.db.tableName,
        IndexName: 'email-index',
        KeyConditionExpression: 'email = :email',
        ExpressionAttributeValues: { ':email': email },
        Limit: 1,
      }),
    );
    return ((result.Items || [])[0] as DynamoUserItem) || null;
  }

  async saveUser(user: DynamoUserItem): Promise<DynamoUserItem> {
    user.updatedAt = new Date().toISOString();
    await this.db.docClient.send(
      new PutCommand({ TableName: this.db.tableName, Item: user }),
    );
    return user;
  }

  toPublicUser(user: DynamoUserItem) {
    const { password, pk, sk, entityType, ...publicUser } = user;
    return publicUser;
  }

  private async nextId(entity: 'USER' | 'SONG'): Promise<number> {
    const result = await this.db.docClient.send(
      new UpdateCommand({
        TableName: this.db.tableName,
        Key: { pk: `COUNTER#${entity}`, sk: 'COUNTER' },
        UpdateExpression: 'ADD #value :inc',
        ExpressionAttributeNames: { '#value': 'value' },
        ExpressionAttributeValues: { ':inc': 1 },
        ReturnValues: 'UPDATED_NEW',
      }),
    );
    return Number(result.Attributes?.value || 1);
  }
}

export declare const countersKey: {
    pk: string;
    sk: string;
};
export type DynamoUserItem = {
    pk: string;
    sk: 'PROFILE';
    entityType: 'USER';
    userid: number;
    name: string;
    email: string;
    password: string;
    usertype: number;
    disable: number;
    tokenVersion: number;
    sessionsLimit: number;
    activeSessions?: string;
    createdAt?: string;
    updatedAt?: string;
};
export type DynamoSongItem = {
    pk: string;
    sk: 'PROFILE';
    entityType: 'SONG';
    id: number;
    title: string;
    titleLower: string;
    images: {
        id: number;
        url: string;
    }[];
    createdAt?: string;
    updatedAt?: string;
};

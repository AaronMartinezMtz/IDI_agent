import { IsArray, IsNumber, IsOptional, IsString } from "class-validator";
export class CreateUserDto {

    @IsString()
    name: string;

    @IsString()
    email: string;

    @IsString()
    password: string;

    @IsNumber()
    usertype: number;

    @IsNumber()
    id_locality: number;

}

import { IsArray, IsNumber, IsOptional, IsString } from "class-validator";
export class ChangeStatusDto {
    @IsString()
    email: string;
}

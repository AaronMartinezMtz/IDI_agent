import { IsNumber, IsString } from "class-validator";


export class UpdateUserDto {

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

import { IsEmail, IsNotEmpty, IsString, MinLength } from "class-validator"

export class RegisterUserDTO {
    @IsEmail()
    email: string

    @IsString()
    @MinLength(12)
    password: string

    @IsString()
    @IsNotEmpty()
    firstname: string

    @IsString()
    @IsNotEmpty()
    lastname: string
}

export class LoginUserDTO {
    @IsEmail()
    email: string

    @IsString()
    @IsNotEmpty()
    password: string
}

export class UpdateProfileDTO {
    @IsEmail()
    email: string

    @IsString()
    @IsNotEmpty()
    firstname: string

    @IsString()
    @IsNotEmpty()
    lastname: string
}

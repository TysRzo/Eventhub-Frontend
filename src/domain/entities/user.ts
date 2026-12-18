import { Role } from "../enums/role.enum"

export interface UserProps {
    id: string
    email: string
    password: string
    firstname: string
    lastname: string
    role: Role
}

export class User {
    constructor(public props: UserProps) {}

    withoutPassword() {
        const { password, ...user } = this.props
        return user
    }
}

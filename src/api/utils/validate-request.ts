import { ClassConstructor, plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';


export const RequestValidator = async <T extends object>(type: ClassConstructor<T>, body: unknown): Promise<{ errors: false | string; input: T }> => {
    // Express 5; sans corps JSON, req.body vaut undefined => on valide un objet vide
    const input = plainToInstance(type, body ?? {});
    const errors = await validate(input);

    if (errors.length > 0) {
        const errorMessage = errors.flatMap((error) => Object.values(error.constraints ?? {}))
            .join(", ");
        return { errors: errorMessage, input };
    }

    return {errors: false, input};

}
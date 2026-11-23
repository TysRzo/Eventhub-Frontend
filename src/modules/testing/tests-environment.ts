import { InMemoryAuthGateway } from "../auth/in-memory-auth.gateway";
import type { Dependencies } from "../store/dependencies";
import { createStore, type AppState } from "../store/store"

export const inMemoryAuthDependencies = (gateway = new InMemoryAuthGateway()): Dependencies => ({
    loginGateway: gateway,
    registerGateway: gateway,
    profileGateway: gateway,
});

export const createTestStore = (config?: {
    initialState?: Partial<AppState>;
    dependencies?: Partial<Dependencies>;
}) => createStore ({
    dependencies: { ...inMemoryAuthDependencies(), ...config?.dependencies },
    preloadedState: config?.initialState
});

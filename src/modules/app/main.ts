import { InMemoryAuthGateway } from "../auth/in-memory-auth.gateway";
import type { Dependencies } from "../store/dependencies";
import { createStore, type AppStore } from "../store/store";

export class App {
    public dependencies: Dependencies;
    public store: AppStore;

    constructor(){
        this.dependencies = this.setupDependencies();
        this.store = createStore({dependencies: this.dependencies});
    }

    setupDependencies(): Dependencies {
        const authGateway = new InMemoryAuthGateway(
            [{ id: "1", firstName: "Ada", lastName: "Lovelace", email: "ada@eventhub.fr", password: "Motdepasse1!" }],
            400,
        );
        return {
            loginGateway: authGateway,
            registerGateway: authGateway,
            profileGateway: authGateway,
        };
    }
}

export const app = new App(); // Je créé une seule instance pour toute l'application => Pattern Singleton

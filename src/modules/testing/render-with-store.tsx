import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { createTestStore } from "./tests-environment";

export const renderWithStore = (
    ui: ReactElement,
    config?: Parameters<typeof createTestStore>[0] & { route?: string },
) => {
    const store = createTestStore(config);
    render(
        <Provider store={store}>
            <MemoryRouter initialEntries={[config?.route ?? "/"]}>{ui}</MemoryRouter>
        </Provider>,
    );
    return { store };
};

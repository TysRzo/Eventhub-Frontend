import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router";
import { app } from "../main";

export const AppWrapper = ({children}: {children: ReactNode}) => (
    <Provider store={app.store}>
        <BrowserRouter>{children}</BrowserRouter>
    </Provider>
)

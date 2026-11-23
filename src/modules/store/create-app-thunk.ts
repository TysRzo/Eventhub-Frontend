import { createAsyncThunk } from "@reduxjs/toolkit";
import type { Dependencies } from "./dependencies";

export const createAppAsyncThunk = createAsyncThunk.withTypes<{
    extra: Dependencies;
    rejectValue: string;
}>();

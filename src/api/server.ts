import { connectMongo } from "../infrastructure/database/mongo-client";
import app from "./app";
import { getEnv } from "./config/get-env";

const PORT = process.env.PORT || 8000;

const startServer = async () => {
    connectMongo(getEnv("MONGO_URL")).catch((error) => console.error("❌ MongoDB :", error.message))

    app.listen(PORT, () => {
        console.log(`✅ Server is running on port ${PORT}`)
    })
}

startServer().then(() => console.log('✅ Server started'))
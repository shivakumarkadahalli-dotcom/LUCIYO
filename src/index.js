import dotenv from "dotenv";
import dns from "node:dns";
import connectDB from "./db/index.js";
import mongoose from "mongoose";
import app from "./app.js";


dotenv.config({
    path: "./.env"
});

// if (process.env.DNS_SERVERS) {
//     dns.setServers(process.env.DNS_SERVERS.split(",").map((server) => server.trim()));
// }

connectDB()
.then(() => {
    // console.log("Connected to MongoDB successfully!");
    app.listen(process.env.PORT || 8000, () => {
        console.log(`Server is running on port ${process.env.PORT}`);
    });
})
.catch((error) => {
    console.log("Error connecting to MongoDB!!!:", error);
    // process.exit(1);
})

import { env } from "./src/config/env.js";
import { connectDB } from "./src/config/db.js";
import app from "./src/app.js";

try {
  await connectDB();
  const server = app.listen(env.port, () =>
    console.log(`Ankit CRM API running on http://localhost:${env.port}/api`)
  );
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`Port ${env.port} is already in use. Stop the other process or set PORT in .env.`);
    } else {
      console.error("Server error:", err.message);
    }
    process.exit(1);
  });
} catch (err) {
  console.error("Failed to start server:", err.message);
  process.exit(1);
}

import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();

const port = Number(process.env.PORT ?? 5000);

app.listen(port, () => {
  console.log(`🛒 Mon Panier Sénégal API démarrée sur http://localhost:${port}`);
  console.log(`📊 Health Check: http://localhost:${port}/api/health`);
});


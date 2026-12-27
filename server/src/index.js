import "dotenv/config";
import app from "./app.js";

// Locally this listens on a port; on Vercel the exported app is the handler.
if (!process.env.VERCEL) {
  const port = process.env.PORT || 8080;
  app.listen(port, () => console.log(`API running at http://localhost:${port}`));
}

export default app;

import "dotenv/config";
import app from "./app.js";

// Local server. On Vercel, api/index.js serves the same app.
const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`API running at http://localhost:${port}`));

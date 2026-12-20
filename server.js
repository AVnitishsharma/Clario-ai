import connectDB from "./src/config/db.js";
import app from "./src/app.js";

const PORT = process.env.PORT || 8000;

connectDB(); // Connect to the database

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

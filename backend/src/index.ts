import app from "./app";
import config from "../config/default";

app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});

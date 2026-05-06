const http = require("http");
const express = require("express");
const dotenv = require("dotenv");

const schedulerRoutes = require("./routes/scheduler.routes");
const { notFound } = require("./middleware/notFound");
const { errorHandler } = require("./middleware/errorHandler");
const { requestLogger } = require("./middleware/logging");

dotenv.config();

const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));
app.use(requestLogger);

app.use("/v1/maintenance", schedulerRoutes);

app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT || 3000);
const server = http.createServer(app);
server.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Vehicle Maintenance Scheduler listening on port ${port}`);
});


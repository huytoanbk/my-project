import express from "express";
import configViewEngine from "./config/viewEngine";
import initWebRoutes from "./routes/web";
import bodyParser from "body-parser";
const app = express();
const apiRoutes = require("./routes/app");
require("dotenv").config();

const PORT = process.env.PORT || 8080;

//config cors
app.use(function (req, res, next) {
  // Website you wish to allow to connect
  let allowOrigins = process.env.ALLOW_ORIGINS;
  if (allowOrigins) allowOrigins = allowOrigins.split(",");
  if (req.header("origin")) {
    res.setHeader(
      "Access-Control-Allow-Origin",
      allowOrigins.includes(req.header("origin").toLowerCase())
        ? req.headers.origin
        : "default"
    );
  }

  // Request methods you wish to allow
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS, PUT, PATCH, DELETE"
  );

  // Request headers you wish to allow
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-Requested-With,content-type, Authorization"
  );

  // Set to true if you need the website to include cookies in the requests sent
  // to the API (e.g. in case you use sessions)
  res.setHeader("Access-Control-Allow-Credentials", true);

  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  // Pass to next layer of middleware
  next();
});

//config view engine
configViewEngine(app);

//config body-parser
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

//test connection db
// connection();

// declare routes
app.use("/api/v1/", apiRoutes);

//init web routes
initWebRoutes(app);

app.use((req, res, next) => {
  console.log(">>> Check new request: ");
  console.log(">>> Host: " + req.hostname);
  console.log(">>> Path: " + req.path);
  console.log(">>> Method: " + req.method);
  next();
});

app.use((req, res) => {
  // middleware for handling when no matching route is found
  return res.send("404 not found!");
});

app.listen(PORT, () => {
  console.log(">>> React Ultimate Backend is running on the port = " + PORT);
});

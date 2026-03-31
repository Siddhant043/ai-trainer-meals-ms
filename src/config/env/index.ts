import "dotenv/config";
import { development } from "./development";
import { production } from "./production";
import { test } from "./test";

const env = process.env.NODE_ENV || "development";

export const config =
  env === "development"
    ? development
    : env === "production"
    ? production
    : test;

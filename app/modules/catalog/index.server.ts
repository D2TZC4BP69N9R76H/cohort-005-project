import { db } from "~/db";
import { getLandingPage, type Db } from "./lib/landing-page";

export type { LandingCourse, LandingPage } from "./lib/landing-page";

/**
 * The public course catalogue bound to a database. The app uses `catalog`,
 * which reads the app database; tests build their own against a test
 * database.
 */
export function createCatalog(database: Db) {
  return {
    /**
     * What the landing page shows: the three most recently published
     * courses with their lesson counts, and how many published courses and
     * categories with a published course there are. Draft and archived
     * courses never appear and never count.
     */
    landingPage() {
      return getLandingPage(database);
    },
  };
}

// Pure so a route importing this only for its loader doesn't pull the
// database into the client bundle (see `~/db`).
export const catalog = /* @__PURE__ */ createCatalog(db);

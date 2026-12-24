import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const EXPECTED_PROJECT = "fitness-60fbb";
const activeProject = process.env.GCLOUD_PROJECT;

if (activeProject !== EXPECTED_PROJECT) {
  console.error(
    `[BLOCKED] Refusing to deploy to Firebase project "${activeProject ?? "(unset)"}". Expected "${EXPECTED_PROJECT}".`,
  );
  console.error(
    `Run "firebase use default" or deploy with "npm run deploy" / "firebase deploy --project ${EXPECTED_PROJECT}".`,
  );
  process.exit(1);
}

const firebasercPath = resolve(process.cwd(), ".firebaserc");
const firebaserc = JSON.parse(readFileSync(firebasercPath, "utf8"));
const defaultProject = firebaserc?.projects?.default;

if (defaultProject !== EXPECTED_PROJECT) {
  console.error(
    `[BLOCKED] .firebaserc default project is "${defaultProject ?? "(unset)"}". Expected "${EXPECTED_PROJECT}".`,
  );
  process.exit(1);
}

console.log(`[OK] Verified Firebase deploy target: ${EXPECTED_PROJECT}`);

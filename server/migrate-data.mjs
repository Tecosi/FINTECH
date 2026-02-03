import { drizzle } from "drizzle-orm/mysql2";
import { processus } from "../drizzle/schema.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function migrateData() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL not set");
    process.exit(1);
  }

  const db = drizzle(process.env.DATABASE_URL);

  // Lire le fichier JSON
  const dataPath = path.join(__dirname, "../client/public/data/processus.json");
  const data = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

  console.log(`Migrating ${data.processus.length} processus...`);

  for (const proc of data.processus) {
    try {
      await db.insert(processus).values({
        id: proc.id,
        code: proc.code,
        nom: proc.nom,
        categorie: proc.categorie,
        responsable: proc.responsable,
        objectif: proc.objectif,
        description: proc.description,
        entrees: JSON.stringify(proc.entrees),
        sorties: JSON.stringify(proc.sorties),
        etapes: JSON.stringify(proc.etapes),
        indicateurs: JSON.stringify(proc.indicateurs),
        documents: JSON.stringify(proc.documents),
        problemes: JSON.stringify(proc.problemes),
        solutions: JSON.stringify(proc.solutions),
        logigramme: proc.logigramme,
      }).onDuplicateKeyUpdate({
        set: {
          code: proc.code,
          nom: proc.nom,
          categorie: proc.categorie,
          responsable: proc.responsable,
          objectif: proc.objectif,
          description: proc.description,
          entrees: JSON.stringify(proc.entrees),
          sorties: JSON.stringify(proc.sorties),
          etapes: JSON.stringify(proc.etapes),
          indicateurs: JSON.stringify(proc.indicateurs),
          documents: JSON.stringify(proc.documents),
          problemes: JSON.stringify(proc.problemes),
          solutions: JSON.stringify(proc.solutions),
          logigramme: proc.logigramme,
          updatedAt: new Date(),
        },
      });
      console.log(`✓ Migrated: ${proc.nom}`);
    } catch (error) {
      console.error(`✗ Failed to migrate ${proc.nom}:`, error);
    }
  }

  console.log("Migration complete!");
  process.exit(0);
}

migrateData();

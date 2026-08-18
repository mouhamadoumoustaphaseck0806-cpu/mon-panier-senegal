import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();

interface IngestRow {
  regionCode: string;
  categorieNom: string;
  annee: number;
  mois: number;
  valeurIndice: number;
  source?: string;
}

/**
 * Lit et parse un fichier CSV au format standard ANSD
 */
function parseCSV(filePath: string): IngestRow[] {
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/"/g, ""));
  const rows: IngestRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(",").map((p) => p.trim().replace(/"/g, ""));
    if (parts.length < 5) continue;

    const rowObj: any = {};
    headers.forEach((header, idx) => {
      rowObj[header] = parts[idx];
    });

    const regionCode = rowObj.region_code || parts[0];
    const categorieNom = rowObj.categorie_nom || parts[1];
    const annee = parseInt(rowObj.annee || parts[2], 10);
    const mois = parseInt(rowObj.mois || parts[3], 10);
    const valeurIndice = parseFloat(rowObj.valeur_indice || parts[4]);
    const source = rowObj.source || parts[5] || "ANSD - Import automatique";

    if (regionCode && categorieNom && !isNaN(annee) && !isNaN(mois) && !isNaN(valeurIndice)) {
      rows.push({ regionCode, categorieNom, annee, mois, valeurIndice, source });
    }
  }

  return rows;
}

/**
 * Ingestion principale
 */
async function runIngestion() {
  console.log("🚀 [ANSD Ingestion Module] Démarrage du traitement...");

  const importsDir = path.join(__dirname, "imports");
  if (!fs.existsSync(importsDir)) {
    fs.mkdirSync(importsDir, { recursive: true });
    console.log(`📁 Dossier créé : ${importsDir}`);
  }

  const files = fs.readdirSync(importsDir).filter((f) => f.endsWith(".csv"));
  if (files.length === 0) {
    console.log("ℹ️ Aucun fichier CSV trouvé dans /data/imports/.");
    return;
  }

  const categories = await prisma.categorieDepense.findMany();
  const catMap = new Map(categories.map((c) => [c.nom.toLowerCase().trim(), c.id]));

  let totalUpserted = 0;

  for (const file of files) {
    const fullPath = path.join(importsDir, file);
    console.log(`📄 Traitement de ${file}...`);

    const rows = parseCSV(fullPath);
    for (const row of rows) {
      const catId = catMap.get(row.categorieNom.toLowerCase().trim());
      if (!catId) {
        console.warn(`⚠️ Catégorie inconnue : "${row.categorieNom}" — ligne ignorée.`);
        continue;
      }

      const existing = await prisma.prixIndice.findFirst({
        where: {
          regionCode: row.regionCode,
          categorieId: catId,
          annee: row.annee,
          mois: row.mois,
        },
      });

      if (existing) {
        await prisma.prixIndice.update({
          where: { id: existing.id },
          data: {
            valeurIndice: row.valeurIndice,
            source: row.source,
          },
        });
      } else {
        await prisma.prixIndice.create({
          data: {
            regionCode: row.regionCode,
            categorieId: catId,
            annee: row.annee,
            mois: row.mois,
            valeurIndice: row.valeurIndice,
            source: row.source,
          },
        });
      }
      totalUpserted++;
    }
  }

  console.log(`✅ Ingestion terminée avec succès ! (${totalUpserted} indices traités)`);
}

runIngestion()
  .catch((err) => {
    console.error("❌ Erreur pendant l'ingestion :", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

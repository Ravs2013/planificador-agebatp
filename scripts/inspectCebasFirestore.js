import admin from "firebase-admin";
import fs from "fs";

const serviceAccountPath = "./serviceAccountKey.json";
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function run() {
  const snapshot = await db.collection("directorioCeba").get();
  console.log(`Found ${snapshot.docs.length} CEBAs in Firestore:`);
  snapshot.docs.forEach(doc => {
    const data = doc.data();
    console.log(`- ID: [${doc.id}], Nombre: ${data.nombre}, CM Avanzado: ${data.codigoModularAvanzado || data.codModular}, REI: ${data.rei}`);
  });
}

run().catch(console.error);

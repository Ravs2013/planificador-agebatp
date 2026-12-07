import admin from "firebase-admin";
import fs from "fs";

const serviceAccount = JSON.parse(fs.readFileSync("./serviceAccountKey.json", "utf8"));
if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

async function run() {
  const cebaSnap = await db.collection("directorioCeba").get();
  console.log(`Total CEBAs en Firestore: ${cebaSnap.docs.length}`);
  cebaSnap.docs.forEach((d, idx) => {
    const data = d.data();
    console.log(`${idx + 1}. ID: [${d.id}] | Nombre: "${data.nombre}" | FichaPendiente: ${data.fichaPendiente}`);
  });
}

run().catch(console.error);

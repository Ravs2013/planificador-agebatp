import admin from "firebase-admin";
import fs from "fs";

const serviceAccount = JSON.parse(fs.readFileSync("./serviceAccountKey.json", "utf8"));
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function run() {
  const snap = await db.collection("directorioCetpro").get();
  console.log(`Total CETPROs in Firestore: ${snap.size}`);
  snap.docs.forEach((d, idx) => {
    const data = d.data();
    console.log(`${idx + 1}. [${d.id}] ${data.nombre} | CM: ${data.codigoModular} | Dir: ${data.nombres || ''} ${data.apellidoPaterno || ''} | Estudiantes/Alumnos: ${data.alumnosCenso}`);
  });
}

run().catch(console.error);

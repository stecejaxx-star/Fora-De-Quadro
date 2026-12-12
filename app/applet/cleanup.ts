import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc, setDoc } from 'firebase/firestore';
import fs from 'fs';

const file = fs.readFileSync('./firebase-applet-config.json', 'utf8');
const config = JSON.parse(file);

const app = initializeApp(config);
// MUST INJECT DATABASE ID
const db = getFirestore(app, config.firestoreDatabaseId);

async function run() {
  console.log("Cleanup script running...");
  try {
    const reviewsRef = collection(db, 'community_reviews');
    const reviewsSnap = await getDocs(reviewsRef);
    for (let d of reviewsSnap.docs) {
      if (d.data().text?.toLowerCase().includes('top') || d.data().reviewText?.toLowerCase().includes('top')) {
        console.log("Deleting review:", d.id);
        await deleteDoc(doc(db, 'community_reviews', d.id));
      }
    }
    
    console.log("Looking for Entregador...");
    const castRef = collection(db, 'cast_members');
    const castSnap = await getDocs(castRef);
    for (let d of castSnap.docs) {
      if (d.data().name?.includes('Entregador') || d.data().role?.includes('Entregador')) {
        if (d.id.length < 8 && !d.id.includes('custom_')) { 
           if (d.data().name !== 'Lucas') {
              console.log("Marking character deleted:", d.id);
              await setDoc(doc(db, 'cast_members', d.id), { deleted: true }, { merge: true });
           }
        } else {
          console.log("Deleting character Entregador:", d.id);
          await deleteDoc(doc(db, 'cast_members', d.id));
        }
      }
    }
    
    console.log("Script Complete.");
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}
run();

import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';
import { getFirestore } from 'firebase/firestore';
import { functions as functionsFromConfig, db as dbFromConfig } from '../../firebase.config';

export const functions = functionsFromConfig;
export const db = dbFromConfig;

// Connect to emulator in development
// if (__DEV__) {
//   try {
//     connectFunctionsEmulator(functions, 'localhost', 5001);
//   } catch (error) {
//     // Emulator already connected
//     console.log('Functions emulator already connected');
//   }
// }

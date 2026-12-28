let cur=null;
export function getAuth(){return{get currentUser(){return cur}}}
export function onAuthStateChanged(a,cb){setTimeout(()=>cb(cur),10);return()=>{}}
export async function signInAnonymously(){cur={uid:sessionStorage.fakeuid||(sessionStorage.fakeuid='u'+Math.random().toString(36).slice(2,10)),providerData:sessionStorage.fakeguest?[]:[{providerId:'google.com',displayName:'Oyuncu'+Math.floor(Math.random()*900+100),email:'t@t'}],displayName:null};return{user:cur}}
export class GoogleAuthProvider{static credentialFromError(){return null}}
// misafir girisi: Google hesabi baglanmis gibi
export async function linkWithPopup(){delete sessionStorage.fakeguest;cur.providerData=[{providerId:'google.com',displayName:'Misafir Bey',email:'t@t'}];return{user:cur}}
export async function signInWithCredential(){}
export async function signOut(){cur=null}
export async function deleteUser(){cur=null}
export async function reauthenticateWithPopup(){}

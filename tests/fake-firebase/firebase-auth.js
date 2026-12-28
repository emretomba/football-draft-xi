let cur=null;
export function getAuth(){return{get currentUser(){return cur}}}
export function onAuthStateChanged(a,cb){setTimeout(()=>cb(cur),10);return()=>{}}
export async function signInAnonymously(){cur={uid:sessionStorage.fakeuid||(sessionStorage.fakeuid='u'+Math.random().toString(36).slice(2,10)),providerData:[],displayName:null};return{user:cur}}
export class GoogleAuthProvider{static credentialFromError(){return null}}
export async function linkWithPopup(){throw{code:'auth/popup-blocked'}}
export async function signInWithCredential(){}
export async function signOut(){cur=null}
export async function deleteUser(){cur=null}
export async function reauthenticateWithPopup(){}

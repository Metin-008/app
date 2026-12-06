import { loadAdminEntities,saveAdminEntities } from './admin-organization';
const seeds:Record<string,any[]>=Object.create(null);
export default {
 async getItem(key:string){const name=key.includes('hospitals')?'hospitals':'departments';const items=await loadAdminEntities(name,key,seeds[key]??[]);seeds[key]=items;return items.length?JSON.stringify(items):null},
 async setItem(key:string,value:string){const name=key.includes('hospitals')?'hospitals':'departments',next=JSON.parse(value);await saveAdminEntities(name,key,seeds[key]??[],next);seeds[key]=next},
};

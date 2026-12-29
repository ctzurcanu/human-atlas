/// <reference types="vite/client" />

/** Resolve public assets beneath the deployment path, including catalogue chunk URLs. */
export function assetUrl(path:string) {
 const file=path.replace(/^\/+/, '');
 const repositoryAssets=import.meta.env.VITE_FEMALE_TA98_ASSETS;
 if(repositoryAssets && (file==='models/female-ta98/atlas.json'||file==='models/male-ta98/atlas.json'))return import.meta.env.BASE_URL + file + '.gz';
 if(repositoryAssets && /^models\/(female-ta98|brain-ta98|sliced-vk)\/(geometry|textures)\//.test(file)) {
  return repositoryAssets + file;
 }
 return import.meta.env.BASE_URL + file;
}

/** Pages also keeps the original male JSON for existing clients. The female
 * original lives alongside its geometry at the same published revision. */
export function catalogueFallback(url:string){
 const match=/\/models\/(male|female)-ta98\/atlas\.json\.gz$/.exec(url);
 if(!match)return;
 if(match[1]==='male')return url.slice(0,-3);
 const assets=import.meta.env?.VITE_FEMALE_TA98_ASSETS;
 if(assets)return assets+'models/female-ta98/atlas.json';
}

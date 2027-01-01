/// <reference types="vite/client" />

/** Resolve public assets beneath the deployment path, including catalogue chunk URLs. */
export function assetUrl(path:string) {
 const file=path.replace(/^\/+/, '');
 const repositoryAssets=import.meta.env.VITE_FEMALE_TA98_ASSETS;
 if(repositoryAssets && (file==='models/female-ta98/atlas.json'||file==='models/male-ta98/atlas.json'))return import.meta.env.BASE_URL + file + '.gz';
 if(repositoryAssets && /^models\/(?:brain-ta98|sliced-vk)\/(?:geometry|textures)\//.test(file)) {
  return repositoryAssets + file;
 }
 return import.meta.env.BASE_URL + file;
}

// Older Pages deployments and interrupted transfers can use the same
// immutable file from the release, without changing catalogues.
export function geometryFallback(url:string){
 const assets=import.meta.env?.VITE_FEMALE_TA98_ASSETS;
 const base=import.meta.env?.BASE_URL;
 if(!assets||!base||!url.startsWith(base))return;
 const file=url.slice(base.length);
 if(/^models\/female-ta98\/geometry\/[a-z-]+-[a-f0-9]{16}\.bin\.gz$/.test(file))return assets+file;
}

/** Pages also keeps the original male JSON for existing clients. The female
 * original remains available from the same published revision. */
export function catalogueFallback(url:string){
 const match=/\/models\/(male|female)-ta98\/atlas\.json\.gz$/.exec(url);
 if(!match)return;
 if(match[1]==='male')return url.slice(0,-3);
 const assets=import.meta.env?.VITE_FEMALE_TA98_ASSETS;
 if(assets)return assets+'models/female-ta98/atlas.json';
}

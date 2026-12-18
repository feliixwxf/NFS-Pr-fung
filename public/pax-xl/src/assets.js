/* Asset IDs map to original PNG filenames; no external image requests. */
(() => {
  const entries = new Map();
  const previews = new Set();
  const rotations = new Map();
  const local = new Set();
  const ready = ["localhost","127.0.0.1","[::1]"].includes(window.location?.hostname)
    ? fetch("/api/local-pax-assets",{cache:"no-store"}).then(response=>response.ok?response.json():[])
      .then(files=>{
        if(!Array.isArray(files))return [];
        for(const file of files)if(typeof file==="string"&&/^[a-z0-9][a-z0-9-]*\.png$/.test(file))local.add(file);
        return [...local];
      }).catch(()=>[])
    : Promise.resolve([]);
  function register(manifest) {
    for (const [id, file] of Object.entries(manifest ?? {})) {
      if (typeof file === "string" && /^[^/\\]+\.png$/i.test(file)) entries.set(id, file);
    }
  }
  function url(record) {
    const publicFile = entries.get(record?.assetId) ?? entries.get(record?.name);
    if(publicFile)return "./assets/" + encodeURIComponent(publicFile);
    const original=local.has(record?.assetId)?record.assetId:
      local.size&&record?window.PAX_CATALOG?.matchImage(record,[...local]):undefined;
    if (original) return "/api/local-pax-assets?file=" + encodeURIComponent(original);
    const file = record&&window.PAX_CATALOG?.matchImage(record,[...entries.values()]);
    return file ? "./assets/" + encodeURIComponent(file) : "";
  }
  function registerPreviews(files) {
    for (const file of files) if (/^[\w-]+\.png$/.test(file)) previews.add("./assets/" + encodeURIComponent(file));
  }
  function photo(record, className = "", src = url(record)) {
    if (!src) return null;
    const img = document.createElement("img");
    img.className = className;
    img.alt = record.name || "";
    img.decoding = "async";
    if(className==="pax-stock-photo")img.loading="lazy";
    if (previews.has(src) && ["pax-scene-photo","pax-drag-photo","pax-stock-photo"].includes(className)) {
      img.addEventListener("error", () => { img.src = src; }, { once: true });
      img.src = src.replace("./assets/", "./assets/preview/");
    } else img.src = src;
    return img;
  }
  function uprightRotation(image, source) {
    if (!source) return measureRotation(image);
    if (!rotations.has(source)) rotations.set(source, measureRotation(image));
    return rotations.get(source);
  }
  function measureRotation(image) {
    const horizontal=image.naturalWidth>image.naturalHeight;
    try {
      const sample=document.createElement("canvas");
      sample.width=horizontal?100:32;
      sample.height=horizontal?32:100;
      const ctx=sample.getContext("2d",{willReadFrequently:true});
      ctx.drawImage(image,0,0,sample.width,sample.height);
      const {data}=ctx.getImageData(0,0,sample.width,sample.height);
      const widths=Array(100).fill(0);
      for(let y=0;y<sample.height;y++)for(let x=0;x<sample.width;x++)
        if(data[(y*sample.width+x)*4+3]>100)widths[horizontal?x:y]++;
      const first=widths.findIndex(n=>n>=3),last=widths.findLastIndex(n=>n>=3);
      if(first>=0&&last-first>=20){
        const average=(start,end)=>{
          const a=Math.round(first+(last-first)*start),b=Math.round(first+(last-first)*end);
          return widths.slice(a,b+1).reduce((sum,n)=>sum+n,0)/(b-a+1);
        };
        const start=average(.09,.26),end=average(.74,.91);
        if(horizontal)return start<end*.85?Math.PI/2:-Math.PI/2;
        if(end<start*.85)return Math.PI;
      }
    } catch { /* Missing pixel access: use the common original orientation. */ }
    return horizontal?-Math.PI/2:0;
  }
  window.PAX_ASSETS = { register, registerPreviews, photo, url, ready, uprightRotation, publicFiles:()=>[...new Set(entries.values())] };
})();

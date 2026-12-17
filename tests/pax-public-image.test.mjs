import test from "node:test";
import assert from "node:assert/strict";
import { resolvePublicPaxImage } from "../app/lib/pax-public-image.ts";

test("resolves saved public names and exact pack variants without publishing private text",()=>{
  const files=["nitrolingual-akut-0-4mg.png","amiodaron-150mg-3ml.png","amiodaron-150mg-5ml.png"];
  assert.equal(resolvePublicPaxImage({name:"Nitrolingual akut 0,4 mg"},files),files[0]);
  assert.equal(resolvePublicPaxImage({name:"Cordarex",activeIngredient:"Amiodaron",strengthMg:150,volumeMl:3},files),files[1]);
  assert.equal(resolvePublicPaxImage({name:"Cordarex",activeIngredient:"Amiodaron",strengthMg:150,volumeMl:4},files),undefined);
  assert.equal(resolvePublicPaxImage({assetId:"private.png"},files),undefined);
});

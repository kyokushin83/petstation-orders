import assert from 'node:assert/strict';
import {readFile,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import ts from 'typescript';
const temp=await mkdtemp(join(tmpdir(),'petstation-unit-test-'));
let module;
try {
  for(const name of ['domain','units']) {
    const source=await readFile(new URL(`../lib/${name}.ts`,import.meta.url),'utf8');
    const output=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText.replaceAll("'./domain'","'./domain.mjs'");
    await writeFile(join(temp,`${name}.mjs`),output);
  }
  module=await import(pathToFileURL(join(temp,'units.mjs')).href);
} finally {await rm(temp,{recursive:true,force:true});}
const {emptyUnits,addMapping,addOpening,balance,cancelOpening}=module;
const products=[{sku:'b',barcode:'0012345678901',name:'상자',category:'빌롱',stock:2,sales30:1,unitPrice:3000,recommended:0},{sku:'e',barcode:'0012345678902',name:'낱개',category:'닥터맘마',stock:8,sales30:30,unitPrice:100,recommended:0}];
let state=addMapping(emptyUnits(),{id:'mapping-test',boxBarcode:products[0].barcode,eachBarcode:products[1].barcode,packSize:30},products);
assert.equal(balance(state.mappings[0],state,products).totalUnits,68);assert.equal(balance(state.mappings[0],state,products).salesUnits30,60);
state=addOpening(state,{id:'test-opening',mappingId:'mapping-test',boxes:1},products,'test');
let b=balance(state.mappings[0],state,products);assert.equal(b.boxStock,1);assert.equal(b.eachStock,38);assert.equal(b.totalUnits,68);assert.equal(b.salesUnits30,60);
assert.throws(()=>addOpening(state,{id:'too-many',mappingId:'mapping-test',boxes:2},products,'test'));
assert.throws(()=>addOpening(state,{id:'test-opening',mappingId:'mapping-test',boxes:1},products,'test'));
assert.throws(()=>addMapping(state,{id:'again',boxBarcode:products[0].barcode,eachBarcode:products[1].barcode,packSize:30},products));
state=cancelOpening(state,'test-opening',products);b=balance(state.mappings[0],state,products);assert.equal(b.boxStock,2);assert.equal(b.eachStock,8);assert.equal(b.totalUnits,68);
assert.throws(()=>cancelOpening(state,'test-opening',products));
console.log('PASS: 1박스30개 전환, 총재고 보존, 판매량 불변, 초과개봉·중복등록·중복연결 차단, 취소 복원. 실제 재고변경 없음.');

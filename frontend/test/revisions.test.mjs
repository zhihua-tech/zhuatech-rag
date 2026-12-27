
/* 上海如静知华信息科技有限公司 · https://www.zhuatech.cn/ 商业授权或定制开发请微信添加微信号zhuatech或zhuatech2进行咨询。 */
import test from 'node:test'
import assert from 'node:assert/strict'
import {deltas} from '../public/desk-utils.js'
const sample={"locked": ["requiredPct", "claims"], "hint": "列出失效引用的替换来源及对应论断", "issue": {"id": "ITEM-001", "claims": "10", "supported": "9", "sources": "5", "expired": "0", "revoked": "1", "requiredPct": "90"}, "corrected": {"id": "ITEM-001", "claims": "10", "supported": "9", "sources": "5", "expired": "0", "revoked": "0", "requiredPct": "90"}, "urgent": 1, "regular": 3}
const fields=Object.keys(sample.issue).map(key=>({key,label:key,type:'TEXT'}))
test('核对异常与修正值，保留业务口径和原始输入',()=>{
 const original={input:{...sample.issue}},latest={input:{...sample.corrected}}
 const delta=deltas(fields,sample.locked,original,latest)
 assert.ok(delta.some(f=>f.changed))
 assert.equal(delta.some(f=>f.changed&&f.fixed),false)
 assert.deepEqual(original.input,sample.issue)
 const lock=sample.locked[0]
 const other={input:{...sample.corrected,[lock]:'不可覆盖'}}
 assert.ok(deltas(fields,sample.locked,original,other).some(f=>f.key===lock&&f.changed&&f.fixed))
})
test('十进制等值、长整数、缺失值和编号不做模糊匹配',()=>{
 const cols=[{key:'x',type:'NUMBER'}]
 const eq=(x,y)=>deltas(cols,[],{input:{x}},{input:{x:y}})[0].changed
 assert.equal(eq('99.90','99.9'),false)
 assert.equal(eq('9007199254740992','9007199254740993'),true)
 assert.throws(()=>deltas(cols,[],{input:{}},{input:{x:'0'}}))
 assert.equal(deltas([{key:'id'}],[],{input:{id:'001'}},{input:{id:'1'}})[0].changed,true)
})

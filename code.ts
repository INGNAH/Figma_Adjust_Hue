figma.showUI(__html__,{width:360,height:510});
const key='1574fe4f-c9ae-4a18-af82-c300da049435', dataKey='hue-live-v1';
type Saved={version:1; index:number; base:string; current:string; angle:number; backup:number; ranges?:number[]};
let generation=0;
let target:{id:string;token:number;fills:string;saved:Saved}|null=null;
async function load(){
 const token=++generation;target=null;figma.ui.postMessage({type:'clear'});
 try{
 const selection=figma.currentPage.selection;
 if(selection.length!==1)throw Error('请选择一张图片');
 const n=selection[0];
 if(!('fills'in n)||n.fills===figma.mixed)throw Error('请选择带图片填充的图层');
 const index=n.fills.findIndex(p=>p.type==='IMAGE'&&p.visible!==false&&!!p.imageHash);
 if(index<0)throw Error('所选图层没有可见图片填充');
 const p=n.fills[index] as ImagePaint;
 let saved:Saved|null=null;
 try{const v=JSON.parse(n.getPluginData(dataKey));if(v.version===1&&v.index===index&&v.current===p.imageHash&&typeof v.base==='string'&&Number.isFinite(v.angle))saved=v;}catch{}
 if(!saved)saved={version:1,index,base:p.imageHash!,current:p.imageHash!,angle:0,backup:-1};
 const img=figma.getImageByHash(saved.base);
 if(!img)throw Error('原始图片不可用');
 const size=await img.getSizeAsync();if(size.width*size.height>16000000)throw Error('请使用不超过1600万像素的图片');
 const bytes=await img.getBytesAsync();if(token!==generation)return;
 target={id:n.id,token,fills:JSON.stringify(n.fills),saved};
 figma.ui.postMessage({type:'image',bytes,token,name:n.name,angle:saved.angle,ranges:saved.ranges});
 }catch(e){if(token===generation)figma.ui.postMessage({type:'error',text:String(e)});}
}
figma.on('selectionchange',()=>{void load()});
figma.ui.onmessage=async m=>{
 if(m.type==='resize'){if(Number.isFinite(m.height))figma.ui.resize(360,Math.max(350,Math.min(900,m.height)));return}
 if(m.type==='ready'){await load();return}
 if(m.type!=='apply')return;
 try{
 const t=target;if(!t||m.token!==t.token)return;
 const n=await figma.getNodeByIdAsync(t.id);
 if(target!==t)return;
 if(!n||!('fills'in n)||n.fills===figma.mixed||JSON.stringify(n.fills)!==t.fills)throw Error('图层已被其他操作修改，请重新选择图片');
 if(!Array.isArray(m.angle)||m.angle.length!==7||m.angle.some((v:number)=>!Number.isFinite(v)||Math.abs(v)>180))throw Error('色相数值无效');
 const isZero=m.angle.every((v:number)=>v===0);
 if(!isZero&&(!(m.bytes instanceof Uint8Array)||m.bytes.length>100000000))throw Error('图片数据无效');
 const hash=isZero?t.saved.base:figma.createImage(m.bytes).hash;
 const fills:Paint[]=n.fills.map(p=>({...p}));
 let backup=t.saved.backup;
 if(backup<0||!fills[backup]||fills[backup].type!=='IMAGE'||(fills[backup] as ImagePaint).imageHash!==t.saved.base||fills[backup].visible!==false){
 backup=fills.length;fills.push({type:'IMAGE',imageHash:t.saved.base,scaleMode:'FILL',visible:false});
 }
 fills[t.saved.index]={...fills[t.saved.index],imageHash:hash} as ImagePaint;
 const saved:Saved={...t.saved,current:hash,angle:m.angle[0],ranges:m.angle.slice(),backup};
 n.fills=fills;n.setPluginData(dataKey,JSON.stringify(saved));
 t.saved=saved;t.fills=JSON.stringify(n.fills);
 try{n.setRelaunchData({[key]:''})}catch{}
 figma.commitUndo();
 figma.ui.postMessage({type:'done',token:m.token,angle:m.angle});
 }catch(e){if(target&&m.token===target.token)figma.ui.postMessage({type:'error',token:m.token,text:String(e)});}
};
try{figma.root.setRelaunchData({[key]:''})}catch{}
void load();

import{t as e}from"./chunk-GTKDMUJJ-BP6Osg1T.js";import"./chunk-6BY5RJGC-CsyKP7pL.js";import"./chunk-YPUTD6PB-CblNMp2O.js";import"./chunk-5ZJXQJOJ-B2nUUTy1.js";import"./chunk-JVB3IFOF-JUjTpUh9.js";import"./chunk-DDW4HWGY-BS6osvDW.js";import{t}from"./chunk-4KE642ED-kAOYHOEM.js";import{t as n}from"./chunk-TYETAW3D-DvDLQM5M.js";import"./chunk-ZWYQHTDX-Dy3xwm1e.js";import"./chunk-NA3436M7-NmsRst8i.js";import"./chunk-RRF4A5XS-Derf--U7.js";import{C as r,I as i,Kt as a,Lt as o,P as s,Ut as c,b as l,f as u,kt as d,o as f,u as p}from"./chunk-ZKYS2E5M-BXdme4Ic.js";import{t as m}from"./chunk-MEBTFSOL-L24gmWXp.js";import"./chunk-TI4EEUUG-s4AU1spC.js";import{o as h}from"./chunk-YM3XIQPS-DhF9z_ET.js";import"./chunk-SWO474TD-BQTy7YTr.js";import"./chunk-237OD7E6-CFYjI4be.js";var g={packet:[]},_=structuredClone(g),v=d.packet,y=e(()=>{let e=h({...v,...p().packet});return e.showBits&&(e.paddingY+=10),e},`getConfig`),b=e(()=>_.packet,`getPacket`),x={pushWord:e(e=>{e.length>0&&_.packet.push(e)},`pushWord`),getPacket:b,getConfig:y,clear:e(()=>{s(),_=structuredClone(g)},`clear`),setAccTitle:c,getAccTitle:a,setDiagramTitle:r,getDiagramTitle:l,getAccDescription:u,setAccDescription:f},S=1e4,C=e(e=>{t(e,x);let n=-1,r=[],i=1,{bitsPerRow:a}=x.getConfig();for(let{start:t,end:s,label:c}of e.blocks){if(s&&s<t)throw Error(`Packet block ${t} - ${s} is invalid. End must be greater than start.`);if(t!==n+1)throw Error(`Packet block ${t} - ${s??t} is not contiguous. It should start from ${n+1}.`);for(n=s??t,o.debug(`Packet block ${t} - ${n} with label ${c}`);r.length<=a+1&&x.getPacket().length<S;){let[e,n]=w({start:t,end:s,label:c},i,a);if(r.push(e),e.end+1===i*a&&(x.pushWord(r),r=[],i++),!n)break;({start:t,end:s,label:c}=n)}}x.pushWord(r)},`populate`),w=e((e,t,n)=>{if(e.end===void 0&&(e.end=e.start),e.start>e.end)throw Error(`Block start ${e.start} is greater than block end ${e.end}.`);return e.end+1<=t*n?[e,void 0]:[{start:e.start,end:t*n-1,label:e.label},{start:t*n,end:e.end,label:e.label}]},`getNextFittingBlock`),T={parse:e(async e=>{let t=await n(`packet`,e);o.debug(t),C(t)},`parse`)},E=e((e,t,n,r)=>{let a=r.db,o=a.getConfig(),{rowHeight:s,paddingY:c,bitWidth:l,bitsPerRow:u}=o,d=a.getPacket(),f=a.getDiagramTitle(),p=s+c,h=p*(d.length+1)-(f?0:s),g=l*u+2,_=m(t);_.attr(`viewbox`,`0 0 ${g} ${h}`),i(_,h,g,o.useMaxWidth);for(let[e,t]of d.entries())D(_,t,e,o);_.append(`text`).text(f).attr(`x`,g/2).attr(`y`,h-p/2).attr(`dominant-baseline`,`middle`).attr(`text-anchor`,`middle`).attr(`class`,`packetTitle`)},`draw`),D=e((e,t,n,{rowHeight:r,paddingX:i,paddingY:a,bitWidth:o,bitsPerRow:s,showBits:c})=>{let l=e.append(`g`),u=n*(r+a)+a;for(let e of t){let t=e.start%s*o+1,n=(e.end-e.start+1)*o-i;if(l.append(`rect`).attr(`x`,t).attr(`y`,u).attr(`width`,n).attr(`height`,r).attr(`class`,`packetBlock`),l.append(`text`).attr(`x`,t+n/2).attr(`y`,u+r/2).attr(`class`,`packetLabel`).attr(`dominant-baseline`,`middle`).attr(`text-anchor`,`middle`).text(e.label),!c)continue;let a=e.end===e.start,d=u-2;l.append(`text`).attr(`x`,t+(a?n/2:0)).attr(`y`,d).attr(`class`,`packetByte start`).attr(`dominant-baseline`,`auto`).attr(`text-anchor`,a?`middle`:`start`).text(e.start),a||l.append(`text`).attr(`x`,t+n).attr(`y`,d).attr(`class`,`packetByte end`).attr(`dominant-baseline`,`auto`).attr(`text-anchor`,`end`).text(e.end)}},`drawWord`),O={draw:E},k={byteFontSize:`10px`,startByteColor:`black`,endByteColor:`black`,labelColor:`black`,labelFontSize:`12px`,titleColor:`black`,titleFontSize:`14px`,blockStrokeColor:`black`,blockStrokeWidth:`1`,blockFillColor:`#efefef`},A={parser:T,db:x,renderer:O,styles:e(({packet:e}={})=>{let t=h(k,e);return`
	.packetByte {
		font-size: ${t.byteFontSize};
	}
	.packetByte.start {
		fill: ${t.startByteColor};
	}
	.packetByte.end {
		fill: ${t.endByteColor};
	}
	.packetLabel {
		fill: ${t.labelColor};
		font-size: ${t.labelFontSize};
	}
	.packetTitle {
		fill: ${t.titleColor};
		font-size: ${t.titleFontSize};
	}
	.packetBlock {
		stroke: ${t.blockStrokeColor};
		stroke-width: ${t.blockStrokeWidth};
		fill: ${t.blockFillColor};
	}
	`},`styles`)};export{A as diagram};
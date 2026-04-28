import{t as e}from"./chunk-GTKDMUJJ-BP6Osg1T.js";import"./chunk-6BY5RJGC-CsyKP7pL.js";import"./chunk-YPUTD6PB-CblNMp2O.js";import"./chunk-5ZJXQJOJ-B2nUUTy1.js";import"./chunk-JVB3IFOF-JUjTpUh9.js";import"./chunk-DDW4HWGY-BS6osvDW.js";import{t}from"./chunk-4KE642ED-kAOYHOEM.js";import{t as n}from"./chunk-TYETAW3D-DvDLQM5M.js";import"./chunk-ZWYQHTDX-Dy3xwm1e.js";import"./chunk-NA3436M7-NmsRst8i.js";import"./chunk-RRF4A5XS-Derf--U7.js";import{B as r,C as i,I as a,Kt as o,Lt as s,P as c,Q as l,Ut as u,Wt as d,b as f,f as p,g as m,kt as h,o as g}from"./chunk-ZKYS2E5M-BXdme4Ic.js";import{t as _}from"./chunk-MEBTFSOL-L24gmWXp.js";import"./chunk-TI4EEUUG-s4AU1spC.js";import{c as v,o as y}from"./chunk-YM3XIQPS-DhF9z_ET.js";import"./chunk-SWO474TD-BQTy7YTr.js";import"./chunk-237OD7E6-CFYjI4be.js";var b=h.pie,x={sections:new Map,showData:!1,config:b},S=x.sections,C=x.showData,w=structuredClone(b),T={getConfig:e(()=>structuredClone(w),`getConfig`),clear:e(()=>{S=new Map,C=x.showData,c()},`clear`),setDiagramTitle:i,getDiagramTitle:f,setAccTitle:u,getAccTitle:o,setAccDescription:g,getAccDescription:p,addSection:e(({label:e,value:t})=>{S.has(e)||(S.set(e,t),s.debug(`added new section: ${e}, with value: ${t}`))},`addSection`),getSections:e(()=>S,`getSections`),setShowData:e(e=>{C=e},`setShowData`),getShowData:e(()=>C,`getShowData`)},E=e((e,n)=>{t(e,n),n.setShowData(e.showData),e.sections.map(n.addSection)},`populateDb`),D={parse:e(async e=>{let t=await n(`pie`,e);s.debug(t),E(t,T)},`parse`)},O=e(e=>`
  .pieCircle{
    stroke: ${e.pieStrokeColor};
    stroke-width : ${e.pieStrokeWidth};
    opacity : ${e.pieOpacity};
  }
  .pieOuterCircle{
    stroke: ${e.pieOuterStrokeColor};
    stroke-width: ${e.pieOuterStrokeWidth};
    fill: none;
  }
  .pieTitleText {
    text-anchor: middle;
    font-size: ${e.pieTitleTextSize};
    fill: ${e.pieTitleTextColor};
    font-family: ${e.fontFamily};
  }
  .slice {
    font-family: ${e.fontFamily};
    fill: ${e.pieSectionTextColor};
    font-size:${e.pieSectionTextSize};
    // fill: white;
  }
  .legend text {
    fill: ${e.pieLegendTextColor};
    font-family: ${e.fontFamily};
    font-size: ${e.pieLegendTextSize};
  }
`,`getStyles`),k=e(e=>{let t=[...e.entries()].map(e=>({label:e[0],value:e[1]})).sort((e,t)=>t.value-e.value);return d().value(e=>e.value)(t)},`createPieArcs`),A={parser:D,db:T,renderer:{draw:e((e,t,n,i)=>{s.debug(`rendering pie chart
`+e);let o=i.db,c=m(),u=y(o.getConfig(),c.pie),d=_(t),f=d.append(`g`);f.attr(`transform`,`translate(225,225)`);let{themeVariables:p}=c,[h]=v(p.pieOuterStrokeWidth);h??=2;let g=u.textPosition,b=l().innerRadius(0).outerRadius(185),x=l().innerRadius(185*g).outerRadius(185*g);f.append(`circle`).attr(`cx`,0).attr(`cy`,0).attr(`r`,185+h/2).attr(`class`,`pieOuterCircle`);let S=o.getSections(),C=k(S),w=r([p.pie1,p.pie2,p.pie3,p.pie4,p.pie5,p.pie6,p.pie7,p.pie8,p.pie9,p.pie10,p.pie11,p.pie12]);f.selectAll(`mySlices`).data(C).enter().append(`path`).attr(`d`,b).attr(`fill`,e=>w(e.data.label)).attr(`class`,`pieCircle`);let T=0;S.forEach(e=>{T+=e}),f.selectAll(`mySlices`).data(C).enter().append(`text`).text(e=>(e.data.value/T*100).toFixed(0)+`%`).attr(`transform`,e=>`translate(`+x.centroid(e)+`)`).style(`text-anchor`,`middle`).attr(`class`,`slice`),f.append(`text`).text(o.getDiagramTitle()).attr(`x`,0).attr(`y`,-400/2).attr(`class`,`pieTitleText`);let E=f.selectAll(`.legend`).data(w.domain()).enter().append(`g`).attr(`class`,`legend`).attr(`transform`,(e,t)=>{let n=22*w.domain().length/2;return`translate(216,`+(t*22-n)+`)`});E.append(`rect`).attr(`width`,18).attr(`height`,18).style(`fill`,w).style(`stroke`,w),E.data(C).append(`text`).attr(`x`,22).attr(`y`,14).text(e=>{let{label:t,value:n}=e.data;return o.getShowData()?`${t} [${n}]`:t});let D=512+Math.max(...E.selectAll(`text`).nodes().map(e=>e?.getBoundingClientRect().width??0));d.attr(`viewBox`,`0 0 ${D} 450`),a(d,450,D,u.useMaxWidth)},`draw`)},styles:O};export{A as diagram};
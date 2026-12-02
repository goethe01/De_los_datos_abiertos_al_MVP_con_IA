"use client";
import { useEffect, useState } from "react";
import { Cards, GradosView, SaberView, Sources, TerritoriosView } from "./Views";
import { numero, porcentaje, type Resumen, type Grados, type Saber, type Fuentes, type Territorios } from "./data";
import "./utilities.css";
import "./dashboard.css";

const sections = {resumen:"Inicio", territorios:"Deserción educativa", grados:"Análisis por grado", correlacion:"Relación con Saber 11", fuentes:"Acerca del proyecto"};
type Page = keyof typeof sections;
const names = ["Popular","Santa Cruz","Manrique","Aranjuez","Castilla","Doce de Octubre","Robledo","Villa Hermosa","Buenos Aires","La Candelaria","Laureles-Estadio","La América","San Javier","El Poblado","Guayabal","Belén","San Sebastián de Palmitas","San Cristóbal","Altavista","San Antonio de Prado","Santa Elena"];
type Payload = { datos:unknown, meta?:{fuentes?:{origen:string,fecha_corte_respaldo?:string}[]} };
function Home({data:d}:{data:Resumen}) {
  return <><p className="intro">Explora cómo varió la deserción escolar entre los territorios de Medellín y qué relación tuvo con los resultados de Saber 11.</p><Cards items={[["Deserción regular",porcentaje(d.ciudad.tasa_desercion_regular_pct)],["Estudiantes matriculados",numero(d.ciudad.matricula)],["Establecimientos",numero(d.ciudad.establecimientos)]]}/>
  <section><h2>Explorar los datos</h2><div className="explore">{(["territorios","grados","correlacion"] as const).map((p,i)=><a href={"#"+p} key={p}><strong>{sections[p]} ↗</strong><span>{["Compara comunas y corregimientos en el mapa.","Identifica los grados con mayor deserción.","Compara las tasas con el desempeño académico."][i]}</span></a>)}</div></section>
  <section><h2>Hallazgos de la ciudad</h2>{d.hallazgos.map(h=><p key={h.id}>{h.texto}</p>)}</section></>;
}
function Screen({page}:{page:Page}) {
  const [filters,setFilters]=useState<Record<string,string>>({});
  const change=(key:string,value:string)=>setFilters(f=>({...f,[key]:value}));
  const query=new URLSearchParams(Object.entries(filters).filter(([,v])=>v)).toString();
  const url="/api/"+page+(query?"?"+query:"");
  const [retry,setRetry]=useState(0);
  const [result,setResult]=useState<{key:string,payload?:Payload,error?:string}>();
  const key=url+"#"+retry;
  useEffect(()=>{
    const ctrl=new AbortController();
    async function request(){
      try {
        const r=await fetch(url,{signal:ctrl.signal}); const payload=await r.json();
        if(!r.ok)throw new Error(payload.error?.mensaje ?? "La consulta falló.");
        if(!ctrl.signal.aborted)setResult({key,payload});
      }catch(e){if(!ctrl.signal.aborted)setResult({key,error:e instanceof Error?e.message:"Error de conexión."})}
    }
    void request(); return ()=>ctrl.abort();
  },[url,key]);
  const payload=result?.key===key?result.payload:undefined;
  const error=result?.key===key?result.error:undefined;
  const backup=payload?.meta?.fuentes?.find(f=>f.origen==="respaldo");
  const filtering=page==="grados"||page==="territorios";
  const options=(k:string,label:string,items:[string,string][]) => <label>{label}<select value={filters[k]??""} onChange={e=>change(k,e.target.value)}>{items.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>;
  return <main id="contenido" className="min-w-0 antialiased"><header><p>Medellín · Educación · 2017</p><h1 className="text-balance">{page==="resumen"?"Panorama educativo":sections[page]}</h1></header>
  {filtering && <section className="filters">{options("tipo","Tipo de deserción",[["","Regular (sin CLEI)"],["total","Total (incluye CLEI)"]])}
  {options("sector","Sector",[["","Todos"],["oficial","Oficial"],["no oficial","No oficial"],["cobertura contratada","Cobertura contratada"],["regimen especial","Régimen especial"]])}
  {options("sexo","Sexo",[["","Ambos"],["hombres","Hombres"],["mujeres","Mujeres"]])}
  {options("comuna","Territorio",[["","Todos"],...names.map((n,i):[string,string]=>[String(i<16?i+1:50+(i-16)*10),n])])}<button onClick={()=>setFilters({})}>Restablecer</button></section>}
  {error?<section role="alert"><p>{error}</p><button onClick={()=>setRetry(n=>n+1)}>Reintentar</button></section>:!payload?<p role="status">Cargando datos…</p>:<>
    {backup && <p className="notice" role="status">Mostrando la copia de respaldo {backup.fecha_corte_respaldo}.</p>}
    {filtering && (payload.datos as Grados).sin_resultados?<p role="status">No hay registros para esta combinación de filtros.</p>:<>
    {page==="resumen" && <Home data={payload.datos as Resumen}/>}
    {page==="grados" && <GradosView data={payload.datos as Grados}/>}
    {page==="territorios" && <TerritoriosView data={payload.datos as Territorios} select={v=>change("comuna",v)}/>}
    {page==="correlacion" && <SaberView data={payload.datos as Saber}/>}
    {page==="fuentes" && <Sources data={payload as unknown as Fuentes}/>}</>}</>}
  </main>;
}
export default function Dashboard() {
  const [page,setPage]=useState<Page>("resumen");
  useEffect(()=>{function sync(){const hash=location.hash.slice(1);setPage(Object.prototype.hasOwnProperty.call(sections,hash)?hash as Page:"resumen")}sync();window.addEventListener("hashchange",sync);return ()=>window.removeEventListener("hashchange",sync)},[]);
  return <div className="edu"><aside><a className="brand" href="#resumen">EDUFOCO <small>Medellín</small></a><nav aria-label="Secciones">{Object.entries(sections).map(([p,title])=><a key={p} aria-current={page===p?"page":undefined} href={"#"+p}>{title}</a>)}</nav></aside><Screen key={page} page={page}/></div>;
}

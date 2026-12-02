import { useEffect, useRef, useState } from "react";
// Límites simplificados de GeoMedellín, copia de Cespial/observatorio-concejo-medellin/public/geojson/comunas-medellin.geojson.
import paths from "./limites.json";
import { numero, porcentaje, type Grados, type Territorios, type Saber, type Fuentes } from "./data";

export function Cards({items}:{items:[string,string][]}) {
  return <dl className="cards">{items.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}
export function GradosView({data}:{data:Grados}) {
  const {grados,tarjetas} = data;
  const max = Math.max(1,...grados.map(g=>g.tasa_desercion_pct ?? 0));
  return <><Cards items={[["Grado con mayor tasa",tarjetas.grado_mayor_desercion?.etiqueta ?? "Sin información"],["Mayor tasa",porcentaje(tarjetas.tasa_mas_alta_pct)],["Grados analizados",numero(tarjetas.grados_analizados)]]}/>
  <section><h2>Deserción por grado</h2><div className="scroll"><table><thead><tr>{["Grado","Tasa de deserción","Matrícula","Desertores"].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{grados.map(g=><tr key={g.clave}><th scope="row">{g.etiqueta}</th><td>{g.suprimido?"Dato protegido":porcentaje(g.tasa_desercion_pct)}{g.tasa_desercion_pct!=null && <i className="bar" style={{width:g.tasa_desercion_pct/max*100+"%"}}/>}{g.muestra_pequena && <small>Muestra pequeña</small>}</td><td>{numero(g.matricula)}</td><td>{g.suprimido?"< 5":numero(g.desertores)}</td></tr>)}</tbody></table></div></section>
  <section><h2>Hallazgos</h2>{data.hallazgos.map(h=><p key={h}>{h}</p>)}</section></>;
}
export function TerritoriosView({data,select}:{data:Territorios,select:(code:string)=>void}) {
  const [failed,setFailed] = useState(false);
  const group = useRef<SVGGElement>(null);
  const [box,setBox] = useState("0 0 350 350");
  useEffect(()=>{if(group.current && paths.length){const b=group.current.getBBox();if(b.width)setBox([b.x-4,b.y-4,b.width+8,b.height+8].join(" "));else setFailed(true)}},[data.territorios]);
  const {tarjetas:t,seleccionado:s}=data;
  const colors=["#c9e8df","#87c9b5","#409c86","#146957","#10463e"];
  const shade=(v:number|null)=>v==null?"#d4d7d6":colors[Math.min(4,Math.floor(v))];
  return <><Cards items={[["Tasa general",porcentaje(t.tasa_general_pct)],["Desertores",numero(t.desertores)],["Mayor tasa territorial",t.territorio_mayor_tasa?.comuna_nombre ?? "Sin información"]]} />
  <section><h2>Mapa de deserción</h2>{failed?<p>Cartografía no disponible. Puedes elegir un territorio en el selector.</p>:!paths.length?<p>Cargando cartografía…</p>:<><svg className="map" viewBox={box} aria-label="Tasa de deserción por territorio"><g ref={group}>{paths.map(p=>{const row=data.territorios.find(r=>r.comuna_cod===p.code);return row && <path key={p.code} d={p.path} fill={shade(row.tasa_desercion_pct)} stroke={s?.comuna_cod===p.code?"#172c28":"white"} strokeWidth={s?.comuna_cod===p.code?1.7:0.6} onClick={()=>select(String(p.code))}><title>{row.comuna_nombre} · {porcentaje(row.tasa_desercion_pct)}</title></path>})}</g></svg><p className="legend">{["< 1 %","1 a < 2 %","2 a < 3 %","3 a < 4 %","≥ 4 %","Sin información"].map((v,i)=><span key={v}><b style={{background:colors[i]??"#d4d7d6"}}/>{v}</span>)}</p></>}
  {s && <article><h3>{s.comuna_nombre}</h3><p>Regular {porcentaje(s.tasa_desercion_regular_pct)} · Total {porcentaje(s.tasa_desercion_total_pct)}</p><p>Matrícula {numero(s.matricula)} · Desertores {s.suprimido?"< 5":numero(s.desertores)}{s.muestra_pequena?" · Muestra pequeña":""}</p></article>}</section></>;
}
export function SaberView({data:d}:{data:Saber}) {
  const [selected,setSelected]=useState("");
  const p=d.puntos.find(r=>String(r.comuna_cod)===selected);
  const hi=Math.max(1,...d.puntos.map(r=>r.tasa_desercion_regular_pct??0));
  const scores=d.puntos.map(r=>r.saber_global??0);
  const lo=Math.floor(Math.min(...scores)/10)*10, top=Math.ceil(Math.max(...scores)/10)*10;
  const x=(v:number)=>55+v/hi*460, y=(v:number)=>200-(v-lo)/Math.max(1,top-lo)*165;
  const line=d.linea_tendencia;
  return <><Cards items={[["Pearson",numero(d.pearson_desercion_regular_vs_saber)],["Spearman",numero(d.spearman_desercion_regular_vs_saber)],["Territorios",numero(d.unidades)]]}/><section><h2>Deserción regular y puntaje global</h2>{d.puntos.length>0 && <svg viewBox="0 0 555 255" aria-label="Dispersión por territorio"><text x="8" y="16">Puntaje Saber 11</text><path d="M55 35V200H515" fill="none" stroke="#82958e"/>{[lo,top].map((v,i)=><text key={i} x="12" y={y(v)+4}>{numero(v)}</text>)}<text x="49" y="221">0</text><text x="483" y="221">{porcentaje(hi)}</text><text x="184" y="245">Tasa de deserción regular (%)</text>{line && line.desde.y!=null && line.hasta.y!=null && <line stroke="#999079" strokeDasharray="5 4" x1={x(line.desde.x)} y1={y(line.desde.y)} x2={x(line.hasta.x)} y2={y(line.hasta.y)}/>}
  {d.puntos.map(r=><circle key={r.comuna_cod} cx={x(r.tasa_desercion_regular_pct!)} cy={y(r.saber_global!)} r={p===r?8:6} fill={p===r?"#a3431c":"#207965"} stroke="white" onClick={()=>setSelected(String(r.comuna_cod))}><title>{r.comuna_nombre} · {numero(r.saber_global)} puntos</title></circle>)}</svg>}
  <label>Consultar territorio<select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Seleccionar</option>{d.puntos.map(r=><option key={r.comuna_cod} value={r.comuna_cod}>{r.comuna_nombre}</option>)}</select></label>
  {p && <article><h3>{p.comuna_nombre}</h3><p>{porcentaje(p.tasa_desercion_regular_pct)} de deserción · {numero(p.saber_global)} puntos en Saber 11</p><p>{numero(p.saber_estudiantes)} estudiantes · {numero(p.saber_registros)} registros escolares</p><p>Puesto por deserción {p.puesto_desercion} · Puesto por puntaje {p.puesto_saber}</p></article>}
  <p>{d.advertencia}</p><details><summary>Cómo interpretar el gráfico</summary>{d.como_interpretar.map(v=><p key={v}>{v}</p>)}</details></section></>;
}
export function Sources({data:d}:{data:Fuentes}) {
  return <><section><h2>Fuentes de MEData</h2>{d.datos.map(f=><article key={f.url}><h3><a href={f.url}>{f.titulo}</a></h3><p>Cobertura {f.cobertura_real} · Actualización {f.ultima_actualizacion}</p><a href={f.licencia_url}>{f.licencia}</a></article>)}<p>Corte del proyecto · 26 de noviembre de 2026</p><p>{d.atribucion}</p></section><section><h2>Cómo se calculan los indicadores</h2>{d.indicadores.map(i=><p key={i.nombre}><strong>{i.nombre}</strong> · {i.formula}. {i.nota}</p>)}</section><section><h2>Límites del análisis</h2><ul>{d.limitaciones.map(l=><li key={l}>{l}</li>)}</ul><p>{d.descargo}</p></section></>;
}


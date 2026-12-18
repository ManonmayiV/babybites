'use client';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import BabyFace from './components/BabyFace';
import { useSound } from './components/SoundProvider';
import SiteHeader from './components/SiteHeader';

import PlaceInput from './components/PlaceInput';
import type { AllergyKey, Place, Stop, StopsResponse, VenueType } from './lib/types';

type AgeGroup = '0-6m'|'6-12m'|'12-24m'|'2-4y';

const ALLERGIES:{key:AllergyKey;label:string;icon:string}[]=[
  {key:'dairy',label:'Dairy',icon:'🥛'},{key:'egg',label:'Egg',icon:'🥚'},
  {key:'wheat',label:'Wheat/Gluten',icon:'🌾'},{key:'soy',label:'Soy',icon:'🫘'},
  {key:'peanut',label:'Peanut',icon:'🥜'},{key:'treeNut',label:'Tree Nuts',icon:'🌰'},
  {key:'fish',label:'Fish',icon:'🐟'},{key:'shellfish',label:'Shellfish',icon:'🦐'},
  {key:'sesame',label:'Sesame',icon:'⚪'},
];

const AGE_OPTIONS:{value:AgeGroup;label:string;desc:string}[]=[
  {value:'0-6m',label:'0–6 mo',desc:'Formula/breast milk'},
  {value:'6-12m',label:'6–12 mo',desc:'Purees & soft foods'},
  {value:'12-24m',label:'1–2 yr',desc:'Finger foods'},
  {value:'2-4y',label:'2–4 yr',desc:'Toddler meals'},
];

const VENUE_TYPES:{value:VenueType;label:string;icon:string}[]=[
  {value:'restaurant',label:'Restaurants',icon:'🍽️'},
  {value:'fuel_station',label:'Fuel Stations',icon:'⛽'},
  {value:'hotel',label:'Hotels',icon:'🏨'},
  {value:'rest_stop',label:'Rest Stops',icon:'🅿️'},
  {value:'grocery',label:'Grocery Stores',icon:'🛒'},
  {value:'pharmacy',label:'Pharmacies',icon:'💊'},
];



const mapsUrl=(v:Stop)=>`https://www.google.com/maps/search/?api=1&query=${v.lat},${v.lon}`;
const clock=(mins:number,start:Date)=>new Date(start.getTime()+mins*60000).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
const hm=(m:number)=>m<60?`${m} min`:`${Math.floor(m/60)} h ${m%60} min`;
const allergen=(k:AllergyKey)=>ALLERGIES.find(x=>x.key===k)!;
const venueType=(t:VenueType)=>VENUE_TYPES.find(v=>v.value===t)!;

function Chip({on,tone,onClick,children}:{on:boolean;tone:'red'|'green'|'brand';onClick:()=>void;children:React.ReactNode}){
  const {play}=useSound();
  const onCls={red:'border-red-400 bg-red-50 text-red-700',green:'border-emerald-500 bg-emerald-50 text-emerald-800',brand:'border-brand-500 bg-brand-50 text-brand-700'}[tone];
  return<button type="button" aria-pressed={on} onClick={()=>{play('pop');onClick();}} className={`flex items-center gap-2 rounded-xl border-2 px-3.5 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${on?onCls:'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}>{children}</button>;
}

function Step({n,title,children}:{n:number;title:string;children:React.ReactNode}){
  return<section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
    <h2 className="mb-4 flex items-center gap-3 text-base font-bold text-slate-900"><span className="grid h-7 w-7 place-items-center rounded-full bg-slate-900 text-xs text-white">{n}</span>{title}</h2>
    {children}
  </section>;
}

export default function Home(){
  const {play}=useSound();
  const [step,setStep]=useState<'plan'|'results'>('plan');
  const [origin,setOrigin]=useState<Place|null>(null);
  const [destination,setDestination]=useState<Place|null>(null);
  const [ageGroup,setAgeGroup]=useState<AgeGroup>('6-12m');
  const [selectedAllergies,setSelectedAllergies]=useState<Set<AllergyKey>>(new Set());
  const [venueTypes,setVenueTypes]=useState<Set<VenueType>>(new Set(['restaurant','fuel_station','grocery']));
  const [maxDetour,setMaxDetour]=useState(10);
  const [data,setData]=useState<StopsResponse|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const [onlyDiet,setOnlyDiet]=useState(false);
  const [typeFilter,setTypeFilter]=useState<VenueType|'all'>('all');
  const [departAt,setDepartAt]=useState<Date>(()=>new Date());
  const [showCount,setShowCount]=useState(25);
  const toggle=<T,>(set:Set<T>,set2:(s:Set<T>)=>void,k:T)=>{const n=new Set(set);n.has(k)?n.delete(k):n.add(k);set2(n);};

  const ranked=useMemo(()=>{
    if(!data)return [];
    const want=[...selectedAllergies];
    const score=(v:Stop)=>(v.facilities.changingTable?2:0)+(v.facilities.highChair?2:0)+want.filter(a=>v.dietOptions.includes(a)).length*3+(v.detourMin===0?1:0);
    return data.stops
      .filter(v=>typeFilter==='all'||v.type===typeFilter)
      .filter(v=>!onlyDiet||want.length===0||want.every(a=>v.dietOptions.includes(a)))
      .map(v=>({v,score:score(v)}));
  },[data,selectedAllergies,onlyDiet,typeFilter]);
  const smartPick=useMemo(()=>ranked.reduce<{v:Stop;score:number}|null>((b,x)=>!b||x.score>b.score?x:b,null),[ranked]);
  const swap=()=>{const o=origin;setOrigin(destination);setDestination(o);};

  const go=async()=>{
    if(!origin||!destination)return;
    play('coo');setLoading(true);setError(null);setData(null);setTypeFilter('all');setShowCount(25);setDepartAt(new Date());
    setStep('results');window.scrollTo({top:0});
    try{
      const qs=new URLSearchParams({olat:String(origin.lat),olon:String(origin.lon),dlat:String(destination.lat),dlon:String(destination.lon),detour:String(maxDetour),types:[...venueTypes].join(',')});
      const r=await fetch(`/api/stops?${qs}`);
      const d=await r.json();
      if(!r.ok)throw new Error(d.error||'Something went wrong.');
      setData(d);
    }catch(e){setError((e as Error).message||'Something went wrong.');}
    finally{setLoading(false);}
  };

  if(step==='results'){
    const types=data?[...new Set(data.stops.map(v=>v.type))]:[];
    return(
      <main className="min-h-screen bg-background">
        <SiteHeader cta={{href:'/about',label:'How it works'}}/>
        <div className="mx-auto max-w-3xl px-5 pb-20">
          <button onClick={()=>setStep('plan')} className="mb-5 text-sm font-semibold text-brand-700 hover:underline">← Edit trip</button>
          <div className="rise mb-6 rounded-2xl bg-slate-900 p-6 text-white">
            <div className="float-right -mt-2 ml-3"><BabyFace label="Happy baby" tone="tan" hair="#3b2a20" onesie="#ffb4a2" size={72}/></div>
            <p className="text-sm text-slate-300">{AGE_OPTIONS.find(a=>a.value===ageGroup)!.label} · up to {maxDetour} min detour</p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{origin?.label} → {destination?.label}</h1>
            {data&&<p className="mt-2 text-slate-200">{data.distanceMi} miles · about {hm(data.durationMin)} driving · <strong className="text-white">{ranked.length}</strong> stops</p>}
            {selectedAllergies.size>0&&<div className="mt-3 flex flex-wrap items-center gap-1.5"><span className="text-xs text-slate-400">Looking for options free of:</span>{Array.from(selectedAllergies).map(a=><span key={a} className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium">{allergen(a).icon} {allergen(a).label}</span>)}</div>}
          </div>

          {loading&&<div className="space-y-4" aria-live="polite"><p className="text-center text-slate-500">Finding stops along your route…</p>{[0,1,2].map(i=><div key={i} className="h-36 animate-pulse rounded-2xl bg-white ring-1 ring-slate-100"/>)}</div>}

          {error&&<div className="rounded-2xl bg-white p-10 text-center ring-1 ring-slate-100"><p className="text-4xl">🚧</p><p className="mt-2 text-lg font-bold">We couldn&apos;t plan that trip</p><p className="mt-1 text-slate-500">{error}</p><div className="mt-5 flex justify-center gap-3"><button onClick={go} className="rounded-full bg-brand-500 px-5 py-2.5 font-semibold text-white hover:bg-brand-600">Try again</button><button onClick={()=>setStep('plan')} className="rounded-full px-5 py-2.5 font-semibold text-slate-700 ring-1 ring-slate-200">Edit trip</button></div></div>}

          {data&&!loading&&(<>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {(['all',...types] as const).map(t=><button key={t} onClick={()=>{setTypeFilter(t);setShowCount(25);}} className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ${typeFilter===t?'bg-slate-900 text-white ring-slate-900':'bg-white text-slate-600 ring-slate-200'}`}>{t==='all'?'All':`${venueType(t).icon} ${venueType(t).label}`}</button>)}
              {selectedAllergies.size>0&&<label className="ml-auto flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={onlyDiet} onChange={e=>setOnlyDiet(e.target.checked)} className="accent-brand-500"/>Only stops reporting allergy-friendly options</label>}
            </div>
            {data.partial&&<p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">Some stop types didn&apos;t load. Try again for a full list.</p>}
            {ranked.length===0?(
              <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-slate-100"><p className="text-4xl">🧐</p><p className="mt-2 text-lg font-bold">No stops match yet</p><p className="mt-1 text-slate-500">Raise the detour limit, add a stop type, or untick the allergy-only filter.</p><button onClick={()=>setStep('plan')} className="mt-5 rounded-full bg-brand-500 px-5 py-2.5 font-semibold text-white hover:bg-brand-600">Adjust filters</button></div>
            ):(
              <ol className="space-y-4">
                {ranked.slice(0,showCount).map(({v},i)=>{const top=v.id===smartPick?.v.id&&smartPick.score>1;const fits=[...selectedAllergies].filter(a=>v.dietOptions.includes(a));return(
                  <li key={v.id} className={`rise rounded-2xl bg-white shadow-sm ring-1 transition hover:shadow-md ${top?'ring-2 ring-brand-500':'ring-slate-100'}`} style={{animationDelay:`${Math.min(i,10)*40}ms`}}>
                    {top&&<div className="rounded-t-2xl bg-brand-500 px-5 py-2 text-sm font-bold text-white">★ Best match for your trip</div>}
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">{v.name}</h3>
                          <p className="text-sm text-slate-500">{venueType(v.type).icon} {venueType(v.type).label}{v.address?` · ${v.address}`:''}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className={`rounded-full px-3 py-1 text-xs font-bold ${v.detourMin===0?'bg-emerald-100 text-emerald-800':'bg-slate-100 text-slate-700'}`}>{v.detourMin===0?'On your route':`~${v.detourMin} min detour`}</div>
                          <div className="mt-1 text-xs text-slate-400">Mile {v.mile} · ~{clock(v.etaMin,departAt)}</div>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {v.facilities.changingTable&&<span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">🚼 Changing table</span>}
                        {v.facilities.highChair&&<span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">🪑 High chair</span>}
                        {v.facilities.wheelchair&&<span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">♿ Step-free access</span>}
                        {v.diet.vegan&&<span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">🌱 Vegan options</span>}
                        {v.diet.vegetarian&&!v.diet.vegan&&<span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">🥕 Vegetarian options</span>}
                        {v.diet.organic&&<span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">🍃 Organic</span>}
                        {!v.facilities.changingTable&&!v.facilities.highChair&&<span className="rounded-full bg-slate-50 px-3 py-1 text-xs text-slate-500">Baby facilities not yet reported</span>}
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        {selectedAllergies.size===0?<span className="text-xs text-slate-400">{v.openingHours?`Hours: ${v.openingHours}`:''}</span>
                          :fits.length>0?<span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">✓ Reports {fits.map(a=>allergen(a).label.toLowerCase()).join(', ')}-free options</span>
                          :<span className="text-xs text-slate-500">No allergy info reported. Call ahead.</span>}
                        <div className="flex gap-2">
                          {v.phone&&<a href={`tel:${v.phone.replace(/[^+\d]/g,'')}`} className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">Call</a>}
                          <a href={mapsUrl(v)} target="_blank" rel="noopener noreferrer" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">Directions ↗</a>
                        </div>
                      </div>
                    </div>
                  </li>);})}
              </ol>
            )}
            {ranked.length>showCount&&<button onClick={()=>setShowCount(c=>c+25)} className="mt-5 w-full rounded-2xl bg-white py-3 font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">Show more stops ({ranked.length-showCount} left)</button>}
          </>)}
          <p className="mt-8 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200"><strong>Always confirm allergens with the venue.</strong> Stop details come from OpenStreetMap and are often incomplete. Detour and arrival times are rough estimates.</p>
          <p className="mt-4 text-center text-xs text-slate-400">Map data © <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> · Powered by <a className="underline" href="https://www.geoapify.com/" target="_blank" rel="noopener noreferrer">Geoapify</a></p>
        </div>
      </main>
    );
  }

  return(
    <main className="min-h-screen bg-background">
      <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-gradient-to-b from-brand-100/70 via-brand-50/50 to-transparent" aria-hidden/>
      <SiteHeader cta={{href:'#plan',label:'Plan a trip'}}/>
      <section className="mx-auto max-w-4xl px-5 pb-10 pt-10 text-center sm:pt-16">
        <div className="rise mb-6 flex items-end justify-center gap-1 sm:gap-4" aria-label="Illustrated babies. Tap one for a giggle if sounds are on.">
          <BabyFace label="Baby with a bottle" tone="light" hair="#7a4b2a" mood="bottle" onesie="#ffb4a2" size={96}/>
          <BabyFace label="Smiling baby" tone="brown" hair="#2b1d16" onesie="#a8dadc" size={120} delay={300}/>
          <BabyFace label="Sleepy baby" tone="tan" hair="#3b2a20" mood="sleepy" onesie="#ffe29a" size={96} delay={600}/>
          <BabyFace label="Giggling baby" tone="deep" hair="#1c1410" onesie="#cdb4f6" size={110} delay={900}/>
        </div>
        <p className="rise mb-4 inline-block rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100">For parents of babies and toddlers on the road</p>
        <h1 className="rise text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-6xl">Road trip with a baby.<br/><span className="text-brand-600">Stops that are actually safe to feed.</span></h1>
        <p className="rise mx-auto mt-5 max-w-2xl text-lg text-slate-600">Tell us your route, your child&apos;s age and allergies. BabyBites finds real stops along the way and marks changing tables, high chairs and allergy-friendly options where they&apos;re reported.</p>
        <div className="rise mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="#plan" className="rounded-full bg-brand-500 px-8 py-4 text-lg font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600">Plan my trip, it&apos;s free</a>
          <Link href="/about" className="px-6 py-4 font-semibold text-slate-700 hover:underline">See how it works</Link>
        </div>
        <ul className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-3 text-left text-sm sm:grid-cols-3">
          {[['🚫','Allergy filter','Highlights stops that report allergy-friendly options.'],['👶','Matched to age','Purees, finger foods or toddler meals.'],['🛣','Along your route','Real stops along your driving route, in trip order.']].map(([i,t,d])=><li key={t} className="rounded-2xl bg-white/80 p-4 ring-1 ring-slate-100"><div className="text-xl">{i}</div><div className="mt-1 font-bold text-slate-900">{t}</div><div className="text-slate-500">{d}</div></li>)}
        </ul>
      </section>

      <section id="plan" className="mx-auto max-w-2xl scroll-mt-6 space-y-5 px-5 pb-20">
        <Step n={1} title="Where are you headed?">
          <div className="grid items-start gap-4 sm:grid-cols-[1fr_auto_1fr]">
            <PlaceInput label="From" placeholder="Start typing a city or address" value={origin} onChange={setOrigin}/>
            <button type="button" onClick={swap} aria-label="Swap from and to" className="mx-auto mt-0 rounded-full p-2 text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50 sm:mt-7">⇄</button>
            <PlaceInput label="To" placeholder="Where are you going?" value={destination} onChange={setDestination}/>
          </div>
          <label className="mt-5 block text-sm font-semibold text-slate-700">Extra drive time you&apos;ll accept: <span className="text-brand-700">{maxDetour===0?'on route only':`${maxDetour} min`}</span>
            <input type="range" min={0} max={30} value={maxDetour} onChange={e=>setMaxDetour(Number(e.target.value))} className="mt-2 w-full accent-brand-500"/>
          </label>
        </Step>
        <Step n={2} title="How old is your little one?">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{AGE_OPTIONS.map(o=><button type="button" key={o.value} aria-pressed={ageGroup===o.value} onClick={()=>setAgeGroup(o.value)} className={`rounded-xl border-2 p-3 text-left transition ${ageGroup===o.value?'border-brand-500 bg-brand-50':'border-slate-200 bg-white hover:border-slate-300'}`}><div className="font-bold text-slate-900">{o.label}</div><div className="mt-0.5 text-xs text-slate-500">{o.desc}</div></button>)}</div>
        </Step>
        <Step n={3} title="Any food allergies?">
          <p className="-mt-2 mb-4 text-sm text-slate-500">We&apos;ll highlight stops that report options free of these. Skip if none.</p>
          <div className="flex flex-wrap gap-2.5">{ALLERGIES.map(a=><Chip key={a.key} on={selectedAllergies.has(a.key)} tone="red" onClick={()=>toggle(selectedAllergies,setSelectedAllergies,a.key)}><span aria-hidden>{a.icon}</span>{a.label}</Chip>)}</div>
          {selectedAllergies.size>0&&<p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200"><strong>Please call ahead.</strong> Always confirm allergens with the venue before feeding your child.</p>}
        </Step>
        <Step n={4} title="What kind of stops?">
          <div className="flex flex-wrap gap-2.5">{VENUE_TYPES.map(o=><Chip key={o.value} on={venueTypes.has(o.value)} tone="green" onClick={()=>toggle(venueTypes,setVenueTypes,o.value)}><span aria-hidden>{o.icon}</span>{o.label}</Chip>)}</div>
        </Step>
        <button onClick={go} disabled={!origin||!destination||venueTypes.size===0||loading} className="w-full rounded-2xl bg-brand-500 py-4 text-lg font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none">Show me baby-friendly stops →</button>
        {(!origin||!destination)?<p className="text-center text-sm text-slate-500">Pick a start and a destination from the suggestions.</p>:venueTypes.size===0&&<p className="text-center text-sm text-slate-500">Pick at least one kind of stop.</p>}
        <p className="pt-4 text-center text-sm text-slate-400">No account needed. <Link href="/about" className="underline hover:text-slate-600">About BabyBites</Link></p>
      </section>
    </main>
  );
}

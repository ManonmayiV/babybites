'use client';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import BabyFace from './components/BabyFace';
import { useSound } from './components/SoundProvider';
import SiteHeader from './components/SiteHeader';

type AllergyKey = 'dairy'|'egg'|'wheat'|'soy'|'peanut'|'treeNut'|'fish'|'shellfish'|'sesame';
type AgeGroup = '0-6m'|'6-12m'|'12-24m'|'2-4y';
type VenueType = 'restaurant'|'fuel_station'|'hotel'|'rest_stop'|'grocery'|'pharmacy';

interface Venue {
  id:string;name:string;type:VenueType;address:string;rating:number;babyScore:number;
  detourMin:number;eta:string;allergens:AllergyKey[];ages:AgeGroup[];
  parentVerifications:number;facilities:{highChair?:boolean;changingTable?:boolean;warming?:boolean;nursing?:boolean;babyMenu?:boolean};
}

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

const VENUES:Venue[]=[
  {id:'1',name:'Sunrise Family Diner',type:'restaurant',address:'1234 Main St, Tacoma, WA',rating:4.5,babyScore:5,detourMin:3,eta:'10:45 AM',allergens:[],ages:['6-12m','12-24m','2-4y'],parentVerifications:42,facilities:{highChair:true,changingTable:true,warming:true,babyMenu:true}},
  {id:'2',name:'QuickStop Gas & Snacks',type:'fuel_station',address:'5678 Highway 5, Centralia, WA',rating:3.8,babyScore:3,detourMin:0,eta:'11:30 AM',allergens:['dairy','wheat','peanut'],ages:['12-24m','2-4y'],parentVerifications:18,facilities:{changingTable:true}},
  {id:'3',name:'Green Valley Organic Market',type:'grocery',address:'910 Oak Ave, Olympia, WA',rating:4.7,babyScore:5,detourMin:5,eta:'11:00 AM',allergens:[],ages:['0-6m','6-12m','12-24m','2-4y'],parentVerifications:67,facilities:{changingTable:true,warming:true,nursing:true}},
  {id:'4',name:'Comfort Inn & Suites',type:'hotel',address:'400 River Rd, Kelso, WA',rating:4.2,babyScore:4,detourMin:2,eta:'12:15 PM',allergens:['wheat'],ages:['6-12m','12-24m','2-4y'],parentVerifications:31,facilities:{highChair:true,changingTable:true,warming:true,babyMenu:true}},
  {id:'5',name:'Tiny Tummies Cafe',type:'restaurant',address:'789 Maple Dr, Vancouver, WA',rating:4.9,babyScore:5,detourMin:4,eta:'12:45 PM',allergens:[],ages:['0-6m','6-12m','12-24m','2-4y'],parentVerifications:89,facilities:{highChair:true,changingTable:true,warming:true,nursing:true,babyMenu:true}},
  {id:'6',name:'Rest Area Mile 68',type:'rest_stop',address:'I-5 Northbound, MP 68, WA',rating:3.5,babyScore:2,detourMin:0,eta:'11:45 AM',allergens:[],ages:['0-6m','6-12m','12-24m','2-4y'],parentVerifications:12,facilities:{changingTable:true}},
  {id:'7',name:'Walgreens Baby Aisle',type:'pharmacy',address:'321 Commerce St, Woodland, WA',rating:4.0,babyScore:3,detourMin:2,eta:'12:30 PM',allergens:[],ages:['0-6m','6-12m','12-24m','2-4y'],parentVerifications:8,facilities:{}},
  {id:'8',name:'Cracker Barrel',type:'restaurant',address:'1550 NE Jantzen Dr, Portland, OR',rating:4.1,babyScore:4,detourMin:1,eta:'1:00 PM',allergens:['dairy','egg','wheat'],ages:['12-24m','2-4y'],parentVerifications:55,facilities:{highChair:true,changingTable:true,babyMenu:true}},
  {id:'9',name:'Fred Meyer Superstore',type:'grocery',address:'7700 NE MLK Blvd, Portland, OR',rating:4.3,babyScore:4,detourMin:6,eta:'1:10 PM',allergens:[],ages:['0-6m','6-12m','12-24m','2-4y'],parentVerifications:34,facilities:{changingTable:true,warming:true}},
  {id:'10',name:'Shell Station Family Stop',type:'fuel_station',address:'2200 Pacific Ave, Tacoma, WA',rating:3.6,babyScore:2,detourMin:1,eta:'10:30 AM',allergens:['dairy','peanut','soy'],ages:['2-4y'],parentVerifications:5,facilities:{}},
];

const mapsUrl=(v:Venue)=>`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.name+' '+v.address)}`;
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
  const [origin,setOrigin]=useState('Seattle, WA');
  const [destination,setDestination]=useState('Portland, OR');
  const [ageGroup,setAgeGroup]=useState<AgeGroup>('6-12m');
  const [selectedAllergies,setSelectedAllergies]=useState<Set<AllergyKey>>(new Set());
  const [venueTypes,setVenueTypes]=useState<Set<VenueType>>(new Set(['restaurant','fuel_station','grocery']));
  const [maxDetour,setMaxDetour]=useState(10);
  const toggle=<T,>(set:Set<T>,set2:(s:Set<T>)=>void,k:T)=>{const n=new Set(set);n.has(k)?n.delete(k):n.add(k);set2(n);};
  const filtered=useMemo(()=>VENUES.filter(v=>{
    if(!venueTypes.has(v.type))return false;
    if(v.detourMin>maxDetour)return false;
    if(!v.ages.includes(ageGroup))return false;
    if(selectedAllergies.size>0&&v.allergens.some(a=>selectedAllergies.has(a)))return false;
    return true;
  }).sort((a,b)=>b.babyScore-a.babyScore||b.parentVerifications-a.parentVerifications),[venueTypes,maxDetour,ageGroup,selectedAllergies]);
  const smartPick=filtered[0]||null;
  const hidden=VENUES.length-filtered.length;
  const go=()=>{play('coo');setStep('results');window.scrollTo({top:0});};

  if(step==='results'){
    return(
      <main className="min-h-screen bg-background">
        <SiteHeader cta={{href:'/about',label:'How it works'}}/>
        <div className="mx-auto max-w-3xl px-5 pb-20">
          <button onClick={()=>setStep('plan')} className="mb-5 text-sm font-semibold text-brand-700 hover:underline">← Edit trip</button>
          <div className="rise mb-6 rounded-2xl bg-slate-900 p-6 text-white">
            <div className="float-right -mt-2 ml-3"><BabyFace label="Happy baby" tone="tan" hair="#3b2a20" onesie="#ffb4a2" size={72}/></div>
            <p className="text-sm text-slate-300">{AGE_OPTIONS.find(a=>a.value===ageGroup)!.label} · up to {maxDetour} min detour</p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{origin} → {destination}</h1>
            <p className="mt-2 text-slate-200"><strong className="text-white">{filtered.length}</strong> stops match{hidden>0&&<span className="text-slate-400"> · {hidden} hidden by your filters</span>}</p>
            {selectedAllergies.size>0&&<div className="mt-3 flex flex-wrap items-center gap-1.5"><span className="text-xs text-slate-400">Excluding:</span>{Array.from(selectedAllergies).map(a=><span key={a} className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium">{allergen(a).icon} {allergen(a).label}</span>)}</div>}
          </div>
          {filtered.length===0?(
            <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-slate-100"><p className="text-4xl">🧐</p><p className="mt-2 text-lg font-bold">No stops match yet</p><p className="mt-1 text-slate-500">Raise the detour limit, add a venue type, or remove an allergy filter.</p><button onClick={()=>setStep('plan')} className="mt-5 rounded-full bg-brand-500 px-5 py-2.5 font-semibold text-white hover:bg-brand-600">Adjust filters</button></div>
          ):(
            <ol className="space-y-4">
              {filtered.map((v,i)=>{const top=v.id===smartPick?.id;return(
                <li key={v.id} className={`rise rounded-2xl bg-white shadow-sm ring-1 transition hover:shadow-md ${top?'ring-2 ring-brand-500':'ring-slate-100'}`} style={{animationDelay:`${i*50}ms`}}>
                  {top&&<div className="rounded-t-2xl bg-brand-500 px-5 py-2 text-sm font-bold text-white">★ Best match for your trip</div>}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">{v.name}</h3>
                        <p className="text-sm text-slate-500">{venueType(v.type).icon} {venueType(v.type).label} · {v.address}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className={`rounded-full px-3 py-1 text-xs font-bold ${v.detourMin===0?'bg-emerald-100 text-emerald-800':'bg-slate-100 text-slate-700'}`}>{v.detourMin===0?'On your route':`+${v.detourMin} min detour`}</div>
                        <div className="mt-1 text-xs text-slate-400">Arrive ~{v.eta}</div>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <div className="flex items-center gap-1" aria-label={`Baby-friendly score ${v.babyScore} out of 5`}>
                        {[1,2,3,4,5].map(n=><span key={n} className={n<=v.babyScore?'text-brand-500':'text-slate-200'} aria-hidden>●</span>)}
                        <span className="ml-1 text-sm font-semibold text-slate-700">{v.babyScore}/5 baby-friendly</span>
                      </div>
                      <span className="text-xs text-slate-400">{v.parentVerifications} parent checks · ★ {v.rating}</span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {v.facilities.highChair&&<span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">🪑 High chair</span>}
                      {v.facilities.changingTable&&<span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">🚼 Changing table</span>}
                      {v.facilities.warming&&<span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">🔥 Bottle/food warming</span>}
                      {v.facilities.nursing&&<span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">🤱 Nursing room</span>}
                      {v.facilities.babyMenu&&<span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">📋 Baby menu</span>}
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      {v.allergens.length===0
                        ?<span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">✓ No common allergens reported</span>
                        :<div className="flex flex-wrap items-center gap-1.5 text-xs"><span className="text-slate-500">Reported to contain:</span>{v.allergens.map(a=><span key={a} className="rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-800">{allergen(a).icon} {allergen(a).label}</span>)}</div>}
                      <a href={mapsUrl(v)} target="_blank" rel="noopener noreferrer" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">Get directions ↗</a>
                    </div>
                  </div>
                </li>);})}
            </ol>
          )}
          <p className="mt-8 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200"><strong>Always confirm allergens with the venue.</strong> Recipes and kitchen practices change. Results here are sample data while BabyBites is in development.</p>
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
        <p className="rise mx-auto mt-5 max-w-2xl text-lg text-slate-600">Tell us your route, your child&apos;s age and allergies. BabyBites shows only the stops along the way that fit, with high chairs, changing tables and warming stations marked.</p>
        <div className="rise mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="#plan" className="rounded-full bg-brand-500 px-8 py-4 text-lg font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600">Plan my trip, it&apos;s free</a>
          <Link href="/about" className="px-6 py-4 font-semibold text-slate-700 hover:underline">See how it works</Link>
        </div>
        <ul className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-3 text-left text-sm sm:grid-cols-3">
          {[['🚫','Allergy filter','Hide stops reporting any of the 9 major allergens.'],['👶','Matched to age','Purees, finger foods or toddler meals.'],['🛣','Along your route','Ranked by detour time, with arrival estimates.']].map(([i,t,d])=><li key={t} className="rounded-2xl bg-white/80 p-4 ring-1 ring-slate-100"><div className="text-xl">{i}</div><div className="mt-1 font-bold text-slate-900">{t}</div><div className="text-slate-500">{d}</div></li>)}
        </ul>
      </section>

      <section id="plan" className="mx-auto max-w-2xl scroll-mt-6 space-y-5 px-5 pb-20">
        <Step n={1} title="Where are you headed?">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-slate-700">From<input type="text" placeholder="Seattle, WA" value={origin} onChange={e=>setOrigin(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"/></label>
            <label className="block text-sm font-semibold text-slate-700">To<input type="text" placeholder="Portland, OR" value={destination} onChange={e=>setDestination(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"/></label>
          </div>
          <label className="mt-5 block text-sm font-semibold text-slate-700">Extra drive time you&apos;ll accept: <span className="text-brand-700">{maxDetour===0?'on route only':`${maxDetour} min`}</span>
            <input type="range" min={0} max={30} value={maxDetour} onChange={e=>setMaxDetour(Number(e.target.value))} className="mt-2 w-full accent-brand-500"/>
          </label>
        </Step>
        <Step n={2} title="How old is your little one?">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{AGE_OPTIONS.map(o=><button type="button" key={o.value} aria-pressed={ageGroup===o.value} onClick={()=>setAgeGroup(o.value)} className={`rounded-xl border-2 p-3 text-left transition ${ageGroup===o.value?'border-brand-500 bg-brand-50':'border-slate-200 bg-white hover:border-slate-300'}`}><div className="font-bold text-slate-900">{o.label}</div><div className="mt-0.5 text-xs text-slate-500">{o.desc}</div></button>)}</div>
        </Step>
        <Step n={3} title="Any food allergies?">
          <p className="-mt-2 mb-4 text-sm text-slate-500">Stops reporting these allergens are hidden. Skip if none.</p>
          <div className="flex flex-wrap gap-2.5">{ALLERGIES.map(a=><Chip key={a.key} on={selectedAllergies.has(a.key)} tone="red" onClick={()=>toggle(selectedAllergies,setSelectedAllergies,a.key)}><span aria-hidden>{a.icon}</span>{a.label}</Chip>)}</div>
          {selectedAllergies.size>0&&<p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200"><strong>Please call ahead.</strong> Always confirm allergens with the venue before feeding your child.</p>}
        </Step>
        <Step n={4} title="What kind of stops?">
          <div className="flex flex-wrap gap-2.5">{VENUE_TYPES.map(o=><Chip key={o.value} on={venueTypes.has(o.value)} tone="green" onClick={()=>toggle(venueTypes,setVenueTypes,o.value)}><span aria-hidden>{o.icon}</span>{o.label}</Chip>)}</div>
        </Step>
        <button onClick={go} disabled={!origin.trim()||!destination.trim()||venueTypes.size===0} className="w-full rounded-2xl bg-brand-500 py-4 text-lg font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none">Show me baby-friendly stops →</button>
        {venueTypes.size===0&&<p className="text-center text-sm text-slate-500">Pick at least one kind of stop.</p>}
        <p className="pt-4 text-center text-sm text-slate-400">No account needed. <Link href="/about" className="underline hover:text-slate-600">About BabyBites</Link></p>
      </section>
    </main>
  );
}

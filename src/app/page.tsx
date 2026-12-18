'use client';
import { useState, useMemo } from 'react';
import Link from 'next/link';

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

export default function Home(){
  const [step,setStep]=useState<'plan'|'results'>('plan');
  const [origin,setOrigin]=useState('Seattle, WA');
  const [destination,setDestination]=useState('Portland, OR');
  const [ageGroup,setAgeGroup]=useState<AgeGroup>('6-12m');
  const [selectedAllergies,setSelectedAllergies]=useState<Set<AllergyKey>>(new Set());
  const [venueTypes,setVenueTypes]=useState<Set<VenueType>>(new Set(['restaurant','fuel_station','grocery']));
  const [maxDetour,setMaxDetour]=useState(10);

  const toggleAllergy=(key:AllergyKey)=>{const n=new Set(selectedAllergies);n.has(key)?n.delete(key):n.add(key);setSelectedAllergies(n);};
  const toggleVenue=(type:VenueType)=>{const n=new Set(venueTypes);n.has(type)?n.delete(type):n.add(type);setVenueTypes(n);};

  const filtered=useMemo(()=>VENUES.filter(v=>{
    if(!venueTypes.has(v.type))return false;
    if(v.detourMin>maxDetour)return false;
    if(!v.ages.includes(ageGroup))return false;
    if(selectedAllergies.size>0&&v.allergens.some(a=>selectedAllergies.has(a)))return false;
    return true;
  }).sort((a,b)=>b.babyScore-a.babyScore),[venueTypes,maxDetour,ageGroup,selectedAllergies]);

  const smartPick=filtered[0]||null;

  if(step==='results'){
    return(
      <main className="min-h-screen bg-gradient-to-b from-sky-50 to-white">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <button onClick={()=>setStep('plan')} className="text-blue-600 hover:text-blue-800 mb-6 flex items-center gap-1 font-medium">← Back to search</button>
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">🍼 BabyBites Results</h1>
            <p className="text-gray-600 mt-1">{origin} → {destination} · {filtered.length} baby-friendly stops</p>
            {selectedAllergies.size>0&&(
              <div className="mt-2 flex flex-wrap gap-1">
                <span className="text-xs text-gray-500">Filtering out:</span>
                {Array.from(selectedAllergies).map(a=>{const i=ALLERGIES.find(x=>x.key===a)!;return<span key={a} className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">{i.icon} {i.label}</span>;})}
              </div>
            )}
          </div>
          {filtered.length===0?(
            <div className="bg-white rounded-xl p-8 text-center border"><p className="text-xl mb-2">😢 No venues match</p><p className="text-gray-500">Try expanding detour range or removing allergy filters.</p></div>
          ):(
            <div className="space-y-4">
              {filtered.map(venue=>(
                <div key={venue.id} className={`bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-all ${venue.id===smartPick?.id?'border-yellow-300 ring-2 ring-yellow-100':'border-gray-100'}`}>
                  {venue.id===smartPick?.id&&<div className="bg-yellow-50 px-4 py-2 border-b border-yellow-200"><span className="text-sm font-medium text-yellow-800">⭐ Top Pick — Highest baby-friendliness on route</span></div>}
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div><h3 className="font-semibold text-gray-900 text-lg">{venue.name}</h3><p className="text-sm text-gray-500">{VENUE_TYPES.find(v=>v.value===venue.type)?.icon} {VENUE_TYPES.find(v=>v.value===venue.type)?.label} · {venue.address}</p></div>
                      <div className="text-right shrink-0 ml-4"><div className="text-sm font-medium text-blue-600">{venue.detourMin===0?'On route':`+${venue.detourMin} min`}</div><div className="text-xs text-gray-400">ETA: {venue.eta}</div></div>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-sm text-gray-600">Baby-Friendly:</span>
                      <span className="flex gap-0.5">{[1,2,3,4,5].map(i=><span key={i} className={i<=venue.babyScore?'':'opacity-20'}>��</span>)}</span>
                      <span className="text-xs text-gray-400">({venue.parentVerifications} parents)</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {venue.facilities.highChair&&<span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">🪑 High Chair</span>}
                      {venue.facilities.changingTable&&<span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">🚼 Changing Table</span>}
                      {venue.facilities.warming&&<span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">🔥 Warming</span>}
                      {venue.facilities.nursing&&<span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">🤱 Nursing Room</span>}
                      {venue.facilities.babyMenu&&<span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">📋 Baby Menu</span>}
                    </div>
                    {venue.allergens.length===0?<span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">✓ No common allergens</span>:(
                      <div className="flex items-center gap-1 flex-wrap"><span className="text-xs text-gray-500">Contains:</span>{venue.allergens.map(a=><span key={a} className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full">{ALLERGIES.find(x=>x.key===a)?.icon} {ALLERGIES.find(x=>x.key===a)?.label}</span>)}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    );
  }

  return(
    <main className="min-h-screen bg-gradient-to-b from-sky-50 to-white">
      <section className="max-w-4xl mx-auto px-4 pt-16 pb-8 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">🍼 BabyBites</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">Find baby-friendly food along your route — filtered by allergies, age, and verified by parents.</p>
      </section>
      <section className="max-w-2xl mx-auto px-4 space-y-6 pb-16">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Plan Your Trip</h3>
          <div className="space-y-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Starting Point</label><input type="text" placeholder="e.g. Seattle, WA" value={origin} onChange={e=>setOrigin(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"/></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Destination</label><input type="text" placeholder="e.g. Portland, OR" value={destination} onChange={e=>setDestination(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"/></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Max Detour: {maxDetour} min</label><input type="range" min={0} max={30} value={maxDetour} onChange={e=>setMaxDetour(Number(e.target.value))} className="w-full accent-blue-500"/><div className="flex justify-between text-xs text-gray-400"><span>On-route only</span><span>30 min</span></div></div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Child&apos;s Age</h3>
          <div className="grid grid-cols-2 gap-3">{AGE_OPTIONS.map(o=><button key={o.value} onClick={()=>setAgeGroup(o.value)} className={`p-4 rounded-lg border-2 text-left transition-all ${ageGroup===o.value?'border-blue-400 bg-blue-50':'border-gray-200 bg-gray-50 hover:border-gray-300'}`}><div className="font-medium text-gray-900">{o.label}</div><div className="text-xs text-gray-500 mt-1">{o.desc}</div></button>)}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Baby Food Allergies</h3>
          <p className="text-sm text-gray-500 mb-4">We&apos;ll filter out venues containing these allergens.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{ALLERGIES.map(a=><button key={a.key} onClick={()=>toggleAllergy(a.key)} className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all ${selectedAllergies.has(a.key)?'border-red-400 bg-red-50 text-red-700':'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300'}`}><span className="text-lg">{a.icon}</span><span>{a.label}</span></button>)}</div>
          {selectedAllergies.size>0&&<div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg"><p className="text-sm text-amber-800"><strong>Important:</strong> Always confirm allergen info directly with the venue.</p></div>}
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Where to Stop</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{VENUE_TYPES.map(o=><button key={o.value} onClick={()=>toggleVenue(o.value)} className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all ${venueTypes.has(o.value)?'border-green-400 bg-green-50 text-green-700':'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300'}`}><span className="text-lg">{o.icon}</span><span>{o.label}</span></button>)}</div>
        </div>
        <button onClick={()=>setStep('results')} disabled={!origin||!destination} className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold rounded-xl shadow-lg transition-all text-lg">Find Baby-Friendly Stops 🍼</button>
        <div className="text-center text-sm text-gray-400 pt-4">
          <p>Built for traveling parents. <Link href="/about" className="underline hover:text-gray-600">About BabyBites</Link></p>
        </div>
      </section>
    </main>
  );
}

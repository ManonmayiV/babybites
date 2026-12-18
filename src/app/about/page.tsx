import Link from 'next/link';
import BabyFace from '../components/BabyFace';
import { SnackTimeScene, DinerScene } from '../components/Illustrations';
import SiteHeader from '../components/SiteHeader';

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background">
      <SiteHeader cta={{href:'/#plan',label:'Plan a trip'}}/>

      <div className="max-w-3xl mx-auto px-4 pb-16">
        {/* Hero */}
        <section className="text-center mb-16 pt-10">
          <div className="mb-5 flex items-end justify-center gap-3">
            <BabyFace label="Smiling baby" tone="light" hair="#7a4b2a" onesie="#a8dadc" size={90}/>
            <BabyFace label="Baby with a bottle" tone="brown" hair="#2b1d16" mood="bottle" onesie="#ffb4a2" size={110} delay={400}/>
            <BabyFace label="Sleepy baby" tone="deep" hair="#1c1410" mood="sleepy" onesie="#ffe29a" size={90} delay={800}/>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight text-slate-900 mb-4">
            Never Stress About Baby Food on the Road Again
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Discover baby-friendly restaurants, stores, and stops along your route — matched to your child&apos;s age and allergies.
          </p>
        </section>

        <section className="mb-14 grid gap-5 sm:grid-cols-5">
          <figure className="sm:col-span-3 rise">
            <SnackTimeScene className="w-full h-auto rounded-3xl shadow-md ring-1 ring-black/5" />
            <figcaption className="mt-2 text-center text-sm text-slate-500">🍎 Snack time in the back seat</figcaption>
          </figure>
          <figure className="sm:col-span-2 rise" style={{animationDelay:'150ms'}}>
            <DinerScene className="w-full h-auto rounded-3xl shadow-md ring-1 ring-black/5" />
            <figcaption className="mt-2 text-center text-sm text-slate-500">🪑 A high chair and a happy table</figcaption>
          </figure>
        </section>

        {/* Why We Built It */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">🚗 Why We Built It</h2>
          <p className="text-slate-700 leading-relaxed mb-4">
            Traveling with a baby means constant planning around feeding schedules, allergies, and finding places that actually welcome families. Most map apps don&apos;t filter for &ldquo;has a microwave to warm a bottle&rdquo; or &ldquo;serves purees without dairy.&rdquo;
          </p>
          <p className="text-slate-700 leading-relaxed">
            BabyBites helps parents discover baby-friendly food along their route, so every road trip includes a stop that works for your little one — not just whatever gas station happens to be nearby.
          </p>
        </section>

        {/* What It Is */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">🍼 What It Is</h2>
          <p className="text-slate-700 leading-relaxed">
            BabyBites is a road-trip planner for parents of babies and toddlers. Enter your start and destination, set your child's age and food allergies, and BabyBites finds baby-friendly stops along your actual driving route — restaurants with baby menus, grocery stores with organic baby food aisles, fuel stations with changing tables, and more.
          </p>
        </section>

        {/* Key Features */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">✨ Key Features</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              { icon: '🥜', title: 'Allergy Filtering', desc: 'Pick from the 9 major allergens. We highlight stops that report options free of them.' },
              { icon: '👶', title: 'Age-Appropriate Results', desc: 'Whether your baby needs purees or your toddler wants finger foods, we match the right stops.' },
              { icon: '🍽️', title: 'Multiple Venue Types', desc: 'Restaurants, fuel stations, hotels, rest stops, grocery stores, and pharmacies — all in one search.' },
              { icon: '🧸', title: 'Real Stops, Honest Info', desc: 'Stops come from open map data. We show baby facilities and allergy-friendly options only when they are reported.' },
              { icon: '🚼', title: 'Facility Indicators', desc: 'See at a glance when a stop reports a changing table, high chair, or step-free access.' },
              { icon: '📱', title: 'Mobile Friendly', desc: 'Works great on your phone for quick access when you\'re already on the road.' },
            ].map((feature) => (
              <div key={feature.title} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-2xl">{feature.icon}</div>
                <h3 className="font-semibold text-slate-900 mb-1">{feature.title}</h3>
                <p className="text-sm text-slate-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">🗺️ How It Works</h2>
          <div className="space-y-6">
            {[
              { step: '1', title: 'Enter your trip', desc: 'Type your starting city and destination. Set your maximum detour time.' },
              { step: '2', title: 'Set your child\'s profile', desc: 'Select age group and any food allergies. We\'ll only show venues that are safe and appropriate.' },
              { step: '3', title: 'Choose venue types', desc: 'Want restaurants only? Or include grocery stores and fuel stations too? You decide.' },
              { step: '4', title: 'Browse baby-friendly stops', desc: 'See venues ranked by baby-friendliness, with allergy safety indicators, facility badges, parent verification counts, and detour time — all in the order you\'ll reach them.' },
            ].map((item) => (
              <div key={item.step} className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-brand-100 text-brand-700 font-bold flex items-center justify-center text-lg">
                  {item.step}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-slate-600 text-sm mt-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Community */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">🤝 Community</h2>
          <p className="text-slate-700 leading-relaxed mb-4">
            Sign in to do more than browse. Verify a venue's baby-friendliness, confirm allergy information, leave reviews written by parents for parents, and help make BabyBites better for the next traveling family.
          </p>
          <p className="text-slate-700 leading-relaxed font-medium">
            More verifications mean safer stops for everyone&apos;s little ones.
          </p>
        </section>

        {/* Allergy Info */}
        <section className="mb-12 bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-amber-900 mb-3">⚠️ About Allergy Information</h2>
          <p className="text-amber-800 text-sm leading-relaxed mb-3">
            BabyBites helps you discover venues that may be suitable for your child's dietary needs based on community-reported information. However:
          </p>
          <ul className="text-amber-800 text-sm space-y-2 list-disc pl-5">
            <li>Always confirm allergen information directly with the venue before feeding your child.</li>
            <li>Kitchen practices, recipes, and cross-contamination risks can change without notice.</li>
            <li>Community-verified data is helpful but does not replace direct communication with staff.</li>
            <li>For severe allergies, consult your pediatrician about travel feeding strategies.</li>
          </ul>
        </section>

        {/* Why I Created It */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">💛 Why I Built BabyBites</h2>
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <p className="text-slate-700 leading-relaxed mb-4 italic">
              &ldquo;Built by a parent, for parents.&rdquo;
            </p>
            <p className="text-slate-700 leading-relaxed mb-4">
              I created BabyBites because finding safe, baby-friendly food on road trips shouldn't require 30 minutes of Googling at every stop. As a parent with a child who has food allergies, I know the stress of wondering whether the next restaurant can safely feed your baby.
            </p>
            <p className="text-slate-700 leading-relaxed">
              My goal is simple: help parents find great baby-friendly food along their route, support venues that go the extra mile for families, and make traveling with little ones a little less stressful.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">🙋 FAQs</h2>
          <div className="space-y-4">
            {[
              { q: 'What makes BabyBites different from Google Maps?', a: 'Google Maps helps you find any restaurant near a location. BabyBites is designed specifically for parents — it filters by baby food allergies, shows age-appropriate options, and highlights facilities like high chairs and warming stations.' },
              { q: 'How accurate is the allergy information?', a: 'Allergy information comes from community verifications by other parents. We always recommend confirming directly with the venue, especially for severe allergies.' },
              { q: 'Do I need an account?', a: 'No. You can search for baby-friendly stops without signing in. Creating an account lets you verify venues, leave reviews, and save your child\'s allergy profile.' },
              { q: 'What age range does BabyBites cover?', a: 'From newborns (0–6 months, formula/nursing stops) through preschoolers (2–4 years, toddler meals). Select your child\'s age and we show appropriate venues.' },
              { q: 'Can I contribute?', a: 'Yes! Verify venue allergy information, confirm facilities, write reviews, and help make BabyBites better for other traveling families.' },
              { q: 'Is this US-only?', a: 'Currently yes — BabyBites is built for road trips across the United States. International support is planned.' },
            ].map((faq) => (
              <div key={faq.q} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                <h3 className="font-semibold text-slate-900 mb-2">{faq.q}</h3>
                <p className="text-sm text-slate-600">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="mb-8 flex justify-center gap-4 text-3xl" aria-hidden>
          {['🍼','🧸','🍎','🚗','🥣','👶','🍌','🛣️'].map((e,i)=><span key={e} className="baby-bob" style={{animationDelay:`${i*200}ms`}}>{e}</span>)}
        </div>
        <section className="text-center">
          <Link href="/" className="inline-block px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-2xl shadow-lg transition-all text-lg">
            Start Planning Your Trip 🍼
          </Link>
          <p className="text-sm text-slate-400 mt-4">
            Feedback? Suggestions? <a href="mailto:babybites@example.com" className="underline hover:text-slate-600">We&apos;d love to hear from you.</a>
          </p>
        </section>
      </div>
    </main>
  );
}

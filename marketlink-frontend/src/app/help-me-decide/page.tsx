'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { directoryServices } from '@/lib/directory';
import { recommendDiscoveryServices } from '@/lib/guidedDiscovery';
import { buyerProblems, marketingSubjects } from '@/lib/marketingTaxonomy';

const field = 'grid min-w-0 gap-2 text-sm font-bold';
const input = 'min-h-12 w-full rounded-lg border border-[#8999ae] bg-white px-3 text-base font-medium';
const primary = 'inline-flex min-h-12 items-center justify-center rounded-lg bg-[#2455b5] px-5 font-bold text-white hover:bg-[#1d478f]';
const textAction = 'inline-flex min-h-11 items-center font-bold text-[#2455b5] underline underline-offset-4';
const distances = ['5', '10', '20', '50', '100'];

export default function HelpMeDecidePage() {
  const router = useRouter();
  const formHeading = useRef<HTMLHeadingElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const [goal, setGoal] = useState('');
  const [website, setWebsite] = useState('');
  const [audience, setAudience] = useState('');
  const [budget, setBudget] = useState(false);
  const [zip, setZip] = useState('');
  const [radius, setRadius] = useState('10');
  const [reviewing, setReviewing] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [match, setMatch] = useState('any');
  const [zipError, setZipError] = useState(false);
  const zipInput = useRef<HTMLInputElement>(null);
  const movedBetweenSteps = useRef(false);

  const { services, scopeAdvice } = recommendDiscoveryServices({
    goal,
    website: website === 'existing' || website === 'none' ? website : undefined,
    audience: audience === 'local' || audience === 'online' ? audience : undefined,
    budget: budget ? 'start-small' : undefined,
  });
  const localZip = audience === 'local' ? zip.trim() : '';

  useEffect(() => {
    if (movedBetweenSteps.current) (reviewing ? reviewHeading : formHeading).current?.focus();
  }, [reviewing]);

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (localZip && !/^\d{5}$/.test(localZip)) {
      setZipError(true);
      zipInput.current?.focus();
      return;
    }
    setSelected(services.map(({ serviceId }) => serviceId));
    movedBetweenSteps.current = true;
    setReviewing(true);
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (selected.length) {
      params.set('skills', selected.join(','));
      params.set('match', match);
    }
    if (localZip) {
      params.set('zip', localZip);
      params.set('radius', radius);
    }
    router.push(params.size ? `/experts?${params}` : '/experts');
  }

  return (
    <main id="main-content" className="bg-[#f5f7fb] px-4 py-6 text-[#192a48] sm:px-8 sm:py-10 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-[#2455b5]">
      <div className="mx-auto max-w-2xl">
        <Link href="/experts" className={textAction}>Browse experts directly</Link>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Help me decide</h1>
        <div className="mt-5 rounded-xl border border-[#d9e0e9] bg-white p-4 sm:p-7">
          {!reviewing ? (
            <form className="grid gap-5" onSubmit={review}>
              <div>
                <h2 ref={formHeading} tabIndex={-1} className="text-xl font-extrabold">What would you like to improve?</h2>
                <p className="mt-1 text-slate-600">Choose a goal. The other answers are optional.</p>
              </div>
              <label className={field}>Your main goal
                <select className={input} required value={goal} onChange={(event) => setGoal(event.target.value)}>
                  <option value="" disabled>Choose a goal</option>
                  {buyerProblems.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={field}>Do you have a website?
                  <select className={input} value={website} onChange={(event) => setWebsite(event.target.value)}>
                    <option value="">Skip</option>
                    <option value="existing">Yes</option>
                    <option value="none">No</option>
                  </select>
                </label>
                <label className={field}>Who do you want to reach?
                  <select className={input} value={audience} onChange={(event) => { setAudience(event.target.value); setZipError(false); }}>
                    <option value="">Skip</option>
                    <option value="local">Nearby customers</option>
                    <option value="online">An online audience</option>
                  </select>
                </label>
              </div>
              {audience === 'local' && (
                <fieldset className="grid gap-3">
                  <legend className="mb-1 text-sm font-bold">Search for providers near you (optional)</legend>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className={field}>ZIP code
                      <input ref={zipInput} aria-invalid={zipError || undefined} aria-describedby={zipError ? 'guided-zip-error' : undefined} className={input} value={zip} inputMode="numeric" autoComplete="postal-code" maxLength={5} onChange={(event) => { setZip(event.target.value); setZipError(false); }} />
                    </label>
                    <label className={field}>Distance
                      <select className={input} value={radius} onChange={(event) => setRadius(event.target.value)}>
                        {distances.map((distance) => <option key={distance} value={distance}>{distance} miles</option>)}
                      </select>
                    </label>
                  </div>
                  {zipError && <p id="guided-zip-error" role="alert" className="text-sm font-semibold text-red-700">Enter a five-digit ZIP code or leave it blank.</p>}
                </fieldset>
              )}
              <label className="flex min-h-11 items-center gap-3 font-semibold">
                <input type="checkbox" className="size-5 shrink-0 accent-[#2455b5]" checked={budget} onChange={(event) => setBudget(event.target.checked)} />
                I want to start with one service to limit costs
              </label>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button type="submit" className={primary}>See suggested services</button>
                <button type="button" className={textAction} onClick={() => {
                  setGoal(''); setWebsite(''); setAudience(''); setBudget(false); setZip(''); setRadius('10'); setZipError(false); setMatch('any');
                }}>Clear answers</button>
              </div>
            </form>
          ) : (
            <form className="grid gap-5" onSubmit={search}>
              <div>
                <h2 ref={reviewHeading} tabIndex={-1} className="text-xl font-extrabold">Suggested services</h2>
                <p className="mt-1 text-slate-600">Choose the services you want to use in your search.</p>
              </div>
              {scopeAdvice && <p className="border-l-4 border-[#2455b5] pl-3 text-slate-700">{scopeAdvice}</p>}
              <div className="divide-y divide-[#d9e0e9] border-y border-[#d9e0e9]">
                {services.map(({ serviceId, label, reason }) => (
                  <label key={serviceId} className="flex min-h-11 items-start gap-3 py-3">
                    <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#2455b5]" checked={selected.includes(serviceId)} onChange={(event) => {
                      setSelected(event.target.checked ? [...selected, serviceId] : selected.filter((id) => id !== serviceId));
                    }} />
                    <span><strong>{label}</strong><span className="mt-0.5 block text-slate-600">{reason}</span></span>
                  </label>
                ))}
                {directoryServices.filter(({ id }) => selected.includes(id) && !services.some(({ serviceId }) => serviceId === id)).map(({ id, label }) => (
                  <div key={id} className="flex flex-wrap items-center justify-between gap-x-4"><strong>{label}</strong>
                    <button type="button" className={textAction} aria-label={`Remove ${label}`} onClick={() => {
                      setSelected(selected.filter((serviceId) => serviceId !== id));
                      document.getElementById('guided-add-service')?.focus();
                    }}>Remove</button>
                  </div>
                ))}
              </div>
              <label className={field}>Add another service
                <select id="guided-add-service" className={input} value="" onChange={(event) => setSelected([...selected, event.target.value])}>
                  <option value="" disabled>Choose a service</option>
                  {marketingSubjects.map(({ id, label }) => (
                    <optgroup key={id} label={label}>
                      {directoryServices.filter((service) => service.areaId === id && !selected.includes(service.id)).map((service) => (
                        <option key={service.id} value={service.id}>{service.label}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <p role="status" className="text-sm text-slate-600">{selected.length === 0 ? 'No services selected. You can still browse all services.' : `${selected.length} ${selected.length === 1 ? 'service' : 'services'} selected.`}</p>
              {selected.length > 1 && <label className={field}>Match services
                <select className={input} value={match} onChange={(event) => setMatch(event.target.value)}>
                  <option value="any">Any selected service</option>
                  <option value="all">All selected services</option>
                </select>
              </label>}
              <p className="text-slate-600">
                {localZip ? `Search within ${radius} miles of ZIP code ${localZip}.` : 'No distance filter. Confirm service coverage with the provider.'}
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button type="submit" className={primary}>Find experts</button>
                <button type="button" className={textAction} onClick={() => setReviewing(false)}>Edit answers</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

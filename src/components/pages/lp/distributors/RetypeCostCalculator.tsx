'use client';

import { useId, useState } from 'react';
import { ORDER_CLERK_HOURLY } from '@/constants/component/lp-distributors-data';

const WORK_DAYS_A_WEEK = 5;
const WORK_WEEKS_A_YEAR = 52;

/** Rounded the way people say it: "about 15 hours", "roughly $17,300". */
const roundHours = (hours: number) => (hours < 10 ? Math.round(hours * 2) / 2 : Math.round(hours));
const roundDollars = (amount: number) =>
  `$${(amount < 10000 ? Math.round(amount / 10) * 10 : Math.round(amount / 100) * 100).toLocaleString('en-US')}`;

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-md">
        <label htmlFor={id} className="text-sm font-semibold text-neutral-800">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-lg font-black text-neutral-900">
          {value} <span className="text-xs font-bold text-neutral-500">{unit}</span>
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-sm h-2 w-full cursor-pointer accent-primary"
      />
      <div className="mt-1 flex justify-between text-xs text-neutral-500">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

/**
 * What retyping costs now, from the visitor's own two numbers and the US median pay for order
 * clerks. It shows the cost only, not a saving: someone still reviews each draft.
 */
export default function RetypeCostCalculator() {
  const [orders, setOrders] = useState(30);
  const [minutes, setMinutes] = useState(6);

  const hoursAWeek = (orders * minutes * WORK_DAYS_A_WEEK) / 60;
  const costAYear = hoursAWeek * WORK_WEEKS_A_YEAR * ORDER_CLERK_HOURLY;

  return (
    <div className="grid grid-cols-1 gap-lg rounded-xl border border-neutral-200 bg-neutral-50 p-lg shadow-sm md:grid-cols-[1.1fr_1fr] md:gap-xl md:p-xl">
      <div className="flex flex-col gap-lg">
        <Slider
          label="Orders by email per day"
          value={orders}
          min={5}
          max={200}
          step={5}
          unit="orders"
          onChange={setOrders}
        />
        <Slider
          label="Minutes to type one order"
          value={minutes}
          min={2}
          max={20}
          step={1}
          unit="min"
          onChange={setMinutes}
        />
      </div>
      <div
        aria-live="polite"
        className="flex flex-col justify-center rounded-lg bg-neutral-950 p-lg text-neutral-50"
      >
        <p className="text-sm text-neutral-300">Your team spends about</p>
        <p className="mt-xs font-mono text-4xl font-black text-primary-light">
          {roundHours(hoursAWeek)} hours
        </p>
        <p className="text-sm text-neutral-300">a week typing orders, roughly</p>
        <p className="mt-xs font-mono text-3xl font-black">{roundDollars(costAYear)}</p>
        <p className="text-sm text-neutral-300">a year in wages.</p>
      </div>
      <p className="text-xs leading-relaxed text-neutral-600 md:col-span-2">
        Uses the US median pay for order clerks, $46,170 a year (BLS, May 2025), about $22.20 an
        hour, over 5 days a week and 52 weeks. Credits, re-ships and wrong-price disputes come on
        top.
      </p>
    </div>
  );
}

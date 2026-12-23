'use client';

import { AlertCircle, CalendarClock, CheckCircle2 } from 'lucide-react';
import { type ChangeEvent, type FormEvent, useRef, useState } from 'react';
import FormHoneypot from '@/components/shared/FormHoneypot';
import {
  DISTRIBUTOR_ORDER_VOLUMES,
  DISTRIBUTOR_SYSTEMS,
} from '@/constants/component/lp-distributors-data';
import { pushEvent } from '@/lib/analytics';
import { FORM_FALLBACK_MESSAGE, formGuardFields } from '@/lib/form-guard';
import { leadContext } from '@/lib/lead-context';
import CalendlyInline from '../CalendlyInline';
import { checkLpLeadField } from '../lp-lead-rules';

type Field = 'name' | 'email' | 'company' | 'system' | 'volume' | 'phone';
type Values = Record<Field, string>;

const EMPTY: Values = { name: '', email: '', company: '', system: '', volume: '', phone: '' };
const REQUIRED: readonly Field[] = ['name', 'email', 'company', 'system', 'volume'];

/** Digits, spaces and the usual phone punctuation; optional, so only checked when filled in. */
const PHONE = /^[+()\d\s.-]{7,25}$/;

function checkField(field: Field, raw: string): string | null {
  const value = raw.trim();
  if (field === 'name' || field === 'email' || field === 'company') {
    return checkLpLeadField(field, field === 'email' ? raw : value);
  }
  if (field === 'system') {
    return value ? null : 'Please pick the system you use.';
  }
  if (field === 'volume') {
    return value ? null : 'Please pick a rough number.';
  }
  return value && !PHONE.test(value) ? 'Please check the number.' : null;
}

const control = (invalid: boolean) =>
  `min-h-11 w-full rounded-md border bg-neutral-50 px-md py-sm text-base text-neutral-900 outline-none transition-colors placeholder:text-neutral-500 focus-visible:ring-2 disabled:opacity-60 sm:text-sm ${
    invalid
      ? 'border-danger focus-visible:border-danger focus-visible:ring-danger/15'
      : 'border-neutral-300 focus-visible:border-primary focus-visible:ring-primary/15'
  }`;

const labelClass = 'mb-xs block text-sm font-semibold text-neutral-800';

/**
 * The page's conversion step, as on the whiteboard: a short form first, then the calendar. The
 * form goes through the site's enquiry pipeline (Mattermost, sales@, GoHighLevel, Meta "Lead"), so
 * someone who never books still gets a call. The two qualifying answers and the phone number travel
 * in the message, which the contact schema already accepts.
 */
export default function OrderDeskStart() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [booked, setBooked] = useState<{ name: string; email: string } | null>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const startedAt = useRef(Date.now());
  const stepTwoRef = useRef<HTMLDivElement>(null);

  const validate = (field: Field, value: string) => {
    const problem = checkField(field, value);
    setErrors((prev) => {
      const next = { ...prev };
      if (problem) {
        next[field] = problem;
      } else {
        delete next[field];
      }
      return next;
    });
  };

  const onChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const field = event.target.name as Field;
    const { value } = event.target;
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field] || event.target instanceof HTMLSelectElement) {
      validate(field, value);
    }
  };

  const revealCalendar = () => {
    setShowCalendar(true);
    window.requestAnimationFrame(() => {
      stepTwoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      stepTwoRef.current?.focus({ preventScroll: true });
    });
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const found: Partial<Record<Field, string>> = {};
    for (const field of [...REQUIRED, 'phone'] as Field[]) {
      const problem = checkField(field, values[field]);
      if (problem) {
        found[field] = problem;
      }
    }
    if (Object.keys(found).length > 0) {
      setErrors(found);
      const first = (Object.keys(EMPTY) as Field[]).find((field) => found[field]);
      if (first) {
        document.getElementById(`od-${first}`)?.focus();
      }
      return;
    }

    const name = values.name.trim();
    const email = values.email;
    const phone = values.phone.trim();
    const message = [
      'Distributors page.',
      `Orders entered in: ${values.system}.`,
      `Customer orders by email a day: ${values.volume}.`,
      phone ? `Phone: ${phone}.` : 'No phone given.',
    ].join(' ');

    setStatus('sending');
    try {
      const response = await fetch('/api/contact/m-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formType: 'contact',
          name,
          email,
          company: values.company.trim(),
          message,
          ...formGuardFields(honeypotRef.current?.value ?? '', startedAt.current),
          context: leadContext(),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error ?? FORM_FALLBACK_MESSAGE);
      }
      pushEvent('generate_lead', { form_name: 'contact' });
      setBooked({ name, email });
      setStatus('sent');
      revealCalendar();
    } catch (error) {
      // fetch throws a TypeError when the network fails; that has no server message, so the
      // fallback still gives the visitor an email address.
      setErrorMessage(
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : FORM_FALLBACK_MESSAGE
      );
      setStatus('error');
      pushEvent('form_error', { form_name: 'contact' });
    }
  };

  const sending = status === 'sending';
  const sent = status === 'sent';

  const errorText = (field: Field) =>
    errors[field] ? (
      <p id={`od-${field}-error`} className="mt-xs text-xs font-medium text-danger">
        {errors[field]}
      </p>
    ) : null;

  const input = (
    field: 'name' | 'email' | 'company' | 'phone',
    label: string,
    type: string,
    autoComplete: string,
    hint?: string
  ) => (
    <div>
      <label htmlFor={`od-${field}`} className={labelClass}>
        {label}
        {hint ? <span className="ml-xs font-normal text-neutral-500">{hint}</span> : null}
      </label>
      <input
        id={`od-${field}`}
        name={field}
        type={type}
        value={values[field]}
        onChange={onChange}
        onBlur={(event) => validate(field, event.target.value)}
        disabled={sending || sent}
        required={field !== 'phone'}
        autoComplete={autoComplete}
        aria-invalid={!!errors[field]}
        aria-describedby={errors[field] ? `od-${field}-error` : undefined}
        className={control(!!errors[field])}
      />
      {errorText(field)}
    </div>
  );

  const select = (
    field: 'system' | 'volume',
    label: string,
    options: readonly string[],
    placeholder: string
  ) => (
    <div>
      <label htmlFor={`od-${field}`} className={labelClass}>
        {label}
      </label>
      <select
        id={`od-${field}`}
        name={field}
        value={values[field]}
        onChange={onChange}
        onBlur={(event) => validate(field, event.target.value)}
        disabled={sending || sent}
        required
        aria-invalid={!!errors[field]}
        aria-describedby={errors[field] ? `od-${field}-error` : undefined}
        className={`${control(!!errors[field])} ${values[field] ? '' : 'text-neutral-500'}`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option} value={option} className="text-neutral-900">
            {option}
          </option>
        ))}
      </select>
      {errorText(field)}
    </div>
  );

  return (
    <div className="flex flex-col gap-lg">
      <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-md shadow-sm sm:p-lg">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-primary">
          Step 1 of 2
        </p>
        <h3 className="mt-xs text-lg font-bold text-neutral-900">Tell us about your order desk</h3>

        {sent ? (
          <output
            aria-live="polite"
            className="mt-md flex items-start gap-sm rounded-md bg-emerald-50 p-md text-sm text-emerald-900"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
            <span>
              <span className="font-semibold">Thanks, we’ve got it.</span> Now pick a time below. If
              none suits, we’ll reply within one business day.
            </span>
          </output>
        ) : (
          <form onSubmit={onSubmit} noValidate className="relative mt-md">
            <FormHoneypot inputRef={honeypotRef} />
            <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
              {input('name', 'Name', 'text', 'name')}
              {input('email', 'Work email', 'email', 'email')}
              <div className="sm:col-span-2">
                {input('company', 'Company', 'text', 'organization')}
              </div>
              <div className="sm:col-span-2">
                {select(
                  'system',
                  'Where do orders get entered?',
                  DISTRIBUTOR_SYSTEMS,
                  'Pick your system'
                )}
              </div>
              <div className="sm:col-span-2">
                {select(
                  'volume',
                  'How many customer orders arrive by email on a normal day?',
                  DISTRIBUTOR_ORDER_VOLUMES,
                  'Pick a rough number'
                )}
              </div>
              <div className="sm:col-span-2">
                {input('phone', 'Mobile', 'tel', 'tel', '(optional, if no time suits we’ll call)')}
              </div>
            </div>
            <button
              type="submit"
              disabled={sending}
              className="mt-lg min-h-12 w-full rounded-sm bg-primary px-xl py-md text-sm font-bold text-neutral-50 shadow-md transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sending ? 'Sending…' : 'Next: pick a time'}
            </button>
            {status === 'error' && errorMessage ? (
              <p
                role="alert"
                className="mt-md flex items-start gap-xs rounded-md border border-danger/20 bg-danger/5 p-sm text-sm font-medium text-danger"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                {errorMessage}
              </p>
            ) : null}
            {showCalendar ? null : (
              <p className="mt-sm text-center text-sm text-neutral-600">
                Rather pick a time first?{' '}
                <button
                  type="button"
                  onClick={revealCalendar}
                  className="font-semibold text-neutral-800 underline underline-offset-2 hover:text-primary"
                >
                  Show the calendar
                </button>
              </p>
            )}
          </form>
        )}
      </div>

      {showCalendar ? (
        <div
          ref={stepTwoRef}
          tabIndex={-1}
          // Calendly needs at least 320px, so on phones the calendar runs edge to edge.
          className="-mx-lg scroll-mt-24 border-y border-primary/30 bg-primary/5 py-md outline-none sm:mx-0 sm:rounded-xl sm:border sm:p-lg"
        >
          <div className="px-lg sm:px-0">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-primary">
              Step 2 of 2
            </p>
            <h3 className="mt-xs flex items-center gap-xs text-lg font-bold text-neutral-900">
              <CalendarClock className="h-5 w-5 text-primary" aria-hidden />
              Pick a time for your review
            </h3>
            <p className="mt-xs mb-md max-w-[40rem] text-pretty text-sm leading-relaxed text-neutral-700">
              Have three to five recent customer POs to hand. We’ll go through them with you and
              tell you which ones the first build would cover.
            </p>
          </div>
          <CalendlyInline otherWay="send the form above" autoStart prefill={booked ?? undefined} />
        </div>
      ) : null}
    </div>
  );
}

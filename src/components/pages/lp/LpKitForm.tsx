'use client';

import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { type ChangeEvent, type FormEvent, useRef, useState } from 'react';
import FormHoneypot from '@/components/shared/FormHoneypot';
import { MTD_CLIENT_RANGES } from '@/constants/mtd-kit';
import { SITE_EMAIL, SITE_EMAIL_HREF } from '@/constants/site';
import { pushEvent } from '@/lib/analytics';
import { FORM_FALLBACK_MESSAGE, formGuardFields } from '@/lib/form-guard';
import { leadContext } from '@/lib/lead-context';
import { checkLpLeadField } from './lp-lead-rules';

type Field = 'name' | 'email' | 'company';
type Values = Record<Field | 'mtdClients', string>;

const EMPTY: Values = { name: '', email: '', company: '', mtdClients: '' };
const FIELDS: Record<KitFormMode, readonly Field[]> = {
  full: ['name', 'email', 'company'],
  email: ['email'],
};

/** "full": the #kit section's form. "email": the first screen's one-field version. */
export type KitFormMode = 'full' | 'email';

const inputClass = (invalid: boolean) =>
  `min-h-11 w-full rounded-md border bg-neutral-50 px-md py-sm text-base text-neutral-900 outline-none transition-colors placeholder:text-neutral-500 focus-visible:ring-2 disabled:opacity-60 sm:text-sm ${
    invalid
      ? 'border-danger focus-visible:border-danger focus-visible:ring-danger/15'
      : 'border-neutral-300 focus-visible:border-primary focus-visible:ring-primary/15'
  }`;

const labelClass =
  'mb-xs block font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-600';

/** The /lp form's name and email rules (no zod in the page's script), and the practice name. */
function check(field: Field, raw: string): string | null {
  if (field !== 'company') {
    return checkLpLeadField(field, raw);
  }
  const value = raw.trim();
  if (value.length < 2) {
    return 'Please enter your practice name.';
  }
  return value.length > 120 ? 'Please shorten your practice name.' : null;
}

/**
 * The free MTD client-chasing kit, gated by a work email (HQ's plan, 1 Dec 2026). It posts through
 * the lead pipeline as "kit", so sales@ and Mattermost get it labelled "Kit download" with the
 * lead context, and the server emails the kit links. Its own analytics event, so downloads are
 * never counted as review requests. The first screen's version asks for the email only (marketing's
 * CRO review, 3 Dec 2026); the name and practice are then simply left out of the lead.
 */
export default function LpKitForm({ mode = 'full' }: { mode?: KitFormMode }) {
  const fields = FIELDS[mode];
  const prefix = mode === 'email' ? 'kit-quick' : 'kit';
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState('');
  const honeypotRef = useRef<HTMLInputElement>(null);
  const startedAt = useRef(Date.now());

  const checkField = (field: Field, value: string) => {
    const problem = check(field, value);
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
    const name = event.target.name as keyof Values;
    setValues((prev) => ({ ...prev, [name]: event.target.value }));
    if (name !== 'mtdClients' && errors[name]) {
      checkField(name, event.target.value);
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const found: Partial<Record<Field, string>> = {};
    for (const field of fields) {
      const problem = check(field, values[field]);
      if (problem) {
        found[field] = problem;
      }
    }
    if (Object.keys(found).length > 0) {
      setErrors(found);
      const first = fields.find((f) => found[f]);
      if (first) {
        document.getElementById(`${prefix}-${first}`)?.focus();
      }
      return;
    }

    setStatus('sending');
    try {
      const response = await fetch('/api/contact/m-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formType: 'kit',
          ...(mode === 'full'
            ? {
                name: values.name.trim(),
                company: values.company.trim(),
                mtdClients: values.mtdClients,
              }
            : {}),
          email: values.email.trim(),
          ...formGuardFields(honeypotRef.current?.value ?? '', startedAt.current),
          context: leadContext(),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error ?? FORM_FALLBACK_MESSAGE);
      }
      setSentTo(values.email.trim());
      setStatus('sent');
      pushEvent('kit_download', {
        form_name: mode === 'email' ? 'mtd_kit_first_screen' : 'mtd_kit',
      });
      setValues(EMPTY);
      setErrors({});
    } catch (error) {
      setErrorMessage(
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : FORM_FALLBACK_MESSAGE
      );
      setStatus('error');
      pushEvent('form_error', {
        form_name: mode === 'email' ? 'mtd_kit_first_screen' : 'mtd_kit',
      });
    }
  };

  if (status === 'sent') {
    return (
      <output
        aria-live="polite"
        className="block rounded-xl border border-emerald-200 bg-emerald-50 p-lg text-emerald-900"
      >
        <span className="flex items-center gap-sm text-base font-semibold">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
          Check your inbox: the kit is on its way.
        </span>
        <span className="mt-sm block text-sm leading-relaxed">
          We’ve emailed the links to {sentTo}. It can take a minute; if it isn’t there, check your
          spam folder or email{' '}
          <a href={SITE_EMAIL_HREF} className="font-semibold underline">
            {SITE_EMAIL}
          </a>
          .
        </span>
        <span className="mt-sm block text-sm leading-relaxed">
          Want the chasing to run on its own?{' '}
          <a href="#book" className="font-semibold underline">
            Book a free 20-minute review
          </a>
          .
        </span>
      </output>
    );
  }

  const sending = status === 'sending';
  const field = (
    id: Field,
    label: string,
    type: string,
    autoComplete: string,
    placeholder?: string
  ) => (
    <div>
      <label htmlFor={`${prefix}-${id}`} className={labelClass}>
        {label}
      </label>
      <input
        id={`${prefix}-${id}`}
        name={id}
        type={type}
        value={values[id]}
        onChange={onChange}
        onBlur={(event) => checkField(id, event.target.value)}
        disabled={sending}
        required
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={!!errors[id]}
        aria-describedby={errors[id] ? `${prefix}-${id}-error` : undefined}
        className={inputClass(!!errors[id])}
      />
      {errors[id] ? (
        <p id={`${prefix}-${id}-error`} className="mt-xs text-xs font-medium text-danger">
          {errors[id]}
        </p>
      ) : null}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="relative">
      <FormHoneypot inputRef={honeypotRef} />
      {mode === 'email' ? (
        <div className="flex flex-col gap-sm sm:flex-row sm:items-end">
          <div className="flex-1">
            {field('email', 'Email', 'email', 'email', 'name@yourpractice.co.uk')}
          </div>
          <button
            type="submit"
            disabled={sending}
            className="min-h-11 shrink-0 rounded-sm bg-primary px-lg py-sm text-sm font-bold text-neutral-50 shadow-md transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 sm:mb-0"
          >
            {sending ? 'Sending…' : 'Send me the kit'}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
            {field('name', 'Name', 'text', 'name')}
            {field('email', 'Work email', 'email', 'email')}
            {field('company', 'Practice name', 'text', 'organization')}
            <div>
              <label htmlFor="kit-mtdClients" className={labelClass}>
                MTD clients (optional)
              </label>
              <select
                id="kit-mtdClients"
                name="mtdClients"
                value={values.mtdClients}
                onChange={onChange}
                disabled={sending}
                className={inputClass(false)}
              >
                <option value="">Choose a range</option>
                {MTD_CLIENT_RANGES.map((range) => (
                  <option key={range} value={range}>
                    {range}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={sending}
            className="mt-lg min-h-12 w-full rounded-sm bg-primary px-xl py-md text-sm font-bold text-neutral-50 shadow-md transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sending ? 'Sending…' : 'Email me the free kit'}
          </button>
        </>
      )}

      <p className="mt-sm text-xs leading-relaxed text-neutral-600">
        We’ll email you the kit and may follow up once to ask whether it helped. You can opt out at
        any time. See our{' '}
        <a href="/privacy#lawful-basis" className="underline underline-offset-2 hover:text-primary">
          privacy notice
        </a>
        .
      </p>

      {status === 'error' && errorMessage ? (
        <p
          role="alert"
          className="mt-md flex items-start gap-xs rounded-md border border-danger/20 bg-danger/5 p-sm text-sm font-medium text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
